import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { validatePublicIdentity } from './ranking';

const db = new PGlite();
type Entry = { ownerId: string | null; nickname: string; province: string; score: number; position: number };

async function run(score: number, owner: string | null = null, finished = true) {
  const id = randomUUID();
  await db.query(`insert into public.runs (id, owner_id, snapshot, steps, score, finished) values ($1, $2, '[]', '[]', $3, $4)`, [id, owner, score, finished]);
  return id;
}

async function publish(id: string, nickname: string, province = 'Heredia') {
  const { rows } = await db.query<{ result: { nickname: string; province: string; score: number } }>(
    'select public.qtts_publish_guest_run($1, $2, $3) as result', [id, nickname, province]);
  return rows[0].result;
}

async function ranking(province: string | null = null) {
  const { rows } = await db.query<{ result: Entry[] }>('select public.qtts_ranking($1) as result', [province]);
  return rows[0].result;
}

beforeAll(async () => {
  // Minimal platform fixture, never applied to an AWS backend.
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth."user" (id text primary key);
    insert into auth."user" values ('member'), ('other-member');`);
  for (const file of ['20261218034537_persistent_guest_and_member_runs.sql', '20261218150000_player_profile_accessory.sql', '20261219120000_rankings.sql']) {
    await db.exec(await readFile(new URL(`../migrations/${file}`, import.meta.url), 'utf8'));
  }
  // Existing data must survive the upgrade and reserve its nickname.
  await db.exec(`insert into public.player_profiles (owner_id, nickname, province) values ('member','Tica existente','Heredia');`);
  await db.exec(await readFile(new URL('../migrations/20261228200000_guest_ranking.sql', import.meta.url), 'utf8'));
  await db.exec('set role service_role');
}, 30000);
afterAll(async () => { await db.close(); });

describe('guest ranking database rules', () => {
  it('publishes server scores once and returns the original identity on retries', async () => {
    const id = await run(26);
    const first = await publish(id, 'Invitado primero');
    expect(first).toEqual({ nickname: 'Invitado primero', province: 'Heredia', score: 26 });
    expect(await publish(id, 'Nombre diferente', 'Cartago')).toEqual(first);
    const entries = (await ranking()).filter(row => row.nickname === 'Invitado primero');
    expect(entries).toHaveLength(1);
    expect(entries[0].ownerId).toBeNull();
    expect(entries[0]).not.toHaveProperty('runId');
  });

  it('refuses unfinished runs, member runs and missing runs', async () => {
    for (const id of [await run(9, null, false), await run(9, 'member'), randomUUID()]) {
      await expect(publish(id, 'No publicar')).rejects.toMatchObject({ code: 'QG001' });
    }
  });

  it('reserves existing account names and guest names, ignoring case', async () => {
    await expect(publish(await run(15), 'TICA EXISTENTE')).rejects.toMatchObject({ code: '23505' });
    await expect(publish(await run(15), 'INVITADO PRIMERO')).rejects.toMatchObject({ code: '23505' });
    await expect(db.query(`insert into public.player_profiles (owner_id, nickname, province) values ('other-member',$1,'Heredia')`, ['Invitado primero'])).rejects.toMatchObject({ code: '23505' });
    await expect(db.query(`update public.player_profiles set nickname = $1 where owner_id = 'member'`, ['Invitado primero'])).rejects.toMatchObject({ code: '23505' });
    const reserved = await db.query(`select nickname from public.ranking_names where owner_id = 'member'`);
    expect(reserved.rows).toEqual([{ nickname: 'Tica existente' }]);
  });

  it('releases a renamed account nickname and reserves the new one', async () => {
    await db.query(`update public.player_profiles set nickname = 'Tica nueva' where owner_id = 'member'`);
    await publish(await run(3), 'Tica existente');
    await expect(publish(await run(3), 'Tica nueva')).rejects.toMatchObject({ code: '23505' });
  });

  it('combines guests with only the best member score, preserving ties and provincial ranks', async () => {
    await run(40, 'member');
    await run(80, 'member');
    await run(300, 'member', false);
    await publish(await run(80), 'Empate provincial');
    await publish(await run(90), 'Líder Cartago', 'Cartago');
    const national = await ranking();
    expect(national.filter(row => row.ownerId === 'member')).toHaveLength(1);
    expect(national.find(row => row.ownerId === 'member')).toMatchObject({ score: 80, position: 2 });
    expect(national.find(row => row.nickname === 'Empate provincial')?.position).toBe(2);
    const provincial = await ranking('Heredia');
    expect(provincial.every(row => row.province === 'Heredia')).toBe(true);
    expect(provincial.find(row => row.ownerId === 'member')?.position).toBe(1);
    expect(provincial.find(row => row.nickname === 'Empate provincial')?.position).toBe(1);
  });

  it('allows different names on separate guest runs and validates province', async () => {
    await publish(await run(1), 'Otro apodo');
    await expect(publish(await run(1), 'Provincia inválida', 'Inventada')).rejects.toMatchObject({ code: '23514' });
  });

  it('allows only five publication requests per minute for one client key', async () => {
    for (let i = 0; i < 6; i++) {
      const { rows } = await db.query<{ allowed: boolean }>(`select public.qtts_check_rate('publish:test-client', 5) as allowed`);
      expect(rows[0].allowed).toBe(i < 5);
    }
  });

  it('denies direct browser roles access to publications, scores and publishing RPC', async () => {
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`reset role; set role ${role}`);
      try {
        await expect(db.query('select * from public.ranking_names')).rejects.toMatchObject({ code: '42501' });
        await expect(db.query('select * from public.runs')).rejects.toMatchObject({ code: '42501' });
        await expect(publish(randomUUID(), 'No permitido')).rejects.toMatchObject({ code: '42501' });
      } finally { await db.exec('reset role; set role service_role'); }
    }
  });
});

describe('public identity validation', () => {
  it('normalizes whitespace and composed accents without accepting arbitrary markup', () => {
    expect(validatePublicIdentity('  Jose\u0301  ', 'San José')).toEqual({ nickname: 'José', province: 'San José' });
    for (const name of ['a', 'x'.repeat(31), '<script>', 'hola\nmae', null]) {
      expect(() => validatePublicIdentity(name, 'Heredia')).toThrow();
    }
    expect(() => validatePublicIdentity('Tico', 'Inventada')).toThrow();
  });
});

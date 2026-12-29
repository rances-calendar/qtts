import { createHash, createHmac } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { openRun } from './portable-run';
import { provinces, validatePublicIdentity, type PublicIdentity } from './ranking';
import { rankingMode } from './ranking-mode';

type LocalEntry = PublicIdentity & { score: number };

export class LocalRankingError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

async function withDatabase<T>(action: (db: DatabaseSync) => T): Promise<T> {
  if (rankingMode() !== 'local') throw new Error('El ranking local solo está disponible en pruebas locales');
  // Loaded only in local mode: the deployed backend continues using Postgres.
  const { DatabaseSync } = await import('node:sqlite');
  const folder = process.env.QTTS_LOCAL_DATA_DIR || path.join(process.cwd(), '.local-data');
  await mkdir(folder, { recursive: true });
  const db = new DatabaseSync(path.join(folder, 'ranking.sqlite'));
  try {
    db.exec(`PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS guest_entries (
        run_key TEXT PRIMARY KEY,
        nickname_key TEXT NOT NULL UNIQUE,
        nickname TEXT NOT NULL,
        province TEXT NOT NULL,
        score INTEGER NOT NULL CHECK (score >= 0)
      );
      CREATE TABLE IF NOT EXISTS publish_limits (
        client_key TEXT NOT NULL,
        minute INTEGER NOT NULL,
        requests INTEGER NOT NULL,
        PRIMARY KEY (client_key, minute)
      );`);
    return action(db);
  } finally { db.close(); }
}

export async function allowLocalPublication(ip: string) {
  const secret = process.env.QTTS_RUN_SECRET;
  if (!secret) throw new Error('Falta QTTS_RUN_SECRET');
  const clientKey = createHmac('sha256', secret).update(ip).digest('hex');
  const minute = Math.floor(Date.now() / 60000);
  return withDatabase(db => {
    db.prepare('DELETE FROM publish_limits WHERE minute < ?').run(minute - 1);
    const row = db.prepare(`INSERT INTO publish_limits (client_key, minute, requests) VALUES (?, ?, 1)
      ON CONFLICT (client_key, minute) DO UPDATE SET requests = requests + 1 RETURNING requests`).get(clientKey, minute);
    return Number(row?.requests) <= 5;
  });
}

export async function publishLocalGuestRun(token: string, identity: PublicIdentity): Promise<LocalEntry> {
  const clean = validatePublicIdentity(identity.nickname, identity.province);
  let opened;
  try { opened = await openRun(token); }
  catch { throw new LocalRankingError('Esta racha ya no está disponible. Empezá otra.', 400); }
  const { run, issuedAt } = opened;
  if (!run.finished) throw new LocalRankingError('Solo podés publicar una racha que ya terminó.', 409);
  // Stable across re-sealing/retrying a portable run; never store its bearer token.
  const runKey = createHash('sha256').update(JSON.stringify({ issuedAt, steps: run.steps })).digest('hex');
  return withDatabase(db => {
    db.exec('BEGIN IMMEDIATE');
    try {
      const existing = db.prepare('SELECT nickname, province, score FROM guest_entries WHERE run_key = ?').get(runKey);
      if (existing) { db.exec('COMMIT'); return existing as LocalEntry; }
      if (db.prepare('SELECT 1 FROM guest_entries WHERE nickname_key = ?').get(clean.nickname.toLowerCase())) {
        throw new LocalRankingError('Ese apodo ya está en uso. Probá con otro.', 409);
      }
      db.prepare('INSERT INTO guest_entries (run_key, nickname_key, nickname, province, score) VALUES (?, ?, ?, ?, ?)')
        .run(runKey, clean.nickname.toLowerCase(), clean.nickname, clean.province, run.score);
      db.exec('COMMIT');
      return { ...clean, score: run.score };
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  });
}

export async function localRankingForProvince(province: string | null) {
  if (province && !provinces.includes(province as typeof provinces[number])) throw new Error('Provincia inválida');
  return withDatabase(db => db.prepare(`SELECT nickname, province, score, rank() OVER (ORDER BY score DESC) AS position
    FROM guest_entries WHERE ? IS NULL OR province = ? ORDER BY score DESC, nickname LIMIT 100`).all(province, province) as (LocalEntry & { position: number })[]);
}

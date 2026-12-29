import { beforeAll, afterAll, describe, expect, it, vi } from 'vitest';
import { mkdtemp, unlink, rmdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { allowLocalPublication, localRankingForProvince, publishLocalGuestRun } from './local-ranking';
import { openRun, sealRun, startPortableRun } from './portable-run';
import { rankingMode } from './ranking-mode';

let directory: string;
beforeAll(async () => {
  directory = await mkdtemp(path.join(os.tmpdir(), 'qtts-ranking-test-'));
  vi.stubEnv('QTTS_LOCAL_DATA_DIR', directory);
  vi.stubEnv('AMPLIFY_BACKEND_URL', '');
  vi.stubEnv('NODE_ENV', 'test');
  vi.stubEnv('QTTS_RUN_SECRET', Buffer.alloc(32, 7).toString('base64'));
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await unlink(path.join(directory, 'ranking.sqlite'));
  await rmdir(directory);
});

async function finishedRun(score: number) {
  const started = await startPortableRun();
  const { run, issuedAt } = await openRun(started.id);
  run.finished = true;
  run.score = score;
  return { token: sealRun(run, issuedAt), run, issuedAt };
}

describe('portable guest ranking', () => {
  it('publishes verified portable results and persists them across database connections', async () => {
    const { token } = await finishedRun(26);
    expect(await publishLocalGuestRun(token, { nickname: 'Tica local', province: 'Heredia' }))
      .toEqual({ nickname: 'Tica local', province: 'Heredia', score: 26 });
    expect(await localRankingForProvince('Heredia')).toEqual([{ nickname: 'Tica local', province: 'Heredia', score: 26, position: 1 }]);
    expect(await localRankingForProvince('Cartago')).toEqual([]);
  });

  it('deduplicates retries including a re-sealed token for the same run', async () => {
    const { token, run, issuedAt } = await finishedRun(12);
    const identity = { nickname: 'Una sola marca', province: 'Cartago' };
    const [first, retry] = await Promise.all([publishLocalGuestRun(token, identity), publishLocalGuestRun(sealRun(run, issuedAt), identity)]);
    expect(retry).toEqual(first);
    expect(await publishLocalGuestRun(token, { nickname: 'Otro nombre', province: 'Heredia' })).toEqual(first);
    expect((await localRankingForProvince(null)).filter(row => row.nickname === identity.nickname)).toHaveLength(1);
  });

  it('rejects unfinished runs, invalid tokens and occupied nicknames', async () => {
    const identity = { nickname: 'Nueva marca', province: 'Heredia' };
    await expect(publishLocalGuestRun((await startPortableRun()).id, identity)).rejects.toMatchObject({ status: 409 });
    await expect(publishLocalGuestRun('invalid', identity)).rejects.toMatchObject({ status: 400 });
    await expect(publishLocalGuestRun((await finishedRun(6)).token, { ...identity, nickname: 'TICA LOCAL' })).rejects.toMatchObject({ status: 409 });
  });

  it('preserves ties and limits publication attempts', async () => {
    await publishLocalGuestRun((await finishedRun(26)).token, { nickname: 'Empate local', province: 'Heredia' });
    expect((await localRankingForProvince('Heredia')).map(row => row.position)).toEqual([1, 1]);
    for (let i = 0; i < 6; i++) expect(await allowLocalPublication('192.0.2.80')).toBe(i < 5);
  });

  it('does not silently use local storage in production or when a backend exists', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('QTTS_LOCAL_RANKING', '');
    expect(rankingMode()).toBe('unavailable');
    await expect(localRankingForProvince(null)).rejects.toThrow('solo está disponible');
    vi.stubEnv('AMPLIFY_BACKEND_URL', 'https://backend.example');
    expect(rankingMode()).toBe('public');
  });
});

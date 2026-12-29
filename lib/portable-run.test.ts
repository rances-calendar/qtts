import { beforeAll, describe, expect, it } from 'vitest';
import { answer, giveHint, view } from './game';
import { openRun, sealRun, startPortableRun } from './portable-run';

beforeAll(() => { process.env.QTTS_RUN_SECRET = Buffer.alloc(32, 7).toString('base64'); });

describe('racha portable entre instancias', () => {
  it('mantiene puntaje y pista sin memoria compartida ni exponer respuestas en el token', async () => {
    const started = await startPortableRun();
    expect(started.steps).toHaveLength(100);
    const initial = started.id;
    const first = await openRun(initial);
    const firstStep = first.run.steps[0];
    const correct = first.run.questions.find(q => q.id === firstStep.id)!.variants[firstStep.variant].answer;
    expect(Buffer.from(initial, 'base64url').toString('utf8')).not.toContain(correct);
    giveHint(first.run);
    const hinted = sealRun(first.run, first.issuedAt);
    const resumed = await openRun(hinted);
    answer(resumed.run, correct, 'request-1', 1);
    expect(resumed.run.score).toBe(1);
    resumed.run.id = sealRun(resumed.run, resumed.issuedAt);
    const next = await openRun(resumed.run.id);
    expect(view(next.run).level).toBe(2);
    expect(next.run.score).toBe(1);
    answer(next.run, correct, 'stale-level', 1);
    expect(next.run.score).toBe(1);
  });

  it('rechaza cambios en el token y permite otra racha independiente', async () => {
    const first = await startPortableRun();
    await expect(openRun(first.id.slice(0, -2) + 'xx')).rejects.toThrow();
    const second = await startPortableRun();
    expect(second.id).not.toBe(first.id);
  });
});

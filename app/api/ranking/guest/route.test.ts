import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({ allowRequest: vi.fn(), publishGuestRun: vi.fn() }));
vi.mock('../../../../lib/persistent-run', () => ({
  ...mocks,
  GuestRankingError: class extends Error {
    constructor(message: string, public status: number) { super(message); }
  },
}));
import { POST } from './route';
import { GuestRankingError } from '../../../../lib/persistent-run';

const runId = 'fef85176-55e7-45c5-b463-1dfc83608a51';
function request(body: unknown, origin = 'http://localhost:3000') {
  return new NextRequest('http://localhost:3000/api/ranking/guest', {
    method: 'POST', headers: { origin, 'Content-Type': 'application/json', 'x-forwarded-for': '192.0.2.1' }, body: JSON.stringify(body),
  });
}
beforeEach(() => {
  vi.stubEnv('AMPLIFY_BACKEND_URL', 'http://localhost:54399');
  vi.clearAllMocks();
  mocks.allowRequest.mockResolvedValue(true);
  mocks.publishGuestRun.mockResolvedValue({ nickname: 'Tico', province: 'Heredia', score: 12 });
});
afterEach(() => vi.unstubAllEnvs());

describe('guest publication endpoint', () => {
  it('accepts identity only and never forwards a score supplied by the browser', async () => {
    const response = await POST(request({ runId, nickname: ' Tico ', province: 'Heredia', score: 9999, ownerId: 'someone' }));
    expect(response.status).toBe(200);
    expect(mocks.publishGuestRun).toHaveBeenCalledExactlyOnceWith(runId, { nickname: 'Tico', province: 'Heredia' });
    expect(mocks.allowRequest).toHaveBeenCalledWith('192.0.2.1', 'publish');
    expect(await response.json()).toMatchObject({ score: 12 });
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('rejects cross-origin requests and invalid input without publishing', async () => {
    expect((await POST(request({ runId, nickname: 'Tico', province: 'Heredia' }, 'https://another.example'))).status).toBe(403);
    for (const body of [null, { runId: 'invalid' }, { runId, nickname: '<script>', province: 'Heredia' }, { runId, nickname: 'Tico', province: 'Unknown' }]) {
      expect((await POST(request(body))).status).toBe(400);
    }
    expect(mocks.publishGuestRun).not.toHaveBeenCalled();
  });

  it('enforces the publication rate limit before writing', async () => {
    mocks.allowRequest.mockResolvedValue(false);
    const response = await POST(request({ runId, nickname: 'Tico', province: 'Heredia' }));
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('60');
    expect(mocks.publishGuestRun).not.toHaveBeenCalled();
  });

  it('returns a recoverable conflict when a nickname is occupied', async () => {
    mocks.publishGuestRun.mockRejectedValue(new GuestRankingError('Ese apodo ya está en uso.', 409));
    const response = await POST(request({ runId, nickname: 'Tico', province: 'Heredia' }));
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: 'Ese apodo ya está en uso.' });
  });

  it('does not pretend to publish when no persistent backend is configured', async () => {
    vi.stubEnv('AMPLIFY_BACKEND_URL', '');
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('QTTS_LOCAL_RANKING', '');
    expect((await POST(request({ runId, nickname: 'Tico', province: 'Heredia' }))).status).toBe(503);
    expect(mocks.publishGuestRun).not.toHaveBeenCalled();
  });
});

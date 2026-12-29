import { describe, expect, it } from 'vitest';
import { isBackofficeIdentity } from './backoffice';

describe('backoffice authorization', () => {
  it('requires the confirmed account ID and its email', () => {
    const id = '2Wqtw1EvGHnFBx5uEDyCyV6j1eHN7kae';
    expect(isBackofficeIdentity({ id, email: 'herrerarances182@gmail.com', emailVerified: true })).toBe(true);
    expect(isBackofficeIdentity({ id, email: 'HERRERARANCES182@gmail.com', emailVerified: true })).toBe(true);
    expect(isBackofficeIdentity({ id: 'someone-else', email: 'herrerarances182@gmail.com', emailVerified: true })).toBe(false);
    expect(isBackofficeIdentity({ id, email: 'otro@gmail.com', emailVerified: true })).toBe(false);
    expect(isBackofficeIdentity({ id, email: 'herrerarances182@gmail.com', emailVerified: false })).toBe(false);
    expect(isBackofficeIdentity(null)).toBe(false);
  });

  it('allows the verified operator in a fresh production backend', () => {
    const previous = process.env.QTTS_BACKOFFICE_EMAIL;
    process.env.QTTS_BACKOFFICE_EMAIL = 'herrerarances182@gmail.com';
    try {
      expect(isBackofficeIdentity({ id: 'new-production-id', email: 'herrerarances182@gmail.com', emailVerified: true })).toBe(true);
      expect(isBackofficeIdentity({ id: 'new-production-id', email: 'herrerarances182@gmail.com', emailVerified: false })).toBe(false);
      expect(isBackofficeIdentity({ id: 'new-production-id', email: 'other@gmail.com', emailVerified: true })).toBe(false);
    } finally {
      if (previous === undefined) delete process.env.QTTS_BACKOFFICE_EMAIL;
      else process.env.QTTS_BACKOFFICE_EMAIL = previous;
    }
  });
});

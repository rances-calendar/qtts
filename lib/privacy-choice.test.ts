import { afterEach, describe, expect, it } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import { readAnalyticsChoice, setAnalyticsChoice, revokeVisitor } from './privacy-choice';

const original = process.env.QTTS_RUN_SECRET;
afterEach(() => { if (original === undefined) delete process.env.QTTS_RUN_SECRET; else process.env.QTTS_RUN_SECRET = original; });
describe('preferencias de métricas', () => {
  it('solo reconoce una elección firmada y vigente', () => {
    process.env.QTTS_RUN_SECRET = 'test-only-secret';
    const response = NextResponse.json({});
    setAnalyticsChoice(response, 'accepted');
    const value = response.cookies.get('qtts_analytics_choice')!.value;
    expect(readAnalyticsChoice(new NextRequest('http://localhost/', { headers: { cookie: `qtts_analytics_choice=${value}` } }))).toBe('accepted');
    expect(readAnalyticsChoice(new NextRequest('http://localhost/', { headers: { cookie: `qtts_analytics_choice=${value.replace('accepted', 'rejected')}` } }))).toBeNull();
    expect(readAnalyticsChoice(new NextRequest('http://localhost/'))).toBeNull();
  });
  it('al rechazar retira el identificador del navegador', () => {
    const response = NextResponse.json({});
    revokeVisitor(response);
    expect(response.cookies.get('qtts_visitor')?.maxAge).toBe(0);
  });
});

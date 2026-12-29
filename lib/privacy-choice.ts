import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';

export const PRIVACY_VERSION = '2026-12-18';
const choiceCookie = 'qtts_analytics_choice';
const termsCookie = 'qtts_terms_acceptance';
export type AnalyticsChoice = 'accepted' | 'rejected' | null;

function signature(value: string) {
  const secret = process.env.QTTS_RUN_SECRET;
  if (!secret) throw new Error('Falta QTTS_RUN_SECRET');
  return createHmac('sha256', secret).update(value).digest('hex');
}
export function readAnalyticsChoice(req: NextRequest): AnalyticsChoice {
  const raw = req.cookies.get(choiceCookie)?.value;
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 4 || parts[0] !== PRIVACY_VERSION || !['accepted', 'rejected'].includes(parts[1]) || !/^\d{13}$/.test(parts[2])) return null;
  const value = parts.slice(0, 3).join('.');
  const expected = Buffer.from(signature(value), 'hex');
  const supplied = Buffer.from(parts[3], 'hex');
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  return parts[1] as AnalyticsChoice;
}
export function setAnalyticsChoice(response: NextResponse, choice: Exclude<AnalyticsChoice, null>) {
  const value = [PRIVACY_VERSION, choice, Date.now()].join('.');
  response.cookies.set(choiceCookie, `${value}.${signature(value)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
}
export function revokeVisitor(response: NextResponse) {
  response.cookies.set('qtts_visitor', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
}
export function setTermsAcceptance(response: NextResponse) {
  const value = [PRIVACY_VERSION, 'terms', Date.now()].join('.');
  response.cookies.set(termsCookie, `${value}.${signature(value)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
}

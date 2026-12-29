import { randomUUID } from 'node:crypto';
import { createClient } from '@aws-amplifygen3/backend-client-js';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import type { NextRequest, NextResponse } from 'next/server';

const cookieName = 'qtts_visitor';
export function visitorId(req: NextRequest, response: NextResponse) {
  const existing = req.cookies.get(cookieName)?.value;
  if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(existing)) return existing;
  const id = randomUUID();
  response.cookies.set(cookieName, id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  return id;
}
function db() {
  const url = process.env.AMPLIFY_BACKEND_URL;
  if (!url) throw new Error('El backend de métricas no está configurado');
  return createClient(url, { awsCredentialsProvider: fromNodeProviderChain() });
}
export async function recordVisit(id: string, ownerId: string | null) {
  const result = await db().rpc('qtts_record_visit', { p_visitor_id: id, p_owner_id: ownerId });
  if (result.error) throw new Error(result.error.message);
}
export async function dashboard() {
  const result = await db().rpc('qtts_analytics_dashboard');
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

export type DayVisitor = { browserId: string | null; ownerId: string | null; runs: number; finished: number; visited: boolean };
export type DayDetail = { total: number; unattributedRuns: number; rows: DayVisitor[] };
export async function analyticsDay(day: string, offset: number): Promise<DayDetail> {
  const result = await db().rpc('qtts_analytics_day_detail', { p_day: day, p_offset: offset, p_limit: 100 });
  if (result.error) throw new Error(result.error.message);
  return result.data as DayDetail;
}

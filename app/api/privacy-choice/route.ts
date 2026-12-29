import { NextRequest, NextResponse } from 'next/server';
import { readAnalyticsChoice, setAnalyticsChoice, revokeVisitor, PRIVACY_VERSION } from '../../../lib/privacy-choice';

export const runtime = 'nodejs';
export async function GET(req: NextRequest) {
  return NextResponse.json({ analytics: readAnalyticsChoice(req), version: PRIVACY_VERSION }, { headers: { 'Cache-Control': 'no-store' } });
}
export async function POST(req: NextRequest) {
  if (req.headers.get('origin') !== req.nextUrl.origin) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (body?.analytics !== 'accepted' && body?.analytics !== 'rejected') return NextResponse.json({ error: 'Preferencia inválida' }, { status: 400 });
  const response = NextResponse.json({ analytics: body.analytics, version: PRIVACY_VERSION });
  setAnalyticsChoice(response, body.analytics);
  if (body.analytics === 'rejected') revokeVisitor(response);
  return response;
}

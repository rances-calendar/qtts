import { NextRequest, NextResponse } from 'next/server';
import { visitorId, recordVisit } from '../../../lib/analytics';
import { currentUser } from '../../../lib/server-user';
import { allowRequest } from '../../../lib/persistent-run';
import { readAnalyticsChoice } from '../../../lib/privacy-choice';
export const runtime = 'nodejs';
export async function POST(req: NextRequest) {
  const response = NextResponse.json({ ok: true });
  if (!process.env.AMPLIFY_BACKEND_URL) return response;
  if (readAnalyticsChoice(req) !== 'accepted') return NextResponse.json({ ok: true, analytics: 'skipped' });
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!await allowRequest(ip, 'visit')) return NextResponse.json({ error: 'Demasiadas visitas' }, { status: 429 });
    const id = visitorId(req, response);
    const user = await currentUser();
    await recordVisit(id, user?.id || null);
    return response;
  } catch (error) {
    console.error('No se pudo registrar la visita', error);
    return NextResponse.json({ error: 'No se pudo registrar la visita' }, { status: 503 });
  }
}

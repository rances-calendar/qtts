import { NextRequest, NextResponse } from 'next/server';
import { allowRequest, GuestRankingError, publishGuestRun } from '../../../../lib/persistent-run';
import { isRunId, validatePublicIdentity } from '../../../../lib/ranking';
import { rankingMode } from '../../../../lib/ranking-mode';
import { allowLocalPublication, LocalRankingError, publishLocalGuestRun } from '../../../../lib/local-ranking';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  if (req.headers.get('origin') !== req.nextUrl.origin) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
  const mode = rankingMode();
  if (mode === 'unavailable') return NextResponse.json({ error: 'La publicación en el ranking no está disponible en este momento.' }, { status: 503 });

  let runId: string;
  let identity;
  try {
    const body = await req.json();
    if (mode === 'public' ? !isRunId(body?.runId) : typeof body?.runId !== 'string' || !body.runId || body.runId.length > 12000) throw new Error('Racha inválida');
    runId = body.runId;
    identity = validatePublicIdentity(body.nickname, body.province);
  } catch (error) {
    return NextResponse.json({ error: error instanceof SyntaxError ? 'Solicitud inválida' : (error as Error).message }, { status: 400 });
  }

  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const allowed = mode === 'local' ? await allowLocalPublication(ip) : await allowRequest(ip, 'publish');
    if (!allowed) return NextResponse.json({ error: 'Demasiados intentos. Esperá un minuto y volvé a intentar.' }, { status: 429, headers: { 'Retry-After': '60' } });
    const result = mode === 'local' ? await publishLocalGuestRun(runId, identity) : await publishGuestRun(runId, identity);
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof GuestRankingError || error instanceof LocalRankingError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('No se pudo publicar la racha de invitado', error);
    return NextResponse.json({ error: 'No se pudo guardar tu marca. Intentá de nuevo.' }, { status: 503 });
  }
}

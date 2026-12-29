import { NextRequest, NextResponse } from 'next/server';
import { abandonPersistentRun } from '../../../lib/persistent-run';
import { currentUser } from '../../../lib/server-user';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  if (req.headers.get('origin') !== req.nextUrl.origin) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
  try {
    const { runId } = await req.json();
    if (typeof runId !== 'string' || !runId) return NextResponse.json({ error: 'Racha inválida' }, { status: 400 });
    if (process.env.AMPLIFY_BACKEND_URL) {
      if (!/^[0-9a-f-]{36}$/i.test(runId)) return NextResponse.json({ error: 'Racha inválida' }, { status: 400 });
      await abandonPersistentRun(runId, (await currentUser())?.id || null);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('No se pudo descartar la racha', error);
    return NextResponse.json({ error: 'No se pudo descartar la racha. Intentá de nuevo.' }, { status: 400 });
  }
}

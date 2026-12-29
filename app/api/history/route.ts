import { NextResponse } from 'next/server';
import { recentRunsForUser } from '../../../lib/persistent-run';
import { currentUser } from '../../../lib/server-user';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'Iniciá sesión para ver tus rachas' }, { status: 401 });
    const runs = await recentRunsForUser(user.id);
    return NextResponse.json({ runs });
  } catch {
    return NextResponse.json({ error: 'No se pudo cargar el historial' }, { status: 503 });
  }
}

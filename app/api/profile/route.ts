import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '../../../lib/server-user';
import { playerProfileForUser, savePlayerAccessory, savePlayerDetails } from '../../../lib/persistent-run';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'Iniciá sesión para ver tu perfil' }, { status: 401 });
    return NextResponse.json(await playerProfileForUser(user.id), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { console.error('No se pudo leer el perfil', error); return NextResponse.json({ error: 'No se pudo cargar tu perfil' }, { status: 503 }); }
}

export async function PUT(req: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Iniciá sesión para personalizar a Quco' }, { status: 401 });
  if (req.headers.get('origin') !== req.nextUrl.origin) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
  try {
    const body = await req.json();
    if (body?.kind === 'details') return NextResponse.json(await savePlayerDetails(user.id, body.nickname, body.province));
    const selectedAccessory = await savePlayerAccessory(user.id, body?.accessory);
    return NextResponse.json({ selectedAccessory });
  } catch (error) { return NextResponse.json({ error: (error as Error).message || 'No se pudo guardar el accesorio' }, { status: 400 }); }
}

import { NextResponse } from 'next/server';
import { dashboard } from '../../../lib/analytics';
import { isBackofficeUser } from '../../../lib/backoffice';
export const runtime = 'nodejs';
export async function GET() {
  if (!await isBackofficeUser()) return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
  try { return NextResponse.json(await dashboard(), { headers: { 'Cache-Control': 'no-store' } }); }
  catch (error) { console.error('No se pudieron leer las métricas', error); return NextResponse.json({ error: 'No se pudieron leer las métricas. Revisá que la migración esté aplicada.' }, { status: 503 }); }
}

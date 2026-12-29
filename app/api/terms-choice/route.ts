import { NextRequest, NextResponse } from 'next/server';
import { setTermsAcceptance } from '../../../lib/privacy-choice';

export const runtime = 'nodejs';
export async function POST(req: NextRequest) {
  if (req.headers.get('origin') !== req.nextUrl.origin) return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (body?.accepted !== true) return NextResponse.json({ error: 'Aceptación inválida' }, { status: 400 });
  const response = NextResponse.json({ ok: true });
  setTermsAcceptance(response);
  return response;
}

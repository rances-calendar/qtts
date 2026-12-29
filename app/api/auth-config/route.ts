import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  const url = process.env.AMPLIFY_BACKEND_URL;
  const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ error: 'Registro disponible en el entorno de pruebas' }, { status: 503 });
  return NextResponse.json({ url, publishableKey: key });
}

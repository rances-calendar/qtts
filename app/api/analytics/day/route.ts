import { createServerAdmin } from '@aws-amplifygen3/auth-js/server';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import { NextRequest, NextResponse } from 'next/server';
import { analyticsDay } from '../../../../lib/analytics';
import { isBackofficeUser } from '../../../../lib/backoffice';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  if (!await isBackofficeUser()) return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
  const day = req.nextUrl.searchParams.get('date') || '';
  const offset = Number(req.nextUrl.searchParams.get('offset') || 0);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isSafeInteger(offset) || offset < 0) return NextResponse.json({ error: 'Fecha o página inválida' }, { status: 400 });
  try {
    const detail = await analyticsDay(day, offset);
    const url = process.env.AMPLIFY_BACKEND_URL;
    const admin = url ? createServerAdmin({ baseUrl: `${url}/auth`, awsCredentialsProvider: fromNodeProviderChain() }) : null;
    const owners = [...new Set(detail.rows.map(row => row.ownerId).filter((id): id is string => Boolean(id)))];
    const names: Record<string, { name: string; email: string | null }> = {};
    for (let start = 0; start < owners.length; start += 10) {
      await Promise.all(owners.slice(start, start + 10).map(async id => {
        if (!admin) return;
        const result = await admin.getUser({ id });
        if (result.data?.user) names[id] = { name: result.data.user.name || 'Cuenta', email: result.data.user.email || null };
      }));
    }
    return NextResponse.json({ ...detail, rows: detail.rows.map(row => ({ ...row, user: row.ownerId ? names[row.ownerId] || null : null })) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { console.error('No se pudo leer el detalle diario', error); return NextResponse.json({ error: 'No se pudo cargar ese día' }, { status: 503 }); }
}

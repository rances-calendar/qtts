import { NextResponse } from 'next/server';
import { isBackofficeUser } from '../../../lib/backoffice';
export const runtime = 'nodejs';
export async function GET() {
  return NextResponse.json({ allowed: await isBackofficeUser() }, { headers: { 'Cache-Control': 'no-store' } });
}

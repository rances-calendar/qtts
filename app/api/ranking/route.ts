import { NextRequest, NextResponse } from 'next/server';
import { rankingForProvince } from '../../../lib/persistent-run';
import { localRankingForProvince } from '../../../lib/local-ranking';
import { rankingMode } from '../../../lib/ranking-mode';

export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  try {
    const province = request.nextUrl.searchParams.get('province');
    const mode = rankingMode();
    const rows = mode === 'local' ? await localRankingForProvince(province) : await rankingForProvince(province);
    return NextResponse.json(rows.slice(0, 100).map(({ nickname, province, score, position }) => ({ nickname, province, score, position })), { headers: { 'Cache-Control': 'no-store', 'X-QTTS-Ranking-Mode': mode } });
  } catch { return NextResponse.json({ error: 'No se pudo cargar el ranking' }, { status: 503 }); }
}

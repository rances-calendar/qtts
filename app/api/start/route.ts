import { NextRequest, NextResponse } from 'next/server';
import { view } from '../../../lib/game';
import { startPortableRun } from '../../../lib/portable-run';
import { allowRequest, startPersistentRun } from '../../../lib/persistent-run';
import { currentUser } from '../../../lib/server-user';
import { visitorId } from '../../../lib/analytics';
import { readAnalyticsChoice } from '../../../lib/privacy-choice';
export const runtime = 'nodejs';
export async function POST(req:NextRequest){
  try {
    if (process.env.AMPLIFY_BACKEND_URL) {
      const ip=req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
      if(!await allowRequest(ip,'start')) return NextResponse.json({error:'Demasiados intentos. Esperá un minuto.'},{status:429});
      const user=await currentUser();
      const cookieResponse = NextResponse.json({});
      const id = readAnalyticsChoice(req) === 'accepted' ? visitorId(req, cookieResponse) : null;
      const response = NextResponse.json(await startPersistentRun(user?.id||null, id));
      const cookie = cookieResponse.headers.get('set-cookie');
      if (cookie) response.headers.set('set-cookie', cookie);
      return response;
    }
    return NextResponse.json(view(await startPortableRun()));
  } catch(error){console.error('No se pudo iniciar la racha',error);return NextResponse.json({error:'No se pudo iniciar la racha. Intentá de nuevo.'},{status:500})}
}

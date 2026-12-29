import { NextRequest, NextResponse } from 'next/server';
import { giveHint, view } from '../../../lib/game';
import { openRun, sealRun } from '../../../lib/portable-run';
import { allowRequest, hintPersistentRun } from '../../../lib/persistent-run';
export const runtime = 'nodejs';
export async function POST(req:NextRequest){try{const {runId}=await req.json();if(typeof runId!=='string')return NextResponse.json({error:'Racha inválida'},{status:400});if(process.env.AMPLIFY_BACKEND_URL){const ip=req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';if(!await allowRequest(ip,'play'))return NextResponse.json({error:'Demasiados intentos. Esperá un minuto.'},{status:429});return NextResponse.json(await hintPersistentRun(runId))}const {run,issuedAt}=await openRun(runId);giveHint(run);run.id=sealRun(run,issuedAt);return NextResponse.json(view(run))}catch(error){console.error('No se pudo dar la pista',error);return NextResponse.json({error:'No se pudo dar la pista. Intentá de nuevo.'},{status:400})}}

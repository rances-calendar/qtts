import {NextRequest,NextResponse} from 'next/server';
import {readCatalog,saveCatalog} from '../../../lib/catalog';
import {isBackofficeUser} from '../../../lib/backoffice';
export const runtime='nodejs';
export async function GET(){if(!await isBackofficeUser())return NextResponse.json({error:'Acceso denegado'},{status:403});try{return NextResponse.json(await readCatalog(),{headers:{'Cache-Control':'no-store'}})}catch(error){console.error('No se pudo leer el catálogo',error);return NextResponse.json({error:'No se pudo leer el catálogo'},{status:503})}}
export async function PUT(req:NextRequest){if(!await isBackofficeUser())return NextResponse.json({error:'Acceso denegado'},{status:403});if(req.headers.get('origin')!==req.nextUrl.origin)return NextResponse.json({error:'Origen no permitido'},{status:403});try{const entries=await req.json();await saveCatalog(entries);return NextResponse.json({count:entries.length})}catch(error){console.error('No se pudo guardar el catálogo',error);return NextResponse.json({error:'No se pudo guardar el catálogo. Revisá las fichas e intentá de nuevo.'},{status:400})}}

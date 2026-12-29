import {readFile,writeFile,rename} from 'node:fs/promises';
import {createClient} from '@aws-amplifygen3/backend-client-js';
import {fromNodeProviderChain} from '@aws-sdk/credential-providers';
import path from 'node:path';
import {Question} from './game';
import {displayHint,displayPrompt} from './question-context';
export type Entry=Question & {status:'draft'|'active'};
const file=path.join(process.cwd(),'content','questions.json');
function cloud(){const url=process.env.AMPLIFY_BACKEND_URL;return url?createClient(url,{awsCredentialsProvider:fromNodeProviderChain()}):null}
function cleanCatalog(entries:Entry[]):Entry[]{return entries.map(question=>({...question,variants:question.variants.map(variant=>({...variant,prompt:displayPrompt(variant.prompt),hint:displayHint(question,variant)}))}))}
async function bundledCatalog():Promise<Entry[]>{return cleanCatalog(JSON.parse(await readFile(file,'utf8')))}
export async function readCatalog():Promise<Entry[]>{
  const db=cloud();if(!db)return bundledCatalog();
  const existing=await db.from('question_catalog').select('entries').eq('id',1).maybeSingle();
  if(existing.error)throw new Error('No se pudo leer el catálogo');
  if(existing.data)return cleanCatalog(existing.data.entries as Entry[]);
  const seed=await bundledCatalog();
  const inserted=await db.from('question_catalog').insert({id:1,entries:seed}).select('entries').single();
  if(!inserted.error)return cleanCatalog(inserted.data.entries as Entry[]);
  const retry=await db.from('question_catalog').select('entries').eq('id',1).single();
  if(retry.error)throw new Error('No se pudo iniciar el catálogo');
  return cleanCatalog(retry.data.entries as Entry[]);
}
export async function saveCatalog(entries:Entry[]){
  validateCatalog(entries);
  const db=cloud();
  if(db){
    await readCatalog();
    const saved=await db.from('question_catalog').update({entries,updated_at:new Date().toISOString()}).eq('id',1).select('id').single();
    if(saved.error)throw new Error('No se pudo guardar el catálogo');
    return;
  }
  const temp=file+'.tmp';await writeFile(temp,JSON.stringify(entries,null,2),'utf8');await rename(temp,file)
}
export function validateCatalog(entries:Entry[]){if(!Array.isArray(entries))throw new Error('El catálogo debe ser una lista');const ids=new Set<string>();for(const q of entries){if(!q.id||ids.has(q.id))throw new Error('ID vacío o repetido: '+q.id);ids.add(q.id);if(!['draft','active'].includes(q.status)||![1,2,3,4,5].includes(q.difficulty)||!['word','phrase','write','choice'].includes(q.mode)||!Array.isArray(q.variants)||!q.variants.length)throw new Error('Ficha inválida: '+q.id);for(const v of q.variants){if(!v.prompt?.trim()||!v.answer?.trim()||!v.hint?.trim())throw new Error('Variante incompleta: '+q.id);if(v.context!==undefined&&(typeof v.context!=='string'||v.context.length>140))throw new Error('Contexto inválido: '+q.id);if(q.mode==='choice'&&(!Array.isArray(v.options)||v.options.length<2||!v.options.includes(v.answer)))throw new Error('Opciones inválidas: '+q.id)}}}

import { createHmac } from 'node:crypto';
import { createClient } from '@aws-amplifygen3/backend-client-js';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import { readCatalog } from './catalog';
import { createRun, normalize, seenSteps, view, type Question, type Run, type Step } from './game';
import { validAccessory } from './player-profile';
import type { AccessoryId } from './mascot';
import { provinces, validatePublicIdentity, type PublicIdentity } from './ranking';

export type DbRun = {
  id: string;
  owner_id: string | null;
  snapshot: Question[];
  steps: Step[];
  position: number;
  score: number;
  correct_count: number;
  hinted: boolean;
  finished: boolean;
  last_result: Run['last'] | null;
  created_at: string;
};

function admin() {
  const url = process.env.AMPLIFY_BACKEND_URL;
  if (!url) throw new Error('El backend de Amplify no está configurado');
  return createClient(url, { awsCredentialsProvider: fromNodeProviderChain() });
}

function checked<T>(data: T, error: { message?: string; code?: string } | null): T {
  if (error) throw new Error(`Backend ${error.code || ''}: ${error.message || 'error'}`);
  return data;
}

function hydrate(row: DbRun): Run {
  return {
    id: row.id,
    questions: row.snapshot,
    steps: row.steps,
    index: row.position - 1,
    score: row.score,
    correct: row.correct_count,
    hint: row.hinted,
    finished: row.finished,
    last: row.last_result || undefined,
    requests: new Map(),
  };
}

export async function startPersistentRun(ownerId: string | null, visitorId: string | null = null) {
  type RecentRun = { id: string; steps: Step[]; position: number; created_at: string };
  const historyQueries = [
    ...(ownerId ? [admin().from('runs').select('id,steps,position,created_at').eq('owner_id', ownerId).order('created_at', { ascending: false }).limit(12)] : []),
    ...(visitorId ? [admin().from('runs').select('id,steps,position,created_at').eq('visitor_id', visitorId).order('created_at', { ascending: false }).limit(12)] : []),
  ];
  const [entries, history] = await Promise.all([readCatalog(), Promise.all(historyQueries)]);
  const catalog = entries.filter(question => question.status === 'active');
  if (!catalog.length) throw new Error('No hay preguntas activas');
  const rows = new Map<string, RecentRun>();
  for (const result of history) for (const row of checked(result.data as RecentRun[], result.error) || []) rows.set(row.id, row);
  const recentSeen = [...rows.values()].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 12).map(row => seenSteps(row.steps, row.position));
  const selected = createRun(Math.random, catalog, recentSeen);
  const snapshot = selected.steps.map(step => {
    const question = catalog.find(candidate => candidate.id === step.id)!;
    return { ...question, variants: [question.variants[step.variant]] };
  });
  const steps = selected.steps.map(step => ({ id: step.id, variant: 0 }));
  const result = await admin().from('runs').insert({
    id: selected.id, owner_id: ownerId, visitor_id: visitorId, snapshot, steps,
  }).select().single();
  return view(hydrate(checked(result.data as DbRun, result.error)));
}

async function fetchRun(runId: string) {
  const result = await admin().from('runs').select('*').eq('id', runId).maybeSingle();
  const row = checked(result.data as DbRun | null, result.error);
  if (!row) throw new Error('Racha no encontrada');
  return row;
}

export async function hintPersistentRun(runId: string) {
  const result = await admin().rpc('qtts_give_hint', { p_run_id: runId });
  const row = checked(result.data as DbRun | null, result.error);
  if (!row) throw new Error('Racha no encontrada');
  return view(hydrate(row));
}

export async function answerPersistentRun(runId: string, response: string, requestId: string, level: number) {
  const row = await fetchRun(runId);
  if (row.finished || row.position !== level) return view(hydrate(row));
  const step = row.steps[row.position - 1];
  const question = row.snapshot.find(candidate => candidate.id === step?.id);
  const variant = question?.variants[step?.variant];
  if (!variant) throw new Error('Pregunta de la racha inválida');
  const correct = [variant.answer, ...(variant.accepted || [])].some(answer => normalize(answer) === normalize(response));
  const result = await admin().rpc('qtts_answer_run', {
    p_run_id: runId,
    p_request_id: requestId,
    p_level: level,
    p_response: response,
    p_correct: correct,
    p_correct_answer: variant.answer,
  });
  const updated = checked(result.data as DbRun | null, result.error);
  if (!updated) throw new Error('Racha no encontrada');
  return view(hydrate(updated));
}

export async function recentRunsForUser(ownerId: string) {
  const result = await admin().from('runs')
    .select('id,position,score,correct_count,finished,last_result,created_at')
    .eq('owner_id', ownerId).order('created_at', { ascending: false }).limit(20);
  return checked(result.data, result.error);
}

export async function abandonPersistentRun(runId: string, ownerId: string | null) {
  const row = await fetchRun(runId);
  if (row.finished || row.owner_id !== ownerId) throw new Error('Esa racha ya no se puede descartar');
  const result = await admin().from('runs').delete().eq('id', runId).eq('finished', false).select('id').maybeSingle();
  checked(result.data, result.error);
}

export async function playerProfileForUser(ownerId: string) {
  const [recent, best, longest, profile] = await Promise.all([
    recentRunsForUser(ownerId),
    admin().from('runs').select('id,position,score,correct_count,finished,last_result,created_at').eq('owner_id', ownerId).eq('finished', true).order('correct_count', { ascending: false }).order('score', { ascending: false }).limit(1).maybeSingle(),
    admin().from('runs').select('correct_count').eq('owner_id', ownerId).order('correct_count', { ascending: false }).limit(1).maybeSingle(),
    admin().from('player_profiles').select('selected_accessory,nickname,province').eq('owner_id', ownerId).maybeSingle(),
  ]);
  const bestRun = checked(best.data as DbRun | null, best.error);
  const maxCompleted = checked(longest.data as { correct_count: number } | null, longest.error)?.correct_count || 0;
  const details = checked(profile.data as { selected_accessory: AccessoryId; nickname: string | null; province: string | null } | null, profile.error);
  const selected = details?.selected_accessory || 'none';
  const national = await rankingForProvince(null);
  const provincial = details?.province ? await rankingForProvince(details.province) : [];
  return { recent, best: bestRun, maxCompleted, selectedAccessory: validAccessory(selected, maxCompleted) ? selected : 'none', nickname: details?.nickname || '', province: details?.province || '', nationalPosition: national.find(row => row.ownerId === ownerId)?.position || null, provincialPosition: provincial.find(row => row.ownerId === ownerId)?.position || null };
}

type RankingRow = { ownerId: string | null; nickname: string; province: string | null; score: number; position: number };

export async function rankingForProvince(province: string | null): Promise<RankingRow[]> {
  if (province && !provinces.includes(province as typeof provinces[number])) throw new Error('Provincia inválida');
  const result = await admin().rpc('qtts_ranking', { p_province: province });
  return checked(result.data as RankingRow[], result.error) || [];
}

export async function savePlayerDetails(ownerId: string, nickname: unknown, province: unknown) {
  const identity = validatePublicIdentity(nickname, province);
  const result = await admin().from('player_profiles').upsert({ owner_id: ownerId, ...identity, updated_at: new Date().toISOString() }).select('nickname,province').single();
  if (result.error?.code === '23505') throw new Error('Ese apodo ya está en uso');
  return checked(result.data as { nickname: string; province: string }, result.error);
}

export class GuestRankingError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function publishGuestRun(runId: string, identity: PublicIdentity) {
  // The unguessable run ID is the guest's bearer capability. Never include it in public rankings.
  const result = await admin().rpc('qtts_publish_guest_run', {
    p_run_id: runId, p_nickname: identity.nickname, p_province: identity.province,
  });
  if (result.error?.code === '23505') throw new GuestRankingError('Ese apodo ya está en uso. Probá con otro.', 409);
  if (result.error?.code === 'QG001') throw new GuestRankingError('Solo podés publicar una racha de invitado que ya terminó.', 409);
  return checked(result.data as PublicIdentity & { score: number }, result.error);
}

export async function savePlayerAccessory(ownerId: string, accessory: unknown) {
  const longest = await admin().from('runs').select('correct_count').eq('owner_id', ownerId).order('correct_count', { ascending: false }).limit(1).maybeSingle();
  const completed = checked(longest.data as { correct_count: number } | null, longest.error)?.correct_count || 0;
  if (!validAccessory(accessory, completed)) throw new Error('Ese accesorio todavía no está desbloqueado');
  const result = await admin().from('player_profiles').upsert({ owner_id: ownerId, selected_accessory: accessory, updated_at: new Date().toISOString() }).select('selected_accessory').single();
  return checked(result.data as { selected_accessory: AccessoryId }, result.error).selected_accessory;
}

export async function allowRequest(ip: string, action: 'start' | 'play' | 'visit' | 'publish') {
  const secret = process.env.QTTS_RUN_SECRET;
  if (!secret) throw new Error('Falta QTTS_RUN_SECRET');
  const digest = createHmac('sha256', secret).update(ip).digest('hex');
  const result = await admin().rpc('qtts_check_rate', {
    p_client_key: `${action}:${digest}`,
    p_limit: action === 'publish' ? 5 : action === 'start' ? 20 : action === 'visit' ? 60 : 180,
  });
  return checked(result.data as boolean, result.error);
}

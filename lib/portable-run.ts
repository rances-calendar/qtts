import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { readCatalog } from './catalog';
import { createRun, type Run, type Step } from './game';

type SavedRun = {
  version: 1;
  issuedAt: number;
  steps: Step[];
  index: number;
  score: number;
  correct: number;
  hint: boolean;
  finished: boolean;
  last?: Run['last'];
};

const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function key() {
  const encoded = process.env.QTTS_RUN_SECRET;
  if (!encoded) throw new Error('Falta QTTS_RUN_SECRET en el servidor');
  const value = Buffer.from(encoded, 'base64');
  if (value.length !== 32) throw new Error('QTTS_RUN_SECRET debe tener 32 bytes en base64');
  return value;
}

export function sealRun(run: Run, issuedAt = Date.now()) {
  const payload: SavedRun = {
    version: 1, issuedAt, steps: run.steps, index: run.index,
    score: run.score, correct: run.correct, hint: run.hint,
    finished: run.finished, ...(run.last ? { last: run.last } : {}),
  };
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), nonce);
  const content = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), content]).toString('base64url');
}

export async function openRun(token: string): Promise<{ run: Run; issuedAt: number }> {
  if (typeof token !== 'string' || token.length > 12000) throw new Error('Racha inválida');
  try {
    const raw = Buffer.from(token, 'base64url');
    if (raw.length < 29) throw new Error('Token incompleto');
    const decipher = createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const saved = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8')) as SavedRun;
    if (saved.version !== 1 || !Number.isSafeInteger(saved.issuedAt) || saved.issuedAt > Date.now() + 60000 || Date.now() - saved.issuedAt > MAX_AGE_MS || !Array.isArray(saved.steps) || saved.steps.length > 100 || !Number.isInteger(saved.index) || saved.index < 0 || saved.index >= saved.steps.length || !Number.isInteger(saved.score) || saved.score < 0 || !Number.isInteger(saved.correct) || saved.correct < 0 || typeof saved.hint !== 'boolean' || typeof saved.finished !== 'boolean') {
      throw new Error('Estado inválido');
    }
    const questions = (await readCatalog()).filter(question => question.status === 'active');
    if (saved.steps.some(step => !questions.some(question => question.id === step.id && Number.isInteger(step.variant) && step.variant >= 0 && step.variant < question.variants.length))) {
      throw new Error('Pregunta no disponible');
    }
    const run: Run = { id: token, questions, steps: saved.steps, index: saved.index, score: saved.score, correct: saved.correct, hint: saved.hint, finished: saved.finished, last: saved.last, requests: new Map() };
    return { run, issuedAt: saved.issuedAt };
  } catch {
    throw new Error('Esta racha ya no está disponible. Empezá otra.');
  }
}

export async function startPortableRun() {
  const questions = (await readCatalog()).filter(question => question.status === 'active');
  if (!questions.length) throw new Error('No hay preguntas activas');
  const run = createRun(Math.random, questions);
  run.id = sealRun(run);
  return run;
}

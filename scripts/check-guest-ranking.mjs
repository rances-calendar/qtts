// Local browser + real SQL regression check. No AWS calls or persistent test data.
// Run after npm run build: node scripts/check-guest-ranking.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFile, mkdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { chromium } from 'playwright-core';

const db = new PGlite();
const folder = 'outputs/guest-ranking-validation';
await mkdir(folder, { recursive: true });
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create table auth."user" (id text primary key);`);
for (const file of ['20261218034537_persistent_guest_and_member_runs.sql', '20261218150000_player_profile_accessory.sql', '20261219120000_rankings.sql', '20261228200000_guest_ranking.sql']) {
  await db.exec(await readFile(new URL(`../migrations/${file}`, import.meta.url), 'utf8'));
}
await db.exec(`insert into auth."user" values ('fixture-member');
  insert into public.player_profiles (owner_id, nickname, province) values ('fixture-member','Reservado','Heredia');
  set role service_role;`);

// Minimal PostgREST transport fixture: execute the actual application RPCs in Postgres.
const backend = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  try {
    let body = '';
    for await (const chunk of req) body += chunk;
    const p = body ? JSON.parse(body) : {};
    const method = new URL(req.url, 'http://localhost').pathname.split('/').pop();
    const calls = {
      qtts_check_rate: ['select public.qtts_check_rate($1,$2) as result', [p.p_client_key, p.p_limit]],
      qtts_publish_guest_run: ['select public.qtts_publish_guest_run($1,$2,$3) as result', [p.p_run_id, p.p_nickname, p.p_province]],
      qtts_ranking: ['select public.qtts_ranking($1) as result', [p.p_province]],
    };
    if (!calls[method]) { res.writeHead(404); res.end(JSON.stringify({ message: 'Unknown fixture endpoint' })); return; }
    const { rows } = await db.query(...calls[method]);
    res.end(JSON.stringify(rows[0].result));
  } catch (error) {
    res.writeHead(error.code === '23505' ? 409 : 400);
    res.end(JSON.stringify({ code: error.code, message: error.message }));
  }
});
await new Promise(resolve => backend.listen(0, '127.0.0.1', resolve));
const port = Number(process.env.QTTS_TEST_PORT || 3107);
const base = `http://localhost:${port}`;
const web = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], {
  windowsHide: true,
  env: { ...process.env, AMPLIFY_BACKEND_URL: `http://127.0.0.1:${backend.address().port}`, AMPLIFY_BACKEND_PUBLISHABLE_KEY: '', QTTS_RUN_SECRET: randomUUID() },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let webLogs = '';
web.stdout.on('data', chunk => { webLogs += chunk.toString(); });
web.stderr.on('data', chunk => { webLogs += chunk.toString(); });
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (web.exitCode !== null) throw new Error(`Test server exited: ${webLogs}`);
    try { if ((await fetch(base)).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  assert(ready, `Test server did not start: ${webLogs}`);
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  let index = 0;
  for (const [name, viewport] of Object.entries({ mobile: { width: 360, height: 640 }, tablet: { width: 768, height: 1024 }, desktop: { width: 1440, height: 1000 } })) {
    index++;
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block', extraHTTPHeaders: { 'x-forwarded-for': `192.0.2.${index}` } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const id = randomUUID();
    await db.query(`insert into public.runs (id,snapshot,steps,score,finished) values ($1,'[]','[]',26,true)`, [id]);
    const run = { id, level: 11, total: 100, correct: 10, score: 26, finished: false, question: { mode: 'write', prompt: 'Pregunta de prueba', context: '', hint: null, canHint: false } };
    // Only gameplay is stubbed; publication and ranking use the real Next routes and SQL.
    await page.route('**/api/start', route => route.fulfill({ json: run }));
    await page.route('**/api/answer', route => route.fulfill({ json: { ...run, finished: true, question: null, last: { correct: false, answer: 'Pura vida', level: 11, points: 0 } } }));
    await page.goto(base);
    await page.getByRole('button', { name: 'Rechazar métricas', exact: true }).click();
    await page.getByRole('dialog', { name: 'Tu privacidad en QTTs' }).waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: /Jugar como invitado/ }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('.social-links img').count(), 2);
    assert(await page.locator('.social-links img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0)));
    await page.screenshot({ path: `${folder}/${name}-home.png`, fullPage: true });
    await page.getByRole('button', { name: /Jugar como invitado/ }).click();
    await page.getByRole('textbox', { name: 'Tu respuesta' }).fill('incorrecta');
    await page.getByRole('button', { name: 'Responder', exact: true }).click();
    await page.getByRole('heading', { name: 'Dejá tu huella en el ranking' }).waitFor();
    await page.getByLabel('Apodo público').fill('Reservado');
    await page.getByLabel('Provincia', { exact: true }).selectOption('Heredia');
    await page.getByRole('button', { name: 'Guardar racha en el ranking' }).click();
    await page.getByRole('alert').filter({ hasText: 'Ese apodo ya está en uso' }).waitFor();
    await page.getByLabel('Apodo público').fill(`Invitado ${name}`);
    await page.screenshot({ path: `${folder}/${name}-form.png`, fullPage: true });
    const metrics = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert(metrics.scroll <= metrics.width, `${name}: horizontal overflow`);
    const header = await page.locator('.result-screen>header').boundingBox();
    const mascot = await page.locator('.result-screen>.mascot-stage').boundingBox();
    assert(header.y + header.height <= mascot.y, `${name}: header overlaps mascot`);
    await page.getByRole('button', { name: 'Guardar racha en el ranking' }).click();
    await page.getByRole('status').filter({ hasText: 'Tu marca quedó publicada' }).waitFor();
    await page.getByRole('img', { name: new RegExp(`para Invitado ${name}`) }).waitFor();
    const retry = await page.request.post(`${base}/api/ranking/guest`, { headers: { origin: base }, data: { runId: id, nickname: 'Cambio rechazado', province: 'Cartago', score: 9999 } });
    assert.equal(retry.status(), 200);
    assert.deepEqual(await retry.json(), { nickname: `Invitado ${name}`, province: 'Heredia', score: 26 });
    await page.screenshot({ path: `${folder}/${name}-published.png`, fullPage: true });
    await page.getByRole('link', { name: 'Ver mi marca en el ranking' }).click();
    await page.locator('.ranking-list li').filter({ hasText: `Invitado ${name}` }).waitFor();
    await page.locator('.ranking-filter select').selectOption('Heredia');
    await page.locator('.ranking-list li').filter({ hasText: `Invitado ${name}` }).waitFor();
    assert.deepEqual(errors, []);
    console.log(`${name}: icons, conflict, publication, retry, card identity, national/provincial ranking and layout OK`);
    await context.close();
  }
} catch (error) {
  console.error(webLogs);
  throw error;
} finally {
  await browser?.close();
  web.kill();
  backend.closeAllConnections();
  await new Promise(resolve => backend.close(resolve));
  await db.close();
}

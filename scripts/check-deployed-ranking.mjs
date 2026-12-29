// Smoke test an explicitly selected deployed environment; cleans up its own guest run.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createClient } from '@aws-amplifygen3/backend-client-js';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';

const base = process.env.QTTS_TEST_BASE_URL;
assert(base && new URL(base).protocol === 'https:', 'Set QTTS_TEST_BASE_URL to the intended HTTPS deployment');
const label = process.env.QTTS_TEST_ENV || 'deployed';
assert(/^[a-z-]+$/.test(label));
const folder = `outputs/deployment-validation/${label}`;
await mkdir(folder, { recursive: true });
const nickname = `Prueba deploy ${Date.now()}`;
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
let runId;
let db;
try {
  const configResponse = await fetch(`${base}/api/auth-config`);
  assert.equal(configResponse.status, 200);
  const config = await configResponse.json();
  db = createClient(config.url, { awsCredentialsProvider: fromNodeProviderChain() });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', async response => {
    if (response.url() === `${base}/api/start` && response.ok()) runId = (await response.json()).id;
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Rechazar métricas', exact: true }).click();
  await page.getByRole('dialog', { name: 'Tu privacidad en QTTs' }).waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.social-links img').count(), 2);
  assert(await page.locator('.social-links img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0)));
  await page.screenshot({ path: `${folder}/home.png`, fullPage: true });
  await page.getByRole('button', { name: /Jugar como invitado/ }).click();
  await page.locator('.question-card').waitFor();
  assert(runId);
  await page.route('**/api/answer', async route => {
    await route.continue({ postData: JSON.stringify({ ...route.request().postDataJSON(), response: '__respuesta_incorrecta_de_prueba__' }) });
  });
  const input = page.locator('.question-card input');
  if (await input.count()) await input.fill('x');
  else await page.locator('.question-card .options button').first().click();
  await page.getByRole('button', { name: 'Responder', exact: true }).click();
  await page.getByRole('heading', { name: 'Dejá tu huella en el ranking' }).waitFor();
  assert.equal(await page.locator('.guest-ranking-local').count(), 0);
  await page.getByLabel('Apodo público').fill(nickname);
  await page.getByLabel('Provincia', { exact: true }).selectOption('Heredia');
  await page.screenshot({ path: `${folder}/guest-form.png`, fullPage: true });
  await page.getByRole('button', { name: 'Guardar racha en el ranking' }).click();
  await page.getByRole('status').filter({ hasText: 'Tu marca quedó publicada' }).waitFor();
  await page.screenshot({ path: `${folder}/published.png`, fullPage: true });
  const retry = await context.request.post(`${base}/api/ranking/guest`, { headers: { origin: base }, data: { runId, nickname: 'No duplicar', province: 'Cartago', score: 999 } });
  assert.equal(retry.status(), 200);
  assert.deepEqual(await retry.json(), { nickname, province: 'Heredia', score: 0 });
  const anonymous = createClient(config.url, config.publishableKey);
  const privateRead = await anonymous.from('ranking_names').select('nickname').limit(1);
  assert.equal(privateRead.error?.code, '42501', 'Browser must not read the private nickname registry');
  const privateWrite = await anonymous.rpc('qtts_publish_guest_run', { p_run_id: runId, p_nickname: 'No autorizado', p_province: 'Heredia' });
  assert.equal(privateWrite.error?.code, '42501', 'Browser must not call the publication RPC directly');
  for (const suffix of ['', '?province=Heredia']) {
    const response = await context.request.get(`${base}/api/ranking${suffix}`);
    assert.equal(response.status(), 200);
    assert.equal(response.headers()['x-qtts-ranking-mode'], 'public');
    const rows = await response.json();
    assert.equal(rows.filter(row => row.nickname === nickname).length, 1);
    assert(rows.every(row => !('runId' in row) && !('ownerId' in row)));
  }
  assert.deepEqual(errors, []);
  console.log(`${label}: real guest publication, duplicate protection, server score, national/provincial ranking and SVG icons OK`);
  await writeFile(`${folder}/result.json`, JSON.stringify({ url: base, verifiedAt: new Date().toISOString(), checks: 'passed' }, null, 2));
} finally {
  await browser.close();
  if (runId && db) {
    const deleted = await db.from('runs').delete().eq('id', runId).is('owner_id', null).select('id');
    if (deleted.error) throw new Error(`Could not remove the test run: ${deleted.error.message}`);
    assert.equal(deleted.data?.length, 1);
    const remaining = await db.from('ranking_names').select('run_id').eq('run_id', runId);
    if (remaining.error) throw new Error(remaining.error.message);
    assert.equal(remaining.data?.length, 0);
    console.log(`${label}: temporary guest run and its publication removed`);
  }
}

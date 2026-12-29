// Checks the actual portable game + local ranking at the running dev server.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

const base = process.env.QTTS_TEST_BASE_URL || 'http://localhost:3000';
const nickname = `Prueba local ${Date.now()}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const folder = 'outputs/local-ranking-validation';
await mkdir(folder, { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  const privacy = page.getByRole('button', { name: 'Rechazar métricas', exact: true });
  await privacy.click();
  await page.getByRole('dialog', { name: 'Tu privacidad en QTTs' }).waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: /Jugar como invitado/ }).click();
  await page.locator('.question-card').waitFor();
  // Force a wrong answer, but use the actual game endpoint and its verified result.
  await page.route('**/api/answer', async route => {
    const data = route.request().postDataJSON();
    await route.continue({ postData: JSON.stringify({ ...data, response: '__respuesta_incorrecta_de_prueba__' }) });
  });
  const input = page.locator('.question-card input');
  if (await input.count()) await input.fill('x');
  else await page.locator('.question-card .options button').first().click();
  await page.getByRole('button', { name: 'Responder', exact: true }).click();
  await page.getByRole('heading', { name: 'Dejá tu huella en el ranking' }).waitFor();
  await page.getByText('Ranking de prueba de este equipo.', { exact: false }).waitFor();
  await page.getByLabel('Apodo público').fill(nickname);
  await page.getByLabel('Provincia', { exact: true }).selectOption('Heredia');
  for (const [name, viewport] of Object.entries({ mobile: { width: 390, height: 844 }, tablet: { width: 768, height: 1024 }, desktop: { width: 1440, height: 1000 } })) {
    await page.setViewportSize(viewport);
    await page.screenshot({ path: `${folder}/${name}-form.png`, fullPage: true });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.getByRole('button', { name: 'Guardar racha en el ranking' }).click();
  await page.getByRole('status').filter({ hasText: 'guardada en el ranking de prueba' }).waitFor();
  await page.screenshot({ path: `${folder}/published.png`, fullPage: true });
  await page.getByRole('link', { name: 'Ver mi marca en el ranking' }).click();
  await page.locator('.ranking-list li').filter({ hasText: nickname }).waitFor();
  await page.reload();
  await page.locator('.ranking-list li').filter({ hasText: nickname }).waitFor();
  await page.locator('.ranking-filter select').selectOption('Heredia');
  await page.locator('.ranking-list li').filter({ hasText: nickname }).waitFor();
  assert.deepEqual(errors, []);
  console.log('localhost: real portable run, visible form, local publication, persistence on reload, provincial ranking and three viewport sizes OK');
} finally {
  await browser.close();
  // Delete only this check's entry; preserve every other local score.
  const db = new DatabaseSync(path.join(process.env.QTTS_LOCAL_DATA_DIR || '.local-data', 'ranking.sqlite'));
  try { db.prepare('DELETE FROM guest_entries WHERE nickname = ?').run(nickname); } finally { db.close(); }
}

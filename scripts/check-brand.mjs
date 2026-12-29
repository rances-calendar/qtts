import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const baseUrl = process.env.QTTS_TEST_BASE_URL || 'http://localhost:3000';
const folder = `outputs/brand-validation/${process.env.QTTS_TEST_BASE_URL ? 'beta' : 'local'}`;
await mkdir(folder, { recursive: true });
const catalog = JSON.parse(await readFile('content/questions.json', 'utf8'));

try {
  for (const [name, viewport] of Object.entries({ mobile: { width: 390, height: 844 }, compact: { width: 360, height: 640 }, desktop: { width: 1440, height: 900 } })) {
    const page = await browser.newPage({ viewport, acceptDownloads: true, reducedMotion: 'reduce' });
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('.brand-logo-hero').evaluate(image => image.decode());
    await page.screenshot({ path: `${folder}/${name}-home.png` });
    const metrics = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight, viewportWidth: innerWidth, viewportHeight: innerHeight }));
    if (metrics.scrollWidth > metrics.viewportWidth) throw new Error(`${name}: desborde horizontal ${JSON.stringify(metrics)}`);
    if (name === 'mobile' && metrics.scrollHeight > metrics.viewportHeight) throw new Error(`${name}: portada requiere scroll ${JSON.stringify(metrics)}`);
    if (name === 'mobile') {
      await page.getByRole('link', { name: 'Crear cuenta o iniciar sesión' }).click();
      await page.getByRole('heading', { name: 'Iniciar sesión' }).waitFor();
      await page.screenshot({ path: `${folder}/mobile-account.png` });
      await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('load');
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: /Jugar como invitado/ }).click();
      await page.locator('.question-card').waitFor();
      await page.screenshot({ path: `${folder}/mobile-game.png` });
      const prompt = await page.locator('.question-card h1').innerText();
      const options = page.locator('.question-card .options button');
      if (await options.count()) {
        const variant = catalog.flatMap(q => q.variants).find(v => v.prompt === prompt);
        if (!variant) throw new Error(`No se encontró la pregunta: ${prompt}`);
        const labels = await options.allTextContents();
        const wrong = labels.find(label => label !== variant.answer);
        if (!wrong) throw new Error('No se encontró una opción incorrecta');
        await page.getByRole('button', { name: wrong, exact: true }).click();
      } else {
        await page.locator('.question-card input').fill('xxxxxxxxxxxxxxxx');
      }
      await page.getByRole('button', { name: 'Responder' }).click();
      await page.getByRole('button', { name: /Descargar tarjeta/ }).waitFor();
      await page.screenshot({ path: `${folder}/mobile-result.png` });
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: /Descargar tarjeta/ }).click();
      const download = await downloadPromise;
      await download.saveAs(`${folder}/qtts-tarjeta.png`);
      const card = await sharp(`${folder}/qtts-tarjeta.png`).metadata();
      if (card.width !== 1080 || card.height !== 1350) throw new Error('Dimensiones incorrectas de la tarjeta');
    }
    await page.close();
    console.log(name, metrics);
  }
} finally {
  await browser.close();
}

/* Record the actual local Playground UI, using its bundled original illustration.
   No customer photos, generated video, or external service is used.
   Requirements: Node, Playwright (including its FFmpeg recorder), Chromium,
   ffmpeg + ffprobe. Run: node scripts/record_playground_demo.cjs
   CHROMIUM_PATH, PLAYGROUND_DEMO_PORT and PLAYGROUND_DEMO_OUTPUT are optional.
   Captions and a pointer marker are injected only in the recording tab. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const repo = path.resolve(__dirname, '..'), dist = path.join(repo, 'dist');
const output = path.join(dist, 'assets', 'playground');
const scratch = process.env.PLAYGROUND_DEMO_OUTPUT || path.join(os.tmpdir(), 'jessie-playground-recording');
const port = Number(process.env.PLAYGROUND_DEMO_PORT || 3011), origin = `http://127.0.0.1:${port}`;
fs.mkdirSync(output, { recursive: true }); fs.mkdirSync(scratch, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((request, response) => {
  const url = new URL(request.url, origin), file = path.resolve(dist, '.' + url.pathname);
  if (!file.startsWith(dist + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { response.writeHead(404); response.end(); return; }
  response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream'); fs.createReadStream(file).pipe(response);
});
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, Math.max(0, milliseconds)));
function run(command, args) { const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }); if (result.status !== 0) throw new Error(`${command} failed: ${result.stderr}`); return result.stdout; }
async function smoothMove(page, from, to, duration = 800) {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  for (let step = 1; step <= 30; step++) { const f = step / 30; await page.mouse.move(from.x + (to.x - from.x) * f, from.y + (to.y - from.y) * f); await sleep(duration / 30); }
  await page.mouse.up();
}
(async () => {
  await new Promise((resolve, reject) => server.listen(port, '127.0.0.1', resolve).on('error', reject));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  let recording, startOffset = 0;
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', recordVideo: { dir: scratch, size: { width: 1440, height: 900 } } });
    const recorderStarted = Date.now();
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(origin + '/playground.html'); await page.waitForLoadState('networkidle');
    await page.waitForFunction(() => document.querySelector('#backyard-photo').naturalWidth > 1);
    assert.ok(await page.locator('.plant-result[data-plant-id="english-lavender"]').count(), 'expanded lavender asset must be ready');

    // Rasterize only the site's original fictional illustration for a genuine
    // file-input upload demonstration. It never enters the website source tree.
    const png = await page.evaluate(async () => {
      const image = new Image(); image.src = 'assets/playground/example-backyard.svg'; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      canvas.getContext('2d').drawImage(image, 0, 0); return canvas.toDataURL('image/png').split(',')[1];
    });
    const upload = path.join(scratch, 'example-backyard-upload.png'); fs.writeFileSync(upload, Buffer.from(png, 'base64'));
    await page.addStyleTag({ content: '#demo-caption{position:fixed;z-index:9999;top:18px;left:50%;transform:translateX(-50%);padding:13px 24px;border:1px solid #839a7d;border-radius:8px;background:#173526f5;color:#f3f5e9;font:500 20px/1.2 Arial,sans-serif;pointer-events:none;white-space:nowrap;box-shadow:0 5px 22px #0003}#demo-pointer{position:fixed;z-index:10000;width:15px;height:15px;left:-40px;top:-40px;margin:-7.5px 0 0 -7.5px;border:2px solid white;border-radius:50%;background:#203b2dcc;box-shadow:0 1px 5px #0008;pointer-events:none;transition:transform .12s}#demo-pointer.is-down{transform:scale(1.65);background:#dce9c0a0}' });
    await page.evaluate(() => {
      const caption = document.createElement('div'); caption.id = 'demo-caption'; document.body.append(caption);
      const pointer = document.createElement('div'); pointer.id = 'demo-pointer'; document.body.append(pointer);
      document.addEventListener('pointermove', event => { pointer.style.left = event.clientX + 'px'; pointer.style.top = event.clientY + 'px'; });
      document.addEventListener('pointerdown', () => pointer.classList.add('is-down')); document.addEventListener('pointerup', () => pointer.classList.remove('is-down'));
    });
    const start = Date.now(), timeline = [];
    startOffset = Math.max(0, (start - recorderStarted) / 1000 - .15);
    const at = async seconds => sleep(seconds * 1000 - (Date.now() - start));
    const caption = async (seconds, text) => { await at(seconds); timeline.push({ seconds, text }); await page.locator('#demo-caption').evaluate((element, text) => { element.textContent = text; }, text); };
    const tap = async (x, y) => { const box = await page.locator('#photo-stage').boundingBox(); await page.mouse.click(box.x + box.width * x, box.y + box.height * y); };
    await caption(0, '1 / Choose your own photo');
    await at(1); await page.locator('#playground-mode-photo').click();
    await at(2); const picker = page.waitForEvent('filechooser'); await page.locator('#choose-photo').click(); await (await picker).setFiles(upload);
    await page.waitForFunction(() => document.querySelector('#backyard-photo').getAttribute('src')?.startsWith('blob:') && document.querySelector('#backyard-photo').complete);
    await caption(4, '2 / Search for a plant');
    await page.locator('#plant-search').click(); await page.locator('#plant-search').pressSequentially('hydrangea', { delay: 85 });
    await at(6); await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click();
    await at(7); await tap(.28, .80); assert.equal(await page.locator('.photo-plant').count(), 1);
    await caption(9, '3 / Drag it into position');
    await at(9.7); let box = await page.locator('.photo-plant').first().boundingBox();
    let from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await smoothMove(page, from, { x: from.x + 108, y: from.y - 26 });
    await caption(12, '4 / Adjust its size');
    await at(12.7); const slider = page.locator('#plant-size'); box = await slider.boundingBox();
    const range = await slider.evaluate(input => ({ min: +input.min, max: +input.max, value: +input.value }));
    const x = value => box.x + 8 + (box.width - 16) * (value - range.min) / (range.max - range.min);
    from = { x: x(range.value), y: box.y + box.height / 2 };
    await smoothMove(page, from, { x: x(Math.min(32, range.max)), y: from.y });
    await caption(16, '5 / Try another plant');
    await page.locator('#plant-search').fill(''); await page.locator('#plant-search').pressSequentially('lavender', { delay: 85 });
    await at(18); await page.locator('.plant-result[data-plant-id="english-lavender"]').click(); await tap(.73, .81);
    assert.equal(await page.locator('.photo-plant').count(), 2);
    await caption(20, '6 / Undo the last change');
    await at(21); await page.locator('#undo-photo').click(); assert.equal(await page.locator('.photo-plant').count(), 1);
    await caption(23, '7 / Reset and start again');
    await at(24); await page.locator('#reset-photo').click(); assert.equal(await page.locator('.photo-plant').count(), 0);
    await caption(26, 'Your photo stays in your browser.');
    await page.mouse.move(1420, 890); await at(30.6);
    assert.deepEqual(errors, []); recording = await page.video().path();
    await context.close();
    fs.writeFileSync(path.join(scratch, 'timeline.json'), JSON.stringify({ source: 'Actual local Playground UI; original bundled example illustration rasterized for upload; captions/pointer injected only in recording context', trimStart: startOffset, timeline, uiErrors: errors }, null, 2));
  } finally { await browser.close(); server.close(); }
  const movie = path.join(output, 'walkthrough.mp4'), poster = path.join(output, 'walkthrough-poster.jpg');
  run('ffmpeg', ['-y', '-v', 'error', '-ss', String(startOffset), '-i', recording, '-t', '30', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', movie]);
  run('ffmpeg', ['-y', '-v', 'error', '-ss', '19', '-i', movie, '-frames:v', '1', '-q:v', '2', poster]);
  const info = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height', '-of', 'json', movie]));
  assert.ok(+info.format.duration >= 25 && +info.format.duration <= 35); assert.ok(+info.format.size < 25 * 1024 * 1024);
  console.log(JSON.stringify({ movie, poster, info, recording, evidence: path.join(scratch, 'timeline.json') }, null, 2));
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });

/* Record the actual local Playground UI, using its generated empty-yard example.
   The background and featured plant cutouts are AI-generated; the video is a
   real browser screen recording of manual placement and editing.
   No customer photos, generated video, or external service is used by this script.
   Requirements: Node, Playwright (including its FFmpeg recorder), Chromium,
   ffmpeg + ffprobe. Run: node scripts/record_playground_demo.cjs
   --preview stages the final arrangement without replacing the video.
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
const preview = process.argv.includes('--preview'), durationSeconds = 50;
// The UI preset is the single layout source. The tutorial still places each
// element through visible controls, then demonstrates the explicit preset button.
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
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', ...(preview ? {} : {recordVideo: { dir: scratch, size: { width: 1440, height: 900 } }}) });
    const recorderStarted = Date.now();
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(origin + '/playground.html'); await page.waitForLoadState('networkidle');
    await page.waitForFunction(() => document.querySelector('#backyard-photo').naturalWidth > 1);
    assert.ok(await page.locator('.plant-result[data-plant-id="english-lavender"]').count(), 'expanded lavender asset must be ready');
    const design = await page.evaluate(() => window.PlaygroundExampleDesign);
    const catalog = new Map(await page.evaluate(() => window.PlaygroundPlants.map(plant => [plant.id,plant.commonName])));
    assert.equal(design.plantCount,18); assert.equal(design.bedCount,2);
    const beds = design.items.filter(item=>item.kind==='bed').map(item=>({...item,width:item.width*100}));
    const arrangement = design.items.filter(item=>item.kind==='plant').map(item=>({...item,query:catalog.get(item.id),width:item.width*100}));

    const upload = path.join(output, 'example-backyard.png');
    assert.ok(fs.existsSync(upload), 'new generated yard background must be ready');
    await page.addStyleTag({ content: '#demo-caption{position:fixed;z-index:9999;top:18px;left:50%;transform:translateX(-50%);padding:13px 24px;border:1px solid #839a7d;border-radius:8px;background:#173526f5;color:#f3f5e9;font:500 20px/1.2 Arial,sans-serif;pointer-events:none;white-space:nowrap;box-shadow:0 5px 22px #0003}#demo-pointer{position:fixed;z-index:10000;width:15px;height:15px;left:-40px;top:-40px;margin:-7.5px 0 0 -7.5px;border:2px solid white;border-radius:50%;background:#203b2dcc;box-shadow:0 1px 5px #0008;pointer-events:none;transition:transform .12s}#demo-pointer.is-down{transform:scale(1.65);background:#dce9c0a0}' });
    await page.evaluate(() => {
      const caption = document.createElement('div'); caption.id = 'demo-caption'; document.body.append(caption);
      const pointer = document.createElement('div'); pointer.id = 'demo-pointer'; document.body.append(pointer);
      document.addEventListener('pointermove', event => { pointer.style.left = event.clientX + 'px'; pointer.style.top = event.clientY + 'px'; });
      document.addEventListener('pointerdown', () => pointer.classList.add('is-down')); document.addEventListener('pointerup', () => pointer.classList.remove('is-down'));
    });
    const start = Date.now(), timeline = [];
    startOffset = Math.max(0, (start - recorderStarted) / 1000 - .15);
    const at = async seconds => preview ? undefined : sleep(seconds * 1000 - (Date.now() - start));
    const caption = async (seconds, text) => { await at(seconds); timeline.push({ seconds, elapsedSeconds:(Date.now()-start)/1000, text }); await page.locator('#demo-caption').evaluate((element, text) => { element.textContent = text; }, text); };
    const readScene = () => page.locator('.photo-element').evaluateAll(nodes => nodes.map(node=>({kind:node.dataset.kind,id:node.dataset.plantId||node.dataset.bedId,x:+node.dataset.x,y:+node.dataset.y,width:+node.dataset.width})));
    const drop = async (locator, entry) => {
      const stage = page.locator('#photo-stage'), box = await stage.boundingBox();
      await locator.dragTo(stage, {targetPosition:{x:box.width*entry.x,y:box.height*entry.y}});
    };
    const chooseAndPlace = async entry => {
      const search = page.locator('#plant-search');
      if (await search.inputValue() !== entry.query) {
        await search.fill('');
        if (preview) await search.fill(entry.query); else await search.pressSequentially(entry.query, { delay:25 });
      }
      await drop(page.locator(`.plant-result[data-plant-id="${entry.id}"]`), entry);
    };
    const resize = async percent => {
      const slider = page.locator('#plant-size'), box = await slider.boundingBox();
      const range = await slider.evaluate(input => ({ min:+input.min, max:+input.max, value:+input.value }));
      const x = value => box.x + 8 + (box.width - 16) * (value - range.min) / (range.max - range.min);
      await smoothMove(page, { x:x(range.value), y:box.y+box.height/2 }, { x:x(percent), y:box.y+box.height/2 }, 350);
    };
    await caption(0, '1 / Choose your own photo');
    await at(1); await page.locator('#playground-mode-photo').click();
    await at(2); const picker = page.waitForEvent('filechooser'); await page.locator('#choose-photo').click(); await (await picker).setFiles(upload);
    await page.waitForFunction(() => document.querySelector('#backyard-photo').getAttribute('src')?.startsWith('blob:') && document.querySelector('#backyard-photo').complete);
    await caption(3, '2 / Define two planting beds');
    await page.locator('#plant-search').fill('Canadian serviceberry');
    await page.locator('#bed-tools summary').click();
    for (let index=0; index<beds.length; index++) {
      await at(3.5+index*1.4);
      await drop(page.locator(`.bed-option[data-bed-id="${beds[index].id}"]`), beds[index]);
      await resize(beds[index].width);
    }
    assert.equal(await page.locator('.photo-bed').count(), 2);
    await page.locator('#bed-tools summary').click();
    await page.evaluate(()=>window.scrollTo(0,0));
    for (let index=0; index<arrangement.length; index++) {
      await at(7+index*2);
      if (index===0) await caption(7, '3 / Drag plants into the beds');
      if (index===3) await caption(13, '4 / Resize and layer the planting');
      await chooseAndPlace(arrangement[index]); await resize(arrangement[index].width);
      assert.equal(await page.locator('.photo-plant').count(), index+1);
    }
    await caption(42, '5 / Undo a placement to try again');
    await at(42.4); await drop(page.locator('.plant-result[data-plant-id="feather-reed-grass"]'), {x:.55,y:.84});
    assert.equal(await page.locator('.photo-plant').count(), arrangement.length+1);
    await at(43.3); await page.locator('#undo-photo').click();
    assert.equal(await page.locator('.photo-plant').count(), arrangement.length);
    const manualState = await readScene();
    manualState.forEach((item,index)=>{
      assert.equal(item.id,design.items[index].id);
      for(const key of ['x','y','width']) assert.ok(Math.abs(item[key]-design.items[index][key])<.003,'manual controls reproduce the shared layout within pointer precision');
    });
    await caption(44, 'Or start with Surprise me');
    await page.locator('#cancel-placement').click(); await page.locator('#photo-stage').focus(); await page.keyboard.press('Escape');
    await page.locator('#playground-mode-sample').click(); await page.locator('#surprise-me').click();
    await page.waitForFunction(()=>[...document.querySelectorAll('.photo-element img')].every(image=>image.complete&&image.naturalWidth>0));
    const finalState = await readScene(); assert.deepEqual(finalState,design.items);
    await page.locator('#plant-search').fill(''); await page.mouse.move(1420,890); await page.evaluate(() => document.activeElement?.blur());
    const finalReadySeconds=(Date.now()-start)/1000;
    if(!preview) assert.ok(finalReadySeconds<=durationSeconds-5,'completed preset remains visible for at least5seconds');
    await page.screenshot({path:path.join(scratch,'proposed-layout.png'),fullPage:true});
    await page.locator('#photo-stage').screenshot({path:path.join(scratch,'proposed-canvas.png')});
    await at(durationSeconds+.6);
    assert.deepEqual(errors, []); if (!preview) recording = await page.video().path();
    await context.close();
    fs.writeFileSync(path.join(scratch, 'timeline.json'), JSON.stringify({ source:'Real browser screen recording; AI-generated yard and plant assets; visible manual placement followed by the explicit Surprise me preset', presetId:design.id, trimStart:startOffset, timeline, manualState, finalState, finalReadySeconds, finalHoldSeconds:durationSeconds-finalReadySeconds, uiErrors:errors }, null, 2));
  } finally { await browser.close(); server.close(); }
  if (preview) { console.log(JSON.stringify({preview:path.join(scratch,'proposed-layout.png'),canvas:path.join(scratch,'proposed-canvas.png')},null,2)); return; }
  const movie = path.join(output, 'walkthrough.mp4'), poster = path.join(output, 'walkthrough-poster.jpg');
  run('ffmpeg', ['-y', '-v', 'error', '-ss', String(startOffset), '-i', recording, '-t', String(durationSeconds), '-vf', 'setpts=PTS-STARTPTS', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', movie]);
  run('ffmpeg', ['-y', '-v', 'error', '-ss', String(durationSeconds-3), '-i', movie, '-frames:v', '1', '-q:v', '2', poster]);
  const info = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'format=start_time,duration,size:stream=codec_name,width,height', '-of', 'json', movie]));
  assert.equal(+info.format.start_time, 0, 'native controls can reset to the true start');
  assert.ok(+info.format.duration >= durationSeconds-1 && +info.format.duration <= durationSeconds+1); assert.ok(+info.format.size < 25 * 1024 * 1024);
  console.log(JSON.stringify({ movie, poster, info, recording, evidence: path.join(scratch, 'timeline.json') }, null, 2));
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });

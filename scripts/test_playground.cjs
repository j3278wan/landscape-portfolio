/* Browser regression for the sample garden and local photo planner.
   Run: node scripts/test_playground.cjs
   Requires Playwright and Chromium (CHROMIUM_PATH may override /usr/bin/chromium).
   Optional: --sample-only, PLAYGROUND_TEST_PORT, PLAYGROUND_TEST_OUTPUT.
   Tests use synthetic fixtures and a local-only static server; no deployment. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { chromium } = require('playwright');
const repo = path.resolve(__dirname, '..');
const dist = path.join(repo, 'dist');
const fixtures = path.join(repo, 'tests', 'fixtures');
const output = process.env.PLAYGROUND_TEST_OUTPUT || path.join(os.tmpdir(), 'jessie-playground-tests');
const port = Number(process.env.PLAYGROUND_TEST_PORT || 3010);
const origin = `http://127.0.0.1:${port}`;
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.pdf': 'application/pdf', '.mp4': 'video/mp4' };
fs.mkdirSync(output, { recursive: true });
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, origin).pathname);
  const file = path.resolve(dist, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(dist + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404); response.end(); return;
  }
  response.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  response.setHeader('Cache-Control', 'no-store');
  fs.createReadStream(file).pipe(response);
});
const results = [];
let currentPage;
const waitFor = async (page, fn, message) => {
  await page.waitForFunction(fn, null, { timeout: 8000 }).catch(error => { throw new Error(`${message}: ${error.message}`); });
};
const noOverflow = async page => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'horizontal overflow');
const placed = page => page.locator('.photo-plant[data-instance-id]');
const countPlants = page => placed(page).count();
const state = page => placed(page).evaluateAll(nodes => nodes.map(node => ({
  id: node.dataset.instanceId,
  x: Number(node.dataset.x ?? parseFloat(node.style.left) / 100),
  y: Number(node.dataset.y ?? parseFloat(node.style.top) / 100),
  width: Number(node.dataset.width ?? parseFloat(node.style.width) / 100)
})).sort((a, b) => a.id.localeCompare(b.id)));
async function chooseMode(page, mode) {
  const button = page.locator(`#playground-mode-${mode}`);
  if (await button.count()) await button.click();
}
async function tapStage(page, mobile, x = .43, y = .75) {
  const stage = page.locator('#photo-stage');
  await stage.scrollIntoViewIfNeeded();
  const rect = await stage.boundingBox();
  const point = { x: rect.x + rect.width * x, y: rect.y + rect.height * y };
  if (mobile) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}
async function movePlaced(page, mobile, locator) {
  await locator.scrollIntoViewIfNeeded();
  const rect = await locator.boundingBox();
  const from = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  const to = { x: from.x + 25, y: from.y - 18 };
  if (mobile) {
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
    for (let i = 1; i <= 5; i++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * i / 5, y: from.y + (to.y - from.y) * i / 5 }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 6 });
    await page.mouse.up();
  }
}
async function sampleRegression(browser, mobile) {
  const context = await browser.newContext({ viewport: { width: mobile ? 390 : 1440, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  const page = currentPage = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/playground.html');
  await chooseMode(page, 'sample');
  const canvas = page.locator('#garden-canvas');
  await canvas.scrollIntoViewIfNeeded();
  const points = await canvas.evaluate(el => {
    const m = el.getScreenCTM();
    return [300, 450, 640].map(x => ({ x: m.a * x + m.c * 350 + m.e, y: m.b * x + m.d * 350 + m.f }));
  });
  const count = () => page.locator('#your-plants > g').count();
  if (mobile) await page.touchscreen.tap(points[1].x, points[1].y);
  else await page.mouse.click(points[1].x, points[1].y);
  assert.equal(await count(), 1);
  if (!mobile) {
    await page.mouse.move(points[0].x, points[0].y); await page.mouse.down();
    await page.mouse.move(points[2].x, points[2].y, { steps: 20 }); await page.mouse.up();
    assert.ok(await count() > 4, 'desktop trail adds several plants');
    await page.locator('#undo-garden').click(); assert.equal(await count(), 1);
  }
  await page.locator('#reset-garden').click(); assert.equal(await count(), 0);
  await page.locator('#surprise-garden').click(); assert.equal(await count(), 12);
  await page.locator('#undo-garden').click(); assert.equal(await count(), 0);
  await page.locator('#season-toggle').click(); assert.equal(await page.locator('body').getAttribute('data-season'), 'autumn');
  await page.locator('#light-toggle').click(); assert.equal(await page.locator('body').getAttribute('data-light'), 'dusk');
  await noOverflow(page); assert.deepEqual(errors, []);
  results.push({ group: 'sample', device: mobile ? 'touch emulation 390' : 'desktop 1440', actions: mobile ? 'tap plant, undo, reset, surprise, season, daylight' : 'plant, drag trail, undo, reset, surprise, season, daylight', status: 'passed' });
  await context.close();
}
async function photoRegression(browser, width) {
  const mobile = width < 721;
  const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  const page = currentPage = await context.newPage();
  const errors = [], forbiddenRequests = [], observedRequests = [];
  let watchPhoto = false;
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url());
    if (watchPhoto && !['blob:', 'data:'].includes(url.protocol)) {
      observedRequests.push({ path: url.pathname, method: request.method(), type: request.resourceType() });
      const localIllustration = url.origin === origin && request.method() === 'GET' && url.pathname.startsWith('/assets/plants/') && url.pathname.endsWith('.svg') && !url.search;
      if (!localIllustration) {
        forbiddenRequests.push({ url: url.origin + url.pathname, method: request.method(), type: request.resourceType(), bodyBytes: request.postDataBuffer()?.length || 0 });
        return route.abort();
      }
    }
    return route.continue();
  });
  await page.goto(origin + '/playground.html');
  await chooseMode(page, 'photo');
  await page.locator('.plant-result[data-plant-id]').first().waitFor();
  await page.waitForLoadState('networkidle');
  watchPhoto = true;
  const input = page.locator('#photo-input');
  for (const extension of ['jpg', 'png', 'webp']) {
    const previous = await page.locator('#backyard-photo').getAttribute('src');
    await input.setInputFiles(path.join(fixtures, `synthetic-backyard.${extension}`));
    await page.waitForFunction(previous => { const image = document.querySelector('#backyard-photo'); return image.getAttribute('src') !== previous && image.complete && image.naturalWidth === 1600 && image.naturalHeight === 1000; }, previous);
    assert.match(await page.locator('#backyard-photo').getAttribute('src'), /^blob:/);
  }
  const allResults = await page.locator('.plant-result[data-plant-id]').count();
  assert.ok(allResults >= 12 && allResults <= 15, 'v1 library contains 12–15 plants');
  await page.locator('#plant-search').fill('hYdRaNgEa');
  assert.equal(await page.locator('.plant-result[data-plant-id]').count(), 3);
  await page.locator('#plant-search').fill('eChInAcEa');
  assert.equal(await page.locator('.plant-result[data-plant-id="purple-coneflower"]').count(), 1);
  await page.locator('#plant-search').fill('no-such-plant-xyz');
  assert.equal(await page.locator('.plant-result[data-plant-id]').count(), 0);
  assert.equal(await page.locator('#plant-empty').isVisible(), true, 'empty searches explain what to try');
  await page.locator('#plant-search').fill('');
  assert.equal(await page.locator('.plant-result[data-plant-id]').count(), allResults);
  await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click();
  await tapStage(page, mobile); assert.equal(await countPlants(page), 1, 'tap places exactly one plant');
  if (!mobile) {
    const stage = page.locator('#photo-stage'); await stage.scrollIntoViewIfNeeded();
    const box = await stage.boundingBox();
    await page.locator('.plant-result[data-plant-id="limelight-hydrangea"]').dragTo(stage, { targetPosition: { x: box.width * .7, y: box.height * .8 } });
    assert.equal(await countPlants(page), 2, 'library drag/drop places a plant');
  }
  let first = placed(page).first(); await first.click();
  const original = (await state(page))[0];
  await movePlaced(page, mobile, first);
  const moved = (await state(page))[0];
  assert.ok(Math.abs(moved.x - original.x) + Math.abs(moved.y - original.y) > .01, 'plant moves with pointer');
  await page.locator('#plant-size').focus();
  await page.keyboard.press('ArrowRight');
  assert.ok((await state(page))[0].width > moved.width, 'slider increases selected plant size');
  await page.locator('#undo-photo').click();
  assert.ok(Math.abs((await state(page))[0].width - moved.width) < .001, 'undo restores prior size');
  const beforeRemove = await state(page);
  await placed(page).first().click(); await page.locator('#remove-plant').click();
  assert.equal(await countPlants(page), beforeRemove.length - 1);
  await page.locator('#undo-photo').click(); assert.deepEqual(await state(page), beforeRemove);
  await page.locator('#reset-photo').click(); assert.equal(await countPlants(page), 0);
  await page.locator('#undo-photo').click(); assert.deepEqual(await state(page), beforeRemove);
  const photoBeforeInvalid = await page.locator('#backyard-photo').getAttribute('src');
  await input.setInputFiles({ name: 'unsupported.txt', mimeType: 'text/plain', buffer: Buffer.from('not a photo') });
  await page.waitForFunction(() => /JPG, PNG, or WebP/.test(document.querySelector('#photo-status').textContent));
  assert.equal(await page.locator('#backyard-photo').getAttribute('src'), photoBeforeInvalid); assert.deepEqual(await state(page), beforeRemove);
  await input.setInputFiles({ name: 'corrupt.png', mimeType: 'image/png', buffer: Buffer.from('not a valid PNG') });
  await page.waitForFunction(() => /could not read/i.test(document.querySelector('#photo-status').textContent));
  assert.equal(await page.locator('#backyard-photo').getAttribute('src'), photoBeforeInvalid); assert.deepEqual(await state(page), beforeRemove);
  const chooser = page.waitForEvent('filechooser'); await page.locator('#replace-photo').click(); await chooser;
  await input.dispatchEvent('cancel');
  assert.equal(await page.locator('#backyard-photo').getAttribute('src'), photoBeforeInvalid); assert.deepEqual(await state(page), beforeRemove);
  await input.setInputFiles([]);
  assert.equal(await page.locator('#backyard-photo').getAttribute('src'), photoBeforeInvalid); assert.deepEqual(await state(page), beforeRemove);
  const resizedWidth = mobile ? (width === 320 ? 390 : 320) : 900;
  await page.setViewportSize({ width: resizedWidth, height: mobile ? 844 : 900 });
  assert.deepEqual(await state(page), beforeRemove, 'normalized positions survive viewport resize');
  const geometry = await page.locator('#photo-stage').evaluate(stage => {
    const photo = document.querySelector('#backyard-photo'), r = stage.getBoundingClientRect(), p = photo.getBoundingClientRect();
    return { stage: [r.width, r.height], photo: [p.width, p.height], plants: [...stage.querySelectorAll('.photo-plant')].map(el => {
      const rect = el.getBoundingClientRect(); return { id: el.dataset.instanceId, x: (rect.x + rect.width / 2 - r.x) / r.width, y: (rect.bottom - r.y) / r.height, width: rect.width / r.width };
    }).sort((a, b) => a.id.localeCompare(b.id)) };
  });
  assert.ok(Math.abs(geometry.photo[0] / geometry.photo[1] - 1.6) < .005, 'photo keeps native ratio');
  for (let i = 0; i < beforeRemove.length; i++) for (const key of ['x', 'y', 'width']) assert.ok(Math.abs(geometry.plants[i][key] - beforeRemove[i][key]) < .015, `visual normalized ${key}`);
  await noOverflow(page);
  await page.setViewportSize({ width, height: mobile ? 844 : 900 });
  // Capture from the page top so Chromium does not include a fixed skip link
  // outside its viewport while taking a tall element-only screenshot.
  await page.evaluate(() => window.scrollTo(0, 0));
  const skipLink = await page.locator('.entry-skip').boundingBox();
  assert.ok(skipLink.y + skipLink.height < 0, 'unfocused skip link remains outside viewport');
  await page.screenshot({ path: path.join(output, `photo-${width}.png`), fullPage: true });
  await page.locator('#remove-photo').click(); assert.equal(await countPlants(page), 0);
  assert.equal(await page.locator('#backyard-photo').isVisible(), false);
  await input.setInputFiles(path.join(fixtures, 'synthetic-backyard.jpg'));
  await waitFor(page, () => document.querySelector('#backyard-photo').naturalWidth === 1600, 'new photo after remove');
  assert.equal(await countPlants(page), 0);
  await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click();
  await page.locator('#place-center').focus(); await page.keyboard.press('Enter');
  assert.equal(await countPlants(page), 1, 'keyboard placement alternative');
  await input.setInputFiles(path.join(fixtures, 'synthetic-backyard.webp'));
  await waitFor(page, () => document.querySelectorAll('.photo-plant').length === 0, 'replacement clears previous composition');
  await noOverflow(page); assert.deepEqual(forbiddenRequests, [], 'photo upload must never trigger network transmission'); assert.deepEqual(errors, []);
  results.push({ group: 'photo', viewport: width, uploadFormats: ['JPEG', 'PNG', 'WebP'], operations: 'search, tap, move, resize, undo, remove, reset/undo, cancel/invalid preservation, viewport resize, remove/replace photo, keyboard centre placement', libraryDragDrop: mobile ? 'desktop only' : 'passed', localAssetRequests: observedRequests.length, forbiddenRequests, status: 'passed' });
  await context.close();
}
async function portfolioRegression(browser) {
  const page = currentPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/index.html');
  await page.locator('a[href$="playground.html"]').click(); await page.waitForURL('**/playground.html');
  await page.locator('.skip-garden').click(); await page.waitForURL('**/index.html');
  for (const filename of ['projects/pool-garden.html', 'projects/terraced-garden.html', 'about.html', 'contact.html']) {
    const response = await page.goto(origin + '/' + filename); assert.equal(response.status(), 200);
    assert.ok(await page.locator('h1').isVisible());
    if (filename.startsWith('projects/')) {
      await page.getByRole('tab', { name: 'Design Rendering', exact: true }).click();
      assert.equal(await page.locator('#stage-tab-2').getAttribute('aria-selected'), 'true');
    }
  }
  const checks = spawnSync('python3', ['scripts/check_links.py'], { cwd: repo, encoding: 'utf8' });
  assert.equal(checks.status, 0, checks.stdout + checks.stderr);
  assert.deepEqual(errors, []);
  results.push({ group: 'portfolio', navigation: 'Home → Playground → Home; both projects; About; Contact', localLinkCheck: 'passed', status: 'passed' });
  await page.close();
}
(async () => {
  await new Promise((resolve, reject) => server.listen(port, '127.0.0.1', resolve).on('error', reject));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    await sampleRegression(browser, false); await sampleRegression(browser, true);
    if (!process.argv.includes('--sample-only')) {
      for (const width of [1440, 390, 320]) await photoRegression(browser, width);
      await portfolioRegression(browser);
    }
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify({ status: 'passed', results, artifacts: output }, null, 2));
  } catch (error) {
    if (currentPage && !currentPage.isClosed()) await currentPage.screenshot({ path: path.join(output, 'failure.png'), fullPage: true }).catch(() => {});
    throw error;
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });

/* Browser regression for the example backyard, photo planner and plant finder.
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
const localDesignAsset = pathname => /^\/assets\/plants\/(?:photo\/)?[a-z0-9-]+\.(?:svg|png|webp)$/.test(pathname) || [
  '/assets/playground/example-backyard.png', '/assets/playground/bed-left.svg', '/assets/playground/bed-right.svg', '/assets/favicon.svg'
].includes(pathname);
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
  await waitFor(page, () => document.querySelector('#backyard-photo').naturalWidth > 1, 'example perspective image loads');
  const example = await page.locator('#backyard-photo').evaluate(image => ({ width:image.naturalWidth, height:image.naturalHeight, shownWidth:image.getBoundingClientRect().width, shownHeight:image.getBoundingClientRect().height }));
  assert.deepEqual([example.width, example.height], [1448,1086], 'new generated yard asset loads');
  assert.ok(Math.abs(example.shownWidth/example.shownHeight-1448/1086)<.005, 'generated yard keeps original aspect ratio');
  assert.equal(await page.evaluate(() => window.PlaygroundEditor.getState().armedId), null, 'example starts with no armed plant');
  const count = () => countPlants(page);
  await tapStage(page, mobile); assert.equal(await count(), 0, 'unarmed example never plants automatically');
  await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click();
  assert.equal(await count(), 0, 'library selection only arms the plant');
  await tapStage(page, mobile);
  assert.equal(await count(), 1);
  const beforeMove = await state(page); await movePlaced(page, mobile, placed(page).first());
  assert.notDeepEqual(await state(page), beforeMove);
  await page.locator('#undo-photo').click(); assert.deepEqual(await state(page), beforeMove);
  await page.locator('#reset-photo').click(); assert.equal(await count(), 0);
  await page.locator('#undo-photo').click(); assert.deepEqual(await state(page), beforeMove);
  const sampleState = await state(page), source = await page.locator('#backyard-photo').getAttribute('src');
  await chooseMode(page, 'photo'); await chooseMode(page, 'sample');
  assert.deepEqual(await state(page), sampleState, 'example state survives mode switching');
  assert.equal(await page.locator('#backyard-photo').getAttribute('src'), source);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(output, `sample-${mobile ? 390 : 1440}.png`), fullPage: true });
  await noOverflow(page); assert.deepEqual(errors, []);
  results.push({ group: 'example', device: mobile ? 'touch emulation 390' : 'desktop 1440', actions: 'perspective image, select/tap/move, undo, reset/undo, independent mode preservation', status: 'passed' });
  await context.close();
}
async function photoRegression(browser, width, height = width < 721 ? 844 : 900) {
  const mobile = width < 721;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  const page = currentPage = await context.newPage();
  const errors = [], forbiddenRequests = [], observedRequests = [];
  let watchPhoto = false;
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url());
    if (watchPhoto && !['blob:', 'data:'].includes(url.protocol)) {
      observedRequests.push({ path: url.pathname, method: request.method(), type: request.resourceType() });
      const localIllustration = url.origin === origin && request.method() === 'GET' && localDesignAsset(url.pathname) && !url.search;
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
  assert.equal(allResults, 67, 'all67 catalog plants are available for manual placement');
  assert.equal(await page.evaluate(() => window.PlaygroundPlants.filter(plant => Array.isArray(plant.care?.light) && plant.care.light.length && plant.care?.maintenance).length), 14, 'only verified plants expose complete care tags');
  await page.locator('#plant-search').fill('hYdRaNgEa');
  assert.ok(await page.locator('.plant-result[data-plant-id]').count() >= 3);
  await page.locator('#plant-search').fill('eChInAcEa');
  assert.equal(await page.locator('.plant-result[data-plant-id="purple-coneflower"]').count(), 1);
  await page.locator('#plant-search').fill('ENGLAND LAVENDER');
  assert.equal(await page.locator('.plant-result[data-plant-id="english-lavender"]').count(), 1, 'source-list alias finds English lavender');
  await page.locator('#plant-search').fill('pLaNtAiN LiLy');
  assert.equal(await page.locator('.plant-result[data-plant-id="silver-bullet-hosta"]').count(), 1);
  assert.equal(await page.locator('.plant-result[data-plant-id="fragrant-bouquet-hosta"]').count(), 1);
  await page.locator('#plant-search').fill('no-such-plant-xyz');
  assert.equal(await page.locator('.plant-result[data-plant-id]').count(), 0);
  assert.equal(await page.locator('#plant-empty').isVisible(), true, 'empty searches explain what to try');
  await page.locator('#plant-search').fill('');
  assert.equal(await page.locator('.plant-result[data-plant-id]').count(), allResults);
  await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click();
  await tapStage(page, mobile); assert.equal(await countPlants(page), 1, 'tap places exactly one plant');
  const photoState = await state(page), photoURL = await page.locator('#backyard-photo').getAttribute('src');
  await chooseMode(page, 'sample');
  await page.locator('.plant-result[data-plant-id="limelight-hydrangea"]').click(); await page.locator('#place-center').click();
  assert.equal(await page.evaluate(() => window.PlaygroundEditor.getState().count), 1);
  await chooseMode(page, 'photo');
  assert.equal(await page.locator('#backyard-photo').getAttribute('src'), photoURL);
  assert.deepEqual(await state(page), photoState, 'photo composition survives independent sample edits');
  assert.equal(await page.evaluate(() => window.PlaygroundEditor.getState().armedId), 'annabelle-hydrangea');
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
  await page.setViewportSize({ width: resizedWidth, height });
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
  await page.setViewportSize({ width, height });
  // Capture from the page top so Chromium does not include a fixed skip link
  // outside its viewport while taking a tall element-only screenshot.
  await page.evaluate(() => window.scrollTo(0, 0));
  if (!mobile) for (const selector of ['#photo-stage', '#plant-size', '#plant-search']) {
    const box = await page.locator(selector).boundingBox();
    assert.ok(box.y >= 0 && box.y + box.height <= height, `${selector} visible without page scrolling at ${width}×${height}`);
  }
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
  results.push({ group: 'photo', viewport: `${width}×${height}`, uploadFormats: ['JPEG', 'PNG', 'WebP'], operations: 'search, tap, move, resize, undo, remove, reset/undo, cancel/invalid preservation, viewport resize, remove/replace photo, keyboard centre placement, independent mode preservation', libraryDragDrop: mobile ? 'desktop only' : 'passed', localAssetRequests: observedRequests.length, forbiddenRequests, status: 'passed' });
  await context.close();
}
async function portfolioRegression(browser) {
  const page = currentPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/index.html');
  for (const [width, height] of [[1440, 900], [1366, 768], [1024, 768], [900, 700], [390, 844], [320, 568]]) {
    await page.setViewportSize({ width, height });
    assert.equal(await page.locator('.playground-link').isVisible(), true);
    assert.match(await page.locator('.playground-link').innerText(), /Design your own garden/);
    await noOverflow(page);
    const cta = await page.locator('.playground-link').boundingBox(), footer = await page.locator('.home-footer').boundingBox();
    assert.ok(cta.y + cta.height <= footer.y, 'home CTA stays clear of footer');
    if (width > 720) assert.ok(cta.y >= 0 && cta.y + cta.height <= height, 'desktop CTA visible on entry');
    if (width===1024 || width===900) {
      const name=await page.locator('.particle-text__canvas').boundingBox(), work=await page.locator('.work-selection').boundingBox();
      assert.ok(name.x+name.width<=work.x+1,'narrow desktop name stays in the left column');
      assert.ok(name.y+name.height<=work.y+work.height+30,'narrow desktop name is grouped with the intro rather than a separate bottom row');
      assert.ok(name.y+name.height<footer.y,'narrow desktop name stays clear of footer');
    }
    if (width === 390) await page.screenshot({ path: path.join(output, 'home-390.png'), fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('a[href$="playground.html"]').click(); await page.waitForURL('**/playground.html');
  assert.equal(await page.getByRole('link', { name: 'Back to portfolio', exact: true }).count(), 1, 'one visible portfolio return');
  assert.equal(await page.locator('[data-portfolio-return]').count(), 1);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('[data-portfolio-return]').click();
  assert.equal(await page.locator('body').evaluate(body => body.classList.contains('is-entering')), true, 'return uses the existing transition');
  await page.waitForURL('**/index.html');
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
async function portraitRegression(browser, width, height) {
  const page = currentPage = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(origin + '/playground.html'); await chooseMode(page, 'photo');
  await page.locator('#photo-input').setInputFiles(path.join(fixtures, 'synthetic-backyard-portrait.png'));
  await waitFor(page, () => document.querySelector('#backyard-photo').naturalWidth === 750, 'portrait photo decodes');
  await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click(); await tapStage(page, false);
  await page.evaluate(() => window.scrollTo(0, 0));
  const dimensions = {};
  for (const selector of ['#photo-stage', '#backyard-photo', '#plant-size', '#plant-search']) {
    const box = await page.locator(selector).boundingBox(); dimensions[selector] = box;
    assert.ok(box.y >= 0 && box.y + box.height <= height, `portrait ${selector} fits viewport at ${width}×${height}`);
  }
  assert.ok(Math.abs(dimensions['#backyard-photo'].width / dimensions['#backyard-photo'].height - .75) < .005, 'portrait remains uncropped');
  assert.ok(Math.abs(dimensions['#photo-stage'].width - dimensions['#backyard-photo'].width) < .1, 'stage fits actual photo, not a letterbox');
  const before = await state(page);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.deepEqual(await state(page), before, 'portrait normalized position survives mobile resize');
  await noOverflow(page);
  await page.setViewportSize({ width, height }); await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(output, `portrait-${width}.png`), fullPage: true });
  results.push({ group: 'portrait', viewport: `${width}×${height}`, renderedPhoto: dimensions['#backyard-photo'], status: 'passed' });
  await page.close();
}
async function edgeGeometryRegression(browser, width) {
  const mobile = width < 721;
  const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  const page = currentPage = await context.newPage();
  await page.goto(origin + '/playground.html'); await chooseMode(page, 'photo');
  await page.locator('#photo-input').setInputFiles(path.join(fixtures, 'synthetic-backyard.jpg'));
  await waitFor(page, () => document.querySelector('#backyard-photo').naturalWidth === 1600, 'edge fixture loads');
  const initialWidth = await page.evaluate(() => window.PlaygroundPlants.find(plant => plant.id === 'annabelle-hydrangea').defaultWidth);
  await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click();
  await tapStage(page, mobile, initialWidth / 2, .75);
  const first = placed(page).first(), stage = page.locator('#photo-stage');
  let plane = await stage.boundingBox(), box = await first.boundingBox();
  assert.ok(Math.abs(box.x - plane.x) <= 1.1, 'plant can sit flush against left edge without forced margin');
  const flushLeft = await state(page);
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const to = { x: plane.x - 18, y: from.y };
  if (mobile) {
    const session = await context.newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
    for (let i = 1; i <= 8; i++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * i / 8, y: from.y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await session.detach();
  } else {
    await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(to.x, to.y, { steps: 10 }); await page.mouse.up();
  }
  assert.ok((await state(page))[0].x < .002, 'edge anchor can reach zero');
  box = await first.boundingBox(); plane = await stage.boundingBox();
  assert.ok(box.x < plane.x && box.x + box.width > plane.x, 'partially clipped plant remains recoverable');
  assert.equal(await stage.evaluate(element => getComputedStyle(element).overflow), 'hidden', 'plants are clipped to the photo');
  await page.locator('#undo-photo').click(); assert.deepEqual(await state(page), flushLeft, 'edge drag undo restores flush placement');
  await first.click(); await page.locator('#plant-size').focus(); await page.keyboard.press('End');
  const expanded = await state(page); assert.ok(expanded[0].width > flushLeft[0].width);
  assert.equal(expanded[0].x, flushLeft[0].x, 'resizing preserves anchor instead of pushing plant inward');
  await page.locator('#undo-photo').click(); assert.deepEqual(await state(page), flushLeft, 'resize undo restores edge geometry');
  await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click();
  await tapStage(page, mobile, 1 - initialWidth / 2, .75);
  const right = placed(page).last(); box = await right.boundingBox(); plane = await stage.boundingBox();
  assert.ok(Math.abs(box.x + box.width - plane.x - plane.width) <= 1.1, 'plant can sit flush against right edge');
  const beforeResize = await state(page);
  await page.setViewportSize({ width: mobile ? 320 : 900, height: 844 });
  assert.deepEqual(await state(page), beforeResize, 'edge anchors and scale survive viewport resize');
  box = await right.boundingBox(); plane = await stage.boundingBox();
  assert.ok(Math.abs(box.x + box.width - plane.x - plane.width) <= 1.1);
  await noOverflow(page);
  await page.setViewportSize({ width, height: mobile ? 844 : 900 }); await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(output, `edges-${width}.png`), fullPage: true });
  results.push({ group: 'edge geometry', viewport: width, cases: 'flush left/right, pointer clipping, recoverable anchor, drag/resize undo, normalized viewport resize', status: 'passed' });
  await context.close();
}
async function guideRegression(browser, width) {
  const page = currentPage = await browser.newPage({ viewport: { width, height: width < 721 ? 844 : 900 }, reducedMotion: 'reduce' });
  await page.goto(origin + '/playground.html');
  const video = page.locator('#guide-video'), dialog = page.locator('#guide-dialog');
  assert.equal(await video.evaluate(element => element.paused), true, 'guide never plays on page entry');
  assert.equal(await video.getAttribute('autoplay'), null);
  assert.equal(await video.evaluate(element => element.controls), true);
  const guideTrigger = await page.locator('#guide-open').boundingBox();
  assert.ok(guideTrigger.height >= 56 && guideTrigger.width >= 180, 'guide has a prominent, accessible target');
  assert.match(await page.locator('#guide-open').innerText(), /50s guide/);
  await page.locator('#guide-open').click();
  assert.equal(await dialog.isVisible(), true);
  await waitFor(page, () => document.querySelector('#guide-video').currentTime > .2, 'guide plays after explicit Watch click');
  const duration = await video.evaluate(element => element.duration);
  assert.ok(duration >= 49 && duration <= 51, 'layered planting walkthrough is50seconds');
  const box = await dialog.boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= width + .5, 'guide dialog fits screen');
  await page.locator('#guide-close').click();
  await waitFor(page, () => document.querySelector('#guide-video').paused && document.querySelector('#guide-video').currentTime === 0, 'native close event pauses and resets guide');
  assert.equal(await dialog.isVisible(), false); assert.equal(await video.evaluate(element => element.paused), true);
  assert.equal(await video.evaluate(element => element.currentTime), 0);
  await page.locator('#guide-open').click(); await page.keyboard.press('Escape');
  await waitFor(page, () => !document.querySelector('#guide-dialog').open && document.querySelector('#guide-video').paused, 'Escape closes and pauses guide');
  assert.equal(await dialog.isVisible(), false); assert.equal(await video.evaluate(element => element.paused), true);
  await noOverflow(page);
  results.push({ group: 'walkthrough', viewport: width, duration, cases: 'no entry autoplay, explicit play, native controls, close/Esc pause and reset, responsive dialog', status: 'passed' });
  await page.close();
}
async function bedRegression(browser, width) {
  const mobile = width < 721;
  const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  const page = currentPage = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/playground.html');
  await waitFor(page, () => document.querySelector('#backyard-photo').naturalWidth === 1448, 'bed canvas loads');
  const scene = () => page.locator('.photo-element').evaluateAll(nodes => nodes.map(node => ({ id:node.dataset.instanceId, kind:node.dataset.kind, x:+node.dataset.x, y:+node.dataset.y, width:+node.dataset.width })));
  assert.equal(await page.locator('.photo-bed').count(), 0, 'beds are never inserted automatically');
  assert.equal(await page.locator('#bed-tools').getAttribute('open'), null);
  await page.locator('#bed-tools summary').click();
  for (const [id,x,y] of [['bed-left',.3,.75],['bed-right',.75,.95]]) {
    const before = await page.locator('.photo-bed').count();
    await page.locator(`.bed-option[data-bed-id="${id}"]`).click();
    assert.equal(await page.locator('.photo-bed').count(), before, 'bed choice only arms');
    await tapStage(page,mobile,x,y);
    assert.equal(await page.locator('.photo-bed').count(), before+1);
  }
  assert.equal(await countPlants(page), 0, 'bed count is separate from plant count');
  const bedState = await scene();
  await page.locator('#bed-tools summary').click();
  await page.locator('.plant-result[data-plant-id="green-velvet-boxwood"]').click();
  await tapStage(page,mobile,.3,.7);
  assert.equal(await countPlants(page),1,'a bed cannot intercept a planting tap');
  const layerOrder = await page.locator('#photo-plants').evaluate(root => ({ beds:[...root.querySelectorAll('.photo-bed')].map(node=>+node.style.zIndex), plants:[...root.querySelectorAll('.photo-plant')].map(node=>+node.style.zIndex) }));
  assert.ok(Math.max(...layerOrder.beds)<Math.min(...layerOrder.plants),'soil stays below plants');
  await page.locator('#undo-photo').click(); assert.deepEqual(await scene(),bedState);
  await page.locator('#cancel-placement').click();
  const firstBed=page.locator('.photo-bed').first(); await firstBed.click();
  assert.equal(await page.locator('#plant-size').getAttribute('max'),'100','soil permits a wider scale than plants');
  await page.locator('#plant-size').focus(); await page.keyboard.press('ArrowRight');
  assert.ok((await scene())[0].width>bedState[0].width);
  await page.locator('#undo-photo').click(); assert.deepEqual(await scene(),bedState);
  await firstBed.click(); await page.keyboard.press('ArrowRight');
  assert.ok((await scene())[0].x>bedState[0].x);
  await page.locator('#undo-photo').click(); assert.deepEqual(await scene(),bedState);
  await chooseMode(page,'photo'); await chooseMode(page,'sample'); assert.deepEqual(await scene(),bedState,'bed layouts survive mode changes');
  await page.locator('#reset-photo').click(); assert.equal(await page.locator('.photo-element').count(),0);
  await page.locator('#undo-photo').click(); assert.deepEqual(await scene(),bedState,'reset undo restores beds');
  await noOverflow(page); assert.deepEqual(errors,[]);
  await page.evaluate(()=>window.scrollTo(0,0)); await page.screenshot({path:path.join(output,`beds-${width}.png`),fullPage:true});
  results.push({group:'planting beds',viewport:width,cases:'manual arming, separate counts, plant-through-bed, soil layer order, scale/move undo, independent modes, reset undo',status:'passed'});
  await context.close();
}
async function surpriseRegression(browser, width) {
  const mobile = width < 721;
  const context = await browser.newContext({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const page = currentPage = await context.newPage(), errors=[];
  page.on('pageerror', error=>errors.push(error.message));
  if(width===1440){
    let releaseImage; const pendingImage=new Promise(resolve=>{releaseImage=resolve;});
    await context.route('**/assets/playground/example-backyard.png',async route=>{await pendingImage;await route.continue();});
    await page.goto(origin+'/playground.html',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#surprise-me').isDisabled(),true,'preset remains disabled while the example image is loading');
    assert.equal(await page.locator('.photo-element').count(),0);
    releaseImage();
  }else await page.goto(origin+'/playground.html');
  await waitFor(page,()=>document.querySelector('#backyard-photo').naturalWidth===1448&&!document.querySelector('#surprise-me').disabled,'example and preset button ready');
  const button=page.locator('#surprise-me');
  const scene=()=>page.locator('.photo-element').evaluateAll(nodes=>nodes.map(node=>({instanceId:node.dataset.instanceId,kind:node.dataset.kind,id:node.dataset.plantId||node.dataset.bedId,x:+node.dataset.x,y:+node.dataset.y,width:+node.dataset.width})));
  const expected=JSON.parse(fs.readFileSync(path.join(fixtures,'example-design-expected.json'),'utf8')).items;
  const comparePreset=async()=>{
    const actual=(await scene()).map(({instanceId,...item})=>item);
    assert.equal(actual.length,20,'preset replaces the scene with18plants and2beds');
    assert.equal(await countPlants(page),18); assert.equal(await page.locator('.photo-bed').count(),2);
    actual.forEach((item,index)=>{
      assert.equal(item.kind,expected[index].kind); assert.equal(item.id,expected[index].id);
      for(const key of ['x','y','width']) assert.ok(Math.abs(item[key]-expected[index][key])<1e-12,`preset ${index} ${key} matches the independently captured tutorial scene`);
    });
  };
  assert.equal(await button.isVisible(),true); assert.equal((await scene()).length,0,'loading does not apply the preset');
  await page.locator('.plant-result[data-plant-id="annabelle-hydrangea"]').click(); await page.locator('#place-center').click();
  const customSample=await scene();
  await chooseMode(page,'photo'); assert.equal(await button.isVisible(),false,'Surprise me is hidden without a personal photo');
  await page.locator('#photo-input').setInputFiles(path.join(fixtures,'synthetic-backyard.jpg'));
  await waitFor(page,()=>document.querySelector('#backyard-photo').naturalWidth===1600,'personal photo ready');
  await page.locator('.plant-result[data-plant-id="limelight-hydrangea"]').click(); await page.locator('#place-center').click();
  const customPhoto=await scene(),photoURL=await page.locator('#backyard-photo').getAttribute('src');
  assert.equal(await button.isVisible(),false,'Surprise me stays hidden after upload');
  await chooseMode(page,'sample'); assert.deepEqual(await scene(),customSample);
  await button.click(); await comparePreset();
  const firstPreset=await scene();
  await button.click(); assert.deepEqual(await scene(),firstPreset,'repeat does not duplicate or replace instance IDs');
  await page.locator('#undo-photo').click(); assert.deepEqual(await scene(),customSample,'one Undo restores the custom scene, even after a repeated click');
  await button.click(); await comparePreset(); const reapplied=await scene();
  await page.locator('#reset-photo').click(); assert.equal((await scene()).length,0);
  await page.locator('#undo-photo').click(); assert.deepEqual(await scene(),reapplied,'Reset Undo restores the whole preset');
  await chooseMode(page,'photo'); assert.equal(await button.isVisible(),false);
  assert.deepEqual(await scene(),customPhoto); assert.equal(await page.locator('#backyard-photo').getAttribute('src'),photoURL);
  assert.equal(await page.evaluate(()=>window.PlaygroundEditor.applyExampleDesign()),false,'the public preset action cannot change a personal photo');
  assert.deepEqual(await scene(),customPhoto);
  await chooseMode(page,'sample'); assert.deepEqual(await scene(),reapplied);
  await page.setViewportSize({width:mobile?(width===320?390:320):900,height:844}); assert.deepEqual(await scene(),reapplied,'preset stays normalized after resize'); await noOverflow(page);
  await page.setViewportSize({width,height:mobile?844:900}); await page.evaluate(()=>window.scrollTo(0,0));
  await waitFor(page,()=>[...document.querySelectorAll('.photo-element img')].every(image=>image.complete&&image.naturalWidth>0),'preset art decodes');
  await noOverflow(page); assert.deepEqual(errors,[]);
  await page.screenshot({path:path.join(output,`surprise-${width}.png`),fullPage:true});
  results.push({group:'Surprise me',viewport:width,cases:'exact captured18plants/2beds,one-step Undo,repeat no-op,reset Undo,own-photo isolation and hidden button,normalized resize',loadingGuard:width===1440?'passed':'covered on desktop',status:'passed'});
  await context.close();
}
const preferences = page => page.locator('#recommend-constraints dl > div').evaluateAll(rows => Object.fromEntries(rows.map(row => [row.querySelector('dt').textContent, row.querySelector('dd').textContent])));
async function askFinder(page, message) {
  const previous = await page.locator('#recommend-messages .is-assistant').count();
  await page.locator('#recommend-input').fill(message); await page.locator('#recommend-send').click();
  await page.waitForFunction(previous => document.querySelectorAll('#recommend-messages .is-assistant').length > previous || !document.querySelector('#recommend-error').hidden, previous);
  await waitFor(page, () => document.querySelector('#recommend-panel').getAttribute('aria-busy') === 'false', 'finder finishes');
}
async function recommendationRegression(browser, width) {
  const mobile = width < 721;
  const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  const page = currentPage = await context.newPage(), errors = [], unexpectedRequests = [];
  let monitor = false;
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (monitor && !['blob:', 'data:'].includes(url.protocol) && !(url.origin === origin && req.method() === 'GET' && localDesignAsset(url.pathname) && !url.search)) {
      unexpectedRequests.push({ path: url.pathname, method: req.method() }); return route.abort();
    }
    return route.continue();
  });
  await page.goto(origin + '/playground.html'); await page.waitForLoadState('networkidle'); monitor = true;
  await chooseMode(page, 'photo'); await page.locator('#photo-input').setInputFiles(path.join(fixtures, 'synthetic-backyard.jpg'));
  await waitFor(page, () => document.querySelector('#backyard-photo').naturalWidth === 1600, 'demo photo decodes');
  await chooseMode(page, 'sample'); await page.locator('#recommend-toggle').click();
  assert.match(await page.locator('#recommend-mode').innerText(), /Demo.*not live AI/);
  await askFinder(page, 'I am in Toronto. Recommend 3 low-maintenance plants for full sun.');
  assert.deepEqual(await preferences(page), { Light: 'full sun', Care: 'low', Count: '3', Region: 'Toronto · not checked' });
  assert.equal(await page.locator('.recommend-card').count(), 3);
  const ids = await page.locator('.recommend-card').evaluateAll(cards => cards.map(card => card.dataset.recommendPlantId));
  assert.equal(await page.evaluate(ids => ids.every(id => { const plant = window.PlaygroundPlants.find(item => item.id === id); return plant && plant.care.light.includes('full-sun') && plant.care.maintenance === 'low'; }), ids), true, 'recommendations use only matching catalog entries');
  const firstId = ids[0];
  await page.locator(`[data-recommend-add="${firstId}"]`).click();
  assert.equal(await page.evaluate(() => window.PlaygroundEditor.getState().count), 0, 'example Add arms without insertion');
  assert.equal(await page.evaluate(() => window.PlaygroundEditor.getState().armedId), firstId);
  await page.locator('#place-center').click(); assert.equal(await page.evaluate(() => window.PlaygroundEditor.getState().count), 1);
  await page.locator('#undo-photo').click(); assert.equal(await page.evaluate(() => window.PlaygroundEditor.getState().count), 0);
  await chooseMode(page, 'photo');
  await page.locator(`[data-recommend-add="${firstId}"]`).click();
  assert.equal(await countPlants(page), 0, 'photo Add arms without insertion');
  assert.equal(await page.evaluate(() => window.PlaygroundEditor.getState().armedId), firstId);
  await tapStage(page, mobile); assert.equal(await countPlants(page), 1);
  await page.locator('#undo-photo').click(); assert.equal(await countPlants(page), 0);
  await page.locator('#place-center').click(); const sceneBefore = await state(page);
  await page.locator('#recommend-reset').click(); assert.deepEqual(await state(page), sceneBefore, 'chat reset keeps canvas');
  await askFinder(page, 'Recommend 3 low-maintenance plants in Toronto.');
  const question = await page.locator('#recommend-messages .is-assistant span').last().innerText();
  assert.equal((question.match(/\?/g) || []).length, 1, 'one clarification question for missing light');
  assert.ok(question.includes(await page.evaluate(() => window.PlaygroundRecommendationCore.LIGHT_QUESTION)));
  assert.equal(await page.locator('.recommend-card').count(), 0, 'no recommendations before required light');
  await askFinder(page, 'Shade.');
  assert.deepEqual(await preferences(page), { Light: 'shade', Care: 'low', Count: '3', Region: 'Toronto · not checked' });
  assert.ok(await page.locator('.recommend-card').count() > 0);
  await askFinder(page, 'I want 2 high-maintenance plants for shade.');
  assert.equal(await page.locator('.recommend-card').count(), 0);
  assert.match(await page.locator('#recommend-messages .is-assistant span').last().innerText(), /No catalog plants match/);
  const noMatch = await preferences(page);
  await page.getByRole('button', { name: 'Keep my filters', exact: true }).click();
  assert.deepEqual(await preferences(page), noMatch, 'no silent relaxation');
  await page.getByRole('button', { name: 'Clear care preference', exact: true }).click();
  await waitFor(page, () => document.querySelectorAll('.recommend-card').length > 0, 'explicit care relaxation produces matches');
  assert.deepEqual(await preferences(page), { Light: 'shade', Care: 'not specified', Count: '2', Region: 'Toronto · not checked' });
  await page.locator('#recommend-close').click(); assert.equal(await page.locator('#recommend-panel').isVisible(), false);
  await page.locator('#recommend-toggle').click(); assert.equal((await preferences(page)).Light, 'shade', 'closing finder preserves preferences');
  await noOverflow(page); assert.deepEqual(errors, []); assert.deepEqual(unexpectedRequests, [], 'demo never transmits photo or text');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(output, `finder-${width}.png`), fullPage: true });
  results.push({ group: 'finder-demo', viewport: width, cases: 'complete constraints, one missing-light question, preserved preferences, no match, explicit relaxation, Add only arms each canvas, place/undo, chat reset preserves scene', unexpectedRequests, status: 'passed' });
  await context.close();
}
async function adapterRegression(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = currentPage = await context.newPage(), payloads = [];
  const endpoint = origin + '/api/recommendations/extract';
  await context.route('**/recommendation-config.js', route => route.fulfill({ contentType: 'text/javascript', body: `window.PlaygroundRecommendationConfig={mode:'server',endpoint:${JSON.stringify(endpoint)}};` }));
  await context.route('**/api/recommendations/extract', async route => {
    const request = route.request(); assert.equal(request.method(), 'POST');
    const payload = request.postDataJSON(); payloads.push(payload);
    assert.deepEqual(Object.keys(payload).sort(), ['history', 'message']);
    assert.equal(typeof payload.message, 'string');
    for (const entry of payload.history) { assert.deepEqual(Object.keys(entry).sort(), ['content', 'role']); assert.equal(typeof entry.content, 'string'); }
    assert.ok(!JSON.stringify(payload).includes('blob:') && !JSON.stringify(payload).includes('base64'), 'adapter contains no image encoding');
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ constraints: { light: 'full-sun', maintenance: 'low', count: 3, location: 'Toronto' } }) });
  });
  await page.goto(origin + '/playground.html'); await chooseMode(page, 'photo');
  await page.locator('#photo-input').setInputFiles(path.join(fixtures, 'synthetic-backyard.jpg'));
  await waitFor(page, () => document.querySelector('#backyard-photo').naturalWidth === 1600, 'adapter privacy fixture loads');
  await page.locator('#recommend-toggle').click(); assert.match(await page.locator('#recommend-mode').innerText(), /AI text parsing/);
  await askFinder(page, 'I am in Toronto. Recommend 3 low-maintenance plants for full sun.');
  await askFinder(page, 'Keep those conditions.');
  assert.equal(payloads.length, 2); assert.equal(payloads[1].history.length, 2);
  assert.equal(await countPlants(page), 0, 'adapter cannot insert plants');
  await context.unroute('**/api/recommendations/extract');
  // Simulate the persisted lifecycle events while the mocked parser is pending.
  // This verifies UI recovery, not whether a real browser chooses to use bfcache.
  let releasePending, pendingSeen, pendingDone;
  const seen = new Promise(resolve => { pendingSeen = resolve; });
  const held = new Promise(resolve => { releasePending = resolve; });
  const done = new Promise(resolve => { pendingDone = resolve; });
  await context.route('**/api/recommendations/extract', async route => {
    pendingSeen(); await held;
    await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ constraints: { light: 'shade' } }) }).catch(() => {});
    pendingDone();
  });
  const beforeLifecycle = await preferences(page), photoBeforeLifecycle = await page.locator('#backyard-photo').getAttribute('src');
  await page.locator('#recommend-input').fill('Shade.'); await page.locator('#recommend-send').click(); await seen;
  assert.equal(await page.locator('#recommend-panel').getAttribute('aria-busy'), 'true');
  await page.evaluate(() => { window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
  assert.equal(await page.locator('#recommend-panel').getAttribute('aria-busy'), 'false');
  assert.equal(await page.locator('#recommend-input').evaluate(input => input.readOnly), false);
  assert.equal(await page.locator('#recommend-send').isDisabled(), false);
  assert.equal(await page.locator('#backyard-photo').getAttribute('src'), photoBeforeLifecycle);
  releasePending(); await done;
  assert.deepEqual(await preferences(page), beforeLifecycle, 'aborted old request cannot change preferences');
  await context.unroute('**/api/recommendations/extract');
  await context.route('**/api/recommendations/extract', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ constraints: { light: 'shade' } }) }));
  await askFinder(page, 'Shade.'); assert.equal((await preferences(page)).Light, 'shade', 'finder accepts new request after persisted lifecycle');
  await context.unroute('**/api/recommendations/extract');
  await context.route('**/api/recommendations/extract', route => route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
  const before = await preferences(page); await askFinder(page, 'Shade.');
  assert.match(await page.locator('#recommend-error').innerText(), /not configured/); assert.deepEqual(await preferences(page), before, 'unconfigured backend preserves previous preferences');
  await context.unroute('**/recommendation-config.js');
  await context.route('**/recommendation-config.js', route => route.fulfill({ contentType: 'text/javascript', body: "window.PlaygroundRecommendationConfig={mode:'server',endpoint:''};" }));
  await page.reload(); await page.locator('#recommend-toggle').click(); await askFinder(page, 'Full sun.');
  assert.match(await page.locator('#recommend-error').innerText(), /not configured/);
  results.push({ group: 'finder-adapter', transport: 'intercepted local test endpoint; no live provider', payloadKeys: ['message', 'history'], checked: 'text-only body after photo upload, no automatic insertion, missing configuration preserves preferences, simulated persisted lifecycle releases pending UI and accepts next request', status: 'passed' });
  await context.close();
}
(async () => {
  await new Promise((resolve, reject) => server.listen(port, '127.0.0.1', resolve).on('error', reject));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    await sampleRegression(browser, false); await sampleRegression(browser, true);
    if (!process.argv.includes('--sample-only')) {
      for (const [width, height] of [[1440, 900], [1366, 768], [390, 844], [320, 568]]) await photoRegression(browser, width, height);
      await portraitRegression(browser, 1440, 900); await portraitRegression(browser, 1366, 768);
      await edgeGeometryRegression(browser, 1440); await edgeGeometryRegression(browser, 390);
      await bedRegression(browser, 1440); await bedRegression(browser, 390);
      await surpriseRegression(browser, 1440); await surpriseRegression(browser, 390); await surpriseRegression(browser, 320);
      await guideRegression(browser, 1440); await guideRegression(browser, 390);
      for (const width of [1440, 390, 320]) await recommendationRegression(browser, width);
      await adapterRegression(browser);
      await portfolioRegression(browser);
    }
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify({ status: 'passed', results, artifacts: output }, null, 2));
  } catch (error) {
    if (currentPage && !currentPage.isClosed()) await currentPage.screenshot({ path: path.join(output, 'failure.png'), fullPage: true }).catch(() => {});
    throw error;
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });

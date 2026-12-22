// Run using Node 24 and playwright-core with Microsoft Edge installed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const port = 18943,
  origin = 'http://127.0.0.1:' + port;
const server = spawn(process.platform === 'win32' ? 'python' : 'python3',
  ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: path.resolve(__dirname, '..', 'public'),
    windowsHide: true,
    stdio: 'ignore',
  });
(async () => {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge' });
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await context.newPage(),
      errors = [];
    p.on('request', req => {
      if (req.method() !== 'GET' || !req.url().startsWith(origin + '/') || req.url().includes('/api')) errors.push(req.url());
    });
    p.on('response', response => {
      if (response.status() >= 400) errors.push(response.url());
    });
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    const click = (selector, delay = 0) => p.click(selector, { delay }),
      text = (s) => p.innerText(s);
    const mode = async (n) => {
      await click('#challenges');
      await click('[data-index="' + n + '"]');
    };
    await p.goto(origin);
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    for (const width of [320, 390, 600, 768, 820, 1024, 1366]) {
      await p.setViewportSize({ width, height: 844 });
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    assert.equal(await text('#letter'), 'E');
    await click('#key', 40);
    await p.waitForFunction(() => document.querySelector('#letter').textContent === 'T');
    await p.reload();
    assert.equal(await text('#letter'), 'T');
    await click('#key', 320);
    await click('#nextLevel');
    assert.equal(await text('#letter'), 'I');
    await click('#free');
    await click('#key', 30);
    await p.waitForTimeout(1100);
    assert.equal(await text('#status'), 'E');
    await click('#translate');
    await p.fill('#plain', 'A/B C');
    assert.equal(await p.inputValue('#morse'), '.- -..-. -... / -.-.');
    await click('#clearBoth');
    await click('#sendKey', 40);
    await p.waitForTimeout(2300);
    await click('#sendKey', 320);
    assert.equal(await p.inputValue('#plain'), 'E T');
    await mode(1);
    assert.equal(await p.locator('#answers button').count(), 4);
    await click('#answers button');
    assert.match(await text('#round'), /2\/10/);
    await mode(2);
    await click('#key', 40);
    await p.waitForTimeout(1120);
    assert.equal(await text('#seconds'), '59');
    await mode(3);
    for (let i = 0; i < 3; i++) await click('#skip');
    assert.equal(await text('#panelTitle'), 'Round results');
    await click('#dismiss');
    await mode(4);
    assert.match(await p.textContent('#mission'), /[A-Z]{3}/);
    await mode(5);
    const target = await text('#letter');
    await mode(5);
    assert.equal(await text('#letter'), target);
    await click('#settings');
    await p.selectOption('#speed', { index: 2 });
    await click('#dismiss');
    await click('#profile');
    assert.match(await text('#panel'), /Total XP/);
    assert.match(await text('#panel'), /Progress saves in this browser/);
    await click('#dismiss');
    const levels = await p.evaluate(() => {
      return lessons.map((_, n) => {
        begin('quest', n);
        for (const target of order) {
          if (isListening()) answer(target);
          else {
            seq = morseTable.get(target);
            commit();
          }
        }
        document.querySelector('#panel').close();
        return finished && run.right === order.length && !run.wrong;
      });
    });
    assert.deepEqual(levels, Array(8).fill(true));

    await context.setOffline(true);
    await p.reload();
    await p.waitForSelector('#letter');
    await p.waitForFunction(() => stats.completed === 255);
    assert.deepEqual(errors, []);
    console.log('Browser checks passed');
  } finally {
    await browser?.close();
    server.kill();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

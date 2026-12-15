const { chromium, devices } = require('playwright');
const BASE = 'http://localhost:8080/essai/?broker=ws://localhost:8080/mqtt';
const shots = process.argv[2] || 'shots';
require('fs').mkdirSync(shots, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const names = ['Inès', 'Yanis', 'Lucas', 'Sarah', 'Mehdi'];
  const pages = [];
  const errors = [];
  for (const n of names) {
    const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(n + ': ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(n + ' console: ' + m.text()); });
    pages.push(page);
  }
  const [host, ...guests] = pages;
  await host.goto(BASE, { waitUntil: 'domcontentloaded' });
  await host.screenshot({ path: `${shots}/01-home.png`, fullPage: true });
  await host.click('[data-act=create]');
  await host.fill('#name-input', names[0]);
  await host.click('[data-opt=hat][data-i="3"]');
  await host.screenshot({ path: `${shots}/02-avatar.png` });
  await host.click('[data-opt=save]');
  await host.waitForSelector('.room-code .code');
  const code = (await host.textContent('.room-code .code')).trim();
  const hash = await host.evaluate(() => location.hash);
  console.log('code', code, hash);
  for (let i = 0; i < guests.length; i++) {
    const g = guests[i];
    await g.goto(BASE + hash, { waitUntil: 'domcontentloaded' });
    await g.fill('#name-input', names[i + 1]);
    await g.click('[data-opt=random]');
    await g.click('[data-opt=save]');
    await g.waitForSelector('[data-act=ready]');
  }
  await host.waitForFunction(() => document.querySelectorAll('.players li').length === 5);
  await host.screenshot({ path: `${shots}/03-lobby-host.png`, fullPage: true });
  // réglages
  await host.click('[data-time="15"]');
  await host.click('[data-cat="bouffe"]');
  for (const g of guests) await g.click('[data-act=ready]');
  await host.waitForFunction(() => !document.querySelector('[data-act=start]').disabled);
  await guests[0].waitForFunction(() => document.querySelector('[data-time="15"]').getAttribute('aria-pressed') === 'true');
  await guests[0].screenshot({ path: `${shots}/04-lobby-guest.png`, fullPage: true });
  await host.click('[data-manches="3"]');
  await host.click('[data-votemode="live"]');
  await host.click('[data-level="difficile"]');
  await host.fill('#cat-search-lobby', 'marv');
  await host.waitForTimeout(200);
  console.log('themes visibles avec "marv":', await host.$$eval('[data-cat]:not([hidden])', (els) => els.map((e) => e.dataset.cat).join(',')));
  await host.screenshot({ path: `${shots}/16-search.png`, fullPage: true });
  await host.fill('#cat-search-lobby', '');
  await guests[1].click('[data-pref=theme]');
  await host.click('[data-act=start]');
  let shotClues = false, timedOut = false;
  async function dismiss() { for (const p of pages) if (await p.$('.secret-card')) await p.click('[data-sheet=close]'); }
  async function playClues() {
    while (true) {
      await host.waitForTimeout(300);
      await dismiss();
      if (await host.$('.vote-grid')) return;
      for (const p of pages) {
        if (await p.$('#clue-input')) {
          if (!timedOut) { timedOut = true; await p.waitForSelector('#clue-input', { state: 'detached', timeout: 20000 }); break; }
          await p.fill('#clue-input', 'indice ' + Math.floor(Math.random() * 99));
          if (!shotClues) { shotClues = true; await p.screenshot({ path: `${shots}/06-clue-myturn.png`, fullPage: true }); }
          await p.click('form[data-form=clue] button');
          await p.waitForSelector('#clue-input', { state: 'detached' });
          break;
        }
      }
    }
  }
  for (let round = 1; round <= 3; round++) {
    for (const p of pages) await p.waitForSelector('.secret-card');
    if (round === 1) await host.screenshot({ path: `${shots}/05-secret.png` });
    await playClues();
    if (round === 2) {
      await host.click('[data-act=hostmenu]');
      await host.waitForSelector('[data-hostpanel]');
      await host.click('[data-host=pause]');
      await guests[0].waitForSelector('.pause-banner');
      await guests[0].screenshot({ path: `${shots}/13-pause.png`, fullPage: true });
      await host.click('[data-act=hostmenu]');
      await host.waitForTimeout(300);
      await host.screenshot({ path: `${shots}/14-host-menu.png` });
      await host.click('[data-pts=impostorHidden][data-d="1"]');
      await host.waitForFunction(() => document.querySelector('[data-pts=impostorHidden]').nextElementSibling.textContent === '4');
      console.log('points edited from menu');
      await host.click('[data-host=redo]');
      await host.click('[data-act=resume]');
      await playClues();
      console.log('redo ok, clues:', await host.$$eval('.vote-card .clue', (els) => els.length));
    }
    await guests[1].screenshot({ path: `${shots}/07-vote-r${round}.png`, fullPage: true });
    const target = await pages[0].getAttribute('.vote-card:not([disabled])', 'data-vote');
    for (const p of pages) {
      const sel = `.vote-card[data-vote="${target}"]:not([disabled])`;
      if (await p.$(sel)) await p.click(sel); else await p.click('.vote-card:not([disabled])');
    }
    await host.waitForFunction(() => document.querySelector('.dock .hint')?.textContent.includes('Tout le monde a voté'));
    await guests[1].screenshot({ path: `${shots}/07b-voted-r${round}.png`, fullPage: true });
    await host.click('[data-act=closevote]');
    await host.waitForSelector('[data-act=next]', { timeout: 10000 });
    await guests[0].waitForSelector('.gain');
    await guests[0].screenshot({ path: `${shots}/09-reveal-r${round}.png`, fullPage: true });
    await host.click('[data-act=next]');
  }
  for (const p of pages) await p.waitForSelector('[data-best]');
  for (const p of pages) await p.click('[data-best]:not([disabled])');
  await guests[1].screenshot({ path: `${shots}/15-best.png`, fullPage: true });
  await host.waitForFunction(() => document.querySelector('.dock .hint')?.textContent.includes('Tout le monde a voté'));
  await host.click('[data-act=closebest]');
  for (const p of pages) await p.waitForSelector('.podium');
  console.log('best word:', await host.textContent('.best-word'));
  await guests[2].screenshot({ path: `${shots}/10-end.png`, fullPage: true });
  console.log('end:', await host.textContent('.winner h2'));
  await guests[2].click('button[data-act=history]');
  await guests[2].waitForSelector('.game-card details');
  await guests[2].click('.game-card details > summary');
  await guests[2].click('.round-block summary');
  console.log('history rounds:', await guests[2].$$eval('.round-block', (els) => els.length));
  await guests[2].screenshot({ path: `${shots}/12-history.png` });
  await guests[2].click('[data-sheet=close]');
  await host.click('[data-act=replay]');
  for (const p of guests) await p.waitForSelector('[data-act=ready]');
  console.log('back to lobby ok');
  await guests[0].goto(BASE, { waitUntil: 'domcontentloaded' });
  await guests[0].waitForSelector('button[data-act=history]');
  console.log('home history button:', await guests[0].textContent('button[data-act=history]'));
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });

const { chromium, devices } = require('playwright');
const BASE = 'http://localhost:8080/essai/?broker=ws://localhost:8080/mqtt';
(async () => {
  const browser = await chromium.launch();
  const names = ['Hôte', 'Bob', 'Chloé', 'Dina'];
  const pages = []; const errors = [];
  for (const n of names) {
    const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(n + ': ' + e.message));
    pages.push(page);
  }
  const [host, ...guests] = pages;
  await host.goto(BASE, { waitUntil: 'domcontentloaded' });
  await host.click('[data-act=create]'); await host.fill('#name-input', names[0]); await host.click('[data-opt=save]');
  await host.waitForSelector('.room-code .code');
  const hash = await host.evaluate(() => location.hash);
  const code = hash.slice(1, 5);
  for (let i = 0; i < guests.length; i++) {
    const g = guests[i];
    await g.goto(BASE, { waitUntil: 'domcontentloaded' });
    if (i === 0) {
      await g.click('[data-act=rooms]');
      await g.waitForSelector(`[data-joinroom="${code}"]`, { timeout: 8000 });
      await g.screenshot({ path: 'shots/17-rooms.png' });
      await g.click(`[data-joinroom="${code}"]`);
    } else {
      await g.fill('#join-code', code.toLowerCase());
      await g.click('form[data-form=join] button');
    }
    await g.fill('#name-input', names[i + 1]); await g.click('[data-opt=save]');
    await g.waitForSelector('[data-act=ready]');
    await g.click('[data-act=ready]');
  }
  await host.click('[data-time="0"]');
  await host.click('[data-passes="3"]');
  await host.waitForFunction(() => !document.querySelector('[data-act=start]').disabled);
  await host.click('[data-act=start]');
  const roles = {};
  for (const [i, p] of pages.entries()) { await p.waitForSelector('.secret-card'); roles[names[i]] = await p.textContent('.secret-card .big'); await p.click('[data-sheet=close]'); }
  console.log(roles);
  await guests[0].reload({ waitUntil: 'domcontentloaded' });
  await guests[0].waitForSelector('.who');
  await host.reload({ waitUntil: 'domcontentloaded' });
  await host.waitForSelector('.who');
  console.log('reloads ok');
  for (let k = 0; k < 40; k++) {
    if (await host.$('.vote-grid')) break;
    for (const p of pages) {
      if (await p.$('.secret-card')) await p.click('[data-sheet=close]');
      if (await p.$('#clue-input')) { await p.fill('#clue-input', 'mot'); await p.click('form[data-form=clue] button'); await p.waitForTimeout(300); }
    }
    await host.waitForTimeout(200);
  }
  await host.waitForSelector('.vote-grid');
  console.log('clues shown', await host.evaluate(() => document.querySelectorAll('.clue').length));
  const words = Object.values(roles);
  const ucWord = words.find((w) => words.filter((x) => x === w).length === 1);
  const ucName = names[words.indexOf(ucWord)];
  for (const p of pages) {
    const target = p.locator('.vote-card:not([disabled])', { hasText: ucName });
    if (await target.count()) await target.first().click();
    else await p.locator('.vote-card:not([disabled])').first().click();
  }
  await host.waitForFunction(() => document.querySelector('.dock .hint')?.textContent.includes('Tout le monde a voté'));
  await host.click('[data-act=closevote]');
  await host.waitForSelector('.gain');
  console.log('reveal:', await host.textContent('.reveal h2'));
  await host.click('[data-act=finish]'); await host.click('[data-act=finish]');
  await host.waitForSelector('[data-act=closebest]');
  await host.click('[data-act=closebest]'); await host.click('[data-act=closebest]');
  for (const p of pages) await p.waitForSelector('.podium');
  console.log('end:', await host.textContent('.winner h2'));
  await guests[0].click('[data-act=mainmenu]');
  await guests[0].waitForSelector('[data-act=lastroom]');
  await guests[0].click('[data-act=lastroom]');
  await guests[0].waitForSelector('.podium');
  console.log('main menu and back ok');
  await host.click('[data-act=replay]');
  await guests[1].waitForSelector('[data-act=ready]');
  host.once('dialog', (d) => d.accept());
  const kicks = await host.$$('[data-kick]');
  await kicks[kicks.length - 1].click();
  await host.waitForTimeout(800);
  console.log('players after kick', await host.evaluate(() => document.querySelectorAll('.players li').length));
  await guests[2].screenshot({ path: 'shots/11-kicked.png' });
  console.log('errors', errors);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });

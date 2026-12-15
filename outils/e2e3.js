// Mr White, vote d'un mot par manche à la fin, titres, invitation, volume et historique par code.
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
  host.on('dialog', (d) => d.accept());
  await host.goto(BASE, { waitUntil: 'domcontentloaded' });
  await host.click('[data-act=create]'); await host.fill('#name-input', names[0]); await host.click('[data-opt=save]');
  await host.waitForSelector('.room-code .code');
  const code = (await host.evaluate(() => location.hash)).slice(1, 5);
  await host.click('[data-act=share]');
  const link = await host.inputValue('#invite-link');
  if (!link.includes('#' + code)) throw new Error('lien d invitation: ' + link);
  await host.click('[data-invite=copy]');
  await host.waitForSelector('#toast.show');
  console.log('invite toast:', await host.textContent('#toast'));
  await host.click('[data-sheet=close]');
  await host.click('[data-act=sound]');
  await host.fill('#volume', '30');
  await host.dispatchEvent('#volume', 'input');
  await host.click('[data-sheet=close]');
  console.log('sound button:', await host.textContent('.sound-btn'));
  for (let i = 0; i < guests.length; i++) {
    const g = guests[i];
    await g.goto(BASE + '#' + code, { waitUntil: 'domcontentloaded' });
    await g.fill('#name-input', names[i + 1]); await g.click('[data-opt=save]');
    await g.waitForSelector('[data-act=ready]');
    await g.click('[data-act=ready]');
  }
  await host.click('[data-mrwhite="1"]');
  await host.waitForSelector('[data-under="-1"]:not([disabled])');
  await host.click('[data-under="-1"]');
  await host.click('[data-bestmode=round]');
  await host.click('[data-passes="1"]');
  await host.click('[data-manches="3"]');
  await host.click('[data-time="0"]');
  await host.waitForFunction(() => !document.querySelector('[data-act=start]').disabled);
  await host.click('[data-act=start]');
  let whites = 0, guesses = 0;
  for (let round = 1; round <= 3; round++) {
    for (const p of pages) await p.waitForSelector('.topbar');
    for (const p of pages) if (await p.$('.secret-card')) {
      if ((await p.textContent('.secret-card')).includes('Mr White')) whites++;
      await p.click('[data-sheet=close]');
    }
    if (round === 1) {
      await host.click('[data-act=hostmenu]');
      await host.click('[data-host=reroll]');
      for (const p of pages) {
        const card = await p.waitForSelector('.secret-card', { timeout: 4000 }).catch(() => null);
        if (card) await p.click('[data-sheet=close]');
      }
    }
    for (let k = 0; k < 40; k++) {
      let played = false;
      for (const p of pages) {
        const input = await p.$('#clue-input');
        if (!input) continue;
        if (await p.$('.secret-card')) await p.click('[data-sheet=close]');
        if (await p.$('[data-hostpanel]')) await p.click('[data-sheet=close]');
        await input.fill('indice' + k);
        await p.click('form[data-form=clue] button');
        played = true;
        break;
      }
      if (await host.$('[data-act=closevote]')) break;
      if (!played) await host.waitForTimeout(150);
    }
    await host.waitForSelector('[data-act=closevote]');
    for (const p of pages) {
      await p.waitForSelector('[data-vote]');
      await p.click('[data-vote]:not([disabled])', { timeout: 3000 });
    }
    await host.click('[data-act=closevote]');
    await host.waitForTimeout(400);
    if (await host.$('[data-act=closevote]')) await host.click('[data-act=closevote]');
    for (const p of pages) {
      const g = await p.waitForSelector('#guess-input', { timeout: 1500 }).catch(() => null);
      if (!g) continue;
      await g.fill('mauvais');
      await p.click('form[data-form=guess] button');
      guesses++;
      break;
    }
    await host.waitForSelector('[data-act=next]', { timeout: 10000 });
    if (round === 1) await guests[0].screenshot({ path: 'shots/20-reveal-mrwhite.png', fullPage: true });
    await host.click('[data-act=next]');
  }
  console.log('mr white cards', whites, 'guesses', guesses);
  for (const [i, p] of pages.entries()) await p.waitForSelector('[data-best]').catch(async (e) => { await p.screenshot({ path: 'shots/fail-' + i + '.png', fullPage: true }); console.log(i, (await p.textContent('#app')).slice(0, 300)); throw e; });
  for (const p of pages) {
    for (const slot of ['0', '1', '2']) {
      if (await p.$(`[data-slot="${slot}"]:not([disabled])`)) { await p.click(`[data-slot="${slot}"]:not([disabled])`); await p.waitForTimeout(80); }
    }
  }
  await guests[1].screenshot({ path: 'shots/21-best-rounds.png', fullPage: true });
  await host.waitForFunction(() => document.querySelector('.dock .hint')?.textContent.includes('Tout le monde a voté'), null, { timeout: 8000 });
  await host.click('[data-act=closebest]');
  for (const p of pages) await p.waitForSelector('.podium');
  console.log('awards:', await host.$$eval('.award-title', (els) => els.map((e) => e.textContent).join(', ')));
  console.log('best words:', await host.$$eval('.best-word', (els) => els.length));
  await host.screenshot({ path: 'shots/22-end-awards.png', fullPage: true });
  // Historique partagé par code
  await guests[0].click('button[data-act=history]');
  await guests[0].waitForSelector('.hist-code .code-sm');
  const histCode = await guests[0].textContent('.hist-code .code-sm');
  await guests[0].waitForTimeout(800);
  const outsider = await (await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 })).newPage();
  outsider.on('pageerror', (e) => errors.push('outsider: ' + e.message));
  await outsider.goto(BASE, { waitUntil: 'domcontentloaded' });
  await outsider.click('button[data-act=history]');
  await outsider.fill('#hist-code', histCode.toLowerCase());
  await outsider.click('form[data-form=histcode] button');
  await outsider.waitForSelector('.game-card', { timeout: 10000 });
  console.log('shared games seen:', await outsider.$$eval('.game-card', (els) => els.length));
  await outsider.screenshot({ path: 'shots/23-history-code.png', fullPage: true });
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });

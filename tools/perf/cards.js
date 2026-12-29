// 1.58.0: phone screenshots of Kozel and Durak against bots at 360, 390 and 428 px: the table, the hint, the hand and the buttons
// after one card is picked. usage: node cards.js <url>
const pw = require('playwright');
const url = process.argv[2];
(async () => {
  const b = await pw.chromium.launch();
  for (const w of [360, 390, 428]) for (const g of ['kz', 'dr']) {
    const ctx = await b.newContext({ viewport: { width: w, height: Math.round(w * 2.16) }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { try { localStorage.setItem('nardy_guideSeen', '1'); localStorage.setItem('nardy_lang', '"uk"'); localStorage.setItem('nardy_tutDone', '1'); localStorage.setItem('nardy_cin', 'false'); localStorage.setItem('nardy_kzTut', '1'); localStorage.setItem('nardy_drTut', '1'); } catch (e) {} });
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
    const name = 'cards_' + g + '_' + w;
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(3500);
      const skip = page.getByText('Спершу роздивлюся'); if (await skip.count()) { await skip.first().click({ timeout: 5000 }).catch(() => {}); await page.waitForTimeout(1200); }
      await page.locator(g === 'kz' ? '#yaApp .ymode.mkz' : '#yaApp .ymode.mdr').first().click({ timeout: 8000 }); await page.waitForTimeout(1200);
      const bot = page.locator('#yaApp [data-ya="who"][data-w="bots"]'); if (await bot.count()) { await bot.first().click(); await page.waitForTimeout(500); }
      await page.locator('#yaApp .ybtn.huge').first().click({ timeout: 8000 }); await page.waitForTimeout(9000);
      await page.screenshot({ path: name + '_a.png' });
      const pg = g === 'kz' ? '#kzPg' : '#drPg'; const cards = page.locator(pg + ' .kzhand .kzc');
      if (await cards.count()) { await cards.nth(1).click({ force: true }); await page.waitForTimeout(600); }
      await page.screenshot({ path: name + '_b.png' });
      const acts = await page.evaluate((p) => [...document.querySelectorAll(p + ' .kzacts .kzbtn')].map((e) => { const r = e.getBoundingClientRect(); return e.textContent.trim() + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' @' + Math.round(r.left) + ',' + Math.round(r.top) + (r.left < 0 || r.right > innerWidth ? ' OUT' : ''); }), pg);
      const hand = await page.evaluate((p) => { const L = [...document.querySelectorAll(p + ' .kzhand .kzc')].map((e) => e.getBoundingClientRect()); return L.length ? { n: L.length, left: Math.round(Math.min(...L.map((r) => r.left))), right: Math.round(Math.max(...L.map((r) => r.right))), w: Math.round(L[0].width), h: Math.round(L[0].height), vw: innerWidth } : null; }, pg);
      console.log('CARDS ' + JSON.stringify({ name, acts, hand, errs: errs.slice(0, 3) }));
    } catch (e) { console.log('CARDS ' + JSON.stringify({ name, fail: String(e.message).slice(0, 200), errs })); await page.screenshot({ path: name + '_x.png' }).catch(() => {}); }
    await ctx.close();
  }
  await b.close();
})();

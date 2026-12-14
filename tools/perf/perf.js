// 1.3: speed check. Opens a site (prod or a local copy) in Chromium and prints what the page costs:
// load timings, bytes, background work while idle (style/layout/script per second), running animations, DOM size,
// and how much of each JS/CSS file the first screen actually uses.   usage: node perf.js <name> <url> [runs]
const pw = require('playwright');
// made-up fair data for the 1.3 «Події» screenshots (only the local branch build has __fairMock)
const FAIRMOCK = { day: '2026-12-27', w: '2026-12-21', weekend: 1, coins: 4200, sh: 140, owned: ['board:koza', 'ck:koza', 'frm:vertep', 'fx:koza', 'av:kozam', 'ph:vo:shchedryi', 'board:vysh'],
  packs: [{ b: 'koza', items: ['board:koza', 'ck:koza', 'dice:koza', 'kzd:koza', 'kzt:koza', 'frm:vertep', 'fx:koza', 'ph:vo:shchedryi', 'av:kozam'], price: 960, full: 3760, sum: 4700, miss: 3, frame: 'frm:pkkoza', claimed: false }, { b: 'vysh', items: ['board:vysh', 'ck:vstitch', 'dice:vysh', 'kzd:vysh', 'kzt:vysh', 'ph:chPkVysh'], price: 2000, full: 3080, sum: 3850, miss: 5, frame: 'frm:pkvysh', claimed: false }, { b: 'train', items: ['board:train', 'ck:train', 'dice:train', 'kzd:train', 'kzt:train', 'ph:chPkTea'], price: 3040, full: 3040, sum: 3800, miss: 6, frame: 'frm:pktrain', claimed: false }, { b: 'mozaika', items: ['board:mozaika', 'ck:mozaika', 'dice:mozaika', 'kzd:mozaika', 'kzt:mozaika', 'av:mzsun'], price: 3680, full: 3680, sum: 4600, miss: 6, frame: 'frm:pkmozaika', claimed: false }],
  tasks: [{ k: 'n_win2', n: 2, r: 100, s: 1, p: 2, got: false }, { k: 'k_trump3', n: 3, r: 120, s: 2, p: 1, got: false }, { k: 't_top4', n: 1, r: 100, s: 1, p: 1, got: true }],
  sw: 0, dayChest: 0, chain: 2, weekChest: 0, seals: 7,
  steps: [[2, 'c150'], [4, 'chest'], [6, 'c250'], [8, 'phrase'], [10, 'chest2'], [12, 'c500'], [14, 'frame'], [16, 'skin']].map(([at, t], i) => ({ at, t, got: i < 2 })), gameSeals: 2, gameN: 7,
  contract: { c: 'honest', cp: { g: 9, nw: 3, kw: 1, tw: 2 }, cr: 0, done: 0, got: 0, list: { easy: { r: 400, s: 2 }, honest: { r: 900, s: 4 }, risky: { r: 1800, s: 6, item: 1 } } },
  friend: { n: 3, got: 0 }, dice: { v: 5, got: { deal: 1 } },
  kol: { on: 1, from: '2026-12-24', i: 3, open: [0, 2], cu: 2, p: { d: '2026-12-27', n_win: 1 }, list: [{ ev: 'k_game', n: 1, r: { coins: 150 } }, { ev: 'n_game', n: 2, r: { coins: 150 } }, { ev: 't_game', n: 1, r: { coins: 150 } }, { ev: 'n_win', n: 1, r: { coins: 200 } }, { ev: 'k_win', n: 1, r: { coins: 200 } }, { ev: 'any', n: 3, r: { chest: 1 } }, { ev: 'kb_game', n: 1, r: { coins: 250 } }, { ev: 'any', n: 2, r: { coins: 1000, chest: 2 }, big: 1 }, { ev: 'n_human', n: 1, r: { coins: 300 } }, { ev: 't_top4', n: 1, r: { coins: 250 } }, { ev: 'k_t30', n: 1, r: { coins: 250 } }, { ev: 'n_game', n: 3, r: { chest: 1 } }, { ev: 'kb_win', n: 1, r: { coins: 300 } }, { ev: 'any', n: 3, r: { coins: 400 } }, { ev: 'any', n: 1, r: { coins: 1500, chest: 2 }, big: 1 }], all: 'av:koza', gotAll: 0 },
  koza: { w: 1, got: 0, item: 'kzd:kozab', on: 1 }, show: [], pk: [], packs: [] };
const [name, url, runsArg] = process.argv.slice(2); const runs = +runsArg || 3;
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const r1 = (x) => Math.round(x * 10) / 10;
async function metrics(cdp) { const { metrics } = await cdp.send('Performance.getMetrics'); const o = {}; for (const m of metrics) o[m.name] = m.value; return o; }
async function idle(page, cdp, ms) {
  const a = await metrics(cdp); const fr0 = await page.evaluate(() => { window.__fr = 0; const f = () => { window.__fr++; requestAnimationFrame(f); }; requestAnimationFrame(f); return 1; });
  await page.waitForTimeout(ms); const b = await metrics(cdp); const fr = await page.evaluate(() => window.__fr);
  const s = ms / 1000, d = (k) => (b[k] - a[k]);
  return { scriptMsPerS: r1(d('ScriptDuration') * 1000 / s), styleMsPerS: r1(d('RecalcStyleDuration') * 1000 / s), layoutMsPerS: r1(d('LayoutDuration') * 1000 / s), taskMsPerS: r1(d('TaskDuration') * 1000 / s),
    styleRecalcsPerS: r1(d('RecalcStyleCount') / s), layoutsPerS: r1(d('LayoutCount') / s), fps: r1(fr / s), nodes: b.Nodes, heapMB: r1(b.JSHeapUsedSize / 1048576) };
}
async function diag(page) { return page.evaluate(async () => {
  const desc = (e) => !e ? '?' : (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '')) + (e.parentElement && !e.id ? ' < ' + (e.parentElement.id ? '#' + e.parentElement.id : e.parentElement.tagName.toLowerCase() + '.' + String(e.parentElement.className || '').split(' ')[0]) : '');
  const anims = document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a.animationName || a.constructor.name) + ' @ ' + desc(a.effect && a.effect.target) + (a.effect && a.effect.getTiming().iterations === Infinity ? ' ∞' : ''));
  const muts = {}; const mo = new MutationObserver((L) => { for (const m of L) { const k = m.type + (m.attributeName ? ':' + m.attributeName : '') + ' ' + desc(m.target); muts[k] = (muts[k] || 0) + 1; } });
  mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); await new Promise((r) => setTimeout(r, 3000)); mo.disconnect();
  const top = Object.entries(muts).sort((a, b) => b[1] - a[1]).slice(0, 12);
  return { anims, mutations3s: top }; }); }
async function scene(page) { return page.evaluate(() => ({ anims: document.getAnimations().filter((a) => a.playState === 'running').length,
  infinite: document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity).length,
  backdrop: [...document.querySelectorAll('body *')].filter((e) => { const cs = getComputedStyle(e); return cs.backdropFilter && cs.backdropFilter !== 'none' && e.offsetParent; }).length,
  domAll: document.getElementsByTagName('*').length, hiddenDom: [...document.body.children].filter((e) => getComputedStyle(e).display === 'none').reduce((n, e) => n + e.getElementsByTagName('*').length, 0) })); }
(async () => {
  const out = { name, url, load: [], mobile: [], slow4g: [] };
  for (const [key, opts] of [['load', { viewport: { width: 1440, height: 900 } }], ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, throttle: 4 }], ['slow4g', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, throttle: 4, net: true }]]) {
    for (let i = 0; i < runs; i++) {
      const b = await pw.chromium.launch(); const ctx = await b.newContext({ viewport: opts.viewport, isMobile: !!opts.isMobile, hasTouch: !!opts.hasTouch });
      await ctx.addInitScript(() => { try { localStorage.setItem('nardy_guideSeen', '1'); localStorage.setItem('nardy_lang', '"uk"'); localStorage.setItem('nardy_tutDone', '1'); } catch (e) {}
        window.__lt = 0; window.__ltN = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__lt += Math.max(0, e.duration - 50); window.__ltN++; } }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
        window.__ya = 0; (function w() { try { const a = document.getElementById('yaApp'); if (document.body && document.body.classList.contains('yaon') && a && a.children.length && a.getBoundingClientRect().height > 100) { window.__ya = performance.now(); return; } } catch (e) {} requestAnimationFrame(w); })(); window.__lcp = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {} });
      const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page); await cdp.send('Performance.enable');
      if (opts.throttle) await cdp.send('Emulation.setCPUThrottlingRate', { rate: opts.throttle });
      if (opts.net) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 }); }
      let bytes = 0, reqs = 0; const wf = {}; await cdp.send('Network.enable'); cdp.on('Network.requestWillBeSent', (e) => { wf[e.requestId] = { u: e.request.url.replace(/^https?:\/\/[^/]+\//, '').slice(0, 60), t0: e.timestamp }; }); cdp.on('Network.loadingFinished', (e) => { const w = wf[e.requestId]; if (w) { w.kb = Math.round(e.encodedDataLength / 1024); w.t1 = e.timestamp; } }); cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; reqs++; });
      const cov = i === 0 && key === 'load'; if (cov) { await page.coverage.startJSCoverage({ resetOnNavigation: false }); await page.coverage.startCSSCoverage({ resetOnNavigation: false }); }
      const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
      const t0 = Date.now(); await page.goto(url, { waitUntil: 'load', timeout: 90000 }); const loadWall = Date.now() - t0;
      await page.waitForFunction(() => window.__ya > 0, null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(4000);
      const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const fcp = (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0;
        return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), fcp: Math.round(fcp), lcp: Math.round(window.__lcp), ya: Math.round(window.__ya), tbt: Math.round(window.__lt), longTasks: window.__ltN,
          ver: (document.querySelector('meta[name=nardy-version]') || {}).content || (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '') }; });
      const row = { ...nav, loadWall, kb: Math.round(bytes / 1024), reqs, errs: errs.slice(0, 3) };
      if (i === 0) {
        if (key !== 'slow4g') for (const tab of ['home', 'events', 'shop', 'kozel', 'rating', 'profile']) { try { await page.evaluate((t) => window.__yaOpen(t), tab); await page.waitForTimeout(900); await page.screenshot({ path: name + '_' + (key === 'load' ? 'd' : 'm') + '_' + tab + '.png' }); } catch (e) {} }
        if (key !== 'slow4g') for (const sub of ['week', 'kol', 'shop', 'col']) { try { const ok = await page.evaluate(([m, sb]) => { if (!window.__fairMock) return false; if (sb === 'shop' || sb === 'col') window.__fairMock(m, 'week', sb); else window.__fairMock(m, sb); return true; }, [FAIRMOCK, sub]); if (ok) { await page.waitForTimeout(sub === 'shop' ? 1500 : 700); await page.screenshot({ path: name + '_' + (key === 'load' ? 'd' : 'm') + '_fair_' + sub + '.png', fullPage: true }); } } catch (e) {} }
        if (key !== 'slow4g') { await page.evaluate(() => window.__yaOpen('home')); await page.waitForTimeout(800); }
        row.homeIdle = await idle(page, cdp, 8000); row.homeScene = await scene(page); row.homeDiag = await diag(page);
        const tShop = await page.evaluate(async () => { const t = performance.now(); try { window.__yaOpen('shop'); } catch (e) { return -1; } await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return Math.round(performance.now() - t); });
        await page.waitForTimeout(1500); row.shopOpenMs = tShop; row.shopIdle = await idle(page, cdp, 5000); row.shopScene = await scene(page); row.shopDiag = await diag(page);
        const tGame = await page.evaluate(async () => { const t = performance.now(); try { window.__yaOpen('home'); document.querySelectorAll('.overlay').forEach((o) => o.classList.add('hidden')); startBot(); } catch (e) { return -1; } await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return Math.round(performance.now() - t); });
        await page.waitForTimeout(2500); row.gameOpenMs = tGame; row.gameIdle = await idle(page, cdp, 6000); row.gameScene = await scene(page); row.gameDiag = await diag(page);
        if (key === 'load') await page.screenshot({ path: name + '_game.png' });
      }
      if (cov) { const js = await page.coverage.stopJSCoverage(), css = await page.coverage.stopCSSCoverage(); const f = (L) => L.map((e) => ({ ...e, text: e.text || e.source })).filter((e) => e.text && e.text.length > 20000).map((e) => { let used = 0; const R = e.functions ? e.functions.flatMap((fn) => fn.ranges.filter((r) => r.count > 0)) : e.ranges; if (e.functions) { /* top-level ranges overlap, count by bitmap */ const m = new Uint8Array(e.text.length); for (const fn of e.functions) for (const r of fn.ranges) for (let k = r.startOffset; k < r.endOffset; k++) m[k] = r.count > 0 ? 1 : 0; used = m.reduce((a, x) => a + x, 0); } else used = R.reduce((a, r) => a + r.end - r.start, 0); return { file: e.url.split('/').pop().slice(0, 40), kb: Math.round(e.text.length / 1024), usedPct: Math.round(used * 100 / e.text.length) }; });
        out.coverage = { js: f(js), css: f(css) }; }
      if (i === 0 && key === 'slow4g') { const L = Object.values(wf).filter((w) => w.t1); const t0 = Math.min(...L.map((w) => w.t0)); row.waterfall = L.sort((a, b) => a.t0 - b.t0).slice(0, 40).map((w) => w.u + ' ' + w.kb + 'KB ' + Math.round((w.t0 - t0) * 1000) + '→' + Math.round((w.t1 - t0) * 1000)); }
      out[key].push(row); await b.close();
    }
  }
  const sum = (L) => ({ ya: med(L.map((x) => x.ya)), fcp: med(L.map((x) => x.fcp)), lcp: med(L.map((x) => x.lcp)), dcl: med(L.map((x) => x.dcl)), load: med(L.map((x) => x.load)), tbt: med(L.map((x) => x.tbt)), kb: med(L.map((x) => x.kb)), reqs: med(L.map((x) => x.reqs)) });
  out.summary = { desktop: sum(out.load), mobile4x: sum(out.mobile), slow4g: sum(out.slow4g) };
  console.log('PERF ' + JSON.stringify(out));
})();

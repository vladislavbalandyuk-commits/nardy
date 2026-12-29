// 1.57.0: where the start of the page spends its time. Opens the site like a phone (4x slower CPU), records a CPU profile from
// navigation until the «Ярмарок» home is on screen plus 1.5 s, and prints the functions with the most own time and the most total time.
// usage: node prof.js <name> <url>
const pw = require('playwright');
const [name, url, lang = 'uk'] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript((LANG) => { try { localStorage.setItem('nardy_guideSeen', '1'); localStorage.setItem('nardy_lang', JSON.stringify(LANG)); localStorage.setItem('nardy_lastSeen55', String(Date.now() - 864e5)); localStorage.setItem('nardy_tutDone', '1'); } catch (e) {}
    window.__ya = 0; (function w() { try { const a = document.getElementById('yaApp'); if (document.body && document.body.classList.contains('yaon') && a && a.children.length && a.getBoundingClientRect().height > 100) { window.__ya = performance.now(); return; } } catch (e) {} requestAnimationFrame(w); })();
    // a cold.js stub called during the start loads cold.js with a synchronous request: keep where it came from
    window.__syncCold = []; const o = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u, a) { try { if (a === false && /cold\./.test(u)) window.__syncCold.push(String(u).split('?')[0] + ' @' + Math.round(performance.now()) + ' ' + new Error().stack.split('\n').slice(2, 7).map((x) => x.trim()).join(' < ')); } catch (e) {} return o.apply(this, arguments); }; }, lang);
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  await page.goto(url, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => window.__ya > 0, null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(1500);
  const ya = await page.evaluate(() => Math.round(window.__ya)); const syncCold = await page.evaluate(() => window.__syncCold || []);
  const { profile } = await cdp.send('Profiler.stop'); await b.close();
  const nodes = new Map(profile.nodes.map((n) => [n.id, n])); const dt = {}; // ms per sample
  for (let i = 0; i < profile.samples.length; i++) dt[profile.samples[i]] = (dt[profile.samples[i]] || 0) + (profile.timeDeltas[i] || 0) / 1000;
  const label = (cf) => (cf.functionName || '(anon)') + ' ' + (cf.url || '').split('/').pop().split('?')[0] + ':' + (cf.lineNumber + 1) + ':' + (cf.columnNumber + 1);
  const self = {}, total = {}; const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  for (const n of profile.nodes) { const t = dt[n.id] || 0; if (!t) continue; const L = label(n.callFrame); self[L] = (self[L] || 0) + t;
    const seen = new Set(); let p = n.id; while (p != null) { const q = nodes.get(p); const k = label(q.callFrame); if (!seen.has(k)) { seen.add(k); total[k] = (total[k] || 0) + t; } p = parent.get(p); } }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => Math.round(v) + 'ms ' + k);
  console.log('PROF ' + JSON.stringify({ name, url, lang, ya, syncCold, self: top(self, 40), total: top(total, 60).filter((x) => !/^\d+ms \((root|program|idle)\)/.test(x)) }));
})();

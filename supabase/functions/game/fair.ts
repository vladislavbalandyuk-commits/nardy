// 1.3.0 «Ярмарковий тиждень»: tasks of the day (one per game), a week of seals with 8 prizes, the contract of the week,
// the carol calendar (24.12–07.01), the dice of the day, shards and craft, the profile showcase, the four new packs,
// games with a friend, double seals on weekends and the Koza boss in Kozel. Everything is kept in profiles.ach (A).
// index.ts passes in what it already has (shop tables, prices), so this file has no imports.

export const kyivDay = (t = Date.now()) => new Date(t + 2 * 3600e3).toISOString().slice(0, 10);
const prevDay = (day: string) => kyivDay(new Date(day + 'T12:00:00Z').getTime() - 864e5 - 2 * 3600e3 + 3600e3);
export function weekKey(t = Date.now()) { const d = new Date(t + 2 * 3600e3); const wd = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - wd)).toISOString().slice(0, 10); }
const weekend = (t = Date.now()) => { const wd = new Date(t + 2 * 3600e3).getUTCDay(); return wd === 0 || wd === 6; };
const hash = (s: string) => { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;

// ---- tasks of the day: one for each game; s = seals ----
export const FT: any = {
  n: [{ k: 'n_game3', ev: 'n_game', n: 3, r: 80, s: 1 }, { k: 'n_win2', ev: 'n_win', n: 2, r: 100, s: 1 }, { k: 'n_human2', ev: 'n_human', n: 2, r: 100, s: 1 },
    { k: 'n_mars', ev: 'n_mars', n: 1, r: 120, s: 2 }, { k: 'n_whuman', ev: 'n_whuman', n: 1, r: 120, s: 2 }, { k: 'n_pz', ev: 'n_game', n: 2, r: 80, s: 1 }, { k: 'n_bot3', ev: 'n_strong', n: 1, r: 120, s: 2 }],
  k: [{ k: 'k_game2', ev: 'k_game', n: 2, r: 80, s: 1 }, { k: 'k_win', ev: 'k_win', n: 1, r: 100, s: 1 }, { k: 'k_t30', ev: 'k_t30', n: 1, r: 100, s: 1 },
    { k: 'k_trump3', ev: 'k_trump', n: 3, r: 120, s: 2 }, { k: 'k_stop', ev: 'k_stop', n: 1, r: 150, s: 2 }, { k: 'k_clean', ev: 'k_clean', n: 1, r: 100, s: 1 }],
  d: [{ k: 'd_game2', ev: 'd_game', n: 2, r: 80, s: 1 }, { k: 'd_win', ev: 'd_win', n: 1, r: 100, s: 1 }, { k: 'd_win2', ev: 'd_win', n: 2, r: 150, s: 2 },
    { k: 'd_tr', ev: 'd_tr', n: 1, r: 100, s: 1 }, { k: 'd_win3', ev: 'd_win3', n: 1, r: 150, s: 2 }, { k: 'd_fr', ev: 'd_fr', n: 1, r: 120, s: 1 }] };
const ftOf = (k: string) => [...FT.n, ...FT.k, ...FT.d].find((q: any) => q.k === k);
const dayIds = (day: string) => ['n', 'k', 'd'].map((g) => FT[g][hash('fd' + g + day) % FT[g].length].k);
function fdState(A: any) { const d = kyivDay(); if (A.fd && A.fd.d === d) { const fd = A.fd; if (Array.isArray(fd.ids)) fd.ids = fd.ids.map((k: string, i: number) => ftOf(k) ? k : dayIds(d)[i]); return fd; } return { d, ids: dayIds(d), p: {}, got: [], sw: 0, ch: 0 }; }   // 1.4.0: an old task id left from today becomes the day's Durak task

// ---- the week of seals: 16 seals, a prize every 2 ----
export const STEPS: any[] = [[2, 'c150'], [4, 'chest'], [6, 'c250'], [8, 'phrase'], [10, 'chest2'], [12, 'c500'], [14, 'frame'], [16, 'skin']];
export const CONTRACTS: any = { easy: { r: 400, s: 2 }, honest: { r: 900, s: 4 }, risky: { r: 1800, s: 6, item: 1 } };
const GAME_SEALS_MAX = 3;   // +1 seal for every 3 games, at most 3 a day
function fairState(A: any) { const w = weekKey(); return A.fair && A.fair.w === w ? A.fair : { w, s: 0, got: [], c: '', cp: { g: 0, nw: 0, kw: 0, dw: 0 }, cr: 0, cdone: 0, cgot: 0, fr: 0, frgot: 0, gs: { d: '', n: 0, s: 0 }, chain: A.fair?.chain || { d: '', n: 0 }, wc: 0, wcgot: 0 }; }

// ---- the carol calendar: 24 December – 7 January, a task a day, 15 windows ----
export const KOL_FROM = '2026-12-24';
export const KOL: any[] = [
  { ev: 'k_game', n: 1, r: { coins: 150 } }, { ev: 'n_game', n: 2, r: { coins: 150 } }, { ev: 'd_game', n: 1, r: { coins: 150 } }, { ev: 'n_win', n: 1, r: { coins: 200 } },
  { ev: 'k_win', n: 1, r: { coins: 200 } }, { ev: 'any', n: 3, r: { chest: 1 } }, { ev: 'kb_game', n: 1, r: { coins: 250 } }, { ev: 'any', n: 2, r: { coins: 1000, chest: 2 }, big: 1 },
  { ev: 'n_human', n: 1, r: { coins: 300 } }, { ev: 'd_win', n: 1, r: { coins: 250 } }, { ev: 'k_t30', n: 1, r: { coins: 250 } }, { ev: 'n_game', n: 3, r: { chest: 1 } },
  { ev: 'kb_win', n: 1, r: { coins: 300 } }, { ev: 'any', n: 3, r: { coins: 400 } }, { ev: 'any', n: 1, r: { coins: 1500, chest: 2 }, big: 1 }];
export const KOL_ALL = 'av:koza';
const kolIdx = (day = kyivDay()) => Math.round((new Date(day + 'T12:00:00Z').getTime() - new Date(KOL_FROM + 'T12:00:00Z').getTime()) / 864e5);
const kolOn = (day = kyivDay()) => { const i = kolIdx(day); return i >= 0 && i < KOL.length; };
function kolState(A: any) { const d = kyivDay(); const K = A.kol && typeof A.kol === 'object' ? { o: [], cu: 0, ...A.kol } : { o: [], cu: 0 }; if (!K.p || K.p.d !== d) K.p = { d }; return K; }

// ---- the Koza boss in Kozel (24.12–07.01): three wins give the deck back «Козяча сорочка» ----
export const KOZA_ITEM = 'kzd:kozab';

// ---- shards: duplicates turn into shards, shards make any shop or pack item ----
export const SH_DUP: any = { c: 10, r: 20, e: 50, l: 120 }, SH_CRAFT: any = { c: 60, r: 120, e: 300, l: 700 };

// ---- the four packs of 1.3: the whole pack is 20% cheaper than its parts; pack-only things have a fixed value ----
export const FPACKS: any = {
  koza: ['board:koza', 'ck:koza', 'dice:koza', 'kzd:koza', 'kzt:koza', 'frm:vertep', 'fx:koza', 'ph:vo:shchedryi', 'av:kozam'],
  vysh: ['board:vysh', 'ck:vstitch', 'dice:vysh', 'kzd:vysh', 'kzt:vysh', 'ph:chPkVysh'],
  train: ['board:train', 'ck:train', 'dice:train', 'kzd:train', 'kzt:train', 'ph:chPkTea'],
  mozaika: ['board:mozaika', 'ck:mozaika', 'dice:mozaika', 'kzd:mozaika', 'kzt:mozaika', 'av:mzsun'] };
export const FP_R: any = { board: { koza: 'e', vysh: 'e', train: 'e', mozaika: 'e' }, ck: { koza: 'r', vstitch: 'e', train: 'r', mozaika: 'e' }, dice: { koza: 'r', vysh: 'r', train: 'r', mozaika: 'r' },
  kzd: { koza: 'r', vysh: 'r', train: 'r', mozaika: 'r' }, kzt: { koza: 'r', vysh: 'r', train: 'e', mozaika: 'e' }, frm: { vertep: 'c' } };
const EXTRA_VAL: any = { 'fx:koza': 500, 'ph:vo:shchedryi': 150, 'av:kozam': 400, 'ph:chPkVysh': 150, 'ph:chPkTea': 150, 'av:mzsun': 400 };
export const PK_FRAME = (b: string) => 'frm:pk' + b;

export function makeFair(D: any) {
  // D: { COIN_START, shopPrice(id), rarOf(id), SHOP_R, PH_IDS: string[] }
  const coins = (A: any) => A.coins ?? D.COIN_START;
  const add = (A: any, n: number) => { A.coins = coins(A) + n; };
  const own = (A: any, id: string) => (A.owned || []).includes(id);
  const give = (A: any, id: string) => { A.owned = Array.isArray(A.owned) ? A.owned : []; if (own(A, id)) { const sh = SH_DUP[D.rarOf(id)] || 10; A.sh = (A.sh | 0) + sh; return { dup: id, sh }; } A.owned = [...A.owned, id]; return { item: id }; };
  const valOf = (id: string) => EXTRA_VAL[id] || D.shopPrice(id) || 0;
  const packCost = (b: string, A: any) => { const L = FPACKS[b] || []; const miss = L.filter((id: string) => !own(A, id)); const tot = L.reduce((a: number, id: string) => a + valOf(id), 0), mv = miss.reduce((a: number, id: string) => a + valOf(id), 0);
    return { miss, price: Math.round(tot * 0.8 * (tot ? mv / tot : 0) / 10) * 10, full: Math.round(tot * 0.8 / 10) * 10, sum: tot }; };
  const poolOf = (rars: string[], cats = ['board', 'ck', 'dice', 'kzd', 'kzt']) => { const L: string[] = []; for (const c of cats) for (const k of Object.keys(D.SHOP_R[c] || {})) if (rars.includes(D.SHOP_R[c][k]) && D.shopPrice(c + ':' + k)) L.push(c + ':' + k); return L; };
  const chest = (A: any, big: boolean) => { const out: any = { coins: 0 };
    if (rnd() < (big ? 0.5 : 0.6)) { out.coins = big ? 400 + Math.floor(rnd() * 501) : 150 + Math.floor(rnd() * 251); add(A, out.coins); return out; }
    const P = poolOf(big ? ['r', 'e'] : ['c', 'r']); const fresh = P.filter((id) => !own(A, id)); const L = fresh.length ? fresh : P; const id = L[Math.floor(rnd() * L.length)]; return { ...out, ...give(A, id) }; };
  const seals = (F: any, n: number) => { const m = weekend() ? 2 : 1; F.s = (F.s | 0) + n * m; return n * m; };
  const weekPick = (L: string[], A: any, w: string, salt: string) => { const fresh = L.filter((id) => !own(A, id)); if (!fresh.length) return ''; return fresh[hash(salt + w) % fresh.length]; };
  const FRM_POOL = ['frm:silver', 'frm:pearl', 'frm:orn', 'frm:aurora', 'frm:podil', 'frm:garland', 'frm:carpfog'];
  const stepPrize = (A: any, F: any, i: number) => { const t = STEPS[i][1];
    if (t[0] === 'c' && t !== 'chest' && t !== 'chest2') { const n = +t.slice(1); add(A, n); return { coins: n }; }
    if (t === 'chest' || t === 'chest2') return chest(A, t === 'chest2');
    if (t === 'phrase') { const id = weekPick(D.PH_IDS, A, F.w, 'ph'); if (!id) { add(A, 200); return { coins: 200 }; } return give(A, id); }
    if (t === 'frame') { const id = weekPick(FRM_POOL, A, F.w, 'frm'); if (!id) { add(A, 600); return { coins: 600 }; } return give(A, id); }
    if (t === 'skin') { const id = weekPick(poolOf(['e'], ['board', 'ck', 'dice']), A, F.w, 'skin'); if (!id) { A.sh = (A.sh | 0) + 70; return { sh: 70 }; } return give(A, id); }
    return {}; };

  // one finished game of any of the three: ev holds the day's counters (n_game, k_win, ...), g = 'n'|'k'|'d', win = a win in that game
  function onGame(A: any, g: string, ev: Record<string, number>, win: boolean, o: any = {}) {
    const fd = fdState(A); for (const k in ev) if (ev[k]) fd.p[k] = (fd.p[k] || 0) + ev[k]; A.fd = fd;
    const F = fairState(A); F.cp = { g: 0, nw: 0, kw: 0, dw: 0, ...(F.cp || {}) }; F.cp.g++; if (win) F.cp[g + 'w'] = (F.cp[g + 'w'] | 0) + 1;
    if (g === 'n' && o.human) { F.cr = win ? (F.cr | 0) + 1 : 0; }
    if (F.c && !F.cdone) { const p = F.cp; if ((F.c === 'easy' && p.g >= 12) || (F.c === 'honest' && p.nw >= 3 && p.kw >= 3 && (p.dw | 0) >= 3) || (F.c === 'risky' && (F.cr | 0) >= 5)) F.cdone = 1; }
    const d = kyivDay(); if (!F.gs || F.gs.d !== d) F.gs = { d, n: 0, s: 0 }; F.gs.n++; if (F.gs.n % 3 === 0 && F.gs.s < GAME_SEALS_MAX) { F.gs.s++; seals(F, 1); }
    if (o.friend) F.fr = (F.fr | 0) + 1;
    A.fair = F;
    if (kolOn(d)) { const K = kolState(A); const p = K.p; p.any = (p.any | 0) + 1; for (const k in ev) if (ev[k]) p[k] = (p[k] | 0) + ev[k]; if (o.boss) { p.kb_game = (p.kb_game | 0) + 1; if (win) p.kb_win = (p.kb_win | 0) + 1; } if (win) K.cu = Math.min(30, (K.cu | 0) + 1); A.kol = K;
      if (o.boss && win) { const kz = { w: 0, ...(A.koza || {}) }; kz.w++; A.koza = kz; if (kz.w >= 3 && !kz.got) { kz.got = 1; give(A, KOZA_ITEM); } } }
  }
  // nardy: called from rate() for a finished game
  function nardy(A: any, won: boolean, mars: boolean, human: boolean, friend: boolean, strong = false) {
    onGame(A, 'n', { n_game: 1, n_win: won ? 1 : 0, n_human: human ? 1 : 0, n_mars: won && mars ? 1 : 0, n_whuman: won && human ? 1 : 0, n_strong: won && strong ? 1 : 0 }, won, { human, friend });
  }
  // 1.5.0: the daily nardy puzzle counts for the tasks of the day
  function pz(A: any) { const fd = fdState(A); fd.p.n_pz = (fd.p.n_pz || 0) + 1; A.fd = fd; }
  // Kozel and Durak: the server already checked the run (start → end, minimum time); the details come from the site
  function kozel(A: any, res: string, ev: any, boss: boolean, friend = false) { const win = res === 'win'; const e = ev || {};
    onGame(A, 'k', { k_game: 1, k_win: win ? 1 : 0, k_t30: Math.min(5, e.t30 | 0) ? 1 : 0, k_trump: Math.min(10, e.tr | 0), k_stop: Math.min(3, e.stop | 0) ? 1 : 0, k_clean: Math.min(5, e.clean | 0) ? 1 : 0 }, win, { boss, friend }); }
  // 1.4.0 Durak: win = not the one left with cards; n = players at the table
  function durak(A: any, win: boolean, n: number, mode: string, friend = false) {
    onGame(A, 'd', { d_game: 1, d_win: win ? 1 : 0, d_tr: mode === 'transfer' || mode === 'mold' ? 1 : 0, d_win3: win && n >= 3 ? 1 : 0, d_fr: friend ? 1 : 0 }, win, { friend }); }

  function view(A: any) { const fd = fdState(A), F = fairState(A), d = kyivDay(), K = kolState(A);
    const day = fd.ids.map((k: string) => { const Q = ftOf(k); return { k, n: Q.n, r: Q.r, s: Q.s, p: Math.min(Q.n, fd.p[Q.ev] || 0), got: fd.got.includes(k) }; });
    const all3 = day.every((q: any) => q.got);
    const ch = F.chain || { d: '', n: 0 }; const chainN = ch.d === d || ch.d === prevDay(d) ? ch.n | 0 : 0;
    const cp = { g: 0, nw: 0, kw: 0, dw: 0, ...(F.cp || {}) };
    const ki = kolIdx(d);
    return { day: d, w: F.w, weekend: weekend() ? 1 : 0, coins: coins(A), sh: A.sh | 0, owned: Array.isArray(A.owned) ? A.owned : [],
      tasks: day, sw: fd.sw === d ? 1 : 0, dayChest: all3 ? (fd.ch ? 2 : 1) : 0, chain: chainN, weekChest: F.wc ? (F.wcgot ? 2 : 1) : 0,
      seals: F.s | 0, steps: STEPS.map((s: any, i: number) => ({ at: s[0], t: s[1], got: (F.got || []).includes(i) })), gameSeals: F.gs && F.gs.d === d ? F.gs.s | 0 : 0, gameN: F.gs && F.gs.d === d ? F.gs.n | 0 : 0,
      contract: { c: F.c || '', cp, cr: F.cr | 0, done: F.cdone | 0, got: F.cgot | 0, list: CONTRACTS },
      friend: { n: Math.min(5, F.fr | 0), got: F.frgot | 0 },
      dice: A.dd && A.dd.d === d ? { v: A.dd.v | 0, got: A.dd.got || null } : null,
      kol: { on: kolOn(d) ? 1 : 0, from: KOL_FROM, i: ki, open: K.o || [], cu: K.cu | 0, p: K.p || {}, list: KOL.map((x: any) => ({ ev: x.ev, n: x.n, r: x.r, big: x.big ? 1 : 0 })), all: KOL_ALL, gotAll: own(A, KOL_ALL) ? 1 : 0 },
      koza: { w: (A.koza?.w | 0), got: A.koza?.got ? 1 : 0, item: KOZA_ITEM, on: kolOn(d) ? 1 : 0 },
      show: Array.isArray(A.show) ? A.show : [], pk: A.pk || [],
      packs: Object.keys(FPACKS).map((b) => { const c = packCost(b, A); return { b, items: FPACKS[b], price: c.price, full: c.full, sum: c.sum, miss: c.miss.length, frame: PK_FRAME(b), claimed: (A.pk || []).includes(b) }; }) };
  }

  // the 'fair' action: returns { status, body }; index.ts saves A when save is true
  function act(A: any, op: string, args: any) {
    const d = kyivDay(); const bad = (error: string) => ({ save: false, body: { error, ...view(A) } }); const ok = (x: any = {}) => ({ save: true, body: { ok: true, ...x, ...view(A) } });
    if (op === 'view' || !op) return { save: false, body: { ok: true, ...view(A) } };
    if (op === 'task') { const k = String(args?.k || ''); const fd = fdState(A); const Q = ftOf(k); if (!Q || !fd.ids.includes(k) || fd.got.includes(k) || (fd.p[Q.ev] || 0) < Q.n) return bad('not_ready');
      fd.got.push(k); A.fd = fd; add(A, Q.r); const F = fairState(A); const s = seals(F, Q.s); A.fair = F; return ok({ got: Q.r, sg: s }); }
    if (op === 'swap') { const k = String(args?.k || ''); const fd = fdState(A); const i = fd.ids.indexOf(k); if (i < 0 || fd.sw === d || fd.got.includes(k)) return bad('not_ready');
      const g = ['n', 'k', 'd'][i]; const pool = FT[g].filter((q: any) => q.k !== k); fd.ids[i] = pool[Math.floor(rnd() * pool.length)].k; fd.sw = d; A.fd = fd; return ok(); }
    if (op === 'daychest') { const fd = fdState(A); if (fd.ch || !fd.ids.every((k: string) => fd.got.includes(k))) return bad('not_ready'); fd.ch = 1; A.fd = fd; const got = chest(A, false);
      const F = fairState(A); const ch = F.chain || { d: '', n: 0 }; F.chain = { d, n: ch.d === prevDay(d) ? (ch.n | 0) + 1 : ch.d === d ? ch.n : 1 }; if (F.chain.n >= 3 && !F.wc) F.wc = 1; A.fair = F; return ok({ prize: got }); }
    if (op === 'weekchest') { const F = fairState(A); if (!F.wc || F.wcgot) return bad('not_ready'); F.wcgot = 1; A.fair = F; return ok({ prize: chest(A, true) }); }
    if (op === 'step') { const i = Number(args?.i) | 0; const F = fairState(A); F.got = Array.isArray(F.got) ? F.got : []; if (!STEPS[i] || F.got.includes(i) || (F.s | 0) < STEPS[i][0]) return bad('not_ready');
      F.got.push(i); A.fair = F; return ok({ prize: stepPrize(A, F, i) }); }
    if (op === 'contract') { const k = String(args?.k || ''); const F = fairState(A); if (!CONTRACTS[k] || F.c) return bad('not_ready'); F.c = k; F.cp = { g: 0, nw: 0, kw: 0, dw: 0 }; F.cr = 0; A.fair = F; return ok(); }
    if (op === 'cclaim') { const F = fairState(A); if (!F.c || !F.cdone || F.cgot) return bad('not_ready'); const C = CONTRACTS[F.c]; F.cgot = 1; add(A, C.r); const s = seals(F, C.s); A.fair = F; let it: any = null;
      if (C.item) { const P = poolOf(['r'], ['board', 'ck', 'dice']); const fresh = P.filter((id) => !own(A, id)); const L = fresh.length ? fresh : P; it = give(A, L[Math.floor(rnd() * L.length)]); }
      return ok({ got: C.r, sg: s, prize: it }); }
    if (op === 'friend') { const F = fairState(A); if ((F.fr | 0) < 5 || F.frgot) return bad('not_ready'); F.frgot = 1; add(A, 300); const s = seals(F, 2); A.fair = F; return ok({ got: 300, sg: s }); }
    if (op === 'dice') { if (A.dd && A.dd.d === d) return bad('done'); const v = 1 + Math.floor(rnd() * 6); A.dd = { d, v }; let got: any = {};
      if (v <= 2) { const n = v * 50; add(A, n); got = { coins: n }; }
      else if (v <= 4) { const F = fairState(A); got = { sg: seals(F, 1) }; A.fair = F; }
      else if (v === 5) got = { deal: 1 };
      else got = chest(A, false);
      A.dd.got = got; return ok({ v, prize: got }); }
    if (op === 'kol') { const i = Number(args?.i) | 0; const K = kolState(A); const ti = kolIdx(d); const T = KOL[i]; if (!T || i > ti || (K.o || []).includes(i)) return bad('not_ready');
      if (i === ti) { if ((K.p[T.ev] | 0) < T.n) return bad('not_ready'); }
      else { if (!kolOn(d) && ti >= KOL.length + 3) return bad('over'); if ((K.cu | 0) < 2) return bad('not_ready'); K.cu -= 2; }
      K.o = [...(K.o || []), i]; A.kol = K; const out: any = {}; if (T.r.coins) { add(A, T.r.coins); out.coins = T.r.coins; } if (T.r.chest) out.chest = chest(A, T.r.chest === 2);
      if (K.o.length >= KOL.length) out.all = give(A, KOL_ALL); return ok({ prize: out }); }
    if (op === 'craft') { const id = String(args?.id || ''); const inPack = Object.values(FPACKS).some((L: any) => L.includes(id)); if (!(D.shopPrice(id) || inPack) || own(A, id) || D.rarOf(id) === 'm') return bad('not_for_craft');
      const cost = SH_CRAFT[D.rarOf(id)] || SH_CRAFT.c; if ((A.sh | 0) < cost) return bad('no_shards'); A.sh = (A.sh | 0) - cost; give(A, id); return ok({ id, cost }); }
    if (op === 'show') { const ids = (Array.isArray(args?.ids) ? args.ids : []).map(String).filter((id: string) => own(A, id)).slice(0, 3); A.show = ids; return ok(); }
    if (op === 'fpack') { const b = String(args?.id || ''); if (!FPACKS[b]) return bad('not_for_sale'); const c = packCost(b, A); if (!c.miss.length) return ok({ got: [] });
      if (coins(A) < c.price) return bad('no_coins'); A.coins = coins(A) - c.price; A.owned = [...(A.owned || []), ...c.miss]; return ok({ got: c.miss, price: c.price }); }
    if (op === 'pkclaim') { const b = String(args?.id || ''); if (!FPACKS[b] || (A.pk || []).includes(b) || !FPACKS[b].every((id: string) => own(A, id))) return bad('not_ready');
      A.pk = [...(A.pk || []), b]; give(A, PK_FRAME(b)); add(A, 300); return ok({ got: 300, frame: PK_FRAME(b) }); }
    return bad('op');
  }
  // the dice of the day showed 5: one more −25% on the deal of the day, for this player, today
  const diceDeal = (A: any) => !!(A.dd && A.dd.d === kyivDay() && A.dd.v === 5);
  return { act, view, nardy, pz, kozel, durak, give, diceDeal, packCost };
}

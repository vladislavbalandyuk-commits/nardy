// 1.33.0: companies of friends (up to 20 people, a shared chat, a weekly chest) and private messages.
// Tables: crews, crew_m, msgs, msg_read (supabase/run/v12_crews.sql); only this function touches them.
// Rooms: «c:<company id>» and «d:<uid>_<uid>» (the two ids in order). Message kinds: t text, g a call to a table, i an invitation to a company, s a note, r a game result.
export const CREW_MAX = 20, CREW_MY = 5, CHEST = 500, CHEST_MIN = 2, FREE_DM = 3;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
// Monday 00:00 in Kyiv starts a week
export const crewWeek = (t = Date.now()) => Math.floor((t + 2 * 3600e3 - 4 * 864e5) / (7 * 864e5));
const weekEnd = (w: number) => (w + 1) * 7 * 864e5 + 4 * 864e5 - 2 * 3600e3;
export const goalOf = (n: number) => Math.max(20, Math.min(100, n * 10));
export const dmRoom = (a: string, b: string) => 'd:' + (a < b ? a + '_' + b : b + '_' + a);
const peerOf = (room: string, me: string) => room.slice(2).split('_').find((x) => x !== me) || '';

// ---- text: no control characters, no links, rude words are hidden
const BAD = /х[уy][йїиеєяюj]|п[іиi1]зд|(^|[^а-яіїєa-z])[єеёe]б(ан|ал|ну|ло|ля|уч|ись)|[оа][єе]б($|[^а-яіїє])|йоб|(^|[^а-яіїє])бля($|[^а-яіїєш]|д|ть|ха)|(^|[^а-яіїє])сук[аиуо]+($|[^а-яіїє])|сучк|муд[аи]к|мандавош|манд[ауоиі]($|[^а-яіїє])|мудил|залуп|гандон|курв|(^|[^а-яіїє])жоп[аиуое]|(^|[^а-яіїє])срак|дроч|п[іи]д[оа]р|п[іи]др($|[^а-яіїє])|шлюх|fuck|shit|bitch|cunt|whore|nigg|faggot|asshole|pussy|blyat|бляд|pizd|p1zd|(^|[^a-z])huy|(^|[^a-z])ebat/i;
const LAT: any = { a: 'а', e: 'е', o: 'о', p: 'р', c: 'с', x: 'х', y: 'у', k: 'к', i: 'і', '3': 'з', '0': 'о', '@': 'а', '1': 'і' };
export const rude = (w: string) => { const a = w.toLowerCase(); if (BAD.test(a)) return true; const n = a.replace(/[_.\-*|!$]+/g, ''); if (BAD.test(n)) return true; return /[а-яіїє]/.test(n) && BAD.test(n.replace(/[a-z0-9@]/g, (c) => LAT[c] || c)); };
export function cleanText(v: unknown, max = 300) {
  let s = String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, ' ').replace(/\s+/g, ' ').trim();
  s = [...s].slice(0, max).join('');
  s = s.replace(/(https?:\/\/|www\.|t\.me\/|tg:\/\/)\S*/gi, '…').replace(/\b[a-z0-9-]{2,}\.(com|net|org|ru|ua|io|me|gg|xyz|top|site|online|shop|bet|casino|link|click|info|app|cc)\b\S*/gi, '…');
  return s.split(' ').map((w) => rude(w) ? '•••' : w).join(' ').trim(); }

export function makeCrew(H: { json: any; start: number; pushTo: any; tgTell: any; lgFile: any; lgSave: any }) {
  const { json } = H;
  // «something new» for these players: an empty signal, the texts are always read through this function
  async function ping(ids: string[]) { ids = [...new Set(ids)].filter(Boolean); if (!ids.length) return;
    try { const url = Deno.env.get('SUPABASE_URL')!, svc = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SECRET_KEY')!;
      await fetch(url + '/realtime/v1/api/broadcast', { method: 'POST', headers: { apikey: svc, Authorization: 'Bearer ' + svc, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: ids.map((i) => ({ topic: 'u-' + i, event: 'm', payload: {} })) }), signal: AbortSignal.timeout(2500) }); } catch (_) { /* the clients also ask from time to time */ } }
  const put = async (db: any, room: string, u: string | null, n: string, k: string, x: string, d: any = null) => {
    const { data, error } = await db.from('msgs').insert({ room, u, n: String(n || '').slice(0, 24), k, x, d }).select('id,t').single(); if (error) throw error;
    if (data.id % 40 === 0) { const { data: old } = await db.from('msgs').select('id').eq('room', room).order('id', { ascending: false }).range(400, 400); if (old && old[0]) await db.from('msgs').delete().eq('room', room).lte('id', old[0].id); }
    return { id: data.id, u, n, t: new Date(data.t).getTime(), k, x, d }; };
  const members = async (db: any, c: string) => ((await db.from('crew_m').select('u').eq('crew', c)).data || []).map((r: any) => r.u as string);
  // one notice (push; Telegram for private messages and calls) until the player opens the room
  async function notify(db: any, room: string, ids: string[], on: string[], uk: string[], en: string[], tgToo: boolean, start: string) {
    const L = ids.filter((i) => !on.includes(i)); if (!L.length) return;
    try { const { data: R } = await db.from('msg_read').select('u,mu,nt').eq('room', room).in('u', L); const go = (R || []).filter((r: any) => !r.mu && (!r.nt || (tgToo && Date.now() - new Date(r.nt).getTime() > 6 * 3600e3))).map((r: any) => r.u); if (!go.length) return;
      await db.from('msg_read').update({ nt: new Date().toISOString() }).eq('room', room).in('u', go);
      const { data: P } = await db.from('profiles').select('id,ach').in('id', go);
      for (const p of (P || [])) { const T = p.ach?.lang === 'en' ? en : uk; await H.pushTo(db, [p], { title: T[0], body: T[1], tag: 'm-' + room.slice(0, 24), url: '/#' + start });
        if (tgToo && p.ach?.tg && !p.ach?.noRem) await H.tgTell(p.ach.tg, '<b>' + T[0].replace(/[<>&]/g, '') + '</b>\n' + T[1].replace(/[<>&]/g, ''), p.ach?.lang === 'en' ? 'Open' : 'Відкрити', start); } } catch (_) { /* a notice never blocks a message */ } }
  const pub = (r: any) => ({ id: r.id, n: r.name || '', av: r.av || '', r: r.rating || 1000 });

  // 1.36.0: a personal number of a player, 6 digits, given once and for ever
  async function codeOf(db: any, u: string): Promise<number> { const get = async () => ((await db.from('pcodes').select('code').eq('u', u).maybeSingle()).data?.code | 0); let c = await get();
    for (let i = 0; !c && i < 6; i++) { const n = 100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000; await db.from('pcodes').insert({ u, code: n }); c = await get(); } return c; }
  // looks and calls by number are limited, so nobody can go through all the numbers or pester a player
  async function limit(db: any, u: string, k: 'l' | 'c', to = '') { await codeOf(db, u); const { data } = await db.from('pcodes').select('lk').eq('u', u).maybeSingle(); const J: any = data?.lk || {}, now = Date.now(), H1 = k === 'l' ? 6e5 : 36e5, max = k === 'l' ? 25 : 20;
    const L: any[] = (J[k] || []).filter((x: any) => now - x[0] < H1); if (L.length >= max) return 'many'; if (to && L.some((x) => x[1] === to && now - x[0] < 45e3)) return 'often'; J[k] = [...L, [now, to]]; await db.from('pcodes').update({ lk: J }).eq('u', u); return ''; }

  async function handle(db: any, user: any, args: any) {
    const me = user.id as string, op = String(args?.op || 'state'); if (user.is_anonymous) return json({ error: 'not_registered' }, 403);
    const { data: p } = await db.from('profiles').select('id,name,av,rating,ach').eq('id', me).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
    const A = p.ach || {}, F: string[] = Array.isArray(A.friends) ? A.friends : [], BL: string[] = Array.isArray(A.blk) ? A.blk : []; const wk = crewWeek(), name = String(p.name || 'Гравець').slice(0, 24);
    const on: string[] = (Array.isArray(args?.on) ? args.on : []).filter((x: any) => UUID.test(String(x))).slice(0, 40);
    const room = String(args?.r || ''); const isC = /^c:[a-z0-9]{6,12}$/.test(room), isD = room.startsWith('d:') && room.slice(2).split('_').length === 2 && room.slice(2).split('_').every((x) => UUID.test(x)) && room.includes(me) && room === dmRoom(me, peerOf(room, me));

    if (op === 'state') {
      const { data: S, error } = await db.rpc('msg_state', { me }); if (error) throw error; const R: any[] = S || [];
      const cs = R.filter((x) => x.r[0] === 'c').map((x) => x.r.slice(2)), ds = R.filter((x) => x.r[0] === 'd').map((x) => peerOf(x.r, me)).filter((x) => !BL.includes(x));
      const [{ data: C }, { data: M }, { data: P }] = await Promise.all([cs.length ? db.from('crews').select('id,name,em,owner').in('id', cs) : { data: [] }, cs.length ? db.from('crew_m').select('crew,u').in('crew', cs) : { data: [] }, ds.length ? db.from('profiles').select('id,name,av,rating').in('id', ds) : { data: [] }]);
      const out: any[] = [];
      for (const x of R) { if (x.r[0] === 'c') { const c = (C || []).find((y: any) => y.id === x.r.slice(2)); if (c) out.push({ ...x, c: { id: c.id, n: c.name, em: c.em, own: c.owner === me ? 1 : 0, m: (M || []).filter((y: any) => y.crew === c.id).map((y: any) => y.u) } }); }
        else { const o = (P || []).find((y: any) => y.id === peerOf(x.r, me)); if (o && x.lm) out.push({ ...x, p: pub(o) }); } }
      return json({ ok: true, rooms: out, max: CREW_MAX, my: CREW_MY, code: await codeOf(db, me).catch(() => 0) }); }

    if (op === 'code') return json({ ok: true, code: await codeOf(db, me) });
    // who: the player behind a number; call: calls them to a table (the caller does not have to be a friend, but has to know the number)
    if (op === 'who' || op === 'call') { const n = Number(String(args?.code || '').replace(/\D/g, '')); if (!(n >= 100000 && n <= 999999)) return json({ ok: false, why: 'nocode' });
      const g = String(args?.g || ''), id = String(args?.id || ''); if (op === 'call' && (!['nd', 'kz', 'dr'].includes(g) || !/^[a-z0-9]{4,24}$/.test(id))) return json({ error: 'bad_game' }, 400);
      const w = await limit(db, me, op === 'who' ? 'l' : 'c', op === 'call' ? n + id : ''); if (w) return json({ ok: false, why: w });
      const { data: c1 } = await db.from('pcodes').select('u').eq('code', n).maybeSingle(); const { data: o } = c1 ? await db.from('profiles').select('id,name,av,rating,ach').eq('id', c1.u).maybeSingle() : { data: null }; if (!o) return json({ ok: false, why: 'nocode' });
      if (o.id === me) return json({ ok: false, why: 'self' }); const P = { ...pub(o), fr: F.includes(o.id) ? 1 : 0 }; if (op === 'who') return json({ ok: true, p: P });
      if (BL.includes(o.id)) return json({ ok: false, why: 'blocked' }); if ((o.ach?.blk || []).includes(me)) return json({ ok: false, why: 'closed' });
      const en = o.ach?.lang === 'en', G: any = { nd: ['нарди', 'nardy', 'g-'], kz: ['Козла', 'Kozel', 'kz-'], dr: ['Дурня', 'Durak', 'dr-'] }; let sent = 0;
      if (!on.includes(o.id)) { const T = en ? [name + ' calls you to a table', 'Game: ' + G[g][1]] : [name + ' кличе тебе за стіл', 'Гра: ' + G[g][0]], st = G[g][2] + id;
        try { sent += Number(await H.pushTo(db, [o], { title: T[0], body: T[1], tag: 'call-' + id, url: '/#' + st })) || 0; if (o.ach?.tg) sent += Number(await H.tgTell(o.ach.tg, '<b>' + T[0].replace(/[<>&]/g, '') + '</b>\n' + T[1], en ? 'Play' : 'Грати', st)) || 0; } catch (_) { /* the table link still works */ } }
      return json({ ok: true, p: P, sent }); }

    if (op === 'create') { const n = cleanText(args?.name, 22); if (n.length < 2 || n.includes('•••') || n.includes('…')) return json({ ok: false, why: 'name' });
      const { count } = await db.from('crew_m').select('u', { count: 'exact', head: true }).eq('u', me); if ((count || 0) >= CREW_MY) return json({ ok: false, why: 'many' });
      const id = Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''), em = Math.max(0, Math.min(11, Number(args?.em) | 0)); const { error } = await db.from('crews').insert({ id, name: n, em, owner: me }); if (error) throw error;
      await db.from('crew_m').insert({ crew: id, u: me }); await db.from('msg_read').insert({ u: me, room: 'c:' + id }); await put(db, 'c:' + id, me, name, 's', 'new'); return json({ ok: true, id }); }

    if (op === 'peek' || op === 'join') { const id = String(args?.id || ''); if (!/^[a-z0-9]{6,12}$/.test(id)) return json({ ok: false, why: 'none' }); const { data: c } = await db.from('crews').select('id,name,em,owner').eq('id', id).maybeSingle(); if (!c) return json({ ok: false, why: 'none' });
      const M = await members(db, id), inn = M.includes(me); if (op === 'peek' || inn) return json({ ok: true, id, n: c.name, em: c.em, m: M.length, in: inn ? 1 : 0 });
      if (M.length >= CREW_MAX) return json({ ok: false, why: 'full' }); const { count } = await db.from('crew_m').select('u', { count: 'exact', head: true }).eq('u', me); if ((count || 0) >= CREW_MY) return json({ ok: false, why: 'many' });
      const { data: ow } = await db.from('profiles').select('ach').eq('id', c.owner).maybeSingle(); if ((ow?.ach?.blk || []).includes(me)) return json({ ok: false, why: 'none' });
      await enter(db, c.id, me, name); await ping(M); return json({ ok: true, id, joined: 1 }); }

    // a private room by the player's id: opens (or only looks) before the first message
    if (op === 'dm') { const o = String(args?.id || ''); if (!UUID.test(o) || o === me) return json({ ok: false, why: 'none' }); return await roomView(db, dmRoom(me, o)); }
    if (!isC && !isD) return json({ error: 'bad_room' }, 400);
    const cid = isC ? room.slice(2) : '', peer = isD ? peerOf(room, me) : '';
    let c: any = null, M: string[] = []; if (isC) { const { data } = await db.from('crews').select('*').eq('id', cid).maybeSingle(); c = data; M = c ? await members(db, cid) : []; if (!c || !M.includes(me)) { await db.from('msg_read').delete().eq('u', me).eq('room', room); return json({ ok: false, why: 'gone' }); } }

    if (op === 'room') return await roomView(db, room);
    if (op === 'mute') { await db.from('msg_read').upsert({ u: me, room, mu: !!args?.on }, { onConflict: 'u,room' }); return json({ ok: true, mu: !!args?.on }); }
    if (op === 'hide' && isD) { await db.from('msg_read').delete().eq('u', me).eq('room', room); return json({ ok: true }); }
    if (op === 'del') { const { data: m } = await db.from('msgs').select('id,u').eq('id', Number(args?.id) | 0).eq('room', room).maybeSingle(); if (!m || (m.u !== me && !(c && c.owner === me))) return json({ ok: false }); await db.from('msgs').update({ k: 'x', x: '', d: null }).eq('id', m.id); await ping(isC ? M : [peer]); return json({ ok: true }); }
    if (op === 'report') { const { data: m } = await db.from('msgs').select('id,u,n,x,k').eq('id', Number(args?.id) | 0).eq('room', room).maybeSingle(); if (!m || !m.u || m.u === me) return json({ ok: false });
      const R: any = (await H.lgFile(db, 'reports.json')) || { list: [] }; if ((R.list || []).filter((r: any) => r.from === me && Date.now() - r.at < 864e5).length >= 10) return json({ ok: false, why: 'limit' });
      R.list = [...(R.list || []), { at: Date.now(), from: me, fromN: name, to: m.u, toN: m.n, why: 'abuse', note: 'Чат: ' + String(m.x).slice(0, 280), gid: '' }].slice(-400); await H.lgSave(db, 'reports.json', R); return json({ ok: true }); }

    if (isC && op === 'leave') { await db.from('crew_m').delete().eq('crew', cid).eq('u', me); await db.from('msg_read').delete().eq('u', me).eq('room', room); const L = M.filter((x) => x !== me);
      if (!L.length) { await db.from('msgs').delete().eq('room', room); await db.from('crews').delete().eq('id', cid); return json({ ok: true }); }
      if (c.owner === me) await db.from('crews').update({ owner: L[0] }).eq('id', cid); await put(db, room, me, name, 's', 'out'); await ping(L); return json({ ok: true }); }
    if (isC && op === 'kick') { const o = String(args?.id || ''); if (c.owner !== me || o === me || !M.includes(o)) return json({ ok: false }); const { data: q } = await db.from('profiles').select('name').eq('id', o).maybeSingle();
      await db.from('crew_m').delete().eq('crew', cid).eq('u', o); await db.from('msg_read').delete().eq('u', o).eq('room', room); await put(db, room, o, q?.name || '', 's', 'kick'); await ping(M); return await roomView(db, room); }
    if (isC && op === 'edit') { if (c.owner !== me) return json({ ok: false }); const n = cleanText(args?.name, 22); if (n.length < 2 || n.includes('•••') || n.includes('…')) return json({ ok: false, why: 'name' }); await db.from('crews').update({ name: n, em: Math.max(0, Math.min(11, Number(args?.em) | 0)) }).eq('id', cid); await ping(M); return await roomView(db, room); }
    if (isC && op === 'add') { const o = String(args?.id || ''); if (!UUID.test(o) || M.includes(o)) return json({ ok: false, why: 'in' }); if (M.length >= CREW_MAX) return json({ ok: false, why: 'full' });
      const { data: q } = await db.from('profiles').select('id,name,ach').eq('id', o).maybeSingle(); if (!q || !F.includes(o) || (q.ach?.blk || []).includes(me)) return json({ ok: false, why: 'none' });
      const { count } = await db.from('crew_m').select('u', { count: 'exact', head: true }).eq('u', o);
      if ((q.ach?.friends || []).includes(me) && (count || 0) < CREW_MY) { await enter(db, cid, o, q.name || ''); await ping([...M, o]); await notify(db, room, [o], on, [name, 'Додає тебе в компанію «' + c.name + '»'], [name, 'Added you to «' + c.name + '»'], false, 'm-' + cid); return await roomView(db, room, { added: 1 }); }
      const w = await mayWrite(db, o, q); if (w) return json({ ok: false, why: w }); const r = dmRoom(me, o); await openDm(db, r, me, o); await put(db, r, me, name, 'i', '', { c: cid, n: c.name, em: c.em }); await ping([o]);
      await notify(db, r, [o], on, [name, 'Кличе тебе в компанію «' + c.name + '»'], [name, 'Invites you to «' + c.name + '»'], true, 'friends'); return json({ ok: true, sent: 1 }); }
    if (isC && op === 'chest') { const { data: W } = await db.from('crew_m').select('u,wk,wp').eq('crew', cid); const sum = (W || []).filter((x: any) => x.wk === wk).reduce((s: number, x: any) => s + x.wp, 0), mine = (W || []).find((x: any) => x.u === me && x.wk === wk)?.wp | 0;
      const { data: q } = await db.from('profiles').select('ach').eq('id', me).maybeSingle(); const B = { ...(q?.ach || {}) }; if (sum < goalOf(M.length) || mine < CHEST_MIN || B.crewGot === wk) return json({ ok: false, why: 'not_yet' });
      B.crewGot = wk; B.coins = (B.coins ?? H.start) + CHEST; await db.from('profiles').update({ ach: B }).eq('id', me); return json({ ok: true, got: CHEST, coins: B.coins }); }

    if (op === 'say' || op === 'game') {
      const { data: L } = await db.from('msgs').select('id,t').eq('u', me).in('k', ['t', 'g', 'i']).order('id', { ascending: false }).limit(15); const T = (L || []).map((x: any) => new Date(x.t).getTime()); if (T[0] && Date.now() - T[0] < 700) return json({ ok: false, why: 'fast' }); if (T.length >= 15 && Date.now() - T[14] < 45e3) return json({ ok: false, why: 'fast' });
      let q: any = null; if (isD) { q = (await db.from('profiles').select('id,name,ach').eq('id', peer).maybeSingle()).data; const w = await mayWrite(db, peer, q); if (w) return json({ ok: false, why: w }); await openDm(db, room, me, peer); }
      let m: any; if (op === 'say') { const x = cleanText(args?.x); if (!x) return json({ ok: false, why: 'empty' }); m = await put(db, room, me, name, 't', x); }
      else { const g = String(args?.g || ''), id = String(args?.id || ''); if (!['nd', 'kz', 'dr'].includes(g) || !/^[a-z0-9]{4,24}$/.test(id)) return json({ error: 'bad_game' }, 400); m = await put(db, room, me, name, 'g', '', { g, id, n: Math.max(2, Math.min(6, Number(args?.n) | 0)) }); }
      await db.from('msg_read').update({ last: m.id }).eq('u', me).eq('room', room);
      const to = isC ? M.filter((x) => x !== me) : [peer]; const G: any = { nd: ['нарди', 'nardy'], kz: ['Козла', 'Kozel'], dr: ['Дурня', 'Durak'] };
      await Promise.all([ping(to), (async () => { const t = isC ? name + ' · ' + c.name : name; await notify(db, room, to, on, [t, op === 'say' ? m.x.slice(0, 120) : 'Кличе за стіл: ' + G[m.d.g][0]], [t, op === 'say' ? m.x.slice(0, 120) : 'Calls you to a table: ' + G[m.d.g][1]], isD, isC ? 'm-' + cid : 'friends'); })()]);
      return json({ ok: true, m }); }
    return json({ error: 'bad_op' }, 400);

    async function enter(db: any, id: string, u: string, n: string) { await db.from('crew_m').upsert({ crew: id, u }, { onConflict: 'crew,u' }); const m = await put(db, 'c:' + id, u, n, 's', 'in'); await db.from('msg_read').upsert({ u, room: 'c:' + id, last: Math.max(0, m.id - 1) }, { onConflict: 'u,room' }); }
    async function openDm(db: any, r: string, a: string, b: string) { await db.from('msg_read').upsert([{ u: a, room: r }, { u: b, room: r }], { onConflict: 'u,room', ignoreDuplicates: true }); }
    // who may be written to: friends (one side is enough, but then only a few messages until the answer) and people from the same company; never through a block
    async function mayWrite(db: any, o: string, q: any) { if (!q) return 'none'; if (BL.includes(o)) return 'blocked'; if ((q.ach?.blk || []).includes(me)) return 'closed'; if ((q.ach?.friends || []).includes(me)) return '';
      const { data: a } = await db.from('crew_m').select('crew').eq('u', me), { data: b } = await db.from('crew_m').select('crew').eq('u', o); if ((a || []).some((x: any) => (b || []).some((y: any) => y.crew === x.crew))) return '';
      const r = dmRoom(me, o); const { data: L } = await db.from('msgs').select('u').eq('room', r).in('k', ['t', 'g', 'i']).order('id', { ascending: false }).limit(200); if ((L || []).some((x: any) => x.u === o)) return ''; if (!F.includes(o)) return 'friend'; return (L || []).length >= FREE_DM ? 'wait' : ''; }
    async function roomView(db: any, r: string, extra: any = {}) { const C1 = r[0] === 'c'; const after = Number(args?.after) | 0, before = Number(args?.before) | 0;
      let q = db.from('msgs').select('id,u,n,t,k,x,d').eq('room', r).order('id', { ascending: false }).limit(before ? 40 : 60); if (after) q = q.gt('id', after); if (before) q = q.lt('id', before); const { data: L } = await q;
      const ms = (L || []).reverse().map((m: any) => ({ ...m, t: new Date(m.t).getTime() })); const top = ms.length ? ms[ms.length - 1].id : after;
      if (top && !before) await db.from('msg_read').update({ last: top, nt: null }).eq('u', me).eq('room', r).lt('last', top);
      const { data: rd } = await db.from('msg_read').select('mu').eq('u', me).eq('room', r).maybeSingle();
      if (C1) { const id = r.slice(2); const [{ data: c1 }, { data: W }] = await Promise.all([db.from('crews').select('*').eq('id', id).maybeSingle(), db.from('crew_m').select('u,wk,wp,at').eq('crew', id)]); const ids = (W || []).map((x: any) => x.u); const { data: P } = await db.from('profiles').select('id,name,av,rating').in('id', ids);
        const B = (W || []).map((x: any) => ({ ...pub((P || []).find((y: any) => y.id === x.u) || { id: x.u }), wp: x.wk === wk ? x.wp : 0, own: x.u === c1.owner ? 1 : 0 })).sort((a: any, b: any) => b.wp - a.wp || b.own - a.own || b.r - a.r);
        return json({ ok: true, r, ms, mu: !!rd?.mu, crew: { id, n: c1.name, em: c1.em, own: c1.owner === me ? 1 : 0, m: B, sum: B.reduce((s: number, x: any) => s + x.wp, 0), goal: goalOf(B.length), ends: weekEnd(wk), prize: CHEST, min: CHEST_MIN, got: A.crewGot === wk ? 1 : 0 }, max: CREW_MAX, ...extra }); }
      const o = peerOf(r, me); const { data: P } = await db.from('profiles').select('id,name,av,rating,played,won,ach').eq('id', o).maybeSingle(); if (!P) return json({ ok: false, why: 'none' });
      const h = (A.h2h || {})[o] || { w: 0, l: 0 }; return json({ ok: true, r, ms, mu: !!rd?.mu, peer: { ...pub(P), pl: P.played | 0, w: P.won | 0, h: [h.w | 0, h.l | 0], fr: F.includes(o) ? 1 : 0, bl: BL.includes(o) ? 1 : 0, may: await mayWrite(db, o, P) }, ...extra }); }
  }
  // called when a rated game is over
  const win = async (db: any, u: string) => { try { await db.rpc('crew_win', { me: u, w: crewWeek() }); } catch (_) { /* never block a game */ } };
  // a finished nardy game between two people who write to each other: a card with the score in their chat
  async function result(db: any, a: string, b: string, winner: string, mars: boolean) { try { const r = dmRoom(a, b); const { data: L } = await db.from('msg_read').select('u').eq('room', r).limit(1); if (!L || !L.length) return;
    const { data: P } = await db.from('profiles').select('id,ach').eq('id', a).maybeSingle(); const h = (P?.ach?.h2h || {})[b] || { w: 0, l: 0 }; await put(db, r, winner, '', 'r', '', { g: 'nd', m: mars ? 1 : 0, s: { [a]: h.w | 0, [b]: h.l | 0 } }); await ping([a, b]); } catch (_) { /* never block a game */ } }
  return { handle, win, result };
}

// 1.15.0 accounts: a recovery e-mail, sign-in by e-mail, «forgot password» by e-mail or Telegram, and the public player card.
// The e-mail is never written to the profiles table (other players can read it): it lives in the auth user's app_metadata and,
// as a hash → user id, in the private «srv» storage bucket. Letters go through Brevo; without its key e-mail is simply switched off.
//   Secrets (Supabase → Edge Functions → Secrets): BREVO_API_KEY, MAIL_FROM (the sender address confirmed in Brevo)
export const mailReady = () => !!(Deno.env.get('BREVO_API_KEY') && Deno.env.get('MAIL_FROM'));
const EMAIL = /^[^\s@<>"',;:]{1,64}@[^\s@<>"',;:]{1,190}\.[a-z\p{L}]{2,24}$/iu;
export const mailNorm = (v: unknown) => { const m = String(v || '').trim().toLowerCase(); return m.length <= 200 && EMAIL.test(m) && !m.endsWith('.invalid') ? m : ''; };
export const mailMask = (m: string) => { const [a, b] = m.split('@'); return (a.length < 3 ? a[0] + '•' : a.slice(0, 2) + '•••' + a.slice(-1)) + '@' + b; };
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kk-mail:' + s)));
export const mailHash = (m: string) => sha(m);
const code6 = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return String(a[0] % 1000000).padStart(6, '0'); };
const escH = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

// 1.20.0: a letter with a picture; tables and inline styles, because mail programs know nothing else
const IMG = 'https://kubyk-kozyr.com/img/mail/';
async function sendMail(to: string, subject: string, title: string, text: string, big: string, btn?: { t: string; u: string }, o: { en?: boolean; pic?: string; alt?: string; extra?: string } = {}) {
  const en = !!o.en, F = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
  const game = (n: string, k: string) => '<td width="33%" align="center" style="padding:0 4px"><a href="https://kubyk-kozyr.com/?src=mail&amp;ny=1" style="' + F + 'text-decoration:none;color:#F4EAD7;font-size:14px;font-weight:700"><img src="' + IMG + k + '.png" width="64" height="64" alt="" style="display:block;margin:0 auto 6px;border:0">' + n + '</a></td>';
  const html = '<!doctype html><html lang="' + (en ? 'en' : 'uk') + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' + escH(subject) + '</title></head><body style="margin:0;padding:0;background:#F4EAD7">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EAD7"><tr><td align="center" style="padding:24px 12px">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff">'
    + '<tr><td><img src="' + IMG + (o.pic || 'code') + '.jpg" width="520" alt="' + escH(o.alt || (en ? 'Kubyk i Kozyr' : 'Кубик і Козир')) + '" style="display:block;width:100%;height:auto;border:0;background:#E2412C;color:#ffffff;' + F + 'font-size:22px;font-weight:800"></td></tr>'
    + '<tr><td style="padding:28px 28px 8px;' + F + 'color:#121212"><h1 style="margin:0 0 10px;font-size:25px;line-height:1.2;font-weight:800">' + escH(title) + '</h1><p style="margin:0 0 20px;font-size:16px;line-height:1.5;color:#3A3530">' + escH(text) + '</p>'
    + (big ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="background:#121212;padding:20px 8px;color:#F4EAD7;font-family:Consolas,Menlo,monospace;font-size:38px;line-height:1;font-weight:700;letter-spacing:10px">' + escH(big) + '</td></tr></table><div style="height:20px"></div>' : '')
    + (btn ? '<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#E2412C"><a href="' + escH(btn.u) + '" style="display:inline-block;padding:16px 28px;' + F + 'font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">' + escH(btn.t) + '</a></td></tr></table><div style="height:20px"></div>' : '')
    + (o.extra ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EAD7"><tr><td width="84" style="padding:12px 0 12px 14px"><img src="' + IMG + 'gift.png" width="70" height="70" alt="" style="display:block;border:0"></td><td style="padding:12px 14px;' + F + 'font-size:15px;line-height:1.45;color:#121212">' + escH(o.extra) + '</td></tr></table><div style="height:20px"></div>' : '')
    + '</td></tr><tr><td style="background:#121212;padding:20px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' + game(en ? 'Nardy' : 'Нарди', 'nd') + game(en ? 'Kozel' : 'Козел', 'kz') + game(en ? 'Durak' : 'Дурень', 'dr') + '</tr></table></td></tr></table>'
    + '<p style="max-width:480px;margin:16px auto 0;' + F + 'font-size:13px;line-height:1.5;color:#5E564C">' + (en ? 'You got this letter because this address was entered in the game Kubyk i Kozyr. We never send ads and never ask for your password.' : 'Ти отримав цей лист, бо цю адресу ввели у грі «Кубик і Козир». Ми не шлемо реклами й ніколи не просимо пароль.') + '</p></td></tr></table></body></html>';
  try { const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': Deno.env.get('BREVO_API_KEY')!, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { name: 'Кубик і Козир', email: Deno.env.get('MAIL_FROM') }, to: [{ email: to }], subject, htmlContent: html, textContent: title + '\n\n' + text + (big ? '\n\n' + big : '') + (btn ? '\n\n' + btn.u : '') }) });
    if (!r.ok) console.log('mail', r.status, (await r.text()).slice(0, 200)); return r.ok; } catch (e) { console.log('mail', String(e).slice(0, 120)); return false; } }

export function makeAcc(D: any) { // D: { createClient, lgFile, lgSave, rndTok, tgApi, tgTok, userByNick, lvOf, lvXp }
  const SITE = 'https://kubyk-kozyr.com/';
  const byMail = async (db: any, m: string) => { const x = await D.lgFile(db, 'mail/' + await sha(m) + '.json'); if (!x?.uid) return null; const { data } = await db.auth.admin.getUserById(x.uid); const u = data?.user; return u && u.app_metadata?.mail === m ? u : null; };
  const meta = (db: any, id: string, patch: any) => db.auth.admin.updateUserById(id, { app_metadata: patch });

  // before sign-in
  async function open(db: any, body: any, ip = ''): Promise<any | null> {
    const a = body.args || {};
    if (body.action === 'acc_cfg') return { ok: true, mail: mailReady() ? 1 : 0 };
    if (body.action === 'mail_login') { const m = mailNorm(a.mail), pw = String(a.pw || ''); if (!m || pw.length < 6 || pw.length > 72) return { ok: false, why: 'bad' };
      const tp = 'mailtry/' + await sha(m) + '.json', T = (await D.lgFile(db, tp)) || { n: 0, at: 0 }; const fresh = Date.now() - T.at < 10 * 60e3; if (fresh && T.n >= 8) return { ok: false, why: 'wait' };
      const u = await byMail(db, m); let s: any = null;
      if (u?.email) { const c = D.createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ?? '', { auth: { persistSession: false } }); const r = await c.auth.signInWithPassword({ email: u.email, password: pw }); s = r.data?.session || null; }
      if (!s) { await D.lgSave(db, tp, { n: fresh ? T.n + 1 : 1, at: Date.now() }); return { ok: false, why: 'bad' }; }
      return { ok: true, at: s.access_token, rt: s.refresh_token }; }
    // 1.50.0: sign-in by e-mail alone: a 6-digit code; an address nobody has used yet gets a new account. The answer never tells whether the address is known
    if (body.action === 'mail_code') { if (!mailReady()) return { ok: false, why: 'nomail' }; const m = mailNorm(a.mail); if (!m) return { ok: false, why: 'mail' };
      const day = new Date().toISOString().slice(0, 10), f = 'mailin/' + await sha(m) + '.json', C = (await D.lgFile(db, f)) || {}, sent = C.d === day ? C.s | 0 : 0; if (Date.now() - (C.at || 0) < 60e3) return { ok: false, why: 'wait' }; if (sent >= 6) return { ok: false, why: 'many' };
      for (const [k, max] of [['ip_' + (await sha('ip' + day + ip)).slice(0, 32), 12], ['all', 200]] as [string, number][]) { const p = 'mailin/' + k + '.json', N = (await D.lgFile(db, p)) || {}, n = N.d === day ? N.n | 0 : 0; if (n >= max) return { ok: false, why: 'many' }; await D.lgSave(db, p, { d: day, n: n + 1 }); }
      const c = code6(), en = a.lang === 'en';
      if (!await sendMail(m, (en ? 'Your code: ' : 'Код: ') + c, en ? 'Sign in to the game' : 'Вхід у гру', en ? 'Type this code in the game. It works for 15 minutes. If it was not you, just ignore this letter.' : 'Введи цей код у грі. Він діє 15 хвилин. Якщо це не ти, просто не зважай на цей лист.', c, undefined, { en, pic: 'code' })) return { ok: false, why: 'fail' };
      await D.lgSave(db, f, { h: await sha(m + c), at: Date.now(), exp: Date.now() + 15 * 60e3, n: 0, d: day, s: sent + 1 }); return { ok: true, to: mailMask(m) }; }
    if (body.action === 'mail_in') { const m = mailNorm(a.mail); if (!m) return { ok: false, why: 'mail' }; const f = 'mailin/' + await sha(m) + '.json', C = await D.lgFile(db, f); if (!C?.h || Date.now() > C.exp) return { ok: false, why: 'expired' }; if (C.n >= 5) return { ok: false, why: 'many' };
      if (C.h !== await sha(m + String(a.code || '').trim())) { await D.lgSave(db, f, { ...C, n: C.n + 1 }); return { ok: false, why: 'code' }; }
      await D.lgSave(db, f, { d: C.d, s: C.s, at: C.at });   // one code, one sign-in
      let u = await byMail(db, m), isNew = false;
      if (!u) { const r = await db.auth.admin.createUser({ email: 'm' + (await sha('acc' + m)).slice(0, 24) + crypto.randomUUID().slice(0, 8) + '@nardy.invalid', email_confirm: true, app_metadata: { mail: m } }); u = r.data?.user; if (!u) return { ok: false, why: 'fail' }; isNew = true; await D.lgSave(db, 'mail/' + await sha(m) + '.json', { uid: u.id }); }
      const { data: L, error } = await db.auth.admin.generateLink({ type: 'magiclink', email: u.email }); if (error || !L?.properties?.hashed_token) return { ok: false, why: 'fail' };
      return { ok: true, token_hash: L.properties.hashed_token, isNew }; }
    if (body.action === 'pw_forgot') { const v = String(a.nick || '').trim().slice(0, 200), m = mailNorm(v);
      if (m && !mailReady()) return { ok: false, why: 'nomail' };
      let u: any = null; if (m) { u = await byMail(db, m); if (!u) return { ok: true, via: ['mail'] }; }   // the same answer whether the address is known or not
      else { if (v.length < 2) return { ok: false, why: 'nick' }; u = await D.userByNick(db, v.slice(0, 20)); if (!u) return { ok: false, why: 'nouser' }; }
      const { data: pf } = await db.from('profiles').select('id,ach,name').eq('id', u.id).maybeSingle(); if (pf) await D.priv(db, [pf]); const en = pf?.ach?.lang === 'en', nm = pf?.name || v; const chat = !m && D.tgTok() ? pf?.ach?.tg : null, mail = mailReady() ? u.app_metadata?.mail : '';
      if (!chat && !mail) return { ok: false, why: 'noway' };
      const cdP = 'pwreset/u_' + u.id + '.json', cd = await D.lgFile(db, cdP); if (cd && Date.now() - cd.at < 90e3) return m ? { ok: true, via: ['mail'] } : { ok: false, why: 'wait' };
      const tok = D.rndTok(24); await D.lgSave(db, 'pwreset/' + tok + '.json', { uid: u.id, exp: Date.now() + 20 * 60e3 }); await D.lgSave(db, cdP, { at: Date.now() }); const link = SITE + '#pw-' + tok; const via: string[] = [];
      if (chat) { const r = await D.tgApi('sendMessage', { chat_id: Number(chat), parse_mode: 'HTML', text: en ? '🔑 <b>New password for ' + escH(nm) + '</b>\nTap the button to set a new password. The link works for 20 minutes.\nIf it was not you — just ignore this message.' : '🔑 <b>Новий пароль для ' + escH(nm) + '</b>\nНатисніть кнопку, щоб задати новий пароль. Посилання діє 20 хвилин.\nЯкщо це були не ви — просто ігноруйте це повідомлення.', reply_markup: { inline_keyboard: [[{ text: en ? 'Set a new password' : 'Задати новий пароль', url: link }]] } }).catch(() => null); if (r?.ok) via.push('tg'); }
      if (mail) { const ok = await sendMail(mail, en ? 'New password — Kubyk i Kozyr' : 'Новий пароль — Кубик і Козир', en ? 'New password for ' + nm : 'Новий пароль для ' + nm, en ? 'Press the button to set a new password. The link works for 20 minutes. If it was not you, just ignore this letter.' : 'Натисни кнопку, щоб задати новий пароль. Посилання діє 20 хвилин. Якщо це не ти, просто не зважай на цей лист.', '', { t: en ? 'Set a new password' : 'Задати новий пароль', u: link }, { en, pic: 'pass' }); if (ok) via.push('mail'); }
      return m ? { ok: true, via: ['mail'] } : via.length ? { ok: true, via } : { ok: false, why: 'fail' }; }
    // everybody's own link: /?u=nick — only what the rating table shows anyway
    if (body.action === 'pub') { const n = String(a.nick || '').trim().slice(0, 24); if (n.length < 2) return { ok: false }; const q = n.replace(/[%_\\]/g, (c: string) => '\\' + c);
      const { data: L } = await db.from('profiles').select('id,name,av,rating,rgames,played,won,ach').ilike('name', q).order('played', { ascending: false }).limit(5); const p = (L || []).find((x: any) => x.name === n) || (L || [])[0]; if (!p) return { ok: false };
      const A = p.ach || {}; return { ok: true, p: { id: p.id, name: p.name, av: p.av, rating: p.rating, rgames: p.rgames, played: p.played, won: p.won, lv: D.lvOf(D.lvXp(p, A)), kz: A.kzR ? { r: A.kzR.r | 0, g: A.kzR.g | 0, w: A.kzR.w | 0 } : null, dr: A.drR ? { r: A.drR.r | 0, g: A.drR.g | 0, w: A.drR.w | 0 } : null, role: A.role || '' } }; }
    return null; }

  // signed in
  async function mine(db: any, user: any, op: string, a: any) {
    const M = user.app_metadata || {};
    if (op === 'state') return { ok: true, on: mailReady() ? 1 : 0, mail: M.mail ? mailMask(M.mail) : '', wait: M.mailc && Date.now() < M.mailc.exp ? mailMask(M.mailc.m) : '' };
    if (user.is_anonymous) return { ok: false, why: 'guest' };
    if (op === 'set') { if (!mailReady()) return { ok: false, why: 'nomail' }; const m = mailNorm(a.mail); if (!m) return { ok: false, why: 'mail' }; if (m === M.mail) return { ok: true, done: 1, mail: mailMask(m) };
      const day = new Date().toISOString().slice(0, 10), N = M.mailn && M.mailn.d === day ? M.mailn.n : 0; if (N >= 5) return { ok: false, why: 'many' }; if (M.mailc && Date.now() - M.mailc.at < 60e3) return { ok: false, why: 'wait' };
      const c = code6(), en = a.lang === 'en'; let gft = false; try { const { data: gp } = await db.from('profiles').select('gf:ach->gf').eq('id', user.id).maybeSingle(); gft = !!gp && !(gp as any).gf?.m; } catch (_) { /* the letter goes without the gift line */ }
      const sent = await sendMail(m, (en ? 'Your code: ' : 'Код: ') + c, en ? 'Confirm your e-mail' : 'Підтвердь пошту', en ? 'Type this code in the game. It works for 15 minutes. If it was not you, just ignore this letter.' : 'Введи цей код у грі. Він діє 15 хвилин. Якщо це не ти, просто не зважай на цей лист.', c, undefined, { en, pic: 'code', extra: gft ? (en ? 'A gift is waiting after the code: the Postage stamp checkers and 300 coins. Claim it in your profile.' : 'Після коду на тебе чекає подарунок: шашки «Поштова марка» і 300 монет. Забери його в профілі.') : '' }); if (!sent) return { ok: false, why: 'fail' };
      await meta(db, user.id, { mailc: { m, h: await sha(user.id + c), at: Date.now(), exp: Date.now() + 15 * 60e3, n: 0 }, mailn: { d: day, n: N + 1 } }); return { ok: true, wait: mailMask(m) }; }
    if (op === 'ok') { const { data } = await db.auth.admin.getUserById(user.id); const C = data?.user?.app_metadata?.mailc; if (!C || Date.now() > C.exp) return { ok: false, why: 'expired' }; if (C.n >= 5) return { ok: false, why: 'many' };
      if (C.h !== await sha(user.id + String(a.code || '').trim())) { await meta(db, user.id, { mailc: { ...C, n: C.n + 1 } }); return { ok: false, why: 'code' }; }
      const o = await byMail(db, C.m); if (o && o.id !== user.id) return { ok: false, why: 'used' };
      if (M.mail && M.mail !== C.m) await db.storage.from('srv').remove(['mail/' + await sha(M.mail) + '.json']);
      await D.lgSave(db, 'mail/' + await sha(C.m) + '.json', { uid: user.id }); await meta(db, user.id, { mail: C.m, mailc: null }); return { ok: true, mail: mailMask(C.m) }; }
    if (op === 'del') { if (M.mail) await db.storage.from('srv').remove(['mail/' + await sha(M.mail) + '.json']); await meta(db, user.id, { mail: null, mailc: null }); return { ok: true, mail: '' }; }
    return { ok: false, why: 'op' }; }
  return { open, mine }; }

// @ts-nocheck
// Supabase Edge Function "game": the only writer of online games and ratings.
// Clients call it with { action, gameId, args }; it validates the move with the same rules as the client.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import * as TR from './tour.ts';
import { makeFair, FP_R, SH_DUP } from './fair.ts';
import { makeAcc, mailReady, mailHash } from './acc.ts';
import { makeCrew } from './crew.ts';
// ---- rules (same as the client) ----
// Authoritative long-nardy rules for the server. Pure functions, no I/O.
// The same rules as the client (index.html): every action is validated here.
const S=c=>c==='w'?1:-1, OPP=c=>c==='w'?'b':'w', b2=(c,p)=>c==='w'?p:(p+12)%24, mine=(B,c,p)=>B[b2(c,p)]*S(c);
function allHome(st,c){ let n=st.off[c]; for(let p=18;p<24;p++){const k=mine(st.board,c,p); if(k>0)n+=k;} return n===15; }
function blockIllegal(B,c){ const o=OPP(c); let run=0;
  for(let p=0;p<24;p++){ if(mine(B,c,p)>0){ run++; if(run>=6){ const oq=(p-5+12)%24; if(oq+5<=23){ let ahead=false; for(let op=oq+6;op<24;op++){ if(mine(B,o,op)>0){ahead=true;break;} } if(!ahead) return true; } } } else run=0; }
  return false; }
function genSingles(st,c,d){ const res=[], B=st.board, home=allHome(st,c); let minP=24; for(let p=0;p<24;p++) if(mine(B,c,p)>0){minP=p;break;}
  for(let p=0;p<24;p++){ if(mine(B,c,p)<=0) continue; if(p===0 && st.headMoved>=st.headLimit) continue; const t=p+d;
    if(t<24){ if(st.blk && st.blk.c===c && st.blk.p && st.blk.p.includes(t)) continue; const bi=b2(c,t); if(B[bi]*S(c)<0) continue; const nb=B.slice(); nb[b2(c,p)]-=S(c); nb[bi]+=S(c); if(blockIllegal(nb,c)) continue; res.push({from:p,to:t,die:d}); }
    else if(home && (t===24 || p===minP)) res.push({from:p,to:24,die:d}); }
  return res; }
function applyMove(st,c,m){ const B=st.board.slice(); B[b2(c,m.from)]-=S(c); const off={...st.off}; if(m.to===24) off[c]++; else B[b2(c,m.to)]+=S(c);
  const rem=st.remaining.slice(); rem.splice(rem.indexOf(m.die),1); return {...st,board:B,off,remaining:rem,headMoved:st.headMoved+(m.from===0?1:0)}; }
function maxUse(st,c){ if(!st.remaining.length) return 0; let best=0;
  for(const d of new Set(st.remaining)) for(const m of genSingles(st,c,d)){ const v=1+maxUse(applyMove(st,c,m),c); if(v>best) best=v; if(best===st.remaining.length) return best; } return best; }
function legalMoves(st,c){ if(!st.remaining||!st.remaining.length) return []; const total=maxUse(st,c); if(!total) return []; let res=[];
  for(const d of new Set(st.remaining)) for(const m of genSingles(st,c,d)) if(1+maxUse(applyMove(st,c,m),c)===total) res.push(m);
  if(total===1 && st.remaining.length===2 && st.remaining[0]!==st.remaining[1]){ const mx=Math.max(...res.map(m=>m.die)); res=res.filter(m=>m.die===mx); } return res; }
const ODDS_W1=[-0.4485,-5.0543,-20.9921,-0.5519,-1.2487,0.5857,0.5696,-0.627,-0.02,0.4471,1.5428,2.1653,9.6369,1.6605,-1.0889,1.713,-0.7837,-0.4041,-0.0294,1.8464,0.5544,0.3458,1.7897,0.3844,-1.9789,4.5326,0.1942,-0.0099,0.4517,-0.3313,-0.4058,-0.0362,0.0582,0.0067,0.0591,0.0224,0.043,0.7047,-0.6656,0.1749,0.1227,0.0533,-0.0206,0.0308,-0.0638,-0.3596,1.3029,3.4159,4.3931,-0.9405,-0.0558,1.6802,-3.8337,0.299,0.4205,-24.2313,-4.5713,1.6336,1.8415,0.442,1.1564,-0.629,0.0381,0.3466,-0.4603,2.4692,3.5892,-1.7283,-0.8717,1.2875,2.0888,-0.367,0.0081,-0.8802,0.5244,0.1428,-0.085,-0.1013,-0.0393,-0.1732,-0.0145,0.1217,0.9194,-1.1632,0.769,-1.1929,-2.1202,0.1133,4.3819,-0.2408,0.177,-1.4096,0.527,45.7413,3.7067,0.118,0.0881,-1.0605,-0.1398,-0.1458,-2.9492,-3.6724,2.4025,-1.8778,-1.922,0.0215,4.725,-0.0392,-0.7743,2.9136,1.6292,-0.5059,3.2201,0.6533,0.616,1.166,0.8113,0.2827,0.7696,2.7727,-0.8369,-2.1857,0.3506,-0.5414,-0.3479,-0.0008,-0.0041,-0.4845,0.361,0.342,0.0415,-0.063,-0.0122,-0.0554,0.0004,-0.5505,1.2428,-1.3586,1.7021,3.3333,0.0159,0.245,0.2419,0.2897], ODDS_B1=[-1.8785,0.111,-2.7177,-0.0915,-0.0573,0.9009,-2.2096,-0.2516,0.244,-2.1004,0.7084,-1.1948,-0.2425,0.8907,0.0998,-0.1378], ODDS_W2=[-2.0663,-0.9616,3.2486,0.0017,-0.0381,1.8457,2.0011,1.6122,0.0097,-2.4751,1.7513,1.6881,-1.3451,0.9382,-0.0006,-0.683], ODDS_B2=0.154;
function winChanceOnRoll(st,c){
  const o=OPP(c), B=st.board, off=st.off; if(off[c]===15) return 1; if(off[o]===15) return 0;
  let pm=0,po=0,inM=0,inO=0,rm=0,mm=0,ro=0,mo=0;
  for(let q=0;q<24;q++){ const a=mine(B,c,q); if(a>0){ pm+=a*(24-q); if(q>=18) inM+=a; rm++; if(rm>mm) mm=rm; } else rm=0; const b=mine(B,o,q); if(b>0){ po+=b*(24-q); if(q>=18) inO+=b; ro++; if(ro>mo) mo=ro; } else ro=0; }
  const S=Math.sqrt(pm+po+1), hm=Math.max(0,mine(B,c,0)), ho=Math.max(0,mine(B,o,0)), late=1-(pm+po)/720;
  const x=[(po-pm)/S, hm/S, ho/S, (off[c]-off[o])/S, ((15-off[c]-inM)-(15-off[o]-inO))/S, mm/6, mo/6, late, (po-pm)/Math.max(30,pm+po)*10];
  let z=ODDS_B2; for(let j=0;j<16;j++){ let a=ODDS_B1[j]; for(let k=0;k<9;k++) a+=ODDS_W1[j*9+k]*x[k]; z+=ODDS_W2[j]*Math.tanh(a); }
  return 1/(1+Math.exp(-z));
}
function baseGain(r){ const lo=1000,hi=1600; if(r<=lo) return 50; if(r>=hi) return 25; return 50-25*(r-lo)/(hi-lo); }
// rating (0.26.1): Elo on a wide scale. An equal opponent ±30; beating a much stronger one up to +60, a much weaker one only a few points;
// losing to a much weaker one up to −60. A mars ×2 (0.30.4). (The scale is 1500 per «10×», so 4000 vs 2500 is still a game, as dice allow.)
const ELO_K=60, ELO_D=1500;
function eloDelta(my,opp,score,mars){ const E=1/(1+Math.pow(10,(opp-my)/ELO_D)); let d=ELO_K*((score?1:0)-E); if(mars) d*=2; d=Math.round(d); return score?Math.max(1,d):Math.min(-1,d); }


// ---- server-side bots (practice bots and online personas) ----
const BOTS={ c2:{r:1250,noise:1,factor:.4}, marta:{r:900,noise:110,factor:.4}, ostap:{r:1000,noise:45,factor:.4,sty:'run'}, taras:{r:1100,noise:10,factor:.4,sty:'wall'}, lida:{r:1050,noise:28,factor:.4,sty:'safe'}, prof:{r:1350,noise:0,factor:.4,lvl:2}, hryts:{r:1250,noise:0,factor:.4,lvl:1}, snowman:{r:1000,noise:45,factor:.4}, ghost:{r:null,noise:0,factor:1}, camp:{r:null,noise:0,factor:0} };
function botEval(st,c,sty){ const o=OPP(c); let made=0,run=0,best=0,stack=0,back=0,zone=0;
  for(let p=0;p<24;p++){ const k=mine(st.board,c,p); if(k>0){ made++; run++; if(run>best) best=run; if(k>3) stack+=k-3; if(p<12) back+=k; if(p>=4&&p<=16) zone++; } else run=0; }
  let oppPips=0; for(let p=0;p<24;p++){ const k=mine(st.board,o,p); if(k>0) oppPips+=k*(24-p); } const head=Math.max(0,mine(st.board,c,0)-1);
  const base=22*st.off[c]+3*made+5*Math.min(best,5)-1.2*stack-0.25*back-0.6*head+0.02*oppPips;
  // 0.122: a bot's character — Ostap races, Taras builds a fence, Lida keeps her checkers spread out
  return !sty ? base : sty==='run' ? base-1.8*back-2*head-2*Math.min(best,5) : sty==='wall' ? base+3*zone+3*Math.min(best,5) : sty==='safe' ? base-4*stack-1.5*head+2*made : base; }
function botBestPath(st,c,noise,rnd,sty){ const total=maxUse(st,c); if(!total) return null; let best=null,bestV=-1e9,nodes=0; const seen=new Set();
  (function dfs(s,path,first){ if(nodes++>6000) return; if(path.length===total){ const v=botEval(s,c,sty)+rnd()*(noise+0.05); if(v>bestV){bestV=v;best=path;} return; }
    const key=s.board.join()+'|'+s.off[c]+'|'+s.remaining.join()+'|'+s.headMoved; if(seen.has(key)) return; seen.add(key);
    const cand=first?legalMoves(s,c):[].concat(...[...new Set(s.remaining)].map(d=>genSingles(s,c,d))); for(const m of cand) dfs(applyMove(s,c,m),path.concat([m]),false); })(st,[],true);
  return best; }
// strong ghosts (0.26.1): every distinct way to play the roll, scored for both sides (diff); the strongest also look ahead with short
// Monte-Carlo rollouts (play on 16 half-moves with the plain bot, then the race formula) and pick the best of the top candidates.
function botFinals(st,c,cap){ const total=maxUse(st,c), out=[]; if(!total) return out; let nodes=0; const seen=new Set();
  (function dfs(s,path,first){ if(nodes++>cap) return; if(path.length===total){ const k='F'+s.board.join()+'|'+s.off.w+'|'+s.off.b; if(seen.has(k)) return; seen.add(k); out.push({s,path}); return; }
    const key=s.board.join()+'|'+s.off[c]+'|'+s.remaining.join()+'|'+s.headMoved; if(seen.has(key)) return; seen.add(key);
    const cand=first?legalMoves(s,c):[].concat(...[...new Set(s.remaining)].map(d=>genSingles(s,c,d))); for(const m of cand) dfs(applyMove(s,c,m),path.concat([m]),false); })(st,[],true);
  return out; }
const adLevel=(l)=>l>=.95?{n:0,v:2}:l>=.8?{n:0,v:1}:{n:Math.round(140*Math.pow(1-l/.8,1.6)),v:0};   // same table as the client
const botDiff=(s,c)=>botEval(s,c)-botEval(s,OPP(c));
function botRollout(s,toMove,me,maxPly,rnd){ let st=s, c=toMove; const d=()=>1+Math.floor(rnd()*6);
  for(let n=0;n<maxPly;n++){ const a=d(),b=d(); st={...st,remaining:a===b?[a,a,a,a]:[a,b],headMoved:0,headLimit:1}; const path=botBestPath(st,c,0.3,rnd); if(path) for(const m of path) st=applyMove(st,c,m);
    if(st.off[c]===15){ const mars=st.off[OPP(c)]===0; return c===me?(mars?2:1):(mars?-2:-1); } st={...st,remaining:[]}; c=OPP(c); }
  const wc=winChanceOnRoll(st,c), pm=c===me?wc:1-wc; return 2*pm-1; }
function botPathPro(st,c,lvl,rnd){ const F=botFinals(st,c,6000); if(!F.length) return null; F.forEach(f=>f.v=botDiff(f.s,c)); F.sort((x,y)=>y.v-x.v);
  if(lvl<2 || F.length===1) return F[0].path; const top=F.slice(0,lvl>=3?4:3), R=lvl>=3?16:10; let best=null,bv=-1e9;
  for(const f of top){ if(f.s.off[c]===15) return f.path; let sum=0; for(let i=0;i<R;i++) sum+=botRollout({...f.s,remaining:[]},OPP(c),c,16,rnd); const v=sum/R+f.v*0.002; if(v>bv){bv=v;best=f.path;} } return best; }
const isBotId=id=>typeof id==='string'&&id.startsWith('bot:');

const TURN_GRACE=3000; // 0.43: the turn clock starts after the opponent's move has been shown
const TURN_MS=60000, MAX_STRIKES=3, RESIGN_MIN=10, CLAIM_MS=45000;
function newGame(p1,p2,score){ return { v:2, p1, p2, white:'', black:'', phase:'opening', open:{p1:0,p2:0}, openRound:0, openLast:null,
  board:(()=>{const B=new Array(24).fill(0); B[0]=15; B[12]=-15; return B;})(), off:{w:0,b:0}, turn:'w', dice:[], remaining:[], headMoved:0, headLimit:1, first:{w:true,b:true},
  snap:null, trail:[], last:[], winner:'', score:score||{p1:0,p2:0}, seq:0, rolled:false, rollId:0, hist:[], strikes:{p1:0,p2:0}, turnAt:0, rematch:{}, secure:1 }; }
const slotOf=(st,uid)=>st.p1===uid?'p1':st.p2===uid?'p2':null;
const slotOfColor=(st,c)=>(st.white===st.p1)===(c==='w')?'p1':'p2';
const colorOfSlot=(st,s)=>slotOfColor(st,'w')===s?'w':'b';
function err(code){ const e=new Error(code); e.code=code; throw e; }
function pushHist(st){ if(st.phase!=='play'||!st.dice||!st.dice.length) return; const pw=st.off[st.turn]===15?(st.turn==='w'?1:0):1-winChanceOnRoll(st,OPP(st.turn)); const wc=st.turn==='w'?pw:1-pw;
  st.hist=(st.hist||[]).concat([{c:st.turn,d:st.dice.slice(),t:(st.trail||[]).slice(),p:Math.round(Math.min(.995,Math.max(.005,wc))*100)}]); }
// custom lobby rules (0.30.0): st.rules = {to: points to win the match, t: seconds per move (0 = no limit), dbl: 'norm'|'none'|'pen', head: 'one'|'free', noMars, noOdds, open}
const RU=st=>st.rules||{};
// 0.33.0: who moves first in a custom lobby — 'roll' (the opening roll), 'host' (always the host), 'alt' (the host in game 1, then by turns)
function lobbyStart(st,now){ const f=RU(st).first; if(!f||f==='roll'||!st.p2||st.phase!=='opening') return; const g=st.game||1, s=f==='host'||g%2===1?'p1':'p2';
  st.white=st[s]; st.black=st[s==='p1'?'p2':'p1']; st.phase='play'; st.turn='w'; st.turnAt=now; st.first={w:true,b:true}; }
// replays (0.32.0): the start position is found by undoing every recorded move from the final one; board cells -> base-32 chars,
// a turn -> colour + dice + its moves (points a..x, z = borne off)
const B32='0123456789abcdefghijklmnopqrstuv';
function encReplay(st){ const H=st.hist||[]; if(!H.length) return null; const B=st.board.slice(), off={...st.off};
  for(let i=H.length-1;i>=0;i--){ const h=H[i], sg=h.c==='w'?1:-1, T=h.t||[]; for(let j=T.length-2;j>=0;j-=2){ const a=T[j], b=T[j+1]; if(b>=0) B[b]-=sg; else off[h.c]--; B[a]+=sg; } }
  const enc=B.map(v=>B32[Math.max(0,Math.min(30,v+15))]).join(''); const turns=H.map(h=>h.c+(h.d||[]).slice(0,2).join('')+(h.t||[]).map(x=>x<0?'z':String.fromCharCode(97+x)).join('')).join(';');
  if(turns.length>2600) return null; return { s: enc, h: turns, w: st.result?.winner ? colorOfSlot(st, st.result.winner) : '' }; }
const colorOfSlotS=(st,s)=>slotOfColor(st,'w')===s?'w':'b';
const turnMs=st=>{ const t=RU(st).t; return t===0 ? Infinity : t ? t*1000 : TURN_MS; };
function passTurn(st,now){ pushHist(st); st.last=st.trail||[]; st.trail=[]; st.turn=OPP(st.turn); st.dice=[]; st.remaining=[]; st.rolled=false; st.snap=null; st.headMoved=0; st.turnAt=now+TURN_GRACE;
  // «a double is a penalty»: a player who still owes turns skips them now
  for(let g=0; g<2 && st.skip && st.skip[st.turn]>0; g++){ st.skip[st.turn]--; st.note={c:st.turn, skip:1, left:st.skip[st.turn], at:now}; st.turn=OPP(st.turn); } }
function finish(st,winner,mars,resign){ if(RU(st).noMars) mars=false; st.winner=winner; st.phase='over'; st.score[slotOfColor(st,winner)]+=mars?2:1; st.dice=[]; st.remaining=[]; st.rolled=false; if(resign) st.resign=resign; st.result={winner:slotOfColor(st,winner),mars:!!mars}; }
function resolveOpening(st,now){ const a=st.open.p1,b=st.open.p2; if(!a||!b) return; st.openLast={p1:a,p2:b,tie:a===b};
  if(a===b){ st.open={p1:0,p2:0}; st.openRound++; return; } const w=a>b?'p1':'p2'; st.white=st[w]; st.black=st[w==='p1'?'p2':'p1']; st.phase='play'; st.turn='w'; st.turnAt=now; }
function autoPassIfStuck(st,now){ if(st.phase==='play' && st.rolled && !legalMoves(st,st.turn).length) passTurn(st,now); }

// act(state, uid, action, args, {now, d6}) -> new state (mutates a copy)
function act(state, uid, action, args, env){
  const now=env.now, d6=env.d6; const st=JSON.parse(JSON.stringify(state)); const me=slotOf(st,uid);
  if(st.blk && st.phase==='play'){ if(!st.blk.c) st.blk.c=colorOfSlot(st,'p1');
    // 0.79 arena «wind»: on each of the player's turns one more random point closes (an empty one on the way)
    if(st.arn && st.arn.wind && st.turn===st.blk.c && !st.rolled && st.windAt!==st.rollId){ st.windAt=st.rollId; const free=[]; for(let q=3;q<=17;q++){ if(q===12||(st.blk.base||[]).includes(q)) continue; if(st.board[b2(st.blk.c,q)]===0) free.push(q); } st.blk.p=(st.blk.base||[]).concat(free.length?[free[Math.floor(Math.random()*free.length)]]:[]); } }
  if(action==='bot_step'){ if(!isBotId(st.p2)||st.p1!==uid) err('not_bot_game'); const rnd=env.rnd||Math.random, kind=st.p2.split(':')[1]; const B=BOTS[kind]||BOTS.ghost, NZ=st.botNoise!=null?st.botNoise:B.noise;
    if(st.phase==='opening'){ if(!st.open.p1) err('wait'); if(st.open.p2) err('already'); st.open.p2=d6(); st.rollId++; resolveOpening(st,now); return st; }
    if(st.phase==='play' && RU(st).t && st.turn===colorOfSlot(st,'p1') && now-(st.turnAt||0)>=turnMs(st)){ st.strikes=st.strikes||{p1:0,p2:0}; st.strikes.p1++;
      if(st.strikes.p1>=MAX_STRIKES){ const w=colorOfSlot(st,'p2'); finish(st,w,false,{c:OPP(w),mars:false,timeout:true}); return st; }
      st.trail=[]; if(st.snap){ st.board=st.snap.board; st.off=st.snap.off; } passTurn(st,now); return st; }
    if(st.phase!=='play') err('bad_phase'); const c=colorOfSlot(st,'p2'); if(st.turn!==c) err('not_bot_turn');
    if(!st.rolled){ let a=d6(),b=d6(); if(st.arn && st.arn.rr && !st.rrUsed && a!==b && a+b<=5){ st.rrUsed=1; a=d6(); b=d6(); st.note={c, rr:1, at:now}; } st.dice=[a,b]; st.remaining=a===b?[a,a,a,a]:[a,b]; st.headLimit=(st.first[c]&&a===b&&[3,4,6].includes(a))?2:1; st.first[c]=false; st.headMoved=0; st.rolled=true; st.trail=[]; st.rollId++; st.snap=null; st.turnAt=now;
      const LV=st.botLvl!=null?st.botLvl:(st.arn?0:(B.lvl||0)); st.botPlan = (LV ? botPathPro(st,c,LV,rnd) : botBestPath(st,c,NZ,rnd,st.arn?null:B.sty))||[]; if(!st.botPlan.length){ st.botPlan=null; passTurn(st,now); } return st; }
    const m=(st.botPlan||[]).shift(); const ok=m&&legalMoves(st,c).find(x=>x.from===m.from&&x.to===m.to&&x.die===m.die); if(!ok){ st.botPlan=null; passTurn(st,now); return st; }
    Object.assign(st,applyMove(st,c,ok)); st.trail=(st.trail||[]).concat([b2(c,ok.from),ok.to===24?-1:b2(c,ok.to)]);
    if(st.off[c]===15){ pushHist(st); finish(st,c,st.off[OPP(c)]===0); st.botPlan=null; return st; }
    if(!legalMoves(st,c).length){ st.botPlan=null; passTurn(st,now); } return st; }
  if(action==='join'){ if(st.p2 && st.p2!==uid && st.p1!==uid) err('full'); if(!st.p2 && st.p1!==uid){ st.p2=uid; lobbyStart(st,now); } return st; }
  if(!me) err('not_player');
  if(action==='open_roll'){ if(st.phase!=='opening'||!st.p2) err('bad_phase'); if(st.open[me]) err('already'); st.open[me]=d6(); st.rollId++; resolveOpening(st,now); return st; }
  // a match to N points: the next game keeps the score
  if(action==='next'){ if(st.phase!=='over') err('bad_phase'); const to=RU(st).to||0; if(!to || Math.max(st.score.p1,st.score.p2)>=to) err('match_over');
    const ng=newGame(st.p1,st.p2,st.score); for(const k of ['botNoise','botLvl','unrated']) if(st[k]!=null) ng[k]=st[k]; ng.rules=st.rules; ng.names=st.names; ng.avs=st.avs; ng.ratings=st.ratings; ng.frs=st.frs; ng.tts=st.tts; ng.seq=st.seq; ng.rollId=st.rollId; ng.game=(st.game||1)+1; lobbyStart(ng,now); return ng; }
  if(action==='rematch'){ if(st.phase!=='over') err('bad_phase'); st.rematch=st.rematch||{}; st.rematch[me]=true;
    if(st.rematch.p1&&st.rematch.p2){ const ng=newGame(st.p1,st.p2,st.rules&&st.rules.to?{p1:0,p2:0}:st.score); if(st.rules) ng.rules=st.rules; ng.names=st.names; ng.avs=st.avs; ng.ratings=st.ratings; ng.frs=st.frs; ng.tts=st.tts; ng.seq=st.seq; ng.rollId=st.rollId; lobbyStart(ng,now); return ng; } return st; }
  if(action==='timeout'){ if(st.phase!=='play') err('bad_phase'); const opp=me==='p1'?'p2':'p1'; if(colorOfSlot(st,opp)!==st.turn) err('not_their_turn'); if(now-(st.turnAt||0)<turnMs(st)) err('too_early');
    st.strikes=st.strikes||{p1:0,p2:0}; st.strikes[opp]++;
    if(st.strikes[opp]>=MAX_STRIKES){ const w=colorOfSlot(st,me); finish(st,w,st.off[OPP(w)]===0&&false,{c:OPP(w),mars:false,timeout:true}); return st; }
    st.trail=[]; if(st.snap){ st.board=st.snap.board; st.off=st.snap.off; } passTurn(st,now); return st; }
  // leaving a started game counts as a loss (no minimum number of moves)
  if(action==='abandon'){ if(st.phase!=='play') err('bad_phase'); const c=colorOfSlot(st,me), w=OPP(c), mars=st.off[c]===0&&(st.off[w]>0||allHome(st,w)); finish(st,w,mars,{c,mars,abandon:true}); return st; }
  // the opponent has gone quiet on their own turn: take the win without waiting for three timeouts
  if(action==='claim'){ if(st.phase!=='play') err('bad_phase'); const opp=me==='p1'?'p2':'p1'; if(colorOfSlot(st,opp)!==st.turn) err('not_their_turn'); if(now-(st.turnAt||0)<(RU(st).t===0?300000:Math.max(CLAIM_MS,turnMs(st)))) err('too_early');
    const w=colorOfSlot(st,me); finish(st,w,false,{c:OPP(w),mars:false,abandon:true}); return st; }
  if(action==='resign'){ if(st.phase!=='play') err('bad_phase'); if((st.hist||[]).length<RESIGN_MIN) err('too_early'); const c=colorOfSlot(st,me), w=OPP(c), mars=st.off[c]===0&&(st.off[w]>0||allHome(st,w)); finish(st,w,mars,{c,mars}); return st; }
  // turn actions
  if(st.phase!=='play') err('bad_phase'); const c=colorOfSlot(st,me); if(st.turn!==c) err('not_your_turn');
  if(action==='roll'){ if(st.rolled) err('already'); let a=d6(), b=d6(); const R=RU(st); if(R.dbl==='none'){ for(let g=0;g<40&&a===b;g++) b=d6(); } if(st.arn&&st.arn.tal&&!st.talUsed&&uid===st.p1&&a!==b&&a+b<=5){ st.talUsed=1; a=d6(); b=d6(); st.note={c:colorOfSlot(st,'p1'), tal:1, at:Date.now()}; }
    if(R.dbl==='skip' && a===b){ st.dice=[a,b]; st.remaining=[]; st.rolled=true; st.trail=[]; st.rollId++; st.first[c]=false; st.note={c, skipd:1, at:now}; passTurn(st,now); return st; }
    if(R.dbl==='pen' && a===b){ st.dice=[a,b]; st.remaining=[]; st.rolled=true; st.trail=[]; st.rollId++; st.first[c]=false; st.skip=st.skip||{w:0,b:0}; st.skip[c]=a-1; st.note={c, pen:a, at:now}; passTurn(st,now); return st; }
    st.dice=[a,b]; st.remaining=a===b?[a,a,a,a]:[a,b]; st.headLimit=R.head==='free'?15:(st.first[c]&&a===b&&[3,4,6].includes(a))?2:1; st.first[c]=false; st.headMoved=0; st.rolled=true; st.trail=[]; st.rollId++; st.snap={board:st.board.slice(),off:{...st.off}}; st.turnAt=now;
    autoPassIfStuck(st,now); return st; }
  if(action==='move'){ if(!st.rolled) err('not_rolled'); const path=(args&&args.path)||[]; if(!path.length||path.length>4) err('bad_move');
    for(const m of path){ const ok=legalMoves(st,c).find(x=>x.from===m.from&&x.to===m.to&&x.die===m.die); if(!ok) err('illegal');
      Object.assign(st,applyMove(st,c,ok)); st.trail=(st.trail||[]).concat([b2(c,ok.from),ok.to===24?-1:b2(c,ok.to)]); if(st.off[c]===15) break; }
    if(st.off[c]===15){ pushHist(st); finish(st,c,st.off[OPP(c)]===0); return st; }
    if(!legalMoves(st,c).length) passTurn(st,now); return st; }
  if(action==='undo'){ if(!st.rolled||!st.snap) err('bad'); st.board=st.snap.board.slice(); st.off={...st.snap.off}; st.trail=[]; const [a,b]=st.dice; st.remaining=a===b?[a,a,a,a]:[a,b]; st.headMoved=0; return st; }
  err('unknown_action');
}
// rating change for a finished game, from the server-held ratings
function ratingChanges(st, rA, rB){ const r=st.result; if(!r) return null; const w=r.winner, l=w==='p1'?'p2':'p1'; const R={p1:rA,p2:rB};
  return { [w]: eloDelta(R[w],R[l],1,r.mars), [l]: eloDelta(R[l],R[w],0,r.mars) }; }
// achievement counters, updated once per rated game for a human player
function achUpdate(prev, st, slot, myR, oppR){ const A={c:{won:0,mars:0,streak:0,bestStreak:0,comeback:0,nodouble:0,games:0,giant:0},got:{},...(prev||{})}; A.c={...{won:0,mars:0,streak:0,bestStreak:0,comeback:0,nodouble:0,games:0,giant:0},...(A.c||{})}; A.got={...(A.got||{})};
  const c=A.c, myC=colorOfSlot(st,slot), won=st.result.winner===slot; c.games++;
  if(won){ c.won++; c.streak++; c.bestStreak=Math.max(c.bestStreak,c.streak); if(st.result.mars) c.mars++;
    const H=st.hist||[]; if(H.length){ const minMine=Math.min(...H.map(h=>myC==='w'?h.p:100-h.p)); if(minMine<=20) c.comeback++; if(!H.some(h=>h.c===myC&&h.d[0]===h.d[1])) c.nodouble++; }
    if(oppR>=myR+300) c.giant++; } else c.streak=0;
  const T={first:c.won>=1,ten:c.won>=10,mars:c.mars>=1,mars5:c.mars>=5,streak3:c.bestStreak>=3,streak5:c.bestStreak>=5,comeback:c.comeback>=1,nodouble:c.nodouble>=1,games50:c.games>=50,giant:c.giant>=1};
  const fresh=[]; for(const k in T) if(T[k]&&!A.got[k]){ A.got[k]=Date.now(); fresh.push(k); } return {A,fresh}; }
const api={BOTS,adLevel,isBotId,botBestPath,act,newGame,legalMoves,applyMove,ratingChanges,colorOfSlot,slotOfColor,achUpdate,TURN_MS,MAX_STRIKES,CLAIM_MS};
(globalThis as any).NardyCore=api;

const C = (globalThis as any).NardyCore;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
// 0.137.1: every object reply carries the server clock, so clients count turn time in server time
const json = (b: unknown, s = 200) => { if (s >= 400) { try { console.log('E' + s, JSON.stringify(b).slice(0, 200)); } catch (_) {} } return json0(b, s); };
const json0 = (b: unknown, s = 200) => new Response(JSON.stringify(b && typeof b === 'object' && !Array.isArray(b) ? { ...(b as Record<string, unknown>), _now: Date.now() } : b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const d6 = () => { const a = new Uint32Array(1); for (;;) { crypto.getRandomValues(a); if (a[0] < 4294967292) return 1 + (a[0] % 6); } };

let iceCache: any = null, iceAt = 0;
async function iceServers() {
  const key = Deno.env.get('METERED_API_KEY'), dom = Deno.env.get('METERED_DOMAIN');
  if (!key || !dom) return null;
  if (iceCache && Date.now() - iceAt < 3600_000) return iceCache;
  const r = await fetch(`https://${dom}/api/v1/turn/credentials?apiKey=${encodeURIComponent(key)}`);
  if (!r.ok) return null; iceCache = await r.json(); iceAt = Date.now(); return iceCache;
}

// coins per finished game: a random amount; a mars win +50 %, 5 % of full games pay double
const COIN_START = 1000;
// coins per game: rating games 120–180 a win / 40–60 a loss; practice bots 30–50 / 5–15; tournament games 50–150 whatever the result
// 1.9.0 stakes: sizes, the level that opens each, the bank's cut and the daily cap on stake winnings
// 1.10.0: 250 … 50 000, opened by level; the bank keeps 5% (500 + 500 → the winner gets 950); the daily cap only guards Kozel/Durak, whose result the browser reports
const STK_S = [250, 500, 1000, 2500, 5000, 10000, 25000, 50000], STK_LV: any = { 250: 1, 500: 3, 1000: 5, 2500: 10, 5000: 15, 10000: 20, 25000: 30, 50000: 40 }, STK_DAY = 150000, STK_BOT_DAY = 10000;
// 1.13.0: the bank keeps 5% up to 2 500, 7% from 5 000, 10% from 25 000
const stkCut = (s: number) => s >= 25000 ? 0.10 : s >= 5000 ? 0.07 : 0.05;
function stakeWin(s: number, n: number, losers: number) { const w = Math.max(1, n - losers); return Math.floor(n * s * (1 - stkCut(s)) / w); }
// 1.13.0: what comes back from the bank. A day's net win from bots is at most STK_BOT_DAY; so that it stays fair both ways, only the part of the
// stake that can still win its full share is played against a bot, the rest comes back whether the game is won or lost
function stkSettle(A: any, s: number, n: number, los: number, res: string, live: boolean, cap: number) { const day = kyivDay(); const sd = A.stkDay && A.stkDay.d === day ? { ...A.stkDay } : { d: day, net: 0 }; const mult = stakeWin(s, n, los) / s;
  let got = s, part = 0; if (res !== 'draw' && los > 0) { let eff = s; if (!live && mult > 1) { eff = Math.min(s, Math.floor(Math.max(0, STK_BOT_DAY - (sd.bot | 0)) / (mult - 1))); if (eff < s) part = 1; }
    got = s - eff + (res === 'win' ? Math.floor(eff * mult) : 0); if (live && cap && got > s && sd.net + got - s > cap) got = s + Math.max(0, cap - sd.net); }
  sd.net = (sd.net | 0) + got - s; if (!live) sd.bot = (sd.bot | 0) + got - s; A.stkDay = sd; return { got, part }; }
function gameCoins(won: boolean, full: boolean, mars: boolean, tour = false) {
  const R = tour ? [50, 150] : won ? (full ? [40, 60] : [10, 20]) : (full ? [10, 20] : [2, 6]);   // 1.9.0 rebalance: the big money is in the stake tables now
  let c = R[0] + Math.floor(Math.random() * (R[1] - R[0] + 1)); if (won && mars) c = Math.round(c * 1.5);
  const lucky = full && Math.random() < 0.05; if (lucky) c *= 2; return { coins: c, lucky };
}
// ---- shop (0.15.1): prices and rarities of the main site's items; the base set is free; owned items in profiles.ach.owned ----
const SHOP_P: any = { med: { c: 400, r: 900, e: 1800, l: 3500 }, frm: { c: 500, r: 1200, e: 2500, l: 5000 }, board: { c: 200, r: 600, e: 1200, l: 2500 }, ck: { c: 150, r: 450, e: 1000, l: 1800 }, dice: { c: 100, r: 300, e: 750, l: 1350 }, table: { c: 300, e: 900 }, kzd: { c: 300, r: 700, e: 1400, l: 2500 }, kzt: { c: 200, r: 500, e: 1000 }, tve: { c: 250, r: 500, e: 900, l: 1500 } };
const SHOP_R: any = { kzd: { gunia: 'r', type: 'c', cosmos: 'e', sea: 'r', medieval: 'e', prestige: 'l', ynight: 'r', yteal: 'e', classic: 'r', casino: 'e', french: 'l', petryk: 'r', snig: 'c', neon: 'e', karpaty: 'r', kava: 'c', gazeta: 'c', bordo: 'l', lavanda: 'r', myata: 'c', tsyrk: 'e' }, kzt: { blue: 'c', wine: 'c', black: 'r', wood: 'r', night: 'e', terra: 'c', plum: 'r', cobalt: 'r', rtavern: 'r', rlomber: 'r', rrustic: 'r', rmarble: 'e', rleather: 'e', rwine: 'e' }, tve: { korchma: 'c', cossack: 'r', cats: 'r', gg: 'e', voice: 'l' }, med: { laurel: 'x', bolt: 'x', star: 'x', sun: 'c', rose: 'c', moon: 'c', oak: 'r', wave: 'r', lion: 'e', tryzub: 'e', mono: 'l' }, frm: { silver: 'c', pearl: 'r', orn: 'e', aurora: 'e', crown: 'l' }, board: { beech: 'r', leather: 'e', resin: 'e', burg: 'e', cloud: 'r', choco: 'e', linen: 'c', pistachio: 'r', cobalt: 'e', sultan: 'l', modern: 'c', tri: 'c', walnut: 'r', midnight: 'r', druzi: 'r', sage: 'r', marble: 'e', oak: 'e', ocean: 'e', carbon: 'e', terrazzo: 'r', carrara: 'e', noir: 'e', contrast: 'c', mint: 'c', slate: 'r', rosewood: 'r', lavender: 'e' },
  ck: { xorn: 'e', xsnow: 'r', xholly: 'r', burg: 'e', cloud: 'r', choco: 'e', wood: 'c', stone: 'c', flat: 'c', metal: 'r', glass: 'r', retro: 'r', pearl: 'e', amber: 'e', jade: 'e', neon: 'e', vyshyvanka: 'l', frost: 'r', spooky: 'e', royal: 'e', iximmo: 'l', contrast: 'c', ruby: 'r', copper: 'r', obsidian: 'e', opal: 'e' },
  dice: { xfrost: 'r', xribbon: 'c', xpine: 'e', burg: 'r', cloud: 'r', choco: 'r', onyx: 'c', wood: 'c', ruby: 'r', marble: 'r', glass: 'r', gold: 'e', neon: 'e', sapphire: 'r', jade: 'r', pearl: 'e' },
  table: { xm1: 'e', xm2: 'e', xm3: 'c', fleather: 'c', fbeach: 'e', fcity: 'e', fhookah: 'e', fwindow: 'r', ffelt: 'c', fwood: 'c', ftrain: 'r', fmarble: 'e', fxmas: 'r', fcabin: 'e', fcarpet: 'r', nykyiv: 'e', nymoon: 'e', nypodil: 'e', nysnow: 'c', nygreen: 'c', burg: 'e', linen: 'e', kilim: 'c', zellige: 'c', velvet: 'c', teahouse: 'e', bokeh: 'e', rooftop: 'e', wood: 'c', felt: 'c', carpet: 'c', marble: 'c', cafe: 'c', stone: 'c', leather: 'c', ct1: 'e', ct2: 'e', ct3: 'e', ct4: 'e', ct5: 'e', ct6: 'e', ct7: 'e', ct8: 'e', ct9: 'e' } };
// 1.29.0: the orchard, the autumn wood, the aquarium (the site has the same table)
SHOP_R.kzd.blaz = 'c'; SHOP_R.kzt.blaz = 'c';
const LEARN: any = { nd: ['board:oak', 'ck:wood', 'dice:wood'], kz: ['kzd:koza', 'kzt:koza'], dr: ['kzd:blaz', 'kzt:blaz'] };
Object.assign(SHOP_R.board, { sakura: 'e', osin: 'r', akva: 'l' }); Object.assign(SHOP_R.ck, { sakura: 'r', osin: 'c', akva: 'e' }); Object.assign(SHOP_R.dice, { sakura: 'r', osin: 'c', akva: 'e' }); Object.assign(SHOP_R.kzd, { sakura: 'r', osin: 'c', akva: 'l' }); Object.assign(SHOP_R.kzt, { sakura: 'r', osin: 'c', akva: 'e' });
// 0.35.0: cases — open for coins, get one thing from the case. The rarity is rolled (c 55 / r 30 / e 12 / l 3 %, missing tiers move down),
// then a thing of that rarity you do not own yet; if you own them all — a fixed refund. Every 10th case without an epic or better gives one.
// 0.35.2: case-only things (boards, checkers, win effects you cannot buy) and their rarity
const CASE_R: any = { 'ck:dnister': 'r', 'dice:vfount': 'c', 'dice:rainyc': 'r', 'frm:carpfog': 'e', 'board:fortress': 'e', 'ck:metro': 'r', 'dice:anchor': 'c', 'frm:podil': 'r', 'board:auction': 'l', 'board:reborn': 'l', 'frm:mmask': 'l', 'dice:cheat': 'e', 'ck:oneway': 'e', 'av:vdawn': 'l', 'fx:dawn': 'l', 'board:spruce': 'r', 'board:gingerb': 'e', 'board:carpnight': 'l', 'ck:mandarin': 'c', 'ck:icefl': 'r', 'ck:cane': 'e', 'dice:giftbox': 'c', 'dice:cranb': 'r', 'av:koliad': 'r', 'av:snowmn': 'c', 'av:mykolai': 'e', 'frm:garland': 'e', 'med:xstar': 'r', 'fx:tree': 'l', 'ph:vo:sleigh': 'c', 'ph:vo:crunch': 'c', 'ph:vo:shchedryk': 'e', 'atm:snow': 'l', 'ph:ch26Vibe': 'c', 'ph:ch26Slay': 'c', 'ph:ch26Brew': 'c', 'ph:ch26Cozy': 'c', 'ph:ch26Plot': 'c', 'ph:ch26Npc': 'c', 'ck:latte': 'r', 'dice:latte': 'r', 'fx:beans': 'r', 'ph:vo:sip': 'r', 'ph:vo:spoon': 'r', 'fx:petals': 'e', 'av:somm': 'e', 'av:zc1': 'c', 'av:zc2': 'c', 'av:zc3': 'c', 'av:zc4': 'c', 'av:zc5': 'c', 'av:zc6': 'c', 'av:zc7': 'c', 'av:zc8': 'c', 'av:zc9': 'c', 'av:zc10': 'c', 'av:zc11': 'c', 'av:zc12': 'c', 'av:ze1': 'e', 'av:ze2': 'e', 'av:ze3': 'e', 'av:ze4': 'e', 'av:ze5': 'e', 'av:ze6': 'e', 'av:ze7': 'e', 'av:ze8': 'e', 'av:ze9': 'e', 'av:ze10': 'e', 'av:ze11': 'e', 'av:ze12': 'e',  'fx:latte': 'l', 'board:tealx': 'e', 'board:plum': 'l', 'ck:tealx': 'e', 'ck:plum': 'l', 'dice:plum': 'e', 'dice:tealx': 'r', 'table:mahog': 'e', 'ph:vo:froth': 'l', 'board:tavla': 'l', 'board:usta': 'e', 'ck:sedef': 'e', 'ck:nar': 'e', 'ck:lapis': 'r', 'dice:bone': 'r', 'dice:izmir': 'e', 'fx:carpet': 'l', 'fx:mosaic': 'e', 'fx:seeds': 'r', 'ph:vo:saz': 'e', 'ph:vo:darbuka': 'r', 'board:snowfall': 'e', 'board:garland': 'l', 'ck:snowball': 'r', 'ck:bauble': 'e', 'ck:ginger': 'e', 'dice:ice': 'r', 'dice:candy': 'e', 'fx:giftrain': 'l', 'fx:sled': 'e', 'fx:snowburst': 'r', 'ph:vo:jingle': 'e', 'ph:vo:pop': 'r', 'board:vitrazh': 'e', 'board:azulejo': 'e', 'board:synth': 'e', 'board:holo': 'l', 'board:fib': 'l', 'ck:lava': 'l', 'ck:vitrazh': 'e', 'ck:galaxy': 'e', 'ck:holo': 'l', 'ck:fib': 'e', 'ck:forest': 'e', 'ck:dzsunrise': 'e', 'ck:dbapple': 'r', 'ck:dzmint': 'r', 'fx:aperol': 'l', 'fx:delivery': 'e', 'fx:cloud': 'e', 'fx:lanterns': 'e', 'fx:stars': 'e', 'fx:bolt': 'r', 'av:hookah': 'l', 'dice:skyline': 'e', 'dice:disco': 'l', 'dice:metro': 'r', 'dice:ember': 'e', 'dice:mint': 'r', 'av:dj': 'l', 'fx:neonsign': 'e', 'ph:chZWow': 'c', 'ph:chZHmm': 'c', 'ph:chZLuck': 'c', 'ph:chZTry': 'c', 'ph:chZCalm': 'r', 'ph:chZPro': 'r', 'ph:chZMaster': 'r', 'ph:vo:clap': 'e', 'ph:vo:laugh': 'e', 'ph:vo:hookah': 'e', 'ph:vo:dice': 'e', 'ph:vo:champ': 'l', 'ph:vo:fanfare': 'l', 'ph:vo:hoho': 'e',
  'ph:vo:zap': 'r', 'ph:vo:boing': 'r', 'ph:vo:drumroll': 'r', 'ph:vo:wow': 'e', 'ph:vo:siren': 'e', 'ph:vo:tada': 'l', 'fx:hookahm': 'l', 'fx:taxi': 'e' };
// 0.48: 30 achievements with rewards. The server checks each one against the profile before paying; the two it cannot see
// (a phrase in an online game, watching a replay) are flags the site sets and pay only coins.
const ACH_X = ['board:inei', 'board:triumph', 'board:yard', 'ck:veteran', 'ck:champ', 'dice:laurel', 'dice:scholar', 'ph:vo:gong', 'ph:vo:harp', 'ph:vo:bell'];
const LV_SKIN: any = { 5: 'board:oak', 10: 'kzd:gunia', 15: 'dice:onyx', 20: 'kzt:rlomber', 25: 'ck:lapis', 30: 'kzd:casino', 35: 'board:cobalt', 40: 'kzt:rleather', 45: 'dice:ruby', 50: 'kzd:french' };
const ownN = (A: any, pre: string) => (A.owned || []).filter((x: string) => String(x).startsWith(pre)).length;
const yFr = (A: any) => (A.friends || []).length, yDays = (A: any) => (A.days || []).length, yOwn = (A: any) => (A.owned || []).length, yLv = (P: any, A: any) => lvOf(lvXp(P, A));
const yRk = (P: any, A: any) => rankTier(Math.max(A.peak || 0, (P.rgames ?? 0) >= 10 ? (P.rating ?? 1000) : 0));
// 1.2.0: the new achievement set (Account, Nardy, Kozel, Durak since 1.4.0); keys start with y_, rewards are coins or items of the new design
const ACH_Y: any = {
  y_fr1: [{ coins: 150 }, (P: any, A: any) => yFr(A) >= 1], y_fr5: [{ coins: 500 }, (P: any, A: any) => yFr(A) >= 5],
  y_d7: [{ coins: 300 }, (P: any, A: any) => yDays(A) >= 7], y_d30: [{ item: 'kzt:rmarble' }, (P: any, A: any) => yDays(A) >= 30],
  y_own5: [{ coins: 250 }, (P: any, A: any) => yOwn(A) >= 5], y_own20: [{ coins: 1000 }, (P: any, A: any) => yOwn(A) >= 20],
  y_dk3: [{ item: 'kzt:rrustic' }, (P: any, A: any) => ownN(A, 'kzd:') >= 3], y_tb3: [{ coins: 500 }, (P: any, A: any) => ownN(A, 'kzt:') >= 3],
  y_lv10: [{ coins: 500 }, (P: any, A: any) => yLv(P, A) >= 10], y_lv25: [{ item: 'kzd:yteal' }, (P: any, A: any) => yLv(P, A) >= 25], y_lv40: [{ coins: 2000 }, (P: any, A: any) => yLv(P, A) >= 40],
  y_all3: [{ coins: 400 }, (P: any, A: any) => (A.c?.games | 0) >= 1 && (A.kzR?.g | 0) >= 1 && (A.drR?.g | 0) >= 1],
  y_n1: [{ coins: 100 }, (P: any, A: any) => (A.c?.won | 0) >= 1], y_n10: [{ coins: 300 }, (P: any, A: any) => (A.c?.won | 0) >= 10],
  y_n50: [{ item: 'dice:emerald' }, (P: any, A: any) => (A.c?.won | 0) >= 50], y_n150: [{ item: 'board:rosewood' }, (P: any, A: any) => (A.c?.won | 0) >= 150],
  y_g25: [{ coins: 200 }, (P: any, A: any) => (A.c?.games | 0) >= 25], y_g100: [{ coins: 600 }, (P: any, A: any) => (A.c?.games | 0) >= 100], y_g300: [{ item: 'ck:jade' }, (P: any, A: any) => (A.c?.games | 0) >= 300],
  y_m1: [{ coins: 150 }, (P: any, A: any) => (A.c?.mars | 0) >= 1], y_m10: [{ item: 'dice:sapphire' }, (P: any, A: any) => (A.c?.mars | 0) >= 10],
  y_s3: [{ coins: 250 }, (P: any, A: any) => (A.c?.bestStreak | 0) >= 3], y_s7: [{ coins: 1000 }, (P: any, A: any) => (A.c?.bestStreak | 0) >= 7],
  y_cb: [{ coins: 300 }, (P: any, A: any) => (A.c?.comeback | 0) >= 1], y_r2: [{ coins: 300 }, (P: any, A: any) => yRk(P, A) >= 1], y_r4: [{ item: 'board:sultan' }, (P: any, A: any) => yRk(P, A) >= 3],
  y_k10: [{ coins: 300 }, (P: any, A: any) => (A.kzR?.g | 0) >= 10], y_kw10: [{ item: 'kzd:classic' }, (P: any, A: any) => (A.kzR?.w | 0) >= 10],
  y_ks3: [{ coins: 400 }, (P: any, A: any) => (A.kzR?.bs | 0) >= 3], y_k700: [{ item: 'kzt:rwine' }, (P: any, A: any) => (A.kzR?.pk | 0) >= 700],
  y_dg10: [{ coins: 300 }, (P: any, A: any) => (A.drR?.g | 0) >= 10], y_dw1: [{ coins: 200 }, (P: any, A: any) => (A.drR?.w | 0) >= 1],
  y_dg50: [{ coins: 600 }, (P: any, A: any) => (A.drR?.g | 0) >= 50], y_dw25: [{ coins: 1500 }, (P: any, A: any) => (A.drR?.w | 0) >= 25],
};
const ACH2: any = {
  first: [{ coins: 50 }, (P: any, A: any) => (A.c?.won | 0) >= 1], ten: [{ coins: 150 }, (P: any, A: any) => (A.c?.won | 0) >= 10],
  wins50: [{ item: 'dice:laurel' }, (P: any, A: any) => (A.c?.won | 0) >= 50], wins100: [{ item: 'board:triumph' }, (P: any, A: any) => (A.c?.won | 0) >= 100],
  games50: [{ coins: 200 }, (P: any, A: any) => (A.c?.games | 0) >= 50], games200: [{ item: 'ck:veteran' }, (P: any, A: any) => (A.c?.games | 0) >= 200],
  mars: [{ coins: 100 }, (P: any, A: any) => (A.c?.mars | 0) >= 1], mars5: [{ item: 'ph:vo:gong' }, (P: any, A: any) => (A.c?.mars | 0) >= 5],
  streak3: [{ coins: 100 }, (P: any, A: any) => (A.c?.bestStreak | 0) >= 3], streak5: [{ coins: 300 }, (P: any, A: any) => (A.c?.bestStreak | 0) >= 5],
  comeback: [{ coins: 150 }, (P: any, A: any) => (A.c?.comeback | 0) >= 1], giant: [{ coins: 200 }, (P: any, A: any) => (A.c?.giant | 0) >= 1],
  rank2: [{ coins: 150 }, (P: any, A: any) => rankTier(Math.max(A.peak || 0, (P.rgames ?? 0) >= 10 ? (P.rating ?? 1000) : 0)) >= 1],
  rank4: [{ coins: 500 }, (P: any, A: any) => rankTier(Math.max(A.peak || 0, (P.rgames ?? 0) >= 10 ? (P.rating ?? 1000) : 0)) >= 3],
  tut: [{ coins: 50 }, (P: any, A: any) => !!A.tut], course: [{ item: 'dice:scholar' }, (P: any, A: any) => (A.stc | 0) >= 6],
  pz1: [{ coins: 50 }, (P: any, A: any) => !!(A.pz && (A.pz.last || A.pz.n))], pz7: [{ item: 'ph:vo:harp' }, (P: any, A: any) => Math.max(A.pz?.best | 0, A.pz?.streak | 0) >= 7],
  camp1: [{ coins: 100 }, (P: any, A: any) => (A.camp | 0) >= 1], camp4: [{ coins: 300 }, (P: any, A: any) => (A.camp | 0) >= 4], camp8: [{ item: 'board:yard' }, (P: any, A: any) => (A.camp | 0) >= 8],
  tour1: [{ coins: 150 }, (P: any, A: any) => (A.tp || []).length >= 1], tour3: [{ item: 'ck:champ' }, (P: any, A: any) => (A.tp || []).some((x: any) => (x.pl | 0) >= 1 && (x.pl | 0) <= 3)],
  friend1: [{ coins: 100 }, (P: any, A: any) => (A.friends || []).length >= 1], days7: [{ coins: 150 }, (P: any, A: any) => (A.days || []).length >= 7],
  chat: [{ coins: 50 }, (P: any, A: any) => !!A.fl?.chat], own1: [{ coins: 50 }, (P: any, A: any) => (A.owned || []).length >= 1],
  case1: [{ coins: 100 }, (P: any, A: any) => (A.cases | 0) >= 1], col20: [{ item: 'ph:vo:bell' }, (P: any, A: any) => (A.owned || []).length >= 20],
  replay: [{ coins: 50 }, (P: any, A: any) => !!A.fl?.replay],
  boards3: [{ coins: 300 }, (P: any, A: any) => ownN(A, 'board:') >= 3], boards6: [{ coins: 700 }, (P: any, A: any) => ownN(A, 'board:') >= 6],
  cks5: [{ coins: 500 }, (P: any, A: any) => ownN(A, 'ck:') >= 5], dice5: [{ coins: 500 }, (P: any, A: any) => ownN(A, 'dice:') >= 5],
  lv5: [{ coins: 300 }, (P: any, A: any) => lvOf(lvXp(P, A)) >= 5], lv10: [{ coins: 700 }, (P: any, A: any) => lvOf(lvXp(P, A)) >= 10], lv20: [{ coins: 1500 }, (P: any, A: any) => lvOf(lvXp(P, A)) >= 20],
  week7: [{ item: 'board:inei' }, (P: any, A: any) => (A.dmax | 0) >= 7],
  wins250: [{ item: 'med:laurel' }, (P: any, A: any) => (A.c?.won | 0) >= 250], games500: [{ coins: 1000 }, (P: any, A: any) => (A.c?.games | 0) >= 500], mars20: [{ item: 'med:bolt' }, (P: any, A: any) => (A.c?.mars | 0) >= 20], streak10: [{ coins: 1000 }, (P: any, A: any) => (A.c?.bestStreak | 0) >= 10], comeback5: [{ coins: 400 }, (P: any, A: any) => (A.c?.comeback | 0) >= 5], giant10: [{ coins: 500 }, (P: any, A: any) => (A.c?.giant | 0) >= 10], tour5: [{ coins: 500 }, (P: any, A: any) => (A.tp || []).length >= 5], friend5: [{ coins: 200 }, (P: any, A: any) => (A.friends || []).length >= 5], days30: [{ coins: 500 }, (P: any, A: any) => (A.days || []).length >= 30], case10: [{ coins: 300 }, (P: any, A: any) => (A.cases | 0) >= 10], col50: [{ coins: 600 }, (P: any, A: any) => (A.owned || []).length >= 50], zodiac12: [{ item: 'med:star' }, (P: any, A: any) => (A.owned || []).filter((x: string) => /^av:ze\d+$/.test(x)).length >= 12] };
Object.assign(ACH2, ACH_Y);
const CASES: any = {
  road: { price: 400, items: ['ck:dnister', 'dice:vfount', 'dice:rainyc', 'frm:carpfog', 'board:fortress', 'ck:metro', 'dice:anchor', 'frm:podil', 'board:auction'] },   // 0.134: «The road» — one item for every chapter of part II
  fair: { price: 500, items: ['board:spruce', 'board:gingerb', 'board:carpnight', 'ck:mandarin', 'ck:icefl', 'ck:cane', 'dice:giftbox', 'dice:cranb', 'av:koliad', 'av:snowmn', 'av:mykolai', 'frm:garland', 'med:xstar', 'fx:tree', 'ph:vo:sleigh', 'ph:vo:crunch', 'ph:vo:shchedryk', 'atm:snow'] },   // 0.108: «Winter fair»
  zodiac: { price: 500, items: ['av:zc1', 'av:zc2', 'av:zc3', 'av:zc4', 'av:zc5', 'av:zc6', 'av:zc7', 'av:zc8', 'av:zc9', 'av:zc10', 'av:zc11', 'av:zc12', 'av:ze1', 'av:ze2', 'av:ze3', 'av:ze4', 'av:ze5', 'av:ze6', 'av:ze7', 'av:ze8', 'av:ze9', 'av:ze10', 'av:ze11', 'av:ze12'] },   // 0.94: «Zodiac» — 12 plain + 12 epic portraits
  trend: { price: 350, items: ['board:tealx', 'board:plum', 'ck:tealx', 'ck:plum', 'dice:plum', 'dice:tealx', 'table:mahog', 'ph:vo:froth', 'ph:ch26Vibe', 'ph:ch26Slay', 'ph:ch26Brew', 'ph:ch26Cozy', 'ph:ch26Plot', 'ph:ch26Npc', 'ck:latte', 'dice:latte', 'fx:beans', 'ph:vo:sip', 'ph:vo:spoon', 'fx:petals', 'av:somm', 'fx:latte'] },   // 0.85: «Trend 26»
  hookah: { price: 350, items: ['board:druzi','board:walnut','board:azulejo','board:vitrazh','board:fib','ck:wood','ck:retro','ck:amber','ck:dbapple','ck:dzmint','ck:forest','ck:fib','ck:dzsunrise','ck:lava','dice:wood','dice:ruby','dice:mint','dice:ember','table:cafe','table:carpet','table:leather','fx:cloud','fx:aperol','av:hookah'] },
  east: { price: 350, items: ['board:tavla', 'board:usta', 'ck:sedef', 'ck:nar', 'ck:lapis', 'dice:bone', 'dice:izmir', 'fx:carpet', 'fx:mosaic', 'fx:seeds', 'ph:vo:saz', 'ph:vo:darbuka'] },   // 0.73: «East»
  winter: { price: 350, items: ['board:snowfall', 'board:garland', 'ck:snowball', 'ck:bauble', 'ck:ginger', 'dice:ice', 'dice:candy', 'fx:giftrain', 'fx:sled', 'fx:snowburst', 'ph:vo:jingle', 'ph:vo:pop'] },   // 0.66: «Winter»
  shows: { price: 300, items: ['ph:vo:zap', 'ph:vo:boing', 'ph:vo:drumroll', 'ph:vo:wow', 'ph:vo:siren', 'ph:vo:tada', 'fx:hookahm', 'fx:taxi'] },   // 0.59: «Show» — new sounds and two big win shows
  phrases: { price: 250, items: ['chZWow','chZHmm','chZLuck','chZTry','chZCalm','chZPro','chZMaster','vo:clap','vo:laugh','vo:hookah','vo:dice','vo:hoho','vo:champ','vo:fanfare'].map((x) => 'ph:' + x) },
  night: { price: 350, items: ['board:modern','board:midnight','board:carbon','board:synth','board:holo','ck:flat','ck:glass','ck:neon','ck:galaxy','ck:vitrazh','ck:holo','dice:onyx','dice:glass','dice:neon','dice:metro','dice:skyline','dice:disco','table:stone','table:felt','fx:lanterns','fx:neonsign','fx:delivery','fx:stars','fx:bolt','av:dj'] } };
const CASE_ODDS: any = { c: 55, r: 30, e: 12, l: 3 }, CASE_REFUND: any = { c: 60, r: 120, e: 300, l: 700 };
// 1.3: the pack items join the shop tables; pack-only things and rewards get their rarity here
// 1.13.0: the mythic set — the dearest things in the shop; never in chests, cases or for shards
for (const [c, v] of [['board', 20000], ['ck', 12000], ['dice', 10000], ['kzd', 25000], ['kzt', 15000]] as any) { SHOP_P[c].m = v; SHOP_R[c].malachit = 'm'; }
for (const c in FP_R) SHOP_R[c] = { ...(SHOP_R[c] || {}), ...FP_R[c] };
delete SHOP_R.kzt.blue;   // 1.17.0: the old blue cloth shared its key with the tester's table; it is not sold or dropped any more
Object.assign(CASE_R, { 'fx:koza': 'e', 'ph:vo:shchedryi': 'r', 'av:kozam': 'e', 'av:koza': 'l', 'kzd:kozab': 'e', 'frm:pkkoza': 'e', 'frm:pkvysh': 'e', 'frm:pktrain': 'e', 'frm:pkmozaika': 'e', 'ph:chPkVysh': 'c', 'ph:chPkTea': 'c', 'av:mzsun': 'e' });
const rarOf = (id: string) => { if (CASE_R[id]) return CASE_R[id]; const [c, k] = id.split(':'); return SHOP_R[c]?.[k] || 'c'; };
// campaign tables: only the one in this 3-day window is for sale
const exclNow = (now = Date.now()) => 'ct' + (Math.floor((now + 2 * 3600e3) / 864e5 / 3) % 9 + 1);
const shopPrice = (id: string) => { const [c, k] = id.split(':'); if (c === 'table' && /^ct\d$/.test(k) && k !== exclNow()) return 0; const r = SHOP_R[c]?.[k]; return r ? (SHOP_P[c][r] ?? SHOP_P[c].c) : 0; };
// the deal of the day: one epic or legendary thing at −25%, the same for everyone during a Kyiv day (the site picks it the same way)
const shopDay = (now = Date.now()) => new Date(now + 2 * 3600e3).toISOString().slice(0, 10);
const fnv = (str: string) => { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
const shopDeal = (day = shopDay()) => { const L: string[] = []; for (const c of ['board', 'ck', 'dice']) for (const k of Object.keys(SHOP_R[c])) if (SHOP_R[c][k] === 'e' || SHOP_R[c][k] === 'l') L.push(c + ':' + k); return L[fnv('deal' + day) % L.length]; };
const shopCost = (id: string) => { const p = shopPrice(id); return p && id === shopDeal() ? Math.round(p * 0.75 / 10) * 10 : p; };
// sets: everything in a set you do not have yet, −20%
const BUNDLES: any = { burg: ['board:burg', 'ck:burg', 'dice:burg', 'table:burg'], oak: ['board:oak', 'ck:wood', 'dice:wood', 'table:wood'], marble: ['board:marble', 'ck:stone', 'dice:marble', 'table:marble'],
  night: ['board:carbon', 'ck:neon', 'dice:neon', 'table:cafe'], sea: ['board:ocean', 'ck:glass', 'dice:glass', 'table:stone'],
  mintset: ['board:mint', 'ck:pearl', 'dice:jade', 'table:felt'], ruby: ['board:rosewood', 'ck:ruby', 'dice:ruby', 'table:leather'], lavender: ['board:lavender', 'ck:opal', 'dice:pearl', 'table:carpet'],
  iznik: ['board:cobalt', 'ck:glass', 'dice:sapphire', 'table:zellige'], sultan: ['board:sultan', 'ck:royal', 'dice:pearl', 'table:teahouse'] };
const bundleCost = (b: string, owned: string[]) => { const miss = (BUNDLES[b] || []).filter((id: string) => !owned.includes(id)); return { miss, price: Math.round(miss.reduce((a: number, id: string) => a + shopPrice(id), 0) * 0.8 / 10) * 10 }; };
// portrait packs (0.26.0): five portraits for one price; portraits you already have are taken off the price (the site has the same list)
const PT_PACKS: any = { xmas: [['pt62', 'pt63', 'pt64', 'pt65', 'pt66'], 1500], cafe: [['pt42', 'pt43', 'pt44', 'pt45', 'pt46'], 1500], sketch: [['pt1', 'pt2', 'pt3', 'pt4', 'pt5'], 1000], ink: [['pt6', 'pt7', 'pt8', 'pt9', 'pt10'], 1000], yard: [['pt13', 'pt14', 'pt15', 'pt16', 'pt17'], 1200],
  party: [['pt18', 'pt19', 'pt20', 'pt21', 'pt22'], 1200], travel: [['pt23', 'pt24', 'pt25', 'pt26', 'pt28'], 1500], bit8: [['pt31', 'pt32', 'pt33', 'pt34', 'pt35'], 1800], collage: [['pt11', 'pt12', 'pt29', 'pt30', 'pt36'], 1500], east: [['pt37', 'pt38', 'pt39', 'pt40', 'pt41'], 1500] };
// phrase packs (the client has the same list): text and voice phrases for the chat wheel
const PH_PACKS: any = { xmas: [['vo:xbells','vo:xmbox','vo:xcrack','vo:xfire','vo:xgift'], 1000], cafe: [['vo:espresso','vo:saucer','vo:pour','vo:doorbell','vo:grinder'], 1000], east: [['chEDubara','chEDushesh','chEYakhshi','chEChai','chEUsta','chEBazar'], 300], yard: [['chYLucky','chYRoll','chYShesh','chYMars','chYBack','chYDouble'], 300], polite: [['chPGood','chPThink','chPSorry','chPWell','chPRev','chPBye'], 300], hookah: [['chHCoal','chHSmoke','chHApple','chHMint','chHBreak','chHTea'], 400], friends: [['chFAgain','chFMyDay','chFHead','chFSlow','chFWow','chFTea'], 300],
  bar: [['vo:clink','vo:bottle','vo:ice','vo:cheers','vo:grill'], 1000], show: [['vo:badum','vo:trombone','vo:airhorn','vo:crickets','vo:kaching'], 1000] , kenta: [['chKDve','chKSmoke','chKHookah','chKFog','chKBreath','chKCake'], 300]};
const phPackCost = (b: string, owned: string[]) => { const P = PH_PACKS[b]; if (!P) return { miss: [], price: 0 }; const miss = P[0].map((k: string) => 'ph:' + k).filter((id: string) => !owned.includes(id)); return { miss, price: Math.round(P[1] * miss.length / P[0].length / 10) * 10 }; };
// 1.3: the fair (tasks of the day, the week of seals, the contract, the carol calendar, dice of the day, shards, packs) lives in fair.ts
const FAIR = makeFair({ COIN_START: 1000, shopPrice: (id: string) => shopPrice(id), rarOf: (id: string) => rarOf(id), SHOP_R, PH_IDS: [...Object.values(PH_PACKS).flatMap((P: any) => P[0].map((k: string) => 'ph:' + k)), ...CASES.phrases.items] });
const packCost = (b: string, owned: string[]) => { const P = PT_PACKS[b]; if (!P) return { miss: [], price: 0 }; const miss = P[0].map((k: string) => 'pt:' + k).filter((id: string) => !owned.includes(id)); return { miss, price: Math.round(P[1] * miss.length / P[0].length / 10) * 10 }; };
// the story campaign «The way of a nardy player» (0.29.0): 8 chapters, each a game against a character; a win unlocks the next one and its prizes
// (the site has the same list with the texts). Campaign games do not change the rating.
// 0.132: «The way of a nardy player II — the Master's legacy», the whole story. A.c2 = { v: 2, ch: chapters done (0–9), s/w/c: challenge done / boss beaten / choice per chapter,
// f: { 8: 1 } a clean interrogation, vb: all-in at Odesa, m: the mirror flipped a scale ('h'|'t'), end: this run's ending 1–4, ef: its final won, e: { 1..4 } endings ever won, x: the secret epilogue, ps/pw: steps/bosses already paid }.
// Chapters 1–9, then the ending's final battle (10–13 = ending 1–4) and the secret game with Vlad (14).
const C2B: any[] = [null,
  { lvl: 0, nz: 2.2, first: 1, coins: 150, sc: 50 },            // 1 Mohyliv-Podilskyi, Druzi · the Grey courier
  { lvl: 0, nz: 1.6, blk: [8], coins: 180, sc: 50 },             // 2 Vinnytsia · Stepan
  { lvl: 0, nz: 1.2, t: 15, coins: 220, sc: 60 },                // 3 Lviv · Taras
  { lvl: 0, nz: .8, fog: 1, coins: 260, sc: 60 },                // 4 Carpathians · Grandpa Mykola
  { lvl: 1, nz: 0, blk: [6, 9], coins: 300, sc: 70 },            // 5 Kamianets · Ihor
  { lvl: 1, nz: 0, mir: 1, coins: 350, sc: 70 },                 // 6 Kharkiv · Lida
  { lvl: 1, nz: 0, wind: 1, coins: 400, sc: 80 },                // 7 Odesa · Nugzar
  { lvl: 3, nz: 0, fog: 1, dbl: 'none', coins: 450, sc: 90 },    // 8 Kyiv · the Shadow
  { lvl: 3, nz: 0, t: 15, blk: [8, 15], fog: 1, dbl: 'none', first: 1, strict: 1, coins: 600 },   // 9 the auction · the Baron
  { lvl: 1, nz: 0, coins: 1000 },                                // 10 ending 1 · with Pasha against the Grey champion
  { lvl: 3, nz: 0, t: 10, strict: 1, coins: 1000 },              // 11 ending 2 · the mask's trial
  { lvl: 3, nz: 0, rr: 1, coins: 1000 },                         // 12 ending 3 · the basement, loaded dice on both sides
  { lvl: 3, nz: 0, mir: 1, coins: 1000 },                        // 13 ending 4 · against Pasha
  { lvl: 3, nz: 0, first: 1, coins: 2000 } ];                    // 14 the fifth die · against Vlad
// 0.134: what part II gives — a chapter case with that chapter's item, the endings' items, the dawn avatar and effect
const C2_ROAD: any = { 1: 'ck:dnister', 2: 'dice:vfount', 3: 'dice:rainyc', 4: 'frm:carpfog', 5: 'board:fortress', 6: 'ck:metro', 7: 'dice:anchor', 8: 'frm:podil', 9: 'board:auction' };
const C2_ENDI: any = { 10: ['board:reborn'], 11: ['frm:mmask'], 12: ['dice:cheat'], 13: ['ck:oneway'], 14: ['av:vdawn', 'fx:dawn'] };
const C2_OPEN = (A: any, u: any) => (A.camp | 0) >= 8 || !!A.tester || isAdminUser(u);
function c2State(A: any) { let S = A.c2 || {}; if (S.v !== 2) { const sh = (m: any) => { const o: any = {}; for (const k of Object.keys(m || {})) o[+k + 1] = 1; return o; }; S = { v: 2, ch: 0, s: {}, w: {}, c: {}, ps: sh(S.s), pw: sh(S.w) }; }
  return { ch: 0, s: {}, w: {}, c: {}, f: {}, e: {}, ps: {}, pw: {}, vb: 0, m: '', end: 0, ef: 0, x: 0, ...S, v: 2 }; }
// the boss of chapter n, with what the player's choices took away
function c2Boss(n: number, S: any) { const B = { ...C2B[n] }; const c = S.c || {};
  if (n === 7 && S.vb) { B.t = 10; B.coins *= 2; }
  if ((n === 8 || n === 9) && S.f && S.f[8]) B.fog = 0;
  if (n === 9) { if (c[5] === 'a') B.blk = [8]; if (c[7] === 'a') B.first = 0; if (c[3] === 'a') B.t = 30; if (c[8] === 'b') B.dbl = 'norm'; if (S.m) B.t = Math.min(B.t || 99, 10); }
  B.tal = n === 12 || (n >= 5 && n <= 9 && c[4] === 'b') ? 1 : 0; return B; }
// the ending: honour/cunning from the even chapters, together/alone from the odd ones; the mirror flips one; the last choice breaks a tie
function c2End(S: any) { const c = S.c || {}, v = (k: number) => c[k] === 'a' ? 1 : c[k] === 'b' ? -1 : 0; let h = v(2) + v(4) + v(6) + v(8), t = v(1) + v(3) + v(5) + v(7);
  if (S.m === 'h') h = -h; if (S.m === 't') t = -t; const tie = c[9] === 'b' ? -1 : 1; if (!h) h = tie; if (!t) t = tie; return h > 0 ? (t > 0 ? 1 : 2) : (t > 0 ? 3 : 4); }
const CAMP: any[] = [null,
  { name: 'Дядько Толік', av: 'pt55', r: 900, noise: 4, lvl: 0, coins: 150, items: ['pt:pt55'] },
  { name: 'Оксана Ігорівна', av: 'pt56', r: 1150, noise: 2.5, lvl: 0, coins: 200, items: ['dice:park'] },
  { name: 'Марко', av: 'pt57', r: 1400, noise: 1.3, lvl: 0, coins: 250, items: ['fx:smoke'] },
  { name: 'Рустам', av: 'pt58', r: 1700, noise: 0.6, lvl: 0, coins: 300, items: ['fx:rings', 'pt:pt58'] },
  { name: 'Галина Петрівна', av: 'pt59', r: 2100, noise: 0, lvl: 0, coins: 350, items: ['board:coupe'] },
  { name: 'Капітан Нугзар', av: 'pt60', r: 2700, noise: 0, lvl: 1, coins: 400, items: ['ck:sea', 'fx:sparkle'] },
  { name: 'Тінь', av: 'pt61', r: 3600, noise: 0, lvl: 2, coins: 500, items: ['board:shadow', 'pt:pt61'] },
  { name: 'Майстер', av: 'mask', r: 5200, noise: 0, lvl: 3, coins: 1000, items: ['ck:crown', 'dice:emerald', 'board:marblehall', 'fx:fireworks', 'pt:pt23'] },
  // 0.31.3: the secret chapter 9, opened by beating the Master — Vlad, the teacher who led you all the way to take the hall for himself
  { name: 'Влад', av: 'vladM', r: 6000, noise: 0, lvl: 3, coins: 1500, items: ['fx:confetti', 'av:vladM', 'av:pasha2'] }];
// 0.31.0: each chapter is three steps — a puzzle (1, judged on the site like the daily one), a short game against a minor opponent
// from a set position (2), and the boss (3). ach.cs = steps done in the current chapter (camp+1). Minor games: the player is white and moves first.
const CAMP_STEP_COINS = { 1: 30, 2: 50 };
const RACE = (w: number[], b: number[]) => { const B = new Array(24).fill(0); w.forEach((n, i) => { B[18 + i] = n; }); b.forEach((n, i) => { B[6 + i] = -n; }); return B; };
const BLOCK = (st: number) => { const B = new Array(24).fill(0); B[8] = st; const home = st === 3 ? [2, 2, 2, 2, 2, 2] : [2, 2, 2, 2, 2, 1]; home.forEach((n, i) => { B[18 + i] = n; }); [13, 14, 15, 16, 17].forEach((i) => { B[i] = -1; }); [6, 7, 9, 10, 11].forEach((i) => { B[i] = -2; }); return B; };
const EVEN = [2, 2, 3, 3, 3, 2];
const CAMP_MINI: any[] = [null,
  { name: 'Сусід Вітя', av: 'm5', board: () => RACE(EVEN, EVEN), noise: 3 },
  { name: 'Студент Денис', av: 'm8', board: () => RACE(EVEN, EVEN), t: 10, noise: 2 },
  { name: 'Офіціантка Іра', av: 'n6', board: () => BLOCK(3), noise: 1.5 },
  { name: 'Кальянщик Саша', av: 'm10', board: () => RACE([3, 3, 3, 2, 2, 2], EVEN), noise: 1 },
  { name: 'Пасажир з верхньої полиці', av: 'm3', board: () => RACE(EVEN, EVEN), t: 10, noise: .5 },
  { name: 'Юнга Гіві', av: 'm11', board: () => RACE(EVEN, EVEN), dbl: 'none', noise: 0 },
  { name: 'Охоронець', av: 'm12', board: () => BLOCK(4), noise: 0, lvl: 1 },
  { name: 'Учень Майстра', av: 'n10', board: () => RACE(EVEN, EVEN), t: 10, noise: 0, lvl: 3 },
  { name: 'Права рука Влада', av: 'm7', board: () => BLOCK(4), t: 20, noise: 0, lvl: 3 }];
// Kozel rating «Слава корчми» (0.183): points for a finished match; the rank never drops below its floor
const KZ_TIERS = [0, 100, 250, 450, 700, 1000, 1400, 1900];
function kzFloor(r: number) { let f = 0; for (const t of KZ_TIERS) if (r >= t) f = t; return f; }
function kzRate(R0: any, res: string, n: number, clean: boolean, fr: boolean) { const R = { r: 0, g: 0, w: 0, goat: 0, st: 0, bs: 0, pk: 0, h: '', ...(R0 || {}) }; const old = R.r | 0; let d = 0;
  if (res === 'win') { d = (n === 3 ? 26 : 22) + Math.min(15, (R.st | 0) * 5) + (clean ? 10 : 0); if (fr) d = Math.round(d * 1.5); R.w++; R.st++; R.bs = Math.max(R.bs | 0, R.st); }
  else if (res === 'mid') { d = 6; R.st = 0; }
  else { d = -(n === 3 ? 14 : 12); R.goat++; R.st = 0; }
  R.r = Math.max(kzFloor(old), old + d); R.g++; R.pk = Math.max(R.pk | 0, R.r); R.h = (String(R.h || '') + (res === 'win' ? 'W' : res === 'mid' ? 'M' : 'G')).slice(-10); R.at = Date.now();
  return { R, d: R.r - old }; }
// 1.63.0: rating history for the chart in the profile — the last 60 changes per game: [unix seconds, rating]
// 1.63.0: «Шлях сезону» — a free track for the month (Kyiv time): every finished game in any of the three games gives points
// (a win 3, any other end 1); each step gives coins or an item, claimed by hand; an item already owned gives coins instead
const SP_STEPS: any[] = [{ p: 4, c: 100 }, { p: 8, c: 150 }, { p: 12, i: 'kzd:kava' }, { p: 18, c: 200 }, { p: 24, c: 250 }, { p: 30, i: 'board:linen' }, { p: 38, c: 300 }, { p: 46, c: 350 },
  { p: 54, i: 'dice:onyx' }, { p: 64, c: 400 }, { p: 74, c: 450 }, { p: 84, i: 'ck:stone' }, { p: 96, c: 500 }, { p: 108, c: 600 }, { p: 120, i: 'kzt:terra' }];
const SP_DUP = 300;
const RK_T: any = { nd: [1000, 1204, 1456, 1756, 2104, 2500, 2944, 3436], kz: [0, 100, 250, 450, 700, 1000, 1400, 1900], dr: [0, 40, 120, 250, 450, 750, 1100] };
const RK_W: any = { nd: [0, { c: 150 }, { c: 250 }, { c: 300, i: 'dice:ruby' }, { c: 500 }, { c: 600, i: 'board:cobalt' }, { c: 1000 }, { c: 1500 }], kz: [0, { c: 100 }, { c: 200 }, { c: 300 }, { c: 400, i: 'kzt:rlomber' }, { c: 600 }, { c: 700, i: 'kzd:casino' }, { c: 1500 }], dr: [0, { c: 100 }, { c: 200 }, { c: 300, i: 'kzt:rwine' }, { c: 500 }, { c: 700, i: 'kzd:medieval' }, { c: 1500 }] };
function spRoll(A: any) { const s = ssId(); if (!A.sp || A.sp.s !== s) A.sp = { s, p: 0, cl: [] }; return A.sp; }
function spAdd(A: any, won: boolean) { try { const S = spRoll(A); A.sp = { ...S, p: (S.p | 0) + (won ? 3 : 1) }; } catch (_) { /* never block the game */ } }
function rhPush(A: any, k: string, r: number) { try { const H = { ...(A.rg || {}) }; const L = Array.isArray(H[k]) ? H[k].slice(-59) : []; L.push([Math.floor(Date.now() / 1000), Math.round(r)]); H[k] = L; A.rg = H; } catch (_) { /* never block the rating */ } }
const KZ_ACH: any = { first: 300, letter: 500, stop: 300, eggs: 400, clean5: 500, team: 400, streak5: 800, big40: 600 };
const SHOP_OPEN = Date.UTC(2026, 10, 7, 10, 0);   // accounts made before the shop opened get 3000 coins once, for the skins that became paid
// ---- daily gift (7-day streak) and quests of the day; quest progress is counted on the server in rate() ----
// 1.17.0 the calendar: five days of coins, day 6 — one deck out of four, day 7 — one table out of four. What is taken leaves the four, so in four weeks all of them are yours;
// then the next four come. The four are the first ones the player does not own, and are kept in ach.dpk so that they stay the same through the weeks
const CAL_POOL: any = { d: ['petryk', 'sea', 'lavanda', 'kava', 'train', 'vysh', 'classic', 'snig', 'mozaika', 'gunia', 'neon', 'myata', 'koza', 'ynight', 'gazeta', 'type', 'yteal', 'medieval', 'tsyrk', 'cosmos', 'casino'].map((k) => 'kzd:' + k), t: ['plum', 'wood', 'rtavern', 'vysh', 'rrustic', 'black', 'rlomber', 'koza', 'terra', 'night', 'wine', 'train', 'mozaika', 'rmarble', 'rleather', 'rwine'].map((k) => 'kzt:' + k) };
const calFour = (A: any, g: string): string[] => { const has = (id: string) => (A.owned || []).includes(id), L = (A.dpk || {})[g]; return Array.isArray(L) && L.some((id: string) => !has(id)) ? L : CAL_POOL[g].filter((id: string) => shopPrice(id) > 0 && !has(id)).slice(0, 4); };
const calView = (A: any) => { const o: any = {}; for (const g of ['d', 't']) o[g] = calFour(A, g).map((id) => ({ id, own: (A.owned || []).includes(id) ? 1 : 0 })); return o; };
const DAILY = [150, 200, 250, 300, 400, 500, 1000];   // 1.10.0: the daily reward is the steady way in (3 000 a full week)
// 0.56: the challenge of the day — one harder task with a bigger prize, the same for everyone on a Kyiv day
const CHALS: any[] = [{ k: 'c_mars', ev: 'mars', n: 1, r: 200, ch: 1 }, { k: 'c_human2', ev: 'human', n: 2, r: 150, ch: 1 }, { k: 'c_win3', ev: 'win', n: 3, r: 150, ch: 1 }, { k: 'c_game6', ev: 'game', n: 6, r: 120, ch: 1 }];
function chalId(day: string) { let h = 7; for (const ch of day) h = (h * 131 + ch.charCodeAt(0)) >>> 0; const used = new Set(questIds(day).map((k) => QUESTS.find((q) => q.k === k)?.ev));
  for (let i = 0; i < CHALS.length; i++) { const C = CHALS[(h + i) % CHALS.length]; if (!used.has(C.ev)) return C.k; } return CHALS[h % CHALS.length].k; }
const QUESTS: any[] = [{ k: 'play2', ev: 'game', n: 2, r: 40 }, { k: 'play4', ev: 'game', n: 4, r: 70 }, { k: 'win1', ev: 'win', n: 1, r: 50 }, { k: 'win3', ev: 'win', n: 3, r: 100 }, { k: 'human1', ev: 'human', n: 1, r: 60 }, { k: 'mars1', ev: 'mars', n: 1, r: 100 }];
function questIds(day: string) { let h = 0; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const L = QUESTS.map((q) => q.k); const out: string[] = []; while (out.length < 3) { h = (h * 1103515245 + 12345) >>> 0; const k = L[h % L.length]; if (!out.includes(k)) out.push(k); } return out; }
function questState(A: any, day: string) { const q = A.q && A.q.d === day ? A.q : { d: day, p: {}, got: [] }; return q; }
function questTick(A: any, ev: Record<string, number>) { const day = kyivDay(); const q = questState(A, day); for (const k in ev) q.p[k] = (q.p[k] || 0) + ev[k]; A.q = q;
  const w = wqState(A); for (const k in ev) w.p[k] = (w.p[k] || 0) + ev[k]; A.wq = w; }
// ===== 0.57: weekly quests (3 a week, one may be swapped once a day), player level 1–50, titles =====
const WQ: any[] = [{ k: 'w_game15', ev: 'game', n: 15, r: 250 }, { k: 'w_game25', ev: 'game', n: 25, r: 400 }, { k: 'w_win8', ev: 'win', n: 8, r: 300 }, { k: 'w_win15', ev: 'win', n: 15, r: 500 },
  { k: 'w_human5', ev: 'human', n: 5, r: 300 }, { k: 'w_human10', ev: 'human', n: 10, r: 500 }, { k: 'w_mars2', ev: 'mars', n: 2, r: 300 }, { k: 'w_mars4', ev: 'mars', n: 4, r: 500 }];
function weekKey(t = Date.now()) { const d = new Date(t + 2 * 3600e3); const wd = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - wd)).toISOString().slice(0, 10); }
function wqPick(w: string) { let h = 11; for (const ch of w) h = (h * 131 + ch.charCodeAt(0)) >>> 0; const out: string[] = [], evs = new Set(); for (let i = 0; out.length < 3 && i < 40; i++) { const Q = WQ[(h + i * 5) % WQ.length]; if (!evs.has(Q.ev)) { evs.add(Q.ev); out.push(Q.k); } } return out; }
function wqState(A: any) { const w = weekKey(); return A.wq && A.wq.w === w ? A.wq : { w, ids: wqPick(w), p: {}, got: [], rr: '' }; }
function lvXp(P: any, A: any) { return (P?.played | 0) * 10 + (P?.won | 0) * 15 + Object.keys(A.ach2 || {}).length * 40 + (A.pz?.n | 0) * 8 + (A.camp | 0) * 30 + (A.stc | 0) * 20 + (A.dmax | 0) * 10; }
function lvOf(xp: number) { let L = 1, need = 100; while (L < 50 && xp >= need) { xp -= need; L++; need = 100 + 20 * (L - 1); } return L; }
const prevDay = (day: string) => kyivDay(new Date(day + 'T12:00:00Z').getTime() - 864e5 - 2 * 3600e3 + 3600e3);
// ---- admin: only the account registered with the login nickname below (checked by its auth email, which never changes) ----
const ADMIN_NICKS = ['ka1p3r'];
function nickEmail(n: string) { const bytes = new TextEncoder().encode(n.trim().toLowerCase()); let bits = ''; for (const x of bytes) bits += x.toString(2).padStart(8, '0');
  const A = 'abcdefghijklmnopqrstuvwxyz234567'; let out = ''; for (let i = 0; i < bits.length; i += 5) out += A[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; return 'u' + out + '@nardy.invalid'; }
// how a ghost plays: weaker players make more random moves (the engine at noise 0 is the strongest bot)
const ghostNoise = (sk: number) => sk < 750 ? 6 : sk < 950 ? 4 : sk < 1200 ? 2.5 : sk < 1500 ? 1.3 : sk < 1850 ? 0.6 : sk < 2200 ? 0.25 : 0;
// 0.26.1: above that the engine itself gets stronger: 1 = sees both sides, 2 = + a look ahead, 3 = a deeper look ahead
const ghostLvl = (sk: number) => sk >= 5000 ? 3 : sk >= 4000 ? 2 : sk >= 2700 ? 1 : 0;
// ---- password recovery: the login nickname → the account; the code goes to the Telegram linked to it ----
async function userByNick(db: any, nick: string) {
  const em = nickEmail(nick);
  for (let page = 1; page <= 10; page++) { const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 }); const us = data?.users || [];
    const u = us.find((x: any) => String(x.email || '').toLowerCase() === em); if (u) return u; if (us.length < 1000) break; }
  const { data: pr } = await db.from('profiles').select('id').ilike('name', nick.replace(/[%_\\]/g, (c: string) => '\\' + c)).limit(2);
  if (pr && pr.length === 1) { const { data } = await db.auth.admin.getUserById(pr[0].id); const u = data?.user; if (u && !u.is_anonymous && /@nardy\.invalid$/.test(u.email || '')) return u; }
  return null; }
// rank tiers (same table as the site): 8 tiers × 6 steps from 1000
const RANK_TH = (() => { const a = [1000]; for (let ti = 0; ti < 7; ti++) for (let k = 0; k < 6; k++) a.push(a[a.length - 1] + 34 + 8 * ti); return a; })();
const rankTier = (r: number) => { let i = 0; for (let t = 1; t < 8; t++) if (r >= RANK_TH[t * 6]) i = t; return i; };
const rndTok = (n: number) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, (x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); };
const ADMIN_EMAILS = new Set(ADMIN_NICKS.map(nickEmail));
const isAdminUser = (u: any) => !!u && !u.is_anonymous && ADMIN_EMAILS.has(String(u.email || '').toLowerCase());
const kyivDay = (t = Date.now()) => new Date(t + 2 * 3600e3).toISOString().slice(0, 10);
// 0.65: evening prime time — 21:00–22:00 Kyiv every day: coins ×2 and the arena (points for every full game, top 3 get prizes)
const kyivHour = (t = Date.now()) => (new Date(t).getUTCHours() + 2) % 24;
const primeOn = (t = Date.now()) => kyivHour(t) === 21;
const AR_PRIZE = [500, 300, 200], AR_PLAY = 100, AR_MIN = 3;
// 1.73.0: «your daily reward is waiting»: once a day between 18:00 and 21:00 Kyiv time, to people who linked Telegram (or allowed web push) and did not press /stop.
// Only twice after a visit: the next evening and the third one, then silence; never to somebody who was here today
const kyivH = (t = Date.now()) => { try { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kiev', hour: '2-digit', hour12: false }).format(new Date(t))) % 24; } catch (_) { return (new Date(t).getUTCHours() + 2) % 24; } };
function remPlan(A: any, day: string) { if (A.noRem) return null; const days = (Array.isArray(A.days) ? A.days : []).filter((x: any) => /^\d{4}-\d\d-\d\d$/.test(String(x))).sort(); const last = days[days.length - 1] || '', D = A.daily || { d: '', s: 0 };
  if (!last || last >= day || D.d === day) return null; const y = prevDay(day), k = last === y ? 'd1' : last === prevDay(prevDay(y)) ? 'd3' : ''; if (!k) return null;
  const s = D.d === y ? ((D.s | 0) % 7) + 1 : 1; return { k, s }; }
function remText(k: string, s: number, lg: string) { const uk = lg !== 'en' && lg !== 'ru', ru = lg === 'ru', T = (a: string, b: string, c: string) => uk ? a : ru ? c : b;
  const pz = (x: number) => x === 6 ? T('колода карт на вибір', 'a card deck of your choice', 'колода карт на выбор') : x === 7 ? T('стіл на вибір', 'a table of your choice', 'стол на выбор') : '+' + DAILY[x - 1] + T(' монет', ' coins', ' монет'); const nx = (s % 7) + 1;
  return { t: k === 'd3' ? T('Твоє місце за столом вільне', 'Your seat at the table is free', 'Твоё место за столом свободно') : s > 1 ? T('День ' + s + ' з 7: нагорода чекає', 'Day ' + s + ' of 7: your reward is waiting', 'День ' + s + ' из 7: награда ждёт') : T('Щоденна нагорода чекає', 'Your daily reward is waiting', 'Ежедневная награда ждёт'),
    b: T('Сьогодні: ', 'Today: ', 'Сегодня: ') + pz(s) + '. ' + (k === 'd3' ? T('Одна партія займе кілька хвилин.', 'One game takes a few minutes.', 'Одна партия займёт несколько минут.') : T('А завтра: ', 'Tomorrow: ', 'А завтра: ') + pz(nx) + '.'), btn: T('Забрати', 'Claim', 'Забрать'), off: T('Не нагадувати: /stop', 'No reminders: /stop', 'Не напоминать: /stop') }; }
async function remTick(db: any, dry: boolean) { const day = kyivDay(), h = kyivH(), out: any = { h, d1: 0, d3: 0, off: 0, sent: 0 }; if (!dry && (h < 18 || h > 20)) return out;
  const F = (await lgFile(db, 'rem_sent.json')) || {}; out.done = F[day] ? 1 : 0; if (!dry) { if (F[day]) return out; await lgSave(db, 'rem_sent.json', { [day]: Date.now() }); }
  const { data: R1 } = await db.from('profiles').select('id,ach').not('ach->tg', 'is', null).limit(5000); const { data: R2 } = await db.from('profiles').select('id,ach').not('ach->push', 'is', null).limit(5000);
  const seen = new Set(), RR = [...(R1 || []), ...(R2 || [])].filter((r: any) => !seen.has(r.id) && seen.add(r.id)); if (!dry) await priv(db, RR);
  for (const r of RR) { const A = r.ach || {}; if (A.noRem) { out.off++; continue; } const P = remPlan(A, day); if (!P) continue; out[P.k]++; if (dry) continue; const M = remText(P.k, P.s, A.lang || 'uk');
    if (A.tg) out.sent += await tgTell(A.tg, '<b>' + M.t + '</b>\n' + M.b + '\n\n<i>' + M.off + '</i>', M.btn, 'gift'); else if (A.push) out.sent += await pushTo(db, [r], { title: M.t, body: M.b, tag: 'rem-' + day, url: '/?gift=1' }); }
  return out; }
// activity: the days a player was here (last 60) and games per day (last 60), kept in the profile for the admin statistics
const SK_M: [number, number][] = [[3, 50], [7, 150], [14, 300], [30, 700], [60, 1500]];
function skInfo(A: any) { const S = new Set<string>(); (Array.isArray(A.gd) ? A.gd : []).forEach((x: any) => { if (x && ((x.h | 0) + (x.b | 0)) > 0) S.add(x.d); });
  if (A.pz?.day) S.add(A.pz.day); if (A.pz?.last) S.add(A.pz.last);
  const sh = (d: string, n: number) => new Date(new Date(d + 'T12:00:00Z').getTime() + n * 864e5).toISOString().slice(0, 10);
  const today = kyivDay(); let d = S.has(today) ? today : sh(today, -1), n = 0; while (S.has(d)) { n++; d = sh(d, -1); } return { n, start: n ? sh(d, 1) : null }; }
function markDay(A: any, field: string, day = kyivDay()) { const L: string[] = Array.isArray(A[field]) ? A[field] : []; if (!L.includes(day)) L.push(day); A[field] = L.slice(-60); }
// 1.24.0: finished games by day and mode, for the admin page (nardy is counted by markGame)
function markMode(A: any, k: 'kz' | 'dr') { const d = kyivDay(), L: any[] = Array.isArray(A.gm) ? A.gm : []; let e = L.find((x) => x.d === d); if (!e) { e = { d }; L.push(e); } e[k] = (e[k] | 0) + 1; A.gm = L.slice(-31); }
function markGame(A: any, human: boolean, day = kyivDay()) { const L: any[] = Array.isArray(A.gd) ? A.gd : []; let e = L.find((x) => x.d === day); if (!e) { e = { d: day, h: 0, b: 0 }; L.push(e); } if (human) e.h++; else e.b++; A.gd = L.slice(-60); markDay(A, 'days', day); }

// ---- web push (RFC 8030/8291/8292) with WebCrypto only: VAPID keys are made once and kept in a private storage bucket ----
const b64u = (u8: Uint8Array) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ub64 = (s: string) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const te = new TextEncoder();
async function hmac(key: Uint8Array, data: Uint8Array) { const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }
let VAPID: any = null;
async function vapid(db: any) {
  if (VAPID) return VAPID;
  try { await db.storage.createBucket('srv', { public: false }); } catch (_) {}
  const dl = await db.storage.from('srv').download('vapid.json');
  let j: any = null; if (dl.data) { try { j = JSON.parse(await dl.data.text()); } catch (_) {} }
  if (!j) { const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    j = { priv: await crypto.subtle.exportKey('jwk', kp.privateKey), pub: b64u(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey))) };
    await db.storage.from('srv').upload('vapid.json', new Blob([JSON.stringify(j)], { type: 'application/json' }), { upsert: true }); }
  const key = await crypto.subtle.importKey('jwk', j.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  VAPID = { key, pub: j.pub }; return VAPID; }
async function vapidJwt(V: any, endpoint: string) {
  const aud = new URL(endpoint).origin, h = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), p = b64u(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:nardy@nardy.invalid' })));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, V.key, te.encode(h + '.' + p))); return h + '.' + p + '.' + b64u(sig); }
async function encrypt(sub: any, payload: Uint8Array) {
  const ua = ub64(sub.keys.p256dh), auth = ub64(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']); const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const prkKey = await hmac(auth, ecdh), ikm = await hmac(prkKey, cat(te.encode('WebPush: info\0'), ua, asPub, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16)), prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(te.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16), nonce = (await hmac(prk, cat(te.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, cat(payload, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); return cat(salt, rs, new Uint8Array([65]), asPub, ct); }
async function pushOne(db: any, sub: any, msg: any) { const V = await vapid(db); const body = await encrypt(sub, te.encode(JSON.stringify(msg)));
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { Authorization: 'vapid t=' + (await vapidJwt(V, sub.endpoint)) + ', k=' + V.pub, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high' }, body });
  return r.status; }
// 1.46.0: the Telegram number, push subscriptions and the admin log live in profile_priv, which browsers cannot read. A database trigger moves
// them there on every save and leaves a mark (1) in ach; priv() puts the real values back into rows the server has just read
async function priv(db: any, rows: any[]) { const L = (rows || []).filter((r: any) => r && r.id && r.ach && (r.ach.tg === 1 || r.ach.push === 1 || r.ach.alog === 1));
  for (let i = 0; i < L.length; i += 200) { const part = L.slice(i, i + 200); const { data } = await db.from('profile_priv').select('id,tg,push,alog').in('id', part.map((r: any) => r.id)); const M = new Map((data || []).map((x: any) => [x.id, x]));
    for (const r of part) { const x: any = M.get(r.id) || {}; r.ach = { ...r.ach }; for (const k of ['tg', 'push', 'alog']) if (r.ach[k] === 1) { if (x[k]) r.ach[k] = x[k]; else delete r.ach[k]; } } }
  return rows; }
const tgOwners = async (db: any, tg: any) => { const { data, error } = await db.from('profile_priv').select('id').eq('tg', String(tg)).limit(3); if (error) { const o = await db.from('profiles').select('id').eq('ach->>tg', String(tg)).limit(3); return (o.data || []) as any[]; } return (data || []) as any[]; };
// send to a list of profiles; subscriptions that are gone (404/410) are dropped
async function pushTo(db: any, rows: any[], msg: any) { let sent = 0; await priv(db, rows);
  for (const r of rows) { const A = { ...(r.ach || {}) }; const L = Array.isArray(A.push) ? A.push : []; if (!L.length) continue; const keep: any[] = [];
    for (const sub of L) { try { const st = await pushOne(db, sub, msg); if (st === 404 || st === 410) continue; if (st < 300) sent++; } catch (_) {} keep.push(sub); }
    if (keep.length !== L.length) { A.push = keep; await db.from('profiles').update({ ach: A }).eq('id', r.id); } }
  return sent; }
// the weekend tournament reminders: Saturday 12:00 (everyone), 17:00 and 17:50 (signed up), Sunday 17:50 play-off (signed up) — Kyiv time
const KYIV_OFF = 2 * 3600e3;
function pushEvents(now: number) {
  const E = TR.tourEvent(now); const ev: any[] = []; if (!E) return ev;
  const hm = (t: number) => new Date(t + KYIV_OFF).toISOString().slice(11, 16);
  const dayUk = (t: number) => ['у неділю', 'у понеділок', 'у вівторок', 'у середу', 'у четвер', 'у п’ятницю', 'у суботу'][new Date(t + KYIV_OFF).getUTCDay()];
  const dayEn = (t: number) => ['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday'][new Date(t + KYIV_OFF).getUTCDay()];
  const win = (from: number, len: number) => now >= from && now < from + len;
  if (E.moved && now < E.gAt - 60 * TR.MIN && now >= E.gAt - 24 * 3600e3) ev.push({ id: 'moved-' + E.id, who: 'reg', uk: ['Турнір перенесено', 'Групи ' + dayUk(E.gAt) + ' о ' + hm(E.gAt) + ', плей-оф о ' + hm(E.pAt) + '. Ваш запис зберігається.'], en: ['The tournament has moved', 'Groups ' + dayEn(E.gAt) + ' at ' + hm(E.gAt) + ', play-off at ' + hm(E.pAt) + '. You are still signed up.'] });
  if (win(E.gAt - 6 * 3600e3, 40 * TR.MIN)) ev.push({ id: 'day-' + E.id, who: 'all', uk: ['Сьогодні турнір вихідного дня', 'О ' + hm(E.gAt) + ' — групи. Запис ще відкритий, заходьте!'], en: ['Weekend tournament today', 'Groups at ' + hm(E.gAt) + '. Sign-up is still open!'] });
  if (win(E.gAt - 60 * TR.MIN, 40 * TR.MIN)) ev.push({ id: 'h1-' + E.id, who: 'reg', uk: ['Турнір через годину', 'Групи стартують о ' + hm(E.gAt) + ' — ви записані.'], en: ['Tournament in an hour', 'Groups start at ' + hm(E.gAt) + ' — you are signed up.'] });
  if (win(E.gAt - 10 * TR.MIN, 30 * TR.MIN)) ev.push({ id: 'g-' + E.id, who: 'reg', uk: ['Турнір починається!', 'Ваша група вже чекає — відкрийте турнір і грайте перший матч.'], en: ['The tournament is starting!', 'Your group is waiting — open the tournament and play your first match.'] });
  if (win(E.pAt - 10 * TR.MIN, 30 * TR.MIN)) ev.push({ id: 'p-' + E.id, who: 'reg', uk: ['Плей-оф починається', 'О ' + hm(E.pAt) + ' — чвертьфінали. Якщо ви вийшли з групи — заходьте!'], en: ['The play-off is starting', 'Quarter-finals at ' + hm(E.pAt) + '. If you got through your group, come in!'] });
  if (E.fmt === 'cs' && win(E.drawAt, 40 * TR.MIN)) ev.push({ id: 'draw-' + E.id, who: 'reg', uk: ['Жеребкування готове', 'Перший раунд — у суботу о ' + hm(E.gAt) + '. Відкрийте турнір: там ваш суперник.'], en: ['The draw is out', 'Round 1 is on Saturday at ' + hm(E.gAt) + '. Open the tournament to see your opponent.'] });
  if (E.fmt === 'cs') { const fx: any = [[/Запис ще відкритий, заходьте!/g, 'Перші пари вже відомі — відкрийте турнір.'], [/Sign-up is still open!/g, 'The first pairs are out — open the tournament.'], [/Групи стартують/g, 'Швейцарська система стартує'], [/Групи /g, 'Швейцарська система '], [/— групи\./g, '— швейцарська система.'], [/Ваша група вже чекає — відкрийте турнір і грайте перший матч\./g, 'Перший раунд уже чекає — відкрийте турнір і грайте.'], [/— чвертьфінали\. Якщо ви вийшли з групи/g, '— плей-оф (верхня й нижня сітки). Якщо ви пройшли швейцарку'],
      [/Groups start/g, 'The Swiss stage starts'], [/Groups at/g, 'The Swiss stage at'], [/Groups /g, 'The Swiss stage '], [/Your group is waiting/g, 'Round 1 is waiting'], [/Quarter-finals at/g, 'The play-off (upper and lower brackets) at']];
    ev.forEach((e: any) => { for (const L of ['uk', 'en']) e[L] = e[L].map((x: string) => fx.reduce((t: string, [re, to]: any) => t.replace(re, to), x)); }); }
  return ev; }

// ---- Telegram Mini App login ----
// The Mini App gets a signed initData string from Telegram. Telegram signs it with its own Ed25519 key, so we can
// check it with just the bot's id (no bot token on the server). If TG_BOT_TOKEN is set, the HMAC hash is accepted too.
const TG_BOT_ID = 9048788159, TG_BOT_ID2 = 9066656046;
// 1.41.0: the move to a new bot. Both work side by side: the old token is TG_BOT_TOKEN, the new one TG_BOT_TOKEN_NEW (Supabase secrets).
// A sign-in signed for either is good (Telegram ids are the same in both). TG_MOVED=true makes the new bot the main one.
const TG_MOVED = true;
const TG_OLD_NAME = 'dovgi_nardy_bot', TG_NEW_NAME = 'kubyk_kozyr_bot';
const tgEnv = (k: string) => String((globalThis as any).Deno?.env.get(k) || '').trim();
const tgOldTok = () => tgEnv('TG_BOT_TOKEN'), tgNewTok = () => tgEnv('TG_BOT_TOKEN_NEW');
const tgLive = () => TG_MOVED && !!tgNewTok();
const tgToks = () => (tgLive() ? [tgNewTok(), tgOldTok()] : [tgOldTok(), tgNewTok()]).filter(Boolean);
const tgName = () => tgLive() ? TG_NEW_NAME : TG_OLD_NAME;
const TG_PUB = 'e7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d';
const hex2u8 = (h: string) => new Uint8Array(h.match(/../g)!.map((x) => parseInt(x, 16)));
async function tgVerify(initData: string, pubHex = TG_PUB, botIds: any[] = [TG_BOT_ID, TG_BOT_ID2, ...tgToks().map((x) => x.split(':')[0])]): Promise<any | null> {
  const P = new URLSearchParams(initData); const hash = P.get('hash') || '', sig = P.get('signature') || '';
  const pairs: string[] = []; P.forEach((v, k) => { if (k !== 'hash' && k !== 'signature') pairs.push(k + '=' + v); }); pairs.sort();
  const enc = new TextEncoder(); let ok = false;
  if (sig) { try { const key = await crypto.subtle.importKey('raw', hex2u8(pubHex), { name: 'Ed25519' }, false, ['verify']);
    for (const id of new Set(botIds.map(String))) { ok = await crypto.subtle.verify('Ed25519', key, ub64(sig), enc.encode(id + ':WebAppData\n' + pairs.join('\n'))); if (ok) break; } } catch (_) { ok = false; } }
  for (const tok of tgToks()) if (!ok && hash) { const sk = await hmac(enc.encode('WebAppData'), enc.encode(tok));
    const h = Array.from(await hmac(sk, enc.encode([...pairs].join('\n')))).map((b) => b.toString(16).padStart(2, '0')).join(''); ok = h === hash; }
  if (!ok) return null;
  const at = +(P.get('auth_date') || 0); if (!at || Date.now() / 1000 - at > 86400) return null;
  try { return JSON.parse(P.get('user') || 'null'); } catch (_) { return null; }
}

// "Log in with Telegram" button on the website: Telegram signs these fields with SHA256(bot token), so it needs TG_BOT_TOKEN.
async function tgWidgetVerify(d: any): Promise<any | null> {
  if (!d || !d.hash || !d.id) return null; let good = false;
  const pairs = Object.keys(d).filter((k) => k !== 'hash' && d[k] != null && d[k] !== '').sort().map((k) => k + '=' + d[k]);
  for (const tok of tgToks()) { const sk = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tok)));
  const h = Array.from(await hmac(sk, new TextEncoder().encode(pairs.join('\n')))).map((b) => b.toString(16).padStart(2, '0')).join('');
  if (h === String(d.hash)) { good = true; break; } }
  if (!good) return null; if (Date.now() / 1000 - (+d.auth_date || 0) > 86400) return null;
  return { id: d.id, first_name: d.first_name, last_name: d.last_name, username: d.username, language_code: '' };
}
// 1.50.0: ties a Telegram user to an account. The account Telegram itself made (tg-<id>) gives the link up to the nickname account of the same person; a link to another nickname account stays
async function tgAttach(db: any, uid: string, tid: any): Promise<any> {
  const own: any[] = []; for (const x of await tgOwners(db, tid)) { if (x.id === uid) continue; const { data: u } = await db.auth.admin.getUserById(x.id); if (u?.user?.email === 'tg-' + tid + '@telegram.invalid') own.push(x); else return { error: 'tg_taken' }; }
  const { data: p } = await db.from('profiles').select('ach').eq('id', uid).maybeSingle(); if (!p) return { error: 'no_profile' };
  for (const x of own) { const { data: o } = await db.from('profiles').select('ach').eq('id', x.id).maybeSingle(); if (o) { const B = { ...(o.ach || {}), tgb: 1 }; delete B.tg; await db.from('profiles').update({ ach: B }).eq('id', x.id); } }
  const { error } = await db.from('profiles').update({ ach: { ...(p.ach || {}), tg: String(tid) } }).eq('id', uid); return error ? { error: 'db' } : { ok: true, tg: String(tid), moved: own.length }; }
// one account per Telegram user: a nickname account the player linked (ach.tg), otherwise tg-<id>@telegram.invalid
// 1.53.0: coins paid for ads (ach.adc) are spent first and never count for the referral program: watching ads gives nothing to the inviter
function adOff(A: any, price: number) { const x = Math.min(A.adc | 0, price); if (x > 0) A.adc = (A.adc | 0) - x; return price - Math.max(0, x); }
async function tgSession(db: any, tu: any) {
  const linked = await tgOwners(db, tu.id);
  let email = 'tg-' + tu.id + '@telegram.invalid', isNew = false;
  if (linked && linked.length) { let best = ''; for (const x of linked) { const { data: u } = await db.auth.admin.getUserById(x.id); const e = u?.user?.email || ''; if (e && (!best || best === email)) best = e; } if (best) email = best; }   // the nickname account goes before the one Telegram made
  else { const cr = await db.auth.admin.createUser({ email, email_confirm: true, user_metadata: { tg: tu.id } }); isNew = !cr.error; }
  const { data: L, error } = await db.auth.admin.generateLink({ type: 'magiclink', email }); if (error || !L?.properties?.hashed_token) return null;
  return { ok: true, token_hash: L.properties.hashed_token, isNew, tg: { id: tu.id, first: tu.first_name || '', last: tu.last_name || '', username: tu.username || '', lang: tu.language_code || '' } };
}
// 1.45.0: the friend program. A month's level depends on what the invited friends DO, not on how many there are:
// a = active friends (5+ finished games this month), g = games of all friends; p = percent of the coins they spent in the shop
const PRT = [{ a: 1, g: 0, p: 5 }, { a: 5, g: 100, p: 10 }, { a: 15, g: 500, p: 15 }], PRT_ACT = 5, PRT_CAP = 10000, PRT_GOLD = 'ck:kolo', PRT_LAST = '2026-12';
// 1.47.0: the ranks: referral coins earned in all. What can be exchanged: k key, lv rank, c price, n coins. Vouchers are added by the admin
const REFR = [0, 300, 1500, 5000, 15000], refLv = (e: number) => { let l = 0; REFR.forEach((x, i) => { if (e >= x) l = i + 1; }); return l; };
const REFX: any = { c1: { lv: 1, c: 50, n: 250 }, c2: { lv: 1, c: 300, n: 1800 }, k_ck: { lv: 2, c: 400, it: 'ck:kolo' }, k_dice: { lv: 2, c: 400, it: 'dice:kolo' }, k_kzt: { lv: 2, c: 700, it: 'kzt:kolo' }, k_kzd: { lv: 3, c: 900, it: 'kzd:kolo' }, k_board: { lv: 3, c: 1200, it: 'board:kolo' }, epic: { lv: 2, c: 500 }, leg: { lv: 4, c: 1500 } };
const prtLv = (a: number, g: number) => { let l = 0; PRT.forEach((x, i) => { if (a >= x.a && g >= x.g) l = i + 1; }); return l; };
const prtSum = (rows: any[]) => { const a = rows.filter((x) => (x.g | 0) >= PRT_ACT).length, g = rows.reduce((n, x) => n + (x.g | 0), 0), sp = rows.reduce((n, x) => n + (x.sp | 0), 0), lv = prtLv(a, g); return { a, g, sp, lv, pay: lv ? Math.min(PRT_CAP, Math.floor(sp * PRT[lv - 1].p / 100)) : 0 }; };
const GIFT5 = ['board:rosewood', 'ck:retro', 'dice:ruby', 'kzd:karpaty', 'kzt:cobalt'];   // 1.16.0: one of these for an account (the site shows the same five)
const TG_BONUS = 500, TG_FRAME = 'frame:tg';
// 1.3.6: coins for a watched ad (Playgama rewarded ad in the Playgama build, Adsgram in the Telegram Mini App): a few a day
// 1.14.0: how many ads were really shown: one line a day in ach.adl {d, r: rewarded, i: between games, n: no ad to give, s: tg|pg}
function adNote(A: any, k: string, src: string) { const d = kyivDay(); const L = Array.isArray(A.adl) ? A.adl.slice(-29) : []; let x = L.find((e: any) => e.d === d && e.s === src); if (!x) { x = { d, s: src }; L.push(x); } x[k] = Math.min(999, (x[k] | 0) + 1); A.adl = L; }
// 1.18.0: three ads a day pay 500–1000 coins each, the fourth is a chance: 25% for a thing from the «Cinema» set (not sold anywhere), otherwise 1000 coins.
// Five misses in a row make the sixth certain; no repeats; with the whole set the fourth pays 1500
// 1.28.0: six ads a day, the third and the sixth are the chances; three sets («Cinema», «Vinyl», «Arcade») — fifteen things
const KINO = ['kino', 'vinyl', 'arkada'].flatMap((k) => ['board', 'ck', 'dice', 'kzd', 'kzt'].map((c) => c + ':' + k)), KINO_P = 25, KINO_SURE = 5, ADR_MAX = 6, ADR_SK = [3, 6];

// ---- CrazyGames accounts: the SDK gives a signed token (RS256); we check it with CrazyGames' public key and sign the player in ----
let cgKey: any = null, cgKeyAt = 0;
async function cgPublicKey() { if (cgKey && Date.now() - cgKeyAt < 3600e3) return cgKey;
  const r = await fetch('https://sdk.crazygames.com/publicKey.json'); const j = await r.json(); const pem = String(j.publicKey || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)); cgKey = await crypto.subtle.importKey('spki', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']); cgKeyAt = Date.now(); return cgKey; }
const b64d = (x: string) => Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((x.length + 3) % 4)), (c) => c.charCodeAt(0));
async function cgVerify(tok: string): Promise<any | null> { try { const [h, p, sg] = String(tok || '').split('.'); if (!h || !p || !sg) return null;
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', await cgPublicKey(), b64d(sg), new TextEncoder().encode(h + '.' + p)); if (!ok) return null;
    const c = JSON.parse(new TextDecoder().decode(b64d(p))); if (c.exp && c.exp * 1000 < Date.now()) return null;
    const gid = (globalThis as any).Deno?.env.get('CG_GAME_ID') || ''; if (gid && String(c.gameId || '') !== gid) return null;
    return c.userId ? c : null; } catch (_) { return null; } }
// one account per CrazyGames user: cg-<userId>@crazygames.invalid, the CrazyGames id kept in ach.cg
async function cgSession(db: any, cu: any) {
  const id = String(cu.userId).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64); const email = 'cg-' + id.toLowerCase() + '@crazygames.invalid'; let isNew = false;
  const { data: linked } = await db.from('profiles').select('id').eq('ach->>cg', id).limit(1);
  if (!(linked && linked.length)) { const cr = await db.auth.admin.createUser({ email, email_confirm: true, user_metadata: { cg: id } }); isNew = !cr.error; }
  const { data: L, error } = await db.auth.admin.generateLink({ type: 'magiclink', email }); if (error || !L?.properties?.hashed_token) return null;
  return { ok: true, token_hash: L.properties.hashed_token, isNew, cg: { id, name: String(cu.username || '').slice(0, 30) } }; }

// ---- the Telegram bot itself (needs TG_BOT_TOKEN): answers /start with a "Play" button; set up from Admin → Tools ----
const SITE = 'https://kubyk-kozyr.com/';
const tgTok = () => tgToks()[0] || '';
async function tgApi(method: string, body: any, tok = '') {
  const go = async (k: string) => { const r = await fetch('https://api.telegram.org/bot' + k + '/' + method, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return await r.json().catch(() => ({ ok: false })); };
  const r = await go(tok || tgTok()); if (tok || !tgLive() || r?.ok || !method.startsWith('send')) return r;
  // a player who has not opened the new bot yet: the new one may not write first, so the old one does (not when the player blocked the new one)
  return tgOldTok() && !/blocked/.test(String(r?.description || '')) ? await go(tgOldTok()) : r;
}
async function tgHookSecret(tok = tgTok()) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nardy-hook:' + tok))); return Array.from(h.slice(0, 24)).map((b) => b.toString(16).padStart(2, '0')).join(''); }
const TG_TXT: any = {
  uk: { hi: (n: string) => `Привіт${n ? ', ' + n : ''}! 🎲\n\n<b>Кубик і Козир</b> — довгі нарди та карткові «Козел» і «Дурень». Грай з друзями за посиланням, із суперниками за рейтингом або з ботом.\n\n🎁 За вхід через Telegram — <b>+500 монет</b>.`,
        play: '🎲 Грати', invite: '👥 Запросити друга', inviteText: 'Зіграймо в «Кубик і Козир»!',
        help: 'Натисни «Грати», щоб відкрити гру.', menu: 'Грати',
        desc: 'Кубик і Козир: довгі нарди та карткові «Козел» і «Дурень». Грай з другом за посиланням, із суперниками за рейтингом або з ботом. Натисни «Грати» і грай просто в Telegram.',
        short: 'Довгі нарди, Козел і Дурень онлайн. Грай з друзями просто в Telegram.' },
  en: { hi: (n: string) => `Hi${n ? ', ' + n : ''}! 🎲\n\n<b>Кубик і Козир</b> — long nardy and the card games Kozel and Durak. Play friends by link, opponents by rating or a bot.\n\n🎁 Signing in with Telegram gives <b>+500 coins</b>.`,
        play: '🎲 Play', invite: '👥 Invite a friend', inviteText: 'Let’s play Кубик і Козир!',
        help: 'Tap “Play” to open the game.', menu: 'Play',
        desc: 'Кубик і Козир: long nardy and the card games Kozel and Durak. Play friends by link, opponents by rating or a bot. Tap “Play” and play right in Telegram.',
        short: 'Long nardy, Kozel and Durak online. Play with friends right in Telegram.' },
};
// a message from the bot with one button that opens the Mini App (startapp = where to go: g-<game>, tour, …)
async function tgTell(chat: any, text: string, btn: string, start = '') {
  if (!chat || !tgTok()) return 0; const url = 'https://t.me/' + tgName() + (start ? '?startapp=' + start : '');
  const r = await tgApi('sendMessage', { chat_id: Number(chat), text, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: btn, url }]] } }).catch(() => null); return r?.ok ? 1 : 0; }
const tgLang = (c: string) => /^(uk|ru|be)/.test(c || '') ? 'uk' : 'en';
const nyNow = () => { const d = new Date(Date.now() + 2 * 3600e3), m = d.getUTCMonth() + 1; return m === 12 || (m === 1 && d.getUTCDate() <= 14); };
const rnd2 = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return String(10 + a[0] % 90); };
const tgNums = (n: string) => { const S = new Set([n]); while (S.size < 3) S.add(rnd2()); return [...S].sort(); };
const tgInIp: any = {};
async function tgOnUpdate(u: any, db: any = null, tok = tgTok()) {
  const m = u?.message; if (!m || !m.chat || m.chat.type !== 'private') return;
  const say = (me: string, bd: any) => tgApi(me, bd, tok);
  const L = TG_TXT[tgLang(m.from?.language_code)], text = String(m.text || '');
  const kb = { inline_keyboard: [[{ text: L.play, web_app: { url: SITE } }],
    [{ text: L.invite, url: 'https://t.me/share/url?url=' + encodeURIComponent('https://t.me/' + tgName() + '?startapp=go') + '&text=' + encodeURIComponent(L.inviteText) }]] };
  // 0.61: /stop and /remind switch the evening reminders off and on
  if (db && (text.startsWith('/stop') || text.startsWith('/remind'))) { const off = text.startsWith('/stop'); const own = await tgOwners(db, m.from?.id || m.chat.id); const { data: rows } = await db.from('profiles').select('id,ach').in('id', own.slice(0, 1).map((x) => x.id));
    if (rows && rows[0]) { const A = { ...(rows[0].ach || {}) }; if (off) A.noRem = 1; else delete A.noRem; await db.from('profiles').update({ ach: A }).eq('id', rows[0].id); }
    await say('sendMessage', { chat_id: m.chat.id, text: off ? (tgLang(m.from?.language_code) === 'uk' ? 'Добре, про нагороду більше не нагадуватиму. Повернути: /remind' : 'OK, no more reminders about the reward. To turn them back on: /remind') : (tgLang(m.from?.language_code) === 'uk' ? 'Нагадування ввімкнено. Пишу лише ввечері й не частіше ніж раз на день.' : 'Reminders are on. Only in the evening, once a day at most.') }); return; }
  // 1.73.0: the admin can look at the reminders: /samples in the bot sends them to himself only
  if (db && text.startsWith('/samples')) { const own = await tgOwners(db, m.from?.id || m.chat.id); const { data: rows } = await db.from('profiles').select('id,ach').in('id', own.map((x: any) => x.id));
    if ((rows || []).some((x: any) => x.ach?.role === 'a')) { for (const [k, sN] of [['d1', 1], ['d1', 4], ['d1', 6], ['d3', 1]] as any) { const M = remText(k, sN, 'uk'); await say('sendMessage', { chat_id: m.chat.id, parse_mode: 'HTML', text: '<b>' + M.t + '</b>\n' + M.b + '\n\n<i>' + M.off + '</i>', reply_markup: { inline_keyboard: [[{ text: M.btn, url: 'https://t.me/' + tgName() + '?startapp=gift' }]] } }); }
      await say('sendMessage', { chat_id: m.chat.id, parse_mode: 'HTML', text: '<b>Твій хід</b>\nОлег чекає за столом. Час на хід іде.', reply_markup: { inline_keyboard: [[{ text: 'До столу', url: 'https://t.me/' + tgName() + '?startapp=go' }]] } }); return; } }
  // 1.76.0: signing in through the bot, no phone number: the site shows a two-digit number, the bot asks to pick it. The site gets a session only with its own secret, once, within five minutes
  if (db && m.from?.id) { const uk = L === TG_TXT.uk, cf = 'tgin/c_' + m.from.id + '.json', code = (text.match(/^\/start in_([a-z0-9]{20})$/) || [])[1], rm = { reply_markup: { remove_keyboard: true } }, send = (t: string, extra: any = {}) => say('sendMessage', { chat_id: m.chat.id, text: t, ...extra });
    if (code) { const C = await lgFile(db, 'tgin/' + code + '.json'); if (!C?.num || C.res || Date.now() > C.exp) { await send(uk ? 'Це посилання вже не діє. Натисни «Увійти через Telegram» на сайті ще раз.' : 'This link has expired. Press «Sign in with Telegram» on the site again.', rm); return; }
      for (const x of await tgOwners(db, m.from.id)) { const { data: u } = await db.auth.admin.getUserById(x.id); if (isAdminUser(u?.user)) { await send(uk ? 'У цей акаунт входять лише за паролем або номером телефону.' : 'This account is opened only with its password or the phone number.', rm); return; } }
      const ns = tgNums(C.num); await lgSave(db, cf, { code, num: C.num, exp: C.exp });
      await send(uk ? 'Вхід на kubyk-kozyr.com\n\nЯке число показує сайт?\n\nЯкщо цей вхід почав не ти або число тобі хтось надіслав, натисни «Це не я».' : 'Sign-in on kubyk-kozyr.com\n\nWhich number does the site show?\n\nIf it was not you who started it, or somebody sent you the number, press «Not me».', { reply_markup: { keyboard: [ns.map((n) => ({ text: n })), [{ text: uk ? 'Це не я' : 'Not me' }]], resize_keyboard: true, one_time_keyboard: true } }); return; }
    if (/^\d{2}$/.test(text) || text === 'Це не я' || text === 'Not me') { const C = await lgFile(db, cf); if (C?.code) { await lgSave(db, cf, {}); const f = 'tgin/' + C.code + '.json', F = await lgFile(db, f);
      if (!F || F.res || Date.now() > C.exp) { await send(uk ? 'Час вийшов. Натисни кнопку на сайті ще раз.' : 'Time is up. Press the button on the site again.', rm); return; }
      if (text !== C.num) { await lgSave(db, f, { ...F, res: 'no' }); await send(text.length === 2 ? (uk ? 'Число не те, вхід скасовано. Натисни кнопку на сайті ще раз.' : 'Wrong number, the sign-in is cancelled. Press the button on the site again.') : (uk ? 'Добре, нікого не впущено.' : 'OK, nobody was let in.'), rm); return; }
      await lgSave(db, f, { ...F, res: 'ok', tu: { id: m.from.id, first_name: m.from.first_name, last_name: m.from.last_name, username: m.from.username, language_code: m.from.language_code } });
      await send(uk ? 'Готово! Повертайся на сайт, він уже відкриває твій акаунт.' : 'Done! Go back to the site, it is opening your account.', rm); return; } } }
  // 1.51.0: linking through the bot: the site gives a one-time code, the bot shows the nickname and asks; nothing is linked without the answer
  if (db && m.from?.id) { const uk = L === TG_TXT.uk, cf = 'tglink/c_' + m.from.id + '.json', code = (text.match(/^\/start link_([a-z0-9]{20})$/) || [])[1], send = (t: string, extra: any = {}) => say('sendMessage', { chat_id: m.chat.id, text: t, ...extra });
    if (code) { const C = await lgFile(db, 'tglink/' + code + '.json'); if (!C?.uid || Date.now() > C.exp) { await send(uk ? 'Це посилання вже не діє. Натисни «Прив’язати Telegram» на сайті ще раз.' : 'This link has expired. Press «Link Telegram» on the site again.'); return; }
      const { data: p } = await db.from('profiles').select('name').eq('id', C.uid).maybeSingle(); await lgSave(db, cf, { uid: C.uid, code, exp: Date.now() + 10 * 60e3 });
      await send(uk ? 'Прив’язати цей Telegram до акаунта ' + (p?.name || '—') + '?\n\nПогоджуйся, лише якщо це твій акаунт і ти щойно натиснув кнопку на сайті.' : 'Link this Telegram to the account ' + (p?.name || '—') + '?\n\nAgree only if this is your account and you have just pressed the button on the site.', { reply_markup: { keyboard: [[{ text: uk ? 'Так, це мій акаунт' : 'Yes, it is my account' }], [{ text: uk ? 'Ні' : 'No' }]], resize_keyboard: true, one_time_keyboard: true } }); return; }
    const yes = text === 'Так, це мій акаунт' || text === 'Yes, it is my account', no = text === 'Ні' || text === 'No';
    if (yes || no) { const C = await lgFile(db, cf), rm = { reply_markup: { remove_keyboard: true } }; if (C?.uid) { await lgSave(db, cf, {}); if (no || Date.now() > C.exp) { await send(no ? (uk ? 'Добре, нічого не змінено.' : 'OK, nothing has changed.') : (uk ? 'Час вийшов. Натисни кнопку на сайті ще раз.' : 'Time is up. Press the button on the site again.'), rm); return; }
        const r = await tgAttach(db, C.uid, m.from.id); await lgSave(db, 'tglink/' + C.code + '.json', { uid: C.uid, exp: 0, res: r.ok ? 'ok' : r.error });
        await send(r.ok ? (uk ? 'Готово! Telegram прив’язано. Повертайся на сайт.' : 'Done! Telegram is linked. Go back to the site.') : r.error === 'tg_taken' ? (uk ? 'Цей Telegram уже прив’язано до іншого акаунта з ніком.' : 'This Telegram is already linked to another nickname account.') : (uk ? 'Не вийшло. Спробуй ще раз.' : 'It did not work. Try again.'), rm); return; } } }
  // the old bot after the move: it answers with the way to the new one
  if (tgLive() && tok === tgOldTok()) { const uk = L === TG_TXT.uk, sp = (text.match(/^\/start (\S+)/) || [])[1] || 'go';
    await say('sendMessage', { chat_id: m.chat.id, parse_mode: 'HTML', text: uk ? '<b>Ми переїхали</b>\n\nТепер «Кубик і Козир» живе тут: @' + TG_NEW_NAME + '\nАкаунт, монети й скіни вже там, нічого переносити не треба.' : '<b>We have moved</b>\n\nKubyk i Kozyr now lives here: @' + TG_NEW_NAME + '\nYour account, coins and skins are already there.', reply_markup: { inline_keyboard: [[{ text: uk ? 'Відкрити нового бота' : 'Open the new bot', url: 'https://t.me/' + TG_NEW_NAME + '?startapp=' + encodeURIComponent(sp) }]] } }); return; }
  // 1.23.0: in winter the bot greets with a picture and leads to the New Year table
  if ((text.startsWith('/start') || text.startsWith('/play')) && nyNow()) { const uk = L === TG_TXT.uk, n = String(m.from?.first_name || '').replace(/[&<>]/g, ''); const r = await say('sendPhoto', { chat_id: m.chat.id, photo: SITE + 'img/ny2/promo.jpg', parse_mode: 'HTML', caption: uk
      ? `<b>${n ? n + ', з' : 'З'}аходь, стіл уже накрито</b>\n\nУ «Кубик і Козир» зима: сніг за столом, гірлянда по краях і різдвяне радіо.\n\n🎲 <b>Довгі нарди</b> — з другом, ботом або за рейтингом\n🐐 <b>Козел</b> — удвох, утрьох або пара на пару\n🃏 <b>Дурень</b> — підкидний, перекидний і молдавський\n\n🎁 За вхід через Telegram — <b>500 монет</b> і колода «Паперовий літачок», якої немає в магазині.`
      : `<b>${n ? n + ', c' : 'C'}ome in, the table is laid</b>\n\nIt is winter in Kubyk i Kozyr: snow over the table, lights around it and Christmas radio.\n\n🎲 <b>Long nardy</b> — with a friend, a bot or rated\n🐐 <b>Kozel</b> — two, three or in pairs\n🃏 <b>Durak</b> — throw-in, transfer and Moldovan\n\n🎁 Signing in with Telegram gives <b>500 coins</b> and the Origami deck, which the shop does not have.`,
      reply_markup: { inline_keyboard: [[{ text: uk ? '🎄 Новорічна партія' : '🎄 New Year game', web_app: { url: SITE + '?ny=1' } }], ...kb.inline_keyboard] } }); if (r?.ok) return; }
  if (text.startsWith('/start') || text.startsWith('/play')) await say('sendMessage', { chat_id: m.chat.id, text: L.hi(m.from?.first_name || ''), parse_mode: 'HTML', reply_markup: kb });
  else await say('sendMessage', { chat_id: m.chat.id, text: L.help, reply_markup: kb });
}
async function tgSetup(hookUrl: string, tok = tgTok()) {
  const old = tgLive() && tok === tgOldTok(), api = (me: string, bd: any) => tgApi(me, bd, tok);
  const out: any = {};
  out.webhook = (await api('setWebhook', { url: hookUrl, secret_token: await tgHookSecret(tok), allowed_updates: ['message'], drop_pending_updates: true })).ok;
  for (const [lc, L] of [['', TG_TXT.en], ['uk', TG_TXT.uk], ['ru', TG_TXT.uk]] as any) {
    const lcA = lc ? { language_code: lc } : {};
    out['name' + lc] = (await api('setMyName', { name: 'Кубик і Козир', ...lcA })).ok;  // every language: an old translated name must not stay
    out['desc' + lc] = (await api('setMyDescription', { description: old ? (L === TG_TXT.uk ? 'Ми переїхали: @' : 'We have moved: @') + TG_NEW_NAME : L.desc, ...lcA })).ok;
    out['short' + lc] = (await api('setMyShortDescription', { short_description: old ? (L === TG_TXT.uk ? 'Ми переїхали: @' : 'We have moved: @') + TG_NEW_NAME : L.short, ...lcA })).ok;
    out['cmd' + lc] = (await api('setMyCommands', { commands: [{ command: 'start', description: L.play.replace(/^\S+\s/, '') }], ...lcA })).ok;
  }
  out.menu = (await api('setChatMenuButton', { menu_button: { type: 'web_app', text: TG_TXT.uk.menu, web_app: { url: SITE } } })).ok;
  const me = await api('getMe', {}); out.bot = me?.result?.username || null;
  return out;
}

// ---- weekend tournament on the server (see tour.ts): the draw and each result are files in Storage srv/tour/<event>/ ----
// results are written once: a lock file l_<match> (first writer wins) and a name x_<match>_<w>_<mars>_<at>_<how> to read them back with one list call
const tourSeason = (t: number) => Math.max(0, Math.floor((t - Date.UTC(2026, 10, 7, 16, 0) + 3 * 864e5) / (4 * 7 * 864e5)));
async function tourLoad(db: any, eid: string) {
  const dir = 'tour/' + eid; const { data: L } = await db.storage.from('srv').list(dir, { limit: 1000 });
  const names = (L || []).map((f: any) => f.name); const res: any = {};
  for (const n of names) { const m = n.match(/^x_([a-z0-9]+)_(a|b)_(0|1)_(\d+)_([a-z]+)$/); if (m) res[m[1]] = { w: m[2], mars: m[3] === '1', at: +m[4], how: m[5] }; }
  for (const n of names) { const m = n.match(/^l_([a-z0-9]+)$/); if (m && !res[m[1]]) { const d = await db.storage.from('srv').download(dir + '/' + n); if (d.data) { try { res[m[1]] = JSON.parse(await d.data.text()); } catch (_) {} } } }
  let draw = null; if (names.includes('draw.json')) { const d = await db.storage.from('srv').download(dir + '/draw.json'); if (d.data) draw = JSON.parse(await d.data.text()); }
  return { draw, res, names };
}
// season points of the tournament bots (they took part too): tour/botpts.json = { evs: [event ids], p: { botId: [{ at, pl, pts, ev }] } }
async function botPtsAdd(db: any, eid: string, draw: any, C: any, res: any) {
  const F = (await lgFile(db, 'tour/botpts.json')) || { evs: [], p: {} }; if (F.evs.includes(eid)) return F; const all = [...C.gm, ...C.po];
  for (let i = 0; i < 16; i++) { const P = draw.players[i]; if (!P?.bot) continue; const pl = C.places[i]; (F.p[P.id] ||= []).push({ at: Date.now(), pl, pts: (draw.fmt === 'cs' ? TR.TPTS_CS : TR.TPTS)(pl, C.wins ? C.wins[i] : TR.winsOf(all, res, i)), ev: eid }); F.p[P.id] = F.p[P.id].slice(-30); }
  F.evs = [...F.evs, eid].slice(-20); await lgSave(db, 'tour/botpts.json', F); return F; }
async function tourPut(db: any, path: string, body: string) { const r = await db.storage.from('srv').upload(path, new Blob([body], { type: 'application/json' }), { upsert: false }); return !r.error; }
async function tourWrite(db: any, eid: string, mid: string, r: any) {
  const ok = await tourPut(db, 'tour/' + eid + '/l_' + mid, JSON.stringify(r)); if (!ok) return false;
  await tourPut(db, 'tour/' + eid + '/x_' + mid + '_' + r.w + '_' + (r.mars ? 1 : 0) + '_' + Math.round(r.at) + '_' + r.how, '{}'); return true;
}
async function tourEnsureDraw(db: any, E: any) {
  let { draw, res, names } = await tourLoad(db, E.id); if (draw || Date.now() < (E.drawAt || E.gAt)) return { draw, res, names };
  const season = tourSeason(E.gAt - 864e5);
  const { data } = await db.from('profiles').select('id,name,av,rating,ach').not('ach->treg', 'is', null).limit(1000);
  const reals = (data || []).filter((r: any) => r.ach?.treg && r.ach.treg.s === season).map((r: any) => ({ id: r.id, nick: r.ach.treg.nick, name: r.name, full: r.ach.treg.first + ' «' + r.ach.treg.nick + '» ' + r.ach.treg.last, av: r.av, r: r.rating || 1000, at: r.ach.treg.at || 0 }));
  const d = TR.tourDraw(E, season, reals);
  if (!(await tourPut(db, 'tour/' + E.id + '/draw.json', JSON.stringify(d)))) return await tourLoad(db, E.id);
  return { draw: d, res, names };
}
// resolve what is due (bot games, no-shows, finished online games), then pay the prizes once the final is over
async function tourTick(db: any, E: any) {
  let { draw, res, names } = await tourEnsureDraw(db, E); if (!draw) return { draw: null, res: {}, C: null };
  let C = TR.tourCompute(draw, res, Date.now());
  for (let pass = 0; pass < 6 && C.due.length; pass++) {
    let wrote = false; const now = Date.now();
    for (const d of C.due) {
      const m = [...C.gm, ...C.po].find((x: any) => x.id === d.mid); let r: any = null; const key = d.key || d.mid, cs = draw.fmt === 'cs';   // CS format: a result per game of a series
      const sim = (at: number) => cs ? TR.simGameCS(draw, m, key, at) : TR.simResult(draw, m, at);
      if (d.kind === 'sim') r = sim(d.at);
      else if (d.kind === 'botwin') r = { w: d.w, mars: false, at: now, how: 'noshow' };
      else if (d.kind === 'hvh') {
        const { data: g } = await db.from('games').select('state').eq('id', TR.gameIdOf(draw, key)).maybeSingle(); const st = g?.state; const A = draw.players[m.a].id;
        if (st && st.phase === 'over' && st.result) { const wu = st[st.result.winner]; r = { w: wu === A ? 'a' : 'b', mars: !!st.result.mars, at: now, how: 'play' }; }
        else if (d.noshow && st && !st.p2) r = { w: st.p1 === A ? 'a' : 'b', mars: false, at: now, how: 'noshow' };
        else if ((d.hard && !st) || d.late) r = { ...sim(now), how: 'sim' };
      }
      if (r && await tourWrite(db, E.id, key, r)) { res[key] = r; wrote = true; }
    }
    if (!wrote) break; C = TR.tourCompute(draw, res, Date.now());
  }
  if (C.done && !names.includes('paid')) {
    const all = [...C.gm, ...C.po];
    if (await tourPut(db, 'tour/' + E.id + '/paid', '{}')) {
      try { await botPtsAdd(db, E.id, draw, C, res); } catch (_) {}
      for (let i = 0; i < 16; i++) { const P = draw.players[i]; if (P.bot) continue; const pl = C.places[i], prize = draw.fmt === 'cs' ? TR.PRIZE_CS(pl) : TR.PRIZE(pl), pts = (draw.fmt === 'cs' ? TR.TPTS_CS : TR.TPTS)(pl, C.wins ? C.wins[i] : TR.winsOf(all, res, i));
        const { data: p } = await db.from('profiles').select('id,ach').eq('id', P.id).maybeSingle(); if (!p) continue; await priv(db, [p]);
        const A = { ...(p.ach || {}) }; A.tourAt = Date.now(); A.coins = (A.coins ?? COIN_START) + prize; A.tp = [...(A.tp || []), { at: A.tourAt, pl, pts, ev: E.id, pz: prize }].slice(-30);
        await db.from('profiles').update({ ach: A }).eq('id', P.id);
        if (A.tg) { const en = A.lang === 'en'; await tgTell(A.tg, en ? `🏆 The weekend tournament is over: you are <b>#${pl}</b> of 16` + (prize ? ` and get <b>${prize}</b> coins.` : '.') + `\nThe next one is next weekend — sign up early.`
          : `🏆 Турнір вихідного дня завершено: ви на <b>${pl}-му місці</b> з 16` + (prize ? ` і отримуєте <b>${prize}</b> монет.` : '.') + `\nНаступний — на вихідних, записуйтесь заздалегідь.`, en ? 'Results' : 'Результати', 'tour'); } }
    }
  }
  return { draw, res, C };
}
// a tournament game id belongs to one match: only its two players may create or join it, and only while it is open
async function tourGuard(db: any, gid: string, uid: string): Promise<string | null> {
  const mm = String(gid || '').match(/^t(\d{6})((?:g\d\d)|(?:qf\d)|(?:sf\d)|f0|th0|(?:(?:s\d\d|uq\d|us\d|uf0|l1\d|l2\d|ls0|lf0|gf0)n\d))$/); if (!mm) return null;
  const E = TR.tourEvent(Date.now()); if (!E || E.id !== mm[1]) return 'tour_closed';
  const { draw, res } = await tourLoad(db, E.id); if (!draw) return 'tour_closed';
  const C = TR.tourCompute(draw, res, Date.now()); const cs = draw.fmt === 'cs', mid = cs ? mm[2].replace(/n\d$/, '') : mm[2];
  const m = [...C.gm, ...C.po].find((x: any) => x.id === mid);
  if (!m || m.a == null || m.b == null || draw.players[m.a].bot || draw.players[m.b].bot) return 'bad_match';
  if (draw.players[m.a].id !== uid && draw.players[m.b].id !== uid) return 'not_yours';
  if (cs) { if (!m.cur || m.cur.key !== mm[2] || Date.now() < m.cur.av - 60e3) return 'tour_closed'; }
  else if (res[m.id] || Date.now() < m.av - 60e3) return 'tour_closed';
  return null;
}
function tourView(E: any, draw: any, res: any, C: any) {
  if (draw && draw.fmt === 'cs') return tourViewCS(E, draw, res, C);
  const pub = (m: any) => ({ id: m.id, st: m.st, G: m.G, k: m.k, rd: m.rd, a: m.a, b: m.b, av: m.av === Infinity ? null : m.av, hard: m.hard === Infinity ? null : m.hard, r: res[m.id] || null, gid: draw && m.a != null && m.b != null && !draw.players[m.a].bot && !draw.players[m.b].bot ? TR.gameIdOf(draw, m.id) : null });
  return { ev: { id: E.id, gAt: E.gAt, pAt: E.pAt, moved: E.moved }, now: Date.now(), phase: C ? C.phase : 'pre', season: draw ? draw.season : tourSeason(E.gAt - 864e5),
    players: draw ? draw.players.map((p: any) => ({ id: p.id, bot: p.bot, name: p.name, full: p.full, av: p.av, r: p.r })) : null,
    gm: C ? C.gm.map(pub) : null, po: C ? C.po.map(pub) : null, places: C ? C.places : null };
}

function tourViewCS(E: any, draw: any, res: any, C: any) {
  const T = (x: number) => x === Infinity || x == null ? null : x; const hvh = (m: any) => m.a != null && m.b != null && !draw.players[m.a].bot && !draw.players[m.b].bot;
  const pub = (m: any) => ({ id: m.id, st: m.st, rd: m.rd, k: m.k, rec: m.rec, a: m.a, b: m.b, bo: m.bo, av: T(m.av), hard: T(m.hard), sa: m.sa, sb: m.sb, r: m.r,
    g: (m.g || []).map((x: any) => ({ n: x.n, key: x.key, r: x.r, av: T(x.av), gid: hvh(m) ? TR.gameIdOf(draw, x.key) : null })), cur: m.cur ? { n: m.cur.n, key: m.cur.key, av: T(m.cur.av), gid: hvh(m) ? TR.gameIdOf(draw, m.cur.key) : null } : null });
  return { fmt: 'cs', ev: { id: E.id, gAt: E.gAt, pAt: E.pAt, moved: E.moved, fmt: 'cs' }, now: Date.now(), phase: C ? C.phase : 'pre', season: draw.season,
    players: draw.players.map((p: any) => ({ id: p.id, bot: p.bot, name: p.name, full: p.full, av: p.av, r: p.r })), rec: C ? C.rec : null,
    gm: C ? C.gm.map(pub) : [], po: C ? C.po.map(pub) : [], places: C ? C.places : null };
}

// ---- 0.74: rating seasons — one calendar month (Kyiv time). The best rating of the month (after calibration) sets the reward;
// at least SS_MIN rated games are needed. A.ss = { s:'2611', r0, g, w, m, st, bs, pk, cl:{} }; A.ssEnd waits to be collected; A.sbad = the badges.
const SS_MIN = 10, SS_TH = [0, 1204, 1456, 1756, 2104, 2500, 2944, 3436], SS_PRIZE = [150, 300, 500, 800, 1200, 1800, 2500, 4000];
const SS_ACH = [{ k: 'g', n: 20, c: 200 }, { k: 'w', n: 10, c: 300 }, { k: 'st', n: 5, c: 400 }, { k: 'm', n: 3, c: 300 }, { k: 'up', n: 1, c: 500 }];
const ssId = (t = Date.now()) => { const d = new Date(t + 2 * 3600e3); return String(d.getUTCFullYear() % 100).padStart(2, '0') + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const ssEnds = () => { const d = new Date(Date.now() + 2 * 3600e3); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - 2 * 3600e3; };
const ssTier = (r: number) => { let i = 0; SS_TH.forEach((x, j) => { if (r >= x) i = j; }); return i; };
function ssRoll(A: any, rating: number) { const s = ssId(); if (A.ss && A.ss.s !== s) { if ((A.ss.g | 0) >= SS_MIN && (A.ss.pk | 0) > 0) A.ssEnd = { s: A.ss.s, pk: A.ss.pk | 0, w: A.ss.w | 0, g: A.ss.g | 0 }; A.ss = null; }
  if (!A.ss) A.ss = { s, r0: rating | 0, g: 0, w: 0, m: 0, st: 0, bs: 0, pk: 0, cl: {} }; return A.ss; }
function ssUpd(A: any, won: boolean, mars: boolean, myR: number, newR: number, counted: boolean) { const S = ssRoll(A, myR); S.g++; if (won) { S.w++; S.st++; S.bs = Math.max(S.bs | 0, S.st); if (mars) S.m++; } else S.st = 0; if (counted) S.pk = Math.max(S.pk | 0, newR); }
const ssProg = (S: any, k: string) => k === 'g' ? S.g | 0 : k === 'w' ? S.w | 0 : k === 'st' ? S.bs | 0 : k === 'm' ? S.m | 0 : (S.pk && ssTier(S.pk) > ssTier(S.r0 | 0) ? 1 : 0);

// ---- 0.78: clubs — up to 30 players, a shared club table, a weekly club tournament (points from rated games, like the leagues), a club chat.
// Files: srv/club/<id>.json = { id, name, tag, owner, m:[ids], at, wk, wp:{uid:pts}, chat:[{u,n,t,x}], pz:{uid:coins}, last:{wk,top:[...]}};
// srv/club/index.json = { <id>: { name, tag, n, wp, wk } }. A.club = id.
const CL_MAX = 30, CL_COST = 300, CL_PRIZE = [300, 200, 100];
const clPath = (id: string) => 'club/' + id + '.json';
function clRoll(C: any) { const wk = lgWeek(); if (C.wk === wk) return false;
  const top = Object.entries(C.wp || {}).sort((a: any, b: any) => b[1] - a[1]).slice(0, 3).filter((x: any) => x[1] > 0);
  C.pz = { ...(C.pz || {}) }; top.forEach(([u, p]: any, i) => { if (C.m.includes(u)) C.pz[u] = (C.pz[u] | 0) + CL_PRIZE[i]; });
  C.last = C.wk != null ? { wk: C.wk, top: top.map(([u, p]: any) => ({ u, p })) } : null; C.wk = wk; C.wp = {}; return true; }
async function clIndex(db: any, C: any, drop = false) { const I = (await lgFile(db, 'club/index.json')) || {}; if (drop) delete I[C.id];
  else I[C.id] = { name: C.name, tag: C.tag, n: C.m.length, wp: Object.values(C.wp || {}).reduce((a: number, b: any) => a + (b | 0), 0), wk: C.wk }; await lgSave(db, 'club/index.json', I); }
async function clAdd(db: any, A: any, uid: string, pts: number) { if (!A.club) return; try { const C = await lgFile(db, clPath(A.club)); if (!C || !C.m.includes(uid)) return; clRoll(C); C.wp = { ...(C.wp || {}) }; C.wp[uid] = (C.wp[uid] | 0) + pts; await lgSave(db, clPath(C.id), C); await clIndex(db, C); } catch (_) { /* never block the rating */ } }

// ---- 0.79: the arena — 12 bosses, 3 lives. Each boss has a quirk and an obstacle on the board; every boss beaten for the first time gives its item;
// 12 wins — the champion's rewards, 12–0 — the best ones and the hall of fame. A.arn = { run, st:'on'|'done', w, l }; A.arnBeat = { bossKey: 1 }; A.arnFree = the week of the free run.
const ARN_COST = 500, ARN_LIVES = 3;
const ARN: any[] = [   // 1–5 play with noise (no lookahead), 6–8 the strong evaluation, 9–12 the grandmaster lookahead
  { k: 'petro', lvl: 0, nz: 3, coins: 50 },
  { k: 'bazar', lvl: 0, nz: 2, t: 15, blk: [8], coins: 75, item: 'dice:bazaar' },
  { k: 'blocks', lvl: 0, nz: 1.2, blk: [6, 9], coins: 100, item: 'ck:brick' },
  { k: 'sharp', lvl: 0, nz: .8, blk: [10], rr: 1, coins: 150, item: 'dice:marked' },
  { k: 'tea', lvl: 0, nz: .5, t: 30, blk: [5, 11], coins: 200, item: 'table:arenatea' },
  { k: 'shadow', lvl: 1, nz: 0, blk: [9], fog: 1, coins: 300, item: 'frm:shadow' },
  { k: 'aksakal', lvl: 1, nz: 0, t: 20, dbl: 'none', coins: 400, item: 'ck:aksakal' },
  { k: 'mirror', lvl: 1, nz: 0, blk: [7, 15], mir: 1, coins: 500, item: 'board:mirror' },
  { k: 'storm', lvl: 3, nz: 0, t: 10, wind: 1, coins: 650, item: 'dice:storm' },
  { k: 'sultan', lvl: 3, nz: 0, first: 1, blk: [19, 21], coins: 800, item: 'ck:sultanic' },
  { k: 'twin', lvl: 3, nz: 0, strict: 1, rr: 1, coins: 1000, item: 'frm:twin' },
  { k: 'khan', lvl: 3, nz: 0, t: 10, blk: [8, 15], fog: 1, dbl: 'skip', first: 1, strict: 1, coins: 0 } ];
function arnApply(A: any, won: boolean, st: any) { const R = A.arn; if (!R || R.st !== 'on' || R.run !== st.arn.run || (R.w | 0) !== st.arn.b) return null;
  const out: any = { b: st.arn.b, won: won ? 1 : 0, coins: 0, items: [] }; A.owned = Array.isArray(A.owned) ? A.owned : [];
  const give = (i: string) => { if (i && !A.owned.includes(i)) { A.owned.push(i); out.items.push(i); } };
  if (won) { const B = ARN[st.arn.b]; let c = B.coins; A.arnBeat = { ...(A.arnBeat || {}) }; if (B.item && !A.arnBeat[B.k]) give(B.item); A.arnBeat[B.k] = 1; R.w = (R.w | 0) + 1;
    if (R.w >= 12) { const flaw = (R.l | 0) === 0; c += flaw ? 6000 : 3000; ['frm:champ', 'board:khan'].forEach(give); if (flaw) ['frm:flawless', 'ck:khan', 'dice:khan'].forEach(give);
      A.ach2 = { ...(A.ach2 || {}) }; if (!A.ach2.arena12) A.ach2.arena12 = Date.now(); if (flaw && !A.ach2.arena120) A.ach2.arena120 = Date.now(); R.st = 'done'; out.champ = 1; out.flaw = flaw ? 1 : 0; }
    A.coins = (A.coins ?? COIN_START) + c; out.coins = c; }
  else { R.l = (R.l | 0) + 1; if (R.l >= ARN_LIVES) { R.st = 'done'; out.over = 1; } }
  A.arnBest = Math.max(A.arnBest | 0, R.w | 0); out.w = R.w; out.l = R.l; A.arn = R; return out; }
// ---- weekly leagues: Bronze → Silver → Gold → Diamond. Groups of 20 (free places = league bots whose points grow
// through the week). Points: a full game 1, a win 3, a mars win 4. Week = Monday 00:00 → Sunday 24:00 (Kyiv).
// At the end: top 5 go up, bottom 5 go down; prizes for places 1–5. Group files live in storage: srv/league/<wk>/<g>.json.
const LG_EPOCH = Date.UTC(2026, 10, 8, 22, 0), LG_WEEK = 7 * 864e5, LG_N = 30, LG_TIERS = 4;
const lgWeek = (t = Date.now()) => Math.max(0, Math.floor((t - LG_EPOCH) / LG_WEEK));
const lgEnd = (wk: number) => LG_EPOCH + (wk + 1) * LG_WEEK;
const lgStart = (wk: number) => wk === 0 ? Date.UTC(2026, 10, 7, 22, 0) : LG_EPOCH + wk * LG_WEEK;
const LG_PRIZE = [500, 300, 200, 100, 100];
const LG_NAMES = ['Артем', 'Олег', 'Ірина', 'Максим', 'Софія', 'Денис', 'Оля', 'Тарас', 'Марта', 'Богдан', 'Юлія', 'Сергій', 'Настя', 'Віктор', 'Даша', 'Ігор', 'Аня', 'Роман', 'Катя', 'Назар', 'Ліза', 'Андрій', 'Віра', 'Остап', 'Зоя', 'Петро', 'Леся', 'Влад К.', 'Яна', 'Гліб'];
function lgRng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lgHash(s: string) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
// the league bots of a group, with their points at time t
function lgBots(wk: number, g: string, n: number, t: number) {
  const tier = +g.split('-')[0], r = lgRng(lgHash(wk + ':' + g)), hrs = Math.max(0, Math.min(t, lgEnd(wk)) - lgStart(wk)) / 3600e3, out: any[] = [];
  for (let i = 0; i < n; i++) { const rate = (0.04 + r() * 0.26) * (1 + tier * 0.35), lazy = r() < 0.25 ? 0.25 : 1, nm = LG_NAMES[Math.floor(r() * LG_NAMES.length)] + (r() < 0.3 ? ' ' + 'АБВГДКМНОПРСТ'[Math.floor(r() * 13)] + '.' : '');
    out.push({ id: 'lb' + i, bot: 1, name: nm, av: 'pt' + (1 + Math.floor(r() * 36)), pts: Math.floor(hrs * rate * lazy * (0.85 + r() * 0.3)) }); }
  return out; }
async function lgFile(db: any, path: string) { const dl = await db.storage.from('srv').download(path); if (!dl.data) return null; try { return JSON.parse(await dl.data.text()); } catch (_) { return null; } }
const CREW = makeCrew({ json, start: COIN_START, pushTo, tgTell, lgFile, lgSave });
async function lgSave(db: any, path: string, obj: any) { await db.storage.from('srv').upload(path, new Blob([JSON.stringify(obj)], { type: 'application/json' }), { upsert: true }); }
function lgTable(wk: number, g: string, F: any, t: number) {
  const reals = Object.entries((F && F.m) || {}).map(([id, v]: any) => ({ id, name: v.n, av: v.av, pts: v.p || 0 }));
  const all = [...reals, ...lgBots(wk, g, Math.max(0, LG_N - reals.length), t)]; all.sort((a, b) => b.pts - a.pts || (a.bot ? 1 : 0) - (b.bot ? 1 : 0)); return all; }
// settle the player's finished week (prize, up / down) — once
async function lgSettle(db: any, A: any) {
  const L = A.lg; if (!L || L.w >= lgWeek() || A.lgPaid === L.w) return null;
  const F = await lgFile(db, 'league/' + L.w + '/' + L.g + '.json'); const T = lgTable(L.w, L.g, F, lgEnd(L.w)); const place = T.findIndex((r: any) => r.id === A.__id) + 1 || T.length;
  const tier = +L.g.split('-')[0]; let nt = tier; if (place <= 5 && tier < LG_TIERS - 1) nt = tier + 1; else if (place > LG_N - 5 && tier > 0) nt = tier - 1;
  const prize = LG_PRIZE[place - 1] || 0; A.coins = (A.coins ?? COIN_START) + prize; A.lgTier = nt; A.lgPaid = L.w; A.lgLast = { w: L.w, place, tier, nt, prize, at: Date.now() };
  return A.lgLast; }
// add points for a finished game (joins this week's group on the first points)
const LG_ON = true;   // 0.71: weekly leagues are back (groups of 30)
async function lgAdd(db: any, id: string, A: any, name: string, av: string, pts: number) {
  try { A.__id = id; await lgSettle(db, A); delete A.__id;
    const wk = lgWeek(); if (!A.lg || A.lg.w !== wk) { const tier = A.lgTier || 0; const ixP = 'league/' + wk + '/index.json'; const I = (await lgFile(db, ixP)) || {}; const n = I[tier] || 0; I[tier] = n + 1; await lgSave(db, ixP, I);
      A.lg = { w: wk, g: tier + '-' + Math.floor(n / LG_N), p: 0 }; }
    A.lg.p = (A.lg.p || 0) + pts; const path = 'league/' + wk + '/' + A.lg.g + '.json'; const F = (await lgFile(db, path)) || { m: {} };
    F.m[id] = { n: String(name || '').slice(0, 20), av: av || '', p: A.lg.p }; await lgSave(db, path, F);
  } catch (_) {} }
const ACC = makeAcc({ priv, createClient, lgFile, lgSave, rndTok, tgApi, tgTok, userByNick, lvOf, lvXp });
const handle = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!, svc = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SECRET_KEY')!;
    const db = createClient(url, svc, { auth: { persistSession: false } });
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const body0 = await req.json().catch(() => ({}));
    // Telegram webhook: an update from the bot (checked by the secret header)
    if (body0 && body0.update_id != null) {
      const hs = req.headers.get('X-Telegram-Bot-Api-Secret-Token') || ''; let from = ''; for (const k of tgToks()) if (hs && hs === await tgHookSecret(k)) from = k;
      if (!from) return json({ ok: false }, 401);
      try { await tgOnUpdate(body0, db, from); } catch (_) {} return json({ ok: true });
    }
    // public: the VAPID public key, and the reminder tick (called every few minutes by a scheduled GitHub Action)
    if (body0.action === 'tour_state') {
      const E = TR.tourEvent(Date.now()); if (!E) return json({ ev: null });
      const { draw, res, C } = await tourTick(db, E); return json(tourView(E, draw, res, C));
    }
    // 0.75: the history of finished weekend tournaments (top 3, your place) — cached for 10 minutes in srv/tour/hist.json
    if (body0.action === 'tour_hist') {
      const cache = await lgFile(db, 'tour/hist.json'); if (cache && Date.now() - cache.at < 10 * 60e3) return json(cache);
      const { data: L } = await db.storage.from('srv').list('tour', { limit: 500 });
      const ids = (L || []).map((f: any) => f.name).filter((n: string) => /^\d{6}$/.test(n)).sort().reverse();
      const cur = TR.tourEvent(Date.now()); const list: any[] = [];
      for (const id of ids) { if (list.length >= 10) break; if (cur && id === cur.id) continue;
        try { const { draw, res } = await tourLoad(db, id); if (!draw) continue; const C: any = TR.tourCompute(draw, res, Date.now()); if (!C || !C.places) continue;
          const Pl = draw.players; const top = [1, 2, 3].map((pl) => { const i = C.places.indexOf(pl); return i < 0 ? null : { id: Pl[i].bot ? null : Pl[i].id, name: Pl[i].name, av: Pl[i].av }; });
          const pl: any = {}; Pl.forEach((p: any, i: number) => { if (!p.bot && p.id) pl[p.id] = C.places[i]; });
          list.push({ id, fmt: draw.fmt || 'g', n: Pl.length, reals: Pl.filter((p: any) => !p.bot).length, top, pl }); } catch (_) {} }
      const out = { at: Date.now(), list }; await lgSave(db, 'tour/hist.json', out); return json(out);
    }
    // 1.15.0: accounts — e-mail, «forgot password», the public card (acc.ts)
    if (['acc_cfg', 'mail_login', 'mail_code', 'mail_in', 'pw_forgot', 'pub'].includes(body0.action)) { const r = await ACC.open(db, body0, (req.headers.get('x-forwarded-for') || '').split(',')[0].trim()); if (r) return json(r); }
    if (body0.action === 'pw_reset') {
      const tok = String(body0.args?.token || ''), pw = String(body0.args?.pw || ''); if (!/^[a-z0-9]{24}$/.test(tok)) return json({ ok: false, why: 'bad' });
      if (pw.length < 6 || pw.length > 72) return json({ ok: false, why: 'short' });
      const T = await lgFile(db, 'pwreset/' + tok + '.json'); if (!T || T.used || Date.now() > T.exp) return json({ ok: false, why: 'expired' });
      const { data, error } = await db.auth.admin.updateUserById(T.uid, { password: pw }); if (error) return json({ ok: false, why: 'db' });
      await lgSave(db, 'pwreset/' + tok + '.json', { ...T, used: Date.now() });
      return json({ ok: true, email: data?.user?.email || '' }); }
    if (body0.action === 'push_key') return json({ key: (await vapid(db)).pub });
    if (body0.action === 'push_tick') {
      try { const E = TR.tourEvent(Date.now()); if (E && Date.now() >= E.gAt && Date.now() < E.end) await tourTick(db, E); } catch (_) {}
      // 1.73.0: the evening reminder about the daily reward: see remTick
      if (body0.args?.dry) return json({ ok: true, dry: await remTick(db, true) });
      let remSent = 0; try { remSent = (await remTick(db, false)).sent; } catch (_) {}
      const ev = pushEvents(Date.now()); if (!ev.length) return json({ ok: true, events: 0, rem: remSent });
      let doneJ: any = {}; const dl = await db.storage.from('srv').download('push_sent.json'); if (dl.data) { try { doneJ = JSON.parse(await dl.data.text()); } catch (_) {} }
      const EPOCH = Date.UTC(2026, 10, 7, 16, 0), season = Math.max(0, Math.floor((Date.now() - EPOCH + 3 * 864e5) / (4 * 7 * 864e5)));
      const { data: rowsP } = await db.from('profiles').select('id,ach').not('ach->push', 'is', null).limit(5000);
      const { data: rowsT } = await db.from('profiles').select('id,ach').not('ach->tg', 'is', null).limit(5000);
      const seen = new Set(); const rows = [...(rowsP || []), ...(rowsT || [])].filter((r: any) => !seen.has(r.id) && seen.add(r.id)); await priv(db, rows);
      let sent = 0; for (const e of ev) { if (doneJ[e.id]) continue; doneJ[e.id] = Date.now();
        await db.storage.from('srv').upload('push_sent.json', new Blob([JSON.stringify(doneJ)], { type: 'application/json' }), { upsert: true });
        const to = (rows || []).filter((r: any) => e.who === 'all' || (r.ach?.treg && r.ach.treg.s === season));
        for (const r of to) { const L = r.ach?.lang === 'en' ? e.en : e.uk; if (r.ach?.push) sent += await pushTo(db, [r], { title: L[0], body: L[1], tag: e.id, url: '/' + (r.ach?.beta ? 'beta/' : '') + '?tour=1' });
          if (r.ach?.tg && e.who === 'reg') sent += await tgTell(r.ach.tg, '🏆 <b>' + L[0] + '</b>\n' + L[1], r.ach?.lang === 'en' ? 'Open the tournament' : 'Відкрити турнір', 'tour'); } }
      return json({ ok: true, events: ev.length, sent }); }
    if (body0.action === 'cg_login') { const cu = await cgVerify(String(body0.args?.token || '')); if (!cu) return json({ error: 'cg_bad' }, 401);
      const r = await cgSession(db, cu); return r ? json(r) : json({ error: 'cg_link' }, 500); }
    // the signed-in player's CrazyGames id is remembered on the profile (one account per CrazyGames user)
    if (body0.action === 'cg_mark') { /* handled below, after auth */ }
    if (body0.action === 'tg_login' || body0.action === 'tg_widget') {
      const tu = body0.action === 'tg_login' ? await tgVerify(String(body0.args?.initData || '')) : await tgWidgetVerify(body0.args?.data);
      if (!tu || !tu.id) return json({ error: body0.action === 'tg_widget' && !tgTok() ? 'tg_off' : 'tg_bad' }, 401);
      const r = await tgSession(db, tu); return r ? json(r) : json({ error: 'tg_link' }, 500);
    }
    if (body0.action === 'tg_in') { const a = body0.args || {};
      if (!a.code) { if (!tgLive()) return json({ ok: false, why: 'off' }); const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || '-', now = Date.now(); const T = (tgInIp[ip] || []).filter((t: number) => now - t < 10 * 60e3); if (T.length >= 12) return json({ ok: false, why: 'limit' }); tgInIp[ip] = [...T, now];
        const code = rndTok(20), k = rndTok(28), num = rnd2(), exp = now + 5 * 60e3; await lgSave(db, 'tgin/' + code + '.json', { k, num, exp }); return json({ ok: true, code, k, num, exp, url: 'https://t.me/' + tgName() + '?start=in_' + code }); }
      const f = 'tgin/' + String(a.code).replace(/[^a-z0-9]/g, '').slice(0, 20) + '.json', C = await lgFile(db, f); if (!C?.k || C.k !== String(a.k || '') || C.res === 'used' || Date.now() > C.exp + 60e3) return json({ ok: false, why: 'gone' });
      if (C.res === 'no') return json({ ok: false, why: 'no' }); if (C.res !== 'ok' || !C.tu?.id) return json({ ok: true, wait: 1 });
      await lgSave(db, f, { res: 'used', exp: 0 }); const r = await tgSession(db, C.tu); return r ? json(r) : json({ ok: false, why: 'db' }, 500); }
    // 1.43.0: the path of a newcomer: only a counter per day, step and platform (nobody's id), so it works before any sign-in
    if (body0.action === 'fn') { const k = String(body0.args?.k || ''), p = String(body0.args?.p || ''); if (!['open', 'name', 'start', 'learn', 'end', 'back'].includes(k)) return json({ ok: false });
      const { error } = await db.rpc('fun_add', { _k: k, _p: ['m', 'd', 'tg', 'playgama', 'gm', 'gd', 'itch', 'crazygames'].includes(p) ? p : 'x' }); return json({ ok: !error }); }
    // the season table and the sign-up list are public: visitors who are not signed in see them too
    const PUBLIC = ['tour_table', 'tour_regs', 'lobbies'].includes(body0.action);
    const { data: { user: user0 }, error: authErr } = PUBLIC && !token.includes('.') ? { data: { user: null }, error: null } : await db.auth.getUser(token);
    const user: any = user0 || (PUBLIC ? { id: '' } : null);
    if (!user) { let cl: any = {}; try { cl = JSON.parse(atob(String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (_) {}
      console.log('auth401 ' + JSON.stringify({ a: body0.action, op: body0.args?.op, role: cl.role, anon: cl.is_anonymous, sub: String(cl.sub || '').slice(0, 8), expIn: cl.exp ? Math.round(cl.exp - Date.now() / 1000) : null, err: authErr?.message || null, ua: (req.headers.get('user-agent') || '').slice(0, 60) }));
      return json({ error: 'auth' }, 401); }
    const { action, gameId, args } = body0;
    if (action === 'cg_mark') { const cu = await cgVerify(String(args?.token || '')); if (!cu) return json({ error: 'cg_bad' }, 401); const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle();
      const A = { ...((p && p.ach) || {}) }; if (A.cg !== String(cu.userId)) { A.cg = String(cu.userId); await db.from('profiles').update({ ach: A }).eq('id', user.id); } return json({ ok: true }); }
    // link Telegram to the signed-in (nickname) account, and the one-time Telegram bonus: 500 coins + the Origami deck
    if (action === 'tg_link') {
      const tu = args?.initData ? await tgVerify(String(args.initData)) : await tgWidgetVerify(args?.data); if (!tu || !tu.id) return json({ error: 'tg_bad' }, 401);
      if (user.is_anonymous) return json({ error: 'guest' }, 400); const r = await tgAttach(db, user.id, tu.id); return r.error ? json(r, 400) : json(r);
    }
    if (action === 'tg_code') { if (user.is_anonymous) return json({ ok: false, why: 'guest' });
      if (args?.code) { const C = await lgFile(db, 'tglink/' + String(args.code).replace(/[^a-z0-9]/g, '').slice(0, 20) + '.json'); return json({ ok: true, res: C && C.uid === user.id ? C.res || '' : 'gone' }); }
      if (!tgLive()) return json({ ok: false, why: 'off' }); const code = rndTok(20); await lgSave(db, 'tglink/' + code + '.json', { uid: user.id, exp: Date.now() + 10 * 60e3 }); return json({ ok: true, code, url: 'https://t.me/' + tgName() + '?start=link_' + code }); }
    if (action === 'tg_bonus') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const isTg = /^tg-\d+@telegram\.invalid$/.test(user.email || '') || !!A.tg;
      if (!isTg) return json({ error: 'not_tg' }, 400); if (A.tgb) return json({ ok: true, already: true, coins: A.coins ?? COIN_START });
      if (!A.tg && user.email) A.tg = (user.email.match(/^tg-(\d+)@/) || [])[1];
      A.tgb = 1; A.coins = (A.coins ?? COIN_START) + TG_BONUS; A.owned = Array.isArray(A.owned) ? A.owned : []; for (const x of [TG_FRAME, 'kzd:plane']) if (!A.owned.includes(x)) A.owned = [...A.owned, x]; A.gf = { ...(A.gf || {}), t: 1 };   // 1.51.0: the deck comes at once
      await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: TG_BONUS, item: 'kzd:plane', owned: A.owned, coins: A.coins });
    }
    if (action === 'acc') return json(await ACC.mine(db, user, String(args?.op || 'state'), args || {}));
    // 1.16.0 gifts: an account → one of five skins + 500 coins after three games; Telegram → the origami deck; a confirmed e-mail → the stamp checkers + 300 coins
    if (action === 'gift') { const op = String(args?.op || 'state'); if (user.is_anonymous) return json({ ok: false, why: 'guest' });
      const { data: p } = await db.from('profiles').select('ach,played').eq('id', user.id).maybeSingle(); if (!p) return json({ ok: false, why: 'no_profile' });
      const A = { ...(p.ach || {}) }, G = { ...(A.gf || {}) }; A.owned = Array.isArray(A.owned) ? A.owned : []; const isTg = !!A.tg || /^tg-\d+@telegram\.invalid$/.test(user.email || ''), mail = user.app_metadata?.mail || '';
      const games = (p.played | 0) + (A.kzR?.g | 0) + (A.drR?.g | 0); const view = (x: any = {}) => json({ ok: true, pick: G.p || '', reg: G.r ? 1 : 0, games: Math.min(3, games), tg: isTg ? 1 : 0, tgGot: G.t ? 1 : 0, mailOn: mailReady() ? 1 : 0, mail: mail ? 1 : 0, mailGot: G.m ? 1 : 0, coins: A.coins ?? COIN_START, owned: A.owned, ...x });
      if (op === 'state') return view(); const save = async () => { A.gf = G; await db.from('profiles').update({ ach: A }).eq('id', user.id); }; const coin = (n: number) => { A.coins = (A.coins ?? COIN_START) + n; };
      if (op === 'pick') { const id = String(args?.id || ''); if (G.p) return view({ already: 1 }); const all = GIFT5.every((x) => A.owned.includes(x)); if (all) { G.p = 'coins'; coin(500); await save(); return view({ got: 500 }); }
        if (!GIFT5.includes(id) || A.owned.includes(id)) return json({ ok: false, why: 'item' }); G.p = id; A.owned = [...A.owned, id]; await save(); return view({ item: id }); }
      if (op === 'reg') { if (G.r) return view({ already: 1 }); if (games < 3) return json({ ok: false, why: 'games' }); G.r = 1; coin(500); await save(); return view({ got: 500 }); }
      if (op === 'tg') { if (G.t) return view({ already: 1 }); if (!isTg) return json({ ok: false, why: 'tg' }); G.t = 1; if (!A.owned.includes('kzd:plane')) A.owned = [...A.owned, 'kzd:plane']; await save(); return view({ item: 'kzd:plane' }); }
      if (op === 'mail') { if (G.m) return view({ already: 1 }); if (!mail) return json({ ok: false, why: 'mail' }); const f = 'mailgift/' + await mailHash(mail) + '.json', o = await lgFile(db, f); if (o && o.uid !== user.id) return json({ ok: false, why: 'used' });
        await lgSave(db, f, { uid: user.id }); G.m = 1; coin(300); if (!A.owned.includes('ck:stamp')) A.owned = [...A.owned, 'ck:stamp']; await save(); return view({ item: 'ck:stamp', got: 300 }); }
      return json({ ok: false, why: 'op' }); }
    if (action === 'adev') { const k = args?.k === 'i' ? 'i' : args?.k === 'n' ? 'n' : ''; if (!k) return json({ error: 'bad_args' }, 400); const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ ok: false });
      const A = { ...(p.ach || {}) }; adNote(A, k, ['pg', 'gm', 'pa'].includes(args?.src) ? args.src : 'tg'); if (k === 'n' && args?.w) A.adw = [...(Array.isArray(A.adw) ? A.adw : []).slice(-4), { at: Date.now(), w: String(args.w).slice(0, 160) }]; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true }); }
    if (action === 'adrw') { const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const day = kyivDay(); const R = A.adr && A.adr.d === day ? { ...A.adr } : { d: day, n: 0, t: 0 };
      const out = (x: any = {}) => json({ ok: true, n: R.n, max: ADR_MAX, sk: ADR_SK, coin: ADR_SK.includes(R.n + 1) ? 1000 : 500, lo: 500, hi: 1000, p: KINO_P, miss: Math.min(KINO_SURE, A.adm | 0), sure: KINO_SURE, left: KINO.filter((x) => !(A.owned || []).includes(x)).length, coins: A.coins ?? COIN_START, ...x });
      if (String(args?.op || 'state') !== 'claim') return out();
      if (R.n >= ADR_MAX) return json({ error: 'limit', n: R.n, max: ADR_MAX }, 400);
      if (Date.now() - (R.t || 0) < 20e3) return json({ error: 'too_often', n: R.n, max: ADR_MAX }, 429);
      const src = String(args?.src || '').replace(/[^a-z]/g, '').slice(0, 4);
      adNote(A, 'r', ['pg', 'pa'].includes(src) ? src : 'tg'); let pay = 500 + 50 * Math.floor(Math.random() * 11), item = ''; A.owned = Array.isArray(A.owned) ? A.owned : [];
      if (ADR_SK.includes(R.n + 1)) { const L = KINO.filter((x) => !A.owned.includes(x)); if (!L.length) pay = 1500; else if ((A.adm | 0) >= KINO_SURE || Math.random() * 100 < KINO_P) { item = L[Math.floor(Math.random() * L.length)]; A.owned = [...A.owned, item]; A.adm = 0; pay = 0; } else { A.adm = (A.adm | 0) + 1; pay = 1000; } }
      R.n += 1; R.t = Date.now(); A.adr = R; A.adrN = (A.adrN | 0) + 1; if (src) A.adrS = { ...(A.adrS || {}), [src]: ((A.adrS || {})[src] | 0) + 1 };
      A.coins = (A.coins ?? COIN_START) + pay; A.adc = (A.adc | 0) + pay;
      await db.from('profiles').update({ ach: A }).eq('id', user.id); return out({ got: pay, item, owned: A.owned }); }
    if (action === 'ice') return json({ ice: await iceServers().catch(() => null) });
    // coins live in profiles.ach.coins (start 1000); the tutorial pays 200 once
    // 1.3: the fair — tasks of the day, the week of seals, the contract, the carol calendar, dice, shards, packs, showcase
    if (action === 'fair') { const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const r = FAIR.act(A, String(args?.op || 'view'), args || {}); if (r.save) await db.from('profiles').update({ ach: A }).eq('id', user.id);
      return json({ ...r.body, owned: A.owned || [] }, r.body.error ? 400 : 200); }
    if (action === 'rewards') {
      const op = String(args?.op || 'get'), day = kyivDay();
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const D = A.daily || { d: '', s: 0 };
      if (Array.isArray(A.owned) && A.owned.includes('kzt:blue') && A.role !== 'a' && A.role !== 't') { A.owned = A.owned.filter((x: string) => x !== 'kzt:blue'); A.coins = (A.coins ?? COIN_START) + 200; await db.from('profiles').update({ ach: A }).eq('id', user.id); }
      // 0.56: a «freeze» — one missed day a week does not break the streak
      const fzOk = !A.dfz || A.dfz <= kyivDay(Date.now() - 7 * 864e5), gap2 = !!D.d && D.d === prevDay(prevDay(day));
      const streakNext = D.d === day ? D.s : (D.d === prevDay(day) || (gap2 && fzOk) ? (D.s % 7) + 1 : 1);
      const fzNow = D.d !== day && D.d !== prevDay(day) && gap2 && fzOk;
      const view = () => { const q = questState(A, day); return { day, coins: A.coins ?? COIN_START, daily: { ready: D.d !== day, day: streakNext, list: DAILY, pick: calView(A), fz: fzOk ? 1 : 0, fzNow: fzNow ? 1 : 0, max: A.dmax | 0 }, quests: questIds(day).concat([chalId(day)]).map((k) => { const Q = QUESTS.find((x) => x.k === k) || CHALS.find((x) => x.k === k); return { k, ev: Q.ev, n: Q.n, r: Q.r, p: Math.min(Q.n, q.p[Q.ev] || 0), got: q.got.includes(k), ch: Q.ch ? 1 : 0 }; }), week: (() => { const w = wqState(A); return { w: w.w, rr: w.rr === day ? 1 : 0, list: w.ids.map((k: string) => { const Q = WQ.find((x) => x.k === k); return { k, ev: Q.ev, n: Q.n, r: Q.r, p: Math.min(Q.n, w.p[Q.ev] || 0), got: w.got.includes(k) }; }) }; })() }; };
      if (op === 'daily') { if (D.d === day) return json({ ok: true, already: true, ...view() }); let n = DAILY[streakNext - 1], item = ''; A.owned = Array.isArray(A.owned) ? A.owned : []; const four: any = { d: calFour(A, 'd'), t: calFour(A, 't') };
        if (streakNext >= 6) { const L = four[streakNext === 6 ? 'd' : 't'].filter((id: string) => !A.owned.includes(id)), id = String(args?.k || ''); if (L.length) { if (!L.includes(id)) return json({ ok: false, why: 'pick', ...view() }); item = id; n = 0; A.owned = [...A.owned, id]; } }
        A.dpk = four; if (fzNow) A.dfz = day; A.dmax = Math.max(A.dmax | 0, streakNext); A.daily = { d: day, s: streakNext }; A.coins = (A.coins ?? COIN_START) + n; Object.assign(D, A.daily);
        await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: n, item, owned: A.owned, fz: fzNow ? 1 : 0, ...view() }); }
      if (op === 'quest') { const k = String(args?.k || ''); const q = questState(A, day); const Q = QUESTS.find((x) => x.k === k) || CHALS.find((x) => x.k === k);
        if (!Q || !(questIds(day).includes(k) || chalId(day) === k) || q.got.includes(k) || (q.p[Q.ev] || 0) < Q.n) return json({ error: 'not_ready', ...view() }, 400);
        q.got.push(k); A.q = q; A.coins = (A.coins ?? COIN_START) + Q.r; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: Q.r, ...view() }); }
      if (op === 'wquest') { const k = String(args?.k || ''); const w = wqState(A); const Q = WQ.find((x) => x.k === k);
        if (!Q || !w.ids.includes(k) || w.got.includes(k) || (w.p[Q.ev] || 0) < Q.n) return json({ error: 'not_ready', ...view() }, 400);
        w.got.push(k); A.wq = w; A.coins = (A.coins ?? COIN_START) + Q.r; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: Q.r, ...view() }); }
      if (op === 'wrr') { const k = String(args?.k || ''); const w = wqState(A); if (w.rr === day || !w.ids.includes(k) || w.got.includes(k)) return json({ error: 'not_ready', ...view() }, 400);
        const evs = new Set(w.ids.filter((x: string) => x !== k).map((x: string) => WQ.find((q) => q.k === x)?.ev)); const pool = WQ.filter((q) => !w.ids.includes(q.k) && !evs.has(q.ev));
        if (!pool.length) return json({ error: 'no_swap', ...view() }, 400); const nq = pool[Math.floor(Math.random() * pool.length)]; w.ids = w.ids.map((x: string) => x === k ? nq.k : x); w.rr = day; A.wq = w;
        await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, ...view() }); }
      return json({ ok: true, ...view() });
    }
    // 0.57: level rewards every 5 levels (coins = level × 20), and the title under the nickname (any claimed achievement)
    if (action === 'lvl') { const { data: p } = await db.from('profiles').select('ach,played,won').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const L = lvOf(lvXp(p, A)); const m = Math.round(Number(args?.m)); A.lv = Array.isArray(A.lv) ? A.lv : [];
      if (!(m >= 2 && m <= 50) || m > L || A.lv.includes(m)) return json({ error: 'not_ready', lv: L, got: A.lv }, 400);
      A.lv.push(m); A.owned = Array.isArray(A.owned) ? A.owned : []; let got = 0, item: any = null, tier = 0;
      if (m % 5 === 0) { const big = m === 25 || m === 50 ? 2 : 1; got = (250 + Math.floor(Math.random() * 251)) * big; tier = 3; const sk = LV_SKIN[m]; if (sk) { if (A.owned.includes(sk)) got += 150; else { A.owned = [...A.owned, sk]; item = sk; } } }
      else { const x = Math.random(); if (x < 0.55) { got = 50 + Math.floor(Math.random() * 101); tier = 1; } else if (x < 0.85) { got = 100 + Math.floor(Math.random() * 151); tier = 2; } else { got = 200 + Math.floor(Math.random() * 301); tier = 3; } }
      A.coins = (A.coins ?? COIN_START) + got; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got, item, tier, coins: A.coins, lv: L, claimed: A.lv, owned: A.owned }); }
    // 0.70: reports (kept for the admin, the last 400) and the block list (kept on the profile)
    if (action === 'report') { const to = String(args?.id || ''); if (!/^[0-9a-f-]{36}$/.test(to) || to === user.id) return json({ error: 'bad_args' }, 400);
      const why = ['cheat', 'abuse', 'nick', 'afk', 'other'].includes(args?.why) ? args.why : 'other'; const note = String(args?.note || '').slice(0, 300); const gid = String(args?.gid || '').slice(0, 40);
      const { data: P } = await db.from('profiles').select('id,name').in('id', [to, user.id]); const nm = (id: string) => (P || []).find((r: any) => r.id === id)?.name || '';
      const R: any = (await lgFile(db, 'reports.json')) || { list: [] }; const mine = (R.list || []).filter((r: any) => r.from === user.id && Date.now() - r.at < 864e5).length; if (mine >= 10) return json({ ok: false, why: 'limit' });
      R.list = [...(R.list || []), { at: Date.now(), from: user.id, fromN: nm(user.id), to, toN: nm(to), why, note, gid }].slice(-400); await lgSave(db, 'reports.json', R); return json({ ok: true }); }
    if (action === 'block') { const id = String(args?.id || ''); if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: 'bad_args' }, 400); const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; let L: string[] = Array.isArray(A.blk) ? A.blk.filter((x: string) => x !== id) : []; if (args?.on) L = [id, ...L].slice(0, 100); A.blk = L; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, n: L.length }); }
    if (action === 'arena') { const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const h = kyivHour(), today = kyivDay(); const day = h >= 21 ? today : prevDay(today); const live = h === 21 && day === today, over = !live;
      const { data: rows } = await db.from('profiles').select('id,name,av,ach->ar').eq('ach->ar->>d', day).limit(1000);
      const L = (rows || []).map((r: any) => ({ id: r.id, n: r.name || '', av: r.av || '', p: r.ar?.p | 0, g: r.ar?.g | 0, w: r.ar?.w | 0 })).filter((r: any) => r.g > 0).sort((a: any, b: any) => b.p - a.p || b.w - a.w || a.g - b.g);
      const meI = L.findIndex((r: any) => r.id === user.id), me = meI >= 0 ? { ...L[meI], rank: meI + 1 } : null;
      const prizeOf = (rank: number, g: number) => (rank >= 1 && rank <= 3 && g >= 1 ? AR_PRIZE[rank - 1] : 0) + (g >= AR_MIN ? AR_PLAY : 0);
      const can = over && me && A.ar && A.ar.d === day && !A.ar.cl ? prizeOf(me.rank, me.g) : 0;
      if (args?.op === 'claim') { if (!can) return json({ ok: false, why: 'none' }); A.ar = { ...A.ar, cl: Date.now() }; A.coins = (A.coins ?? COIN_START) + can; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: can, coins: A.coins }); }
      return json({ ok: true, day, live, n: L.length, top: L.slice(0, 20).map((r: any) => ({ n: r.n, av: r.av, p: r.p, g: r.g, me: r.id === user.id ? 1 : 0 })), me: me ? { p: me.p, g: me.g, rank: me.rank } : null, prize: can, claimed: !!(A.ar && A.ar.d === day && A.ar.cl) }); }
    if (action === 'arn') { const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const op = String(args?.op || 'state'), wk = lgWeek(), free = A.arnFree !== wk;
      if (op === 'start') { if (A.arn && A.arn.st === 'on') return json({ error: 'on' }, 400);
        if (!free) { if ((A.coins ?? COIN_START) < ARN_COST) return json({ error: 'coins' }, 400); A.coins = (A.coins ?? COIN_START) - ARN_COST; } else A.arnFree = wk;
        A.arn = { run: Date.now(), st: 'on', w: 0, l: 0 }; await db.from('profiles').update({ ach: A }).eq('id', user.id); }
      if (op === 'quit' && A.arn && A.arn.st === 'on') { A.arn = { ...A.arn, st: 'done' }; await db.from('profiles').update({ ach: A }).eq('id', user.id); }
      const hall = (await lgFile(db, 'arena/hall.json')) || [];
      return json({ ok: true, run: A.arn || null, best: A.arnBest | 0, beat: A.arnBeat || {}, free: A.arnFree !== wk, cost: ARN_COST, lives: ARN_LIVES, coins: A.coins ?? COIN_START, ends: lgEnd(wk), hall: hall.slice(-30).reverse(),
        bosses: ARN.map((B) => ({ k: B.k, coins: B.coins, item: B.item || '', t: B.t || 0, blk: (B.blk || []).length, dbl: B.dbl || '', first: B.first ? 1 : 0, rr: B.rr ? 1 : 0, wind: B.wind ? 1 : 0, fog: B.fog ? 1 : 0, mir: B.mir ? 1 : 0, strict: B.strict ? 1 : 0 })) }); }
    // 1.9.0 stake tables («банк»): everyone puts the same stake in; the winners share the bank minus 4%. Kozel/Durak report the result
    // (≥ a minimum game time, a daily cap on winnings); nardy is settled by the server when the rated game ends (see rate()).
    if (action === 'stake') { const { data: p } = await db.from('profiles').select('ach,played,won').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const op = String(args?.op || ''); const now = Date.now(); const S = A.stk && A.stk.st === 'on' ? A.stk : null;
      const coins = () => A.coins ?? COIN_START; const save = async () => { await db.from('profiles').update({ ach: A }).eq('id', user.id); };
      if (op === 'open') { const g = String(args?.g || ''), s = Number(args?.s) | 0, n = Math.max(2, Math.min(6, Number(args?.n) | 0));
        if (!['nd', 'kz', 'dr'].includes(g) || !STK_S.includes(s)) return json({ error: 'bad_args' }, 400);
        const L = lvOf(lvXp(p, A)); if (L < (STK_LV[s] | 0)) return json({ error: 'level', need: STK_LV[s] }, 400);
        if (coins() < s) return json({ error: 'coins', coins: coins() }, 400);
        if (S) A.stkH = [...(A.stkH || []), { ...S, st: 'lost', end: now }].slice(-20);   // an old stake that was never closed stays in the bank
        const id = Math.random().toString(36).slice(2, 10); A.coins = coins() - s; A.stk = { id, g, s, n: g === 'nd' ? 2 : n, at: now, st: 'on' }; await save();
        return json({ ok: true, id, coins: A.coins, bank: s * (g === 'nd' ? 2 : n) }); }
      if (op === 'cancel') { if (!S || S.id !== String(args?.id || '')) return json({ error: 'no_stake' }, 400); if (S.go || now - S.at > (S.g === 'nd' ? 180e3 : 600e3) || (S.g === 'kz' && (A.kz?.at || 0) > S.at) || (S.g === 'dr' && (A.dur?.at || 0) > S.at)) return json({ error: 'late' }, 400);
        A.coins = coins() + S.s; A.stk = { ...S, st: 'back', end: now }; await save(); return json({ ok: true, coins: A.coins }); }
      if (op === 'go') { if (S && S.id === String(args?.id || '')) { A.stk = { ...S, go: now, ...(S.g === 'nd' && /^[a-z0-9]{4,16}$/.test(String(args?.gid || '')) ? { gid: String(args.gid) } : {}) }; await save(); } return json({ ok: true }); }
      if (op === 'close') { if (!S || S.id !== String(args?.id || '') || S.g === 'nd') return json({ error: 'no_stake' }, 400);
        const res = String(args?.res || 'lose'), los = Math.max(0, Math.min(S.g === 'dr' ? 1 : S.n - 1, Number(args?.l) | 0));   // 1.12.0: Durak has one loser, whatever the browser says
        const minT = S.g === 'kz' ? 120e3 : 45e3;
        // 1.20.0: these tables are never against people, whatever the browser says, so the daily limit always holds; leaving the table is a loss at any moment
        const Z = args?.left ? stkSettle(A, S.s, S.n, 1, 'lose', false, STK_DAY) : now - S.at < minT ? { got: S.s, part: 0 } : stkSettle(A, S.s, S.n, los, res, false, STK_DAY), got = Z.got;   // too short to count: the stake comes back
        A.coins = coins() + got; A.stk = { ...S, st: 'done', got, end: now }; A.stkH = [...(A.stkH || []), A.stk].slice(-20); await save(); return json({ ok: true, got, part: Z.part, coins: A.coins, bank: S.s * S.n }); }
      if (op === 'last') { const X = A.stk || null; return json({ ok: true, stk: X ? { id: X.id, g: X.g, s: X.s, n: X.n, st: X.st, got: X.got | 0 } : null, coins: coins() }); }
      return json({ error: 'bad_op' }, 400); }
    // 1.45.0: a finished game or coins spent in the shop count for the one who invited this player
    const prNote = async (id: string, A: any, g: number, sp: number) => { if (!A?.refBy || !(g || sp)) return; try { await db.rpc('partner_add', { _m: kyivDay().slice(0, 7), _ref: A.refBy, _fr: id, _g: g, _sp: Math.max(0, sp | 0) }); } catch (_) { /* never block the game */ } };
    if (action === 'partner') { if ((user as any).is_anonymous) return json({ error: 'not_registered' }, 400); const m = kyivDay().slice(0, 7), op = String(args?.op || 'me');
      const [{ data: rows }, { data: paid }] = await Promise.all([db.from('partner_log').select('m,friend,g,sp').eq('ref', user.id).order('m', { ascending: false }).limit(1000), db.from('partner_pay').select('m,lv,a,g,sp,pay,item').eq('ref', user.id).order('m', { ascending: false }).limit(12)]);
      const R = rows || [], done = new Set((paid || []).map((x: any) => x.m)); let prev: any = null;
      for (const pm of [...new Set(R.map((x: any) => x.m))].filter((x: any) => x < m && x <= PRT_LAST && !done.has(x)).slice(0, 3)) { const z = prtSum(R.filter((x: any) => x.m === pm)); if (z.lv) { prev = { m: pm, ...z }; break; } }
      if (op === 'claim') { if (!prev) return json({ ok: false, why: 'none' }); const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
        const A = { ...(p.ach || {}) }; A.owned = Array.isArray(A.owned) ? A.owned : []; let item = '', pay = prev.pay;
        if (prev.lv === 3 && !A.owned.includes(PRT_GOLD)) item = PRT_GOLD;
        else if (prev.lv >= 2) { const pool = (rs: string[]) => ['board', 'ck', 'dice', 'kzd', 'kzt'].flatMap((c) => Object.keys(SHOP_R[c]).filter((k) => rs.includes(SHOP_R[c][k])).map((k) => c + ':' + k)).filter((id) => shopPrice(id) > 0 && !A.owned.includes(id));
          const L = prev.lv === 3 && pool(['l']).length ? pool(['l']) : pool(['e']).length ? pool(['e']) : pool(['r']); if (L.length) item = L[crypto.getRandomValues(new Uint32Array(1))[0] % L.length]; else pay += 1000; }
        // the payout row goes first: its key (month, player) lets a second click through only once
        const { error } = await db.from('partner_pay').insert({ m: prev.m, ref: user.id, lv: prev.lv, a: prev.a, g: prev.g, sp: prev.sp, pay, item }); if (error) return json({ ok: false, why: 'done' });
        A.coins = (A.coins ?? COIN_START) + pay; if (item) A.owned = [...A.owned, item]; const { error: e2 } = await db.from('profiles').update({ ach: A }).eq('id', user.id);
        if (e2) { await db.from('partner_pay').delete().eq('m', prev.m).eq('ref', user.id); return json({ ok: false, why: 'save' }); }
        return json({ ok: true, got: pay, item, lv: prev.lv, coins: A.coins, owned: A.owned }); }
      // 1.47.0: referral coins: one exchange
      if (op === 'buy') { const k = args?.k === 'kolo' ? 'k_ck' : String(args?.k || ''), who = String(args?.contact || '').replace(/[<>]/g, '').trim().slice(0, 80), vid = /^v\d{1,6}$/.test(k) ? Number(k.slice(1)) : 0, uk = args?.lang !== 'en'; const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
        const own = Array.isArray(p.ach?.owned) ? p.ach.owned : []; let kind = 'coins', item = '', title = '', X: any = Object.hasOwn(REFX, k) ? REFX[k] : null;
        if (vid) { const { data: v } = await db.from('ref_vouchers').select('id,title,place,cost,lv,qty,live,kind').eq('id', vid).maybeSingle(); if (!v || !v.live || v.qty < 1) return json({ ok: false, why: 'gone' }); if (v.kind === 't' && who.length < 4) return json({ ok: false, why: 'contact' }); if (v.kind === 'm' && !/^(\+?38)?0\d{9}$/.test(who.replace(/[\s()-]/g, ''))) return json({ ok: false, why: 'phone' }); kind = 'voucher'; X = { lv: v.lv, c: v.cost }; title = v.title + (v.place ? ' · ' + v.place : ''); }
        else if (!X) return json({ error: 'bad_args' }, 400);
        else if (X.n) { item = String(X.n); title = X.n + (uk ? ' монет' : ' coins'); }
        else { kind = 'skin'; if (X.it) { if (own.includes(X.it)) return json({ ok: false, why: 'own' }); item = X.it; } else { const rr = k === 'leg' ? 'l' : 'e', L = ['board', 'ck', 'dice', 'kzd', 'kzt'].flatMap((c) => Object.keys(SHOP_R[c]).filter((z) => SHOP_R[c][z] === rr).map((z) => c + ':' + z)).filter((id) => shopPrice(id) > 0 && !own.includes(id)); if (!L.length) return json({ ok: false, why: 'own' }); item = L[crypto.getRandomValues(new Uint32Array(1))[0] % L.length]; } title = item; }
        const { data: no, error } = await db.rpc('ref_buy', { _ref: user.id, _kind: kind, _item: item, _title: title, _cost: X.c, _need: REFR[X.lv - 1], _v: vid || null }); if (error) return json({ ok: false, why: 'save' }); if (Number(no) < 0) return json({ ok: false, why: ['', 'lv', 'bal', 'gone'][-Number(no)] });
        if (kind === 'voucher' || kind === 'personal') { if (who) await db.from('ref_orders').update({ contact: who }).eq('id', Number(no)); try { const { data: ad } = await db.from('profiles').select('id,ach').eq('ach->>role', 'a').limit(5); await priv(db, ad || []); for (const a of ad || []) { if (a.ach?.push) await pushTo(db, [a], { title: 'Нове замовлення за коїни', body: title, tag: 'ref-' + no, url: '/' }); } } catch (_) { /* the order is in the admin list anyway */ } return json({ ok: true, kind, title }); }
        // the profile is read again: another tab may have changed the coins meanwhile
        const { data: p2 } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); const A = { ...(p2?.ach || {}) }; A.owned = Array.isArray(A.owned) ? A.owned : []; if (kind === 'coins') A.coins = (A.coins ?? COIN_START) + X.n; else A.owned = [...A.owned, item];
        const { error: e2 } = p2 ? await db.from('profiles').update({ ach: A }).eq('id', user.id) : { error: 1 as any }; if (e2) { await db.rpc('ref_back', { _id: Number(no), _only_new: false }); return json({ ok: false, why: 'save' }); }
        return json({ ok: true, kind, item: kind === 'skin' ? item : '', got: X.n | 0, coins: A.coins, owned: A.owned }); }
      const cur = R.filter((x: any) => x.m === m), { data: fr } = await db.from('profiles').select('id,name,av').eq('ach->>refBy', user.id).limit(200);
      const G: any = {}; cur.forEach((x: any) => { G[x.friend] = x.g | 0; });
      const friends = (fr || []).map((x: any) => ({ id: x.id, name: x.name || '', av: x.av || '', g: G[x.id] | 0 })).sort((a: any, b: any) => b.g - a.g).slice(0, 60);
      const [{ data: W }, { data: VL }, { data: OL }, { data: TD }] = await Promise.all([db.from('ref_wallet').select('earned,bal').eq('ref', user.id).maybeSingle(), db.from('ref_vouchers').select('id,title,place,cost,lv,qty,kind').eq('live', true).gt('qty', 0).order('cost').limit(30), db.from('ref_orders').select('id,kind,title,cost,status,code,at').eq('ref', user.id).order('at', { ascending: false }).limit(20), db.from('ref_day').select('friend,pts').eq('ref', user.id).gte('d', kyivDay().slice(0, 8) + '01').limit(1000)]);
      const PT: any = {}; (TD || []).forEach((x: any) => { PT[x.friend] = (PT[x.friend] | 0) + x.pts; }); friends.forEach((f: any) => { f.p = PT[f.id] | 0; }); const earned = W?.earned | 0;
      return json({ ok: true, m, n: (fr || []).length, friends, prev, earned, bal: W?.bal | 0, lv: (fr || []).length || earned ? refLv(earned) : 0, R: REFR, X: REFX, V: VL || [], O: OL || [] }); }
    // 1.44.0: a friend who came by an invite and finished 5 games of any kind — both get the bonus (x2 in December); the caller saves A, then runs the returned function to pay the inviter
    const ref5 = (A: any, played: any) => { if (!A.refBy || A.ref5 || (played | 0) + (A.kzR?.g | 0) + (A.drR?.g | 0) < 5) return async () => {};
      const bonus = new Date(Date.now() + 2 * 3600e3).getUTCMonth() === 11 ? 600 : 300; A.ref5 = Date.now(); A.coins = (A.coins ?? COIN_START) + bonus;
      return async () => { try { const { data: inv } = await db.from('profiles').select('ach').eq('id', A.refBy).maybeSingle(); if (!inv) return; const B = { ...(inv.ach || {}) }; B.refAct = (B.refAct | 0) + 1;
        if (B.refAct <= 50) { B.coins = (B.coins ?? COIN_START) + bonus; B.refGot = [...(Array.isArray(B.refGot) ? B.refGot : []), { t: Date.now(), n: bonus }].slice(-10); } await db.from('profiles').update({ ach: B }).eq('id', A.refBy); } catch (_) { /* never block the game */ } }; };
    if (action === 'dur') { const { data: p } = await db.from('profiles').select('ach,played').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      // Durak (bots, friends or players found online): counts for the tasks of the day, the contract, achievements and its own rating; 1.6.0: coins for a finished game (≥45 s), capped per day
      const A = { ...(p.ach || {}) }; const op = String(args?.op || '');
      if (op === 'start') { A.dur = { at: Date.now(), st: 'on' }; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true }); }
      if (op === 'end') { const T = A.dur; if (!T || T.st !== 'on') return json({ error: 'no_run' }, 400); A.dur = { ...T, st: 'done' }; const res = String(args?.res || '');
        let d = 0, got = 0; if (Date.now() - T.at >= 45e3 && ['win', 'lose', 'draw'].includes(res)) { const n = Math.max(2, Math.min(6, Number(args?.n) | 0)), win = res !== 'lose', mode = String(args?.mode || '');
          const R0 = A.drR || { r: 0, g: 0, w: 0 }; d = res === 'lose' ? -5 : res === 'draw' ? 4 : 8 + 2 * (n - 2); A.drR = { r: Math.max(0, (R0.r | 0) + d), g: (R0.g | 0) + 1, w: (R0.w | 0) + (res === 'win' ? 1 : 0) }; rhPush(A, 'dr', A.drR.r); spAdd(A, res === 'win');
          markMode(A, 'dr'); if (res === 'win') await CREW.win(db, user.id); try { FAIR.durak(A, win, n, mode, !!args?.fr); } catch (_) { /* never block the game */ }
          const day = kyivDay(); const td = A.drDay && A.drDay.d === day ? A.drDay : { d: day, n: 0 }; got = res === 'win' ? 30 + 10 * (n - 2) : res === 'draw' ? 10 : 0; if (A.stk && A.stk.g === 'dr' && (A.stk.st === 'on' ? Date.now() - A.stk.at < 3 * 3600e3 : A.stk.st === 'done' && Date.now() - (A.stk.end || 0) < 120e3)) got = 0; got = Math.max(0, Math.min(got, 200 - td.n)); td.n += got; A.drDay = td; A.coins = (A.coins ?? COIN_START) + got; }
        const rp5 = ref5(A, p.played); await db.from('profiles').update({ ach: A }).eq('id', user.id); await rp5(); if (Date.now() - T.at >= 45e3 && ['win', 'lose', 'draw'].includes(res)) await prNote(user.id, A, 1, 0); return json({ ok: true, drR: A.drR || null, d, got, coins: A.coins ?? COIN_START }); }
      if (op === 'top') { const { data: rows } = await db.from('profiles').select('id,name,av,drR:ach->drR').not('ach->drR', 'is', null).limit(3000);
        const L = (rows || []).filter((x: any) => x.drR && (x.drR.g | 0) > 0).map((x: any) => ({ id: x.id, n: x.name || '', av: x.av || '', r: x.drR.r | 0, w: x.drR.w | 0, g: x.drR.g | 0 })).sort((a: any, b: any) => b.r - a.r || b.w - a.w || a.g - b.g);
        const i = L.findIndex((x: any) => x.id === user.id); return json({ ok: true, top: L.slice(0, 100), me: i >= 0 ? { place: i + 1, ...L[i] } : null, total: L.length, drR: A.drR || null }); }
      return json({ error: 'op' }, 400); }
    if (action === 'kz') { const { data: p } = await db.from('profiles').select('ach,played').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      // Kozel (vs bots): coins for a finished game, capped per day; daily quests and one-time achievements
      const A = { ...(p.ach || {}) }; const op = String(args?.op || ''); const day = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
      const KZ_PAY: any = { win: 40, mid: 20, goat: 0 }, KZ_CAP = 300;
      if (op === 'start') { A.kz = { at: Date.now(), st: 'on' }; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true }); }
      if (op === 'end') { const T = A.kz; if (!T || T.st !== 'on') return json({ error: 'no_run' }, 400); const res = String(args?.res || 'goat'); let n = KZ_PAY[res] | 0; if (Date.now() - T.at < 120e3) n = 0; if (A.stk && A.stk.g === 'kz' && (A.stk.st === 'on' ? Date.now() - A.stk.at < 3 * 3600e3 : A.stk.st === 'done' && Date.now() - (A.stk.end || 0) < 120e3)) n = 0;
        const td = A.kzDay && A.kzDay.d === day ? A.kzDay : { d: day, n: 0 }; n = Math.max(0, Math.min(n, KZ_CAP - td.n)); td.n += n; A.kzDay = td; A.coins = (A.coins ?? COIN_START) + n; A.kz = { ...T, st: 'done' };
        let rk: any = null; if (Date.now() - T.at >= 120e3 && ['win', 'mid', 'goat'].includes(res)) { const np = Math.max(2, Math.min(4, Number(args?.n) | 0)); rk = kzRate(A.kzR, res, np, !!args?.clean && res === 'win', !!args?.fr); A.kzR = rk.R; rhPush(A, 'kz', rk.R.r | 0); }
        if (Date.now() - T.at >= 120e3 && ['win', 'mid', 'goat'].includes(res)) { markMode(A, 'kz'); spAdd(A, res === 'win'); if (res === 'win') await CREW.win(db, user.id); }
        if (Date.now() - T.at >= 120e3 && ['win', 'mid', 'goat'].includes(res)) try { FAIR.kozel(A, res, args?.ev, !!args?.boss, !!args?.fr); } catch (_) { /* never block the game */ }
        const rp5 = ref5(A, p.played); await db.from('profiles').update({ ach: A }).eq('id', user.id); await rp5(); if (Date.now() - T.at >= 120e3) await prNote(user.id, A, 1, 0); return json({ ok: true, coins: A.coins, got: n, kzR: A.kzR || null, d: rk ? rk.d : 0 }); }
      if (op === 'top') { const { data: rows } = await db.from('profiles').select('id,name,av,kzR:ach->kzR').not('ach->kzR', 'is', null).limit(3000);
        const L = (rows || []).filter((x: any) => x.kzR && (x.kzR.g | 0) > 0).map((x: any) => ({ id: x.id, n: x.name || '', av: x.av || '', r: x.kzR.r | 0, w: x.kzR.w | 0, g: x.kzR.g | 0, goat: x.kzR.goat | 0, h: String(x.kzR.h || '') })).sort((a: any, b: any) => b.r - a.r || b.w - a.w || a.g - b.g);
        const i = L.findIndex((x: any) => x.id === user.id); return json({ ok: true, top: L.slice(0, 100), me: i >= 0 ? { place: i + 1, ...L[i] } : null, total: L.length, kzR: A.kzR || null }); }
      if (op === 'reward') { const kind = String(args?.kind || ''), key = String(args?.key || '').replace(/[^a-z0-9]/g, '').slice(0, 12);
        if (kind === 'q3') { const i = ['q0', 'q1', 'q2'].indexOf(key); if (i < 0) return json({ error: 'key' }, 400); const Q = A.kzQ3 && A.kzQ3.d === day ? A.kzQ3 : { d: day, got: [] }; if (Q.got.includes(i)) return json({ error: 'done' }, 400); Q.got = [...Q.got, i]; A.kzQ3 = Q; A.coins = (A.coins ?? COIN_START) + 150; }
        else if (kind === 'ach') { const n = KZ_ACH[key]; if (!n) return json({ error: 'key' }, 400); const got = A.kzAch || []; if (got.includes(key)) return json({ error: 'done' }, 400); A.kzAch = [...got, key]; A.coins = (A.coins ?? COIN_START) + n; }
        else return json({ error: 'kind' }, 400);
        await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, coins: A.coins }); }
      return json({ error: 'op' }, 400); }
    if (action === 'club') { const { data: p } = await db.from('profiles').select('id,name,av,rating,ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const op = String(args?.op || 'mine'); const saveA = async () => { await db.from('profiles').update({ ach: A }).eq('id', user.id); };
      const list = async () => { const I = (await lgFile(db, 'club/index.json')) || {}; const wk = lgWeek(); return Object.entries(I).map(([id, c]: any) => ({ id, name: c.name, tag: c.tag, n: c.n | 0, wp: c.wk === wk ? c.wp | 0 : 0 })).sort((a: any, b: any) => b.wp - a.wp || b.n - a.n).slice(0, 40); };
      const clean = (x: any, n: number) => String(x || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
      if (op === 'create') { if (A.club) return json({ error: 'in_club' }, 400); const name = clean(args?.name, 24), tag = clean(args?.tag, 4).toUpperCase().replace(/[^A-ZА-ЯІЇЄҐ0-9]/g, '');
        if (name.length < 3 || tag.length < 2) return json({ error: 'bad_name' }, 400); if ((A.coins ?? COIN_START) < CL_COST) return json({ error: 'coins' }, 400);
        const I = (await lgFile(db, 'club/index.json')) || {}; if (Object.values(I).some((c: any) => String(c.name).toLowerCase() === name.toLowerCase())) return json({ error: 'taken' }, 400);
        const id = Math.random().toString(36).slice(2, 10); const C = { id, name, tag, owner: user.id, m: [user.id], at: Date.now(), wk: lgWeek(), wp: {}, chat: [], pz: {}, last: null };
        await lgSave(db, clPath(id), C); await clIndex(db, C); A.club = id; A.coins = (A.coins ?? COIN_START) - CL_COST; await saveA(); return json({ ok: true, id, coins: A.coins }); }
      if (op === 'join') { if (A.club) return json({ error: 'in_club' }, 400); const id = String(args?.id || '').replace(/[^a-z0-9]/g, ''); const C = await lgFile(db, clPath(id)); if (!C) return json({ error: 'not_found' }, 404);
        if (C.m.length >= CL_MAX) return json({ error: 'full' }, 400); if ((C.ban || []).includes(user.id)) return json({ error: 'banned' }, 403);
        clRoll(C); if (!C.m.includes(user.id)) C.m.push(user.id); C.chat = [...(C.chat || []), { u: '', n: '', t: Date.now(), x: '+' + (p.name || '') }].slice(-60); await lgSave(db, clPath(id), C); await clIndex(db, C); A.club = id; await saveA(); return json({ ok: true, id }); }
      if (op === 'list') return json({ ok: true, clubs: await list() });
      if (op === 'peek') { const C = await lgFile(db, clPath(String(args?.id || '').replace(/[^a-z0-9]/g, ''))); if (!C) return json({ ok: false }); return json({ ok: true, id: C.id, name: C.name, tag: C.tag, n: C.m.length, max: CL_MAX, mine: A.club === C.id }); }
      if (!A.club) return json({ ok: true, club: null, clubs: await list(), cost: CL_COST, max: CL_MAX });
      const C = await lgFile(db, clPath(A.club)); if (!C || !C.m.includes(user.id)) { delete A.club; await saveA(); return json({ ok: true, club: null, clubs: await list(), cost: CL_COST, max: CL_MAX }); }
      let dirty = clRoll(C);
      if (op === 'leave') { C.m = C.m.filter((x: string) => x !== user.id); if (C.wp) delete C.wp[user.id]; delete A.club; await saveA();
        if (!C.m.length) { await db.storage.from('srv').remove([clPath(C.id)]); await clIndex(db, C, true); return json({ ok: true, club: null }); }
        if (C.owner === user.id) C.owner = C.m[0]; C.chat = [...(C.chat || []), { u: '', n: '', t: Date.now(), x: '-' + (p.name || '') }].slice(-60); await lgSave(db, clPath(C.id), C); await clIndex(db, C); return json({ ok: true, club: null }); }
      if (op === 'kick') { const id = String(args?.id || ''); if (C.owner !== user.id || id === user.id || !C.m.includes(id)) return json({ error: 'no' }, 403);
        C.m = C.m.filter((x: string) => x !== id); C.ban = [...(C.ban || []), id].slice(-50); if (C.wp) delete C.wp[id];
        const { data: o } = await db.from('profiles').select('ach').eq('id', id).maybeSingle(); if (o && o.ach?.club === C.id) { const B = { ...o.ach }; delete B.club; await db.from('profiles').update({ ach: B }).eq('id', id); }
        dirty = true; }
      if (op === 'say') { const x = clean(args?.text, 200); if (!x) return json({ error: 'empty' }, 400); const last = (C.chat || []).filter((m: any) => m.u === user.id).slice(-1)[0]; if (last && Date.now() - last.t < 2500) return json({ error: 'too_often' }, 429);
        C.chat = [...(C.chat || []), { u: user.id, n: String(p.name || '').slice(0, 20), t: Date.now(), x }].slice(-60); dirty = true; }
      let got = 0; if (op === 'claim' && C.pz && C.pz[user.id]) { got = C.pz[user.id] | 0; delete C.pz[user.id]; A.coins = (A.coins ?? COIN_START) + got; await saveA(); dirty = true; }
      if (dirty) { await lgSave(db, clPath(C.id), C); await clIndex(db, C); }
      const { data: ms } = await db.from('profiles').select('id,name,av,rating,ach->days').in('id', C.m);
      const M = (ms || []).map((r: any) => ({ id: r.id, n: r.name || '', av: r.av || '', r: r.rating || 1000, wp: (C.wp || {})[r.id] | 0, last: Array.isArray(r.days) ? r.days.slice(-1)[0] : null, own: r.id === C.owner ? 1 : 0, me: r.id === user.id ? 1 : 0 }))
        .sort((a: any, b: any) => b.wp - a.wp || b.r - a.r);
      const avg = M.length ? Math.round(M.slice().sort((a: any, b: any) => b.r - a.r).slice(0, 10).reduce((s: number, x: any) => s + x.r, 0) / Math.min(10, M.length)) : 0;
      const nm: any = {}; M.forEach((x: any) => nm[x.id] = x.n);
      return json({ ok: true, got, coins: A.coins, cost: CL_COST, max: CL_MAX, prize: CL_PRIZE, ends: lgEnd(C.wk), club: { id: C.id, name: C.name, tag: C.tag, own: C.owner === user.id, n: C.m.length, avg, wp: M.reduce((s: number, x: any) => s + x.wp, 0),
        m: M, chat: (C.chat || []).slice(-40), pz: (C.pz || {})[user.id] | 0, last: C.last ? { wk: C.last.wk, top: C.last.top.map((x: any) => ({ n: nm[x.u] || '—', p: x.p, me: x.u === user.id ? 1 : 0 })) } : null }, clubs: op === 'mine' ? await list() : [] }); }
    // 1.65.0: one reward for every rank reached in each game, once (the table is the same as RKW in the site)
    if (action === 'rank') { const g = String(args?.g || ''), i = Math.round(Number(args?.i)); const W = RK_W[g]?.[i]; if (!W) return json({ ok: false, why: 'none' });
      const { data: p } = await db.from('profiles').select('ach,rating,rgames').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const C = { ...(A.rkc || {}) }; const cl: number[] = Array.isArray(C[g]) ? C[g] : [];
      let pk = 0; if (g === 'nd') { if ((p.rgames ?? 0) >= 10) pk = Math.max(p.rating ?? 1000, A.peak | 0); } else if (g === 'kz') pk = Math.max(A.kzR?.r | 0, A.kzR?.pk | 0); else pk = A.drR?.r | 0;
      if (g !== 'nd' || (p.rgames ?? 0) >= 10) for (const x of ((A.rg || {})[g] || [])) pk = Math.max(pk, x[1] | 0);
      if (cl.includes(i) || pk < RK_T[g][i]) return json({ ok: false, why: 'none' });
      let got = W.c | 0, item = ''; A.owned = Array.isArray(A.owned) ? A.owned : []; if (W.i) { if (A.owned.includes(W.i)) got += SP_DUP; else { A.owned = [...A.owned, W.i]; item = W.i; } }
      A.coins = (A.coins ?? COIN_START) + got; C[g] = [...cl, i]; A.rkc = C; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got, item, coins: A.coins, rkc: A.rkc }); }
    if (action === 'path') { const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const S = spRoll(A); const cl = Array.isArray(S.cl) ? S.cl : []; const op = String(args?.op || '');
      if (op === 'claim') { const i = Math.round(Number(args?.i)); const st = SP_STEPS[i]; if (!st || cl.includes(i) || (S.p | 0) < st.p) return json({ ok: false, why: 'none' });
        let got = st.c | 0, item = ''; A.owned = Array.isArray(A.owned) ? A.owned : [];
        if (st.i) { if (A.owned.includes(st.i)) got = SP_DUP; else { A.owned = [...A.owned, st.i]; item = st.i; } }
        A.coins = (A.coins ?? COIN_START) + got; A.sp = { ...S, cl: [...cl, i] }; await db.from('profiles').update({ ach: A }).eq('id', user.id);
        return json({ ok: true, got, item, coins: A.coins, p: A.sp.p | 0, cl: A.sp.cl }); }
      return json({ ok: true, s: S.s, ends: ssEnds(), p: S.p | 0, cl, steps: SP_STEPS, dup: SP_DUP }); }
    if (action === 'season') { const { data: p } = await db.from('profiles').select('ach,rating').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const before = JSON.stringify([A.ss, A.ssEnd]); const S = ssRoll(A, p.rating | 0); const op = String(args?.op || '');
      if (op === 'end') { if (!A.ssEnd) return json({ ok: false, why: 'none' }); const ti = ssTier(A.ssEnd.pk), got = SS_PRIZE[ti]; A.coins = (A.coins ?? COIN_START) + got; A.sbad = [...(Array.isArray(A.sbad) ? A.sbad : []), { s: A.ssEnd.s, t: ti }].slice(-24); delete A.ssEnd;
        await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got, t: ti, coins: A.coins }); }
      if (op === 'ach') { const D = SS_ACH.find((x) => x.k === String(args?.k || '')); if (!D || (S.cl && S.cl[D.k]) || ssProg(S, D.k) < D.n) return json({ ok: false, why: 'none' });
        S.cl = { ...(S.cl || {}), [D.k]: 1 }; A.coins = (A.coins ?? COIN_START) + D.c; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: D.c, coins: A.coins }); }
      if (JSON.stringify([A.ss, A.ssEnd]) !== before) await db.from('profiles').update({ ach: A }).eq('id', user.id);
      const { data: rows } = await db.from('profiles').select('id,name,av,ach->ss').eq('ach->ss->>s', S.s).limit(2000);
      const L = (rows || []).map((r: any) => ({ id: r.id, n: r.name || '', av: r.av || '', pk: r.ss?.pk | 0, g: r.ss?.g | 0, w: r.ss?.w | 0 })).filter((r: any) => r.g >= SS_MIN && r.pk > 0).sort((a: any, b: any) => b.pk - a.pk || b.w - a.w);
      const meI = L.findIndex((r: any) => r.id === user.id);
      const end = A.ssEnd ? { ...A.ssEnd, t: ssTier(A.ssEnd.pk), prize: SS_PRIZE[ssTier(A.ssEnd.pk)] } : null;
      return json({ ok: true, s: S.s, ends: ssEnds(), min: SS_MIN, th: SS_TH, prize: SS_PRIZE, n: L.length, me: { g: S.g | 0, w: S.w | 0, m: S.m | 0, bs: S.bs | 0, pk: S.pk | 0, r0: S.r0 | 0, rank: meI + 1 },
        ach: SS_ACH.map((D) => ({ k: D.k, n: D.n, c: D.c, v: ssProg(S, D.k), cl: !!(S.cl && S.cl[D.k]) })), top: L.slice(0, 50).map((r: any) => ({ n: r.n, av: r.av, pk: r.pk, w: r.w, g: r.g, me: r.id === user.id ? 1 : 0 })), end, bad: A.sbad || [] }); }
    if (action === 'rem') { const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400); const A = { ...(p.ach || {}) }; if (args?.on) delete A.noRem; else A.noRem = 1; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, on: !A.noRem }); }
    if (action === 'title') { const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const k = String(args?.k || ''); if (k && !(A.ach2 && A.ach2[k])) return json({ error: 'locked' }, 400);
      if (k) A.tt = k; else delete A.tt; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, tt: A.tt || '' }); }
    // the campaign: a won chapter game gives its prizes once and opens the next chapter
    // the campaign puzzle (step 1) of the current chapter, solved on the site
    if (action === 'c2') {   // 0.132: part II — state, a challenge, a boss, a choice, the mirror, a fork back to a chapter
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const S = c2State(A); const op = String(args?.op || 'state'), n = Math.round(Number(args?.ch) || 0);
      const out = () => json({ ok: true, open: C2_OPEN(A, user), c2: S, coins: A.coins ?? COIN_START, ach2: A.ach2 || {} });
      if (op === 'state') return out();
      if (!C2_OPEN(A, user)) return json({ error: 'c2_locked' }, 400);
      const pay = (c: number) => { A.coins = (A.coins ?? COIN_START) + c; return c; }, ach = (k: string) => { A.ach2 = { ...(A.ach2 || {}) }; if (!A.ach2[k]) A.ach2[k] = Date.now(); };
      const allE = () => [1, 2, 3, 4].every((k) => S.e[k]);
      const can = n >= 1 && n <= 9 ? n <= (S.ch | 0) + 1 : n >= 10 && n <= 13 ? (S.ch | 0) >= 9 && S.end === n - 9 : n === 14 ? allE() : false;
      let got = 0, cs: any = null; const items: string[] = [];
      if (op === 'fork') { if (n < 1 || n > 9 || n > (S.ch | 0) + 1) return json({ error: 'c2_locked' }, 400);
        S.ch = Math.min(S.ch | 0, n - 1); for (const K of ['s', 'w', 'c', 'f']) { const o: any = {}; for (const k of Object.keys(S[K] || {})) if (+k < n) o[k] = S[K][k]; S[K] = o; }
        if (n <= 7) S.vb = 0; S.m = ''; S.end = 0; S.ef = 0; }
      else if (!can) return json({ error: 'c2_locked' }, 400);
      else if (op === 'step') { if (n > 8 || S.s[n]) return out(); S.s = { ...S.s, [n]: 1 };
        if (n === 7) S.vb = args?.vb ? 1 : 0; if (n === 8 && args?.clean) S.f = { ...S.f, 8: 1 }; if (n === 6 && args?.clean) ach('c2voice');
        if (!S.ps[n]) { S.ps = { ...S.ps, [n]: 1 }; got = pay(C2B[n].sc); } }
      else if (op === 'mirror') { if (n !== 9 || S.w[9]) return json({ error: 'bad_args' }, 400); const k = String(args?.k || ''); S.m = k === 'h' || k === 't' ? k : ''; }
      else if (op === 'win') { const gid = String(args?.gid || ''); if (!/^[a-z0-9]{4,16}$/.test(gid)) return json({ error: 'bad_game' }, 400);
        const { data: g } = await db.from('games').select('p1,state').eq('id', gid).maybeSingle(); const st = g?.state;
        if (!st || g.p1 !== user.id || st.c2 !== n || st.phase !== 'over' || st.result?.winner !== 'p1') return json({ error: 'not_won' }, 400);
        if (n <= 8 && !S.s[n]) return json({ error: 'c2_step' }, 400);
        S.w = { ...S.w, [n]: 1 }; if (!S.pw[n]) { S.pw = { ...S.pw, [n]: 1 }; got = pay(c2Boss(n, S).coins); }
        A.owned = Array.isArray(A.owned) ? A.owned : []; const road = C2_ROAD[n]; if (road && !A.owned.includes(road)) { A.owned.push(road); cs = { got: road, rar: rarOf(road), dup: false }; }
        for (const id of C2_ENDI[n] || []) if (!A.owned.includes(id)) { A.owned.push(id); items.push(id); }
        if (n === 1) ach('c2druzi');
        if (n >= 10 && n <= 13) { const e = n - 9; S.e = { ...S.e, [e]: 1 }; S.ef = 1; ach('c2e' + e); }
        if (n === 14) { S.x = 1; ach('c2all'); } }
      else if (op === 'choice') { const k = args?.k === 'b' ? 'b' : 'a'; if (n > 9 || !S.w[n]) return json({ error: 'not_won' }, 400);
        S.c = { ...S.c, [n]: k }; if (n === 2 && k === 'b' && !S.ps.key) { S.ps = { ...S.ps, key: 1 }; got = pay(300); }
        if ((S.ch | 0) < n) S.ch = n; if (n === 9) S.end = c2End(S); }
      else if (op === 'reset' && (A.tester || isAdminUser(user))) { A.c2 = { v: 2 }; Object.assign(S, c2State({ c2: { v: 2 } })); }
      else return json({ error: 'bad_args' }, 400);
      A.c2 = S; await db.from('profiles').update({ ach: A }).eq('id', user.id); const r = await out(); const j = await r.json(); return json({ ...j, got, case: cs, items, owned: A.owned });
    }
    if (action === 'campstep') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const done = A.camp | 0, n = Math.round(Number(args?.n));
      if (n !== done + 1 || n > CAMP.length - 1) return json({ ok: true, already: true, camp: done, cs: A.cs | 0, coins: A.coins ?? COIN_START });
      if ((A.cs | 0) >= 1) return json({ ok: true, already: true, camp: done, cs: A.cs | 0, coins: A.coins ?? COIN_START });
      A.cs = 1; A.coins = (A.coins ?? COIN_START) + CAMP_STEP_COINS[1]; await db.from('profiles').update({ ach: A }).eq('id', user.id);
      return json({ ok: true, camp: done, cs: 1, coins: A.coins, gotCoins: CAMP_STEP_COINS[1] });
    }
    if (action === 'camp') {
      const gid = String(args?.gid || ''); if (!/^[a-z0-9]{4,16}$/.test(gid)) return json({ error: 'bad_game' }, 400);
      const { data: g } = await db.from('games').select('p1,state').eq('id', gid).maybeSingle(); const st = g?.state;
      if (!st || g.p1 !== user.id || !st.camp || st.phase !== 'over' || st.result?.winner !== 'p1') return json({ error: 'not_won' }, 400);
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; A.owned = Array.isArray(A.owned) ? A.owned : []; const done = A.camp | 0, n = st.camp | 0, CH = CAMP[n];
      if (!CH || n > done + 1) return json({ error: 'camp_locked' }, 400);
      if (st.campStep === 2) {   // a minor opponent beaten: step 2 of the current chapter
        if (n !== done + 1 || (A.cs | 0) >= 2) return json({ ok: true, already: true, step: 2, camp: done, cs: A.cs | 0, coins: A.coins ?? COIN_START, owned: A.owned });
        A.cs = 2; A.coins = (A.coins ?? COIN_START) + CAMP_STEP_COINS[2]; await db.from('profiles').update({ ach: A }).eq('id', user.id);
        return json({ ok: true, step: 2, camp: done, cs: 2, coins: A.coins, owned: A.owned, gotCoins: CAMP_STEP_COINS[2] });
      }
      if (n <= done) return json({ ok: true, already: true, camp: done, coins: A.coins ?? COIN_START, owned: A.owned });
      const got = CH.items.filter((id: string) => !A.owned.includes(id)); A.owned = [...A.owned, ...got]; A.coins = (A.coins ?? COIN_START) + CH.coins; A.camp = n; A.cs = 0;
      await db.from('profiles').update({ ach: A }).eq('id', user.id);
      return json({ ok: true, camp: n, cs: 0, coins: A.coins, owned: A.owned, got, gotCoins: CH.coins });
    }
    // open lobbies: games with custom rules that wait for a second player
    if (action === 'lobbies') {
      const since = new Date(Date.now() - 30 * 60e3).toISOString();
      const { data } = await db.from('games').select('id,p1,state,updated_at').is('p2', null).eq('state->rules->>open', 'true').eq('state->>phase', 'opening').gte('updated_at', since).order('updated_at', { ascending: false }).limit(30);
      return json({ rows: (data || []).filter((g: any) => !g.state?.p2).map((g: any) => ({ id: g.id, mine: g.p1 === user.id, name: g.state?.names?.p1 || '', av: g.state?.avs?.p1 || '', rating: g.state?.ratings?.p1 || 1000, rules: g.state.rules, at: g.updated_at })) });
    }
    // 0.98: the player's real name and country (HLTV-style card). Optional; shown to everyone only when the player turns it on.
    if (action === 'ident') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) };
      const BAD = /(хуй|хуя|хуё|пизд|бляд|блят|єбан|ебан|ёбан|йоба|мудак|мудил|сука|шлюх|підор|пидор|пидар|гандон|залуп|fuck|shit|bitch|cunt|nigg|fagg|whore|pussy|hitler)/i;
      const clean = (v: any) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 20);
      const okName = (v: string) => !v || (/^[\p{L}][\p{L}'’ -]{0,19}$/u.test(v) && !BAD.test(v));
      const fn = clean(args?.fn), ln = clean(args?.ln), cc = String(args?.cc || '').toLowerCase(), show = !!args?.show;
      const CCS = ['ua','am','az','ge','kz','uz','kg','tj','tm','md','tr','il','cy','gr','pl','cz','sk','lt','lv','ee','de','at','ch','nl','be','fr','it','es','pt','gb','ie','se','no','fi','dk','us','ca','ae','ro','bg','hu','hr'];
      if (!okName(fn) || !okName(ln)) return json({ ok: false, why: 'bad_name' });
      if (cc && !CCS.includes(cc)) return json({ ok: false, why: 'bad_cc' });
      if (cc) A.cc = cc; else delete A.cc;
      if (show && (fn || ln)) A.idn = { fn, ln }; else delete A.idn;
      const { error } = await db.from('profiles').update({ ach: A }).eq('id', user.id); if (error) return json({ error: error.message }, 500);
      return json({ ok: true, idn: A.idn || null, cc: A.cc || '' });
    }
    if (action === 'shop') {
      const op = String(args?.op || '');
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; A.owned = Array.isArray(A.owned) ? A.owned : [];
      if (op === 'migrate') {
        if (A.mig15) return json({ ok: true, coins: A.coins ?? COIN_START, owned: A.owned, gift: 0 });
        const old = new Date(user.created_at).getTime() < SHOP_OPEN; A.mig15 = Date.now(); let gift = 0;
        if (old) { gift = 3000; A.coins = (A.coins ?? COIN_START) + gift; A.founder = 1; }
        await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, coins: A.coins ?? COIN_START, owned: A.owned, gift });
      }
      if (op === 'buy') {
        const id = String(args?.id || ''); let price = shopCost(id); if (!price) return json({ error: 'not_for_sale' }, 400); if (id === shopDeal() && FAIR.diceDeal(A)) price = Math.round(price * 0.75 / 10) * 10;
        if (A.owned.includes(id)) return json({ ok: true, coins: A.coins ?? COIN_START, owned: A.owned });
        const coins = A.coins ?? COIN_START; if (coins < price) return json({ error: 'no_coins', coins }, 400);
        A.coins = coins - price; const paid = adOff(A, price); A.owned = [...A.owned, id]; await db.from('profiles').update({ ach: A }).eq('id', user.id);
        await prNote(user.id, A, 0, paid); return json({ ok: true, coins: A.coins, owned: A.owned, price });
      }
      if (op === 'case') {
        const ck = String(args?.id || ''), C = CASES[ck]; if (!C) return json({ error: 'not_for_sale' }, 400);
        const coins = A.coins ?? COIN_START; if (coins < C.price) return json({ error: 'no_coins', coins }, 400);
        const P = { ...(A.cpity || {}) }; const pity = (P[ck] | 0) + 1; const tiers = ['c', 'r', 'e', 'l'].filter((r) => C.items.some((i: string) => rarOf(i) === r));
        const R = (crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296);
        let pool = pity >= 10 ? tiers.filter((r) => r === 'e' || r === 'l') : tiers; if (!pool.length) pool = tiers;
        const tot = pool.reduce((a, r) => a + CASE_ODDS[r], 0); let x = R * tot, rar = pool[pool.length - 1]; for (const r of pool) { if (x < CASE_ODDS[r]) { rar = r; break; } x -= CASE_ODDS[r]; }
        const ofR = C.items.filter((i: string) => rarOf(i) === rar), fresh = ofR.filter((i: string) => !A.owned.includes(i));
        const R2 = crypto.getRandomValues(new Uint32Array(1))[0]; const got = (fresh.length ? fresh : ofR)[R2 % (fresh.length || ofR.length)]; const dup = !fresh.length;
        A.coins = coins - C.price; const paid = adOff(A, C.price); if (!dup) A.owned = [...A.owned, got]; else FAIR.give(A, got);   // 1.3: a duplicate turns into shards
        P[ck] = rar === 'e' || rar === 'l' ? 0 : pity; A.cpity = P; A.cases = (A.cases | 0) + 1;
        await db.from('profiles').update({ ach: A }).eq('id', user.id);
        await prNote(user.id, A, 0, paid); return json({ ok: true, got, rar, dup, refund: 0, sh: dup ? (SH_DUP[rar] | 0) : 0, shards: A.sh | 0, coins: A.coins, owned: A.owned, pity: P[ck] });
      }
      if (op === 'bundle') {
        const b = String(args?.id || ''); if (!BUNDLES[b]) return json({ error: 'not_for_sale' }, 400);
        const { miss, price } = bundleCost(b, A.owned); if (!miss.length) return json({ ok: true, coins: A.coins ?? COIN_START, owned: A.owned });
        const coins = A.coins ?? COIN_START; if (coins < price) return json({ error: 'no_coins', coins }, 400);
        A.coins = coins - price; const paid = adOff(A, price); A.owned = [...A.owned, ...miss]; await db.from('profiles').update({ ach: A }).eq('id', user.id);
        await prNote(user.id, A, 0, paid); return json({ ok: true, coins: A.coins, owned: A.owned, price, got: miss });
      }
      if (op === 'phpack') {
        const b = String(args?.id || ''); if (!PH_PACKS[b]) return json({ error: 'not_for_sale' }, 400);
        const { miss, price } = phPackCost(b, A.owned); if (!miss.length) return json({ ok: true, coins: A.coins ?? COIN_START, owned: A.owned });
        const coins = A.coins ?? COIN_START; if (coins < price) return json({ error: 'no_coins', coins }, 400);
        A.coins = coins - price; const paid = adOff(A, price); A.owned = [...A.owned, ...miss]; await db.from('profiles').update({ ach: A }).eq('id', user.id);
        await prNote(user.id, A, 0, paid); return json({ ok: true, coins: A.coins, owned: A.owned, price, got: miss });
      }
      if (op === 'pack') {
        const b = String(args?.id || ''); if (!PT_PACKS[b]) return json({ error: 'not_for_sale' }, 400);
        const { miss, price } = packCost(b, A.owned); if (!miss.length) return json({ ok: true, coins: A.coins ?? COIN_START, owned: A.owned });
        const coins = A.coins ?? COIN_START; if (coins < price) return json({ error: 'no_coins', coins }, 400);
        A.coins = coins - price; const paid = adOff(A, price); A.owned = [...A.owned, ...miss]; await db.from('profiles').update({ ach: A }).eq('id', user.id);
        await prNote(user.id, A, 0, paid); return json({ ok: true, coins: A.coins, owned: A.owned, price, got: miss });
      }
      return json({ error: 'bad_op' }, 400);
    }
    // 0.54: one client in the lobby reports how many people are online right now (the max per 5-minute slot is kept)
    if (action === 'onl') { const n = Math.max(0, Math.min(5000, Math.round(Number(args?.n) || 0))); if (!n) return json({ ok: true });
      const b = new Date(Math.floor(Date.now() / 3e5) * 3e5).toISOString(); const { data: ex } = await db.from('online_log').select('n').eq('b', b).maybeSingle();
      if (!ex || (ex.n | 0) < n) await db.from('online_log').upsert({ b, n }); return json({ ok: true }); }
    // a player opened the site today (once a day from the client)
    if (action === 'seen') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ ok: false });
      const A = { ...(p.ach || {}) }; const day = kyivDay();
      // where the player plays from: tg = Telegram Mini App, app = the site installed as an app, web = browser
      const plat = ['tg', 'app', 'web', 'cg'].includes(args?.plat) ? args.plat : 'web', pf = plat + 'd';
      if (!(A.days || []).includes(day) || !(A[pf] || []).includes(day) || A.plat !== plat || (A.role || '') !== (isAdminUser(user) ? 'a' : A.tester ? 't' : '')) { const role = isAdminUser(user) ? 'a' : A.tester ? 't' : ''; if (role) A.role = role; else delete A.role; markDay(A, 'days', day); markDay(A, pf, day); A.plat = plat; await db.from('profiles').update({ ach: A }).eq('id', user.id); }
      return json({ ok: true, admin: isAdminUser(user), tester: !!A.tester });
    }
    if (action === 'test') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); const A = { ...(p?.ach || {}) };
      if (!A.tester && !isAdminUser(user)) return json({ error: 'forbidden' }, 403);
      if (String(args?.op) === 'camp_set') { A.camp = Math.max(0, Math.min(CAMP.length - 1, Math.round(Number(args?.camp) || 0))); A.cs = Math.max(0, Math.min(2, Math.round(Number(args?.cs) || 0))); if (A.camp >= CAMP.length - 1) A.cs = 0;
        await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, camp: A.camp, cs: A.cs }); }
      return json({ error: 'bad_op' }, 400);
    }
    if (action === 'admin') {
      if (!isAdminUser(user)) return json({ error: 'forbidden' }, 403);
      const op = String(args?.op || '');
      if (op === 'me') return json({ ok: true });
      // 1.15.0: the admin's own list of what the ad networks have earned (typed in by hand from their accounts)
      if (op === 'earn') { const E: any = (await lgFile(db, 'earn.json')) || { list: [] }; const L: any[] = Array.isArray(E.list) ? E.list : [];
        if (args?.add) { const n = Math.round(Number(args.add.n) * 100) / 100, s = ['adsgram', 'playgama', 'gamemonetize', 'gamedistribution', 'other'].includes(args.add.s) ? args.add.s : 'other', d = /^\d{4}-\d\d-\d\d$/.test(args.add.d || '') ? args.add.d : kyivDay(); if (!(n > 0 && n < 1e6)) return json({ error: 'bad_args' }, 400); L.push({ id: rndTok(8), d, s, n }); }
        if (args?.del) { const i = L.findIndex((x) => x.id === args.del); if (i >= 0) L.splice(i, 1); }
        if (args?.add || args?.del) await lgSave(db, 'earn.json', { list: L.slice(-1000) });
        return json({ ok: true, list: L.slice().sort((a, b) => a.d < b.d ? 1 : -1) }); }
      // 1.47.0: vouchers and their orders
      if (op === 'ref') { const S = (x: any, n: number) => String(x ?? '').replace(/[<>]/g, '').trim().slice(0, n), I = (x: any, a: number, b: number) => Math.max(a, Math.min(b, Math.round(Number(x) || 0))); let err = '';
        if (args?.add) { const v = args.add, title = S(v.title, 60), cost = I(v.cost, 0, 1e6); if (!title || cost < 1) return json({ error: 'bad_args' }, 400); const { error } = await db.from('ref_vouchers').insert({ title, place: S(v.place, 60), cost, lv: I(v.lv, 3, 5), qty: I(v.qty, 1, 999), kind: ['t', 'm'].includes(v.kind) ? v.kind : 'v' }); if (error) err = 'save'; }
        if (args?.off) await db.from('ref_vouchers').update({ live: false }).eq('id', I(args.off, 0, 1e9)); if (args?.on) await db.from('ref_vouchers').update({ live: true }).eq('id', I(args.on, 0, 1e9)); if (args?.rm) await db.from('ref_vouchers').update({ live: false, gone: true }).eq('id', I(args.rm, 0, 1e9));
        if (args?.set) { const v = args.set, title = S(v.title, 60), cost = I(v.cost, 0, 1e6); if (!title || cost < 1) return json({ error: 'bad_args' }, 400); await db.from('ref_vouchers').update({ title, place: S(v.place, 60), cost, lv: I(v.lv, 3, 5), qty: I(v.qty, 0, 999) }).eq('id', I(v.id, 0, 1e9)); }
        if (args?.no) { const { data } = await db.rpc('ref_back', { _id: I(args.no, 0, 1e12), _only_new: true }); if (!data) err = 'done'; }
        if (args?.give) { const code = S(args.code, 80); if (!code) return json({ error: 'bad_args' }, 400); const { data } = await db.from('ref_orders').update({ status: 'done', code, done_at: new Date().toISOString() }).eq('id', I(args.give, 0, 1e12)).eq('status', 'new').select('ref,title'); if (!data?.length) err = 'done';
          else try { const { data: o } = await db.from('profiles').select('id,ach').eq('id', data[0].ref).maybeSingle(); if (o?.ach?.push) await pushTo(db, [o], { title: o.ach.lang === 'en' ? 'Your voucher is ready' : 'Твій ваучер готовий', body: data[0].title, tag: 'ref', url: '/' }); } catch (_) { /* it is on his page anyway */ } }
        // a phone number is kept only until the top-up is done or cancelled
        if (args?.give || args?.no) await db.from('ref_orders').update({ contact: '' }).eq('id', I(args.give || args.no, 0, 1e12)).neq('status', 'new').in('item', ((await db.from('ref_vouchers').select('id').eq('kind', 'm')).data || []).map((x: any) => String(x.id))).eq('kind', 'voucher');
        const [{ data: V }, { data: O }, { data: W }] = await Promise.all([db.from('ref_vouchers').select('*').eq('gone', false).order('id', { ascending: false }).limit(50), db.from('ref_orders').select('id,ref,kind,title,cost,status,code,contact,at').in('kind', ['voucher', 'personal']).order('at', { ascending: false }).limit(60), db.from('ref_wallet').select('ref,earned,bal').order('earned', { ascending: false }).limit(20)]);
        const ids = [...new Set([...(O || []), ...(W || [])].map((x: any) => x.ref))]; const { data: N } = ids.length ? await db.from('profiles').select('id,name').in('id', ids) : { data: [] as any[] }; const M = new Map((N || []).map((x: any) => [x.id, x.name]));
        return json({ ok: !err, err, V: V || [], O: (O || []).map((x: any) => ({ ...x, name: M.get(x.ref) || '' })), W: (W || []).map((x: any) => ({ name: M.get(x.ref) || '', earned: x.earned, bal: x.bal, lv: refLv(x.earned) })) }); }
      // 1.51.0: who invited whom and how much the invited friends play (accounts of the automatic checks, «Probe…», are left out)
      if (op === 'refs') { const { data: R } = await db.from('profiles').select('id,name,played,ach').not('ach->>refBy', 'is', null).limit(5000); const fr = (R || []).filter((x: any) => x.ach?.refBy && !/^Probe[AF]?\d+$/.test(x.name || '')); const ids = [...new Set(fr.map((x: any) => String(x.ach.refBy)))]; const inv: any[] = [], wal: any[] = [], day: any[] = [];
        for (let i = 0; i < ids.length; i += 100) { const part = ids.slice(i, i + 100); const [a, b, c] = await Promise.all([db.from('profiles').select('id,name').in('id', part), db.from('ref_wallet').select('ref,earned,bal').in('ref', part), db.from('ref_day').select('d,friend,ref,g,sp,pts').in('ref', part).order('d', { ascending: false }).limit(5000)]); inv.push(...(a.data || [])); wal.push(...(b.data || [])); day.push(...(c.data || [])); }
        const wk = kyivDay(Date.now() - 6 * 864e5), W = new Map(wal.map((x: any) => [x.ref, x])), D = new Map<string, any>(); for (const x of day) { const k = x.ref + x.friend, v = D.get(k) || { w: 0, p: 0, c: 0, s: 0 }; v.p += x.pts | 0; v.c += x.g | 0; v.s += x.sp | 0; if (String(x.d) >= wk) v.w += x.g | 0; D.set(k, v); }
        const list = inv.filter((x: any) => !/^Probe[AF]?\d+$/.test(x.name || '')).map((x: any) => { const F = fr.filter((f: any) => f.ach.refBy === x.id).map((f: any) => { const nd = f.played | 0, kz = f.ach.kzR?.g | 0, dr = f.ach.drR?.g | 0, v = D.get(x.id + f.id) || { w: 0, p: 0, c: 0, s: 0 }; return { name: f.name || '', nd, kz, dr, g: nd + kz + dr, w: v.w, p: v.p, c: v.c, s: v.s, last: (f.ach.days || []).slice(-1)[0] || '' }; }).sort((a: any, b: any) => b.g - a.g); const w: any = W.get(x.id) || {};
          return { name: x.name || '', earned: w.earned | 0, bal: w.bal | 0, lv: refLv(w.earned | 0), g: F.reduce((n: number, f: any) => n + f.g, 0), w: F.reduce((n: number, f: any) => n + f.w, 0), s: F.reduce((n: number, f: any) => n + f.s, 0), act: F.filter((f: any) => f.g > 0).length, F }; }).sort((a: any, b: any) => b.F.length - a.F.length || b.g - a.g);
        return json({ ok: true, list }); }
      // 1.21.0: one Telegram message about the New Year mode: first to the admin himself, then once to everybody who linked Telegram and did not press /stop
      if (op === 'blast') { const { data: R0 } = await db.from('profiles').select('id,ach').not('ach->tg', 'is', null).limit(5000); await priv(db, R0 || []); const L0 = (R0 || []).filter((r: any) => r.ach?.tg && !r.ach.noRem), B: any = (await lgFile(db, 'blast.json')) || {}; const RF = args?.c === 'ref', PL = args?.c === 'play', key = RF ? 'ref1' : PL ? 'play1' : 'ny2027';   // 1.53.0: two messages: the New Year mode and «Call friends»; each goes to everybody once
        const refMsg = (r: any) => { const uk = r.ach?.lang !== 'en'; return tgApi('sendPhoto', { chat_id: Number(r.ach.tg), photo: 'https://kubyk-kozyr.com/img/ref/' + (uk ? 'promo' : 'promo-en') + '.jpg', parse_mode: 'HTML', caption: uk ? '<b>Клич друзів, заробляй бонуси</b>\n\nДрузі грають, а тобі капають реферальні коїни:\n\n🎲 друг дограв партію\n🛍 друг щось купив за монети в магазині\n📅 друг грав три дні за тиждень\n\nКоїни міняй на монети й скіни «Коло друзів», яких у звичайному магазині немає. Що вищий рівень, то більше коїнів за те саме.\n\n<i>Не хочеш таких повідомлень? /stop</i>' : '<b>Call friends, earn bonuses</b>\n\nYour friends play and you get referral coins:\n\n🎲 a friend finished a game\n🛍 a friend bought something for coins in the shop\n📅 a friend played on three days of a week\n\nExchange them for game coins and the Circle of friends skins, which the usual shop does not have. The higher your level, the more coins for the same things.\n\n<i>No more messages like this: /stop</i>', reply_markup: { inline_keyboard: [[{ text: uk ? 'Покликати друзів' : 'Call friends', url: 'https://t.me/' + tgName() + '?startapp=ref' }]] } }).then((x: any) => x?.ok ? 1 : 0).catch(() => 0); };
        const playMsg = (r: any) => { const uk = r.ach?.lang !== 'en'; return tgApi('sendPhoto', { chat_id: Number(r.ach.tg), photo: 'https://kubyk-kozyr.com/img/ref/' + (uk ? 'play' : 'play-en') + '.jpg', parse_mode: 'HTML', caption: uk ? '<b>Сідай до столу</b>\n\nНарди, Козел і Дурень чекають на тебе. Грай з другом за посиланням, із суперником за рейтингом або з ботом.\n\nОдна партія, і назад до справ?\n\n<i>Не хочеш таких повідомлень? /stop</i>' : '<b>Take a seat</b>\n\nNardy, Kozel and Durak are waiting. Play a friend by link, a rated opponent or a bot.\n\nOne game and back to work?\n\n<i>No more messages like this: /stop</i>', reply_markup: { inline_keyboard: [[{ text: uk ? 'Грати' : 'Play', url: 'https://t.me/' + tgName() + '?startapp=go' }]] } }).then((x: any) => x?.ok ? 1 : 0).catch(() => 0); };
        const one = (r: any) => { if (RF) return refMsg(r); if (PL) return playMsg(r); const uk = r.ach?.lang !== 'en'; return tgApi('sendPhoto', { chat_id: Number(r.ach.tg), photo: 'https://kubyk-kozyr.com/img/ny2/promo.jpg', parse_mode: 'HTML', caption: uk ? '<b>У «Кубик і Козир» випав сніг</b>\n\nГірлянда горить, какао гаряче, за столом бракує тільки тебе.\n\n❄️ <b>Новорічний стіл</b> у нардах, Козлі й Дурні\n🎁 <b>Подарунок щодня:</b> п’ять днів монети, далі колода і стіл на вибір\n🎬 <b>Колекція «Кіно»</b> — п’ять скінів, яких не купиш\n🎵 <b>Різдвяне радіо</b> просто в грі\n\nОдна партія до вечері?\n\n<i>Не хочеш таких повідомлень? /stop</i>' : '<b>It is snowing in Kubyk i Kozyr</b>\n\nThe lights are on, the cocoa is hot, only you are missing at the table.\n\n❄️ <b>The New Year table</b> in nardy, Kozel and Durak\n🎁 <b>A gift every day:</b> five days of coins, then a deck and a table of your choice\n🎬 <b>The Cinema set</b> — five skins you cannot buy\n🎵 <b>Christmas radio</b> right in the game\n\nOne game before dinner?\n\n<i>No more messages like this: /stop</i>', reply_markup: { inline_keyboard: [[{ text: uk ? '🎄 Сісти за новорічний стіл' : '🎄 Sit down at the New Year table', url: 'https://t.me/' + tgName() + '?startapp=ny' }], [{ text: uk ? '👥 Покликати друга' : '👥 Invite a friend', url: 'https://t.me/share/url?url=' + encodeURIComponent('https://t.me/' + tgName() + '?startapp=ny') + '&text=' + encodeURIComponent(uk ? 'Зіграймо за новорічним столом!' : 'Let’s play at the New Year table!') }]] } }).then((x: any) => x?.ok ? 1 : 0).catch(() => 0); };
        if (args?.go === 'me') { const me = (R0 || []).find((r: any) => r.id === user.id); return json({ ok: !!me && !!(await one(me)), why: me ? '' : 'tg', n: L0.length, done: B[key] || null }); }
        if (args?.go === 'all') { if (B[key]) return json({ ok: false, why: 'done', n: L0.length, done: B[key] }); B[key] = { at: Date.now(), n: L0.length, ok: 0 }; await lgSave(db, 'blast.json', B); let ok = 0; for (const r of L0) { ok += await one(r); await new Promise((z) => setTimeout(z, 45)); } B[key].ok = ok; await lgSave(db, 'blast.json', B); return json({ ok: true, n: L0.length, done: B[key] }); }
        return json({ ok: true, n: L0.length, done: B[key] || null }); }
      if (op === 'reports') { const R: any = (await lgFile(db, 'reports.json')) || { list: [] }; return json({ ok: true, list: (R.list || []).slice(-200) }); }
      // 0.33.2: the tester role — set by the admin; testers get the test mode (all skins on their device, campaign progress) and a badge
      if (op === 'tester') { const id = String(args?.id || ''); if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: 'bad_args' }, 400); const { data: p } = await db.from('profiles').select('ach,name').eq('id', id).maybeSingle(); if (!p) return json({ ok: false });
        const A = { ...(p.ach || {}) }; if (args?.on) { A.tester = true; if (A.role !== 'a') A.role = 't'; } else { delete A.tester; if (A.role === 't') delete A.role; } await db.from('profiles').update({ ach: A }).eq('id', id);
        if (id !== user.id) { const { data: me } = await db.from('profiles').select('id,ach').eq('id', user.id).maybeSingle(); if (me) await priv(db, [me]); const M = { ...(me?.ach || {}) }; M.alog = [...(M.alog || []), { at: Date.now(), to: id, name: p.name, n: 0, note: args?.on ? 'tester +' : 'tester −' }].slice(-200); await db.from('profiles').update({ ach: M }).eq('id', user.id); }
        return json({ ok: true, tester: !!A.tester }); }
      // 0.33.1: the admin sets their own campaign progress (to test the chapters and the story)
      if (op === 'camp_set') { const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); const A = { ...(p?.ach || {}) };
        A.camp = Math.max(0, Math.min(CAMP.length - 1, Math.round(Number(args?.camp) || 0))); A.cs = Math.max(0, Math.min(2, Math.round(Number(args?.cs) || 0))); if (A.camp >= CAMP.length - 1) A.cs = 0;
        await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, camp: A.camp, cs: A.cs }); }
      if (op === 'stats') {
        let users: any[] = []; for (let page = 1; page <= 20; page++) { const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 }); const L = data?.users || []; users.push(...L); if (L.length < 1000) break; }
        const { data: profs0 } = await db.from('profiles').select('id,name,av,rating,rgames,played,won,ach').limit(20000);
        // 1.52.0: the accounts of our own automatic checks («Probe…») are not players: every figure is without them, their number is shown apart
        const tst = new Set<string>([...users.filter((u) => /^uprobe/i.test(u.email || '')).map((u) => u.id), ...(profs0 || []).filter((r: any) => /^Probe[AF]?\d+$/.test(r.name || '')).map((r: any) => r.id)]);
        const tstU = users.filter((u) => tst.has(u.id)); users = users.filter((u) => !tst.has(u.id)); const profs = (profs0 || []).filter((r: any) => !tst.has(r.id));
        const P = new Map((profs || []).map((r: any) => [r.id, r]));
        const today = kyivDay(), days: string[] = []; for (let i = 29; i >= 0; i--) days.push(kyivDay(Date.now() - i * 864e5));
        const per: any = {}; days.forEach((d) => per[d] = { d, newReg: 0, newGuest: 0, actReg: 0, actGuest: 0, hum: 0, bot: 0, tg: 0, web: 0, app: 0, cg: 0, newTg: 0, kz: 0, dr: 0 });
        const reg = users.filter((u) => !u.is_anonymous), guests = users.filter((u) => u.is_anonymous);
        const isTgMail = (u: any) => /^tg-\d+@telegram\.invalid$/.test(u.email || '');
        users.forEach((u) => { const d = kyivDay(new Date(u.created_at).getTime()); if (per[d]) { per[d][u.is_anonymous ? 'newGuest' : 'newReg']++; if (isTgMail(u)) per[d].newTg++; } });
        tstU.forEach((u) => { const d = kyivDay(new Date(u.created_at).getTime()); if (per[d]) per[d].tst = (per[d].tst | 0) + 1; }); (profs0 || []).forEach((r: any) => { if (tst.has(r.id)) (r.ach?.days || []).forEach((d: string) => { if (per[d]) per[d].tstA = (per[d].tstA | 0) + 1; }); });
        const tgIds = new Set(users.filter(isTgMail).map((u) => u.id)), tgReg = tgIds.size; let tgLinked = 0; const wk = days.slice(-7); const pl7: any = { tg: new Set(), web: new Set(), app: new Set(), cg: new Set() };
        let coins = 0, tut = 0, treg = 0, refBy = 0, calib = 0, played = 0; const rich: any[] = []; let casesN = 0, itemsN = 0; const cb = [0, 0, 0, 0];
        const anon = new Set(guests.map((u) => u.id)); const adD: any = {}; const modes: any = { nd: { g: 0, p: 0 }, kz: { g: 0, p: 0 }, dr: { g: 0, p: 0 } }, stakes: any = { nd: { n: 0, s: 0, got: 0 }, kz: { n: 0, s: 0, got: 0 }, dr: { n: 0, s: 0, got: 0 }, open: 0 }, gifts: any = { p: 0, r: 0, t: 0, m: 0, mail: 0 }, lvb = [0, 0, 0, 0], own: any = {}, todayP: any[] = []; const born = new Map(users.map((u) => [u.id, kyivDay(new Date(u.created_at).getTime())])); users.forEach((u: any) => { if (u.app_metadata?.mail) gifts.mail++; }); days.forEach((d) => adD[d] = { d, r: 0, i: 0, n: 0, tg: 0, pg: 0, gm: 0, u: 0 }); let adOld = 0;
        (profs || []).forEach((r: any) => { const A = r.ach || {}; const g = anon.has(r.id); adOld += A.adrN | 0; { const seen = new Set(); (Array.isArray(A.adl) ? A.adl : []).forEach((e: any) => { const x = adD[e.d]; if (!x) return; x.r += e.r | 0; x.i += e.i | 0; x.n += e.n | 0; x[e.s === 'pa' ? 'pg' : ['pg', 'gm'].includes(e.s) ? e.s : 'tg'] += (e.r | 0) + (e.i | 0); if (((e.r | 0) + (e.i | 0)) && !seen.has(e.d)) { seen.add(e.d); x.u++; } }); }
          (A.days || []).forEach((d: string) => { if (per[d]) per[d][g ? 'actGuest' : 'actReg']++; });
          (A.gd || []).forEach((e: any) => { if (per[e.d]) { per[e.d].hum += e.h || 0; per[e.d].bot += e.b || 0; } });
          (A.gm || []).forEach((e: any) => { if (per[e.d]) { per[e.d].kz += e.kz | 0; per[e.d].dr += e.dr | 0; } });
          { const mg: any = { nd: r.played | 0, kz: A.kzR?.g | 0, dr: A.drR?.g | 0 }; for (const k of ['nd', 'kz', 'dr']) if (mg[k]) { modes[k].g += mg[k]; modes[k].p++; }
            (A.stkH || []).forEach((x: any) => { const z = stakes[x.g]; if (z && x.st !== 'back') { z.n++; z.s += x.s | 0; z.got += x.got | 0; } }); if (A.stk && A.stk.st === 'on') stakes.open++; }
          for (const k of ['tg', 'web', 'app', 'cg']) (A[k + 'd'] || []).forEach((d: string) => { if (per[d]) per[d][k]++; if (wk.includes(d)) pl7[k].add(r.id); });
          if (A.tg && !g && !tgIds.has(r.id)) tgLinked++;
          if (!g) { { const cc = A.coins ?? COIN_START; cb[cc < 500 ? 0 : cc < 2000 ? 1 : cc < 5000 ? 2 : 3]++; casesN += A.cases | 0; itemsN += Array.isArray(A.owned) ? A.owned.length : 0; } coins += A.coins ?? COIN_START; if (A.tut) tut++; if (A.treg) treg++; if (A.refBy) refBy++; if ((r.rgames || 0) >= 10) calib++; played += r.played || 0; rich.push({ name: r.name, av: r.av, coins: A.coins ?? COIN_START });
            const lv = lvOf(lvXp(r, A)); lvb[lv < 3 ? 0 : lv < 7 ? 1 : lv < 15 ? 2 : 3]++; for (const k of ['p', 'r', 't', 'm']) if (A.gf?.[k]) gifts[k]++; (Array.isArray(A.owned) ? A.owned : []).forEach((x: string) => { if (/^(board|ck|dice|kzd|kzt):/.test(x)) own[x] = (own[x] | 0) + 1; });
            if ((A.days || []).includes(today)) { const e = (A.gd || []).find((x: any) => x.d === today) || {}, m = (A.gm || []).find((x: any) => x.d === today) || {}; todayP.push({ id: r.id, name: r.name, av: r.av, lv, coins: A.coins ?? COIN_START, plat: A.plat || '', nw: born.get(r.id) === today ? 1 : 0, g: (e.h | 0) + (e.b | 0) + (m.kz | 0) + (m.dr | 0) }); } } });
        Object.values(per).forEach((x: any) => { x.hum = Math.round(x.hum / 2); });
        // retention of registered players: came back the next day / within 7 days
        let c1 = 0, r1 = 0, c7 = 0, r7 = 0; reg.forEach((u) => { const t0 = new Date(u.created_at).getTime(), d0 = kyivDay(t0), A = (P.get(u.id) as any)?.ach || {}, L: string[] = A.days || [];
          if (Date.now() - t0 > 2 * 864e5) { c1++; if (L.includes(kyivDay(t0 + 864e5))) r1++; }
          if (Date.now() - t0 > 8 * 864e5) { c7++; if (L.some((d) => d > d0 && d <= kyivDay(t0 + 7 * 864e5))) r7++; } });
        const sum = (k: string, n: number) => days.slice(-n).reduce((a, d) => a + per[d][k], 0);
        // 0.50: where new players (last 30 days, guests included) came from, and how far they got
        const SRC: any = {}; const t30 = Date.now() - 30 * 864e5;
        users.forEach((u) => { const t0 = new Date(u.created_at).getTime(); if (t0 < t30) return; const r: any = P.get(u.id) || {}; const A = r.ach || {};
          const k = A.src?.s || (isTgMail(u) ? 'telegram' : '?'); const x = SRC[k] || (SRC[k] = { s: k, n: 0, reg: 0, play: 0, c1: 0, r1: 0, c7: 0, r7: 0 });
          x.n++; if (!u.is_anonymous) x.reg++; if ((r.played || 0) > 0 || (A.gd || []).length) x.play++;
          const L: string[] = A.days || [], d0 = kyivDay(t0);
          if (Date.now() - t0 > 2 * 864e5) { x.c1++; if (L.includes(kyivDay(t0 + 864e5))) x.r1++; }
          if (Date.now() - t0 > 8 * 864e5) { x.c7++; if (L.some((d) => d > d0 && d <= kyivDay(t0 + 7 * 864e5))) x.r7++; } });
        const srcList = Object.values(SRC).sort((a: any, b: any) => b.n - a.n).slice(0, 25);
        // 0.54: the real online — peak per day (7 days) and per hour today, from online_log
        const { data: OL } = await db.from('online_log').select('b,n').gte('b', new Date(Date.now() - 8 * 864e5).toISOString()).order('b').limit(3000);
        const onl: any = {}; const hrs = Array(24).fill(0);
        (OL || []).forEach((r: any) => { const t = new Date(r.b).getTime(), d = kyivDay(t); const o = onl[d] || (onl[d] = { d, peak: 0, at: 0 }); if ((r.n | 0) > o.peak) { o.peak = r.n | 0; o.at = t; }
          if (d === today) { const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', hour: '2-digit', hourCycle: 'h23' }).format(new Date(t))) % 24; hrs[h] = Math.max(hrs[h], r.n | 0); } });
        const online = { days: days.slice(-7).map((d) => onl[d] || { d, peak: 0, at: 0 }), hours: hrs };
        const { data: PL } = await db.from('partner_log').select('m,ref,friend,g,sp').gte('m', kyivDay(Date.now() - 32 * 864e5).slice(0, 7)).order('m', { ascending: false }).limit(5000);
        const PG: any = {}; (PL || []).forEach((x: any) => { (PG[x.m + '|' + x.ref] ||= []).push(x); }); 
        const { data: PP } = await db.from('partner_pay').select('m,ref,pay,item').order('m', { ascending: false }).limit(300); const PD: any = {}; (PP || []).forEach((x: any) => { PD[x.m + '|' + x.ref] = x; });
        const prt = Object.entries(PG).map(([k, v]: any) => { const [m, ref] = k.split('|'); return { m, id: ref, name: (P.get(ref) as any)?.name || '', n: v.length, ...prtSum(v), got: PD[k] ? 1 : 0 }; }).sort((a: any, b: any) => b.m < a.m ? -1 : b.m > a.m ? 1 : b.lv - a.lv || b.g - a.g).slice(0, 60);
        const { data: fun } = await db.from('fun_log').select('d,k,p,n').gte('d', days[0]).limit(5000);
        const ER: any = (await lgFile(db, 'earn.json')) || { list: [] }, EL: any[] = Array.isArray(ER.list) ? ER.list : [], earn = { rows: EL.map((x) => ({ d: x.d, s: x.s, n: x.n })), all: EL.reduce((a, x) => a + x.n, 0), month: EL.filter((x) => String(x.d).startsWith(today.slice(0, 7))).reduce((a, x) => a + x.n, 0) };
        return json({ ok: true, today, modes, stakes, gifts, lvb, earn, fun: fun || [], prt, top: Object.entries(own).map(([id, n]) => ({ id, n })).sort((a: any, b: any) => b.n - a.n).slice(0, 8), todayP: todayP.sort((a, b) => b.g - a.g).slice(0, 40), ads: { days: days.map((d) => adD[d]), rwAll: adOld }, days: days.map((d) => per[d]),
          totals: { tst: tst.size, reg: reg.length, guests: guests.length, coins, tut, treg, refBy, calib, played },
          last: { d1: { newReg: per[today].newReg, act: per[today].actReg, hum: per[today].hum, bot: per[today].bot },
                  d7: { newReg: sum('newReg', 7), hum: sum('hum', 7), bot: sum('bot', 7) }, d30: { newReg: sum('newReg', 30), hum: sum('hum', 30), bot: sum('bot', 30) } },
          plat: { tgReg, tgLinked, today: { tg: per[today].tg, web: per[today].web, app: per[today].app, cg: per[today].cg }, d7: { tg: pl7.tg.size, web: pl7.web.size, app: pl7.app.size, cg: pl7.cg.size }, newTg7: sum('newTg', 7) },
          ret: { d1: c1 ? Math.round(r1 / c1 * 100) : null, d1n: c1, d7: c7 ? Math.round(r7 / c7 * 100) : null, d7n: c7 },
          rich: rich.sort((a, b) => b.coins - a.coins).slice(0, 5), src: srcList, online, econ: { cases: casesN, items: itemsN, buckets: cb } });
      }
      if (op === 'find') {
        const q = String(args?.q || '').trim().slice(0, 24); if (q.length < 2) return json({ rows: [] });
        const { data } = await db.from('profiles').select('id,name,av,rating,rgames,played,won,ach').ilike('name', '%' + q.replace(/[%_]/g, '') + '%').limit(20);
        const MA = new Set<string>(); await Promise.all((data || []).slice(0, 20).map(async (r: any) => { try { const { data: u } = await db.auth.admin.getUserById(r.id); if (u?.user?.app_metadata?.mail) MA.add(r.id); } catch (_) { /* the mark is only for show */ } }));
        return json({ rows: (data || []).map((r: any) => ({ id: r.id, name: r.name, av: r.av, rating: r.rating, rgames: r.rgames, played: r.played, won: r.won, coins: r.ach?.coins ?? COIN_START, last: (r.ach?.days || []).slice(-1)[0] || null, plat: r.ach?.plat || null, tg: !!r.ach?.tg, treg: r.ach?.treg || null, refN: r.ach?.refN || 0, tester: !!r.ach?.tester, lv: lvOf(lvXp(r, r.ach || {})), items: Array.isArray(r.ach?.owned) ? r.ach.owned.length : 0, kz: [r.ach?.kzR?.g | 0, r.ach?.kzR?.w | 0], dr: [r.ach?.drR?.g | 0, r.ach?.drR?.w | 0], mail: MA.has(r.id) })) });
      }
      if (op === 'pw_admin') { const u = await userByNick(db, String(args?.nick || '').trim()); if (!u) return json({ ok: false, why: 'nouser' });
        const pw = rndTok(10); const { error } = await db.auth.admin.updateUserById(u.id, { password: pw }); if (error) return json({ ok: false, why: 'db' });
        const { data: pf } = await db.from('profiles').select('name').eq('id', u.id).maybeSingle(); return json({ ok: true, pw, name: pf?.name || '' }); }
      if (op === 'tg_setup') { if (!tgTok()) return json({ error: 'no_token' }); return json({ ok: true, ...(await tgSetup(url + '/functions/v1/game')), other: tgToks()[1] ? await tgSetup(url + '/functions/v1/game', tgToks()[1]) : null }); }
      if (op === 'coins') {
        const id = String(args?.id || ''), n = Math.round(Number(args?.n) || 0), note = String(args?.note || '').slice(0, 80);
        if (!/^[0-9a-f-]{36}$/.test(id) || !n || Math.abs(n) > 100000) return json({ error: 'bad_args' }, 400);
        const [{ data: p }, { data: me }] = await Promise.all([db.from('profiles').select('name,ach').eq('id', id).maybeSingle(), db.from('profiles').select('id,ach').eq('id', user.id).maybeSingle()]); if (me) await priv(db, [me]);
        if (!p) return json({ error: 'no_profile' }, 400);
        const A = { ...(p.ach || {}) }; A.coins = Math.max(0, (A.coins ?? COIN_START) + n); await db.from('profiles').update({ ach: A }).eq('id', id);
        const M = { ...(me?.ach || {}) }; M.alog = [...(M.alog || []), { at: Date.now(), to: id, name: p.name, n, note }].slice(-200); await db.from('profiles').update({ ach: M }).eq('id', user.id);
        return json({ ok: true, coins: A.coins });
      }
      if (op === 'log') { const { data: me } = await db.from('profiles').select('id,ach').eq('id', user.id).maybeSingle(); if (me) await priv(db, [me]); return json({ rows: (me?.ach?.alog || []).slice().reverse() }); }
      return json({ error: 'bad_op' }, 400);
    }
    // «Вечори в кальянній» (the story course) and Pasha's tour: rewards once, chapters in order (chapter 1 = the first lesson, ach.tut)
    // the daily puzzle: one prize per Kyiv day (best move 60, a good one 20), and the streak of solved days
    // the profile showcase (0.32.0): up to 3 things you own (or a campaign badge), shown to everyone on your profile
    if (action === 'show') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const own = Array.isArray(A.owned) ? A.owned : []; const L = Array.isArray(args?.items) ? args.items.slice(0, 3).map(String) : [];
      const ok = (id: string) => /^[a-z]+:[a-z0-9_-]{1,24}$/i.test(id) && (own.includes(id) || (id === 'badge:camp' && (A.camp | 0) >= 9) || (id === 'badge:tester' && !!A.tester) || (id.startsWith('card:cp') && (A.camp | 0) >= Number(id.slice(7))));
      A.show = L.filter(ok); await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, show: A.show });
    }
    if (action === 'src') {   // 0.50: where the player came from — set once, never overwritten
      const sv = String(args?.s || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 32) || 'direct';
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; if (A.src) return json({ ok: true, src: A.src });
      const at = Number(args?.at) > 0 ? Math.min(Number(args.at), Date.now()) : Date.now(); A.src = { s: sv, at };
      await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, src: A.src }); }
    if (action === 'g200') {   // 0.55: a one-time gift for having an account (progress saved) — registered players only
      if ((user as any).is_anonymous) return json({ ok: false, why: 'guest' });
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; if (A.g200) return json({ ok: true, already: true, coins: A.coins ?? COIN_START });
      A.g200 = Date.now(); A.coins = (A.coins ?? COIN_START) + 200; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: 200, coins: A.coins }); }
    if (action === 'ach') {   // 0.48: claim an achievement's reward, or set one of the two flags the site reports
      const op = String(args?.op || ''), k = String(args?.k || '');
      const { data: p } = await db.from('profiles').select('ach,rating,rgames,played,won').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; A.owned = Array.isArray(A.owned) ? A.owned : []; const G = { ...(A.ach2 || {}) };
      if (op === 'flag') { if (!['chat', 'replay'].includes(k)) return json({ error: 'bad_flag' }, 400); const F = { ...(A.fl || {}) }; if (!F[k]) { F[k] = Date.now(); A.fl = F; await db.from('profiles').update({ ach: A }).eq('id', user.id); } return json({ ok: true, fl: A.fl }); }
      if (op === 'claim') { const D = ACH2[k]; if (!D) return json({ error: 'bad_ach' }, 400); if (G[k]) return json({ ok: true, already: true, ach2: G, coins: A.coins ?? COIN_START, owned: A.owned });
        if (!D[1](p, A)) return json({ ok: false, why: 'not_done' });
        const R = D[0]; let got = 0; if (R.coins) { got = R.coins; A.coins = (A.coins ?? COIN_START) + got; } if (R.item && !A.owned.includes(R.item)) A.owned = [...A.owned, R.item];
        G[k] = Date.now(); A.ach2 = G; await db.from('profiles').update({ ach: A }).eq('id', user.id);
        return json({ ok: true, got, item: R.item || null, ach2: G, coins: A.coins ?? COIN_START, owned: A.owned }); }
      return json({ error: 'bad_op' }, 400); }
    if (action === 'streak') {   // 0.121: a day streak — any game (a person or a bot) or the daily puzzle; rewards once per streak
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const I = skInfo(A); let dirty = false, got = 0;
      if (A.sks !== I.start) { A.sks = I.start; A.skm = []; dirty = true; }
      if (I.n > (A.skb | 0)) { A.skb = I.n; dirty = true; }
      const M: number[] = Array.isArray(A.skm) ? A.skm : [];
      if (args?.op === 'claim') { const m = Number(args?.m) | 0, R = SK_M.find((x) => x[0] === m); if (!R) return json({ error: 'bad_args' }, 400);
        if (I.n < m) { if (dirty) await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: false, why: 'not_done', n: I.n, skm: M, sks: A.sks, skb: A.skb | 0 }); }
        if (!M.includes(m)) { A.skm = [...M, m]; got = R[1]; A.coins = (A.coins ?? COIN_START) + got; dirty = true; } }
      if (dirty) await db.from('profiles').update({ ach: A }).eq('id', user.id);
      return json({ ok: true, got, n: I.n, skm: A.skm || [], sks: A.sks || null, skb: A.skb | 0, coins: A.coins ?? COIN_START });
    }
    if (action === 'puzzle') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const pk = args?.g === 'kz' ? 'pzkz' : args?.g === 'dr' ? 'pzdr' : 'pz';   // 1.61.0: Kozel and Durak have puzzles of their own
      const A = { ...(p.ach || {}) }; const P = { ...(A[pk] || {}) }; const today = kyivDay(), y = kyivDay(Date.now() - 864e5);
      const res = ['best', 'good', 'miss'].includes(args?.res) ? args.res : 'miss';
      if (P.day === today) return json({ ok: true, got: 0, pz: P, coins: A.coins ?? COIN_START });
      P.streak = res === 'miss' ? 0 : (P.last === y ? (P.streak || 0) + 1 : 1); if (res !== 'miss') P.last = today; P.day = today; P.res = res; if (res !== 'miss') { P.n = (P.n | 0) + 1; P.best = Math.max(P.best | 0, P.streak | 0); }
      const got = res === 'best' ? 60 : res === 'good' ? 20 : 0; A[pk] = P; A.coins = (A.coins ?? COIN_START) + got; if (res !== 'miss') try { FAIR.pz(A); } catch (_) {}
      await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got, pz: P, coins: A.coins });
    }
    if (action === 'frame') {   // the rank frame to show: 0 = always the current rank, 1…8 = a rank reached once (by the best rating)
      const { data: p } = await db.from('profiles').select('ach,rating,rgames').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const best = Math.max(A.peak || 0, (p.rgames ?? 0) >= 10 ? (p.rating ?? 1000) : 0); const tf = Math.round(Number(args?.t) || 0);
      if (tf < 0 || tf > 8 || (tf > 0 && tf - 1 > rankTier(best))) return json({ ok: false, why: 'locked' });
      if (best > (A.peak || 0)) A.peak = best; if (tf) A.fr = tf; else delete A.fr;
      await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, fr: A.fr || 0, peak: A.peak || 0 }); }
    if (action === 'course') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; const done = Math.max(A.stc || 0, A.tut ? 1 : 0);
      if (args?.op === 'guide') { if (A.guide) return json({ ok: true, got: 0, coins: A.coins ?? COIN_START });
        A.guide = 1; A.coins = (A.coins ?? COIN_START) + 100; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: 100, coins: A.coins }); }
      const RW: any = { 1: { item: 'frame:uchen' }, 2: { item: 'dice:hookah' }, 3: { coins: 300 }, 4: { item: 'ck:coal' }, 5: { coins: 500, item: 'table:lounge' } };
      const n = Math.round(Number(args?.n)); if (!RW[n]) return json({ error: 'bad_chapter' }, 400);
      if (done > n) return json({ ok: true, got: 0, stc: done, coins: A.coins ?? COIN_START, owned: A.owned || [] });
      if (done < n) return json({ error: 'locked' }, 400);
      const rw = RW[n]; A.stc = n + 1; A.owned = Array.isArray(A.owned) ? A.owned : [];
      if (rw.item && !A.owned.includes(rw.item)) A.owned = [...A.owned, rw.item]; if (rw.coins) A.coins = (A.coins ?? COIN_START) + rw.coins;
      await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, got: 1, stc: A.stc, coins: A.coins ?? COIN_START, owned: A.owned });
    }
    if (action === 'tut_reward') {
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; if (A.tut) return json({ coins: A.coins ?? COIN_START, already: true });
      A.tut = 1; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ coins: A.coins ?? COIN_START });   // 1.37.0: the coins and the set come from «learn»
    }
    // 1.37.0: a finished lesson gives 500 coins and a set of the game, once; a thing the player already has becomes 200 coins
    // 1.59.0: the look of every game (nardy board/checkers/dice, Kozel and Durak deck/table) kept in the account, so a new phone gets it too
    if (action === 'look') { const l = args?.l || {}, K = ['board', 'ck', 'dice', 'kzd', 'kzt', 'drd', 'drt']; const look: Record<string, unknown> = { at: Math.min(Number(l.at) || Date.now(), Date.now() + 60000), drs: l.drs ? 1 : 0 };
      for (const k of K) { const v = String(l[k] ?? ''); if (/^[a-z0-9_-]{1,40}$/i.test(v)) look[k] = v; }
      { const sh = String(l.sh ?? '').split(',').filter((x) => /^(board|ck|dice|kzd|kzt):[a-z0-9_-]{1,40}$/i.test(x)).slice(0, 3); look.sh = sh.join(','); }
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; A.look = look; await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true }); }
    if (action === 'learn') { const g = String(args?.g || ''), IT = LEARN[g]; if (!IT) return json({ error: 'bad_game' }, 400);
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; A.lrn = { ...(A.lrn || {}) }; A.owned = Array.isArray(A.owned) ? A.owned : []; if (g === 'nd' && !A.tut) return json({ error: 'not_done' }, 400);
      let got = 0; if (!A.lrn[g]) { got = 500; for (const i of IT) { if (A.owned.includes(i)) got += 200; else A.owned = [...A.owned, i]; } A.lrn[g] = 1; A.coins = (A.coins ?? COIN_START) + got; await db.from('profiles').update({ ach: A }).eq('id', user.id); }
      return json({ ok: true, got, coins: A.coins ?? COIN_START, owned: A.owned, lrn: A.lrn }); }
    // invite a friend: a new registered player who came by a friend's link gets 300 coins and the Druzi checkers;
    // the friend gets 200 coins (for up to 50 friends) and counts towards the Friends board (1 / 3 / 5 / 10)
    // weekend tournament (played against grandmaster bots in the browser): coins for the place and tournament points,
    // at most once every 6 days per account; points = 10 for taking part + 5 per game won (max 15) + a bonus for the place
    // tournament table: everyone who has taken a tournament prize, with their recent tournament results (no coins or other profile data)
    if (action === 'tour_report') {
      const E = TR.tourEvent(Date.now()); if (!E) return json({ error: 'no_event' }, 400);
      const { draw, res } = await tourLoad(db, E.id); if (!draw) return json({ error: 'no_draw' }, 400);
      const C = TR.tourCompute(draw, res, Date.now()); const m = [...C.gm, ...C.po].find((x: any) => x.id === String(args?.mid || ''));
      if (!m || m.a == null || m.b == null) return json({ error: 'bad_match' }, 400);
      const cs = draw.fmt === 'cs', key = cs ? TR.gameKey(m.id, Number(args?.n) || (m.cur ? m.cur.n : 1)) : m.id;
      if (res[key]) return json({ ok: true, already: true, r: res[key] });
      if (cs && (!m.cur || m.cur.key !== key)) return json({ error: 'closed' }, 400);
      const meA = draw.players[m.a].id === user.id, meB = draw.players[m.b].id === user.id; if (!meA && !meB) return json({ error: 'not_yours' }, 403);
      if (!(meA ? draw.players[m.b].bot : draw.players[m.a].bot)) return json({ error: 'online_match' }, 400);
      const now = Date.now(); if (now < (cs ? m.cur.av : m.av) - 60e3 || now > m.hard + TR.GRACE) return json({ error: 'closed' }, 400);
      const won = !!args?.won; const r = { w: (won === meA) ? 'a' : 'b', mars: !!args?.mars, at: now, how: 'play' };
      await tourWrite(db, E.id, key, r);
      // tournament game against a tournament bot: 50–150 coins whatever the result
      const gc = gameCoins(won, true, !!args?.mars, true); const { data: pc } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle();
      if (pc) { const A = { ...(pc.ach || {}) }; A.coins = (A.coins ?? COIN_START) + gc.coins; await db.from('profiles').update({ ach: A }).eq('id', user.id); }
      return json({ ok: true, r, coins: gc.coins, lucky: gc.lucky, total: pc ? (pc.ach?.coins ?? COIN_START) + gc.coins : null });
    }
    if (action === 'tour_table') {
      const { data } = await db.from('profiles').select('id,name,av,rating,played,won,ach').not('ach->tourAt', 'is', null).limit(1000);
      let F = (await lgFile(db, 'tour/botpts.json')) || { evs: [], p: {} };
      { const E = TR.tourEvent(Date.now()); if (E && Date.now() > E.pAt && !F.evs.includes(E.id)) { const { draw, res, names } = await tourLoad(db, E.id); if (draw && names.includes('paid')) { const C = TR.tourCompute(draw, res, Date.now()); if (C.done) F = await botPtsAdd(db, E.id, draw, C, res); } } }   // the event paid before this existed
      const bots = Object.entries(F.p || {}).map(([id, tp]: any) => ({ id, bot: 1, rating: TR.botRating ? TR.botRating(id) : 0, tp }));
      return json({ rows: [...(data || []).map((r: any) => ({ id: r.id, name: r.name, av: r.av, rating: r.rating, played: r.played, won: r.won, fr: r.ach?.fr || 0, tp: (r.ach?.tp || []).slice(-30) })), ...bots] });
    }
    if (action === 'tour_done') {
      return json({ error: 'moved' }, 400);
      const pl = Math.round(Number(args?.place)), wins = Math.max(0, Math.min(15, Math.round(Number(args?.wins) || 0)));
      if (!(pl >= 1 && pl <= 16)) return json({ error: 'bad_place' }, 400);
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; if (A.tourAt && Date.now() - A.tourAt < 6 * 864e5) return json({ already: true, coins: A.coins ?? COIN_START, next: A.tourAt + 6 * 864e5 });
      const prize = pl === 1 ? 4000 : pl === 2 ? 2500 : pl === 3 ? 1500 : pl === 4 ? 1000 : pl <= 8 ? 250 : 0;
      const bonus = pl === 1 ? 100 : pl === 2 ? 60 : pl <= 4 ? 40 : pl <= 8 ? 20 : 0, pts = 10 + wins * 5 + bonus;
      A.tourAt = Date.now(); A.coins = (A.coins ?? COIN_START) + prize; A.tp = [...(A.tp || []), { at: A.tourAt, pl, pts, pz: prize }].slice(-30);
      await db.from('profiles').update({ ach: A }).eq('id', user.id);
      return json({ ok: true, coins: A.coins, prize, pts, tp: A.tp });
    }
    // sign up for the weekend tournaments of this season: first name, nickname, last name — fixed until the season ends
    if (action === 'push_sub') {
      const { data: p } = await db.from('profiles').select('id,ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400); await priv(db, [p]);
      const A = { ...(p.ach || {}) }; let L = Array.isArray(A.push) ? A.push : []; const sub = args?.sub;
      if (sub && sub.endpoint) L = L.filter((x: any) => x.endpoint !== sub.endpoint);
      if (args?.on && sub && sub.endpoint && sub.keys?.p256dh && sub.keys?.auth) L = [...L, { endpoint: String(sub.endpoint).slice(0, 600), keys: { p256dh: String(sub.keys.p256dh).slice(0, 200), auth: String(sub.keys.auth).slice(0, 60) } }].slice(-4);
      A.push = L.length ? L : null; if (args?.lang) A.lang = args.lang === 'en' ? 'en' : args.lang === 'ru' ? 'ru' : 'uk'; if (args?.beta != null) A.beta = !!args.beta;
      await db.from('profiles').update({ ach: A }).eq('id', user.id); return json({ ok: true, n: L.length });
    }
    // friends: a list in ach.friends (one-way, like a contact list); "call to a game" sends a push and a Telegram message
    // nicknames are unique for new names: is this one free (case-insensitive)? If not, suggest a free variant
    if (action === 'league' && !LG_ON) return json({ off: true });
    if (action === 'league') {
      const { data: p } = await db.from('profiles').select('name,av,ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; A.__id = user.id; const settled = await lgSettle(db, A); delete A.__id;
      if (settled) await db.from('profiles').update({ ach: A }).eq('id', user.id);
      const wk = lgWeek(), L = A.lg && A.lg.w === wk ? A.lg : null, tier = L ? +L.g.split('-')[0] : (A.lgTier || 0);
      let rows: any[] = []; if (L) { const F = await lgFile(db, 'league/' + wk + '/' + L.g + '.json'); rows = lgTable(wk, L.g, F, Date.now()).map((r: any) => ({ ...r, me: r.id === user.id })); }
      return json({ wk, tier, ends: lgEnd(wk), joined: !!L, rows, last: A.lgLast && A.lgLast.w === wk - 1 ? A.lgLast : null, prize: LG_PRIZE, n: LG_N, up: 5, down: 5 });
    }
    if (action === 'name_ok') {
      const nm = String(args?.name || '').trim().slice(0, 16); if (nm.length < 2) return json({ ok: false, suggest: null });
      const taken = async (x: string) => { const { data } = await db.from('profiles').select('id').ilike('name', x.replace(/[%_\\]/g, (c) => '\\' + c)).neq('id', user.id).limit(1); return !!(data && data.length); };
      if (!(await taken(nm))) return json({ ok: true });
      const base = nm.slice(0, 13).replace(/[ _.-]+$/, ''); for (let i = 0; i < 12; i++) { const c = base + '_' + (i < 4 ? 2 + i : Math.floor(10 + Math.random() * 89)); if (!(await taken(c))) return json({ ok: false, suggest: c }); }
      return json({ ok: false, suggest: null });
    }
    if (action === 'nudge') {
      const gid = String(gameId || '').toLowerCase(); const { data: g } = await db.from('games').select('state').eq('id', gid).maybeSingle(); const st = g?.state;
      const jn = args?.k === 'join'; if (!st || st.phase !== (jn ? 'opening' : 'play')) return json({ ok: true, sent: 0 }); const meSlot = st.p1 === user.id ? 'p1' : st.p2 === user.id ? 'p2' : null; if (!meSlot) return json({ error: 'not_yours' }, 403);
      const other = meSlot === 'p1' ? st.p2 : st.p1;
      const oppTurn = jn ? meSlot === 'p2' : st[st.turn === 'w' ? (st.white === st.p1 ? 'p1' : 'p2') : (st.white === st.p1 ? 'p2' : 'p1')] === other;
      if (!other || String(other).startsWith('bot') || !oppTurn) return json({ ok: true, sent: 0 });
      const { data: o } = await db.from('profiles').select('id,ach').eq('id', other).maybeSingle(); if (!o) return json({ ok: true, sent: 0 });
      await priv(db, [o]); const A = { ...(o.ach || {}) }; const N = { ...(A.nudge || {}) }; const nk = jn ? 'j:' + gid : gid; if (Date.now() - (N[nk] || 0) < (jn ? 864e5 : 5 * 60e3)) return json({ ok: true, sent: 0 });
      N[nk] = Date.now(); for (const k of Object.keys(N)) if (Date.now() - N[k] > 864e5) delete N[k]; A.nudge = N; await db.from('profiles').update({ ach: A }).eq('id', other);
      const { data: me } = await db.from('profiles').select('name').eq('id', user.id).maybeSingle(); const nm = String(me?.name || '').slice(0, 20); const en = A.lang === 'en';
      const ru = A.lang === 'ru', T3 = (x: string, y: string, z: string) => en ? y : ru ? z : x, who = nm.replace(/[&<>]/g, '') || T3('Суперник', 'Your opponent', 'Соперник');
      const ttl = jn ? T3('За твоїм столом гість', 'A guest at your table', 'За твоим столом гость') : T3('Твій хід', 'Your turn', 'Твой ход'), bd = jn ? T3(who + ' уже сидить за нардами й чекає на тебе.', who + ' is at the nardy board, waiting for you.', who + ' уже сидит за нардами и ждёт тебя.') : T3(who + ' чекає за столом. Час на хід іде.', who + ' is waiting at the table. The clock is running.', who + ' ждёт за столом. Время на ход идёт.');
      let sent = 0; if (A.tg) sent += await tgTell(A.tg, '<b>' + ttl + '</b>\n' + bd, T3('До столу', 'To the table', 'К столу'), 'g-' + gid);
      if (A.push) sent += await pushTo(db, [o], { title: ttl, body: bd, tag: 'turn-' + gid, url: '/#g-' + gid });
      return json({ ok: true, sent });
    }
    if (action === 'crew') return await CREW.handle(db, user, args);
    if (action === 'friends') {
      const { data: me } = await db.from('profiles').select('id,name,ach').eq('id', user.id).maybeSingle(); if (!me) return json({ error: 'no_profile' }, 400);
      const A = { ...(me.ach || {}) }; let F: string[] = Array.isArray(A.friends) ? A.friends.slice(0, 100) : []; const op = String(args?.op || 'list');
      const save = async () => { A.friends = F; await db.from('profiles').update({ ach: A }).eq('id', user.id); };
      const pub = (r: any) => ({ id: r.id, name: r.name, av: r.av, rating: r.rating, fr: r.ach?.fr || 0, played: r.played, won: r.won, last: (r.ach?.days || []).slice(-1)[0] || null, plat: r.ach?.plat || null, mutual: Array.isArray(r.ach?.friends) && r.ach.friends.includes(user.id) });
      if (op === 'find') {
        const q = String(args?.name || '').trim().slice(0, 24); if (q.length < 2) return json({ rows: [] });
        const { data } = await db.from('profiles').select('id,name,av,rating,played,won,ach').ilike('name', q.replace(/[%_]/g, '') + '%').neq('id', user.id).order('played', { ascending: false }).limit(8);
        return json({ rows: (data || []).map(pub) });
      }
      if (op === 'add') { const id = String(args?.id || ''); if (!id || id === user.id) return json({ error: 'bad' }, 400);
        const { data: o } = await db.from('profiles').select('id').eq('id', id).maybeSingle(); if (!o) return json({ error: 'not_found' }, 404);
        if (!F.includes(id)) { if (F.length >= 100) return json({ error: 'full' }, 400); F = [id, ...F]; await save(); } return json({ ok: true, friends: F }); }
      if (op === 'remove') { F = F.filter((x) => x !== String(args?.id || '')); await save(); return json({ ok: true, friends: F }); }
      // 0.77: a personal friend link — peek at who sent it, then both become friends
      if (op === 'peek') { const id = String(args?.id || ''); if (!id || id === user.id) return json({ ok: false });
        const { data: o } = await db.from('profiles').select('id,name,av,rating,ach').eq('id', id).maybeSingle(); if (!o) return json({ ok: false });
        return json({ ok: true, name: o.name || '', av: o.av || '', rating: o.rating || 1000, already: F.includes(id) && Array.isArray(o.ach?.friends) && o.ach.friends.includes(user.id) }); }
      if (op === 'link') { const id = String(args?.id || ''); if (!id || id === user.id) return json({ error: 'bad' }, 400);
        const { data: o } = await db.from('profiles').select('id,ach').eq('id', id).maybeSingle(); if (!o) return json({ error: 'not_found' }, 404);
        if (!F.includes(id) && F.length < 100) F = [id, ...F]; await save();
        const B = { ...(o.ach || {}) }; const G: string[] = Array.isArray(B.friends) ? B.friends.slice(0, 100) : []; if (!G.includes(user.id) && G.length < 100) { B.friends = [user.id, ...G]; await db.from('profiles').update({ ach: B }).eq('id', id); }
        return json({ ok: true, friends: F }); }
      if (op === 'invite') {
        const id = String(args?.id || ''), gid = String(args?.gameId || '').toLowerCase(); if (!/^[a-z0-9]{4,24}$/.test(gid)) return json({ error: 'bad_game' }, 400);
        const inv = { ...(A.inv || {}) }; if (Date.now() - (inv[id] || 0) < 60e3) return json({ error: 'too_often' }, 429); inv[id] = Date.now(); A.inv = inv; await db.from('profiles').update({ ach: A }).eq('id', user.id);
        const { data: o } = await db.from('profiles').select('id,ach').eq('id', id).maybeSingle(); if (!o) return json({ error: 'not_found' }, 404);
        const en = o.ach?.lang === 'en', nm = String(me.name || '').slice(0, 20) || (en ? 'A friend' : 'Друг');
        const url = '/' + (o.ach?.beta ? 'beta/' : '') + '#g-' + gid;
        const pushed = await pushTo(db, [o], { title: en ? nm + ' invites you to a game' : nm + ' кличе вас на партію', body: en ? 'Tap to join — the board is ready.' : 'Натисніть, щоб приєднатись — дошка вже готова.', tag: 'inv-' + gid, url });
        let tg = 0; if (o.ach?.tg && tgTok()) { const r = await tgApi('sendMessage', { chat_id: Number(o.ach.tg), text: (en ? '🎲 ' + nm + ' invites you to a game of long nardy!' : '🎲 ' + nm + ' кличе вас зіграти в довгі нарди!'), reply_markup: { inline_keyboard: [[{ text: en ? 'Play' : 'Грати', url: 'https://t.me/' + tgName() + '?startapp=g-' + gid }]] } }); tg = r?.ok ? 1 : 0; }
        return json({ ok: true, pushed, tg });
      }
      // list: your friends + players connected by an invite link (who invited you, whom you invited)
      const { data: refs } = await db.from('profiles').select('id').eq('ach->>refBy', user.id).limit(100);
      const ids = [...new Set([...F, ...(refs || []).map((r: any) => r.id), ...(A.refBy ? [A.refBy] : [])])].filter((x) => x && x !== user.id).slice(0, 150);
      // 0.77: who added you but you have not added back
      let fans: any[] = []; try { const { data: fz } = await db.from('profiles').select('id,name,av,rating,played,won,ach').filter('ach->friends', 'cs', JSON.stringify([user.id])).limit(30); fans = (fz || []).filter((r: any) => r.id !== user.id && !F.includes(r.id)).map(pub); } catch (_) { /* optional */ }
      if (!ids.length) return json({ rows: [], friends: F, fans });
      const { data } = await db.from('profiles').select('id,name,av,rating,played,won,ach').in('id', ids);
      return json({ rows: (data || []).map((r: any) => ({ ...pub(r), added: F.includes(r.id), ref: !F.includes(r.id) })), friends: F, fans });
    }
    if (action === 'push_test') {
      const { data: p } = await db.from('profiles').select('id,ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const en = p.ach?.lang === 'en'; const sent = await pushTo(db, [p], { title: en ? 'Notifications are on' : 'Сповіщення увімкнено', body: en ? 'We will remind you about the weekend tournament.' : 'Нагадаємо про турнір вихідного дня.', tag: 'test', url: '/' });
      return json({ ok: true, sent });
    }
    if (action === 'tour_reg') {
      const EPOCH = Date.UTC(2026, 10, 7, 16, 0), WK = 7 * 864e5, Q = 4;
      const season = Math.max(0, Math.floor((Date.now() - EPOCH + 3 * 864e5) / (Q * WK)));
      const clean = (v: any, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
      const first = clean(args?.first, 24), last = clean(args?.last, 32), nick = clean(args?.nick, 20);
      const nameOk = (v: string) => /^[\p{L}][\p{L}'’ -]{1,}$/u.test(v);
      if (!nameOk(first) || !nameOk(last)) return json({ error: 'bad_name' }, 400);
      if (!/^[\p{L}\p{N}_.-]{2,20}$/u.test(nick)) return json({ error: 'bad_nick' }, 400);
      { const E = TR.tourEvent(Date.now()); if (E && E.fmt === 'cs' && (Date.now() < E.regStart || Date.now() >= E.regEnd)) return json({ error: 'reg_closed' }, 400); }   // sign-up: Monday – Friday 18:00
      const { data: p } = await db.from('profiles').select('ach').eq('id', user.id).maybeSingle(); if (!p) return json({ error: 'no_profile' }, 400);
      const A = { ...(p.ach || {}) }; if (A.treg && A.treg.s === season) return json({ error: 'locked', treg: A.treg }, 400);
      A.treg = { s: season, first, nick, last, at: Date.now() };
      await db.from('profiles').update({ ach: A }).eq('id', user.id);
      return json({ ok: true, treg: A.treg });
    }
    // who signed up this season (public: the tournament name only)
    if (action === 'tour_regs') {
      const { data } = await db.from('profiles').select('id,name,av,rating,ach').not('ach->treg', 'is', null).limit(1000);
      return json({ rows: (data || []).map((r: any) => ({ id: r.id, name: r.name, av: r.av, rating: r.rating, treg: r.ach?.treg })) });
    }
    if (action === 'ref_claim') {
      const ref = String(args?.ref ?? '');
      if (!/^[0-9a-f-]{36}$/.test(ref) || ref === user.id) return json({ error: 'bad_ref' }, 400);
      if ((user as any).is_anonymous) return json({ error: 'not_registered' }, 400);
      if (Date.now() - new Date(user.created_at).getTime() > 14 * 864e5) return json({ error: 'not_new' }, 400);
      const [{ data: me }, { data: inv }] = await Promise.all([
        db.from('profiles').select('ach').eq('id', user.id).maybeSingle(),
        db.from('profiles').select('ach').eq('id', ref).maybeSingle()]);
      if (!me || !inv) return json({ error: 'no_profile' }, 400);
      const A = { ...(me.ach || {}) }; if (A.refBy) return json({ already: true, coins: A.coins ?? COIN_START });
      const B = { ...(inv.ach || {}) }; if (B.refBy === user.id) return json({ error: 'bad_ref' }, 400);
      A.refBy = ref; A.coins = (A.coins ?? COIN_START) + 300;
      B.refN = (B.refN | 0) + 1; if (B.refN <= 50) B.coins = (B.coins ?? COIN_START) + 200;
      await db.from('profiles').update({ ach: A }).eq('id', user.id);
      await db.from('profiles').update({ ach: B }).eq('id', ref);
      return json({ ok: true, coins: A.coins });
    }
    if (typeof gameId !== 'string' || !/^[a-z0-9]{4,16}$/.test(gameId)) return json({ error: 'bad_id' }, 400);
    const prof = async (id: string) => (await db.from('profiles').select('name,av,rating,rgames,played,won,ach').eq('id', id).maybeSingle()).data;
    const ghostRow = async (gid: number) => (await db.from('ghosts').select('id,name,av,rating,played,won,skill').eq('id', gid).maybeSingle()).data;

    // rating for a finished game; called only after the game row was saved with rated=true (so it runs once)
    const CALIB = 10, CAL_MAX = 2000;   // calibration: 10 games; the starting rating is at most 2000
    const rate = async (st: any, gid = '') => { const tourG = /^t\d{6}/.test(gid);
      const vsBot = C.isBotId(st.p2), gh = vsBot && st.ghost != null ? await ghostRow(st.ghost) : null;
      const [a, b] = await Promise.all([prof(st.p1), vsBot ? Promise.resolve(null) : prof(st.p2)]);
      const oppR = vsBot ? (gh ? gh.rating : st.ratings.p2) : (b?.rating ?? 1000);
      const d = C.ratingChanges(st, a?.rating ?? 1000, oppR); if (st.rules || st.unrated) { d.p1 = 0; d.p2 = 0; }   // custom lobby games and bot practice do not change the rating
      const dGhost = d.p2;
      if (vsBot) { const f = (C.BOTS[st.p2.split(':')[1]] || C.BOTS.ghost).factor; d.p1 = Math.round(d.p1 * f); }
      const refPay: any[] = []; const fresh: any = {}, coinsPaid: any = {}, fullGame = (!vsBot || st.ghost != null || !!st.mbot) && !st.rules;
      const stk0: any = { p1: a?.ach?.stk ? { ...a.ach.stk } : null, p2: b?.ach?.stk ? { ...b.ach.stk } : null };   // both stakes as they were before this game is settled
      for (const [s, p] of (vsBot ? [['p1', a]] : [['p1', a], ['p2', b]]) as any) {
        const id = st[s]; const won = st.result.winner === s; const myR = p?.rating ?? 1000, opR = s === 'p1' ? oppR : (a?.rating ?? 1000);
        const ach = C.achUpdate(p?.ach, st, s, myR, opR); fresh[s] = ach.fresh;
        // calibration: the first CALIB rated games keep the rating hidden; after the last one it is set by the share of them won
        const rg = p?.rgames ?? 0;
        // calibration (like Dota / CS): 10 games against people (or matchmaking opponents), a hidden rating with a big step (Elo, K = 160)
        // that depends a lot on whom you beat; matchmaking uses it, so winning brings stronger opponents. After game 10 it becomes your rating.
        // Practice bots do not count while calibrating.
        let calSkip = false;
        if (rg < CALIB) { if (!fullGame) { calSkip = true; d[s] = 0; }
          else { const cal = { g: 0, w: 0, mars: 0, ...(ach.A.cal || {}) }; if (cal.m == null) cal.m = Math.max(1000, Math.min(CAL_MAX, 1000 + cal.w * 90 - (cal.g - cal.w) * 30));
            cal.g++; if (won) { cal.w++; if (st.result.mars) cal.mars++; } cal.best = won ? Math.max(cal.best || 0, opR) : (cal.best || 0);
            { const E = 1 / (1 + Math.pow(10, (opR - cal.m) / 1500)); let dm = 200 * ((won ? 1 : 0) - E); if (won && st.result.mars) dm *= 2;   // classic Elo, K = 160: whom you beat matters a lot
              cal.m = Math.max(1000, Math.min(CAL_MAX, Math.round(cal.m + dm))); }
            ach.A.cal = cal; d[s] = rg + 1 >= CALIB ? cal.m - myR : 0; } }
        const dayN = ((ach.A.gd || []).find((x: any) => x.d === kyivDay()) || { h: 0, b: 0 }); const nToday = (dayN.h || 0) + (dayN.b || 0);
        const gc = gameCoins(won, fullGame && nToday < 20, !!st.result.mars, tourG); if (!tourG && fullGame && nToday >= 10 && nToday < 20) gc.coins = Math.round(gc.coins / 2); if (!tourG && fullGame && primeOn()) { (gc as any).hh = 1; gc.coins *= 2; const dd = kyivDay(); const o = ach.A.ar && ach.A.ar.d === dd ? ach.A.ar : { d: dd, p: 0, g: 0, w: 0 }; ach.A.ar = { ...o, p: o.p + (won ? (st.result.mars ? 4 : 3) : 1), g: o.g + 1, w: o.w + (won ? 1 : 0) }; } ach.A.coins = (ach.A.coins ?? COIN_START) + gc.coins; coinsPaid[s] = gc; markGame(ach.A, !vsBot); questTick(ach.A, { game: 1, win: won ? 1 : 0, human: fullGame ? 1 : 0, mars: won && st.result.mars ? 1 : 0 });
        // 1.9.0: a nardy stake is settled here, by the server's own result
        try { const K = ach.A.stk; if (K && K.st === 'on' && K.g === 'nd' && fullGame && !tourG && (!K.gid || !gid || K.gid === gid) && Date.now() - K.at < 3 * 3600e3) { const O = stk0[s === 'p1' ? 'p2' : 'p1'], even = vsBot || (O && O.st === 'on' && O.g === 'nd' && O.s === K.s);   // 1.20.0: only this very game, and the other player must have put in the same
            const Z = even ? stkSettle(ach.A, K.s, 2, 1, won ? 'win' : 'lose', !vsBot, 0) : { got: K.s, part: 0 }, got = Z.got;   // nardy: the server's own result; against people there is no cap
            ach.A.coins = (ach.A.coins ?? COIN_START) + got; ach.A.stk = { ...K, st: 'done', got, end: Date.now() }; ach.A.stkH = [...(ach.A.stkH || []), ach.A.stk].slice(-20); ach.A.coins -= gc.coins; gc.coins = 0; (gc as any).stk = { s: K.s, got, part: Z.part }; } } catch (_) { /* never block the rating */ }
        try { const os0 = s === 'p1' ? 'p2' : 'p1'; FAIR.nardy(ach.A, won, !!st.result.mars, fullGame, !vsBot && (ach.A.friends || []).includes(st[os0]), (s === 'p1' ? oppR : (a?.rating ?? 1000)) >= 1100); } catch (_) { /* never block the rating */ }
        if (!calSkip && rg + 1 >= CALIB) ach.A.peak = Math.max(ach.A.peak || 0, Math.max(100, myR + d[s]));   // the best rating reached: unlocks rank frames
        { const os = s === 'p1' ? 'p2' : 'p1', cal = !calSkip && rg + 1 >= CALIB;   // the last 20 games for the profile (any device): opponent, result, rating change
          ach.A.rh = [...(Array.isArray(ach.A.rh) ? ach.A.rh : []), { t: Date.now(), o: String(st.names?.[os] || '').slice(0, 20), oa: String(st.avs?.[os] || '').slice(0, 8), w: won ? 1 : 0, m: st.result.mars ? 1 : 0, d: cal ? d[s] : 0, r: cal ? Math.max(100, myR + d[s]) : 0, b: vsBot && st.ghost == null ? 1 : 0, g: gid }].slice(-20); }
        // 0.32.0: a compact replay of the game (the last 8), and the head-to-head score against people
        try { const os = s === 'p1' ? 'p2' : 'p1'; const rp = encReplay(st); if (rp && gid) ach.A.rp = [...(Array.isArray(ach.A.rp) ? ach.A.rp : []).filter((x: any) => x.g !== gid), { g: gid, t: Date.now(), c: colorOfSlotS(st, s), ...rp }].slice(-8);
          if (!vsBot && st[os]) { const H = { ...(ach.A.h2h || {}) }; const o = H[st[os]] || { w: 0, l: 0 }; H[st[os]] = { w: o.w + (won ? 1 : 0), l: o.l + (won ? 0 : 1), t: Date.now(), n: String(st.names?.[os] || '').slice(0, 20) };
            const keys = Object.keys(H); if (keys.length > 60) keys.sort((a, b) => (H[a].t || 0) - (H[b].t || 0)).slice(0, keys.length - 60).forEach((k) => delete H[k]); ach.A.h2h = H; } } catch (_) { /* never block the rating */ }
        // 0.67: the player's own roll stats (online games): rolls, doubles, how often each number came up, pips
        try { const myC = colorOfSlotS(st, s); const D0 = ach.A.dst || {}; const D = { n: D0.n | 0, dd: D0.dd | 0, pip: D0.pip | 0, f: Array.isArray(D0.f) && D0.f.length === 6 ? D0.f.slice() : [0, 0, 0, 0, 0, 0] };
          for (const h of (st.hist || [])) { if (h.c !== myC || !Array.isArray(h.d) || h.d.length < 2) continue; const a1 = h.d[0] | 0, b1 = h.d[1] | 0; if (a1 < 1 || a1 > 6 || b1 < 1 || b1 > 6) continue;
            D.n++; D.f[a1 - 1]++; D.f[b1 - 1]++; if (a1 === b1) { D.dd++; D.pip += a1 * 4; } else D.pip += a1 + b1; }
          ach.A.dst = D; } catch (_) { /* never block the rating */ }
        await prNote(id, ach.A, 1, 0);
        // 0.60: a friend who came by an invite and played 5 games — both get a bonus (×2 in December)
        if (ach.A.refBy && !ach.A.ref5 && ((p?.played ?? 0) + 1 + (ach.A.kzR?.g | 0) + (ach.A.drR?.g | 0)) >= 5) { const dec = new Date(Date.now() + 2 * 3600e3).getUTCMonth() === 11, bonus = dec ? 600 : 300;
          ach.A.ref5 = Date.now(); ach.A.coins = (ach.A.coins ?? COIN_START) + bonus; refPay.push([ach.A.refBy, bonus]); }
        if (fullGame && LG_ON) await lgAdd(db, id, ach.A, p?.name || '', p?.av || '', won ? (st.result.mars ? 4 : 3) : 1);
        if (fullGame && won) await CREW.win(db, id);
        if (fullGame && !tourG && ach.A.club) await clAdd(db, ach.A, id, won ? (st.result.mars ? 4 : 3) : 1);
        if (st.arn && s === 'p1') try { st.arnRes = arnApply(ach.A, won, st); if (st.arnRes?.flaw) { const H = (await lgFile(db, 'arena/hall.json')) || []; H.push({ n: String(p?.name || '').slice(0, 20), av: String(p?.av || '').slice(0, 24), at: Date.now() }); await lgSave(db, 'arena/hall.json', H.slice(-200)); } } catch (_) { /* never block the rating */ }
        if (fullGame && !tourG) try { ssUpd(ach.A, won, !!st.result.mars, myR, Math.max(100, myR + d[s]), !calSkip && rg + 1 >= CALIB); } catch (_) { /* never block the rating */ }
        if (d[s]) rhPush(ach.A, 'nd', Math.max(100, myR + d[s]));
        spAdd(ach.A, won);   // any finished game counts for the season path, bots included
        await db.from('profiles').update({ rating: Math.max(100, myR + d[s]), rgames: (p?.rgames ?? 0) + (calSkip ? 0 : 1), played: (p?.played ?? 0) + 1, won: (p?.won ?? 0) + (won ? 1 : 0), ach: ach.A, updated_at: new Date().toISOString() }).eq('id', id);
      }
      if (gh) { const gw = st.result.winner === 'p2'; await db.from('ghosts').update({ rating: Math.max(100, gh.rating + dGhost), played: gh.played + 1, won: gh.won + (gw ? 1 : 0), updated_at: new Date().toISOString() }).eq('id', gh.id); }
      for (const [rid, bonus] of refPay) { try { const { data: inv } = await db.from('profiles').select('ach').eq('id', rid).maybeSingle(); if (!inv) continue; const B = { ...(inv.ach || {}) };
        B.refAct = (B.refAct | 0) + 1; if (B.refAct <= 50) { B.coins = (B.coins ?? COIN_START) + bonus; B.refGot = [...(Array.isArray(B.refGot) ? B.refGot : []), { t: Date.now(), n: bonus }].slice(-10); } await db.from('profiles').update({ ach: B }).eq('id', rid); } catch (_) { /* never block the rating */ } }
      if (!vsBot && !gh && st.p1 && st.p2 && st.result?.winner) await CREW.result(db, st.p1, st.p2, st[st.result.winner], !!st.result.mars);
      st.ratingDelta = d; st.achNew = fresh; st.coins = coinsPaid;
    };
    // save with an optimistic lock; if this save finishes the game, apply the rating once and store the result
    const commit = async (id: string, prevAt: string, st: any) => {
      const finishing = st.phase === 'over' && !st.rated; if (finishing) st.rated = true;
      const { data: upd, error } = await db.from('games').update({ p2: st.p2 && !C.isBotId(st.p2) ? st.p2 : null, state: st, updated_at: new Date().toISOString() }).eq('id', id).eq('updated_at', prevAt).select('id');
      if (error) return 'error'; if (!upd || !upd.length) return 'conflict';
      if (finishing) { await rate(st, id); await db.from('games').update({ state: st }).eq('id', id); }
      return 'ok';
    };

    if (action === 'create' || action === 'join') { const ge = await tourGuard(db, gameId, user.id); if (ge) return json({ error: ge }, 403); }
    if (action === 'create') {
      // a bot game left unfinished counts as a loss before a new one starts
      const { data: stale } = await db.from('games').select('id,state,updated_at').eq('p1', user.id).is('p2', null).eq('state->>phase', 'play').like('state->>p2', 'bot:%').limit(5);
      for (const row of stale || []) {
        try { const st = C.act(row.state, user.id, 'abandon', {}, { now: Date.now(), d6 }); st.seq = (row.state.seq || 0) + 1; await commit(row.id, row.updated_at, st); } catch (_) { /* already over */ }
      }
      const me = await prof(user.id); const bot = args?.bot && C.BOTS[args.bot] ? args.bot : null;
      let gh = null; if (bot === 'ghost') { gh = await ghostRow(Number(args?.ghost)); if (!gh) return json({ error: 'bad_ghost' }, 400); }
      const cn = bot === 'camp' ? Math.round(Number(args?.camp)) : 0, CH = cn ? CAMP[cn] : null;
      if (bot === 'camp' && (!CH || ((me?.ach?.camp | 0) < cn - 1))) return json({ error: 'camp_locked' }, 400);
      const cStep = bot === 'camp' && Number(args?.step) === 2 ? 2 : 3, cDone = me?.ach?.camp | 0, cs = me?.ach?.cs | 0;
      if (bot === 'camp' && cn === cDone + 1 && cs < cStep - 1) return json({ error: 'camp_step' }, 400);
      const st = C.newGame(user.id, bot ? 'bot:' + bot : null); if (bot && bot !== 'ghost' && bot !== 'camp' && args?.pr) { st.unrated = 1; const l = Number(args?.ad); if (args?.ad != null && l >= 0 && l <= 1) { const A = C.adLevel(l); st.botNoise = A.n; st.botLvl = A.v; } }   // 1.12.0: «Під тебе» — practice only, the level is fixed when the game starts; 0.58: practice with a bot — no rating
      // 0.76: a match to 3/5/7 points and/or blitz (10 s a move) against a bot — practice, no rating
      if (bot && bot !== 'ghost' && bot !== 'camp' && args?.fmt && typeof args.fmt === 'object') { const to = [1, 3, 5, 7].includes(Number(args.fmt.to)) ? Number(args.fmt.to) : 1, bz = !!args.fmt.bz;
        if (to > 1 || bz) { st.rules = { to, t: bz ? 10 : 0, dbl: 'norm', head: 'one', noMars: false, noOdds: false, open: false, first: 'roll' }; st.unrated = 1; } }
      if (bot === 'c2') { const A0 = me?.ach || {}, S = c2State(A0), n = Math.round(Number(args?.ch) || 0);
        const ok = C2B[n] && C2_OPEN(A0, user) && (n <= 9 ? n <= (S.ch | 0) + 1 && (n === 9 || S.s[n]) : n <= 13 ? (S.ch | 0) >= 9 && S.end === n - 9 : [1, 2, 3, 4].every((k) => S.e[k]));
        if (!ok) return json({ error: 'c2_locked' }, 400); const B = c2Boss(n, S);
        st.c2 = n; st.unrated = 1; st.arn = { b: 0, k: 'c2', run: 0, rr: B.rr ? 1 : 0, wind: B.wind ? 1 : 0, fog: B.fog ? 1 : 0, mir: B.mir ? 1 : 0, strict: B.strict ? 1 : 0, c2: n, tal: B.tal ? 1 : 0 };
        if (B.lvl) st.botLvl = B.lvl; else delete st.botLvl; st.botNoise = B.nz; st.rules = { to: 1, t: B.t || 0, dbl: B.dbl || 'norm', head: 'one', noMars: false, noOdds: false, open: false, first: 'roll' };
        if ((B.blk && B.blk.length) || B.wind) st.blk = { c: '', p: (B.blk || []).slice(), base: (B.blk || []).slice() };
        if (B.first) { st.white = st.p2; st.black = st.p1; st.phase = 'play'; st.turn = 'w'; st.turnAt = Date.now(); if (st.blk) st.blk.c = 'b'; } }
      if (bot === 'hryts' && args?.arn) { const R = me?.ach?.arn; if (!R || R.st !== 'on' || (R.w | 0) >= 12 || (R.l | 0) >= ARN_LIVES) return json({ error: 'arena_off' }, 400);
        const bi = R.w | 0, B = ARN[bi]; st.arn = { b: bi, k: B.k, run: R.run, rr: B.rr ? 1 : 0, wind: B.wind ? 1 : 0, fog: B.fog ? 1 : 0, mir: B.mir ? 1 : 0, strict: B.strict ? 1 : 0 };
        st.unrated = 1; if (B.lvl) st.botLvl = B.lvl; else delete st.botLvl; st.botNoise = B.nz; st.rules = { to: 1, t: B.t || 0, dbl: B.dbl || 'norm', head: 'one', noMars: false, noOdds: false, open: false, first: 'roll' };
        if (B.blk || B.wind) st.blk = { c: '', p: (B.blk || []).slice(), base: (B.blk || []).slice() };
        if (B.first) { st.white = st.p2; st.black = st.p1; st.phase = 'play'; st.turn = 'w'; st.turnAt = Date.now(); if (st.blk) st.blk.c = 'b'; } }
      if (!bot && args?.rules && typeof args.rules === 'object') { const q = args.rules, pick = (v: any, L: any[], d: any) => L.includes(v) ? v : d;
        st.rules = { to: pick(Number(q.to), [1, 3, 5, 7], 1), t: pick(Number(q.t), [0, 10, 20, 30, 60], 60), dbl: pick(q.dbl, ['norm', 'none', 'skip', 'pen'], 'norm'), head: pick(q.head, ['one', 'free'], 'one'), noMars: !!q.noMars, noOdds: !!q.noOdds, open: !!q.open, first: pick(q.first, ['roll', 'host', 'alt'], 'roll') };
        // the host's table, board, checkers and dice, shown to both players (names only; the site checks they exist)
        if (q.sty && typeof q.sty === 'object') { const S: any = {}; for (const k of ['board', 'ck', 'dice', 'table']) { const v = String(q.sty[k] || ''); if (/^[a-z0-9_-]{1,24}$/i.test(v)) S[k] = v; } if (Object.keys(S).length) st.rules.sty = S; }
        st.lobbyAt = Date.now(); }
      const myR = me?.rating ?? 1000;
      const botR = gh ? gh.rating : CH ? CH.r : bot ? C.BOTS[bot].r : 0;
      st.names = { p1: me?.name ?? '', p2: gh ? gh.name : CH ? CH.name : bot ? String(args?.name ?? '').slice(0, 24) : '' }; st.avs = { p1: me?.av ?? '', p2: gh ? gh.av : CH ? CH.av : bot ? String(args?.av ?? '').slice(0, 8) : '' };
      st.ratings = { p1: myR, p2: botR }; st.frs = { p1: me?.ach?.fr || 0, p2: 0 }; st.tts = { p1: me?.ach?.tt || '', p2: '' }; if (gh) { st.ghost = gh.id; st.botNoise = ghostNoise(gh.skill ?? gh.rating); const lv = ghostLvl(gh.skill ?? gh.rating); if (lv) st.botLvl = lv; }
      if (CH) { st.camp = cn; st.botNoise = CH.noise; if (CH.lvl) st.botLvl = CH.lvl;
        if (cStep === 2) { const M = CAMP_MINI[cn]; st.campStep = 2; st.board = M.board(); st.botNoise = M.noise; if (M.lvl) st.botLvl = M.lvl; else delete st.botLvl;
          st.rules = { to: 1, t: M.t || 60, dbl: M.dbl || 'norm', head: 'one', noMars: false, noOdds: false, open: false };
          st.white = st.p1; st.black = st.p2; st.phase = 'play'; st.turn = 'w'; st.first = { w: false, b: false }; st.turnAt = Date.now(); st.names.p2 = M.name; st.avs.p2 = M.av; } }
      const { error } = await db.from('games').insert({ id: gameId, p1: user.id, p2: null, state: st, updated_at: new Date().toISOString() });
      if (error) return json({ error: error.code === '23505' ? 'exists' : 'db' }, 409);
      return json({ state: st });
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: row } = await db.from('games').select('state,updated_at').eq('id', gameId).maybeSingle();
      if (!row) return json({ error: 'not_found' }, 404);
      let st;
      try { st = C.act(row.state, user.id, action, args, { now: Date.now(), d6 }); } catch (e) { return json({ error: (e as Error).message }, 409); }
      if (action === 'join' && st.p2 === user.id && !row.state.p2) {
        const me = await prof(user.id); st.names = { ...(st.names || {}), p2: me?.name ?? '' }; st.avs = { ...(st.avs || {}), p2: me?.av ?? '' }; st.ratings = { ...(st.ratings || {}), p2: me?.rating ?? 1000 }; st.frs = { ...(st.frs || {}), p2: me?.ach?.fr || 0 }; st.tts = { ...(st.tts || {}), p2: me?.ach?.tt || '' };
      }
      st.seq = (row.state.seq || 0) + 1;
      const r = await commit(gameId, row.updated_at, st);
      if (r === 'error') return json({ error: 'db' }, 500);
      if (r === 'ok') return json({ state: st });
    }
    return json({ error: 'busy' }, 409);
  } catch (e) { return json({ error: 'server', detail: String(e) }, 500); }
};
// 0.116: «boot» — the reads a signed-in player needs at the start, in one request instead of four.
// Only these reads are allowed; they run one after another (no two writes to a profile at once) and each goes through the
// same checks as a normal call (the player's token is passed on).
const BOOT_OK = (s: any) => s && ((s.action === 'season' && !s.args?.op) || (s.action === 'arn' && s.args?.op === 'state')
  || (s.action === 'rewards' && s.args?.op === 'get' && !s.args?.k) || (s.action === 'friends' && s.args?.op === 'list'));
Deno.serve(async (req) => {
  if (req.method !== 'POST') return handle(req);
  const raw = await req.text(); let b: any = {}; try { b = JSON.parse(raw || '{}'); } catch (_) {}
  if (b && b.action === 'boot') {
    const subs = (Array.isArray(b.args?.list) ? b.args.list : []).filter(BOOT_OK).slice(0, 6); const res: any[] = [];
    for (const sb0 of subs) { try { const r = await handle(new Request(req.url, { method: 'POST', headers: req.headers, body: JSON.stringify(sb0) })); res.push({ status: r.status, data: await r.json() }); }
      catch (_) { res.push({ status: 500, data: { error: 'server' } }); } }
    return new Response(JSON.stringify({ ok: true, res }), { headers: { ...cors, 'Content-Type': 'application/json' } });
  }
  return handle(new Request(req.url, { method: 'POST', headers: req.headers, body: raw }));
});

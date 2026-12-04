// Tavern balance sim: 8 players per lobby, each with a faction strategy, real shop/pool/play/eot code from the game, pure combat copy.
const {chromium}=require('playwright'); const LOBBIES=+process.env.N||300;
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'}); const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/?skip=1'); await p.waitForTimeout(2500); await p.evaluate(([a,n])=>{ if(n){ const t=TV_H.find(h=>h[0]==='thief'); t[5]=2; } window.ARM=(a&&Object.keys(a).length)?a:window.TV_ARM; window.toast=()=>{}; window.tvFxList=()=>{}; window.tvDiscover=t=>{ const L=tvDiscList(t); if(L.length){ const u=L.sort((p,q)=>(q.a+q.h+q.t*3)-(p.a+p.h+p.t*3))[0]; if(TV.hand.length<10) TV.hand.push(u); } };},[JSON.parse(process.env.ARM||'{}'),!!process.env.NERF]);
const out=await p.evaluate((LOBBIES)=>{
 window.tvSnd=()=>{}; const noop=()=>{};
 const pick=O=>{ const tn=O.filter(u=>u.kw.includes('taunt')); return tvRand(tn.length?tn:O); };
 function fight(A,B){ A=A.map(tvCl); B=B.map(tvCl); const sides=[A,B];
  for(const [S,O] of [[A,B],[B,A]]){ const nm=S.filter(u=>u.f==='master').length; const nbnd=S.filter(x=>x.k==='band').reduce((q,x)=>q+x.g,0);
   S.slice().forEach((u,i)=>{ if(u.f==='guard'){ [S[i-1],S[i+1]].forEach(x=>{ if(x){ x.a+=1; x.h+=1; } }); }
    if(u.f==='master'&&nm>1){ u.a+=nm-1; u.h+=nm-1; }
    if(u.k==='trick'&&O.length){ for(let k=0;k<u.g;k++){ const x=tvRand(O); x.a=Math.max(0,x.a-3); } }
    if(u.k==='khan') S.forEach(x=>{ if(x!==u&&x.f==='guard') x.h+=2*u.g; });
    if(u.k==='captain') S.forEach(x=>{ if(x.f==='guard'){ x.a+=2*u.g; x.h+=2*u.g; } });
    if(u.k==='grand') S.filter(x=>x!==u&&!x.kw.includes('wind')).sort((p,q)=>q.a-p.a).slice(0,u.g).forEach(o=>o.kw.push('wind'));
    if(u.k==='pasha') S.filter(x=>!x.kw.includes('wind')).slice(0,u.g).forEach(o=>o.kw.push('wind'));
    if(u.f==='music'&&S[i+1]){ S[i+1].a+=1+nbnd; S[i+1].h+=1+nbnd; } if(u.k==='piper'&&S[i+1]) S[i+1].h+=u.g; if(u.k==='accord') [S[i-1],S[i+1]].forEach(x=>{ if(x) x.a+=2*u.g; }); if(u.k==='shash'&&O.length) for(let k=0;k<u.g;k++){ const x=tvRand(O); x.h=Math.max(1,x.h-2); } if(u.k==='hetman') S.forEach(x=>{ if(x!==u){ x.a+=3*u.g; x.h+=3*u.g; } }); if(u.k==='witch') O.forEach(x=>{ x.a=Math.max(0,x.a-2*u.g); }); if(u.k==='priest') for(let k=0;k<u.g;k++){ const x=S.find(y=>y!==u&&!y.rb); if(x){ x.rb=true; if(!x.kw.includes('reborn')) x.kw.push('reborn'); } } }); TVX_START(S,O,[],window.__FH?(S===A?__FH[0]:__FH[1]):null); }
  let turn=A.length>B.length?0:B.length>A.length?1:Math.random()<.5?0:1; const ptr=[0,0]; let guard=0;
  const hitTo=(u,d,v)=>{ if(d<=0) return 0; if(u.sh){ u.sh=false; return 'b'; } u.h-=d; if(v&&u.h>0) u.h=0; return d; };
  const settle=S0=>{ for(const side of sides){ for(let j=side.length-1;j>=0;j--){ const u=side[j]; if(u.h>0) continue; side.splice(j,1); if(side===S0&&j<ptr[S0===A?0:1]) ptr[S0===A?0:1]--;
     if(u.rb) side.splice(j,0,{...tvCl(u),h:1,rb:false,sh:false,kw:u.kw.filter(k=>k!=='reborn')});
     if(window.tvDieMul){ const _m=tvDieMul(u,side); if(_m>1) u.g=(u.g||1)*_m; }
     if(u.k==='mayor') for(let k=0;k<2*u.g;k++) if(side.length<7) side.splice(j,0,{...tvMk(tvDef('ap')),a:2,h:2});
     if(u.k==='bro') for(let k=0;k<u.g;k++) if(side.length<7) side.splice(j,0,tvMk(tvDef('ap')));
     if(u.k==='yard'){ const r=side.filter(x=>x.h>0); if(r.length) r[r.length-1].a+=2*u.g; }
     if(u.k==='king') side.forEach(x=>{ if(x.f==='yard'){ x.a+=2*u.g; x.h+=2*u.g; } });
     if(u.f==='cook'){ const al=side.filter(x=>x.h>0); if(al.length){ const x=tvRand(al); x.a++; x.h++; } } if(u.k==='kboy') for(let k=0;k<u.g;k++){ const al=side.filter(x=>x.h>0); if(al.length){ const x=tvRand(al); x.a++; x.h++; } } if(u.k==='host') side.forEach(x=>{ if(x.h>0){ x.a+=2*u.g; x.h+=2*u.g; } });
     if(u.f==='yard'){ const ys=side.filter(x=>x.f==='yard'&&x.h>0); if(ys.length){ const x=tvRand(ys); x.a+=1; x.h+=1; } }
     if(u.k==='drunk') for(let k=0;k<u.g;k++){ const al=side.filter(x=>x.h>0); if(al.length) tvRand(al).a+=2; }
     TVX_DIE(u,side,side===A?B:A,[],n=>{ if(side.length<7){ side.splice(j,0,n); if(side===S0&&j<ptr[S0===A?0:1]) ptr[S0===A?0:1]++; } },false);
     side.forEach(x=>{ if(x.h<=0) return; if(x.k==='vlad'){ x.a+=x.g; x.h+=x.g; } if(x.k==='bench'){ x.ac=(x.ac||0)+1; if(x.ac%3===0){ x.a+=3*x.g; x.h+=3*x.g; } } }); } } };
  while(A.length&&B.length&&guard++<300){ const S=turn?B:A, O=turn?A:B; if(ptr[turn]>=S.length) ptr[turn]=0; const att=S[ptr[turn]]; let times=att.kw.includes('wind')?2:1;
   if(att.a<=0){ ptr[turn]++; turn=1-turn; if(A.every(u=>u.a<=0)&&B.every(u=>u.a<=0)) break; continue; }
   for(let k=0;k<times&&O.length&&S.includes(att)&&att.h>0;k++){ const def=pick(O); const six=att.f==='sharp'&&Math.random()<.5; const r1=hitTo(def,att.a*(six?2:1),att.kw.includes('venom')), r2=hitTo(att,def.a,def.kw.includes('venom'));
    if(def.k==='bear'&&def.h>0&&typeof r1==='number'&&r1>0) def.a+=def.g; if(att.k==='bear'&&att.h>0&&typeof r2==='number'&&r2>0) att.a+=att.g;
    if(att.k==='violin'&&att.h>0) S.forEach(x=>{ if(x.f==='music'&&x.h>0) x.a+=att.g; });
    TVX_HIT(att,def,S,O,r1,r2);
    if(att.k==='cheat'&&att.h>0&&k===times-1&&times<3&&Math.random()<1/3) times++; settle(S); }
   if(S.includes(att)) ptr[turn]++; turn=1-turn; }
  return A.length&&!B.length?[1,A]:B.length&&!A.length?[-1,B]:[0,[]]; }
 const ALLF=['yard','hook','guard','sharp','master','trade','music','cook','magic']; const FACS=ALLF;
 const res={}; TV_H.forEach(h=>res[h[0]]={place:0,n:0,top4:0,win:0,hp:0}); const unitStat={}; const facStat={};
 const realPaint=tvPaint; tvPaint=noop; window.tvFxList=noop;
 for(let L=0;L<LOBBIES;L++){
  window.__tvNoSearch=1; TV={round:1,gold:3,tier:1,upCost:6,frozen:false,hp:30,band:[],hand:[],shop:[],phase:'hire',pick:null,speed:1,powerUsed:false,boughtThis:false,bots:[]};
  const act=ALLF.slice().sort(()=>Math.random()-.5).slice(0,5); TV.pool={}; TV.fac=act; TV_U.forEach(d=>{ if(d[0]!=='ap'&&(act.includes(d[6])||d[6]==='neutral')) TV.pool[d[0]]=[0,16,15,13,11,9,6][d[3]]; });
  const strat=act.concat(['rand','rand',tvRand(act)]).sort(()=>Math.random()-.5);
  const HS=TV_H.slice(); for(let i=HS.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [HS[i],HS[j]]=[HS[j],HS[i]]; } const P=strat.map((s,i)=>({s,h:HS[i],hp:30+(window.ARM&&ARM[HS[i][0]]||0),band:[],tier:1,up:6,shop:[],alive:true,freeRe:0,st:{},lastWin:false}));
  const dead=[];
  for(let R=1;R<40&&P.filter(x=>x.alive).length>1;R++){
   for(const pl of P){ if(!pl.alive) continue; TV.band=pl.band; TV.hand=[]; TV.tier=pl.tier; TV.round=R; TV.gold=Math.min(10,2+R); TV.freeRe=pl.freeRe; TV.shop=pl.shop.length?pl.shop:[]; TV.hero=null; TV.hp=pl.hp;
    pl.up=Math.max(0,pl.up-(R>1?1:0)); TV.upCost=pl.up;
    const h=pl.h; Object.assign(TV,pl.st); TV.hero={k:h[0],n:h[1],p:h[3],cost:h[5]}; TV.phase='hire'; TV.bots=[]; TV.log=[{k:pl.lastWin?'w':'l',r:R}]; TV.boughtThis=false; TV.powerUsed=false; TV.rolled=false; TV._tam=0;
    try{ tvHireStart(); }catch(e){}
    if(!pl.frozen||!pl.shop.length) tvRoll(); else TV.shop=pl.shop;
    try{ tvBotBrain(pl,R); }catch(e){ console.log('brain',e.message); }
    tvEot(TV.band); pl.band=TV.band; pl.tier=TV.tier; pl.up=TV.upCost; pl.frozen=!!TV.frozen;
    const SK=['band','hand','shop','pool','bots','round','gold','tier','upCost','hp','phase','pick','hero','log','until','freeRe']; pl.st={}; Object.keys(TV).forEach(k=>{ if(!SK.includes(k)) pl.st[k]=TV[k]; }); if(pl.frozen) pl.shop=TV.shop; else { pl.shop=[]; TV.shop.forEach(u=>{ if(!u.sp&&TV.pool[u.k]!=null) TV.pool[u.k]++; }); } TV.hand.forEach(u=>{ if(!u.sp&&TV.pool[u.k]!=null) TV.pool[u.k]++; }); TV.shop=[]; TV.hand=[]; pl.freeRe=TV.freeRe||0; }
   const al=P.filter(x=>x.alive).sort(()=>Math.random()-.5); const cap=R<=3?5:R<=7?10:15;
   for(let i=0;i<al.length;i+=2){ const x=al[i], y=al[i+1]||P.filter(q=>!q.alive)[0]; if(!y) continue; window.__FH=[x.h[0],y.h[0]]; const [r,surv]=fight(x.band,y.band); const tsum=surv.reduce((s,u)=>s+u.t,0);
    x.lastWin=r===1; y.lastWin=r===-1; if(r===1&&y.alive){ y.hp-=Math.min(cap,x.tier+tsum); } if(r===-1){ x.hp-=Math.min(cap,y.tier+tsum); }
    x.band.forEach(u=>{ const k=u.k; unitStat[k]=unitStat[k]||{w:0,n:0}; unitStat[k].n++; if(r===1) unitStat[k].w++; });
    if(y.alive) y.band.forEach(u=>{ const k=u.k; unitStat[k]=unitStat[k]||{w:0,n:0}; unitStat[k].n++; if(r===-1) unitStat[k].w++; }); }
   const nd=P.filter(x=>x.alive&&x.hp<=0); nd.forEach(x=>{ x.alive=false; x.band.forEach(u=>{ if(TV.pool[u.k]!=null) TV.pool[u.k]+=(u.g>1?3:1); }); }); dead.push(...nd.sort((a,b)=>b.hp-a.hp).reverse()); }
  const order=P.filter(x=>x.alive).concat(dead.slice().reverse());
  order.forEach((x,i)=>{ const r=res[x.h[0]]; r.place+=i+1; r.n++; if(i<4) r.top4++; if(i===0) r.win++; const fk=x.s==='rand'?'rand':x.s; const q=facStat[fk]=facStat[fk]||{place:0,n:0,top4:0,win:0}; q.place+=i+1; q.n++; if(i<4) q.top4++; if(i===0) q.win++; }); }
 tvPaint=realPaint;
 const F={}; for(const k in res){ const r=res[k]; F[k]={avgPlace:+(r.place/r.n).toFixed(2), top4:+(r.top4/r.n*100).toFixed(1), win:+(r.win/r.n*100).toFixed(1), n:r.n}; }
 const U={}; Object.keys(unitStat).forEach(k=>{ const s=unitStat[k]; const d=TV_U.find(x=>x[0]===k); U[k]={t:d?d[3]:0,f:d?d[6]:'',wr:+(s.w/s.n*100).toFixed(1),n:s.n}; });
 const FS={}; for(const k in facStat){ const r=facStat[k]; FS[k]={avgPlace:+(r.place/r.n).toFixed(2), top4:+(r.top4/r.n*100).toFixed(1), win:+(r.win/r.n*100).toFixed(1), n:r.n}; } return {F,U,FS};
},LOBBIES);
console.log('--- factions'); Object.entries(out.FS).sort((a,b)=>a[1].avgPlace-b[1].avgPlace).forEach(([k,v])=>console.log(k.padEnd(8),v.avgPlace,'top4 '+v.top4+'%','win '+v.win+'%','n='+v.n)); console.log('--- heroes'); if(process.env.J) require('fs').writeFileSync(process.env.J,JSON.stringify(out)); Object.entries(out.F).sort((a,b)=>a[1].avgPlace-b[1].avgPlace).forEach(([k,v])=>console.log(k.padEnd(8),v.avgPlace,'top4 '+v.top4+'%','win '+v.win+'%','n='+v.n)); if(process.env.U){ const U=Object.entries(out.U).sort((a,b)=>a[1].t-b[1].t||b[1].wr-a[1].wr); U.forEach(([k,v])=>console.log('U',v.t,v.f.padEnd(7),k.padEnd(9),v.wr+'%','n='+v.n)); }
await b.close();})();

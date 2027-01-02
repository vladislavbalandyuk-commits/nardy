/* Y8.com build of Kubyk & Kozyr. Runs before the game: the Y8 SDK, a real pause when the player leaves, no way out to other sites. */
(function(){
  var ID=window.__Y8ID||{}, sdk=null, why={}, lastAd=0;
  // ---- timers of the game (tools/portal_zip.py points its files here) stand still on a pause; the SDK keeps the real ones
  var st=window.setTimeout.bind(window), si=window.setInterval.bind(window), ct=window.clearTimeout.bind(window), wait=new Map(), paused=false;
  window.__gsT=function(f,ms){ if(typeof f!=='function') return 0; var a=[].slice.call(arguments,2), id=st(function(){ if(paused) wait.set(id,[f,a]); else f.apply(window,a); },ms); return id; };
  window.__gsI=function(f,ms){ if(typeof f!=='function') return 0; var a=[].slice.call(arguments,2); return si(function(){ if(!paused) f.apply(window,a); },ms); };
  window.__gcT=window.__gcI=function(id){ wait.delete(id); ct(id); };
  // a game with a real person goes on for the other side: only the sound goes off
  function online(){ try{ if(typeof gs!=='undefined'&&gs&&mode==='online') return true; var x=(window.__kz&&__kz())||(window.__dr&&__dr()); return !!x&&(!!x.remote||(x.pl||[]).some(function(p){ return p.remote; })); }catch(e){ return false; } }
  var box=null, TX={uk:['Пауза','Торкнись, щоб грати далі'],ru:['Пауза','Коснись, чтобы играть дальше'],en:['Paused','Tap to go on']};
  function paint(){ var on=paused&&!why.ad; document.documentElement.classList.toggle('y8p',paused); if(!on){ if(box){ box.remove(); box=null; } return; } if(box||!document.body) return;
    var t=TX[document.documentElement.lang]||TX.en; box=document.createElement('button'); box.type='button'; box.id='y8pause'; box.innerHTML='<b></b><span></span>'; box.firstChild.textContent=t[0]; box.lastChild.textContent=t[1]; box.onclick=function(e){ e.stopPropagation(); why={}; apply(); }; document.body.appendChild(box); }
  function apply(){ var any=!!(why.away||why.ad), p=any&&!(online()&&!why.ad); try{ if(typeof p114Mute==='function'&&any!==apply.m){ apply.m=any; p114Mute(any); } }catch(e){}
    if(p!==paused){ paused=p; if(!p){ var w=Array.from(wait.values()); wait.clear(); w.forEach(function(x){ try{ x[0].apply(window,x[1]); }catch(e){ console.error(e); } }); } } paint(); }
  function away(v){ why.away=v; apply(); }
  document.addEventListener('visibilitychange',function(){ away(document.hidden||!document.hasFocus()); });
  window.addEventListener('blur',function(){ away(true); }); window.addEventListener('focus',function(){ away(document.hidden); });
  // ---- the SDK
  function init(){ if(sdk||!window.y8||!y8.sdk||!ID.app) return; try{ sdk=y8.sdk(); var r=sdk.init({appId:ID.app,autoLogin:false},ID.game?{gameId:ID.game}:undefined); if(r&&r.catch) r.catch(function(){}); }catch(e){ console.warn('y8',e); } }
  window.addEventListener('y8sdk.ready',init,{once:true});
  function early(){ try{ if(window.y8&&typeof y8.emitReadyEvent==='function') y8.emitReadyEvent(); }catch(e){} } early(); window.addEventListener('load',early);
  // an ad only after the player has pressed a button, and not more often than once in 3 minutes
  function ad(type,name){ if(!sdk||!ID.game||online()||Date.now()-lastAd<180000) return;
    try{ var r=sdk.showAd({type:type,name:name,beforeAd:function(){ var n=lastAd=Date.now(); why.ad=true; apply(); st(function(){ if(why.ad&&lastAd===n){ why.ad=false; apply(); } },90000); },afterAd:function(){ why.ad=false; apply(); },adBreakDone:function(){ if(why.ad){ why.ad=false; apply(); } }}); if(r&&r.catch) r.catch(function(){ if(why.ad){ why.ad=false; apply(); } }); }catch(e){} }
  window.__y8={ad:ad,state:function(){ return {paused:paused,why:why,wait:wait.size,sdk:!!sdk}; }};
  document.addEventListener('click',function(e){ var b=e.target&&e.target.closest&&e.target.closest('button,a'); if(!b) return;
    if(b.tagName==='A'&&!/^#/.test(b.getAttribute('href')||'#')){ e.preventDefault(); e.stopPropagation(); return; }
    if(/^(next round|play again|new game|another game|rematch|наступний раунд|ще раз|ще партію|грати ще|нова гра|реванш|следующий раунд|ещё раз|ещё партию|новая игра)/i.test((b.innerText||'').trim())) ad('next','next-game'); },true);
  // inside their page the very first press may only wake the frame up: a press on a button without a click after it is clicked here
  (function(){ var d=null,got=false; document.addEventListener('pointerdown',function(e){ d=e.isPrimary&&e.button===0?{b:e.target.closest&&e.target.closest('button'),x:e.clientX,y:e.clientY}:null; got=false; },true);
    document.addEventListener('click',function(){ got=true; },true);
    document.addEventListener('pointerup',function(e){ var q=d; d=null; if(!q||!q.b||Math.abs(e.clientX-q.x)+Math.abs(e.clientY-q.y)>12) return; st(function(){ if(!got&&q.b.isConnected&&!q.b.disabled) q.b.click(); },120); },true); })();
  window.open=function(){ return null; };
  // the page around the game must not scroll
  window.addEventListener('keydown',function(e){ if(/^(Arrow(Up|Down)|Space| |PageUp|PageDown)$/.test(e.key)&&!/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||'')) e.preventDefault(); });
  var css=document.createElement('style'); css.textContent='html.y8p *{animation-play-state:paused!important}#y8pause{position:fixed;inset:0;z-index:2147483000;border:0;background:rgba(18,18,18,.82);color:#F4EAD7;font:600 17px/1.3 Rubik,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer}#y8pause b{font:400 40px/1 "Dela Gothic One",Rubik,sans-serif}#yaApp .stL a,#yaApp a[href^="http"],#yaApp a[target=_blank]{display:none!important}'; document.head.appendChild(css);
})();

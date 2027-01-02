// build the beta: avatars and portraits go to separate cached files, item skin CSS to a separate stylesheet loaded after first paint,
// CSS/JS/HTML get minified.  usage: node tools/build.js index.html <outDir>
const fs=require('fs'), path=require('path'), crypto=require('crypto'), CleanCSS=require('clean-css'), {minify}=require('terser'), hm=require('html-minifier-terser');
const md5=x=>crypto.createHash('md5').update(x).digest('hex').slice(0,8);
// split minified CSS into [core, items]: top-level rules whose every selector is about an item skin go to items
// 0.88: styles of the pages opened later (shop, arena, campaign, achievements, learn, rating, admin, tournament, cases) go to pages.css,
// loaded right after the first paint like skins.css. Rules inside @media are split too, so the order between a rule and its media override is kept.
const PAGE=/^\s*(#shopPg|#arnPg|#achPg|#rankPg|#admPg|\.arn|\.apv|\.s2|\.cs[a-z-]|\.tov |\.acc|\.acr|\.adm|\.rp[a-z]|\.thero|\.tflow|\.tfs|\.tinfo)/;
function splitPages(css){ let core='', pages='', i=0;
  while(i<css.length){ const ob=css.indexOf('{',i); if(ob<0){ core+=css.slice(i); break; } const head=css.slice(i,ob);
    let d=1, j=ob+1; while(j<css.length && d){ if(css[j]==='{') d++; else if(css[j]==='}') d--; j++; } const rule=css.slice(i,j), body=css.slice(ob+1,j-1);
    if(/^\s*@media/.test(head)){ const [c,p]=splitPages(body); if(c.trim()) core+=head+'{'+c+'}'; if(p.trim()) pages+=head+'{'+p+'}'; }
    else if(head.trim().startsWith('@')) core+=rule;
    else { const sels=head.split(','); if(sels.every(x=>PAGE.test(x))) pages+=rule; else core+=rule; }
    i=j; }
  return [core,pages]; }
function splitCss(css){ const ITEM=/\[data-ck=|\[data-dice=|\[data-b=|data-table=[a-z]|\.fr-[a-z0-9]/; let core='', items='', i=0;
  while(i<css.length){ const ob=css.indexOf('{',i); if(ob<0){ core+=css.slice(i); break; } const head=css.slice(i,ob);
    let d=1, j=ob+1; while(j<css.length && d){ if(css[j]==='{') d++; else if(css[j]==='}') d--; j++; } const rule=css.slice(i,j);
    if(head.trim().startsWith('@')) core+=rule; else { const sels=head.split(','); if(sels.every(x=>ITEM.test(x)) && !/body\[data-table\]:not|auto\]/.test(head)) items+=rule; else core+=rule; }
    i=j; }
  return [core,items]; }
// 1.24.0: rules that can only match what the functions of cold.js draw: every selector names a class or an id that is written in cold.js and
// nowhere else (or belongs to the packs of the old shop, .cs-…)
function splitCold(css,HOT,COLD){ let core='', cold='', i=0; const only=t=>!HOT.has(t) && (COLD.has(t) || /^cs-/.test(t));
  while(i<css.length){ const ob=css.indexOf('{',i); if(ob<0){ core+=css.slice(i); break; } const head=css.slice(i,ob);
    let d=1, j=ob+1; while(j<css.length && d){ if(css[j]==='{') d++; else if(css[j]==='}') d--; j++; } const rule=css.slice(i,j), body=css.slice(ob+1,j-1);
    if(/^\s*@(media|supports)/.test(head)){ const [c,p]=splitCold(body,HOT,COLD); if(c.trim()) core+=head+'{'+c+'}'; if(p.trim()) cold+=head+'{'+p+'}'; }
    else if(head.trim().startsWith('@')) core+=rule;
    else { let dp=0, cur='', sels=[]; for(const ch of head.replace(/:not\((?:[^()]|\([^()]*\))*\)/g,'')){ if(ch==='('||ch==='[') dp++; if(ch===')'||ch===']') dp--; if(ch===','&&!dp){ sels.push(cur); cur=''; } else cur+=ch; } sels.push(cur);
      if(sels.every(x=>!/:(?:is|where|has)\(/.test(x) && (x.replace(/\[[^\]]*\]/g,'').match(/[.#][A-Za-z_][\w-]*/g)||[]).some(y=>only(y.slice(1))))) cold+=rule; else core+=rule; }
    i=j; }
  return [core,cold]; }
(async()=>{ const [src,outDir]=process.argv.slice(2); let s=fs.readFileSync(src,'utf8');
  // every release must be in the in-game "What's new" list (NEWS); beta builds are exempt
  { const v=(s.match(/const APP_VERSION='([^']+)'/)||[])[1]; if(v && !v.includes('beta') && s.includes('const NEWS=[') && !s.includes("{v:'"+v+"'") && !s.includes('{v:"'+v+'"')){ console.error('NEWS has no entry for v'+v+' — add it to the "What\'s new" list'); process.exit(1); } }
  // the English texts go to en.js (loaded before the app only for English, or when switching), the old «What's new» entries to news.js
  { const i=s.indexOf('\n en:{'), j=s.indexOf('\n uk:{'); if(i>0 && j>i){ const blk=s.slice(i+1,j); const obj=blk.trim().replace(/^en:/,'').replace(/,\s*$/,''); const en='window.__EN='+obj+';';
      const he=md5(en); fs.writeFileSync(path.join(outDir,'en.js'),en); s=s.slice(0,i+1)+' en:(window.__EN||{}),'+s.slice(j);
      let hr=''; const rp=path.join(path.dirname(src),'ru.json'); if(fs.existsSync(rp)){ const ru='window.__RU='+JSON.stringify(JSON.parse(fs.readFileSync(rp,'utf8')))+';'; hr=md5(ru); fs.writeFileSync(path.join(outDir,'ru.js'),ru); }
      const boot='<script>window.__ENSRC="en.js?v='+he+'";'+(hr?'window.__RUSRC="ru.js?v='+hr+'";':'')+'(function(){var l=null;try{var q=(location.search.match(/[?&]lang=(uk|ru|en)\\b/)||[])[1];if(q)localStorage.setItem("nardy_lang",JSON.stringify(q));l=JSON.parse(localStorage.getItem("nardy_lang"))}catch(e){}if(!l){var n=(navigator.language||"en").toLowerCase();l=n.indexOf("uk")===0?"uk":/^(ru|be|kk|ky)/.test(n)?"ru":"en";}if(l==="en")document.write(\'<script src="en.js?v='+he+'"><\\/script>\');'+(hr?'if(l==="ru")document.write(\'<script src="ru.js?v='+hr+'"><\\/script>\');':'')+'})();</script>';
      s=s.replace('<script async id="sbjs"', boot+'<script async id="sbjs"'); } }
  { const i=s.indexOf('let NEWS=[\n'), j=i<0?-1:s.indexOf('\n];',i); if(i>=0 && j>i){ const body=s.slice(i+'let NEWS=['.length, j+2); const news='window.__NEWS=['+body+';'; const hn=md5(news); fs.writeFileSync(path.join(outDir,'news.js'),news);
      const first=s.slice(i+'let NEWS=[\n'.length).split('\n')[0].replace(/,\s*$/,''); s=s.slice(0,i)+'window.__NEWSSRC="news.js?v='+hn+'"; let NEWS=['+first+'];'+s.slice(j+3); } }
  // 1.24.0: code that a normal visit never runs goes to cold.js. tools/cold.json lists top-level functions that were not called in a full
  // tour of the site (tools/cold.md); each keeps its name and place here as a one-line stub, the body moves out unchanged. cold.js comes
  // by itself a few seconds after the page; a stub called before that loads it at once (a synchronous request), so nothing can break.
  let coldJs=''; { const list=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'cold.json'),'utf8'))), acorn=require('acorn'); let big=null, r, re=/<script>([\s\S]*?)<\/script>/g; while((r=re.exec(s))) if(!big||r[1].length>big[1].length) big=r;
    const js=big[1], ast=acorn.parse(js,{ecmaVersion:'latest',sourceType:'script'}), cnt={}; ast.body.forEach(n=>{ if(n.type==='FunctionDeclaration') cnt[n.id.name]=(cnt[n.id.name]||0)+1; });
    const pick=ast.body.filter(n=>n.type==='FunctionDeclaration' && !n.generator && list.has(n.id.name) && cnt[n.id.name]===1); let out=js, body=[];
    pick.slice().reverse().forEach((n,k)=>{ const id=pick.length-1-k, ps=js.slice(n.start,n.end), at=js.indexOf('(',n.id.end)-n.start; body[id]=(n.async?'async ':'')+'function'+ps.slice(at);
      out=out.slice(0,n.start)+'function '+n.id.name+'(){return __c('+id+').apply(this,arguments)}'+out.slice(n.end); });
    // Ukrainian texts whose keys are written nowhere in the code that stays (and are not built from a prefix) move too; t() asks __ct() for them
    let texts=''; { const a2=acorn.parse(out,{ecmaVersion:'latest',sourceType:'script'}); let uk=null; a2.body.forEach(n=>{ if(n.type==='VariableDeclaration') n.declarations.forEach(d=>{ if(d.id.name==='T' && d.init && d.init.type==='ObjectExpression') uk=d.init.properties.find(p=>(p.key.name||p.key.value)==='uk'); }); });
      const o=uk.value, rest=(s.slice(0,big.index)+out.slice(0,o.start)+out.slice(o.end)+s.slice(big.index+big[0].length)).replace(/<style>[\s\S]*?<\/style>/g,''), W=new Set(rest.match(/[A-Za-z0-9_$]+/g)), pre=new Set(); let q; const rq=/['"`]([A-Za-z][A-Za-z0-9_$]*)(?:['"`]\s*\+|\$\{)/g; while((q=rq.exec(rest))) if(q[1].length>1 && (/_$|[a-z][A-Z]?$/.test(q[1])) && /\bt\(|\bt:|'\w*_$/.test(rest.slice(Math.max(0,q.index-60),q.index+q[1].length+1))) pre.add(q[1]);
      const go=[], keep=[]; let n=0; o.properties.forEach(p=>{ const k=String(p.key.name??p.key.value), src=out.slice(p.start,p.end); let dyn=p.type!=='Property'; for(let i=2;i<k.length&&!dyn;i++) if(pre.has(k.slice(0,i))) dyn=true; if(!dyn && !W.has(k)){ go.push(src); n++; } else keep.push(src); });
      out=out.slice(0,o.start)+'{'+keep.join(',')+'}'+out.slice(o.end); texts='window.__CT={'+go.join(',')+'};'; console.log('cold texts',n,'of',o.properties.length,texts.length); }
    const cold=(await minify(texts+'window.__CF=['+body.join(',\n')+'];',{compress:{passes:1},mangle:true,format:{comments:false}})).code, hc=md5(cold); fs.writeFileSync(path.join(outDir,'cold.js'),cold);
    // cold.css: the rules that only those functions need. It is fetched ahead, but added to the page only when one of them really runs
    const ld='window.__COLD=["cold.js?v='+hc+'","cold.css?v=@@COLDCSS"];function __cg(u){var x=new XMLHttpRequest();x.open("GET",u,false);x.send();return x.responseText}'
      +'function __ct(k){if(!window.__CT&&!/booted/.test(document.body.className))return;if(!window.__CT)(0,eval)(__cg(window.__COLD[0]));return window.__CT[k]}function __c(i){if(!window.__CF)(0,eval)(__cg(window.__COLD[0]));if(!window.__CS){window.__CS=1;try{var e=document.createElement("style");e.textContent=__cg(window.__COLD[1]);document.head.appendChild(e)}catch(_){}}return window.__CF[i]}'
      +'addEventListener("load",function(){setTimeout(function(){var e;if(!window.__CF){e=document.createElement("script");e.async=true;e.src=window.__COLD[0];document.head.appendChild(e)}if(!window.__CS&&window.fetch)fetch(window.__COLD[1]).catch(function(){})},4000)});\n';
    coldJs=cold;
    s=s.slice(0,big.index)+'<script>'+ld+out+'</script>'+s.slice(big.index+big[0].length); console.log('cold.js',cold.length,'functions',pick.length,'of',list.size); }
  let items='', pagesCss='';
  const words=x=>new Set(x.match(/[A-Za-z0-9_-]+/g)||[]), HOT=words(s.replace(/<style>[\s\S]*?<\/style>/g,'')), COLD=words(coldJs); let coldCss='';
  s=s.replace(/<style>([\s\S]*?)<\/style>/g,(m,c)=>{ const min0=new CleanCSS({level:1}).minify(c).styles.replace(/var\((--(?:crT|lift|trt|y)),0\)/g,'var($1,0px)'); const [min,cc]=splitCold(min0,HOT,COLD); coldCss+=cc; const [core0,it]=splitCss(min); items+=it; const [core,pg]=splitPages(core0); pagesCss+=pg; return '<style>'+core+'</style>'; });
  { const hc=md5(coldCss); fs.writeFileSync(path.join(outDir,'cold.css'),coldCss); s=s.replace('@@COLDCSS',hc); console.log('cold.css',coldCss.length); }
  { const hp2=md5(pagesCss); fs.writeFileSync(path.join(outDir,'pages.css'),pagesCss); s=s.replace(/<\/body>(?![\s\S]*<\/body>)/,'<link rel="stylesheet" href="pages.css?v='+hp2+'" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" href="pages.css?v='+hp2+'"></noscript></body>'); console.log('pages.css',pagesCss.length); }
  const hs=md5(items); fs.writeFileSync(path.join(outDir,'skins.css'),items);
  // the skins stylesheet: preloaded at once, applied without blocking the first paint
  s=s.replace(/<\/body>(?![\s\S]*<\/body>)/,'<link rel="stylesheet" href="skins.css?v='+hs+'" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" href="skins.css?v='+hs+'"></noscript></body>');
  const parts=[]; let re=/<script>([\s\S]*?)<\/script>/g, m; while((m=re.exec(s))) parts.push(m);
  for(const p of parts.reverse()){ const r=await minify(p[1],{compress:{passes:1},mangle:true,format:{comments:false}}); s=s.slice(0,p.index)+'<script>'+r.code+'</script>'+s.slice(p.index+p[0].length); }
  s=await hm.minify(s,{collapseWhitespace:true,conservativeCollapse:true,removeComments:true});
  // 0.117: the app code and its main stylesheet go to app.js / app.css with the version in the address — the browser and the
  // service worker keep them until the next release, so a repeat visit downloads only the small page. The script stays where it was
  // (a plain blocking <script src>), so the order of execution does not change.
  { const ver=(src && fs.readFileSync(src,'utf8').match(/const APP_VERSION='([^']+)'/)||[])[1]||'';
    let big=null, re2=/<script>([\s\S]*?)<\/script>/g, m2; while((m2=re2.exec(s))) if(!big || m2[1].length>big[1].length) big=m2;
    if(big && big[1].length>100000){ const js=big[1], hj=md5(js); fs.writeFileSync(path.join(outDir,'app.js'),js); s=s.slice(0,big.index)+'<script src="app.js?v='+hj+'"></script>'+s.slice(big.index+big[0].length); console.log('app.js',js.length);
      // 1.3: the browser starts downloading app.js while it is still reading the page (the tag itself is at the end of the page)
      s=s.replace(/<meta charset="?utf-8"?>/i, m=>m+'<link rel="preload" href="app.js?v='+hj+'" as="script">'); }
    // 1.3.1: every big <style> block goes to its own file (app.css, app2.css…), not only the biggest one — the second one (~420 KB)
    // was inline and downloaded again on every visit. Each <link> takes the place of its block, so the order of the rules stays the same.
    { const blocks=[]; let re3=/<style>([\s\S]*?)<\/style>/g, m3; while((m3=re3.exec(s))) if(m3[1].length>50000) blocks.push(m3);
      const names=blocks.slice().sort((x,y)=>y[1].length-x[1].length).map(b=>b.index); 
      for(const bs of blocks.reverse()){ const k=names.indexOf(bs.index), fn=k? 'app'+(k+1)+'.css' : 'app.css', css=bs[1], hc=md5(css);
        fs.writeFileSync(path.join(outDir,fn),css); s=s.slice(0,bs.index)+'<link rel="stylesheet" href="'+fn+'?v='+hc+'">'+s.slice(bs.index+bs[0].length); console.log(fn,css.length); } }
    if(ver) s=s.replace(/<meta charset="?utf-8"?>/i, m=>m+'<meta name="nardy-version" content="'+ver+'">'); }
  fs.writeFileSync(path.join(outDir,'index.html'),s); console.log('index',s.length,'skins',items.length); })();

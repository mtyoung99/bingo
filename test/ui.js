/* Plays the app in a phone-sized headless browser: every variety to the end, the lessons, the daily game,
   power-ups, a false BINGO, results and CSV, and takes screenshots. Serve the folder on :8767 first.
   node test/ui.js [width] [height] [textScale]   (needs Playwright) */
const {chromium}=require(process.env.PW||'playwright');
const W=+(process.argv[2]||360),H=+(process.argv[3]||740),TS=+(process.argv[4]||100),OUT=process.env.OUT||'/tmp/shots';
require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true});
  await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8767'});
  const pg=await ctx.newPage();const errs=[];
  pg.on('pageerror',e=>errs.push('pageerror: '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errs.push('console: '+m.text())});
  if(TS!==100)await pg.addInitScript(ts=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=`html{-webkit-text-size-adjust:${ts}%;text-size-adjust:${ts}%}`;document.head.appendChild(s)})},TS);
  await pg.addInitScript(()=>{try{localStorage.setItem('bg-sound-v1',JSON.stringify({voice:false,sfx:true,music:false}))}catch(e){}});
  await pg.goto('http://localhost:8767/index.html');await pg.waitForTimeout(600);
  const tag=`${W}x${H}-${TS}`,shot=async n=>{await pg.screenshot({path:`${OUT}/${tag}-${n}.png`})};
  const res={};
  await shot('home');
  const tap=async sel=>{const el=await pg.$(sel);await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();await pg.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2)};
  // overlap check: nothing important hidden or off screen
  const fits=async()=>pg.evaluate(()=>{const bad=[];for(const id of['caller','players','bar','gTitle']){const e=document.getElementById(id);if(!e||e.hidden)continue;const r=e.getBoundingClientRect();if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1)bad.push(id)}
    const c=document.querySelector('.card');if(c){const r=c.getBoundingClientRect();if(r.width>innerWidth)bad.push('card wider than screen')}
    document.querySelectorAll('.cell .nm').forEach(x=>{const c=x.parentNode.getBoundingClientRect(),r=x.getBoundingClientRect();if(r.width>c.width+.5||r.height>c.height+.5){bad.push('cell text overflows: '+x.textContent+' '+r.width.toFixed(1)+'x'+r.height.toFixed(1)+' in '+c.width.toFixed(1)+'x'+c.height.toFixed(1))}});
    document.querySelectorAll('.card .ch,.pl,.patb').forEach(x=>{if(x.scrollWidth>x.clientWidth+2)bad.push('label clipped: '+x.className)});
    return[...new Set(bad)]});
  async function play(v,opts={}){
    if(process.env.ONLY&&!process.env.ONLY.split(',').includes(v+(opts.name||'')))return;
    await pg.evaluate(()=>{document.querySelectorAll('.modal').forEach(m=>m.hidden=true)});
    if(opts.mark)await pg.evaluate(o=>{PLAY.mark=o.mark;PLAY.autoClaim=!!o.auto;PLAY.hall=o.hall||'normal';savePLAY()},opts);
    await tap(`.gcard[data-v=${v}]`);await pg.waitForTimeout(150);
    if(opts.cards)await tap(`#suCards button[data-k="${opts.cards}"]`);
    if(opts.pat)await tap(`#suPat button[data-k="${opts.pat}"]`);
    if(opts.hall)await tap(`#suHall button[data-k="${opts.hallSize||'busy'}"]`);
    if(opts.shotSetup)await shot(v+'-setup');
    await tap('#suStart');await pg.waitForTimeout(300);
    if(await pg.isVisible('#tipOk')){await shot(v+'-tip');await tap('#tipOk')}
    let shots=0,steps=0,usedPower=0,falseTried=false;
    while(steps++<900){
      const st=await pg.evaluate(()=>{const G=__bg.G;window.__speed=8;
        return{status:G.status,k:G.k,ready:(G.status==='play'||G.status==='check')&&!(G.claim&&G.claim.human)&&G.cards.some((c,ci)=>BG.need(c,G.marks[ci]|G.wild[ci],{shape:G.shape,pat:G.pat,stage:G.stage})===0),slots:G.power.slots.length,wild:G.power.wild,end:!document.getElementById('endM').hidden}});
      if(st.end)break;
      if(process.env.TRACE&&st.k!==play.lk){play.lk=st.k;console.log('trace',st.k,st.status,await pg.evaluate(()=>{const G=__bg.G,R={shape:G.shape,pat:G.pat,stage:G.stage};return JSON.stringify([G.bots.map(b=>Math.min(...b.cards.map((c,ci)=>BG.need(c,b.marks[ci],R)))),G.bots.map(b=>b.claimAt),G.clock.toFixed(1),G.nextAt,interval(),PLAY.speed,frozen(),G.cards.map((c,ci)=>BG.need(c,G.marks[ci],R))])}))}
      if(!falseTried&&opts.falseBingo&&st.k>=2&&st.status==='play'){falseTried=true;await tap('#bingo');await pg.waitForTimeout(150);res.falseBingo=await pg.evaluate(()=>[__bg.G.falseCalls,document.getElementById('flash').textContent]);await shot('false-bingo')}
      if(st.k===8&&shots===0){shots++;await shot(v+'-mid');res[v+'-fits']=(await fits()).join(',')||'ok'}
      // dab glowing squares by tapping them
      if(opts.mark==='glow'){const n=await pg.$$eval('.cell.glow',a=>a.length);if(n){await tap('.cell.glow');continue}}
      if(opts.mark==='manual'){const i=await pg.evaluate(()=>{const G=__bg.G,cells=[...document.querySelectorAll('#cards button.cell')];return cells.findIndex(c=>{const n=+c.textContent;return G.called[n]&&!c.querySelector('.dab')})});
        if(i>=0){const els=await pg.$$('#cards button.cell');await els[i].scrollIntoViewIfNeeded();const bb=await els[i].boundingBox();await pg.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);continue}}
      if(st.slots&&!st.wild){await tap('#pows button');usedPower++;await pg.waitForTimeout(120);if(await pg.evaluate(()=>__bg.G.power.wild)){await shot('wild');await tap('.cell.wildpick')}continue}
      if(st.ready&&!opts.auto){await tap('#bingo');await pg.waitForTimeout(200);continue}
      if(st.status==='check'&&shots<2){shots++;await shot(v+'-check')}
      await pg.waitForTimeout(110);
    }
    await pg.waitForTimeout(300);await shot(v+'-end');
    const r=await pg.evaluate(()=>{const G=__bg.G,R=[...__bg.RES.values()].sort((a,b)=>b.at-a.at)[0];return{pat:G.pat,status:G.status,k:G.k,winners:G.winners.map(w=>(w.human?'you ':'')+w.bots.join('+')),rec:R&&R.id===G.id?R.result:'NOT RECORDED',coins:__bg.BANK.coins,end:document.getElementById('endT').textContent}});
    r.powers=usedPower;res[v+(opts.name||'')]=r;console.log(v,opts.name||'',JSON.stringify(r));
    await tap('#endHome');await pg.waitForTimeout(250);
  }
  await play('classic',{mark:'glow',cards:2,pat:'line',shotSetup:true,falseBingo:true});
  await play('classic',{mark:'manual',cards:4,pat:'heart',name:'-4cards'});
  await play('ninety',{mark:'auto',auto:true,cards:6,shotSetup:true});
  await play('quick',{mark:'auto',auto:true,cards:4});
  await play('party',{mark:'glow',cards:3,hall:'easy',shotSetup:true});
  await play('jackpot',{mark:'auto',auto:true,cards:4});
  await play('daily',{mark:'glow'});
  await shot('home-after');
  await pg.evaluate(()=>window.scrollTo(0,0));await pg.screenshot({path:`${OUT}/${tag}-home-full.png`,fullPage:true});
  await pg.$eval('#home',e=>e.scrollTop=e.scrollHeight);await shot('home-bottom');
  // lessons
  for(const[v,shape] of [['classic','c75'],['ninety','t90'],['quick','q30']]){
    await tap(`.gcard[data-v=${v}]`);await tap('#suTut');await pg.waitForTimeout(300);await shot('lesson-'+shape+'-1');
    let n=0;
    while(n++<40){
      const s=await pg.evaluate(()=>{const G=__bg.G;if(!G||!G.lesson)return null;const st=G.lesson.steps[G.lesson.i];return st?{wait:st.wait,btn:!!document.getElementById('lsNext'),end:!!st.end,ball:st.ball}:null});
      if(!s)break;
      if(s.end){await shot('lesson-'+shape+'-end');await tap('#lsNext');break}
      if(s.wait==='dab'){await pg.waitForTimeout(100);const sel=`#cards .cell[aria-label$="${s.ball}"]`;await tap(sel);await pg.waitForTimeout(550);if(n===3)await shot('lesson-'+shape+'-dab');continue}
      if(s.wait==='bingo'){await shot('lesson-'+shape+'-bingo');await tap('#bingo');await pg.waitForTimeout(1100);continue}
      if(s.btn){await tap('#lsNext');await pg.waitForTimeout(150);continue}
      await pg.waitForTimeout(200);
    }
    res['lesson-'+shape]=await pg.evaluate(()=>!__bg.G&&document.getElementById('home').hidden===false?'done':'stuck');
  }
  // style sheet, menu, board
  await tap('#hStyle');await pg.waitForTimeout(200);await shot('style');await tap('#dabShapes button[data-k="heart"]');await tap('#themes .sty[data-t="garden"]');await tap('#styDone');
  await tap('.gcard[data-v=classic]');await tap('#suStart');await pg.waitForTimeout(300);
  await pg.evaluate(()=>{window.__speed=10});await pg.waitForTimeout(2500);await pg.evaluate(()=>{window.__speed=1});
  await shot('garden-heart');
  await tap('#gMenu');await pg.waitForTimeout(150);await shot('menu');await tap('#mClose');
  await tap('#boardB');await pg.waitForTimeout(150);await shot('board');await tap('#bdClose');
  // leave mid-game and resume it
  await tap('#gHome');await pg.waitForTimeout(200);res.resumeBadge=await pg.$eval('.gcard[data-v=classic] .res',e=>e.textContent).catch(()=>'none');
  await tap('.gcard[data-v=classic]');await tap('#suResume');await pg.waitForTimeout(300);res.resumedK=await pg.evaluate(()=>__bg.G.k);
  await tap('#gMenu');await tap('#mLeave');await tap('#mLeave');await pg.waitForTimeout(200);
  // results and CSV round trip
  await tap('#hStats');await pg.waitForTimeout(200);await shot('results');await pg.screenshot({path:`${OUT}/${tag}-results-full.png`,fullPage:false});
  await pg.$eval('#stats',e=>e.scrollTop=e.scrollHeight);await shot('results-bottom');
  await tap('#tabs button[data-f="ninety"]');await shot('results-90');
  const before=await pg.evaluate(()=>__bg.RES.size);
  await tap('#copyBtn');await pg.waitForTimeout(200);
  const csv=await pg.evaluate(()=>navigator.clipboard.readText()).catch(()=>'');
  res.csvLines=csv.split('\n').length;
  await pg.evaluate(()=>{__bg.RES.clear()});
  await tap('#impBtn');await pg.fill('#impTxt',csv);await tap('#impGo');await pg.waitForTimeout(200);
  res.importRoundTrip=(await pg.evaluate(()=>__bg.RES.size))+'/'+before;
  await tap('#impGo');res.importAgain=await pg.$eval('#impMsg',e=>e.textContent);
  console.log(JSON.stringify(res,null,1));
  console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'no page errors');
  await b.close();
})();

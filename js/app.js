/* Screens: home, setup, the game, menu, rules, style, results. */
const V=BG.V,ORDER=BG.ORDER,GAMES=['daily',...ORDER];
const NAME=v=>v==='daily'?'Daily game':V[v].name;
let view='home',G=null,TS=1;

/* ---------- looks ---------- */
const THEMES={
  parlor:{name:'Parlor',bg:['#8c2340','#4a1024'],acc:'#f2b134',acci:'#3a2400'},
  garden:{name:'Garden',bg:['#3f7d5a','#1b4230'],acc:'#ff9466',acci:'#3a1400'},
  seaside:{name:'Seaside',bg:['#2a6f9e','#123a5c'],acc:'#ffc94d',acci:'#3a2800'},
  lavender:{name:'Lavender',bg:['#7059ab','#33235f'],acc:'#ffa3c8',acci:'#3e0b22'},
  sunset:{name:'Sunset',bg:['#c4573a','#6a1f22'],acc:'#ffe08a',acci:'#3a2a00'},
  midnight:{name:'Midnight',bg:['#2d2d48','#0f0f1e'],acc:'#55d6c9',acci:'#062b28'}
};
const DABS={pink:'#e8436b',purple:'#8b4fd6',blue:'#2f7fe0',teal:'#12a3a3',green:'#2ea05a',orange:'#f0802c',red:'#d8323a'};
const SHAPES={daisy:'dDaisy',heart:'dHeart',star:'dStar',circle:'dCircle'};
const dabSvg=(cls='')=>`<svg class="dab ${cls}"><use href="#${SHAPES[OPT.shape]||'dDaisy'}"/></svg>`;
function applyTheme(){
  const T=THEMES[OPT.theme]||THEMES.parlor,r=document.documentElement.style;
  r.setProperty('--bg1',T.bg[0]);r.setProperty('--bg2',T.bg[1]);r.setProperty('--acc',T.acc);r.setProperty('--acci',T.acci);
  r.setProperty('--dab',DABS[OPT.dab]||DABS.pink);
  // a chosen background (the same set as Solitaire's tables) sits behind every screen
  const edge=BACKDROP.set(OPT.bg,OPT.bgmove,OPT.theme==='midnight'),c=edge||T.bg[0];
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c;BACKDROP.bars(c);
}
const coinSvg='<svg class="coin"><use href="#iCoin"/></svg>';

/* ---------- coins (play money) ---------- */
function setCoins(n){BANK.coins=Math.max(0,Math.round(n));saveBANK();$('hCoinsN').textContent=num(BANK.coins)}
function addCoins(n){setCoins(BANK.coins+n)}
function toast(txt,ms=2200){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.style.cssText='position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);background:var(--card);color:var(--cink);font-weight:600;padding:10px 18px;border-radius:18px;box-shadow:0 10px 30px -8px rgba(0,0,0,.6);z-index:200;max-width:90%;text-align:center;transition:opacity .3s;pointer-events:none';document.body.appendChild(t)}
  t.innerHTML=txt;t.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.opacity=0,ms)}
function dailyBonus(){if(BANK.bonusDay===today())return;const first=!BANK.bonusDay;BANK.bonusDay=today();addCoins(first?0:100);if(!first)setTimeout(()=>{toast(`${coinSvg.replace('class="coin"','class="coin" style="vertical-align:-6px"')} Daily bonus: 100 coins`);SND.coin()},600)}

/* ---------- home ---------- */
function drawHome(){
  $('hCoinsN').textContent=num(BANK.coins);
  const d=today(),plan=BG.dailyPlan(d),dr=[...RES.values()].filter(r=>r.game==='daily'&&r.day===d);
  const done=dr.length>0,won=dr.find(r=>isWin(r)),st=dailyStreak();
  const card=(v,title,sub,badge,good)=>`<button class="gcard" data-v="${v}"><span class="gicon"><img src="icons/${v}.png" alt=""></span><span><b>${title}</b><span>${sub}</span></span>${badge?`<span class="res${good?' done':''}">${badge}</span>`:'<span></span>'}</button>`;
  const sv=loadSave();
  let h=card('daily','Daily game',`Today: ${V[plan.v].name}${plan.pat&&plan.v!=='jackpot'?' · '+BG.PAT[plan.pat].short:''}${st?` · ${plural(st,'day')} streak`:''}`,sv&&sv.v==='daily'?'Resume':done?(won?'Won':'Played'):'New',done);
  for(const v of ORDER){const extra=v==='jackpot'?` · ${num(BANK.jackpot)} jackpot`:'';h+=card(v,V[v].name,V[v].tag+extra,sv&&sv.v===v?'Resume':'')}
  $('games').innerHTML=h;
  drawGoals();heroArt();
  $('hnote').textContent=RES.size?'Play money only. Coins can\u2019t be bought or cashed out.':'New to bingo? Open any game and tap Learn to play. Play money only.';
}
$('games').addEventListener('click',e=>{const b=e.target.closest('.gcard');if(b)openSetup(b.dataset.v)});
let heroT=null;
function heroArt(){
  const cv=$('hero');if(!cv.offsetWidth)return;const dpr=window.devicePixelRatio||1,W=cv.offsetWidth,H=cv.offsetHeight;
  cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
  const n=Math.max(5,Math.min(9,Math.floor(W/52))),r=Math.min(26,(W/n)*.42),r0=BG.rng('hero'+today()),balls=[];
  const pool=BG.shuffle(r0,BG.range(1,75));
  for(let i=0;i<n;i++){const v=pool[i];balls.push(v)}
  balls.forEach((v,i)=>{
    const cx=(i+.5)*W/n,cy=H/2+(i%2?8:-8);
    const col=BG.ballColor(v,'c75');
    x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=10;x.shadowOffsetY=4;
    x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore();
    const g=x.createRadialGradient(cx,cy,r*.55,cx,cy,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
    x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,r*.66,0,7);x.fill();
    x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(cx-r*.42,cy-r*.48,r*.16,0,7);x.fill();
    x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.font=`700 ${r*.36}px Outfit,system-ui`;x.fillText(BG.letterOf(v),cx,cy-r*.26);
    x.fillStyle='#1d1a1c';x.font=`700 ${r*.5}px Outfit,system-ui`;x.fillText(v,cx,cy+r*.16);
  });
}

/* ---------- daily goals ---------- */
const GOALS={
  play3:{t:'Play 3 games',n:3,c:40,p:L=>L.filter(r=>r.result!=='left').length},
  win1:{t:'Win a game',n:1,c:60,p:L=>L.filter(isWin).length},
  win2:{t:'Win 2 games',n:2,c:100,p:L=>L.filter(isWin).length},
  ninety:{t:'Win a prize in 90-Ball',n:1,c:60,p:L=>L.filter(r=>r.kind==='ninety'&&r.prizes).length},
  speedy:{t:'Play 2 games of Speedy 30',n:2,c:40,p:L=>L.filter(r=>r.kind==='quick'&&r.result!=='left').length},
  cards4:{t:'Play a game with 4 cards or more',n:1,c:40,p:L=>L.filter(r=>r.cards>=4&&r.result!=='left').length},
  fast:{t:'Win a Classic or Party game in 25 balls or fewer',n:1,c:80,p:L=>L.filter(r=>isWin(r)&&(r.kind==='classic'||r.kind==='party')&&r.calls<=25).length},
  dabs:{t:'Dab 80 numbers',n:80,c:40,p:L=>L.reduce((a,r)=>a+r.dabs,0)},
  power:{t:'Use 3 power-ups in Power Party',n:3,c:50,p:L=>L.reduce((a,r)=>a+r.powers,0)},
  daily:{t:'Play today’s Daily game',n:1,c:50,p:L=>L.filter(r=>r.game==='daily').length},
  jackpot:{t:'Play a Blackout Jackpot game',n:1,c:40,p:L=>L.filter(r=>r.kind==='jackpot'&&r.result!=='left').length}
};
function goalsToday(d=today()){const r=BG.rng('goals-'+d),ids=BG.shuffle(r,Object.keys(GOALS));return ids.slice(0,3)}
function goalState(d=today()){
  const L=[...RES.values()].filter(r=>today(new Date(r.at))===d),got=store.get('bg-goals-'+d,{});
  return goalsToday(d).map(id=>{const g=GOALS[id],p=Math.min(g.n,g.p(L));return{id,...g,prog:p,done:p>=g.n,got:!!got[id]}});
}
function drawGoals(){
  const gs=goalState(),all=gs.every(g=>g.got),bonus=store.get('bg-goals-'+today(),{}).bonus;
  $('goals').innerHTML=`<h3>Daily goals <small>${all?(bonus?'All done. New goals tomorrow.':'All done!'):'Finish all three for 100 more coins'}</small></h3>`+gs.map(g=>`<div class="goal"><p>${esc(g.t)}${g.n>1?` <small style="color:var(--cmute)">${g.prog}/${g.n}</small>`:''}</p><span class="bar"><i style="width:${Math.round(g.prog/g.n*100)}%"></i></span>${g.got?`<span class="gb got">Done</span>`:`<button class="gb${g.done?' claim':''}" data-g="${g.id}" ${g.done?'':'disabled style="opacity:1"'}>${coinSvg}${g.c}</button>`}</div>`).join('');
}
$('goals').addEventListener('click',e=>{const b=e.target.closest('button[data-g]');if(!b)return;
  const d=today(),got=store.get('bg-goals-'+d,{}),g=goalState().find(x=>x.id===b.dataset.g);if(!g||!g.done||got[g.id])return;
  got[g.id]=1;addCoins(g.c);SND.coin();
  if(goalState().every(x=>x.id===g.id||x.got)&&!got.bonus){got.bonus=1;addCoins(100);setTimeout(()=>{SND.prize();toast('All three goals done: 100 bonus coins')},400)}
  store.set('bg-goals-'+d,got);drawGoals();
});

/* ---------- setup ---------- */
let su=null;
const HALLS={cozy:{n:3,max:2,name:'Cozy',sub:'3'},busy:{n:6,max:2,name:'Busy',sub:'6'},packed:{n:10,max:3,name:'Packed',sub:'10'}};
function openSetup(v){
  const daily=v==='daily';
  su={v,cards:PLAY.cards[v]||(daily?0:V[v].defCards),pat:PLAY.pat[v]||'mix',hall:PLAY.size[v]||'busy'};
  $('suTitle').textContent=NAME(v);
  const plan=daily?BG.dailyPlan(today()):null;
  $('suSub').textContent=daily?`Today it’s ${V[plan.v].name}${plan.pat?' with the '+BG.PAT[plan.pat].name.toLowerCase()+' pattern':''}. Everyone plays the same game today. Free to play.`:V[v].blurb;
  ['suCardsL','suCards','suHallL','suHall'].forEach(id=>$(id).hidden=daily);
  const pats=!daily&&(v==='classic'||v==='party');$('suPatL').hidden=$('suPat').hidden=!pats;
  const sv=loadSave(),mine=sv&&sv.v===v&&!(v==='daily'&&sv.day!==today());
  $('suResume').hidden=!mine;
  $('suTut').hidden=false;$('suTut').textContent='Learn to play';
  drawSetup();$('setup').hidden=false;$('setup').querySelector('.sheet').scrollTop=0;
}
const cost=()=>su.v==='daily'?0:V[su.v].price*su.cards;
function drawSetup(){
  const v=su.v;
  if(v!=='daily'){
    $('suCards').innerHTML=V[v].cards.map(k=>`<button data-k="${k}" aria-pressed="${su.cards===k}">${k}</button>`).join('');
    $('suHall').innerHTML=Object.entries(HALLS).map(([k,h])=>`<button data-k="${k}" aria-pressed="${su.hall===k}">${h.name}<small>${h.sub}</small></button>`).join('');
    if(v==='classic'||v==='party'){const list=v==='party'?[...new Set(BG.PARTY_MIX)]:BG.PAT_ORDER;
      $('suPat').innerHTML=`<button data-k="mix" aria-pressed="${su.pat==='mix'}">Changes each game</button>`+list.map(p=>`<button data-k="${p}" aria-pressed="${su.pat===p}">${miniPat(p)}${BG.PAT[p].short}</button>`).join('')}
  }
  const c=cost(),short=c>BANK.coins;
  let note='';
  if(v==='daily'){const d=today(),list=[...RES.values()].filter(r=>r.game==='daily'&&r.day===d),st=dailyStreak();
    note=list.length?`You played today’s game${list.some(isWin)?' and won':''}. Playing again doesn’t change your result.`:'Win to collect 150 coins.';if(st)note+=` Daily streak: ${plural(st,'day')}.`}
  else{const bots=HALLS[su.hall].n;note=`${plural(su.cards,'card')} for ${num(c)} coins. You have ${num(BANK.coins)}. Playing against ${bots} others.`;
    if(v==='jackpot')note+=` Jackpot: ${num(BANK.jackpot)} coins for a blackout within ${BANK.jpCalls} balls.`;
    if(short)note=`You need ${num(c)} coins for ${plural(su.cards,'card')} and have ${num(BANK.coins)}.`}
  $('suWn').textContent=note;
  $('suStart').textContent=short?'Get 500 free coins':v==='daily'?'Play today’s game':`Play · ${num(c)} coins`;
}
function miniPat(p,on){const a=BG.PAT[p].alts[0];let h='<span class="mini">';for(let i=0;i<25;i++)h+=`<i class="${a>>i&1?'on':''}"></i>`;return h+'</span>'}
$('suCards').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;su.cards=+b.dataset.k;PLAY.cards[su.v]=su.cards;savePLAY();drawSetup()});
$('suHall').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;su.hall=b.dataset.k;PLAY.size[su.v]=su.hall;savePLAY();drawSetup()});
$('suPat').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;su.pat=b.dataset.k;PLAY.pat[su.v]=su.pat;savePLAY();drawSetup()});
$('suStart').addEventListener('click',()=>{
  if(cost()>BANK.coins){addCoins(500);BANK.topups++;saveBANK();SND.coin();toast('The hall gave you 500 coins');drawSetup();return}
  $('setup').hidden=true;
  const old=loadSave();if(old)leaveSaved(old);
  newGame(su.v,{cards:su.cards,pat:su.pat,hall:su.hall});
});
$('suResume').addEventListener('click',()=>{$('setup').hidden=true;const s=loadSave();if(s)resume(s)});
$('suTut').addEventListener('click',()=>{$('setup').hidden=true;const v=su.v==='daily'?BG.dailyPlan(today()).v:su.v;startLesson(V[v].shape)});
$('suRules').addEventListener('click',()=>openRules(su.v));
$('suCancel').addEventListener('click',()=>{$('setup').hidden=true});

function openRules(v){
  const kind=v==='daily'?BG.dailyPlan(today()).v:v;
  $('hlTitle').textContent=v==='daily'?'Daily game':V[kind].name;
  $('hlBody').innerHTML=(v==='daily'?COACH.RULES.daily:'')+COACH.RULES[kind]+'<div class="lbl">How bingo works</div>'+COACH.RULES.general;
  $('help').hidden=false;$('help').querySelector('.sheet').scrollTop=0;
}
$('hlClose').addEventListener('click',()=>{$('help').hidden=true});

const names2=a=>a.length<=2?a.join(' and '):`${a[0]} and ${a.length-1} others`;

/* ---------- making a game ---------- */
const SPEEDS={relaxed:{name:'Relaxed',s:7},steady:{name:'Steady',s:5},quick:{name:'Quick',s:3.5},speedy:{name:'Speedy',s:2.4}};
const interval=()=>{const s=SPEEDS[PLAY.speed]||SPEEDS.steady;return G&&G.kind==='quick'?Math.max(1.8,s.s*.65):s.s};
function newGame(v,o){
  const daily=v==='daily',day=daily?today():null,plan=daily?BG.dailyPlan(day):null;
  const kind=daily?plan.v:v,sh=V[kind].shape,seed=daily?plan.seed:gid();
  const r=BG.rng(seed);
  const n=daily?plan.cards:o.cards,nb=daily?plan.bots:HALLS[o.hall||'busy'].n;
  let pat=null;
  if(sh==='c75'){pat=kind==='jackpot'?'blackout':daily?plan.pat:(o.pat&&o.pat!=='mix'?o.pat:BG.pick(BG.rng(seed+'p'),kind==='party'?BG.PARTY_MIX:BG.PAT_MIX))}
  const cards=BG.makeCards(sh,n,r),bots=BG.makeBots(nb,sh,r,daily?2:HALLS[o.hall||'busy'].max);
  const order=BG.ballOrder(sh,r);
  const allCards=n+bots.reduce((a,b)=>a+b.cards.length,0);
  const price=daily?0:V[kind].price,spent=price*n;
  const pot=daily?150:price*allCards;
  const g={id:gid(),v,kind,shape:sh,pat,stage:1,seed,day,cards,marks:cards.map(()=>BG.startMask(sh)),wild:cards.map(()=>0),gifts:cards.map(()=>0),
    bots:bots.map(b=>({name:b.name,col:b.col,cards:b.cards,marks:b.cards.map(()=>BG.startMask(sh)),claimAt:null,won:0})),
    order,k:0,status:'play',clock:0,nextAt:1.2,checkUntil:0,claim:null,price,pot,spent,won:0,prizes:0,winK:0,shared:0,dabs:0,powers:0,falseCalls:0,lockUntil:0,
    power:{charge:0,slots:[],peek:0,wild:false},jp:kind==='jackpot'&&!daily?{calls:BANK.jpCalls,amount:BANK.jackpot}:null,botLucky:0,
    paused:false,at:Date.now(),recorded:false,lesson:null,winners:[]};
  if(kind==='party'){const rg=BG.rng(seed+'g');g.gifts=cards.map(()=>{let m=0;const pos=BG.shuffle(rg,BG.range(0,24).filter(i=>i!==12)).slice(0,3);pos.forEach(i=>m|=1<<i);return m})}
  if(spent)addCoins(-spent);
  startGame(g);
}
function startGame(g){
  G=g;G.called=new Uint8Array(BG.SHAPE[G.shape].balls+1);for(let i=0;i<G.k;i++)G.called[G.order[i]]=1;
  show('game');$('endM').hidden=true;$('banner').hidden=true;$('tip').hidden=true;
  $('gTitle').textContent=G.lesson?'Learn to play':G.v==='daily'?'Daily game':V[G.kind].name;
  drawCaller();drawPlayers();drawPower();drawBingo();subLine();buildCards();updateCards(false);
  if(!G.lesson){save();if(G.k===0&&!G.tipShown)firstTips()}
  else lessonStep();
  keepAwake(true);
}
function subLine(){
  let s;
  if(G.lesson)s=G.shape==='c75'?'Classic 75 · any line':G.shape==='t90'?'90-Ball · one line':'Speedy 30';
  else{s=plural(G.cards.length,G.shape==='t90'?'ticket':'card')+' · ';
    if(G.shape==='t90'){const sp=[.2,.3,.5][G.stage-1];s+=`${['One line','Two lines','Full house'][G.stage-1]} prize ${num(Math.round(G.pot*sp))}`}
    else s+=`Prize ${num(G.pot)}`;
    if(G.v==='daily')s='Daily · '+niceDay(G.day)+' · '+s}
  $('gSub').textContent=s;
}
function firstTips(){
  const seen=store.get('bg-tips',{});
  if(G.kind==='party'&&!seen.party){seen.party=1;store.set('bg-tips',seen);tip('Every dab charges the power meter above BINGO. When it fills you get a power-up. <b>Gift squares</b> pay bonus coins.',[['Got it','tipOk',1]])}
  else if(G.kind==='quick'&&!seen.quick&&PLAY.mark!=='auto'){seen.quick=1;store.set('bg-tips',seen);tip('Balls come quickly in Speedy 30. Turn on <b>Auto dab</b> in the menu if dabbing is hard to keep up with.',[['Got it','tipOk',1]])}
}

/* ---------- saving a game in progress ---------- */
const SAVEKEY='bg-save-v1';
function save(){
  if(!G||G.lesson)return;
  if(G.status==='over'){store.del(SAVEKEY);return}
  const{called,...rest}=G;store.set(SAVEKEY,rest);
}
function loadSave(){const s=store.get(SAVEKEY,null);if(!s||!s.cards||!s.order)return null;if(s.v==='daily'&&s.day!==today()){leaveSaved(s);return null}return s}
function resume(s){s.paused=true;if(s.status==='check'){s.status='play';s.claim=null}startGame(s);flash('Paused. Tap play to carry on.',2200)}
function leaveSaved(s){
  if(!s.recorded&&s.k>0){const g=G;G=s;record('left');G=g}
  store.del(SAVEKEY);
}

/* ---------- the screen ---------- */
function show(s){view=s;['home','game','stats'].forEach(x=>$(x).hidden=x!==s)}
function goHome(){if(G){save();if(!G.lesson&&G.status!=='over'){}}VOICE.stop();keepAwake(false);show('home');drawHome()}
$('gHome').addEventListener('click',()=>{if(G&&G.lesson){G=null}goHome()});

function buildCards(){
  const sh=BG.SHAPE[G.shape],el=$('cards');let h='';
  G.cards.forEach((c,ci)=>{
    h+=`<div class="card" data-c="${ci}"><div class="ch"><span>${G.shape==='t90'?'Ticket':'Card'} ${ci+1}</span><span class="nd"></span></div>`;
    if(G.shape==='c75')h+=`<div class="hd" style="grid-template-columns:repeat(5,var(--cs))">${[...'BINGO'].map((L,i)=>`<b style="background:${BG.ballColor(i*15+1,'c75')}">${L}</b>`).join('')}</div>`;
    h+=`<div class="grid" style="grid-template-columns:repeat(${sh.cols},var(--cs))">`;
    c.nums.forEach((n,i)=>{
      if(G.shape==='c75'&&i===12)h+=`<div class="cell free" data-i="${i}"><span class="nm">FREE</span></div>`;
      else if(!n)h+=`<div class="cell blank" data-i="${i}"></div>`;
      else h+=`<button class="cell" data-i="${i}" aria-label="${BG.ballLabel(n,G.shape)}"><span class="nm">${n}</span>${G.gifts[ci]>>i&1?'<svg class="gift"><use href="#iGift"/></svg>':''}</button>`;
    });
    h+='</div></div>';
  });
  el.innerHTML=h;
  G.els=[...el.children].map(card=>({card,nd:card.querySelector('.nd'),cells:[...card.querySelectorAll('.cell')]}));
  G.shown=G.cards.map(()=>0);
  layoutCards();
}
function layoutCards(){
  if(!G)return;
  const el=$('cards'),W=el.clientWidth-2,H=el.clientHeight-10,n=G.cards.length,gap=8;
  const U={c75:[5.48,6.66,64,29],t90:[9.72,3.86,50,30],q30:[3.36,3.86,72,40]}[G.shape];
  const[wu,hu,max,min]=U;let best=0,bc=1;
  for(let cols=1;cols<=n;cols++){const rows=Math.ceil(n/cols);const cs=Math.min((W-gap*(cols-1))/(cols*wu),(H-gap*(rows-1))/(rows*hu),max);if(cs>best+.01){best=cs;bc=cols}}
  if(best<min){ // too small to fit them all: as many across as fit, and scroll down for the rest
    best=0;for(let cols=1;cols<=n;cols++){const cs=Math.min((W-gap*(cols-1))/(cols*wu),max);if(cs>=min||cols===1){best=cs;bc=cols}}
  }
  el.style.setProperty('--cs',Math.floor(best*10)/10+'px');el.style.setProperty('--gap',gap+'px');
  el.style.justifyContent='center';
}
addEventListener('resize',()=>{if(view==='game')layoutCards();else if(view==='home')heroArt()});
/* the space for the cards changes when tips, the power bar or the players strip come and go */
if(window.ResizeObserver){let lastH=0,lastW=0;new ResizeObserver(()=>{const el=$('cards');if(view==='game'&&(Math.abs(el.clientHeight-lastH)>2||Math.abs(el.clientWidth-lastW)>2)){lastH=el.clientHeight;lastW=el.clientWidth;layoutCards()}}).observe($('cards'))}

/* bits that are marked on a card (dabs plus wild dabs) */
const marksOf=ci=>G.marks[ci]|G.wild[ci];
function rule(){return{shape:G.shape,pat:G.pat,stage:G.stage}}
function humanNeed(ci){return BG.need(G.cards[ci],marksOf(ci),rule())}
function calledMask(card){let m=BG.startMask(G.shape);card.nums.forEach((n,i)=>{if(n&&G.called[n])m|=1<<i});return m}
function updateCards(fresh){
  if(!G||!G.els)return;const R=rule(),glow=PLAY.mark==='glow'||G.lesson,showTarget=G.shape==='c75'&&G.pat!=='blackout';
  G.cards.forEach((c,ci)=>{
    const E=G.els[ci],m=marksOf(ci),tg=showTarget?BG.target(c,m,R):0,nd=BG.need(c,m,R),over=G.status==='over';
    E.cells.forEach((cell,i)=>{
      const n=c.nums[i];if(!n&&!(G.shape==='c75'&&i===12))return;
      const on=!!(m>>i&1),had=!!(G.shown[ci]>>i&1);
      if(on&&!had){if(!(G.shape==='c75'&&i===12)||true){if(!cell.querySelector('.dab'))cell.insertAdjacentHTML('beforeend',dabSvg(fresh===false?'':'in'))}}
      if(!on&&had){const d=cell.querySelector('.dab');if(d)d.remove()}
      cell.classList.toggle('wild',!!(G.wild[ci]>>i&1));
      cell.classList.toggle('tg',!!(tg>>i&1)&&!on);
      cell.classList.toggle('glow',glow&&!on&&n>0&&!!G.called[n]&&!over);
      cell.classList.toggle('wildpick',G.power.wild&&!on&&!over);
    });
    G.shown[ci]=m;
    const done=nd===0;
    E.nd.className='nd'+(done?' n0':nd===1?' n1':'');
    E.nd.textContent=done?(G.shape==='t90'?['Line!','2 lines!','House!'][G.stage-1]:'Bingo!'):nd===1?'1 to go!':`needs ${nd}`;
    E.card.classList.toggle('win',done&&(G.winCards||[]).includes(ci));
  });
}
function redrawDabs(){if(!G||!G.els)return;G.els.forEach(E=>E.cells.forEach(c=>{const d=c.querySelector('.dab');if(d)d.outerHTML=dabSvg()}))}

/* the caller */
function ballHtml(n,cls=''){const L=G.shape==='c75'?`<small>${BG.letterOf(n)}</small>`:'';return`<div class="ball ${cls}" style="--bc:${BG.ballColor(n,G.shape)}"><b>${L}${n}</b></div>`}
function drawCaller(anim){
  const cur=$('cur'),n=G.k?G.order[G.k-1]:0;
  if(n){cur.className='ball'+(anim?' in':'');cur.style.setProperty('--bc',BG.ballColor(n,G.shape));cur.innerHTML=`<b>${G.shape==='c75'?`<small>${BG.letterOf(n)}</small>`:''}${n}</b>`;cur.setAttribute('aria-label',BG.ballLabel(n,G.shape))}
  else{cur.className='ball empty';cur.style.removeProperty('--bc');cur.innerHTML='<b>'+(G.lesson?'Ready':'Get set')+'</b>'}
  if(anim){void cur.offsetWidth}
  const last=[];for(let i=G.k-2;i>=0&&last.length<6;i--)last.push(G.order[i]);
  $('last').innerHTML=last.map(x=>ballHtml(x)).join('')||'<span style="font-size:14px;color:var(--mute)">'+(G.lesson?'Balls appear here':'The first ball is coming')+'</span>';
  if(G.power.peek>0){const nx=G.order.slice(G.k,G.k+3);$('last').innerHTML=`<span style="font-size:13px;font-weight:600;color:var(--gold);white-space:nowrap">Next:</span>`+nx.map(x=>ballHtml(x)).join('')}
  const total=BG.SHAPE[G.shape].balls;let h=`<span>Ball <b>${G.k}</b> of ${total}</span>`;
  if(G.shape==='c75')h+=`<span class="patb">${miniPat(G.pat)}<span>${BG.PAT[G.pat].name}</span></span>`;
  else if(G.shape==='t90')h+=`<span class="patb"><span>${['One line','Two lines','Full house'][G.stage-1]}</span></span>`;
  else h+=`<span class="patb"><span>Full card</span></span>`;
  if(G.jp){const left=G.jp.calls-G.k;h+=left>=0?`<span>Jackpot <b>${num(G.jp.amount)}</b> · ${plural(left,'ball')} left</span>`:`<span>Jackpot missed</span>`}
  $('crow').innerHTML=h;
  drawPause();
}
function drawPause(){const p=$('pause'),paused=G&&G.paused;p.classList.toggle('paused',!!paused);p.setAttribute('aria-label',paused?'Carry on':'Pause');
  p.innerHTML=paused?'<svg class="i" viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>':'<svg class="i" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>';
  p.hidden=!!(G&&G.lesson);}
$('pause').addEventListener('click',()=>{if(!G||G.lesson||G.status==='over')return;G.paused=!G.paused;drawPause();if(G.paused){VOICE.stop();flash('Paused')}else flash('Here we go',900)});

function drawPlayers(){
  if(!G.bots.length){$('players').innerHTML='';$('players').hidden=true;return}
  $('players').hidden=false;const R=rule();
  $('players').innerHTML=G.bots.map((b,i)=>{
    const nd=Math.min(...b.cards.map((c,ci)=>BG.need(c,b.marks[ci],R)));
    const won=b.claimed&&G.status!=='play';
    return`<span class="pl ${won?'won':nd===1?'n1':nd===2?'n2':''}"><i style="background:${b.col}">${b.name[0]}</i>${esc(b.name)} <b>${won?'Bingo!':nd===0?'Bingo?':nd+' to go'}</b></span>`}).join('');
}
function drawBingo(){
  const b=$('bingo');if(!G)return;
  const can=G.status==='play'||G.status==='check';
  const ready=can&&(PLAY.mark!=='manual'||G.lesson)&&G.cards.some((c,ci)=>humanNeed(ci)===0)&&!(G.claim&&G.claim.human);
  b.classList.toggle('ready',ready);
  b.classList.toggle('wait',G.clock<G.lockUntil);
  b.innerHTML=G.status==='check'&&G.claim&&!G.claim.human?'BINGO<small>Have it too? Call now</small>':'BINGO';
}
let flashT=null;
function flash(txt,ms=1500){const f=$('flash');f.innerHTML=txt;f.classList.add('on');clearTimeout(flashT);flashT=setTimeout(()=>f.classList.remove('on'),ms)}
function banner(t,s,ms){$('banT').textContent=t;$('banS').textContent=s||'';$('banner').hidden=false;clearTimeout(banner.t);if(ms)banner.t=setTimeout(()=>$('banner').hidden=true,ms)}
const buzz=ms=>{if(!PLAY.vib)return;try{if(window.BingoVoice&&window.BingoVoice.vibrate)window.BingoVoice.vibrate(Array.isArray(ms)?ms[0]+ms[2]:ms);else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}};
let wake=null;
function keepAwake(on){
  try{if(window.BingoVoice&&window.BingoVoice.keepAwake){window.BingoVoice.keepAwake(!!on);return}}catch(e){}
  if(on&&!wake&&navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{wake=w;w.addEventListener('release',()=>{wake=null})}).catch(()=>{});
  if(!on&&wake){wake.release().catch(()=>{});wake=null}
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(G&&view==='game'&&!G.lesson&&G.status==='play'){G.paused=true;drawPause()}save()}
  else if(view==='game'&&G&&G.status!=='over')keepAwake(true);
});

/* ---------- the game clock: balls, other players, checking a bingo ---------- */
let tPrev=performance.now();
const frozen=()=>!G||view!=='game'||G.paused||document.hidden||G.lesson||!$('menu').hidden||!$('help').hidden||!$('boardM').hidden||!$('endM').hidden||!$('style').hidden||!$('tip').hidden&&G.tipHold;
setInterval(()=>{
  const now=performance.now(),dt=Math.min(.5,(now-tPrev)/1000);tPrev=now;
  if(frozen())return;
  G.clock+=dt*(window.__speed||1);
  if(G.status==='play'){
    if(G.clock>=G.nextAt&&(!VOICE.busy||G.clock>=G.nextAt+3.5))callBall();
    if(G.humanAt&&G.clock>=G.humanAt){G.humanAt=0;claimHuman(true)}
    const b=G.bots.find(b=>b.claimAt!=null&&G.clock>=b.claimAt);if(b)botClaim(b);
  }else if(G.status==='check'){
    for(const b of G.bots)if(b.claimAt!=null&&G.clock>=b.claimAt&&!b.claimed)botClaim(b);
    if(G.humanAt&&G.clock>=G.humanAt){G.humanAt=0;claimHuman(true)}
    if(G.clock>=G.checkUntil)resolve();
  }else if(G.status==='between'){
    if(G.clock>=G.resumeAt){G.status='play';G.nextAt=G.clock+.8;$('banner').hidden=true;drawBingo()}
  }
  if(G.clock>=G.lockUntil&&$('bingo').classList.contains('wait'))drawBingo();
},100);

function callBall(){
  if(G.k>=G.order.length){G.nextAt=G.clock+99;return}
  const n=G.order[G.k++];G.called[n]=1;
  if(G.power.peek>0)G.power.peek--;
  // other players dab automatically
  const R=rule();
  for(const b of G.bots){b.cards.forEach((c,ci)=>b.marks[ci]|=BG.markFor(c,n))}
  if(G.kind==='party'&&!G.lesson)botLuck();
  // you
  if(PLAY.mark==='auto'&&!G.lesson)G.cards.forEach((c,ci)=>{const m=BG.markFor(c,n);if(m&&!(G.marks[ci]&m)){G.marks[ci]|=m;G.dabs++;afterDab(ci,c.nums.indexOf(n),true)}});
  for(let i=0;i<G.bots.length;i++){const b=G.bots[i];if(b.claimAt==null&&!b.claimed&&b.cards.some((c,ci)=>BG.need(c,b.marks[ci],R)===0))b.claimAt=G.clock+BG.reactTime(BG.rng(G.seed+'|'+i+'|'+G.k+'|'+G.stage),PLAY.hall,interval())}
  if(PLAY.autoClaim&&!G.lesson&&!G.humanAt&&G.cards.some((c,ci)=>humanNeed(ci)===0))G.humanAt=G.clock+.5;
  G.nextAt=G.clock+interval();
  SND.ball();drawCaller(true);updateCards();drawPlayers();drawBingo();
  VOICE.speak(BG.callText(n,G.shape,SO.fun));
  nearCheck();
  if(G.k%3===0)save();
}
function nearCheck(){
  const best=Math.min(...G.cards.map((c,ci)=>humanNeed(ci)));
  if(best===1&&G.lastNear!==G.stage*100+1){G.lastNear=G.stage*100+1;SND.near();flash('One to go!')}
}
/* Power Party: the other players sometimes get a Lucky Dab */
function botLuck(){
  const r=BG.rng(G.seed+'|luck|'+G.k)();
  if(r>.07)return;const R=rule();
  const bi=Math.floor(BG.rng(G.seed+'|lb|'+G.k)()*G.bots.length),b=G.bots[bi];
  // the square that helps most on the card closest to winning
  let bestC=0,bestN=99;b.cards.forEach((c,ci)=>{const nd=BG.need(c,b.marks[ci],R);if(nd<bestN&&nd>0){bestN=nd;bestC=ci}});
  if(bestN===99||bestN<=1)return; // never hand out the winning square
  const c=b.cards[bestC],t=BG.target(c,b.marks[bestC],R);for(let i=0;i<25;i++)if(t>>i&1&&!(b.marks[bestC]>>i&1)){b.marks[bestC]|=1<<i;break}
  flash(`${esc(b.name)} used a Lucky Dab`,1300);
}

/* tapping a square on your card */
$('cards').addEventListener('click',e=>{
  const cell=e.target.closest('button.cell,.cell.free');if(!cell||!G)return;
  const ci=+cell.closest('.card').dataset.c,i=+cell.dataset.i,c=G.cards[ci],n=c.nums[i],bit=1<<i;
  if(G.status==='over'||G.status==='done')return;
  if(G.power.wild){if(marksOf(ci)&bit)return;G.wild[ci]|=bit;G.power.wild=false;G.powers++;SND.lucky();afterDab(ci,i);updateCards();drawPlayers();drawBingo();drawPower();save();return}
  if(!n)return;
  if(marksOf(ci)&bit){return}
  if(PLAY.mark==='auto'&&!G.lesson){flash('Auto dab is on: your cards dab themselves');return}
  if(!G.called[n]){SND.nope();buzz(30);flash(`${BG.ballLabel(n,G.shape)} hasn’t been called`);return}
  G.marks[ci]|=bit;G.dabs++;afterDab(ci,i);
  updateCards();drawBingo();nearCheck();save();
  if(G.lesson)lessonDab(n);
});
function afterDab(ci,i,auto){
  if(!auto){SND.dab(i%5);buzz(12)}
  if(G.kind==='party'&&!G.lesson){
    if(G.gifts[ci]>>i&1){G.gifts[ci]&=~(1<<i);const k=G.price*2;G.won+=k;addCoins(k);SND.coin();flash(`Gift square: ${k} coins`,1200);const g=G.els[ci].cells[i].querySelector('.gift');if(g)g.remove()}
    if(G.power.slots.length<2){G.power.charge++;SND.charge(G.power.charge);if(G.power.charge>=6){G.power.charge=0;const r=BG.rng(G.seed+'|pw|'+G.k+'|'+G.dabs)(),p=r<.4?'lucky':r<.65?'wild':r<.85?'peek':'coins';G.power.slots.push(p);SND.power();flash(`Power-up: ${COACH.POWERS[p].name}!`,1400)}}
    drawPower();
  }
}
function drawPower(){
  const on=G.kind==='party'&&!G.lesson;$('power').hidden=!on;if(!on)return;
  const full=G.power.slots.length>=2;
  $('meter').firstChild.style.width=(full?100:G.power.charge/6*100)+'%';$('meter').classList.toggle('full',full);
  $('pows').innerHTML=G.power.slots.map((p,i)=>`<button class="pw${G.power.wild&&p==='wild'&&i===G.power.wildSlot?' on':''}" data-p="${i}" aria-label="${COACH.POWERS[p].name}"><svg><use href="#${COACH.POWERS[p].icon}"/></svg>${COACH.POWERS[p].name.split(' ')[0]}</button>`).join('')||'<span style="font-size:13px;color:var(--mute);white-space:nowrap">Dab to charge</span>';
}
$('pows').addEventListener('click',e=>{
  const b=e.target.closest('button[data-p]');if(!b||!G||G.status==='over')return;
  const i=+b.dataset.p,p=G.power.slots[i];if(!p||G.power.wild)return;
  G.power.slots.splice(i,1);
  if(p==='lucky'){G.powers++;const R=rule();let any=false;
    G.cards.forEach((c,ci)=>{const m=marksOf(ci),nd=BG.need(c,m,R);if(!nd)return;const t=BG.target(c,m,R);for(let k=0;k<25;k++)if(t>>k&1&&!(m>>k&1)){G.wild[ci]|=1<<k;any=true;break}});
    SND.lucky();flash(any?'Lucky Dab!':'Nothing left to dab');}
  else if(p==='wild'){G.power.wild=true;flash('Tap any square to dab it',1800);SND.power()}
  else if(p==='peek'){G.powers++;G.power.peek=3;SND.power();drawCaller()}
  else if(p==='coins'){G.powers++;const k=G.price*4;G.won+=k;addCoins(k);SND.coin();flash(`Coin Bag: ${k} coins`)}
  updateCards();drawPower();drawBingo();nearCheck();save();
});

/* ---------- calling BINGO ---------- */
$('bingo').addEventListener('click',()=>{if(!G)return;if(G.lesson){lessonBingo();return}claimHuman(false)});
function claimHuman(auto){
  if(G.status!=='play'&&G.status!=='check')return;
  if(G.claim&&G.claim.human)return;
  if(G.clock<G.lockUntil){flash('Wait a moment before calling again');return}
  const R=rule(),wins=G.cards.map((c,ci)=>ci).filter(ci=>humanNeed(ci)===0);
  if(!wins.length){
    G.falseCalls++;G.lockUntil=G.clock+3;SND.nope();buzz(60);
    const could=G.cards.some(c=>BG.need(c,calledMask(c),R)===0);
    flash(could?'You have it! Dab the numbers first':'Not yet! Check your cards',1800);drawBingo();return;
  }
  G.winCards=wins;
  if(G.status==='play')startCheck(null);
  G.claim.human=true;G.winK=G.k;
  updateCards();drawBingo();
}
function botClaim(b){
  b.claimAt=null;b.claimed=true;
  if(G.status==='play')startCheck(b);
  else{G.claim.bots.push(b);drawPlayers();flash(`${esc(b.name)} called BINGO too`,1200)}
}
function startCheck(b){
  G.status='check';G.claim={human:false,bots:b?[b]:[]};G.checkUntil=G.clock+(b?3:1.6);VOICE.stop();
  const what=G.shape==='t90'?['One line','Two lines','Full house'][G.stage-1]:'Bingo';
  if(b){banner(b.name+' called it!',(G.cards.some((c,ci)=>humanNeed(ci)===0)&&!PLAY.autoClaim)?'Quick, tap BINGO if you have it too!':'Checking the card…');SND.other();VOICE.speak(`${what}! ${b.name} has called.`);
    if(PLAY.autoClaim&&G.cards.some((c,ci)=>humanNeed(ci)===0))G.humanAt=G.clock+.6}
  else{banner(what.toUpperCase()+'!','Checking your card…');SND.bingo();VOICE.speak(what+'!')}
  // anyone else who has it calls within the next moment or two
  const R=rule();
  G.bots.forEach((x,i)=>{if(x!==b&&!x.claimed&&x.claimAt==null&&x.cards.some((c,ci)=>BG.need(c,x.marks[ci],R)===0))x.claimAt=G.clock+BG.reactTime(BG.rng(G.seed+'|c|'+i+'|'+G.k),PLAY.hall,interval())});
  drawPlayers();drawBingo();save();
}
function resolve(){
  const hum=!!G.claim.human,bots=G.claim.bots,n=(hum?1:0)+bots.length;
  const stagePot=G.shape==='t90'?Math.round(G.pot*[.2,.3,.5][G.stage-1]):G.pot;
  let jp=0;if(G.jp&&G.k<=G.jp.calls)jp=G.jp.amount;
  const share=Math.floor((stagePot+jp)/Math.max(1,n));
  const names=bots.map(b=>b.name);
  G.winners.push({stage:G.stage,human:hum,bots:names,k:G.k,share,jp:jp>0});
  if(hum){G.won+=share;addCoins(share);G.prizes|=1<<(G.stage-1);if(n>1)G.shared++;if(jp)G.gotJp=true;buzz([40,60,40])}
  bots.forEach(b=>{b.won|=1<<(G.stage-1)});
  if(G.jp&&jp){BANK.jackpot=5000;BANK.jpCalls=56;saveBANK();G.jpWon=true}
  const who=hum?(n>1?`You and ${names2(names)} share it`:'You win!'):names2(names)+(n>1?' share it':' wins');
  if(G.shape==='t90'&&G.stage<3){
    const what=['One line','Two lines'][G.stage-1];
    banner(what+(hum?': you!':''),`${who} · ${num(share)} coins${n>1?' each':''}`,2900);
    if(hum)SND.prize();
    G.stage++;G.status='between';G.resumeAt=G.clock+3;G.claim=null;G.winCards=[];G.lastNear=0;
    G.bots.forEach(b=>{b.claimAt=null;b.claimed=false});
    subLine();drawCaller();updateCards();drawPlayers();drawBingo();save();return;
  }
  G.status='over';G.claim.done=true;
  finish(hum,n,share,names);
}
function finish(hum,n,share,names){
  VOICE.stop();
  if(G.jp&&!G.jpWon){BANK.jackpot+=Math.max(100,Math.round(G.price*(G.cards.length+G.bots.reduce((a,b)=>a+b.cards.length,0))*.25));BANK.jpCalls=Math.min(64,BANK.jpCalls+1);saveBANK()}
  const result=G.shape==='t90'?(G.prizes?'won':'lost'):hum?(n>1?'shared':'won'):'lost';
  if(!G.winK)G.winK=G.k;
  record(result);store.del(SAVEKEY);keepAwake(false);
  drawCaller();updateCards();drawPlayers();drawBingo();
  const big=hum&&!(G.shape==='t90'&&!(G.prizes&4));
  banner(big?'BINGO!':hum&&G.shape==='t90'?'Full house':names2(names)+' won',big?(n>1?'Shared with '+names2(names):'You win!'):'',1800);
  if(big)VOICE.speak(G.gotJp?'Jackpot! What a win!':'Bingo! Congratulations!');
  setTimeout(()=>{if(G&&G.status==='over'&&view==='game')showEnd(result)},1900);
}
function showEnd(result){
  const won=G.won-G.spent,daily=G.v==='daily';
  let t,s;
  const hw=G.winners.filter(w=>w.human),last=G.winners[G.winners.length-1];
  if(G.shape==='t90'){
    t=G.prizes&4?'Full house!':G.prizes?'You won a prize':'Full house for '+names2(last.bots);
    s=G.winners.map(w=>`${['One line','Two lines','Full house'][w.stage-1]}: ${w.human?(w.bots.length?'you and '+names2(w.bots):'you'):names2(w.bots)}`).join(' · ');
  }else if(result==='won'){t=G.gotJp?'JACKPOT!':'BINGO!';s=`You won in ${G.winK} balls${G.gotJp?' and took the jackpot':''}.`}
  else if(result==='shared'){t='Shared bingo';s=`You and ${names2(last.bots)} called on the same ball.`}
  else{t=names2(last.bots)+' won';s=`${last.bots.length>1?'They':'It'} took ${G.k} balls. `+(missed()?'You had a bingo too and didn’t call it.':'Better luck next game!')}
  $('endT').textContent=t;$('endSub').textContent=s;
  $('endRes').innerHTML=`<div><b class="${won>0?'pos':won<0?'neg':''}">${won>0?'+':''}${num(won)}</b><span>coins</span></div><div><b>${G.winK||G.k}</b><span>balls</span></div><div><b>${num(BANK.coins)}</b><span>you have</span></div>`;
  // the winning card
  const wc=G.winCards&&G.winCards.length&&G.prizes?{card:G.cards[G.winCards[0]],mask:marksOf(G.winCards[0]),who:'Your winning '+(G.shape==='t90'?'ticket':'card')}:winningBotCard();
  $('endCard').innerHTML=wc?`<div style="text-align:center"><div style="font-size:13px;color:var(--cmute);margin-bottom:4px">${esc(wc.who)}</div>${miniCard(wc.card,wc.mask)}</div>`:'';
  let note='';
  if(daily){const st=dailyStreak();note=st?`Daily streak: ${plural(st,'day')}. Come back tomorrow for a new game.`:'Come back tomorrow for a new game.'}
  else if(G.jp&&!G.jpWon)note=`No jackpot this time. Next game it’s ${num(BANK.jackpot)} coins within ${BANK.jpCalls} balls.`;
  else if(G.jpWon&&!G.gotJp)note='The jackpot went to '+names2(last.bots)+'. It starts again at 5,000.';
  const gs=goalState().filter(g=>g.done&&!g.got);if(gs.length)note+=(note?' ':'')+`Daily goal done: collect your coins on the home screen.`;
  $('endNote').textContent=note;
  $('endGo').textContent=daily?'Play '+V[G.kind].name:'Play again';
  $('endM').hidden=false;$('endM').querySelector('.sheet').scrollTop=0;
  if(result==='won'||result==='shared'||G.prizes)SND.win();
}
function missed(){const R=rule();return G.cards.some(c=>BG.need(c,calledMask(c),R)===0)}
function winningBotCard(){
  const R=rule();for(const b of G.bots)if(b.won)for(let ci=0;ci<b.cards.length;ci++)if(BG.need(b.cards[ci],b.marks[ci],R)===0)return{card:b.cards[ci],mask:b.marks[ci],who:b.name+'’s winning '+(G.shape==='t90'?'ticket':'card')};
  return null;
}
function miniCard(c,mask){
  const sh=BG.SHAPE[c.shape],cs=c.shape==='t90'?28:c.shape==='q30'?40:34,R=rule(),tg=c.shape==='c75'&&G.pat!=='blackout'?BG.target(c,mask,R):0;
  let h=`<div class="card" style="--cs:${cs}px;display:inline-block">`;
  if(c.shape==='c75')h+=`<div class="hd" style="grid-template-columns:repeat(5,var(--cs))">${[...'BINGO'].map((L,i)=>`<b style="background:${BG.ballColor(i*15+1,'c75')}">${L}</b>`).join('')}</div>`;
  h+=`<div class="grid" style="grid-template-columns:repeat(${sh.cols},var(--cs))">`;
  c.nums.forEach((n,i)=>{const on=mask>>i&1;
    if(c.shape==='c75'&&i===12)h+=`<div class="cell free"><span class="nm">FREE</span>${dabSvg()}</div>`;
    else if(!n)h+=`<div class="cell blank"></div>`;
    else h+=`<div class="cell${tg>>i&1&&on?' tg':''}"><span class="nm">${n}</span>${on?dabSvg():''}</div>`});
  return h+'</div></div>';
}
$('endGo').addEventListener('click',()=>{$('endM').hidden=true;const v=G.v==='daily'?G.kind:G.v;
  if(G.v!=='daily'){const c=V[v].price*G.cards.length;if(c>BANK.coins){openSetup(v);return}
    newGame(v,{cards:G.cards.length,pat:PLAY.pat[v]||'mix',hall:PLAY.size[v]||'busy'})}
  else openSetup(v)});
$('endSee').addEventListener('click',()=>{$('endM').hidden=true;banner(' ','',1);$('banner').hidden=true});
$('endAlt').addEventListener('click',()=>{$('endM').hidden=true;openStats(G.v==='daily'?'daily':G.kind)});
$('endHome').addEventListener('click',()=>{$('endM').hidden=true;goHome()});

/* the called balls board */
$('boardB').addEventListener('click',()=>{
  if(!G)return;const total=BG.SHAPE[G.shape].balls,last=G.k?G.order[G.k-1]:0;
  $('bdSub').textContent=`${plural(G.k,'ball')} called`;
  const cols=10;let h=`<div class="bgrid" style="grid-template-columns:repeat(${cols},1fr)">`;
  for(let n=1;n<=total;n++)h+=`<i class="${G.called[n]?'on':''}${n===last?' last':''}" style="--bc:${BG.ballColor(n,G.shape)}">${n}</i>`;
  $('bdGrid').outerHTML=h.replace('class="bgrid"','class="bgrid" id="bdGrid"')+'</div>';
  $('boardM').hidden=false;
});
$('bdClose').addEventListener('click',()=>{$('boardM').hidden=true});

/* ---------- tips (used by lessons and first-time hints) ---------- */
function tip(html,btns){
  const t=$('tip');t.innerHTML=html+(btns&&btns.length?'<div class="tb">'+btns.map(([txt,id,pri])=>`<button id="${id}" class="${pri?'pri':''}">${txt}</button>`).join('')+'</div>':'');t.hidden=false;
  G.tipHold=!!(btns&&btns.length);
  const ok=$('tipOk');if(ok)ok.addEventListener('click',()=>{t.hidden=true;G.tipHold=false;layoutCards()});
  layoutCards();
}

/* ---------- Learn to play ---------- */
function startLesson(shape){
  const L=COACH.lessonFor(shape);if(!L)return;
  const r=BG.rng('lesson-'+shape),card={shape,nums:L.card.slice()};
  const bots=BG.makeBots(3,shape,r,1);
  const steps=L.steps,balls=steps.filter(s=>s.ball).map(s=>s.ball);
  const rest=BG.shuffle(r,BG.range(1,BG.SHAPE[shape].balls).filter(n=>!balls.includes(n)));
  const g={id:gid(),v:L.v,kind:L.v,shape,pat:L.pat||null,stage:1,seed:'lesson',cards:[card],marks:[BG.startMask(shape)],wild:[0],gifts:[0],
    bots:bots.map(b=>({name:b.name,col:b.col,cards:b.cards,marks:b.cards.map(()=>BG.startMask(shape)),claimAt:null,won:0})),
    order:[...balls,...rest],k:0,status:'play',clock:0,nextAt:1e9,price:0,pot:0,spent:0,won:0,prizes:0,winK:0,dabs:0,powers:0,falseCalls:0,lockUntil:0,
    power:{charge:0,slots:[],peek:0,wild:false},jp:null,paused:false,at:Date.now(),recorded:true,lesson:{steps,i:0},winners:[]};
  startGame(g);
}
function lessonStep(){
  const L=G.lesson,s=L.steps[L.i];if(!s)return;
  if(s.ball&&G.order[G.k]===s.ball){lessonCall()}
  const btns=s.btn?[[s.btn,'lsNext',1]]:[];
  if(s.end)btns.push(['Play a game','lsPlay',0]);
  tip(s.t,btns);G.tipHold=false;
  const nx=$('lsNext');if(nx)nx.addEventListener('click',()=>{if(s.end){const v=G.kind;G=null;goHome();return}L.i++;lessonStep()});
  const pl=$('lsPlay');if(pl)pl.addEventListener('click',()=>{const v=G.kind;G=null;show('home');drawHome();openSetup(v)});
}
function lessonCall(){
  const n=G.order[G.k++];G.called[n]=1;
  for(const b of G.bots)b.cards.forEach((c,ci)=>b.marks[ci]|=BG.markFor(c,n));
  SND.ball();drawCaller(true);updateCards();drawPlayers();drawBingo();VOICE.speak(BG.callText(n,G.shape,false));
}
function lessonDab(n){const s=G.lesson.steps[G.lesson.i];if(s&&s.wait==='dab'&&s.ball===n){G.lesson.i++;setTimeout(()=>{if(G&&G.lesson)lessonStep()},450)}}
function lessonBingo(){
  const s=G.lesson.steps[G.lesson.i];
  if(!s||s.wait!=='bingo'){SND.nope();flash('Not yet! Finish the line first');return}
  G.winCards=[0];banner(G.shape==='t90'?'ONE LINE!':'BINGO!','',1600);SND.bingo();VOICE.speak('Bingo!');G.status='over';updateCards();drawBingo();
  G.lesson.i++;setTimeout(()=>{if(G&&G.lesson)lessonStep()},900);
  store.set('bg-learned-'+G.shape,1);
}

/* ---------- menu ---------- */
/* a row of choice buttons; after a tap it redraws the sheet it belongs to so the highlight moves */
const chips=(el,list,cur,fn)=>{$(el).innerHTML=list.map(([k,n])=>`<button data-k="${k}" aria-pressed="${String(cur)===String(k)}">${n}</button>`).join('');$(el).onclick=e=>{const b=e.target.closest('button');if(b){fn(b.dataset.k);if($(el).closest('#style'))drawStyle();else drawMenu()}}};
function drawMenu(){
  chips('mMark',[['manual','I dab'],['glow','Glow help'],['auto','Auto dab']],PLAY.mark,k=>{PLAY.mark=k;savePLAY();if(G&&PLAY.mark==='auto'&&!G.lesson&&G.status!=='over'){G.cards.forEach((c,ci)=>{const m=calledMask(c);const add=m&~G.marks[ci];if(add){G.marks[ci]|=add;G.dabs+=BG.pop(add)}})}if(G){updateCards();drawBingo()}});
  chips('mAuto',[[0,'Off'],[1,'On']],PLAY.autoClaim?1:0,k=>{PLAY.autoClaim=k==='1';savePLAY()});
  chips('mSpeed',Object.entries(SPEEDS).map(([k,s])=>[k,s.name]),PLAY.speed,k=>{PLAY.speed=k;savePLAY()});
  chips('mHall',[['easy','Slowly'],['normal','Normally'],['hard','Quickly']],PLAY.hall,k=>{PLAY.hall=k;savePLAY()});
  chips('mVoice',[[1,'On'],[0,'Off']],SO.voice?1:0,k=>{SO.voice=k==='1';saveSO();if(!SO.voice)VOICE.stop()});
  chips('mVib',[[1,'On'],[0,'Off']],PLAY.vib?1:0,k=>{PLAY.vib=k==='1';savePLAY()});
  $('mLeave').hidden=!G||!!G.lesson||G.status==='over';
}
$('gMenu').addEventListener('click',()=>{drawMenu();$('menu').hidden=false;$('menu').querySelector('.sheet').scrollTop=0});
$('mClose').addEventListener('click',()=>{$('menu').hidden=true});
$('mRules').addEventListener('click',()=>{$('menu').hidden=true;openRules(G?G.v:'classic')});
$('mTut').addEventListener('click',()=>{$('menu').hidden=true;if(G&&!G.lesson&&G.status!=='over')save();startLesson(G?G.shape:'c75')});
let leaveArm=null;
$('mLeave').addEventListener('click',()=>{
  const b=$('mLeave');if(!leaveArm){b.textContent='Leave? You lose these cards';leaveArm=setTimeout(()=>{leaveArm=null;b.textContent='Leave this game'},4000);return}
  clearTimeout(leaveArm);leaveArm=null;b.textContent='Leave this game';
  $('menu').hidden=true;if(G&&!G.lesson){record('left');store.del(SAVEKEY);G.status='over'}goHome();
});

/* ---------- style and sound ---------- */
function setSnd(){$('gSnd').innerHTML=SO.mute?'<svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>':'<svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';$('gSnd').setAttribute('aria-label',SO.mute?'Turn sound on':'Mute sound')}
$('gSnd').addEventListener('click',()=>{SO.mute=!SO.mute;saveSO();setSnd();SND.music();if(SO.mute)VOICE.stop()});
function drawStyle(){
  $('themes').innerHTML=Object.entries(THEMES).map(([k,t])=>`<button class="sty" data-t="${k}" aria-pressed="${OPT.theme===k}"><i style="background:radial-gradient(circle at 70% 50%,${t.acc} 0 14%,transparent 15%),linear-gradient(135deg,${t.bg[0]},${t.bg[1]})"></i>${t.name}</button>`).join('');
  BACKDROP.picker($('bgSet'),{value:OPT.bg,move:OPT.bgmove,night:OPT.theme==='midnight',orig:{name:'Original',bg:'radial-gradient(120% 80% at 50% 25%,var(--bg1),var(--bg2))'},accent:'var(--acc)',
    onChange:(v,mv)=>{OPT.bg=v;OPT.bgmove=mv;saveOPT();applyTheme();drawStyle()}});
  $('dabCols').innerHTML=Object.entries(DABS).map(([k,c])=>`<button data-k="${k}" aria-pressed="${OPT.dab===k}" aria-label="${k}" style="color:${c}"><svg><use href="#${SHAPES[OPT.shape]}"/></svg></button>`).join('');
  $('dabShapes').innerHTML=Object.entries(SHAPES).map(([k,s])=>`<button data-k="${k}" aria-pressed="${OPT.shape===k}" aria-label="${k}" style="color:${DABS[OPT.dab]}"><svg><use href="#${s}"/></svg></button>`).join('');
  const can=VOICE.available();
  chips('voiceSet',[[1,'On'],[0,'Off']],SO.voice?1:0,k=>{SO.voice=k==='1';saveSO();if(!SO.voice)VOICE.stop()});
  $('voiceMore').hidden=!SO.voice||!can;
  const vs=VOICE.voices();$('voiceSel').hidden=VOICE.isApp||vs.length<2;
  if(vs.length>1){const cur=(VOICE.pickVoice()||{}).name;$('voiceSel').innerHTML=vs.map(v=>`<option value="${esc(v.name)}"${v.name===cur?' selected':''}>${esc(v.name.replace(/^(Microsoft|Google)\s+/,''))} (${esc(v.lang)})</option>`).join('')}
  chips('rateSet',[[.85,'Slow'],[1,'Normal'],[1.2,'Fast']],SO.rate,k=>{SO.rate=+k;saveSO()});
  chips('funSet',[[0,'Just numbers'],[1,'Fun calls']],SO.fun?1:0,k=>{SO.fun=k==='1';saveSO()});
  $('voiceNote').textContent=can?'':'This browser has no voice for the caller. Balls still show on screen with a sound.';
  chips('sfxSet',[[1,'On'],[0,'Off']],SO.sfx!==false?1:0,k=>{SO.sfx=k==='1';saveSO()});
  chips('musSet',[[1,'On'],[0,'Off']],SO.music?1:0,k=>{SO.music=k==='1';saveSO();SND.music()});
  $('musVol').value=SO.vol;
}
$('themes').addEventListener('click',e=>{const b=e.target.closest('.sty');if(!b)return;OPT.theme=b.dataset.t;saveOPT();applyTheme();drawStyle();heroArt()});
$('dabCols').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;OPT.dab=b.dataset.k;saveOPT();applyTheme();drawStyle();SND.dab(2)});
$('dabShapes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;OPT.shape=b.dataset.k;saveOPT();drawStyle();redrawDabs();SND.dab(3)});
$('voiceSel').addEventListener('change',()=>{SO.voiceName=$('voiceSel').value;saveSO();VOICE.speak('B, seven.')});
$('voiceTest').addEventListener('click',()=>{const r=BG.rng(Date.now()),n=1+Math.floor(r()*75);VOICE.speak(BG.callText(n,'c75',SO.fun))});
$('musVol').addEventListener('input',()=>{SO.vol=+$('musVol').value;saveSO();SND.music()});
$('hStyle').addEventListener('click',()=>{$('style').hidden=false;drawStyle();$('style').querySelector('.sheet').scrollTop=0});
$('styDone').addEventListener('click',()=>{$('style').hidden=true;VOICE.stop()});

/* ---------- results ---------- */
const RKEY='bg-results-v1',RES=new Map(),deleting=new Set();
const nz=x=>Math.max(0,Math.round(Number(x)||0));
const RESULTS=['won','shared','lost','left'];
const isWin=r=>r.result==='won'||r.result==='shared';
function clean(r){
  if(!r||typeof r!=='object')return null;const id=String(r.id||'');
  if(!/^[\w.-]{4,60}$/.test(id)||!GAMES.includes(r.game)||!ORDER.includes(r.kind)||!RESULTS.includes(r.result))return null;
  const pat=BG.PAT[r.pat]?r.pat:'';
  return{id,game:r.game,kind:r.kind,pat,cards:Math.min(6,nz(r.cards)),bots:Math.min(12,nz(r.bots)),result:r.result,prizes:nz(r.prizes)&7,calls:Math.min(90,nz(r.calls)),
    coins:Math.round(Number(r.coins)||0),jp:r.jp?1:0,powers:nz(r.powers),dabs:nz(r.dabs),at:nz(r.at),day:/^\d{4}-\d\d-\d\d$/.test(r.day||'')?r.day:'',synced:!!r.synced};
}
(store.get(RKEY,[])||[]).forEach(r=>{const c=clean(r);if(c)RES.set(c.id,c)});
function saveRes(){store.set(RKEY,[...RES.values()])}
function record(result){
  if(!G||G.lesson||G.recorded)return;
  if(result==='left'&&!G.k)return;
  G.recorded=true;
  const r=clean({id:G.id,game:G.v,kind:G.kind,pat:G.pat||'',cards:G.cards.length,bots:G.bots.length,result,prizes:G.prizes,calls:G.winK||G.k,coins:G.won-G.spent,jp:G.gotJp?1:0,powers:G.powers,dabs:G.dabs,at:Date.now(),day:G.day||''});
  if(!r)return;
  // only the first Daily game of a day counts as the day's result
  if(r.game==='daily'&&[...RES.values()].some(x=>x.game==='daily'&&x.day===r.day)){r.game=r.kind;r.day=''}
  RES.set(r.id,r);saveRes();queueUp(r);
}
const sorted=f=>[...RES.values()].filter(r=>f==='all'||(f==='daily'?r.game==='daily':r.kind===f)).sort((a,b)=>a.at-b.at);
function dailyDays(){return new Set(sorted('daily').filter(r=>r.result!=='left').map(r=>r.day))}
function dailyStreak(best){
  const days=[...dailyDays()].sort();if(best){let top=0,cur=0,prev=null;for(const d of days){cur=prev&&dayDiff(prev,d)===1?cur+1:1;top=Math.max(top,cur);prev=d}return top}
  const set=new Set(days);let d=today(),n=0;if(!set.has(d))d=shiftDay(d,-1);while(set.has(d)){n++;d=shiftDay(d,-1)}return n;
}
function streakOf(f,best){let cur=0,top=0;for(const r of sorted(f)){if(isWin(r)){cur++;top=Math.max(top,cur)}else if(r.result!=='left')cur=0}return best?top:cur}
const when=ms=>new Date(ms).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const tile=(v,l,s='')=>`<div class="tile"><b>${v}</b><span>${l}</span>${s?`<small>${s}</small>`:''}</div>`;
function calc(list){const played=list.filter(r=>r.result!=='left'),won=list.filter(isWin);
  return{n:list.length,played:played.length,won:won.length,pct:list.length?Math.round(won.length/list.length*100):null,coins:list.reduce((a,r)=>a+r.coins,0),fast:won.length?Math.min(...won.map(r=>r.calls)):null}}
const TROPHIES=[
  ['first','First bingo','Win a game',L=>L.some(isWin)],
  ['ten','Regular winner','Win 10 games',L=>L.filter(isWin).length>=10],
  ['fifty','Hall of fame','Win 50 games',L=>L.filter(isWin).length>=50],
  ['house','Full house','Win a 90-Ball full house',L=>L.some(r=>r.kind==='ninety'&&r.prizes&4)],
  ['clean','Clean sweep','Win all 3 prizes in one 90-Ball game',L=>L.some(r=>r.kind==='ninety'&&r.prizes===7)],
  ['black','Blackout','Win a blackout',L=>L.some(r=>isWin(r)&&(r.kind==='jackpot'||r.pat==='blackout'))],
  ['jack','Jackpot!','Win the jackpot',L=>L.some(r=>r.jp)],
  ['speedy','Speed demon','Win a Speedy 30 game',L=>L.some(r=>r.kind==='quick'&&isWin(r))],
  ['party','Life of the party','Win a Power Party game',L=>L.some(r=>r.kind==='party'&&isWin(r))],
  ['heart','Sweetheart','Win a Heart pattern',L=>L.some(r=>isWin(r)&&r.pat==='heart')],
  ['quick','Quick draw','Win in 15 balls or fewer',L=>L.some(r=>isWin(r)&&r.calls<=15&&r.kind!=='quick')],
  ['week','Week of bingo','Play the Daily game 7 days running',()=>dailyStreak(true)>=7],
  ['hundred','Bingo night regular','Play 100 games',L=>L.filter(r=>r.result!=='left').length>=100]
];
let filt='all',showN=25;
$('tabs').innerHTML=[['all','All'],['daily','Daily'],...ORDER.map(k=>[k,V[k].short])].map(([k,n])=>`<button data-f="${k}">${n}</button>`).join('');
const label=r=>(r.game==='daily'?'Daily · ':'')+V[r.kind].name+(r.pat&&r.kind!=='jackpot'?' · '+BG.PAT[r.pat].short:'');
const RTXT={won:'Won',shared:'Shared',lost:'Lost',left:'Left'};
function renderStats(){
  if(view!=='stats')return;
  [...$('tabs').children].forEach(b=>b.classList.toggle('on',b.dataset.f===filt));
  const list=sorted(filt),st=calc(list);let h='';
  if(!list.length&&filt!=='all'){$('statsBody').innerHTML=`<div class="ccard"><p class="emptyc">No ${filt==='daily'?'Daily':V[filt].name} games yet. Finish a game and your results show up here.</p></div>`;return}
  if(filt==='daily'){h+=`<div class="tiles">${tile(dailyDays().size,'Days played')}${tile(dailyStreak(),'Streak','best '+dailyStreak(true))}${tile(st.won,'Won',`of ${st.n}`)}</div>`}
  else h+=`<div class="tiles">${tile(st.won,'Won',`of ${st.n}`)}${tile(st.pct==null?'–':st.pct+'%','Win rate')}${tile((st.coins>0?'+':'')+num(st.coins),'Coins')}</div>`;
  if(filt==='all'){
    const all=sorted('all'),got=TROPHIES.filter(t=>t[3](all)).length;
    h+=`<div class="ccard"><h3>Trophies · ${got} of ${TROPHIES.length}</h3><div class="troph">`+TROPHIES.map(([k,n,d,f])=>`<div class="tro${f(all)?'':' off'}"><svg style="color:${f(all)?'#e8a21c':'#999'}"><use href="#iTrophy"/></svg><b>${n}</b><span>${d}</span></div>`).join('')+`</div></div>`;
    if(list.length)h+=`<div class="ccard"><h3>By game</h3><table class="btab"><thead><tr><th>Game</th><th>Played</th><th>Won</th><th>Win %</th></tr></thead><tbody>`+['daily',...ORDER].map(k=>{const s=calc(sorted(k));return`<tr><td>${k==='daily'?'Daily':V[k].short}</td><td>${s.n}</td><td>${s.won}</td><td>${s.pct==null?'–':s.pct+'%'}</td></tr>`}).join('')+`</tbody></table></div>`;
  }else if(filt!=='daily'){
    h+=`<div class="tiles">${tile(st.fast==null?'–':st.fast,'Fewest balls','to a win')}${tile(streakOf(filt),'Win streak','best '+streakOf(filt,true))}${tile(st.played,'Played')}</div>`;
    if(filt==='classic'||filt==='party'){const pats=[...new Set(list.map(r=>r.pat).filter(Boolean))];if(pats.length)h+=`<div class="ccard"><h3>By pattern</h3><table class="btab"><thead><tr><th>Pattern</th><th>Played</th><th>Won</th><th>Fewest</th></tr></thead><tbody>`+BG.PAT_ORDER.filter(p=>pats.includes(p)).map(p=>{const s=calc(list.filter(r=>r.pat===p));return`<tr><td>${BG.PAT[p].name}</td><td>${s.n}</td><td>${s.won}</td><td>${s.fast==null?'–':s.fast}</td></tr>`}).join('')+`</tbody></table><p class="wn">Fewest is the fewest balls you needed for a win.</p></div>`}
  }
  if(!list.length){h+=`<div class="ccard"><p class="emptyc">No games yet. Finish a game and your results show up here.</p></div>`;$('statsBody').innerHTML=h;return}
  const rows=list.slice().reverse();
  h+=`<div class="ccard"><h3>Recent games</h3><ul class="hist">`+rows.slice(0,showN).map(r=>{
    const pz=r.kind==='ninety'&&r.prizes?['One line','Two lines','Full house'].filter((_,i)=>r.prizes>>i&1).join(', '):'';
    const extra=[plural(r.cards,r.kind==='ninety'?'ticket':'card'),plural(r.bots,'other')];if(pz)extra.push(pz);if(r.jp)extra.push('jackpot');
    return`<li class="${r.result==='left'?'q':''}"><div><b>${esc(label(r))}${isWin(r)?`<span class="tag">${RTXT[r.result]}</span>`:''}</b><span>${when(r.at)} · ${extra.join(', ')}</span></div><div class="rt"><b class="${r.coins>0?'pos':r.coins<0?'neg':''}">${r.coins>0?'+':''}${num(r.coins)}</b><span>${r.result==='left'?'Left':isWin(r)?r.calls+' balls':RTXT[r.result]}</span></div></li>`}).join('')+`</ul>${rows.length>showN?`<button class="more" id="moreBtn">Show more (${rows.length-showN} left)</button>`:''}</div>`;
  $('statsBody').innerHTML=h;
}
$('statsBody').addEventListener('click',e=>{if(e.target.closest('#moreBtn')){showN+=25;renderStats()}});
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){filt=b.dataset.f;showN=25;renderStats();b.scrollIntoView({inline:'nearest',block:'nearest'})}});
function openStats(f){if(G&&view==='game')save();if(f)filt=f;show('stats');$('stats').scrollTop=0;renderStats()}
$('hStats').addEventListener('click',()=>openStats());
$('closeStats').addEventListener('click',()=>{$('csvBox').innerHTML='';goHome()});
const CSVH='date,game,variety,pattern,cards,opponents,result,prizes,balls,coins,jackpot,power-ups,dabs,day';
const GNAME={daily:'Daily',classic:'Classic 75',ninety:'90-Ball',quick:'Speedy 30',party:'Power Party',jackpot:'Blackout Jackpot'};
const PZ=['One line','Two lines','Full house'];
$('copyBtn').addEventListener('click',()=>{
  const csv=CSVH+'\n'+sorted('all').map(r=>{const d=new Date(r.at),p=x=>String(x).padStart(2,'0');
    return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())},${GNAME[r.game]},${GNAME[r.kind]},${r.pat?BG.PAT[r.pat].name:''},${r.cards},${r.bots},${RTXT[r.result]},${PZ.filter((_,i)=>r.prizes>>i&1).join(' + ')},${r.calls},${r.coins},${r.jp?'yes':'no'},${r.powers},${r.dabs},${r.day}`}).join('\n');
  const b=$('copyBtn'),fallback=()=>{$('csvBox').innerHTML='<textarea class="csv" readonly></textarea>';const t=$('csvBox').firstChild;t.value=csv;t.focus();t.select();b.textContent='Select all and copy'};
  try{navigator.clipboard.writeText(csv).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy CSV',2000)},fallback)}catch(e){fallback()}
});
$('impBtn').addEventListener('click',()=>{
  $('csvBox').innerHTML='<div class="imp"><p>Paste results copied with Copy CSV from another copy of this app. Games already here are skipped.</p><textarea class="csv" id="impTxt" placeholder="'+CSVH+'"></textarea><button class="lnk" id="impGo">Import these results</button><p id="impMsg"></p></div>';
  $('impGo').addEventListener('click',()=>{const n=importCsv($('impTxt').value);$('impMsg').textContent=n?`Imported ${plural(n,'game')}.`:'Nothing new to import. Check that you pasted the copied results.'});
});
function importCsv(txt){
  const key=r=>Math.floor(r.at/60000)+'|'+r.game+'|'+r.kind+'|'+r.result+'|'+r.calls+'|'+r.coins,have=new Set([...RES.values()].map(key));let n=0;
  const rev=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[v,k]));const G2=rev(GNAME),R2=rev(RTXT),P2=Object.fromEntries(Object.entries(BG.PAT).map(([k,p])=>[p.name,k]));
  for(const line of String(txt).split(/\r?\n/)){
    const f=line.split(',').map(x=>x.trim());if(f.length<13)continue;
    const m=f[0].match(/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)$/);if(!m)continue;
    const at=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime();
    const prizes=PZ.reduce((a,p,i)=>a|(f[7].includes(p)?1<<i:0),0);
    const r=clean({id:'imp-'+at.toString(36)+'-'+(G2[f[2]]||'x')+'-'+nz(f[8])+'-'+String(f[9]).replace(/[^\d]/g,''),game:G2[f[1]],kind:G2[f[2]],pat:P2[f[3]]||'',cards:f[4],bots:f[5],result:R2[f[6]],prizes,calls:f[8],coins:f[9],jp:f[10]==='yes',powers:f[11],dabs:f[12],at,day:f[13]||''});
    if(!r||have.has(key(r))||RES.has(r.id))continue;have.add(key(r));RES.set(r.id,r);queueUp(r);n++;
  }
  saveRes();renderStats();return n;
}
let resetArm=null;
$('resetBtn').addEventListener('click',async()=>{
  const b=$('resetBtn');if(!RES.size)return;
  if(!resetArm){b.textContent='Clear all?';resetArm=setTimeout(()=>{resetArm=null;b.textContent='Clear'},4000);return}
  clearTimeout(resetArm);resetArm=null;b.textContent='Clear';
  const ids=[...RES.keys()];ids.forEach(id=>deleting.add(id));RES.clear();up.length=0;saveRes();renderStats();
  if(col)for(const id of ids){try{await col.doc(id).delete()}catch(e){}}
});
/* sync to the Claude account when this runs as a Claude artifact */
let col=null,upBusy=false;const up=[];
const SYNC={local:'Results are saved on this device.',loading:'Loading your saved results…',slow:"Can't reach your saved results yet. Showing this device's copy.",synced:'Results sync to your Claude account, so they follow you across devices.',error:'Syncing stopped. Results are still saved on this device.',full:'Your results storage is full. New results are saved on this device only.'};
const setSync=k=>{$('sync').textContent=SYNC[k]};
function queueUp(r){if(col&&!up.includes(r)){up.push(r);pump()}}
async function pump(){if(upBusy)return;upBusy=true;while(up.length){const r=up.shift();if(!RES.has(r.id))continue;const{synced,...body}=r;for(let k=0;k<2;k++){try{await col.doc(r.id).set(body);const c=RES.get(r.id);if(c){c.synced=true;saveRes()}break}catch(e){if(e&&e.code==='unavailable'&&!k){await new Promise(z=>setTimeout(z,800+Math.random()*1200));continue}setSync(e&&e.code==='quota_exceeded'?'full':'error');up.length=0;break}}}upBusy=false}
(async()=>{try{
  if(!window.claude||!window.claude.use)return;
  const db=await window.claude.use('db'),user=await window.claude.use('user');if(!db||!user)return;
  const uid=await user.id();if(!uid)return;col=db.collection('data/users/'+uid);/* private to each player */setSync('loading');
  const tm2=setTimeout(()=>setSync('slow'),10000);
  col.onSnapshot(snap=>{const ids=new Set();for(const d of snap.docs){if(deleting.has(d.id))continue;const c=clean({...d.data(),id:d.id});if(!c)continue;c.synced=true;ids.add(c.id);RES.set(c.id,c)}
    if(!snap.metadata.fromCache){clearTimeout(tm2);setSync('synced');for(const r of [...RES.values()]){if(ids.has(r.id))continue;if(r.synced&&!snap.metadata.hasPendingWrites)RES.delete(r.id);else if(!r.synced)queueUp(r)}}
    saveRes();renderStats();if(view==='home')drawHome()},()=>{clearTimeout(tm2);setSync('error')});
}catch(e){setSync('local')}})();

/* ---------- start ---------- */
TS=textScale();document.documentElement.style.setProperty('--ts',TS);
applyTheme();setSnd();dailyBonus();drawHome();
if(document.fonts&&document.fonts.load)document.fonts.load('700 20px Outfit').then(()=>{heroArt();const t=textScale();if(Math.abs(t-TS)>.02){TS=t;document.documentElement.style.setProperty('--ts',TS)}}).catch(()=>{});
/* open a game straight from a link such as index.html#ninety (the Android app's shortcuts use this) */
{const dl=location.hash.slice(1);if(GAMES.includes(dl))openSetup(dl)}
addEventListener('hashchange',()=>{const dl=location.hash.slice(1);if(GAMES.includes(dl)){if(view!=='home')goHome();openSetup(dl)}});
/* Android back button: close whatever is open, then step back towards the home screen. Returns false at home. */
window.__back=()=>{
  const open=[...document.querySelectorAll('.modal')].filter(m=>!m.hidden);
  if(open.length){open[open.length-1].hidden=true;if(open[open.length-1].id==='style')VOICE.stop();return true}
  if(view!=='home'){if(view==='stats')$('csvBox').innerHTML='';if(G&&G.lesson)G=null;goHome();return true}
  return false;
};
window.__bg={get G(){return G},claimHuman,callBall,record,RES,BANK};

/* Checks cards, tickets, patterns and the daily plan.  node test/bingo.test.js */
const BG=require('../js/bingo.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}};
const r=BG.rng('test');
// 75-ball cards
for(let k=0;k<500;k++){const c=BG.card75(r);
  ok(c.nums[12]===0,'free middle');
  for(let i=0;i<25;i++){if(i===12)continue;const col=i%5,n=c.nums[i];ok(n>=col*15+1&&n<=col*15+15,'column range '+n)}
  ok(new Set(c.nums).size===25,'no repeats');}
// 30-ball cards
for(let k=0;k<500;k++){const c=BG.card30(r);ok(new Set(c.nums).size===9,'q30 repeats');
  for(let i=0;i<9;i++){const col=i%3,n=c.nums[i];ok(n>=col*10+1&&n<=col*10+10,'q30 col');if(i>=3)ok(c.nums[i]>c.nums[i-3],'q30 rising')}}
// 90-ball strips
for(let k=0;k<400;k++){const s=BG.strip90(BG.rng('s'+k));ok(s.length===6,'six tickets');
  const all=[];for(const t of s){let cnt=0;
    for(let row=0;row<3;row++){let rc=0;for(let c=0;c<9;c++)if(t.nums[row*9+c])rc++;ok(rc===5,'row has 5 got '+rc)}
    for(let c=0;c<9;c++){const col=[0,1,2].map(row=>t.nums[row*9+c]).filter(Boolean);ok(col.length>=1&&col.length<=3,'col 1-3');
      for(const n of col){const want=n===90?8:Math.floor(n/10);ok(want===c,'col range '+n+' in '+c)}
      for(let j=1;j<col.length;j++)ok(col[j]>col[j-1],'col rising')}
    t.nums.forEach(n=>{if(n){all.push(n);cnt++}});ok(cnt===15,'15 numbers')}
  ok(all.length===90&&new Set(all).size===90,'strip uses 1-90 once');}
// patterns: each alternative fully marked wins, one short does not
const card=BG.card75(r);
for(const p of BG.PAT_ORDER){const rule={shape:'c75',pat:p};
  for(const a of BG.PAT[p].alts){ok(BG.need(card,a|BG.startMask('c75'),rule)===0,p+' full');
    const bits=[];for(let i=0;i<25;i++)if(a>>i&1&&i!==12)bits.push(i);
    const less=(a|1<<12)&~(1<<bits[0]);ok(BG.need(card,less,rule)===1,p+' one short '+BG.need(card,less,rule))}}
ok(BG.PAT.line.alts.length===12,'12 lines');ok(BG.PAT.two.alts.length===66,'66 line pairs');
ok(BG.need(card,BG.startMask('c75'),{shape:'c75',pat:'line'})===4,'line needs 4 at start');
ok(BG.need(card,BG.startMask('c75'),{shape:'c75',pat:'blackout'})===24,'blackout needs 24');
// 90-ball stages
const t=BG.strip90(r)[0];let mask=0;for(let c=0;c<9;c++)if(t.nums[c])mask|=1<<c;
ok(BG.need(t,mask,{shape:'t90',stage:1})===0,'one line');ok(BG.need(t,mask,{shape:'t90',stage:2})===5,'two lines needs 5');
ok(BG.need(t,mask,{shape:'t90',stage:3})===10,'full house needs 10');
// a simulated game: someone always wins before the balls run out, and the number of calls is sensible
const avg={};
for(const v of BG.ORDER){const V=BG.V[v],sh=V.shape;let tot=0;
  for(let g=0;g<300;g++){const rr=BG.rng(v+g),cards=BG.makeCards(sh,30,rr),order=BG.ballOrder(sh,rr),masks=cards.map(()=>BG.startMask(sh));
    const pat=sh==='c75'?(v==='jackpot'?'blackout':BG.pick(rr,BG.PAT_MIX)):null,rule={shape:sh,pat,stage:3};let k=0,won=false;
    for(;k<order.length&&!won;k++){cards.forEach((c,i)=>masks[i]|=BG.markFor(c,order[k]));won=cards.some((c,i)=>BG.need(c,masks[i],rule)===0)}
    ok(won,'someone wins '+v);tot+=k}
  avg[v]=(tot/300).toFixed(1)}
console.log('average calls to a win with 30 cards in play:',JSON.stringify(avg));
// daily plan is stable and valid
for(let d=1;d<=31;d++){const day='2026-12-'+String(d).padStart(2,'0'),p=BG.dailyPlan(day);ok(BG.V[p.v],'daily variety');ok(JSON.stringify(p)===JSON.stringify(BG.dailyPlan(day)),'daily stable');if(BG.V[p.v].shape==='c75')ok(BG.PAT[p.pat],'daily pattern')}
ok(BG.callText(7,'c75')==='B, seven.','call text '+BG.callText(7,'c75'));
ok(BG.callText(22,'t90',true)==='Two little ducks, twenty-two.','fun call '+BG.callText(22,'t90',true));
console.log(fails?fails+' FAILED':'all bingo tests passed');process.exit(fails?1:0);

/* Bingo rules: cards and tickets, winning patterns, the ball order, and the computer players.
   Works in the browser (global BG) and in node (module.exports) for tests. */
const BG=(()=>{
  /* ---------- random numbers (seeded, so the daily game is the same everywhere) ---------- */
  function rng(seed){
    let h=1779033703^String(seed).length;
    for(const ch of String(seed)){h=Math.imul(h^ch.charCodeAt(0),3432918353);h=h<<13|h>>>19}
    let a=h>>>0;
    return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  }
  const pick=(r,a)=>a[Math.floor(r()*a.length)];
  function shuffle(r,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  const range=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(i);return o};
  const pop=x=>{x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return(((x+(x>>>4))&0x0F0F0F0F)*0x01010101)>>>24};

  /* ---------- card shapes ---------- */
  // c75: 5x5 card, columns B I N G O hold 1-15, 16-30 ... 61-75, free middle square
  // t90: 3x9 ticket, 5 numbers a row, columns 1-9, 10-19 ... 80-90
  // q30: 3x3 card, columns 1-10, 11-20, 21-30
  const SHAPE={
    c75:{cols:5,rows:5,balls:75,free:12},
    t90:{cols:9,rows:3,balls:90,free:-1},
    q30:{cols:3,rows:3,balls:30,free:-1}
  };
  const LETTERS='BINGO';
  const letterOf=n=>LETTERS[Math.min(4,Math.floor((n-1)/15))];
  function ballLabel(n,shape){return shape==='c75'?letterOf(n)+' '+n:String(n)}
  /* ball colours: by column on 75-ball, by tens on 90 and 30 */
  const BALLC=['#2f6fd6','#d8423a','#8a8f98','#2e9b4f','#e8a21c'];
  const TENC=['#d8423a','#e8781c','#e8a21c','#7fae1f','#2e9b4f','#1f9b9b','#2f6fd6','#6b4fd6','#b0429b','#d8426e'];
  function ballColor(n,shape){if(shape==='c75')return BALLC[Math.min(4,Math.floor((n-1)/15))];if(shape==='q30')return BALLC[[0,1,3][Math.min(2,Math.floor((n-1)/10))]];return TENC[Math.min(9,Math.floor(n/10)%10)]}

  function card75(r){
    const nums=new Array(25).fill(0);
    for(let c=0;c<5;c++){const col=shuffle(r,range(c*15+1,c*15+15)).slice(0,5);for(let row=0;row<5;row++)nums[row*5+c]=col[row]}
    nums[12]=0;return{shape:'c75',nums};
  }
  function card30(r){
    const nums=new Array(9).fill(0);
    for(let c=0;c<3;c++){const col=shuffle(r,range(c*10+1,c*10+10)).slice(0,3).sort((a,b)=>a-b);for(let row=0;row<3;row++)nums[row*3+c]=col[row]}
    return{shape:'q30',nums};
  }
  /* 90-ball: a strip of six tickets uses every number once. Each ticket: 15 numbers, 5 per row,
     1 to 3 per column, numbers rising down each column. */
  const COLN=c=>c===0?range(1,9):c===8?range(80,90):range(c*10,c*10+9);
  function strip90(r){
    for(let attempt=0;attempt<200;attempt++){
      // how many numbers each ticket gets in each column
      const cnt=[...Array(6)].map(()=>new Array(9).fill(1));
      const need=[...Array(9)].map((_,c)=>COLN(c).length-6),left=new Array(6).fill(6);
      let ok=true;
      const cols=shuffle(r,range(0,8)).sort((a,b)=>need[b]-need[a]);
      for(const c of cols){
        for(let k=0;k<need[c];k++){
          const opts=range(0,5).filter(t=>left[t]>0&&cnt[t][c]<3);
          if(!opts.length){ok=false;break}
          const mx=Math.max(...opts.map(t=>left[t])),best=opts.filter(t=>left[t]>=mx-1);
          const t=pick(r,best);cnt[t][c]++;left[t]--;
        }
        if(!ok)break;
      }
      if(!ok||left.some(x=>x))continue;
      // place them in rows so every row has 5
      const tickets=[];
      for(let t=0;t<6&&ok;t++){const rows=placeRows(r,cnt[t]);if(!rows){ok=false;break}tickets.push(rows)}
      if(!ok)continue;
      // share out each column's numbers
      const out=tickets.map(()=>new Array(27).fill(0));
      for(let c=0;c<9;c++){
        const pool=shuffle(r,COLN(c));let p=0;
        for(let t=0;t<6;t++){const mine=pool.slice(p,p+cnt[t][c]).sort((a,b)=>a-b);p+=cnt[t][c];const rs=tickets[t][c];rs.forEach((row,i)=>out[t][row*9+c]=mine[i])}
      }
      return out.map(nums=>({shape:'t90',nums}));
    }
    throw new Error('strip90 failed');
  }
  function placeRows(r,cnt){
    // backtracking: choose rows for each column's numbers, rows end with exactly 5 each
    const rowsLeft=[5,5,5],res=new Array(9),order=shuffle(r,range(0,8)).sort((a,b)=>cnt[b]-cnt[a]);
    const choices=k=>k===3?[[0,1,2]]:k===2?[[0,1],[0,2],[1,2]]:[[0],[1],[2]];
    function go(i){
      if(i===9)return rowsLeft.every(x=>x===0);
      const c=order[i],opts=shuffle(r,choices(cnt[c]).slice());
      // remaining capacity check
      let rest=0;for(let j=i+1;j<9;j++)rest+=cnt[order[j]];
      for(const o of opts){
        if(o.some(x=>rowsLeft[x]<=0))continue;
        o.forEach(x=>rowsLeft[x]--);
        const after=rowsLeft.reduce((a,b)=>a+b,0);
        if(after===rest&&rowsLeft.every(x=>x<=9-i-1)){res[c]=o;if(go(i+1))return true}
        o.forEach(x=>rowsLeft[x]++);
      }
      return false;
    }
    return go(0)?res:null;
  }
  function makeCards(shape,n,r){
    if(shape==='t90'){const s=strip90(r);const out=s.slice(0,Math.min(6,n));while(out.length<n)out.push(...strip90(r).slice(0,n-out.length));return out}
    const out=[],seen=new Set();
    while(out.length<n){const c=shape==='c75'?card75(r):card30(r);const k=c.nums.join(',');if(seen.has(k))continue;seen.add(k);out.push(c)}
    return out;
  }
  /* the squares already marked when the game starts (the free middle) */
  const startMask=shape=>shape==='c75'?1<<12:0;

  /* ---------- 75-ball patterns ---------- */
  const M=a=>a.reduce((m,i)=>m|1<<i,0);
  const ROWS=range(0,4).map(r=>M(range(0,4).map(c=>r*5+c)));
  const COLS=range(0,4).map(c=>M(range(0,4).map(r=>r*5+c)));
  const DIAG=[M([0,6,12,18,24]),M([4,8,12,16,20])];
  const LINES=[...ROWS,...COLS,...DIAG];
  const pairs=a=>{const o=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)o.push(a[i]|a[j]);return[...new Set(o)]};
  const PAT={
    line:{name:'Any line',short:'Line',alts:LINES,about:'Any full row, column or corner-to-corner diagonal.'},
    two:{name:'Two lines',short:'Two lines',alts:pairs(LINES),about:'Any two full lines on the same card.'},
    corners:{name:'Four corners',short:'Corners',alts:[M([0,4,20,24])],about:'The four corner squares.'},
    stamp:{name:'Postage stamp',short:'Stamp',alts:[M([0,1,5,6]),M([3,4,8,9]),M([15,16,20,21]),M([18,19,23,24])],about:'A 2×2 block in any corner.'},
    x:{name:'Letter X',short:'X',alts:[DIAG[0]|DIAG[1]],about:'Both diagonals.'},
    plus:{name:'Plus sign',short:'Plus',alts:[ROWS[2]|COLS[2]],about:'The middle row and the middle column.'},
    t:{name:'Letter T',short:'T',alts:[ROWS[0]|COLS[2]],about:'The top row and the middle column.'},
    l:{name:'Letter L',short:'L',alts:[COLS[0]|ROWS[4]],about:'The left column and the bottom row.'},
    diamond:{name:'Diamond',short:'Diamond',alts:[M([2,6,8,10,12,14,16,18,22])],about:'A diamond around the middle.'},
    heart:{name:'Heart',short:'Heart',alts:[M([1,3,5,7,9,10,14,16,18,22])],about:'A heart shape.'},
    square:{name:'Small square',short:'Small square',alts:[M([6,7,8,11,13,16,17,18])],about:'The ring of squares around the middle.'},
    frame:{name:'Picture frame',short:'Frame',alts:[ROWS[0]|ROWS[4]|COLS[0]|COLS[4]],about:'Every square around the edge.'},
    blackout:{name:'Blackout',short:'Blackout',alts:[(1<<25)-1],about:'Every square on the card.'}
  };
  const PAT_ORDER=['line','corners','stamp','x','plus','t','l','diamond','heart','square','two','frame','blackout'];
  // how often each comes up when the pattern changes every game
  const PAT_MIX=['line','line','line','corners','corners','stamp','x','plus','t','l','diamond','heart','heart','square','two','two','frame'];
  const PARTY_MIX=['line','line','corners','stamp','x','plus','heart','diamond','two'];

  /* ---------- how many more squares a card needs ---------- */
  // rule: {shape:'c75',pat} | {shape:'t90',stage:1..3} | {shape:'q30'}
  function need(card,mask,rule){
    if(rule.shape==='c75'){let best=99;for(const a of PAT[rule.pat].alts){const k=pop(a&~mask);if(k<best){best=k;if(!k)break}}return best}
    if(rule.shape==='q30'){let k=0;for(let i=0;i<9;i++)if(!(mask>>i&1))k++;return k}
    // t90: the rows with fewest gaps
    const gaps=[0,1,2].map(r=>{let k=0;for(let c=0;c<9;c++){const i=r*9+c;if(card.nums[i]&&!(mask>>i&1))k++}return k}).sort((a,b)=>a-b);
    return gaps.slice(0,rule.stage).reduce((a,b)=>a+b,0);
  }
  /* the squares to highlight as "the shape you're going for" on a card (the closest alternative) */
  function target(card,mask,rule){
    if(rule.shape==='c75'){let best=null,bk=99;for(const a of PAT[rule.pat].alts){const k=pop(a&~mask);if(k<bk){bk=k;best=a}}return best}
    if(rule.shape==='q30')return(1<<9)-1;
    const rows=[0,1,2].map(r=>{let k=0,m=0;for(let c=0;c<9;c++){const i=r*9+c;if(!card.nums[i])continue;m|=1<<i;if(!(mask>>i&1))k++}return[k,m]}).sort((a,b)=>a[0]-b[0]);
    return rows.slice(0,rule.stage).reduce((a,b)=>a|b[1],0);
  }
  function markFor(card,n){const i=card.nums.indexOf(n);return i<0?0:1<<i}

  /* ---------- varieties ---------- */
  const V={
    classic:{name:'Classic 75',short:'Classic',shape:'c75',tag:'Patterns on a 5×5 card',blurb:'75 balls, five columns B I N G O. Each game has a pattern to make: a line, four corners, a heart and more.',cards:[1,2,3,4],defCards:2,price:10},
    ninety:{name:'90-Ball',short:'90-Ball',shape:'t90',tag:'One line, two lines, full house',blurb:'90 balls and long tickets. Three prizes in every game: one line, two lines, then the full house.',cards:[1,2,3,4,5,6],defCards:3,price:10},
    quick:{name:'Speedy 30',short:'Speedy',shape:'q30',tag:'Small cards, fast calls',blurb:'Only 30 balls and small 3×3 cards. Calls come quick, and the first full card wins.',cards:[1,2,3,4],defCards:3,price:5},
    party:{name:'Power Party',short:'Party',shape:'c75',tag:'Dab to charge power-ups',blurb:'Every dab charges your power meter. Fill it to win power-ups like a Lucky Dab or a peek at the next balls. Gift squares pay coins.',cards:[1,2,3,4],defCards:2,price:10},
    jackpot:{name:'Blackout Jackpot',short:'Jackpot',shape:'c75',tag:'Cover the card for the jackpot',blurb:'Cover every square to win. Do it within the jackpot call count and you also take the growing jackpot.',cards:[1,2,3,4],defCards:3,price:20}
  };
  const ORDER=['classic','ninety','quick','party','jackpot'];

  /* ---------- the daily game: a different variety each day, the same game for everyone ---------- */
  const DAILY_ROT=['classic','ninety','quick','jackpot','classic','ninety','party'];
  function dayNum(day){const[y,m,d]=day.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)}
  function dailyPlan(day){
    const n=dayNum(day),v=DAILY_ROT[((n%7)+7)%7],r=rng('daily-plan-'+day);
    const pat=V[v].shape==='c75'?(v==='jackpot'?'blackout':pick(r,v==='party'?PARTY_MIX:PAT_MIX.filter(p=>p!=='frame'))):null;
    return{v,pat,cards:v==='ninety'?3:v==='quick'?3:v==='jackpot'?3:2,bots:6,seed:'daily-'+day};
  }

  /* ---------- computer players ---------- */
  const BOTS=[
    {name:'Dottie',col:'#d8426e'},{name:'Walt',col:'#2f6fd6'},{name:'Pearl',col:'#8b5fd6'},{name:'Ray',col:'#e8781c'},
    {name:'June',col:'#2e9b4f'},{name:'Mo',col:'#1f9b9b'},{name:'Edna',col:'#b0429b'},{name:'Sal',col:'#a07a1c'},
    {name:'Bea',col:'#d8423a'},{name:'Lou',col:'#4f6fa0'},{name:'Opal',col:'#6b8f2f'},{name:'Gil',col:'#7a5a3c'}
  ];
  // how quickly they shout BINGO, in seconds (Relaxed hall to Sharp hall)
  const REACT={easy:[2.2,5.5,.25],normal:[1.2,3.2,.1],hard:[.5,1.6,0]};
  function makeBots(n,shape,r,maxCards){
    const who=shuffle(r,BOTS.slice()).slice(0,n);
    return who.map(b=>{const k=1+Math.floor(r()*(maxCards||4));return{name:b.name,col:b.col,cards:makeCards(shape,k,r)}});
  }
  function reactTime(r,level,interval){const[a,b,sleepy]=REACT[level]||REACT.normal;let t=a+r()*(b-a);if(r()<sleepy)t+=interval*(.6+r()*.6);return t}

  /* ---------- the order the balls come out ---------- */
  const ballOrder=(shape,r)=>shuffle(r,range(1,SHAPE[shape].balls));

  /* ---------- the caller's nicknames (traditional hall calls; used with "Fun calls" on) ---------- */
  const NICK={1:"Kelly's eye",2:'One little duck',3:'Cup of tea',4:'Knock at the door',5:'Man alive',6:'Half a dozen',7:'Lucky seven',8:'Garden gate',9:"Doctor's orders",
    10:'A big fat hen',11:'Legs eleven',12:'One dozen',13:'Unlucky for some',14:'Valentine’s day',15:'Young and keen',16:'Sweet sixteen',17:'Dancing queen',18:'Coming of age',19:'Goodbye teens',
    20:'One score',21:'Key of the door',22:'Two little ducks',23:'Thee and me',24:'Two dozen',25:'Duck and dive',26:'Pick and mix',27:'Gateway to heaven',28:'Overweight',29:'Rise and shine',
    30:'Flirty thirty',31:'Get up and run',32:'Buckle my shoe',33:'All the threes',34:'Ask for more',35:'Jump and jive',36:'Three dozen',39:'Steps',40:'Life begins',44:'All the fours',
    45:'Halfway there',48:'Four dozen',50:'Half a century',52:'Deck of cards',55:'Snakes alive',59:'Brighton line',60:'Five dozen',62:'Tickety-boo',64:'Red raw',66:'Clickety click',
    67:'Stairway to heaven',69:'Any way up',71:'Bang on the drum',72:'Six dozen',73:'Queen bee',74:'Hit the floor',75:'Strive and strive',76:'Trombones',77:'Two little crutches',78:'Heaven’s gate',
    80:'Gandhi’s breakfast',81:'Stop and run',83:'Time for tea',84:'Seven dozen',85:'Staying alive',86:'Between the sticks',87:'Torquay in Devon',89:'Nearly there',90:'Top of the shop'};
  delete NICK[80];delete NICK[28];
  const WORDS=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const say=n=>n<20?WORDS[n]:TENS[Math.floor(n/10)]+(n%10?'-'+WORDS[n%10]:'');
  function callText(n,shape,fun){
    const num=say(n),nick=fun&&NICK[n]?' '+NICK[n]+'.':'';
    if(shape==='c75')return`${letterOf(n)}, ${num}.`+nick;
    return fun&&NICK[n]?`${NICK[n]}, ${num}.`:`${num}.`;
  }

  return{rng,shuffle,pick,range,pop,SHAPE,LETTERS,letterOf,ballLabel,ballColor,card75,card30,strip90,makeCards,startMask,
    PAT,PAT_ORDER,PAT_MIX,PARTY_MIX,LINES,need,target,markFor,V,ORDER,dailyPlan,dayNum,BOTS,REACT,makeBots,reactTime,ballOrder,NICK,callText,say};
})();
if(typeof module!=='undefined')module.exports=BG;

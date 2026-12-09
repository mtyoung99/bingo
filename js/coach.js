/* Rules text and the step-by-step "Learn to play" games. */
const COACH=(()=>{
  const RULES={
    general:`<ol class="rules">
<li>The caller draws balls one at a time and reads them out. When a called number is on your card, tap it to <b>dab</b> it.</li>
<li>Make the game's shape with your dabs, then tap <b>BINGO</b>. The first to call it wins the prize.</li>
<li>Other players race you. If someone calls first, you get a couple of seconds to call too: everyone who has bingo on the same ball shares the prize.</li>
<li>Calling BINGO without one makes you wait a few seconds before you can call again.</li>
<li>More cards cost more but give you more chances. The prize is all the cards bought, split between the winners.</li>
<li>In the menu: <b>Glow help</b> lights up called numbers you haven't dabbed, and <b>Auto dab</b> dabs for you.</li>
<li>Coins are play money only. If you run low, the hall gives you more for free.</li></ol>`,
    classic:`<ol class="rules"><li>Cards have five columns: <b>B</b> 1 to 15, <b>I</b> 16 to 30, <b>N</b> 31 to 45, <b>G</b> 46 to 60, <b>O</b> 61 to 75. The middle square is free.</li>
<li>Each game has a pattern shown next to the ball count: a line, four corners, the letter X, a heart and more. The shaded squares on your card show the closest way to make it.</li>
<li>Pick a pattern in the setup, or let it change every game.</li></ol>`,
    ninety:`<ol class="rules"><li>Tickets have 3 rows and 9 columns. Each row has 5 numbers; the first column holds 1 to 9, the next 10 to 19, and so on up to 90.</li>
<li>Every game has three prizes, one after the other: <b>One line</b> (any full row), <b>Two lines</b> (two rows on one ticket), then the <b>Full house</b> (all 15 numbers).</li>
<li>The game keeps going after each prize, so you can win more than one. Six tickets use every number from 1 to 90 once, so every ball hits one of them.</li></ol>`,
    quick:`<ol class="rules"><li>Small 3×3 cards with numbers 1 to 30: the left column is 1 to 10, the middle 11 to 20, the right 21 to 30.</li>
<li>Cover all nine numbers to win. Balls come fast, so Auto dab is handy here.</li></ol>`,
    party:`<ol class="rules"><li>Played like Classic 75 with a pattern each game.</li>
<li>Every dab charges your <b>power meter</b>. When it fills you get a power-up (you can hold two):
<br><b>Lucky Dab</b>: dabs the most useful square on each of your cards.
<br><b>Wild Dab</b>: tap any square on a card to dab it, called or not.
<br><b>Peek</b>: shows the next three balls before they're called.
<br><b>Coin Bag</b>: a handful of bonus coins.</li>
<li><b>Gift squares</b> pay bonus coins when you dab them.</li>
<li>The other players get the odd Lucky Dab too, so keep an eye on them.</li></ol>`,
    jackpot:`<ol class="rules"><li>Cover every square on a card (a blackout) to win the game's prize.</li>
<li>If the blackout comes within the <b>jackpot call count</b>, the winner also takes the jackpot.</li>
<li>Each game without a jackpot winner makes the jackpot bigger and gives one more call to win it.</li></ol>`,
    daily:`<ol class="rules"><li>One game a day, the same for everyone: the same cards, other players and balls.</li>
<li>It's free to play and pays a prize if you win. Play it every day to build a streak.</li>
<li>The kind of game changes each day.</li></ol>`
  };

  /* ---------- Learn to play ---------- */
  // 75-ball card, row by row (0 is the free middle)
  const CARD75=[4,22,33,51,66, 12,17,41,55,73, 9,19,0,47,70, 1,28,36,58,62, 14,25,44,49,68];
  const TICKET90=[3,0,25,0,41,0,61,0,80, 0,14,0,33,0,52,68,77,0, 8,19,0,0,45,59,0,0,86];
  const CARD30=[2,14,21, 5,16,27, 9,19,30];
  const LESSON={
    c75:{v:'classic',pat:'line',card:CARD75,steps:[
      {t:'This is your bingo card. Each column has its own numbers: <b>B</b> is 1 to 15, <b>I</b> is 16 to 30, and so on to <b>O</b>, 61 to 75. The middle square is free.',btn:'Next'},
      {t:'Each game has a pattern to make. This one is <b>any line</b>: a full row, column or diagonal. The shaded squares show the closest line.',btn:'Call the first ball'},
      {ball:9,t:'The caller drew <b>B 9</b>. It’s on your card: tap it to dab it.',wait:'dab'},
      {ball:59,t:'<b>G 59</b> isn’t on your card, so there’s nothing to dab.',btn:'Next ball'},
      {ball:19,t:'<b>I 19</b>: find it in the I column and dab it.',wait:'dab'},
      {ball:70,t:'<b>O 70</b> is on your card too. Dab it.',wait:'dab'},
      {t:'Your middle row needs one more. The players along the top race you: a gold name means they need just one more too.',btn:'Next ball'},
      {ball:41,t:'<b>N 41</b> doesn’t finish your line, but dab it anyway. Every dab can help.',wait:'dab'},
      {ball:47,t:'<b>G 47</b>! Dab it to finish the line.',wait:'dab'},
      {t:'That’s a line! Tap <b>BINGO</b> before anyone else does.',wait:'bingo'},
      {t:'Bingo! In a real game the first to call wins the prize, and everyone who calls on the same ball shares it. If dabbing is a bother, the menu has <b>Glow help</b> and <b>Auto dab</b>.',btn:'Done',end:true}]},
    t90:{v:'ninety',card:TICKET90,steps:[
      {t:'This is a 90-ball ticket: 3 rows of 5 numbers. The first column holds 1 to 9, the next 10 to 19, and so on up to 90.',btn:'Next'},
      {t:'There are three prizes: <b>One line</b> (any full row), then <b>Two lines</b>, then the <b>Full house</b>. First up is one line.',btn:'Call the first ball'},
      {ball:61,t:'<b>61</b> is in the sixties column. Tap it to dab it.',wait:'dab'},
      {ball:30,t:'<b>30</b> isn’t on your ticket. Nothing to dab.',btn:'Next ball'},
      {ball:3,t:'<b>3</b>: dab it in the first column.',wait:'dab'},
      {ball:25,t:'<b>25</b>. Dab it.',wait:'dab'},
      {ball:52,t:'<b>52</b> is on the middle row. Dab it too.',wait:'dab'},
      {ball:41,t:'<b>41</b>. Dab it. The top row needs one more now.',wait:'dab'},
      {ball:80,t:'<b>80</b>! Dab it to finish the top row.',wait:'dab'},
      {t:'One full row! Tap <b>BINGO</b> to claim the one line prize.',wait:'bingo'},
      {t:'One line won! In a real game play carries on for two lines and then the full house, so keep dabbing.',btn:'Done',end:true}]},
    q30:{v:'quick',card:CARD30,steps:[
      {t:'Speedy 30 cards are small: 1 to 10 on the left, 11 to 20 in the middle, 21 to 30 on the right. Cover all nine to win.',btn:'Call the first ball'},
      {ball:14,t:'<b>14</b>. Tap it to dab it.',wait:'dab'},
      {ball:5,t:'<b>5</b>. Dab it. Balls come quickly in this game, so Auto dab in the menu helps.',wait:'dab'},
      {t:'Real games run fast and the first full card wins. Have fun!',btn:'Done',end:true}]}
  };
  const lessonFor=shape=>LESSON[shape]||null;

  /* power-ups for Power Party */
  const POWERS={
    lucky:{name:'Lucky Dab',icon:'iLucky',tip:'Dabs the most useful square on each of your cards.'},
    wild:{name:'Wild Dab',icon:'iWild',tip:'Tap any square on a card to dab it.'},
    peek:{name:'Peek',icon:'iPeek',tip:'See the next three balls.'},
    coins:{name:'Coin Bag',icon:'iCoin',tip:'Bonus coins.'}
  };
  return{RULES,LESSON,lessonFor,POWERS};
})();

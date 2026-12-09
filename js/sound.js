/* ---------- sound: synthesized with Web Audio, no files. Needs a global SO = {sfx,music,vol,mute} and saveSO() ---------- */
const SND=((STYLE)=>{
  let ac=null,master,sfx,mus,noiseBuf,timer=null,nextT=0,step=0,walk=4;
  const m2f=m=>440*Math.pow(2,(m-69)/12);
  const fxOn=()=>ac&&!SO.mute&&SO.sfx!==false;
  function init(){
    if(ac){if(ac.state==='suspended'&&!document.hidden)ac.resume().catch(()=>{});return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    try{ac=new AC()}catch(e){return}
    master=ac.createGain();master.gain.value=.9;
    const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.2;
    master.connect(lim);lim.connect(ac.destination);
    sfx=ac.createGain();sfx.gain.value=.8;sfx.connect(master);
    const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3400;lp.connect(master);
    mus=ac.createGain();mus.gain.value=0;mus.connect(lp);
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    music();
  }
  function tone(f,t,dur,type,vol,dest,att=.005,f2){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+Math.min(dur,.08));
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(dest||sfx);o.start(t);o.stop(t+dur+.05);
  }
  function noise(t,dur,f,q,vol,dest,type='bandpass',f2){
    const n=ac.createBufferSource(),bq=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noiseBuf;bq.type=type;bq.frequency.setValueAtTime(f,t);if(f2)bq.frequency.exponentialRampToValueAtTime(f2,t+dur);bq.Q.value=q;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(bq);bq.connect(g);g.connect(dest||sfx);n.start(t,Math.random()*.5);n.stop(t+dur+.02);
  }
  const bell=(f,t,v=.2)=>{tone(f,t,.9,'sine',v,sfx,.004);tone(f*2.01,t,.35,'sine',v*.25,sfx,.004)};
  const piano=(f,t,v,dest,len=2.2)=>{tone(f,t,len,'triangle',v,dest,.006);tone(f*2,t,len*.5,'sine',v*.3,dest,.006);tone(f*3.01,t,len*.25,'sine',v*.08,dest,.006)};
  const pluck=(f,t,v,dest)=>{tone(f*1.012,t,.9,'triangle',v,dest,.003,f);tone(f*2,t,.4,'sine',v*.35,dest,.003);noise(t,.025,f*3,4,v*.5,dest)};
  const PENT=[523.25,587.33,659.25,783.99,880,1046.5,1174.66];
  const now=()=>ac.currentTime;
  const api={
    init,
    tick(){if(!fxOn())return;tone(1250,now(),.05,'sine',.08)},
    /* bingo */
    ball(){if(!fxOn())return;const t=now();noise(t,.05,2400,2,.25,sfx,'bandpass');tone(880,t+.01,.08,'sine',.12,sfx,.002,1320);noise(t+.06,.04,1800,2,.15,sfx,'bandpass');tone(523.25,t+.1,.5,'sine',.1,sfx,.004)},
    dab(k){if(!fxOn())return;const t=now();noise(t,.06,500+(k||0)*40,1,.4,sfx,'lowpass');tone(190+(k||0)*12,t,.1,'sine',.25,sfx,.003,120)},
    nope(){if(!fxOn())return;tone(160,now(),.14,'sine',.2,sfx,.004,110)},
    near(){if(!fxOn())return;const t=now();bell(1318.5,t,.09);bell(1568,t+.09,.07)},
    coin(){if(!fxOn())return;const t=now();bell(1975.5,t,.12);bell(2637,t+.07,.1)},
    charge(k){if(!fxOn())return;tone(600+k*90,now(),.12,'triangle',.08,sfx,.003)},
    power(){if(!fxOn())return;const t=now();for(let i=0;i<6;i++)bell(PENT[i],t+i*.05,.1);noise(t,.4,6000,1,.06,sfx,'highpass')},
    lucky(){if(!fxOn())return;const t=now();[783.99,1046.5,1318.5].forEach((f,i)=>bell(f,t+i*.06,.13))},
    other(){if(!fxOn())return;const t=now();[659.25,587.33,523.25].forEach((f,i)=>tone(f,t+i*.14,.35,'triangle',.11,sfx,.01))},
    prize(){if(!fxOn())return;const t=now();[523.25,659.25,783.99].forEach((f,i)=>bell(f,t+i*.08,.17))},
    bingo(){if(!fxOn())return;const t=now();[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>bell(f,t+i*.09,.2));[523.25,659.25,783.99,1046.5].forEach(f=>tone(f,t+.5,1.6,'triangle',.07,sfx,.05));for(let i=0;i<10;i++)noise(t+.45+i*.07,.05,5000+Math.random()*3000,3,.06,sfx,'bandpass')},
    /* shared */
    good(){if(!fxOn())return;const t=now();[659.25,783.99,1046.5].forEach((f,i)=>bell(f,t+i*.07,.17))},
    win(){if(!fxOn())return;const t=now();[523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(f,t+i*.12,.22));[523.25,659.25,783.99].forEach(f=>tone(f,t+.55,1.4,'triangle',.08,sfx,.05))},
    music,
    duck(on){if(!ac)return;const t=ac.currentTime,want=!SO.mute&&SO.music!==false,vol=.6*(SO.vol==null?.5:SO.vol)*(on?.3:1);mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(mus.gain.value,t);mus.gain.linearRampToValueAtTime(want?vol:0,t+.25)}
  };
  /* music styles */
  const CALM=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],CALMB=[41,40,38,36],CMEL=[72,74,76,79,81,84];
  const PEN=[50,53,55,57,60,62,65,67,69,72,74,77];
  function stepAt(s,t,beat){
    const pos=s%8,bar=Math.floor(s/8)%4;
    if(STYLE==='calm'){
      const ch=CALM[bar];
      if(pos===0)piano(m2f(CALMB[bar]),t,.06,mus,3.5);
      if(pos%2===0)piano(m2f(ch[(pos/2)%4]+12),t,.035,mus,2.4);
      if((pos===3||pos===7)&&Math.random()<.35)piano(m2f(CMEL[(Math.random()*CMEL.length)|0]),t,.03,mus,2.8);
    }else if(STYLE==='cafe'){ /* jazzy piano: Dm7 - G7 - Cmaj7 - A7 */
      const CH=[[62,65,69,72],[59,62,65,69],[60,64,67,71],[61,64,67,70]],BS=[38,43,36,45];
      if(pos===0)piano(m2f(BS[bar]),t,.07,mus,3);
      if(pos===4)piano(m2f(BS[bar]+7),t,.05,mus,2);
      if(pos===2||pos===5){CH[bar].forEach((n,k)=>piano(m2f(n),t+k*.012,.022,mus,1.6))}
      if((pos===3||pos===7)&&Math.random()<.4){const sc=[74,76,77,79,81,84];piano(m2f(sc[(Math.random()*sc.length)|0]),t,.03,mus,2.2)}
    }else{ /* pentatonic plucked strings over a drone */
      if(pos===0&&bar%2===0){tone(m2f(38),t,beat*8.5,'sine',.07,mus,1.2);tone(m2f(45),t,beat*8.5,'sine',.035,mus,1.4)}
      if(Math.random()<(pos%2===0?.75:.35)){walk=Math.max(0,Math.min(PEN.length-1,walk+[-2,-1,-1,1,1,2][(Math.random()*6)|0]));pluck(m2f(PEN[walk]),t,.07,mus);if(Math.random()<.12)pluck(m2f(PEN[Math.min(PEN.length-1,walk+2)]),t+beat*.18,.045,mus)}
      if(pos===6&&Math.random()<.5)noise(t,.05,1300,6,.05,mus);
    }
  }
  function music(){
    if(!ac)return;const want=!SO.mute&&SO.music!==false,t=ac.currentTime,vol=.6*(SO.vol==null?.5:SO.vol);
    mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(mus.gain.value,t);mus.gain.linearRampToValueAtTime(want?vol:0,t+.6);
    if(want&&!timer){const beat=60/(STYLE==='calm'?66:STYLE==='cafe'?76:80);nextT=ac.currentTime+.1;timer=setInterval(()=>{if(!ac)return;while(nextT<ac.currentTime+.35){stepAt(step++,nextT,beat);nextT+=beat/2}},120)}
    if(!want&&timer){clearInterval(timer);timer=null}
  }
  document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else if(!SO.mute)ac.resume().catch(()=>{})});
  document.addEventListener('pointerdown',()=>init(),true);
  return api;
})('cafe');

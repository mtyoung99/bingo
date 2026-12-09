/* The caller's voice. Uses the phone's own text-to-speech:
   - inside the Android app, the app's speech bridge (window.BingoVoice), because Android web views have no speech of their own
   - in a browser, the Web Speech API (speechSynthesis)
   Needs a global SO with {voice:true|false, voiceName, rate} and saveSO(). */
const VOICE=(()=>{
  const bridge=window.BingoVoice||null,ss=window.speechSynthesis||null;
  let busy=false,doneT=null,onDone=null,list=[],primed=false;
  function finish(){busy=false;clearTimeout(doneT);SND.duck&&SND.duck(false);const f=onDone;onDone=null;if(f)f()}
  window.__voiceDone=finish; // the Android app calls this when an utterance ends
  function load(){if(!ss)return;list=ss.getVoices().filter(v=>/^en/i.test(v.lang));}
  if(ss){load();if(ss.addEventListener)ss.addEventListener('voiceschanged',load);else ss.onvoiceschanged=load}
  const available=()=>!!(bridge||ss);
  function pickVoice(){
    if(!list.length)load();
    if(SO.voiceName){const v=list.find(v=>v.name===SO.voiceName);if(v)return v}
    // a natural-sounding English voice if the phone has one
    return list.find(v=>/en[-_]US/i.test(v.lang)&&/natural|neural|premium|enhanced|google/i.test(v.name))||list.find(v=>/en[-_](US|GB)/i.test(v.lang)&&v.localService)||list.find(v=>/en[-_]US/i.test(v.lang))||list[0]||null;
  }
  function speak(text,cb){
    stop();
    if(!SO.voice||SO.mute||!available()){if(cb)cb();return false}
    busy=true;onDone=cb||null;SND.duck&&SND.duck(true);
    // never hold the game up for long if the phone doesn't say when it has finished
    doneT=setTimeout(finish,1200+text.length*85/(SO.rate||1));
    try{
      if(bridge){bridge.speak(text,String(SO.rate||1));return true}
      const u=new SpeechSynthesisUtterance(text),v=pickVoice();
      if(v){u.voice=v;u.lang=v.lang}else u.lang='en-US';
      u.rate=SO.rate||1;u.pitch=1;u.volume=1;
      u.onend=finish;u.onerror=finish;
      ss.speak(u);
    }catch(e){finish();return false}
    return true;
  }
  function stop(){
    clearTimeout(doneT);onDone=null;
    if(busy){busy=false;SND.duck&&SND.duck(false)}
    try{if(bridge)bridge.stop();else if(ss&&(ss.speaking||ss.pending))ss.cancel()}catch(e){}
  }
  /* iPhones only allow speech that starts from a tap: say nothing once on the first tap */
  function prime(){if(primed||!ss||bridge)return;primed=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;ss.speak(u)}catch(e){}}
  document.addEventListener('pointerdown',prime,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return{speak,stop,available,get busy(){return busy},voices:()=>{load();return list},pickVoice,isApp:!!bridge};
})();

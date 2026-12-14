/* Small helpers and saved settings shared by every screen. */
const $=id=>document.getElementById(id);
const fmt=t=>{t=Math.max(0,Math.floor(t));const m=(t/60)|0,s=t%60;return m+':'+String(s).padStart(2,'0')};
const gid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>Number(x).toLocaleString('en-US');
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function shiftDay(d,k){const[y,m,dd]=d.split('-').map(Number);return today(new Date(y,m-1,dd+k))}
function dayDiff(a,b){const p=x=>{const[y,m,d]=x.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((p(b)-p(a))/864e5)}
function niceDay(d){const[y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd).toLocaleDateString([],{month:'short',day:'numeric'})}

/* ---------- options ---------- */
// look
let OPT=Object.assign({theme:'parlor',dab:'pink',shape:'daisy',bg:'',bgmove:true},store.get('bg-style-v1',{}));
// sound and the caller (music starts off so the caller is easy to hear)
let SO=Object.assign({sfx:true,music:false,vol:.35,mute:false,voice:true,voiceName:'',rate:1,fun:false},store.get('bg-sound-v1',{}));
// how you play
let PLAY=Object.assign({mark:'glow',autoClaim:false,speed:'steady',hall:'normal',vib:true,cards:{},pat:{},size:{}},store.get('bg-play-v1',{}));
const saveOPT=()=>store.set('bg-style-v1',OPT),saveSO=()=>store.set('bg-sound-v1',SO),savePLAY=()=>store.set('bg-play-v1',PLAY);

/* coins are play money only: there is nothing to buy. Kept on this device. */
let BANK=Object.assign({coins:1000,bonusDay:'',jackpot:5000,jpCalls:56,topups:0},store.get('bg-bank-v1',{}));
const saveBANK=()=>store.set('bg-bank-v1',BANK);

/* How big the phone's text setting makes text (1 = normal). Card numbers are sized from the card,
   so they divide by this to stay inside their squares; everything else follows the phone's setting. */
function textScale(){
  const s=document.createElement('span');s.textContent='0';s.style.cssText='position:absolute;visibility:hidden;font:100px/1 Outfit,system-ui,sans-serif;white-space:nowrap';
  document.body.appendChild(s);const h=s.getBoundingClientRect().height;s.remove();
  return Math.max(1,Math.min(2.5,h/100||1));
}

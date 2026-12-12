/* AUDIO: sound effects */
let AC=null,MG=null,lastS=0,SFXV=.8;try{const q=localStorage.sfx;if(q!==undefined&&q!==null&&q!=='')SFXV=Math.min(1,Math.max(0,+q))}catch(e){}
function setSfx(v){SFXV=Math.min(1,Math.max(0,v));try{localStorage.sfx=SFXV}catch(e){}if(MG)MG.gain.value=SFXV}

function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=SFXV;MG.connect(AC.destination)}catch(e){}}loadSfx();if(AC&&AC.state==='suspended')AC.resume()}
function vol(x,y){return Math.max(0,1-Math.hypot(x-P.x,y-P.y)/900)}
function tone(f0,f1,d,v,ty){const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=ty||'sine';o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(MG);o.start(n);o.stop(n+d)}
// all the old synthesised sounds are removed; only the custom files below are played
function pop(x,y){const v=vol(x,y)*.7;if(v>.02)play('hit',v)} // hit marker, quieter the further from you
function headshot(){}
const SFXB={};
function popSnd(x,y){const v=vol(x,y)*.55;if(v>.02)play('pop',v)} // bullet / drone / mine / food dies: quieter the further from you
function b64buf(u){const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer}
function loadSfx(){if(!AC)return;for(const k in SFXD)if(!SFXB[k]){SFXB[k]=1;try{const r=AC.decodeAudioData(b64buf(SFXD[k]),b=>{SFXB[k]=b},()=>{delete SFXB[k]});if(r&&r.catch)r.catch(()=>{delete SFXB[k]})}catch(e){delete SFXB[k]}}}
const lastP={};function play(k,v,f){const b=SFXB[k];if(!AC||(!running&&!f)||!b||b===1)return;const n=performance.now();if(n-(lastP[k]||0)<(k==='hit'?50:k==='pop'?35:k==='tier'?2000:60))return;lastP[k]=n;const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=v===undefined?1:v;s.buffer=b;s.connect(g);g.connect(MG);s.start()}

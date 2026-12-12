/* ROUND: 15 minute rounds. When the timer runs out 4 Cleaners (Alpha..Delta) enter from outside the map and hunt everyone; when nobody is left the round restarts. */
const ROUNDLEN=15*60*60,CLEANR=1500; // ROUNDLEN in frames (60/s), CLEANR = how far a Cleaner notices a player
let roundT=ROUNDLEN,cleanup=false;
let cleanPh=0,cleanWait=0;
// Phase 1: 4 Cleaners. Phase 2: 4 Cleaner II (double gun) once those are dead. Phase 3 (and every wave after): 4 Cleaners + 4 Cleaner II at once.
function startCleanup(){cleanup=true;roundT=0;cleanPh=0;cleanWait=0;
 for(const t of tanks)if(t.boss)for(const s of shapes)if(s.own===t){s.own=null;s.pw=0}
 tanks=tanks.filter(t=>!t.boss);nextPhase();updAe()}
function nextPhase(){cleanPh++;cleanWait=0;const N=['Alpha','Bravo','Charlie','Delta'],mk1=cleanPh!==2,mk2=cleanPh>=2;
 const add=(cls,suf,f)=>{const k=CL[cls];for(let i=0;i<4;i++){const q=i===0||i===1?f:1-f,x=[WS*q,WS+k.r*2,WS*(1-q),-k.r*2][i],y=[-k.r*2,WS*q,WS+k.r*2,WS*(1-q)][i],c=mk(true);
  Object.assign(c,{boss:true,cln:cls==='clean'?1:2,cls,nm:N[i]+suf,col:'#ffe600',lvl:300,tot:0,tier:999,sp:0,r:k.r,hp:k.hp,mhp:k.hp,x,y,ent:true,ang:Math.atan2(WS/2-y,WS/2-x),zz:1,at:0,pkt:0,pk:null});tanks.push(c)}};
 if(mk1)add('clean','',mk2?.3:.5);if(mk2)add('clean2',' II',mk1?.7:.5);
 feedL.push({s:cleanPh===1?'TIME IS UP - THE CLEANUP CREW IS COMING':'CLEANUP PHASE '+cleanPh+(cleanPh>=3?' - CLEANER + CLEANER II':' - CLEANER II'),t:performance.now(),k:0})}
function updAe(){const b=$('ae');if(b)b.textContent=cleanup?'Restart round':'End round'}
// Cleaner: walks in from outside the map, then hunts. Players inside CLEANR get shot; if nobody is that close it keeps marching on the nearest player so the round always ends. Safe zones do not protect from it.
function cleanerAI(t,dt){const k=CL[t.cls];
 if(t.ent){t.ang=Math.atan2(WS/2-t.y,WS/2-t.x);move(t,Math.cos(t.ang),Math.sin(t.ang),dt);if(t.x>t.r&&t.x<WS-t.r&&t.y>t.r&&t.y<WS-t.r)t.ent=false;return}
 let tg=null,bd=CLEANR,any=null,ad=1e9;
 for(const o of tanks){if(o.boss||o.dead)continue;const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd){bd=d;tg=o}if(d<ad){ad=d;any=o}}
 const q=tg||any;if(!q){return}
 const d=Math.hypot(q.x-t.x,q.y-t.y)||1,tt=Math.min(40,d/k.bs)*.7;
 t.ang=Math.atan2(q.y+q.vy*VK*tt-t.y,q.x+q.vx*VK*tt-t.x);
 if((t.at-=dt)<=0){t.at=rand(60,140);t.zz=Math.random()<.5?1:-1}
 const dx=(q.x-t.x)/d,dy=(q.y-t.y)/d,keep=240,f=d>keep+40?1:d<keep-60?-.6:.1;
 let mx=dx*f-dy*t.zz*.35,my=dy*f+dx*t.zz*.35;
 const blocked=d<k.rng+400&&losBlocked(t.x,t.y,q.x,q.y,10);
 if(blocked)t.sfT=12;
 if(blocked||t.sfT>0){t.sfT-=dt;const sv=(blocked&&arenaNav(t,q.x,q.y))||strafe(t,q,dt);mx=sv[0];my=sv[1]}else t.sv=null;
 if(tg&&d<k.rng*.95&&!blocked)fire(t,d);
 move(t,mx,my,dt)}
// everyone is dead: start a fresh round (spectators stay spectating, players see the menu again)
function restartRound(){const spec=SPEC;
 if(spec){reset(true);P.dead=true;tanks=tanks.filter(x=>x!==P);specT=tanks[0]}
 else{running=false;reset();showOv(false);endMenu();$('t').textContent='New round';$('s').textContent='The cleanup crew wiped the map. Everyone can join again!'}}
function drawTimer(){if(DUEL)return;const s=Math.max(0,Math.ceil(roundT/60));X.textAlign='center';X.font='700 16px '+HF;
 if(cleanup){X.fillStyle='#e6b800';X.fillText('CLEANUP · '+tanks.filter(t=>!t.boss).length+' left',W/2,22)}
 else{X.fillStyle=s<=60?'#f14e54':C.txt;X.fillText(Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),W/2,22)}
 if(INFM&&!cleanup){const n=tanks.filter(t=>t.cls==='infest').length,m=tanks.filter(t=>t.cls==='infected').length,h=tanks.filter(t=>t.cls==='hive').length;X.font='700 12px '+HF;X.fillStyle='#c25bd0';X.fillText('Infestation x'+n+(h?' \u00b7 hives '+h:'')+(m?' \u00b7 infected '+m:''),W/2,40)}}

/* ENTITIES: create tanks/shapes, damage, XP gain, kill, reset, upgrades */
const MELEE_CLS=new Set(['spin','sharpy','smasher','asmash','plower','razor','shuriken']); // melee tanks keep regenerating even right after a hit (no heal delay)
function hurt(t,d){if(t.sp>0)return;t.hp-=d;t.hit=1;t.hd=t===P&&!MELEE_CLS.has(t.cls)?HEALD*.06:0;if(d>0){pop(t.x,t.y);spark(t.x,t.y,t.col)}}
function mkp(t){if(MZ){const q=mzSpot();t.x=q[0];t.y=q[1]}return t} // on the Maze map tanks start in a hallway, not inside a wall
const homeP=t=>{t.x=t.y=WS/2+(MZ?MZP*1.5:700)},NT=24; // NT = tanks in every mode, player included
function mk(bot){return mkp({bot,x:rand(200,WS-200),y:rand(200,WS-200),vx:0,vy:0,r:22,ang:0,hp:D.hp,mhp:D.hp,xp:0,tot:0,lvl:1,pts:0,st:[0,0,0,0,0,0,0,0],cls:'base',cl:0,tier:0,ask:false,sa:0,gi:0,gr:[],gc:[],hit:0,hd:0,sp:SPAWN*.06,sl:300,fired:0,cd:0,wa:rand(0,TAU),cr:Math.random()<CENTERP,col:bot?'#f14e54':'#00b2e1',nm:bot?rname():'You'})}
/* Respawn rule: everyone who dies comes back with half their total XP, capped at what level 60 needs */
let QUIET=false;const T60=(()=>{let s=0;for(let l=1;l<60;l++)s+=XPB+l*XPL;return s})(),refundXp=tot=>Math.min(Math.floor(tot/2),T60);
function lvlForXp(x){let l=1;while(l<400&&x>=XPB+l*XPL){x-=XPB+l*XPL;l++}return l}
function refund(t,ot){QUIET=true;gain(t,refundXp(ot));QUIET=false}
function respawnP(){const ot=P.tot;P=mk(false);if(TEAMS)tmSet(P,1);else homeP(P);tanks.push(P);refund(P,ot)}
function gain(t,n){if(t.boss)return;t.xp+=n;t.tot+=n;while(t.xp>=need(t)&&t.lvl<400){t.xp-=need(t);t.lvl++;if(t===P&&!QUIET)lvlsnd();t.pts+=ptsFor(t.lvl);
 if(QL.has(t.lvl)){const o=opts(t);if(o.length){if(t.bot){if(!(t.cls==='base'&&t.lvl<20&&Math.random()<.15)){let q=o;while(q.length){t.cls=q[Math.floor(Math.random()*q.length)];t.tier=CL[t.cls].lv;q=opts(t)}}}else t.ask=true}}
 if(t.bot)for(let i=0;i<9&&t.pts>0;i++){const k=Math.floor(Math.random()*8);if(t.st[k]<MAXPT){t.st[k]++;t.pts--}}}}
function spawnShape(ty){const d=SH[ty];let x,y;if(ty>2&&ty<5){const a=rand(0,TAU),q=Math.sqrt(Math.random())*CR*.85;x=WS/2+Math.cos(a)*q;y=WS/2+Math.sin(a)*q}else{for(let i=0;i<12;i++){x=rand(50,WS-50);y=rand(50,WS-50);if(!zoneAt(x,y)&&!inWall(x,y,d.r+8))break}}
 const s={ty,...d,mhp:d.hp,x,y,a:rand(0,TAU),dx:rand(-.25,.25),dy:rand(-.25,.25),da:rand(-.01,.01),fi:120};s.vx=s.dx;s.vy=s.dy;s.va=s.da;shapes.push(s)}
function fillShapes(){if(DUEL)return;const c=[0,0,0,0,0,0];for(const s of shapes)if(!s.own)c[s.ty]++;for(let i=c[0]+c[1]+c[2];i<NCOM;i++){const q=Math.random();spawnShape(q<.6?0:q<.9?1:2)}for(let i=c[3];i<NHEX;i++)spawnShape(3);for(let i=c[4];i<NDIA;i++)spawnShape(4);for(let i=c[5];i<NDRN;i++)spawnShape(5)}
function reset(spec){if(DUEL){if(MAP!==-1){MAP=-1;MZ=null;SZH=1600;WL=duelWalls();indexWalls()}}else if(MAP!==MAPSEL)buildMap(MAPSEL); // 1v1 test mode: just a 1000x1000 room
 const nb=spec?NT:NT-1;infOver=0;roundT=ROUNDLEN;cleanup=false;cleanPh=0;cleanWait=0;updAe();uid=0;sig='';P=mk(false);homeP(P);tanks=[P];shapes=[];bullets=[];if(DUEL){duelInit();return}if(TEAMS){tmSet(P,1);P.sp=0;for(let i=0;i<nb;i++){const b=mk(true);tmSet(b,i%2?1:2);tanks.push(b)}}else for(let i=0;i<nb;i++)tanks.push(mk(true));fillShapes();for(const s of shapes)s.fi=0;bossT=0;
 if(INFM){QUIET=true;for(const t of tanks){gain(t,xpTo(INFLV));t.col=TCOL[1]}QUIET=false;spawnBoss('infest');feedL.push({s:'INFESTATION MODE - DESTROY EVERY PIECE OF THE BOSS BEFORE TIME RUNS OUT',t:performance.now(),k:0})}else spawnBoss()}
const INFLV=19,xpTo=l=>{let s=0;for(let i=1;i<l;i++)s+=XPB+i*XPL;return s}; // Infestation mode: everyone starts at level 45
function upT(t,i){if(t.pts>0&&t.st[i]<MAXPT&&!t.dead){t.st[i]++;t.pts--}}
function pickT(t,c){if(t.dead||!opts(t).includes(c))return;t.cls=c;t.tier=CL[c].lv;t.ask=opts(t).length>0}
function up(i){if(ONLINE)return netSend({t:'up',i});upT(P,i)}
function pickCls(c){if(ONLINE)return netSend({t:'cls',c});pickT(P,c)}
function move(t,mx,my,dt){if(t.boss&&t.cls!=='hive'&&t.cls!=='cloak'&&!t.ent){const u=bossUnstick(t,mx,my,dt);if(u){mx=u[0];my=u[1]}}const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const a=S(t).sp*dt;t.vx+=mx*a;t.vy+=my*a}
function kill(t,by){if(t.dead)return;if(DUEL&&(t===P||t===DU)){play('kill');duelKill(t);return}if(!t.boss||t.cls==='hive')for(const s of shapes)if(s.own===t)s.hp=0; // a tank's drones die with it
 if(by===P||t===P)play('kill');feed(by,t);burst(t.x,t.y,t.col,t.boss?46:18,t.r);if(by===P&&t!==P)chime();if(t===P)thud();if(typeof achKill==='function'){if(by===P&&t!==P)achKill(t);if(t===P)achDie()}if(by)gain(by,Math.floor(t.tot*KILLXP));if(by&&isInf(by)&&!t.boss&&!isInf(t)&&!cleanup){infect(t,by);return}if(t.boss){t.dead=true;tanks=tanks.filter(x=>x!==t);for(const s of shapes)if(s.own===t){s.own=null;s.pw=0}if(t.cls==='infest'){infestSplit(t);spawnHive(t.x,t.y)}if(!tanks.some(x=>x.boss&&x.cls!=='hive')){if(INFM)infEnd(1);else bossT=BOSSRESP}return}if(t===P){P.dead=true;tanks=tanks.filter(x=>x!==P);showOv(true)}else if(t.hum){t.dead=true;tanks=tanks.filter(x=>x!==t)}else if(cleanup){t.dead=true;tanks=tanks.filter(x=>x!==t)}else{const tm=t.tm||t.otm,ot=t.tot;Object.assign(t,mk(true));delete t.otm;t.tm=0;if(tm)tmSet(t,tm);if(INFM)t.col=TCOL[1];refund(t,ot)}}

/* REGEN: every playable tank has two layers. PASSIVE: always on, no cooldown (2 HP/s, melee 5 HP/s).
   ACTIVE: after REGEN_WAIT seconds without taking damage it starts and stacks on top, rising by REGEN_STEP (= the passive amount) every second up to REGEN_CAP HP/s.
   Taking any damage resets the active part. Max Regen upgrades scale the passive to 200%, the active rise to 300% and the cap by +50%. Bosses keep their own flat regen. */
const REGEN_WAIT=5,REGEN_CAP=100;
function regen(t,s,dt){
 const zm=TEAMS&&t.tm&&zoneAt(t.x,t.y)===t.tm?ZREG:1;
 if(t.boss){t.hp=Math.min(t.mhp,t.hp+s.rg*dt*zm);return}
 const base=MELEE_CLS.has(t.cls)?5:2,f=Math.min(1,(t.st[4]||0)/MAXPT),step=base*(1+2*f),cap=REGEN_CAP*(1+.5*f);
 if(t.lh!==undefined&&t.hp<t.lh-.001){t.at=0;t.ar=0}
 t.at=(t.at||0)+dt/60;
 if(t.at>=REGEN_WAIT)t.ar=Math.min(cap,(t.ar||0)+step*dt/60);else t.ar=0;
 t.hp=Math.min(t.mhp,t.hp+(base*(1+f)+t.ar)*dt/60*zm);t.lh=t.hp}

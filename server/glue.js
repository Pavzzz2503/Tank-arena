/* GLUE: runs inside the game's vm context. Turns the single-player game into a many-player server:
   humans are ordinary tanks (t.hum=1) driven by network input; there is no local player (P is an inert dummy). */
const NOP=()=>{};
for(const n of ['play','popSnd','pop','audio','autoUi','showOv','endMenu','specUI','renderUp','lvlsnd','chime','thud','crunch','achKill','achDie','achTick','updAe','menuMode'])if(typeof globalThis[n]!=='function')globalThis[n]=NOP;
var EV=[]; // one-shot effects for clients: [kind,x,y,...]
const MAXH=12,MINBOTS=4,PAL=['#00b2e1'];let TOTAL=NT; // TOTAL = how many tanks (humans + bots) the arena aims for; the server can lower it to save CPU
let nextHid=1,feedSeq=0;
function dummyP(){const p=mk(false);p.dead=true;p.sp=0;p.x=p.y=WS/2;return p}
function resetServer(){
 if(MAP!==MAPSEL)buildMap(MAPSEL);
 infOver=0;roundT=ROUNDLEN;cleanup=false;cleanPh=0;cleanWait=0;uid=0;sig='';P=dummyP();tanks=[];shapes=[];bullets=[];
 const nb=Math.max(MINBOTS,TOTAL-HUM.filter(h=>!h.gone).length);for(let i=0;i<nb;i++)tanks.push(mk(true));
 fillShapes();for(const s of shapes)s.fi=0;bossT=0;spawnBoss();feedL.length=0}
function spawnHuman(rec,ot){const t=mk(false);t.hum=1;t.hid=rec.id;t.nm=rec.name;t.inp={x:0,y:0,a:0,f:0};t.sp=SPAWN*.06;homeP(t);t.x+=rand(-300,300);t.y+=rand(-300,300);
 tanks.push(t);if(ot)refund(t,ot);rec.tank=t;const i=HUM.findIndex(h=>h.hid===rec.id);if(i>=0)HUM[i]=t;else HUM.push(t);
 // keep the arena full: a joining human replaces one bot
 const bots=tanks.filter(x=>x.bot&&!x.boss);if(bots.length>MINBOTS&&tanks.filter(x=>!x.boss).length>TOTAL)tanks.splice(tanks.indexOf(bots.sort((a,b)=>a.tot-b.tot)[0]),1);return t}
function dropHuman(rec){const t=rec.tank;rec.gone=true;if(t){t.dead=true;tanks=tanks.filter(x=>x!==t);for(const s of shapes)if(s.own===t)s.hp=0;const i=HUM.indexOf(t);if(i>=0)HUM.splice(i,1)}
 if(tanks.filter(x=>x.bot&&!x.boss).length<Math.max(MINBOTS,TOTAL-HUM.length))tanks.push(mk(true))}
restartRound=function(){const recs=HUM.map(h=>({id:h.hid,name:h.nm}));HUM.length=0;resetServer();for(const r of recs){const rec=RECS.get(r.id);if(rec)spawnHuman(rec,0)}};
const RECS=new Map();
burst=function(x,y,col,n,r){if(EV.length<60)EV.push(['b',Math.round(x),Math.round(y),col,n,Math.round(r||22)])};
const R=(v,d)=>{const m=d===undefined?100:d;return Math.round(v*m)/m};
// tank -> compact object of plain values. Other players' tanks only carry what drawing needs; your own tank also carries XP, points and upgrades for the HUD.
const TDRAW=['x','y','vx','vy','ang','r','hp','mhp','cls','gr','hit','sp','sl','slm','col','nm','tot','lvl','tm','boss','fb','lk','fr','fm','lz','td','shp','tz','shm','sa','pa','cln','tier'],TSELF=['xp','pts','st','ask','dead'];
const SKIP0=new Set(['hit','sp','vx','vy','tm','shp','tz','shm','lz','fr','fm','sa','pa','slm','tot','xp','pts','tier']);
let uidT=0;
function packTank(t,self){const o={},keys=self?TDRAW.concat(TSELF):TDRAW;for(const k of keys){const v=t[k];if(v===undefined||v===false||v===''||v===0&&SKIP0.has(k))continue;
  if(typeof v==='number')o[k]=R(v,k==='x'||k==='y'?10:100);else if(typeof v==='string'||v===true)o[k]=v;else if(Array.isArray(v)&&v.length<=16&&v.every(x=>typeof x==='number'))o[k]=v.map(x=>R(x))}
 o.i=t.sid||(t.sid=++uidT);if(t.bot)o.bot=1;return o}
// shapes and bullets go out as flat arrays: shape [x,y,r,n,a,col,hp,mhp,vx,vy,va,flags(1 drone,2 diamond,4 shooter drone),fi,ga], bullet [x,y,vx,vy,r,a,col,flags(1 mine,2 dying,4 human),fd]
const packShape=s=>[R(s.x,10),R(s.y,10),R(s.r,10),s.n,R(s.a),s.col,Math.round(s.hp),Math.round(s.mhp),R(s.vx||0),R(s.vy||0),R(s.va||0,1000),(s.dr?1:0)|(s.dia?2:0)|(s.sh?4:0),Math.round(s.fi>0?s.fi:0),R(s.ga||0)];
const packBullet=b=>[R(b.x,10),R(b.y,10),R(b.vx),R(b.vy),R(b.r,10),R(b.a||0),b.o&&b.o.col||'#888',(b.mine?1:0)|(b.dead?2:0)|(b.o&&b.o.hum?4:0),b.dead?Math.round(b.fd||0):0,b.o?(b.o.sid||(b.o.sid=++uidT)):0];
let snapN=0;
function snapshotFor(rec,withShapes){const me=rec.tank,cx=me?me.x:WS/2,cy=me?me.y:WS/2,VR=1500;
 for(const f of feedL)if(!f.sq)f.sq=++feedSeq;
 const sh=[],dn=[];for(const s of shapes){if(Math.abs(s.x-cx)>VR||Math.abs(s.y-cy)>VR)continue;if(s.dr)dn.push(packShape(s));else if(withShapes)sh.push(packShape(s))}
 const bl=[];for(const b of bullets)if(Math.abs(b.x-cx)<VR&&Math.abs(b.y-cy)<VR&&!(b.dl>0))bl.push(packBullet(b));
 const tk=tanks.map(t=>packTank(t,t===me));if(me&&me.dead)tk.push(packTank(me,true));
 const o={k:'s',me:me?me.sid||(me.sid=++uidT):0,dead:!me||me.dead?1:0,rt:Math.round(roundT),cl:cleanup?1:0,tn:tk,dn,bl,fd:feedL.map(f=>[f.sq,f.s,f.k]),ev:EV};if(withShapes)o.sh=sh;return o}
function pickHuman(rec,m){const t=rec.tank;if(!t)return;
 if(m.t==='in'){const i=t.inp;i.x=Math.max(-1,Math.min(1,+m.x||0));i.y=Math.max(-1,Math.min(1,+m.y||0));i.a=+m.a||0;i.f=m.f?1:0}
 else if(m.t==='up')upT(t,m.i|0);else if(m.t==='cls')pickT(t,String(m.c));
 else if(m.t==='respawn'&&t.dead){const ot=t.tot;spawnHuman(rec,ot)}}
globalThis.__api={
 init(total){if(total>0)TOTAL=Math.max(MINBOTS+1,total|0);resetServer()},
 join(name){if(HUM.filter(h=>!h.gone).length>=MAXH)return null;const rec={id:nextHid++,name:String(name||'Player').replace(/[^\w \-.!]/g,'').slice(0,12)||'Player'};RECS.set(rec.id,rec);spawnHuman(rec,0);return rec},
 leave(rec){dropHuman(rec);RECS.delete(rec.id)},
 input:pickHuman,
 tick(n,dt){for(let i=0;i<n;i++)step(dt||1)},
 snap:snapshotFor,
 endFrame(){EV.length=0},
 count(){return HUM.length},
 debug(){return{tanks:tanks.length,shapes:shapes.length,bullets:bullets.length,hum:HUM.length}}
};

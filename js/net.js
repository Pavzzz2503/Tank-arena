/* NET: online client. The server runs the whole game; this file sends your input and draws the snapshots it gets back. */
let netRtt=0,netPingT=0,ws=null,NETST='',netId=0,netSnap=null,netSnapT=0,netFood=[],netDrn=[],netBl=[],netMap=new Map(),netSendT=0,netSeq=0,netSelf=null,netPrevHp=0,netPrevDead=0;
const NK=['x','y','vx','vy','ang','r','hp','mhp','cls','gr','hit','sp','sl','slm','col','nm','tot','lvl','tm','boss','fb','lk','fr','fm','lz','td','shp','tz','shm','sa','pa','cln','tier','xp','pts','st','ask','dead'];
const NZ=new Set(['hit','sp','vx','vy','tm','shp','tz','shm','lz','fr','fm','sa','pa','slm','tot','xp','pts','tier']);
function netSend(m){if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))}
function netStatus(s){const e=document.getElementById('ost');if(e)e.textContent=s}
function netUrl(a){a=(a||'').trim();if(!a){if(location.protocol==='file:')return '';a=location.host}
 if(/^wss?:\/\//.test(a))return a.replace(/\/+$/,'')+(/\/ws$/.test(a)?'':'/ws');
 a=a.replace(/^https?:\/\//,'').replace(/\/+$/,'');const local=/^(localhost|127\.|192\.168\.|10\.|\[?::1)/.test(a);
 return (location.protocol==='https:'||!local&&location.protocol==='file:'?'wss://':'ws://')+a+'/ws'}
function netJoin(){audio();const url=netUrl(document.getElementById('osv').value);if(!url){netStatus('Type the server address first.');return}
 const nm=(document.getElementById('onm').value||'Player').trim();try{localStorage.onm=nm;localStorage.osv=document.getElementById('osv').value}catch(e){}
 netStatus('Connecting...');let s;try{s=new WebSocket(url)}catch(e){netStatus('Bad address.');return}ws=s;let ok=false;
 s.onopen=()=>s.send(JSON.stringify({t:'join',name:nm}));
 s.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
  if(m.k==='w'){ok=true;netStart()}else if(m.k==='full'){netStatus('That server is full (12 players). Try again later.');s.close()}else if(m.k==='s')netGot(m);else if(m.k==='pong'){const r=performance.now()-m.s;netRtt=netRtt?netRtt*.8+r*.2:r}};
 s.onclose=()=>{if(ws!==s)return;ws=null;if(ONLINE){ONLINE=false;running=false;reset();showOv(false);mview('mo');netStatus('Disconnected from the server.')}else if(!ok)netStatus('Could not connect to '+url)};
 s.onerror=()=>{}}
function netStart(){setMode(0);if(MAP!==MAPSEL)buildMap(MAPSEL);ONLINE=true;SPEC=false;specT=null;tanks=[];shapes=[];bullets=[];FX.length=0;feedL.length=0;netMap=new Map();netSnap=null;netFood=[];netDrn=[];netBl=[];netSeq=0;netSelf=null;
 P=mk(false);P.dead=true;P.x=P.y=WS/2;tanks=[];running=true;ov.style.display='none';roundT=ROUNDLEN;cleanup=false;netStatus('')}
function netLeave(){const s=ws;ws=null;ONLINE=false;if(s)try{s.close()}catch(e){}}
function netRespawn(){netSend({t:'respawn'});ov.style.display='none'}
function netGot(m){netSnap=m;netSnapT=performance.now();netFrames=0;
 const seen=new Set();let self=null;
 for(const o of m.tn){const id=o.i;let t=netMap.get(id);if(!t){t=mk(false);t.sx=o.x;t.sy=o.y;t.x=o.x;t.y=o.y;netMap.set(id,t)}seen.add(id);
  const mine=id===m.me&&t===P&&!P.dead&&!m.dead; // your own tank keeps its predicted position and speed; the server's go to sx,sy,svx,svy
  if(mine){t.svx=o.vx||0;t.svy=o.vy||0}
  for(const k of NK){if(mine&&(k==='x'||k==='y'||k==='vx'||k==='vy'))continue;if(k in o)t[k]=o[k];else if(k==='gr')t.gr=[];else if(k==='nm')t.nm='';else if(NZ.has(k))t[k]=0;else if(k!=='st'&&k!=='ask')t[k]=false}
  t.sx=o.x;t.sy=o.y;t.bot=!!o.bot;t.sid=id;if(!('hp' in o))t.hp=0;
  if(id===m.me){self=t;t.col='#00b2e1'}else if(!o.bot&&!o.boss)t.col='#f14e54';
  if(!t.gc)t.gc=[];}
 for(const id of netMap.keys())if(!seen.has(id))netMap.delete(id);
 if(self&&self!==P){P=self;netPrevHp=self.hp}
 if(self){const d=!!m.dead;
  if(d&&!netPrevDead){self.dead=true;play('kill');showOv(true)}else if(!d&&netPrevDead){ov.style.display='none';menuMode(false)}
  if(!d&&self.hp<netPrevHp-.5)play('hit',.6);netPrevHp=self.hp;netPrevDead=d?1:0;self.dead=d}
 roundT=m.rt;cleanup=!!m.cl;
 if(m.sh)netFood=m.sh;netDrn=m.dn;netBl=m.bl;
 for(const f of m.fd)if(f[0]>netSeq){netSeq=f[0];feedL.push({s:f[1],k:f[2],t:performance.now()});if(feedL.length>5)feedL.shift()}
 for(const e of m.ev)if(e[0]==='b')burst(e[1],e[2],e[3],e[4],e[5]);
 tanks=[...netMap.values()].filter(t=>!t.dead)}
let netFrames=0;
function netFrame(dt){if(!netSnap)return;netFrames+=dt;const e=Math.min(netFrames,6),sm=1-Math.pow(.62,dt);
 for(const t of tanks){if(t===P&&!P.dead)continue;const tx=t.sx+(t.vx||0)*VK*e,ty=t.sy+(t.vy||0)*VK*e;if(Math.abs(tx-t.x)>250||Math.abs(ty-t.y)>250){t.x=tx;t.y=ty}else{t.x+=(tx-t.x)*sm;t.y+=(ty-t.y)*sm}}
 if(P&&P.dead&&!tanks.includes(P)){const s=netMap.get(netSnap.me);if(s)P.x=s.sx,P.y=s.sy}
 const E=Math.min(netFrames,8),sh=[];
 for(const a of netFood)sh.push({x:a[0]+a[8]*E,y:a[1]+a[9]*E,r:a[2],n:a[3],a:a[4]+a[10]*E,col:a[5],hp:a[6],mhp:a[7],dr:a[11]&1,dia:a[11]&2,sh:a[11]&4,fi:a[12],ga:a[13]});
 for(const a of netDrn)sh.push({x:a[0]+a[8]*E,y:a[1]+a[9]*E,r:a[2],n:a[3],a:a[4]+a[10]*E,col:a[5],hp:a[6],mhp:a[7],dr:1,dia:a[11]&2,sh:a[11]&4,fi:a[12],ga:a[13]});
 shapes=sh;const bl=[];
 for(const a of netBl){const dead=a[7]&2;bl.push({x:a[0]+(dead?0:a[2]*E),y:a[1]+(dead?0:a[3]*E),r:a[4],a:a[5],o:{col:a[6]},mine:a[7]&1,dead,fd:a[8],dl:0})}
 bullets=bl;
 // own barrel follows the mouse right away; everything else comes from the server
 let ix=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),iy=(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0),fl=mouse.down||keys[' '];
 let ang=P.ang||0;if(mouse.seen)ang=Math.atan2(mouse.y-(H/2-camy*zoom*zs),mouse.x-(W/2-camx*zoom*zs));
 for(const id in pt){const p=pt[id],dx=p.x-p.sx,dy=p.y-p.sy;if(p.role==='move'){ix=dx/60;iy=dy/60}else if(Math.hypot(dx,dy)>8){ang=Math.atan2(dy,dx);fl=true}}
 if(AUTOS&&!P.dead){spinA+=dt*(30*Math.PI/180)/60;ang=spinA}if(AUTOF)fl=true;autoUi();
 if(!P.dead){P.ang=ang;
  // prediction: move your own tank right away with the same movement code the server uses, then pull it gently toward where the server says you are (plus the trip time)
  const lead=e+Math.min(netRtt,400)/16.67,tx=P.sx+(P.svx||0)*VK*lead,ty=P.sy+(P.svy||0)*VK*lead;
  if(Math.hypot(tx-P.x,ty-P.y)>220){P.x=tx;P.y=ty}else{move(P,ix,iy,dt);const k=1-Math.pow(.94,dt);P.x+=(tx-P.x)*k;P.y+=(ty-P.y)*k}}
 const n=performance.now();if(n-netPingT>=2000){netPingT=n;netSend({t:'ping',s:n})}
 if(n-netSendT>=33){netSendT=n;netSend({t:'in',x:Math.max(-1,Math.min(1,ix)),y:Math.max(-1,Math.min(1,iy)),a:Math.round(ang*1000)/1000,f:fl?1:0})}}
// menu wiring
(()=>{const g=id=>document.getElementById(id);try{g('onm').value=localStorage.onm||'';g('osv').value=localStorage.osv||''}catch(e){}
 if(location.protocol!=='file:')g('osv0').style.display='none';
 g('olb').onclick=()=>{audio();netStatus('');mview('mo')};g('ojoin').onclick=netJoin;
 g('onm').onkeydown=g('osv').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')netJoin()}})();

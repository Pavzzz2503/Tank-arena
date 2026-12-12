/* EXTRAS: bot names, kill feed, hit sparks, minimap, extra sounds (all HUD/feel, no gameplay rules) */
const NAME_A=['Swift','Brave','Lucky','Silent','Mighty','Rusty','Crimson','Iron','Wild','Sneaky','Atomic','Frosty','Cosmic','Jolly','Fuzzy','Grim','Turbo','Neon','Sly','Bold','Storm','Ember','Pixel','Rogue'];
const NAME_N=['Fox','Wolf','Tiger','Falcon','Bear','Viper','Otter','Raven','Shark','Panda','Cobra','Moose','Lynx','Hawk','Gecko','Bison','Koala','Mantis','Badger','Dragon','Yak','Crab','Owl','Rhino'];
function rname(){let n,i=0;do n=NAME_A[Math.random()*NAME_A.length|0]+NAME_N[Math.random()*NAME_N.length|0];while(++i<20&&typeof tanks!=='undefined'&&tanks&&tanks.some(t=>t.nm===n));return n}

let specz=1; // spectator zoom-out factor (smoothed in draw)
const SPECZ=.42,FEED_MS=6000,FXMAX=90;
let feedL=[],FX=[];
function feed(by,t){const n=performance.now();let s,k=0;
 if(t.boss)s=t.nm+' was destroyed'+(by?' by '+by.nm:'');else if(by&&by!==t)s=by.nm+' → '+t.nm;else s=t.nm+' died';
 if(by===P&&t!==P||t.boss)k=1;else if(t===P)k=2;feedL.push({s,k,t:n});if(feedL.length>5)feedL.shift()}
function drawFeed(){const n=performance.now();feedL=feedL.filter(f=>n-f.t<FEED_MS);X.font='600 13px '+HF;X.textAlign='center';
 feedL.forEach((f,i)=>{const a=Math.min(1,(FEED_MS-(n-f.t))/1000);X.globalAlpha=a*.95;X.fillStyle=f.k===1?'#00b2e1':f.k===2?'#f14e54':C.txt;X.fillText(f.s,W/2,46+i*17)});X.globalAlpha=1}

// sparks / bursts (capped, drawn in world space)
function spark(x,y,c){if(FX.length>=FXMAX||Math.random()>.5)return;const a=Math.random()*TAU,v=.8+Math.random()*2;FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:16,m:16,c,r:2.2})}
function burst(x,y,c,n,r,sq){for(let i=0;i<n&&FX.length<FXMAX+60;i++){const a=Math.random()*TAU,v=1+Math.random()*3.2;FX.push({x:x+Math.cos(a)*(r||0)*.5,y:y+Math.sin(a)*(r||0)*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:26,m:26,c,r:sq?2.6:3.4})}}
function updFX(dt){for(const p of FX){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.94;p.vy*=.94;p.l-=dt}FX=FX.filter(p=>p.l>0)}
function drawFX(){for(const p of FX){X.globalAlpha=Math.max(0,p.l/p.m);X.fillStyle=p.c;X.beginPath();X.arc(p.x,p.y,p.r*(.5+p.l/p.m*.5),0,TAU);X.fill()}X.globalAlpha=1}

// minimap: arena, walls, the camera's tank only (you, or whoever you are spectating) and the visible area
function drawMini(V,cx,cy,hw,hh){const ms=Math.round(Math.max(96,Math.min(150,Math.min(W,H)*.26))),mx=W-ms-12,my=H-ms-40,k=ms/WS;
 X.save();X.fillStyle=INK;X.fillRect(mx+3,my+3,ms,ms);X.fillStyle=PAPER;X.fillRect(mx,my,ms,ms);X.strokeStyle=INK;X.lineWidth=2.5;X.strokeRect(mx,my,ms,ms);
 drawZonesMini(mx,my,k);X.fillStyle='rgba(70,70,80,.8)';for(const w of WL)X.fillRect(mx+w[0]*k,my+w[1]*k,Math.max(2,w[2]*k),Math.max(2,w[3]*k));
 X.strokeStyle='rgba(0,0,0,.35)';X.lineWidth=1;X.strokeRect(mx+Math.max(0,cx-hw)*k,my+Math.max(0,cy-hh)*k,Math.min(WS,hw*2)*k,Math.min(WS,hh*2)*k);
 X.globalAlpha=1;X.fillStyle=V.col;X.strokeStyle=INK;X.lineWidth=1.5;X.beginPath();X.arc(mx+V.x*k,my+V.y*k,3.6,0,TAU);X.fill();X.stroke();
 {const ph=(performance.now()%5000)/5000; // Infestation pieces blink on the minimap once every 5 seconds: a quick flash with a ring that grows and fades
  if(ph<.16){const a=1-ph/.16;for(const t of tanks)if(t.cls==='infest'){const px=mx+t.x*k,py=my+t.y*k;X.globalAlpha=a;X.fillStyle=INFCOL;X.strokeStyle='#fff';X.lineWidth=1.5;X.beginPath();X.arc(px,py,4.2,0,TAU);X.fill();X.stroke();X.strokeStyle=INFCOL;X.lineWidth=2;X.beginPath();X.arc(px,py,4.2+(1-a)*10,0,TAU);X.stroke()}}}
 X.restore()}

// extra sounds
function chime(){}
function thud(){}
const TIERLV=[10,20,45,75,110,150,180,220]; // levels where a new class tier opens up
function lvlsnd(){if(TIERLV.includes(P.lvl))play('tier')}
let lastBrk=0;function crunch(){}

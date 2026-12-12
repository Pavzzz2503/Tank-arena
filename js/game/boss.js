/* BOSS: Mothership + Fallen Booster minibosses + drone food behaviour */
const FBR=500,FBHUNT=.5,FBCALM=.8,BOSSR=500,DRR=350,DRSP=3,MAXDR=15,DRDELAY=18,BOSSRESP=5400; // FBR = Fallen Booster hunt radius, it hunts when HP < FBHUNT and calms down again above FBCALM; BOSSR = mothership detection px, DRR = drone detection px, drone speed px/frame (3 = 180px/s), max drones per mothership, spawn delay frames (18 = 300ms), respawn delay frames (5400 = 90s)
let bossT=0; // frames until a dead mothership respawns (0 = none pending)
const wrapA=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
function tankSeen(o,self){return o!==self&&!o.boss&&o.sp<=0&&!zoneAt(o.x,o.y)&&!(CL[o.cls].stealth&&o.sl<=0)}

// Drone (food shape with .dr): hunts tanks within DRR, mothership drones otherwise orbit their owner, free drones drift.
function droneAI(s,dt){if(s.pw)return pdroneAI(s,dt);let tg=null,bd=s.rg||DRR;s.da=0;s.va=0;
 if(s.st<2&&s.own&&tanks.includes(s.own)){ // launched by a mothership: swing round her side (left/right alternate) before attacking
  const B=s.own,c=Math.cos(B.ang),n=Math.sin(B.ang),u=s.st?B.r*1.9:-B.r*.6,v=s.sd*B.r*1.7,wx=B.x+c*u-n*v,wy=B.y+n*u+c*v,dx=wx-s.x,dy=wy-s.y,d=Math.hypot(dx,dy)||1;
  s.sw+=dt;if(d<30||s.sw>150){s.st++;s.sw=0;if(s.st>=2)s.pw=1}
  s.dx=dx/d*DRSP;s.dy=dy/d*DRSP;s.a=Math.atan2(s.dy,s.dx);return}
 for(const t of tanks){if(t===s.own||t.boss||t.sp>0||ally(t,s.own)||(zoneAt(t.x,t.y)&&zoneAt(t.x,t.y)!==(s.own?s.own.tm||0:0))||(CL[t.cls].stealth&&t.sl<=0))continue;const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;tg=t}}
 if(tg){const dx=tg.x-s.x,dy=tg.y-s.y,d=Math.hypot(dx,dy)||1;s.dx=dx/d*DRSP;s.dy=dy/d*DRSP}
 else if(s.own&&tanks.includes(s.own)){const dx=s.own.x-s.x,dy=s.own.y-s.y,d=Math.hypot(dx,dy)||1;
  if(d>240){s.dx=dx/d*DRSP*.8;s.dy=dy/d*DRSP*.8}else{s.dx=-dy/d*.8+dx/d*.15;s.dy=dx/d*.8+dy/d*.15}}
 else{s.wt=(s.wt||0)-dt;if(s.wt<=0){s.wt=rand(60,180);const q=rand(0,TAU);s.dx=Math.cos(q)*.5;s.dy=Math.sin(q)*.5}}
 if(Math.hypot(s.dx,s.dy)>.05)s.a=Math.atan2(s.dy,s.dx)}

// Player/bot drones (Drone Maker): wander within WANDR of the owner, hunt tanks (first) and food within the drone's own detection range, and
// while the owner is attacking they hold a 45 degree shield arc in front of the owner.
const WANDR=200,ARC=Math.PI/4,FR0=150,FR1=125,FR2=180,LEASH=520;
function spawnPDrone(t){const k=CL[t.cls],gs=k.g.filter(x=>x.drone);if(!gs.length)return false;const g=gs[(t.dgi=(t.dgi||0)+1)%gs.length];let n=0;for(const s of shapes)if(s.own===t&&s.dr)n++;if(n>=k.md)return false;
 const q=S(t),u=t.r/UNIT,L=t.r*(g.ln||k.ln),A=t.ang+(g.a||0)*RAD,c=Math.cos(A),sn=Math.sin(A),spd=q.bs;
 shapes.push({ty:5,n:k.dn||3,r:Math.max(9,(g.dw||g.w||k.bw)*u*.75),hp:q.bhp*(g.hm||1),mhp:q.bhp*(g.hm||1),xp:0,col:t.col,bd:q.dmg*(g.dm||1),dm:g.dm||1,hm:g.hm||1,dr:1,own:t,pw:1,spd,rg:g.rng||k.rng,x:t.x+c*L-sn*(g.o||0)*u,y:t.y+sn*L+c*(g.o||0)*u,a:A,dx:c*spd,dy:sn*spd,da:0,vx:c*spd,vy:sn*spd,va:0,fi:0,st:2,sw:0,sd:1,tg:null,tt:0,wt:0,wx:0,wy:0,sh:k.shd||null,ga:A,fc:30});return true}
function pdroneAI(s,dt){const o=s.own;if(!o||!tanks.includes(o)||!(CL[o.cls].md||o.boss)){s.hp=0;return}
 s.da=0;s.va=0;if(CL[o.cls].dreg&&s.hp>0)s.hp=Math.min(s.mhp,s.hp+CL[o.cls].dreg/60*dt); // Necromancer drones heal over time
 if(!o.boss){const q=o.dq||S(o);s.spd=q.bs;s.bd=q.dmg*(s.dm||1);const bh=q.bhp*(s.hm||1);if(bh>s.mhp){s.hp+=bh-s.mhp;s.mhp=bh}} // upgrades apply to drones already out, not just new ones
 const ix=o.dc++,od=Math.hypot(o.x-s.x,o.y-s.y),ex=Math.max(0,o.r-22);let tx,ty,v=s.spd; // ex = extra room for a big owner (Mothership)
 if(o.atkT>0&&CL[o.cls].circ){const n=Math.max(o.dn||1,1),a=ix/n*TAU+o.ang;tx=o.x+Math.cos(a)*(CL[o.cls].circ+ex);ty=o.y+Math.sin(a)*(CL[o.cls].circ+ex);s.tg=null}
 else if(o.atkT>0&&CL[o.cls].farc){const fa=CL[o.cls].farc,n=Math.max(o.dn||1,1),a=o.ang+((ix+.5)/n-.5)*fa.a,rad=o.r+fa.gap;tx=o.x+Math.cos(a)*rad;ty=o.y+Math.sin(a)*rad;s.tg=null} // Factory: shooter drones spread over a 180 degree arc in front, gap px beyond the body
 else if(o.atkT>0){const n=Math.max(o.dn||1,1),two=n>4,row=two?ix%2:0,cnt=two?(row?Math.floor(n/2):Math.ceil(n/2)):n,j=Math.min(two?Math.floor(ix/2):ix,cnt-1),
   a=o.ang+((j+.5)/cnt-.5)*ARC,rad=(two?(row?FR2:FR1):FR0)+ex;tx=o.x+Math.cos(a)*rad;ty=o.y+Math.sin(a)*rad;s.tg=null}
 else{
  if((s.tt-=dt)<=0){s.tt=rand(6,12);let bt=null,bd=s.rg;
   for(const t of tanks){if(t===o||t.sp>0||t.dead||ally(t,o)||(CL[t.cls].stealth&&t.sl<=0))continue;const z=zoneAt(t.x,t.y);if(z&&z!==(o.tm||0))continue;const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;bt=t}}
   if(!bt)for(const f of shapes){if(!f.dr||!f.own||f.own===o||ally(f.own,o)||f.hp<=0||f.fi>0)continue;const d=Math.hypot(f.x-s.x,f.y-s.y);if(d<bd){bd=d;bt=f}} // enemy drones come before food
   if(!bt&&!o.boss)for(const f of shapes){if((f.dr&&f.own)||f.hp<=0||f.fi>0)continue;const z=zoneAt(f.x,f.y);if(z&&z!==(o.tm||0))continue;const d=Math.hypot(f.x-s.x,f.y-s.y);if(d<bd){bd=d;bt=f}}
   s.tg=bt}
  let g=s.tg;if(g&&(g.hp<=0||g.dead||od>LEASH))g=s.tg=null;
  if(g){tx=g.x;ty=g.y}
  else{if((s.wt-=dt)<=0){s.wt=rand(50,120);const a=rand(0,TAU),r=Math.sqrt(Math.random())*(WANDR+ex);s.wx=Math.cos(a)*r;s.wy=Math.sin(a)*r}
   tx=o.x+s.wx;ty=o.y+s.wy;if(od<WANDR+ex+60)v*=.5}}
 const dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy)||1;v=Math.min(v,d*.25+.05);s.dx=dx/d*v;s.dy=dy/d*v;if(Math.hypot(s.dx,s.dy)>.05)s.a=Math.atan2(s.dy,s.dx);if(s.sh&&!o.boss)droneShoot(s,o,dt)}

/* Shooter drones (Factory): small tanks that fire at the nearest enemy tank, enemy drone or food in range. Damage, bullet HP, bullet speed and reload follow the owner's upgrades like every other drone stat. */
function droneShoot(s,o,dt){const k=CL[o.cls],h=s.sh,q=o.dq||S(o);s.fc-=dt;
 if((s.sht=(s.sht||0)-dt)<=0){s.sht=8;let bt=null,bd=k.rng;
  for(const t of tanks){if(t===o||t.sp>0||t.dead||ally(t,o)||(CL[t.cls].stealth&&t.sl<=0))continue;const z=zoneAt(t.x,t.y);if(z&&z!==(o.tm||0))continue;const d=Math.hypot(t.x-s.x,t.y-s.y);if(d<bd){bd=d;bt=t}}
  if(!bt)for(const f of shapes){if(f===s||f.hp<=0||f.fi>0)continue;if(f.dr&&f.own){if(f.own===o||ally(f.own,o))continue}else{const z=zoneAt(f.x,f.y);if(z&&z!==(o.tm||0))continue}const d=Math.hypot(f.x-s.x,f.y-s.y);if(d<bd){bd=d;bt=f}}
  s.shg=bt}
 const g=s.shg;if(g&&(g.hp<=0||g.dead||Math.hypot(g.x-s.x,g.y-s.y)>k.rng))s.shg=null;
 const hold=o.atkT>0&&k.farc,aim=hold?o.ang:s.shg?Math.atan2(s.shg.y-s.y,s.shg.x-s.x):s.a;s.ga=s.ga===undefined?aim:s.ga+wrapA(aim-s.ga)*Math.min(1,.3*dt); // holding fire: every drone shoots straight ahead of the Factory, otherwise they pick their own targets
 if((hold||s.shg)&&s.fc<=0){const u=o.r/UNIT,c=Math.cos(s.ga),n=Math.sin(s.ga),bs=h.bs*q.bs/k.bs,rm=1+.005*(o.r-k.r)/GROW;s.fc=h.rl*.06*(q.rl/(k.rl*.06));
  bullets.push({x:s.x+c*s.r*1.4,y:s.y+n*s.r*1.4,vx:c*bs,vy:n*bs,r:h.w*u/2,u,dmg:q.dmg*h.dmg/k.dmg,hp:q.bhp*h.bhp/k.bhp,life:k.rng*rm/bs,o,sp:null,rm,a:s.ga})}}


function spawnBoss(force){const cls=force||['mship','fbost','cloak'][Math.floor(Math.random()*3)],k=CL[cls];let b=mk(true);
 for(let i=0;i<30;i++){b.x=rand(600,WS-600);b.y=rand(600,WS-600);if(!P||Math.hypot(b.x-P.x,b.y-P.y)>1000)break}
 if(MZ)for(let i=0;i<30;i++){const q=mzSpot();b.x=q[0];b.y=q[1];if(!P||Math.hypot(b.x-P.x,b.y-P.y)>1000)break}
 Object.assign(b,{boss:true,cls,nm:k.nm,col:cls==='mship'?'#ff7ab8':cls==='cloak'?'#c9ccd4':cls==='infest'?'#c25bd0':'#3c3c42',sl:0,slm:12,lvl:240,tot:176860,tier:999,sp:0,r:k.r,hp:k.hp,mhp:k.hp,ang:rand(0,TAU),dt:0,fs:0,hn:false,lx:0,ly:0,lt:0,gen:0});b.wa=b.ang;tanks.push(b)}

// Fallen Booster: above 50% HP it roams and sprays bullets at nothing; below 50% it hunts any tank within FBR
function fallenAI(t,dt){const f=t.hp/t.mhp;if(f<FBHUNT)t.hn=true;else if(f>=FBCALM)t.hn=false;
 let tg=null,bd=FBR;
 if(t.hn)for(const o of tanks){if(!tankSeen(o,t))continue;const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd){bd=d;tg=o}}
 let mx,my;
 if((t.at=(t.at||0)-dt)<=0){t.at=rand(80,160);t.zz=Math.random()<.5?1:-1}
 if(tg){const tt=Math.min(40,bd/(CL.fbost.bs||3))*.7,px=tg.x+tg.vx*VK*tt,py=tg.y+tg.vy*VK*tt,dx=px-t.x,dy=py-t.y,d=Math.hypot(dx,dy)||1;
  t.ang+=wrapA(Math.atan2(dy,dx)-t.ang)*Math.min(1,.3*dt);
  const q=d>220?1:d<130?-.7:.2;mx=dx/d*q-dy/d*t.zz*.3;my=dy/d*q+dx/d*t.zz*.3;
  if(d<CL.fbost.rng*.95)fire(t,d)}
 else{t.wa+=rand(-.04,.04)*dt;
  if((t.lt-=dt)<=0){t.lt=40;if(Math.hypot(t.x-t.lx,t.y-t.ly)<12)t.wa+=Math.PI+rand(-.8,.8);t.lx=t.x;t.ly=t.y}
  if(t.x<300||t.x>WS-300||t.y<300||t.y>WS-300)t.wa=Math.atan2(WS/2-t.y,WS/2-t.x);
  t.fs+=.03*dt;t.ang+=wrapA(t.wa+Math.sin(t.fs)*.5-t.ang)*Math.min(1,.08*dt); // sweeping spray around its heading
  mx=Math.cos(t.wa);my=Math.sin(t.wa);if(MZ){const w=mzWander(t,dt);mx=w[0];my=w[1];t.wa=Math.atan2(my,mx)}fire(t,0)}
 {const zp=zpush(t);mx+=zp[0];my+=zp[1]}
 move(t,mx,my,dt)}

function bossAI(t,dt){if(t.cln)return cleanerAI(t,dt);if(t.cls==='fbost')return fallenAI(t,dt);if(t.cls==='cloak')return cloakerAI(t,dt);if(t.cls==='infest')return infestAI(t,dt);if(t.cls==='hive')return hiveAI(t,dt);let tg=null,bd=BOSSR;t.dt-=dt;
 for(const o of tanks){if(!tankSeen(o,t))continue;const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd){bd=d;tg=o}}
 let mx,my;
 if(tg){t.ang+=wrapA(Math.atan2(tg.y-t.y,tg.x-t.x)-t.ang)*.08*dt; // face the tank with her point; the trumpet stays behind her
  mx=Math.cos(t.wa)*.3;my=Math.sin(t.wa)*.3;if(t.hp<t.mhp*.5)t.atkT=10; // like bot Drone Makers: her drones hunt, and only shield her in an arc once she is below half health
  if(t.dt<=0&&shapes.filter(s=>s.own===t&&s.hp>0).length<MAXDR){t.dt=DRDELAY;const A=t.ang+Math.PI,c=Math.cos(A),n=Math.sin(A),L=t.r*CL.mship.ln;
   shapes.push({ty:5,...SH[5],mhp:SH[5].hp,x:t.x+c*L,y:t.y+n*L,a:A,dx:c,dy:n,da:0,fi:0,vx:c*3,vy:n*3,va:0,own:t,rg:BOSSR,st:0,sw:0,sd:(t.sd=-(t.sd||1)),spd:DRSP,tg:null,tt:0,wt:0,wx:0,wy:0});t.gr[0]=1}}
 else{t.wa+=rand(-.05,.05)*dt;if(t.x<300||t.x>WS-300||t.y<300||t.y>WS-300)t.wa=Math.atan2(WS/2-t.y,WS/2-t.x);
  mx=Math.cos(t.wa);my=Math.sin(t.wa);if(MZ){const w=mzWander(t,dt);mx=w[0];my=w[1];t.wa=Math.atan2(my,mx)}t.ang+=wrapA(t.wa-t.ang)*.05*dt}
 {const zp=zpush(t);mx+=zp[0];my+=zp[1]}
 move(t,mx,my,dt)}

// Cloaker: always stealth (only a 200ms penalty), stands still, spots tanks within CLKR. When a target is in view the laser lights for 500ms, then it fires and is visible for a moment.
// If it takes damage it blinks into view, then walks off to a new spot and stays there (it keeps aiming and shooting while it walks).
const CLKR=650,CLAIM=30;
function cloakerAI(t,dt){if(t.lhp===undefined)t.lhp=t.hp;
 if(t.hp<t.lhp-.01){t.sl=t.slm=40;t.blk=40;t.lz=0;t.lzT=0;if(!t.rt){for(let i=0;i<12;i++){const a=rand(0,TAU),d=rand(450,800),x=Math.max(450,Math.min(WS-450,t.x+Math.cos(a)*d)),y=Math.max(450,Math.min(WS-450,t.y+Math.sin(a)*d));t.rt=[x,y];t.rtT=420;if(!inWall(x,y,70)&&!zoneAt(x,y))break}}}
 t.lhp=t.hp;let mx=0,my=0,fd=null;
 if(t.rt){t.rtT-=dt;const dx=t.rt[0]-t.x,dy=t.rt[1]-t.y,d=Math.hypot(dx,dy)||1;if(d<25||t.rtT<=0)t.rt=null;else{mx=dx/d;my=dy/d;fd=Math.atan2(dy,dx)}}
 let tg=null,bd=CLKR;for(const o of tanks){if(!tankSeen(o,t))continue;const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd&&!losBlocked(t.x,t.y,o.x,o.y,8)){bd=d;tg=o}}
 if(tg){const tt=Math.min(50,bd/(CL.cloak.bs||16)),px=tg.x+tg.vx*VK*tt,py=tg.y+tg.vy*VK*tt,da=wrapA(Math.atan2(py-t.y,px-t.x)-t.ang);t.ang+=da*Math.min(1,.3*dt); // it keeps aiming and shooting while it walks off
  if(t.cd<=CLAIM){t.lz=1;t.lzT=(t.lzT||0)+dt;if(t.lzT>=CLAIM&&t.cd<=0&&Math.abs(da)<.06){fire(t,bd);t.lz=0;t.lzT=0}}else{t.lz=0;t.lzT=0}}
 else{t.lz=0;t.lzT=0;if(fd!==null)t.ang+=wrapA(fd-t.ang)*Math.min(1,.15*dt)}
 {const zp=zpush(t);mx+=zp[0];my+=zp[1]}
 move(t,mx,my,dt)}

// Infestation: a bare body that chases the nearest tank it can see. When a piece dies it splits in two (same size, 80% HP, +5% speed), up to INFSPLIT times ("stages").
// Pieces of the same stage try to regroup; two of them that stay together for INFMERGE merge into one piece of the stage above. A lone piece that stays with the others rebuilds its missing twin.
// Every tank it (or an infected tank) kills becomes Infected: weaponless Basic stats, on the Infestation's side. It sheds a Hive every 20 s and when a piece dies (max INFHMAX).
const INFR=1100,INFSPLIT=5,INFHP=.8,INFSP=1.05,INFAGG=650,INFFORM=130,INFMERGE=1800,INFHT=1200,INFHMAX=20,INFCOL='#c25bd0',HVCOL='#d45fd0',HVDR=5,HVDT=120,HVLV=60,HVR=12,HVDHP=50,HVDD=25,HVSP=5,INFTOT=176860;
// INFAGG = a piece goes for a tank this close instead of regrouping, INFFORM = how close two pieces must be to count as in formation, INFMERGE = frames in formation before merging/rebuilding (1800 = 30 s),
// INFHT = frames between hives (20 s), HVDT = frames between hive drone respawns (2 s), HVDR = drones per hive
function newInfest(x,y,g,frac,a){const k=CL.infest,c=mk(true);
 Object.assign(c,{boss:true,cls:'infest',nm:k.nm,col:INFCOL,sl:0,slm:12,lvl:240,tot:INFTOT*Math.pow(.6,g),tier:999,sp:0,gen:g,rm:1,hpm:Math.pow(INFHP,g),mvm:Math.pow(INFSP,g),ang:a,dt:0,fs:0,hn:false,lx:0,ly:0,lt:0,wa:a,x,y,fm:0,fr:0});
 c.r=k.r;c.mhp=k.hp*c.hpm;c.hp=c.mhp*frac;tanks.push(c);return c}
function infestAI(t,dt){if(t.dead)return;const g=t.gen||0;let tg=null,bd=INFR,pa=null,pd=1e9,oa=null,od=1e9;
 for(const o of tanks){if(o===t||o.dead)continue;if(o.cls==='infest'){const d=Math.hypot(o.x-t.x,o.y-t.y);if((o.gen||0)===g&&d<pd){pd=d;pa=o}if(d<od){od=d;oa=o}continue}
  if(!tankSeen(o,t)||isInf(o))continue;const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd){bd=d;tg=o}}
 const near=!!pa&&pd<INFFORM;t.fm=near?(t.fm||0)+dt:Math.max(0,(t.fm||0)-dt);t.pa=near?pa:null;
 if(g>0&&near&&t.fm>=INFMERGE&&(pa.fm||0)>=INFMERGE&&tanks.indexOf(t)<tanks.indexOf(pa)){infestMerge(t,pa);return} // two of the same stage stayed together: they become one of the stage above
 if(g>0&&!pa&&oa&&od<INFFORM*2){t.fr=(t.fr||0)+dt;if(t.fr>=INFMERGE){t.fr=0;const a=rand(0,TAU);newInfest(t.x+Math.cos(a)*t.r*1.8,t.y+Math.sin(a)*t.r*1.8,g,1,a);burst(t.x,t.y,INFCOL,16,t.r)}}else t.fr=Math.max(0,(t.fr||0)-dt*2); // alone but with the others: rebuilds its missing twin
 let mx=0,my=0,goal=null,hold=false;
 if(tg&&bd<(g>0&&(pa||oa)?INFAGG:INFR))goal=tg;
 else if(g>0&&pa){if(pd>INFFORM*.8)goal=pa;else hold=true}
 else if(g>0&&oa){if(od>INFFORM*.8)goal=oa;else hold=true}
 else if(tg)goal=tg;
 if((t.at=(t.at||0)-dt)<=0){t.at=rand(120,260);t.wa=rand(0,TAU)}
 if(goal){const dx=goal.x-t.x,dy=goal.y-t.y,d=Math.hypot(dx,dy)||1;mx=dx/d;my=dy/d;if(MZ){const nv=navDir(t,goal.x,goal.y);mx=nv[0];my=nv[1]}t.ang+=wrapA(Math.atan2(dy,dx)-t.ang)*Math.min(1,.12*dt)}
 else if(hold){t.ang+=.01*dt}
 else{mx=Math.cos(t.wa)*.5;my=Math.sin(t.wa)*.5;if(MZ){const w=mzWander(t,dt);mx=w[0]*.5;my=w[1]*.5;t.wa=Math.atan2(my,mx)}t.ang+=wrapA(t.wa-t.ang)*Math.min(1,.05*dt)}
 {const zp=zpush(t);mx+=zp[0];my+=zp[1]}
 if((t.hvt=(t.hvt===undefined?rand(INFHT*.4,INFHT):t.hvt)-dt)<=0){t.hvt=INFHT;spawnHive(t.x,t.y,t.pa?Math.atan2(t.y-t.pa.y,t.x-t.pa.x):(t.td!==undefined?t.td+Math.PI:undefined))} // only the Infestation sheds hives, never the Infected
 move(t,mx,my,dt)}
function infestMerge(a,b){const g=(a.gen||0)-1,fr=(a.hp+b.hp)/(a.mhp+b.mhp);a.dead=b.dead=true;tanks=tanks.filter(x=>x!==a&&x!==b); // damage carries over as a fraction of the bigger piece's health
 const c=newInfest((a.x+b.x)/2,(a.y+b.y)/2,g,Math.min(1,fr),a.ang);c.sp=30;burst(c.x,c.y,INFCOL,30,c.r)}
function infestSplit(t){const g=t.gen||0;if(g>=INFSPLIT)return;
 for(const sg of[-1,1]){const a=t.ang+sg*Math.PI/2,c=newInfest(t.x+Math.cos(a)*t.r*.8,t.y+Math.sin(a)*t.r*.8,g+1,1,a);c.vx=Math.cos(a)*3;c.vy=Math.sin(a)*3}}
// Hive: a stationary nest (a boss-side tank that never moves) with HVDR small drones that it replaces one at a time. Its drones die with it.
function spawnHive(x,y,d){if(tanks.filter(o=>o.cls==='hive').length>=INFHMAX)return null;const k=CL.hive,c=mk(true),a=rand(0,TAU),q=d===undefined?rand(0,TAU):d; // d = direction to drop it in, 100px from the piece so it never lands on top of it
 x+=Math.cos(q)*100;y+=Math.sin(q)*100;
 Object.assign(c,{boss:true,cls:'hive',nm:k.nm,col:HVCOL,sl:0,slm:12,lvl:HVLV,tot:xpTo(HVLV),tier:999,sp:0,r:k.r,hp:k.hp,mhp:k.hp,ang:a,dt:0,fs:0,hn:false,lx:0,ly:0,lt:0,gen:0,x,y,hdt:HVDT});c.wa=a;tanks.push(c);
 for(let i=0;i<HVDR;i++)hiveDrone(c);return c}
function hiveDrone(h){const a=rand(0,TAU);shapes.push({ty:5,n:3,r:HVR,hp:HVDHP,mhp:HVDHP,xp:0,col:h.col,bd:HVDD,dr:1,own:h,pw:1,spd:HVSP,rg:380,x:h.x+Math.cos(a)*h.r*.8,y:h.y+Math.sin(a)*h.r*.8,a,dx:Math.cos(a)*HVSP,dy:Math.sin(a)*HVSP,da:0,vx:0,vy:0,va:0,fi:0,st:2,sw:0,sd:1,tg:null,tt:0,wt:0,wx:0,wy:0})}
function hiveAI(t,dt){t.vx=t.vy=0;t.dc=0;if((t.hdt-=dt)<=0){t.hdt=HVDT;let n=0;for(const s of shapes)if(s.own===t&&s.dr&&s.hp>0)n++;if(n<HVDR)hiveDrone(t)}}
function infect(t,by){if(t.tm)t.otm=t.tm;t.tm=0;t.cls='infected'; // an infected tank leaves its team: it attacks former teammates too, and the bases do not let it in
 t.col=INFCOL;t.hp=t.mhp=Math.max(1,S(t).mhp);t.ask=false;t.cl=0;t.gr=[];t.gc=[];t.sp=90;t.vx=t.vy=0;t.atkT=0;burst(t.x,t.y,INFCOL,24,t.r)}

/* STEP: per-frame update - movement, bullets, collisions, spawning */
// Uniform grid so bullets/tanks only test nearby food and bullets instead of everything (cell GC must be bigger than any two touching radii)
const GC=160,GN=Math.ceil(WS/GC)+1,gcl=v=>v<0?0:Math.min(GN-1,(v/GC)|0);
const shead=new Int32Array(GN*GN),bhead=new Int32Array(GN*GN);let snext=new Int32Array(1024),bnext=new Int32Array(1024);
let infT=0;
function step(dt){for(const t of tanks)shieldTick(t,dt);for(const t of tanks)if(CL[t.cls].tur)turretTick(t,dt);
 if(cleanup&&!tanks.some(t=>!t.boss)){restartRound();return}
 if(INFM&&infOver)return;if(INFM&&!infOver&&!SPEC&&((infT=(infT||0)+dt)>=30)){infT=0;if(!tanks.some(t=>!t.boss&&!isInf(t)))infEnd(0)} // Infestation mode: lost when every tank is infected
 if(!cleanup){roundT-=dt;if(roundT<=0){if(INFM)infEnd(0);else startCleanup()}}
 else if(!tanks.some(t=>t.cln)){if(cleanWait<=0){cleanWait=180;feedL.push({s:'CLEANERS DOWN - NEXT PHASE INCOMING',t:performance.now(),k:0})}else if((cleanWait-=dt)<=0)nextPhase()}
 if(bossT>0&&!cleanup){bossT-=dt;if(bossT<=0)spawnBoss()}
 if(SPEC&&specT&&!tanks.includes(specT))specT=tanks[0];
 if(SERVER){for(const h of HUM){const i=h.inp;if(h.dead||!i)continue;h.ang=i.a;move(h,i.x,i.y,dt);if(i.f)fire(h)}}
 else{let ix=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),iy=(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0),fl=mouse.down||keys[' '];
 if(mouse.seen)P.ang=Math.atan2(mouse.y-(H/2-camy*zoom*zs),mouse.x-(W/2-camx*zoom*zs));
 for(const id in pt){const p=pt[id],dx=p.x-p.sx,dy=p.y-p.sy;if(p.role==='move'){ix=dx/60;iy=dy/60}else if(Math.hypot(dx,dy)>8){P.ang=Math.atan2(dy,dx);fl=true}}
 if(AUTOS&&!P.dead){spinA+=dt*(30*Math.PI/180)/60;P.ang=spinA} if(AUTOF)fl=true;autoUi();
 if(!P.dead){move(P,ix,iy,dt);if(fl)fire(P)}if(DUEL)duelMirror(fl)}
 const f=Math.pow(MOM,dt);
 for(const t of tanks){if(t.boss)bossAI(t,dt);else if(t.bot&&!t.dm){const pa=t.ang;ai2(t,dt);limitTurn(t,pa,dt)}const k=CL[t.cls],s=S(t);if(t.boss&&(t.cls==='mship'||t.cls==='hive')){t.dn=t.dc||0;t.dc=0}if(k.md){t.dq=s;t.dn=t.dc||0;t.dc=0;if((t.dsp=(t.dsp||0)-dt)<=0)t.dsp=spawnPDrone(t)?s.rl:12}if(t.atkT>0)t.atkT-=dt;t.r=Math.min(k.r*(k.smax||SIZE_MAX),k.r+GROW*t.lvl)*(t.rm||1);
  if(s.mhp>t.mhp&&t.mhp>0)t.hp+=s.mhp-t.mhp;t.mhp=s.mhp;if(k.dur){if(t.fb===undefined)t.fb=1;if(t.fgo>0){t.fgo-=dt;t.fb-=dt/(k.dur*60);if(t.fb<=0){t.fb=0;t.lk=1;t.bst=0}}else if(k.fbb&&t.bst){t.fb=0;t.bst=0;t.lk=1;t.fw=0}/* Plasma family: let go mid-burst and the leftover meter is lost */else if(t.fw>0)t.fw-=dt;else{t.fb=Math.min(1,t.fb+dt/(s.rl*10));if(t.lk&&t.fb>=(k.fbb?.999:.25))t.lk=0}}t.cd-=dt;for(let i=0;i<t.gc.length;i++)if(t.gc[i]>0)t.gc[i]-=dt;t.hit=t.hit>.03?t.hit*Math.pow(.78,dt):0;t.sa+=.09*dt;if((!k.g.length||k.spn)&&!k.hive)t.ang=t.sa;if(k.stealth){if(t.blk>0){t.blk-=dt;t.sl-=dt}else if(t.fired||(!k.cloak&&Math.hypot(t.vx,t.vy)*VK>.15)){t.sl=((t.fired&&k.shw)||k.stl||STEALTH)*.06;t.slm=t.sl}else if(t.sl>0)t.sl-=dt;t.fired=0}
  for(let i=0;i<t.gr.length;i++)if(t.gr[i])t.gr[i]=t.gr[i]<.03?0:t.gr[i]*Math.pow(k.dur?.93:.8,dt);
  if(t.sp>0)t.sp-=dt;regen(t,s,dt);t.vx*=f;t.vy*=f;const kd=(1-f)*9/f; /* distance per frame matches a 60fps frame exactly at any frame time (kd is 1 at dt=1) */ t.x=t.ent?t.x+t.vx*kd:Math.max(0,Math.min(WS,t.x+t.vx*kd));t.y=t.ent?t.y+t.vy*kd:Math.max(0,Math.min(WS,t.y+t.vy*kd));
  if(!t.cln)for(const w of wn(t.x,t.y)){const px=Math.max(w[0],Math.min(w[0]+w[2],t.x)),py=Math.max(w[1],Math.min(w[1]+w[3],t.y)),dx=t.x-px,dy=t.y-py,d=Math.hypot(dx,dy);if(d<t.r){if(d>0){t.x+=dx/d*(t.r-d);t.y+=dy/d*(t.r-d)}else t.y-=t.r}}
  zonePush(t)}
 for(const s of shapes){if(s.fi>0)s.fi-=dt;if(s.dr&&s.fi<=0)droneAI(s,dt);const e=1-Math.pow(s.dr?.9:.96,dt);s.vx+=(s.dx-s.vx)*e;s.vy+=(s.dy-s.vy)*e;s.va+=(s.da-s.va)*e;s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.va*dt;
  if(s.x<0||s.x>WS){s.x=Math.max(0,Math.min(WS,s.x));s.vx*=-1;s.dx*=-1}if(s.y<0||s.y>WS){s.y=Math.max(0,Math.min(WS,s.y));s.vy*=-1;s.dy*=-1}
  for(const w of wn(s.x,s.y)){const px=Math.max(w[0],Math.min(w[0]+w[2],s.x)),py=Math.max(w[1],Math.min(w[1]+w[3],s.y)),dx=s.x-px,dy=s.y-py;if(dx*dx+dy*dy>=s.r*s.r)continue;const d=Math.hypot(dx,dy);{const nx=d>0?dx/d:0,ny=d>0?dy/d:-1;s.x+=nx*(s.r-d);s.y+=ny*(s.r-d);const vn=s.vx*nx+s.vy*ny;if(vn<0){s.vx-=2*vn*nx;s.vy-=2*vn*ny}const dn=s.dx*nx+s.dy*ny;if(dn<0){s.dx-=2*dn*nx;s.dy-=2*dn*ny}}}}
 shead.fill(-1);if(snext.length<shapes.length)snext=new Int32Array(shapes.length*2);for(let i=0;i<shapes.length;i++){const c=gcl(shapes[i].y)*GN+gcl(shapes[i].x);snext[i]=shead[c];shead[c]=i}
 // Drone Maker drones are bodies too (food is solid to them like it is to bullets: they stop on it and keep chewing): they hit any food or enemy drone they touch, not just their target (food hurts a drone for DRFOOD HP per frame)
 for(let j=0;j<shapes.length;j++){const s=shapes[j];if(!s.pw||s.hp<=0||s.fi>0)continue;const o=s.own,cx=gcl(s.x),cy=gcl(s.y);
  for(let gx=Math.max(0,cx-1);gx<=Math.min(GN-1,cx+1);gx++)for(let gy=Math.max(0,cy-1);gy<=Math.min(GN-1,cy+1);gy++)for(let i=shead[gy*GN+gx];i>=0;i=snext[i]){const f=shapes[i];if(f===s||f.hp<=0||f.fi>0||s.hp<=0)continue;
   if(Math.hypot(f.x-s.x,f.y-s.y)>=s.r+f.r)continue;
   if(f.dr&&f.own){if(f.own===o||ally(f.own,o)||(f.pw&&i<j))continue;const k=HIT*dt;s.hp-=f.bd*k;f.hp-=s.bd*k}
   else{const dd=Math.min(s.bd*HIT*dt,f.hp),m=f.r*f.r/150,l=Math.hypot(f.x-s.x,f.y-s.y)||1,F=dd*.05/m;f.hp-=dd;s.hp-=DRFOOD*dt;f.vx+=(f.x-s.x)/l*F;f.vy+=(f.y-s.y)/l*F;if(f.hp>0){const nx=(s.x-f.x)/l,ny=(s.y-f.y)/l,ov=s.r+f.r-l;s.x+=nx*ov;s.y+=ny*ov;const vn=s.vx*nx+s.vy*ny;if(vn<0){s.vx-=vn*nx;s.vy-=vn*ny}}if(f.hp<=0)gain(o,f.xp)}}}
 // bullets are bodies: they stop on contact and move their own HP into damage until one side dies. Mines are bullets that stop after a set distance.
 for(const b of bullets){if(b.dead){b.fd+=dt;b.x+=b.vx*dt*.3;b.y+=b.vy*dt*.3;continue}if(b.dl>0){b.dl-=dt;if(b.dl<=0&&b.ox!==undefined){b.x=b.o.x+b.ox;b.y=b.o.y+b.oy}continue}
  b.st=0;if(b.cv)curveStep(b,dt);else{b.x+=b.vx*dt;b.y+=b.vy*dt}b.life-=dt;if(b.mine)b.a+=.00145*dt;
  if(b.mul){b.td+=Math.hypot(b.vx,b.vy)*dt;if(b.td>=b.nx&&b.life>0&&b.r>1.2){const m=b.mul,s0=Math.atan2(b.vy,b.vx),v=Math.hypot(b.vx,b.vy),hp0=b.hp,l0=b.life;b.life=0;b.hp=0;for(const sg of[-1,1]){const A=s0+sg*m.sp;bullets.push({x:b.x,y:b.y,vx:Math.cos(A)*v,vy:Math.sin(A)*v,r:b.r*m.s,u:b.u,dmg:b.dmg*m.k,hp:hp0*m.k,life:l0,o:b.o,sp:null,rm:b.rm,a:A,mul:m,td:b.td,gp:b.gp,nx:b.nx+b.gp})}}}
  if(b.mine&&!b.still){const sp0=Math.hypot(b.vx,b.vy);b.dist+=sp0*dt;if(b.sl||b.dist>=b.maxd-sp0*9){b.sl=1;const fr=Math.pow(.9,dt);b.vx*=fr;b.vy*=fr;if(Math.hypot(b.vx,b.vy)<.06){b.still=1;b.vx=b.vy=0}}}
  for(const w of wn(b.x,b.y))if(b.x>w[0]-b.r&&b.x<w[0]+w[2]+b.r&&b.y>w[1]-b.r&&b.y<w[1]+w[3]+b.r){b.hp=0;b.life=0}
  if(TEAMS){const z=zoneAt(b.x,b.y);if(z&&z!==(b.o.tm||0)&&!b.o.cln){b.hp=0;b.life=0}} // enemy bullets die at a safe zone
  if(b.life>0){const cx=gcl(b.x),cy=gcl(b.y);hitS:for(let gx=Math.max(0,cx-1);gx<=Math.min(GN-1,cx+1);gx++)for(let gy=Math.max(0,cy-1);gy<=Math.min(GN-1,cy+1);gy++)for(let i=shead[gy*GN+gx];i>=0;i=snext[i]){const s=shapes[i];
   if(s.hp>0&&s.fi<=0&&!(s.own&&(s.own===b.o||ally(s.own,b.o)))&&Math.hypot(s.x-b.x,s.y-b.y)<s.r+b.r){stick(b,dt);const dd=Math.min(b.dmg*HIT*dt,s.hp,b.hp),m=s.r*s.r/150,l=Math.hypot(b.vx,b.vy)||1,F=dd*.05/m;s.hp-=dd;b.hp-=dd;s.vx+=b.vx/l*F;s.vy+=b.vy/l*F;if(b.hp<=0)b.life=0;if(s.hp<=0)gain(b.o,s.xp);break hitS}}}
  let shd=0;if(b.life>0)for(const t of tanks){if(t!==b.o&&t.sp<=0&&t.shp>0&&!ally(t,b.o)&&shHit(t,b.x,b.y,b.r)){shd=1;stick(b,dt);const dd=Math.min(b.dmg*HIT*dt,t.shp,b.hp);shHurt(t,dd);b.hp-=dd;if(b.mine)b.hp-=S(t).bd*BODY*dt;if(b.hp<=0)b.life=0;break}} // ram shield soaks the bullet
  if(b.life>0&&!shd)for(const t of tanks){if(t!==b.o&&t.sp<=0&&!ally(t,b.o)&&Math.hypot(t.x-b.x,t.y-b.y)<t.r+b.r){stick(b,dt);const dd=Math.min(b.dmg*HIT*dt,t.hp,b.hp);hurt(t,dd);b.hp-=dd;if(b.mine)b.hp-=S(t).bd*BODY*dt;if(b.hp<=0)b.life=0;if(t.hp<=0)kill(t,b.o);break}}}
 bhead.fill(-1);if(bnext.length<bullets.length)bnext=new Int32Array(bullets.length*2);for(let i=0;i<bullets.length;i++){const a=bullets[i];if(a.life>0&&!(a.dl>0)){const c=gcl(a.y)*GN+gcl(a.x);bnext[i]=bhead[c];bhead[c]=i}}
 for(let i=0;i<bullets.length;i++){const a=bullets[i];if(a.life<=0||a.dl>0)continue;const cx=gcl(a.x),cy=gcl(a.y);
  pairs:for(let gx=Math.max(0,cx-1);gx<=Math.min(GN-1,cx+1);gx++)for(let gy=Math.max(0,cy-1);gy<=Math.min(GN-1,cy+1);gy++)for(let j=bhead[gy*GN+gx];j>=0;j=bnext[j]){if(j<=i)continue;const b=bullets[j];if(b.life<=0||b.dl>0||a.o===b.o||ally(a.o,b.o))continue;
   if(Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r){stick(a,dt);stick(b,dt);const k=HIT*dt;a.hp-=b.dmg*k;b.hp-=a.dmg*k;if(a.hp<=0)a.life=0;if(b.hp<=0)b.life=0;if(a.life<=0)break pairs}}}
 for(const b of bullets)if(b.life<=0&&!b.dead){b.dead=true;b.fd=0;popSnd(b.x,b.y);
  if(b.sp){const q=b.sp,a0=Math.atan2(b.vy,b.vx);for(let i=0;i<q.n;i++){const sk=b.sk||{d:1,h:1,v:1},e0=q.list?q.list[i]:q,e={...e0,bs:e0.bs*sk.v,dmg:e0.dmg*sk.d,bhp:e0.bhp*sk.h},A=q.rnd?Math.random()*TAU:q.list?a0+e.da:q.grp?a0+Math.floor(i/q.grp)*TAU/(q.n/q.grp):q.ring?a0+i*TAU/q.n:a0+(q.n>1?(i/(q.n-1)*2-1)*q.spr:0),nb={x:b.x,y:b.y,vx:Math.cos(A)*e.bs,vy:Math.sin(A)*e.bs,r:e.bw*b.u/2,u:b.u,dmg:e.dmg,hp:e.bhp,life:e.rng*(b.rm||1)/e.bs,o:b.o,sp:null,a:A,dl:(e.dl||0)*.06};if(q.mine){nb.mine=1;nb.dist=0;nb.maxd=q.rng*(b.rm||1);nb.life=1e9}if(q.cv){const PT=[[95,75,1],[42,36,1],[80,70,-1],[22,28,-1]],pt0=PT[q.cv===2?i%4:(i%2?0:1)],sd=pt0[2],Ln=pt0[0]*(b.rm||1),R=pt0[1]*(b.rm||1),c=Math.cos(A),s=Math.sin(A),pt=(u,v)=>{v*=sd;return[b.x+c*u-s*v,b.y+s*u+c*v]},P=[pt(0,0),pt(Ln,0)];for(let k=1;k<=8;k++){const t=k/8*Math.PI/2;P.push(pt(Ln+Math.sin(t)*R,R-Math.cos(t)*R))}P.push(pt(Ln+R,R*1.2));P.push(pt(Ln*.5+R*.4,R*1.4));P.push(pt(0,R*.5));P.push(pt(0,0));const D=[0];for(let k=1;k<P.length;k++)D.push(D[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));nb.cv={P,D,L:D[D.length-1],s:0,i:0,sp:e.bs};nb.life=nb.cv.L/e.bs+.2}bullets.push(nb)}if(q.mine){const m=bullets.filter(x=>x.o===b.o&&x.mine&&!x.dead),mx=CL[b.o.cls].mx||8;while(m.length>mx)m.shift().life=0}}}
 bullets=bullets.filter(b=>!b.dead||b.fd<FADE);
 // body bumps, damage per frame = body damage x BODY
 for(const t of tanks){const cx=gcl(t.x),cy=gcl(t.y);bump:for(let gx=Math.max(0,cx-1);gx<=Math.min(GN-1,cx+1);gx++)for(let gy=Math.max(0,cy-1);gy<=Math.min(GN-1,cy+1);gy++)for(let i=shead[gy*GN+gx];i>=0;i=snext[i]){const s=shapes[i];const dx=t.x-s.x,dy=t.y-s.y,d=Math.hypot(dx,dy),m=t.r+s.r;if(d<m&&d>0&&s.fi<=0&&s.own!==t&&!(s.dr&&t.boss&&(!s.own||s.own.boss))&&!ally(t,s.own)&&!(s.dr&&zoneAt(t.x,t.y)&&zoneAt(t.x,t.y)!==(s.own?s.own.tm||0:0))){const p=(m-d)/d*.5;t.x+=dx*p;t.y+=dy*p;s.x-=dx*p;s.y-=dy*p;s.hp-=t.sp>0?0:S(t).bd*BODY*dt;hurt(t,s.bd*BODY*dt);if(s.hp<=0)gain(t,s.xp);if(t.hp<=0){kill(t,s.own||null);break bump}}}}
 for(let i=0;i<tanks.length;i++)for(let j=i+1;j<tanks.length;j++){const a=tanks[i],b=tanks[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy),m=a.r+b.r;if(d<m&&d>0){const p=(m-d)/d,wa=a.cls==='hive'?0:b.cls==='hive'?1:.5,wb=a.cls==='hive'&&b.cls==='hive'?0:1-wa;a.x+=dx*p*wa;a.y+=dy*p*wa;b.x-=dx*p*wb;b.y-=dy*p*wb;if(ally(a,b))continue;const ba=a.sp>0?0:S(a).bd*BODY*dt,bb=b.sp>0?0:S(b).bd*BODY*dt;hurt(b,ba);hurt(a,bb);if(b.hp<=0)kill(b,a);else if(a.hp<=0)kill(a,b)}}
 shieldBump(dt);
 for(const t of tanks)if(RING&&!CL[t.cls].g.length){const dm=S(t).bd*BODY*dt,rr=t.r+16*t.r/CL[t.cls].r;
  for(const s of shapes)if(s.hp>0){const ex=s.x-t.x,ey=s.y-t.y,ed=Math.hypot(ex,ey)||1;if(ed<rr+s.r){s.hp-=dm;s.vx+=ex/ed*.08*dt;s.vy+=ey/ed*.08*dt;if(s.hp<=0)gain(t,s.xp)}}
  for(const o of tanks)if(o!==t&&!o.dead&&!ally(o,t)&&Math.hypot(o.x-t.x,o.y-t.y)<rr+o.r){hurt(o,dm);if(o.hp<=0)kill(o,t)}}
 for(const s of shapes)if(s.hp<=0){burst(s.x,s.y,s.col,s.dr?5:7,s.r*.6,1);popSnd(s.x,s.y)}
 shapes=shapes.filter(s=>s.hp>0);fillShapes();updFX(dt);
}

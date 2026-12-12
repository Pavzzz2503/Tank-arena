/* AI: bot behavior (ai = old, unused; ai2 = active) */
function ai(t,dt){const k=CL[t.cls],melee=!k.g.length||k.spn,rg=((k.g[0]&&k.g[0].rng)||k.rng)*.85;
 let tg=null,bd=520;
 if(t.hp>t.mhp*.35)for(const o of tanks){if(o===t||o.sp>0||(CL[o.cls].stealth&&o.sl<=0))continue;const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd){bd=d;tg=o}}
 if(!tg){bd=700;for(const s of shapes){if(s.ty>2&&t.lvl<8)continue;const d=Math.hypot(s.x-t.x,s.y-t.y);if(d<bd){bd=d;tg=s}}}
 let mx=0,my=0;
 if(tg){const dx=tg.x-t.x,dy=tg.y-t.y,d=Math.hypot(dx,dy)||1,keep=melee?0:tg.n?100:Math.min(260,rg*.7);t.ang=Math.atan2(dy,dx);
  const q=d>keep?1:d<keep-80?-.6:0;mx=dx/d*q;my=dy/d*q;
  if(!tg.n&&!melee){mx+=-dy/d*.5;my+=dx/d*.5}
  if(!melee&&d<rg)fire(t)}
 else{t.wa+=rand(-.1,.1);if(t.x<150||t.x>WS-150||t.y<150||t.y>WS-150)t.wa=Math.atan2(WS/2-t.y,WS/2-t.x);mx=Math.cos(t.wa);my=Math.sin(t.wa)}
 move(t,mx,my,dt)}


/* Line of sight for bullets: bots "see" through walls (top-down) but only shoot when a bullet can get through. */
function wseg(x1,y1,x2,y2,pad){ // only the walls near a segment (from the wall grid); long segments or fat tanks fall back to every wall
 if(pad>140)return WL;const g=v=>Math.max(0,Math.min(WGN-1,(v/WC)|0)),ax=g(Math.min(x1,x2)-pad),bx=g(Math.max(x1,x2)+pad),ay=g(Math.min(y1,y2)-pad),by=g(Math.max(y1,y2)+pad);
 if(ax===bx&&ay===by)return WGR[ay*WGN+ax];if((bx-ax+1)*(by-ay+1)>20)return WL;
 const o=[];for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++)for(const w of WGR[y*WGN+x])o.push(w);return o}
function losBlocked(x1,y1,x2,y2,pad){const dx=x2-x1,dy=y2-y1;
 for(const w of wseg(x1,y1,x2,y2,pad)){const a=w[0]-pad,b=w[1]-pad,c=w[0]+w[2]+pad,d=w[1]+w[3]+pad;
  if(Math.max(x1,x2)<a||Math.min(x1,x2)>c||Math.max(y1,y2)<b||Math.min(y1,y2)>d)continue;
  let t0=0,t1=1;
  if(dx===0){if(x1<a||x1>c)continue}else{let u=(a-x1)/dx,v=(c-x1)/dx;if(u>v){const q=u;u=v;v=q}t0=Math.max(t0,u);t1=Math.min(t1,v)}
  if(dy===0){if(y1<b||y1>d)continue}else{let u=(b-y1)/dy,v=(d-y1)/dy;if(u>v){const q=u;u=v;v=q}t0=Math.max(t0,u);t1=Math.min(t1,v)}
  if(t0<=t1)return true}
 return false}
function inWall(x,y,pad){for(const w of wn(x,y))if(x>w[0]-pad&&x<w[0]+w[2]+pad&&y>w[1]-pad&&y<w[1]+w[3]+pad)return true;return false}
/* Wall between a bot and its target: step sideways (left or right of the line to the target) until the wall is no longer in the way.
   It keeps one side, flips only when a wall or the map edge blocks that side, and backs away if boxed in on both sides. */
function strafe(t,tg,dt){
 const dx=tg.x-t.x,dy=tg.y-t.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 if(!t.sv){const sd=Math.random()<.5?1:-1;t.sv=[-uy*sd,ux*sd];t.ssl=0} // sideways direction fixed when the wall first blocks the view, so it slides along the wall instead of circling the target
 if(t.ssl>0)t.ssl-=dt;
 const look=t.r+55,bad=sg=>{const x=t.x+t.sv[0]*sg*look,y=t.y+t.sv[1]*sg*look;return x<90||y<90||x>WS-90||y>WS-90||inWall(x,y,t.r+6)};
 if(bad(1)){
  if(!bad(-1)){if(t.ssl<=0){t.sv=[-t.sv[0],-t.sv[1]];t.ssl=40}}
  else return[-ux*.8,-uy*.8]} // boxed in on both sides: back off
 return[t.sv[0]+ux*.08,t.sv[1]+uy*.08]}
/* Ambusher (Shuriken): stand perfectly still (stealth) until an enemy tank is within 80px, chase and kill it, then run away and wait again; when hit it fights back for a few seconds */
const AMB_R=80;
function ambush(t,dt,rp){
 const hf=t.hp/t.mhp;if(t.ah===undefined)t.ah=t.hp;if(t.hp<t.ah-.01)t.prv=300;t.ah=t.hp;if(t.prv>0)t.prv-=dt;
 let nt=null,nd=1e9;
 for(const o of tanks){if(o===t||o.sp>0||o.dead||ally(t,o)||(CL[o.cls].stealth&&o.sl<=0))continue;if(TEAMS){const z=zoneAt(o.x,o.y);if(z&&z!==t.tm)continue}const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<nd){nd=d;nt=o}}
 const gone=o=>!o||o.dead||o.hp<=0||o.sp>0||!tanks.includes(o);
 const runFrom=(x,y,n)=>{const dx=t.x-x,dy=t.y-y,d=Math.hypot(dx,dy)||1;t.rx=dx/d;t.ry=dy/d;t.rn=n;t.ast=2;t.hg=null};
 if(!t.ast)t.ast=0;
 if(t.ast===0&&nt&&(nd<AMB_R||(t.prv>0&&nd<rp.tr))){t.ast=1;t.hg=nt}
 let mx=0,my=0;
 if(t.ast===1){
  const g=t.hg;
  if(gone(g)){runFrom(g?g.x:t.x-1,g?g.y:t.y,rand(130,210))}
  else if(hf<rp.fl)runFrom(g.x,g.y,rand(160,240));
  else{const dx=g.x-t.x,dy=g.y-t.y,d=Math.hypot(dx,dy)||1;
   if(d>280&&!(t.prv>0))runFrom(g.x,g.y,rand(60,110)); // it got away, don't chase forever
   else{if(nt&&nd<d-30)t.hg=nt;mx=dx/d;my=dy/d}}}
 if(t.ast===2){
  t.rn-=dt;t.rx+=rand(-.05,.05);t.ry+=rand(-.05,.05);mx=t.rx;my=t.ry;
  if(t.x<250||t.x>WS-250||t.y<250||t.y>WS-250){mx+=(WS/2-t.x)/WS*3;my+=(WS/2-t.y)/WS*3}
  if(t.rn<=0){t.ast=0;t.prv=0}}
 {const zp=zpush(t);mx+=zp[0];my+=zp[1]}
 move(t,mx,my,dt)}
function ai2(t,dt){const rp0=roleOf(t.cls);if(rp0.am)return ambush(t,dt,rp0);const k=CL[t.cls],rp=roleOf(t.cls),gs=k.g.filter(g=>!g.cos&&!g.tur),melee=!gs.length||!!k.ram,rm=1+.005*(t.r-k.r)/GROW,gR=!gs.length?0:Math.max(...gs.map(g=>(g.rng||k.rng)+(g.mine?45:0)))*rm,mineOnly=!melee&&gs.every(g=>g.mine);
 if((t.at=(t.at||0)-dt)<=0){t.at=rand(35,100);t.ae=Math.random()<.45?rand(-.22,.22)*rp.tk:0;t.zz=Math.random()<.5?1:-1;t.dg=Math.random()<.65;t.sf=Math.random()<.15}
 const hf=t.hp/t.mhp;t.run=hf<rp.fl||(t.run&&hf<rp.fl+.12);
 let nt=null,nd=rp.tr;
 for(const o of tanks){if(o===t||o.sp>0||ally(t,o)||(CL[o.cls].stealth&&o.sl<=0))continue;if(TEAMS){const z=zoneAt(o.x,o.y);if(z&&z!==t.tm)continue}const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<nd&&!(MZ&&cd(t,o.x,o.y)>8&&losBlocked(t.x,t.y,o.x,o.y,t.r-2))){nd=d;nt=o}}
 if(t.sv&&t.stg&&t.stg.hp>0&&!t.stg.dead&&!(t.stg.sp>0)&&nt!==t.stg){const sd=Math.hypot(t.stg.x-t.x,t.stg.y-t.y);if(sd<rp.tr*3){nt=t.stg;nd=sd}} // keep the target while sliding along a wall to get a clear view
 /* team mode: a hurt bot with its safe zone close by retreats into it and rests until healed */
 if(TEAMS&&t.tm){const dz=zoneDist(t,t.tm);t.rt=(hf<Math.max(.3,rp.me?.7:rp.fl+.1)&&dz<RTDIST)||(t.rt&&hf<RTHI&&dz<RTDIST+300)}else t.rt=false;
 const flee=t.run&&nt&&!t.rt;
 /* Suppressor: once the fire meter is empty it backs off until the meter is mostly refilled */
 if(rp.sup){if(t.lk)t.sdry=true;else if(t.sdry&&(t.fb||0)>=(CL[t.cls].fbb?.999:.6))t.sdry=false}const dry=rp.sup&&t.sdry&&!flee&&!t.rt;
 if(CL[t.cls].md&&(t.hp<t.mhp*.3||flee||t.rt))t.atkT=10; // Summoner bots: wall of drones while fleeing/retreating or under 30% HP
 /* melee: only fights when healthy (>70%), last resort >40% when cornered; otherwise rests away from food and enemies */
 const heal=rp.me&&!flee&&!t.rt&&hf<.7&&!(hf>.4&&nt&&nd<160);
 let tg=(t.run||heal||t.rt||dry)?null:nt;
 if(rp.sup&&tg&&t.sf&&!dry){let bd=300,fs=null;for(const s of shapes){if(s.fi>0||s.dr||s.ty>2)continue;const d=Math.hypot(s.x-t.x,s.y-t.y);if(d<bd){bd=d;fs=s}}if(fs)tg=fs} // now and then it still chews on food that is right beside it
 if(!tg&&!flee&&!heal&&!t.rt&&!dry){let bd=700; // team mode: food far from the center is skipped unless it is right next to us, so bots drift to the middle where the good food is
 for(const s of shapes){if(s.fi>0||(s.dr&&s.own&&(s.own===t||ally(s.own,t)))||(s.ty>2&&t.lvl<8)||(rp.sup&&s.ty<=1&&(((s.x*131+s.y*71)|0)&3)!==0)||(TEAMS&&zoneAt(s.x,s.y)&&zoneAt(s.x,s.y)!==t.tm))continue;const d=Math.hypot(s.x-t.x,s.y-t.y);if(TEAMS&&t.cr&&d>250&&Math.hypot(s.x-WS/2,s.y-WS/2)>GATH+700)continue;if(d<bd&&!(MZ&&cd(t,s.x,s.y)>5&&losBlocked(t.x,t.y,s.x,s.y,t.r-2))){bd=d;tg=s}}}
 const aim=(o,isT)=>{const d=Math.hypot(o.x-t.x,o.y-t.y)||1;let px=o.x,py=o.y;if(isT){const tt=Math.min(40,d/(S(t).bs||3))*.7;px+=o.vx*VK*tt;py+=o.vy*VK*tt}t.ang=turnToward(t.ang,Math.atan2(py-t.y,px-t.x)+t.ae*(isT?1+d/400:.35),dt);return d}; // limited here so shots follow the barrel, not the wished-for angle
 let mx=0,my=0;
 if(t.rt){/* retreat: run to the nearest safe spot inside our zone, keep shooting whoever is in range, stand still to heal */
  const q=zonePoint(t,t.tm),dx=q.x-t.x,dy=q.y-t.y,d=Math.hypot(dx,dy);
  if(d>25){const nv=MZ?navDir(t,q.x,q.y):[dx/d,dy/d];mx=nv[0];my=nv[1]}
  if(nt){const e=aim(nt,true);if((!melee||k.ram)&&e<gR&&!losBlocked(t.x,t.y,nt.x,nt.y,8))fire(t,e)}}
 else if(flee){const d=aim(nt,true),dx=t.x-nt.x,dy=t.y-nt.y;mx=dx/d-dy/d*t.zz*.6;my=dy/d+dx/d*t.zz*.6;if(MZ&&losBlocked(t.x,t.y,t.x+mx*170,t.y+my*170,t.r-2)){const w=mzWander(t,dt);mx=w[0];my=w[1]}if((!melee||k.ram)&&(rp.fs||d<gR)&&!losBlocked(t.x,t.y,nt.x,nt.y,8))fire(t,d)}
 else if(dry){/* empty meter: back away from every enemy tank, no shooting, so the meter can refill */
  for(const o of tanks){if(o===t||o.sp>0||ally(t,o))continue;const dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy)||1;if(d<750){const w=(750-d)/750*2+.3;mx+=dx/d*w;my+=dy/d*w}}
  if(t.x<150||t.x>WS-150||t.y<150||t.y>WS-150){mx+=(WS/2-t.x)/WS*3;my+=(WS/2-t.y)/WS*3}}
 else if(heal){/* rest: drift away from enemies and food, otherwise stand still so HP can regen */
  if(nt){const d=Math.hypot(nt.x-t.x,nt.y-t.y)||1;if(d<320){mx=(t.x-nt.x)/d-(t.y-nt.y)/d*t.zz*.5;my=(t.y-nt.y)/d+(t.x-nt.x)/d*t.zz*.5}}
  for(const s of shapes){if(s.fi>0)continue;const dx=t.x-s.x,dy=t.y-s.y,d=Math.hypot(dx,dy)||1;if(d<s.r+t.r+130){mx+=dx/d*1.2;my+=dy/d*1.2}}
  if(t.x<150||t.x>WS-150||t.y<150||t.y>WS-150){mx+=(WS/2-t.x)/WS*3;my+=(WS/2-t.y)/WS*3}}
 else if(tg){const isT=!tg.n,d=aim(tg,isT),dx=tg.x-t.x,dy=tg.y-t.y,
   push=isT&&rp.chg&&tg.hp<tg.mhp*rp.chg,
   keep=melee?0:mineOnly?gR*.6:push?50:isT?Math.min(rp.kp,gR*.8):Math.max(150,Math.min(110,gR*.7)),
   q=d>keep+30?1:d<keep-30?-.8:.1;
  mx=dx/d*q;my=dy/d*q;
  const blocked=MZ?losBlocked(t.x,t.y,tg.x,tg.y,t.r-2):!mineOnly&&(melee?d<500:d<gR+120||t.sv)&&losBlocked(t.x,t.y,tg.x,tg.y,10);
  if(blocked){t.sfT=12;t.stg=tg}
  if(MZ){if(blocked){const nv=navDir(t,tg.x,tg.y);mx=nv[0];my=nv[1]}}else if(blocked||t.sfT>0){t.sfT-=dt;const sv=(blocked&&arenaNav(t,tg.x,tg.y))||strafe(t,tg,dt);mx=sv[0];my=sv[1]} // a few frames of extra strafing after the view clears stops it jittering at the corner
  else t.sv=null;
  if(isT&&rp.hr&&!push&&!blocked){if((t.hrt=(t.hrt||0)-dt)<=0){t.hrp=!t.hrp;t.hrt=t.hrp?rand(50,80):rand(100,160)}if(t.hrp){mx=-dx/d;my=-dy/d}}
  if(isT&&!blocked){const z=t.zz*rp.zg;mx+=-dy/d*z;my+=dx/d*z}
  if(isT&&rp.sw&&!melee){t.sw=(t.sw||0)+dt*.3;t.ang+=Math.sin(t.sw)*.22}
  if(!melee&&d<gR&&(!blocked||mineOnly))fire(t,d)}
 else if(MZ){const w=mzWander(t,dt);mx=w[0];my=w[1]}
 else{t.wa+=rand(-.1,.1);if(t.x<150||t.x>WS-150||t.y<150||t.y>WS-150||(TEAMS&&t.cr&&Math.hypot(WS/2-t.x,WS/2-t.y)>GATH))t.wa=Math.atan2(WS/2-t.y,WS/2-t.x);mx=Math.cos(t.wa);my=Math.sin(t.wa)} // team mode: wander near the center, that's where the food is
 if(t.dg)for(const b of bullets){if(b.o===t||b.mine||b.dead)continue;const rx=t.x-b.x,ry=t.y-b.y;if(Math.abs(rx)<110&&Math.abs(ry)<110&&b.vx*rx+b.vy*ry>0){const bl=Math.hypot(b.vx,b.vy)||1,px=-b.vy/bl,py=b.vx/bl,sg=Math.sign(rx*px+ry*py)||1;mx+=px*sg*1.1;my+=py*sg*1.1;break}}
 {const zp=zpush(t);mx+=zp[0];my+=zp[1]}
 move(t,mx,my,dt)}

/* Bots turn their aim at most BOT_TURN degrees per second toward where the AI wants to point (smooth, human-like tracking). */
function turnToward(cur,des,dt){if(cur===undefined||isNaN(cur))return des;let d=des-cur;d=Math.atan2(Math.sin(d),Math.cos(d));const m=BOT_TURN*Math.PI/180/60*dt;return cur+Math.max(-m,Math.min(m,d))}
function limitTurn(t,pa,dt){t.ang=turnToward(pa,t.ang,dt)}

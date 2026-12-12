/* WEAPONS: fire() and pellets() - how guns shoot */
/* RECOIL: a gun's kick. An explicit rc on the gun or class always wins (Heavy, Minigun, Speedster ...). Otherwise it grows with the size of the bullet (width squared)
   and the square root of its damage, so a cannon kicks harder than a Basic gun (RCBASE). It never goes below RCBASE. Pellet guns add up their pellets. Bosses keep RCBASE.
   The result is split over the guns that really shoot (n), so the total stays the same however many guns share the shot. */
const RCBASE=.5,RCMAX=6;
function gunRecoil(k,gg,n,boss){if(gg.rc!==undefined)return gg.rc;if(k.dur)return k.rc;if(k.rc!==RCBASE||boss)return k.rc/n;
 const dm=Math.sqrt(k.dmg*(gg.dm||1)/20),wt=gg.pel?Math.pow(gg.pel.n*Math.pow(gg.pel.w/25,2),.8)*dm:Math.pow((gg.w||k.bw)/25,2)*dm;
 return RCBASE*Math.min(RCMAX,Math.max(1,wt))/n}
function fire(t,dist){fire1(t,dist);const k0=CL[t.cls];if(k0.dur)for(let n=0;n<5&&t.cd<=0&&!t.lk;n++)fire1(t,dist)} // fire-meter guns catch up on slow frames, so the stream stays even at any frame rate
function fire1(t,dist){const k0=CL[t.cls];if(k0.dur){if(t.fb===undefined)t.fb=1;if(t.lk)return;if(k0.fbb){if(!t.bst){if(t.fb<.999)return;t.bst=1}}t.fgo=3;t.fw=60} // Gatling: firing drains the fire meter; empty = locked until it refills a bit
 if(!(k0.md&&t.bot&&t.hp>=t.mhp*.3))t.atkT=10; // attacking = drones hold their shield formation (bot drone makers only do it when hurt)
 const sepOnly=t.cd>0&&!CL[t.cls].ind;if(sepOnly&&!CL[t.cls].g.some(g=>g.sep))return;const k=CL[t.cls],G=k.g;if(!G.length)return; // sepOnly: the main reload is still running, but guns with their own reload (sep) may still fire
 const FI=G.map((x,j)=>j).filter(j=>!G[j].cos&&!G[j].drone&&!G[j].tur&&!G[j].sep),s=S(t),u=t.r/UNIT,ng=k.seq?Math.max(...G.map(x=>x.grp||0))+1:1,cur=k.seq?(sepOnly?-1:t.gi++%ng):0;if(!k.ind&&!sepOnly)t.cd=k.dur?9:s.rl/ng*(G[FI[0]]?.rlx||1); // Gatling: every gun cycles at a fixed 150ms, the Reload stat only refills its fire meter
 t.fired=1;
 [...G.keys()].sort((a,b)=>(G[b].lead?1:0)-(G[a].lead?1:0)).forEach(i=>{const gg=G[i];if(k.seq&&!gg.sep&&(gg.grp||0)!==cur)return;if(gg.cos||gg.drone||gg.tur)return;if(sepOnly&&!gg.sep)return;if(gg.sep){if((t.gc[i]||0)>0)return;t.gc[i]=gg.sep*.06*(s.rl/(k.rl*.06))} /* sep reload scales with the Reload upgrade, same as the main gun */else if(k.ind){if(k.dur){if(t.cd>0||i!==FI[(t.dnx||0)%FI.length])return;t.dnx=(t.dnx||0)+1;t.el=Math.min(4,Math.max(0,-t.cd));t.cd=(t.cd>-3?t.cd:0)+k.gr*.06/FI.length} /* strictly one gun after another: the per-gun reload (gr ms) split across the guns */ if(!k.dur&&(t.gc[i]||0)>0)return;t.gc[i]=k.dur?k.gr*.06:s.rl*(gg.rlx||1);if(gg.lead)G.forEach((q,j)=>{if(q.lag&&!((t.gc[j]||0)>0))t.gc[j]=q.lag*.06})}if(gg.pel){pellets(t,gg,s,u,k,i,FI.length);return}
  const L=t.r*(gg.ln||k.ln)*(gg.ml||1),A=t.ang+gg.a*RAD+rand(-1,1)*(k.spr??SPREAD),c=Math.cos(A),n=Math.sin(A),o=gg.o||0,fk=k.fbb?Math.max(0,1-(t.fb??1)):0,/* Plasma: the emptier the fire meter, the stronger the bullet (k.fbb = max bonus) */bs=s.bs*(gg.bsm||1)*(k.spr?rand(.9,1.1):1)*(1+fk*(k.fbb?k.fbb.s:0)),rm=1+.005*(t.r-k.r)/GROW,rng=(gg.rng||k.rng)*rm*(1+fk*(k.fbb?k.fbb.r:0));
  const b={x:t.x+c*L-n*o*u,y:t.y+n*L+c*o*u,vx:c*bs,vy:n*bs,r:(gg.w||k.bw)*u/2,u,dmg:s.dmg*(gg.dm||1)*(1+fk*(k.fbb?k.fbb.d:0)),hp:s.bhp*(gg.hm||1)*(1+fk*(k.fbb?k.fbb.h:0)),life:rng/bs,o:t,sp:k.sp,sk:{d:s.dmg/k.dmg,h:s.bhp/k.bhp,v:s.bs/k.bs},rm,a:A,mul:gg.mul,td:0,gp:gg.mul?gg.mul.gap*rm:0,nx:gg.mul?gg.mul.gap*rm:0};
  if(gg.cv)curveBullet(b,t,gg,rng,bs);
  if(gg.mine){b.mine=1;b.mt=gg.mt||0;b.dist=0;b.maxd=rng;b.life=1e9;const m=bullets.filter(x=>x.o===t&&x.mine&&!x.dead&&(x.mt||0)===(gg.mt||0));while(m.length>=(gg.mcap||k.mx||8))m.shift().life=0} // mcap/mt: a mine layer can have its own limit, counted among mines of the same type (mt)
  const rcv=gunRecoil(k,gg,FI.length,t.boss);
  if(k.dur&&t.el){b.x+=b.vx*t.el;b.y+=b.vy*t.el;b.life-=t.el}bullets.push(b);t.gr[i]=1;t.vx-=c*rcv;t.vy-=n*rcv})}
/* TURRETS (Auto Gunner family, Tri Bot): a turret gun ignores where the tank aims. Each one picks the nearest enemy tank or shape in range (re-checked every few frames),
   turns towards it at TURSPD radians per frame and fires on its own reload. With no target it swings back to its home direction (a = angle from the tank's front).
   Optional per turret: arc = width in radians it can aim in around its home direction (none = all the way round), mx = how far from the centre it sits (fraction of the radius).
   In the Maze a turret needs a clear line of sight. */
const TURSPD=.16,TURRC=.08,TURSEE=0; // TURSEE = how close (px) a turret can still see a hidden stealth tank; 0 = never, the same rule the bots follow // TURRC = kick of a turret shot, the same for every class (it used to scale with the class's own gun recoil, so Chimera's turret kicked like a cannon)
function turretTick(t,dt){const k=CL[t.cls],G=k.g,s=S(t),um=i=>1+UP[i].c*t.st[i]/MAXPT, /* absolute turret stats (ad/ah/as/ar) still scale with the upgrades */ u=t.r/UNIT,rm=1+.005*(t.r-k.r)/GROW;if(!t.tz||t.tzc!==t.cls){t.tz=[];t.tzc=t.cls}
 G.forEach((gg,i)=>{if(!gg.tur)return;const rng=(gg.rng||k.rng)*rm,home=t.ang+(gg.a||0)*RAD,mr=(gg.mx||0)*t.r,ox=t.x+Math.cos(home)*mr,oy=t.y+Math.sin(home)*mr,half=gg.arc?gg.arc/2:0,
  m=t.tz[i]||(t.tz[i]={a:home,cd:(gg.ar!==undefined?gg.ar*.06*um(6):s.rl*(gg.rlx||1))*(i%3)/3,tn:0,tt:null});
  const ok=q=>q&&q.hp>0&&!(q.cls&&CL[q.cls].stealth&&q.sl<=0&&Math.hypot(q.x-t.x,q.y-t.y)>=TURSEE)&&Math.hypot(q.x-t.x,q.y-t.y)<rng+q.r*.5&&(!half||Math.abs(wrapA(Math.atan2(q.y-oy,q.x-ox)-home))<=half+.05)&&!(MZ&&losBlocked(ox,oy,q.x,q.y,0));
  if(!ok(m.tt)||(m.tn-=dt)<=0){m.tn=8;let bd=1e9,bt=null;
   for(const q of tanks)if(q!==t&&q.sp<=0&&!ally(t,q)){const d=Math.hypot(q.x-t.x,q.y-t.y);if(d<bd&&ok(q)){bd=d;bt=q}}
   for(const q of shapes)if(q.hp>0&&q.fi<=0&&!(q.own&&(q.own===t||ally(q.own,t)))){const d=Math.hypot(q.x-t.x,q.y-t.y);if(d<bd&&ok(q)){bd=d;bt=q}}
   m.tt=bt}
  let want=m.tt?Math.atan2(m.tt.y-oy,m.tt.x-ox):home;if(half)want=home+Math.max(-half,Math.min(half,wrapA(want-home)));
  m.a+=Math.max(-TURSPD*dt,Math.min(TURSPD*dt,wrapA(want-m.a)));if(half)m.a=home+Math.max(-half,Math.min(half,wrapA(m.a-home)));
  m.cd-=dt;if(m.tt&&m.cd<=0&&Math.abs(wrapA(want-m.a))<.12){m.cd=gg.ar!==undefined?gg.ar*.06*um(6):s.rl*(gg.rlx||1);
   const L=t.r*(gg.ln||k.ln)*(gg.ml||1),A=m.a+rand(-1,1)*SPREAD,c=Math.cos(A),n=Math.sin(A),bs=gg.as!==undefined?gg.as*um(3):s.bs*(gg.bsm||1);
   bullets.push({x:ox+c*L,y:oy+n*L,vx:c*bs,vy:n*bs,r:(gg.w||k.bw)*u/2,u,dmg:gg.ad!==undefined?gg.ad*um(2):s.dmg*(gg.dm||1),hp:gg.ah!==undefined?gg.ah*um(1):s.bhp*(gg.hm||1),life:rng/bs,o:t,sp:k.sp,sk:{d:s.dmg/k.dmg,h:s.bhp/k.bhp,v:s.bs/k.bs},rm,a:A,td:0});
   t.gr[i]=1;const rc=gg.rc!==undefined?gg.rc:TURRC;t.vx-=c*rc;t.vy-=n*rc}})}
function pellets(t,gg,s,u,k,i,nf){const L=t.r*(gg.ln||k.ln)*(gg.ml||1),rm=1+.005*(t.r-k.r)/GROW,q=gg.pel;
 for(let j=0;j<q.n;j++){const A=t.ang+gg.a*RAD+(q.rnd?rand(-q.spr,q.spr):q.n>1?(j/(q.n-1)*2-1)*q.spr:0)+(q.rnd?0:rand(-.04,.04)),c=Math.cos(A),n=Math.sin(A),bs=s.bs*rand(.85,1.15);
  const bd=q.bt?Math.floor(j/q.bt)*(q.gap||70)*.06:0;bullets.push({x:t.x+c*L,y:t.y+n*L,vx:c*bs,vy:n*bs,r:q.w*u/2,u,dmg:s.dmg*(gg.dm||1),hp:s.bhp*(gg.hm||1),life:(gg.rng||k.rng)*rm*rand(.85,1.1)/bs,o:t,sp:null,rm,a:A,dl:bd,ox:bd?c*L:undefined,oy:bd?n*L:undefined})}
 t.gr[i]=1;{const A0=t.ang+gg.a*RAD,rc=gunRecoil(k,gg,nf||1,t.boss);t.vx-=Math.cos(A0)*rc;t.vy-=Math.sin(A0)*rc}} // kicks back along the gun that fired, not always the tank's front

/* CURVED BULLETS (Epsilon): the bullet follows a spline that leaves the gun, swings out wide, loops round and comes back towards the front of the tank.
   The shape is stored as fractions of the range (x forward, y sideways). The range is the FARTHEST point of the curve from the tank, not the end of the path,
   and it scales with tank size like every other range (rng already includes that). cv: {m:-1 upper / 1 lower side, k:reach, ky:width} */
const CVP=[[.147,.182],[.288,.265],[.476,.334],[.646,.389],[.787,.409],[.879,.389],[.942,.329],[.971,.210],[.942,.118],[.888,.081],[.86,.02]];
function curveBullet(b,t,gg,rng,bs){
 const cv=gg.cv,m=cv.alt?(()=>{const mp=t.alk||(t.alk=new Map()),v=-(mp.get(gg)??cv.alt);mp.set(gg,v);return v})():(cv.m||1),c=Math.cos(t.ang),s=Math.sin(t.ang),dx=b.x-t.x,dy=b.y-t.y,M=[dx*c+dy*s,-dx*s+dy*c];
 let sh=CVP.map(([x,y])=>[x*(cv.k||1),m*y*(cv.ky||1)]);
 const far=Math.max(...sh.map(q=>Math.hypot(q[0],q[1])));sh=sh.map(q=>[q[0]/far*rng*(cv.k||1),q[1]/far*rng*(cv.k||1)]);
 const hd=gg.a*RAD,lead=[M[0]+Math.cos(hd)*rng*.07,M[1]+Math.sin(hd)*rng*.07];
 const ctl=[M,lead,...sh.filter(q=>q[0]>lead[0]+rng*.06)];
 const spl=ct=>{const E=[ct[0],...ct,ct[ct.length-1]],O=[];for(let i=1;i<E.length-2;i++)for(let j=0;j<12;j++){const u=j/12,u2=u*u,u3=u2*u,q=k=>.5*((2*E[i][k])+(-E[i-1][k]+E[i+1][k])*u+(2*E[i-1][k]-5*E[i][k]+4*E[i+1][k]-E[i+2][k])*u2+(-E[i-1][k]+3*E[i][k]-3*E[i+1][k]+E[i+2][k])*u3);O.push([q(0),q(1)])}O.push(E[E.length-2]);return O};
 if(cv.pts){const ln=a=>{let L=0;for(let i=1;i<a.length;i++)L+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);return L},g=f=>spl([M,...cv.pts.map(([x,y])=>[(cv.rel?M[0]:0)+x*f,(cv.rel?M[1]:0)+m*y*f*(cv.ky||1)])]),l1=ln(g(rng)),f=rng*rng/l1;const loc=g(f),P=loc.map(q=>[t.x+q[0]*c-q[1]*s,t.y+q[0]*s+q[1]*c]),D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));b.cv={P,D,L:D[D.length-1],s:0,i:0,sp:bs};b.life=b.cv.L/bs;return} // cv.pts: a custom loop path (fractions of the range) instead of the Epsilon hook
 let loc=spl(ctl);const mx=Math.max(...loc.map(q=>Math.hypot(q[0],q[1])))||1,tg=rng*(cv.k||1);
 if(Math.abs(mx-tg)>.5){const f=tg/mx;loc=spl([M,lead,...sh.filter(q=>q[0]>lead[0]+rng*.06).map(q=>[q[0]*f,q[1]*f])])} // exact: the farthest point of the curve = the range
 const P=loc.map(q=>[t.x+q[0]*c-q[1]*s,t.y+q[0]*s+q[1]*c]);
 const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 b.cv={P,D,L:D[D.length-1],s:0,i:0,sp:bs};b.life=b.cv.L/bs;}
function curveStep(b,dt){
 const c=b.cv,P=c.P,D=c.D;c.s=Math.min(c.L,c.s+c.sp*dt);let i=c.i;while(i<P.length-2&&D[i+1]<c.s)i++;c.i=i;
 const sg=(D[i+1]-D[i])||1,f=(c.s-D[i])/sg,ux=(P[i+1][0]-P[i][0])/sg,uy=(P[i+1][1]-P[i][1])/sg;
 b.x=P[i][0]+(P[i+1][0]-P[i][0])*f;b.y=P[i][1]+(P[i+1][1]-P[i][1])*f;b.vx=ux*c.sp;b.vy=uy*c.sp}

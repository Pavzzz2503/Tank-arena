/* RAM SHIELD (Plower): a frontal wedge with its own HP.
   - max HP = SHLD_HP scaled by the Health upgrade; it never regenerates
   - broken = gone (no collision at all), SHLD_RL frames later a fresh full one appears
   - it deals the tank's body damage to whatever touches it, and takes the toucher's body damage back */
const SHLD_HP=150,SHLD_RL=300; // 5000 ms
const SHLD_PTS=[[.72,-1.25],[1.48,0],[.72,1.25]]; // wedge corners in tank radii (tank-local, +x = facing)
const shMax=t=>SHLD_HP*S(t).mhp/CL[t.cls].hp;
function shieldTick(t,dt){
 const k=CL[t.cls];
 if(!k.ram){t.shp=0;t.shcls=null;return}
 const m=shMax(t);
 if(t.shcls!==t.cls){t.shcls=t.cls;t.shp=m;t.shc=0;t.shm=m;return}
 if(t.shp>0){if(m>t.shm)t.shp+=m-t.shm;t.shm=m}else{t.shm=m;t.shc-=dt;if(t.shc<=0){t.shp=m;t.shc=0}}}
function shHurt(t,d){t.shp-=d;t.shf=1;if(t.shp<=0){t.shp=0;t.shc=SHLD_RL}}
// signed distance from a point to the wedge (negative inside) + unit direction pointing out of the wedge
function shSign(t,x,y){
 const c=Math.cos(t.ang),s=Math.sin(t.ang),r=t.r,P=SHLD_PTS.map(([a,b])=>[t.x+(a*c-b*s)*r,t.y+(a*s+b*c)*r]);
 let best=1e9,bx=0,by=0;
 for(let i=0;i<2;i++){const ax=P[i][0],ay=P[i][1],dx=P[i+1][0]-ax,dy=P[i+1][1]-ay,l=dx*dx+dy*dy,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)),px=ax+dx*u,py=ay+dy*u,d=Math.hypot(x-px,y-py);if(d<best){best=d;bx=px;by=py}}
 const cr=(a,b)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]),c0=cr(P[0],P[1]),c1=cr(P[1],P[2]),c2=cr(P[2],P[0]),inside=(c0>=0&&c1>=0&&c2>=0)||(c0<=0&&c1<=0&&c2<=0);
 let nx=x-bx,ny=y-by,nl=Math.hypot(nx,ny);
 if(inside){nx=-nx;ny=-ny;if(nl<1e-6){nx=c;ny=s;nl=1}}else if(nl<1e-6){nx=c;ny=s;nl=1}
 return{sd:inside?-best:best,nx:nx/nl,ny:ny/nl}}
function shHit(t,x,y,rad){if(!(t.shp>0))return null;const q=shSign(t,x,y);return q.sd<rad?q:null}
// tanks, food and enemy drones touching the wedge
function shieldBump(dt){
 for(const t of tanks){
  if(!(t.shp>0))continue;
  for(const o of tanks){
   if(o===t||ally(t,o)||!(t.shp>0))continue;
   const q=shHit(t,o.x,o.y,o.r);if(!q)continue;
   const p=(o.r-q.sd)*.5;o.x+=q.nx*p;o.y+=q.ny*p;t.x-=q.nx*p;t.y-=q.ny*p;
   const ba=t.sp>0?0:S(t).bd*BODY*dt,bb=o.sp>0?0:S(o).bd*BODY*dt;
   hurt(o,ba);shHurt(t,bb);if(o.hp<=0)kill(o,t)}
  for(const s of shapes){
   if(!(t.shp>0))break;
   if(Math.abs(s.x-t.x)>t.r*3+s.r||Math.abs(s.y-t.y)>t.r*3+s.r)continue;
   if(s.fi>0||s.own===t||ally(t,s.own)||(s.dr&&s.own&&s.own.boss&&t.boss))continue;
   const q=shHit(t,s.x,s.y,s.r);if(!q)continue;
   const p=(s.r-q.sd)*.5;s.x+=q.nx*p;s.y+=q.ny*p;t.x-=q.nx*p;t.y-=q.ny*p;
   s.hp-=t.sp>0?0:S(t).bd*BODY*dt;shHurt(t,s.bd*BODY*dt);if(s.hp<=0)gain(t,s.xp)}}}

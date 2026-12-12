/* NAV: path steering for bots and bosses on the Maze map. Breadth-first search over the 16x16 cell grid (256 cells, cheap),
   then the bot heads for the farthest of the next few cell centres it can reach in a straight line. Without walls in the way it just goes straight. */
const mzc=v=>Math.max(0,Math.min(MZN-1,(v/MZP)|0));
function mzNb(r,c,k){ // neighbour cell in direction k (0 up, 1 right, 2 down, 3 left) if the way is open, else -1
 if(k===0)return r>0&&MZ.V[r-1][c]?(r-1)*MZN+c:-1;
 if(k===1)return c<MZN-1&&MZ.H[r][c]?r*MZN+c+1:-1;
 if(k===2)return r<MZN-1&&MZ.V[r][c]?(r+1)*MZN+c:-1;
 return c>0&&MZ.H[r][c-1]?r*MZN+c-1:-1}
function mzDist(t){ // distance field (in cells) from the tank's cell, rebuilt when it changes cell or every 0.4 s
 const id=mzc(t.y)*MZN+mzc(t.x);
 const now=performance.now();if(t.dm&&t.dmc===id&&now-t.dmt<400)return t.dm; // many lookups per frame, so it is timed in ms, not counted in calls
 const d=new Int16Array(MZN*MZN).fill(-1),q=[id];d[id]=0;
 for(let i=0;i<q.length;i++){const u=q[i],ur=(u/MZN)|0,uc=u%MZN;for(let k=0;k<4;k++){const v=mzNb(ur,uc,k);if(v>=0&&d[v]<0){d[v]=d[u]+1;q.push(v)}}}
 t.dm=d;t.dmc=id;t.dmt=now;return d}
function cd(t,x,y){const v=mzDist(t)[mzc(y)*MZN+mzc(x)];return v<0?99:v} // how many cells away (by hallway) a point is
function mzPath(t,x,y){const d=mzDist(t);let u=mzc(y)*MZN+mzc(x);if(d[u]<0)return null;const p=[];
 while(d[u]>0){p.push(u);const ur=(u/MZN)|0,uc=u%MZN;let nx=-1;for(let k=0;k<4;k++){const v=mzNb(ur,uc,k);if(v>=0&&d[v]===d[u]-1){nx=v;break}}if(nx<0)return null;u=nx}
 return p.reverse()}
/* direction [mx,my,pathLength] to walk to (x,y) */
function navDir(t,x,y){const dx=x-t.x,dy=y-t.y,dd=Math.hypot(dx,dy)||1,pad=t.r-2;
 if(!MZ||!losBlocked(t.x,t.y,x,y,pad))return[dx/dd,dy/dd,dd];
 const p=mzPath(t,x,y);if(!p||!p.length)return[dx/dd,dy/dd,dd];
 const pts=p.map(u=>[(u%MZN+.5)*MZP,(((u/MZN)|0)+.5)*MZP]);let gi=0;
 for(let i=Math.min(pts.length-1,5);i>0;i--)if(!losBlocked(t.x,t.y,pts[i][0],pts[i][1],pad)){gi=i;break}
 const ex=pts[gi][0]-t.x,ey=pts[gi][1]-t.y,e=Math.hypot(ex,ey)||1;return[ex/e,ey/e,p.length*MZP]}
/* wandering: walk to a random hallway spot, pick another when there (or after a while) */
function mzWander(t,dt){
 if(t.wpx===undefined||(t.wpt-=dt)<=0||Math.hypot(t.wpx-t.x,t.wpy-t.y)<140){
  for(let n=0;n<14;n++){const x=((Math.random()*MZN|0)+.5)*MZP,y=((Math.random()*MZN|0)+.5)*MZP,last=n===13;
   if(!last&&(Math.hypot(x-t.x,y-t.y)<500||(TEAMS&&t.cr&&Math.hypot(WS/2-x,WS/2-y)>GATH)||(TEAMS&&zoneAt(x,y)&&zoneAt(x,y)!==(t.tm||0))))continue;
   t.wpx=x;t.wpy=y;break}
  t.wpt=rand(500,1100)}
 return navDir(t,t.wpx,t.wpy)}

/* ARENA NAV: A* path finding around the L-shaped walls on the Arena map. A 100px grid marks cells that touch a wall (padded for the tank body);
   when a wall blocks the way to a target a bot finds a path over the free cells, smooths it, and walks to the farthest waypoint it can see.
   The path is cached on the bot and redone every 0.5 s or when the target moves to another cell. Returns null if no path (the bot then falls back to strafe). */
const AGC=100,AGN=Math.ceil(WS/AGC);let AGB={},AGMAP=null;
function arenaGrid(pad){ // one grid per padding (big bosses need more room than a normal tank)
 pad=pad||34;if(AGMAP!==WL){AGMAP=WL;AGB={}}if(AGB[pad])return AGB[pad];const G=AGB[pad]=new Uint8Array(AGN*AGN);
 for(const w of WL){const x0=Math.max(0,Math.floor((w[0]-pad)/AGC)),x1=Math.min(AGN-1,Math.floor((w[0]+w[2]+pad)/AGC)),y0=Math.max(0,Math.floor((w[1]-pad)/AGC)),y1=Math.min(AGN-1,Math.floor((w[1]+w[3]+pad)/AGC));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)G[y*AGN+x]=1}
 return G}
const agc=v=>Math.max(0,Math.min(AGN-1,(v/AGC)|0));
function arenaPath(sx,sy,gx,gy,pad){ // A* with 8-way moves, no corner cutting; returns waypoints [x,y,...] or null
 const B=arenaGrid(pad),N=AGN*AGN,s=agc(sy)*AGN+agc(sx);let g=agc(gy)*AGN+agc(gx);
 if(B[g]){let bd=1e9,bi=-1;const gr=g/AGN|0,gc=g%AGN;for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++){const rr=gr+r,cc=gc+c;if(rr<0||cc<0||rr>=AGN||cc>=AGN||B[rr*AGN+cc])continue;const d=r*r+c*c;if(d<bd){bd=d;bi=rr*AGN+cc}}if(bi<0)return null;g=bi} // target inside a padded cell: aim for the closest free one
 const G=new Float32Array(N).fill(1e9),P=new Int32Array(N).fill(-1),C=new Uint8Array(N),H=[],gr=g/AGN|0,gc=g%AGN;
 const hf=i=>{const dr=Math.abs((i/AGN|0)-gr),dc=Math.abs(i%AGN-gc);return Math.max(dr,dc)+.414*Math.min(dr,dc)};
 const push=i=>{H.push(i);let k=H.length-1;while(k>0){const p=(k-1)>>1;if(F(H[p])<=F(i))break;H[k]=H[p];k=p}H[k]=i},F=i=>G[i]+hf(i);
 const pop=()=>{const top=H[0],last=H.pop();if(H.length){let k=0;for(;;){let c=2*k+1;if(c>=H.length)break;if(c+1<H.length&&F(H[c+1])<F(H[c]))c++;if(F(H[c])>=F(last))break;H[k]=H[c];k=c}H[k]=last}return top};
 G[s]=0;push(s);let n=0;
 while(H.length&&n++<6000){const u=pop();if(C[u])continue;C[u]=1;if(u===g)break;const ur=u/AGN|0,uc=u%AGN;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const r=ur+dr,c=uc+dc;if(r<0||c<0||r>=AGN||c>=AGN)continue;const v=r*AGN+c;if(C[v]||B[v]&&v!==g)continue;
   if(dr&&dc&&(B[ur*AGN+c]||B[r*AGN+uc]))continue;const ng=G[u]+(dr&&dc?1.414:1);if(ng<G[v]){G[v]=ng;P[v]=u;push(v)}}}
 if(P[g]<0&&g!==s)return null;
 const out=[];for(let u=g;u!==s&&u>=0;u=P[u])out.push(((u%AGN)+.5)*AGC,((u/AGN|0)+.5)*AGC);
 const w=[];for(let i=out.length-2;i>=0;i-=2)w.push(out[i],out[i+1]);return w}
function arenaNav(t,x,y){ // direction [mx,my] around the walls to (x,y), or null when there is no way
 const now=performance.now(),tc=agc(y)*AGN+agc(x);
 if(!t.apw||t.apc!==tc||now-t.apt>500){t.apw=arenaPath(t.x,t.y,x,y,t.r>30?t.r+14:34);t.apc=tc;t.apt=now;if(t.apw)t.apw.push(x,y)}
 const w=t.apw;if(!w||!w.length)return null;
 let best=-1;const lim=Math.min(w.length-2,16); // farthest of the next few waypoints that is in a straight, clear line
 for(let i=0;i<=lim;i+=2){if(!losBlocked(t.x,t.y,w[i],w[i+1],t.r+(t.r>30?14:8)))best=i;else if(best>=0)break}
 if(best<0)best=0;
 const dx=w[best]-t.x,dy=w[best+1]-t.y,d=Math.hypot(dx,dy)||1;return[dx/d,dy/d]}

/* UNSTICK for bosses: if a boss keeps pushing to move but barely goes anywhere for ~0.75 s (a corner, a wall, another tank),
   it backs up and slides sideways for a moment, then tries again. Called from move(). */
function bossUnstick(t,mx,my,dt){
 const l=Math.hypot(mx,my);
 if(t.esc>0){t.esc-=dt;return[-t.eux*.9+t.euy*t.esd*.9,-t.euy*.9-t.eux*t.esd*.9]}
 if(t.skt===undefined){t.skt=0;t.skm=0;t.skx=t.x;t.sky=t.y}
 t.skt+=dt;t.skm+=l*dt;
 if(t.skt>=45){const mv=Math.hypot(t.x-t.skx,t.y-t.sky),push=t.skm/t.skt;
  if(push>.5&&mv<22){t.esc=50;t.esd=Math.random()<.5?1:-1;t.eux=mx/(l||1);t.euy=my/(l||1)}
  t.skt=0;t.skm=0;t.skx=t.x;t.sky=t.y}
 return null}

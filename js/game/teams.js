/* TEAMS: Red vs Blue mode - safe zones, team helpers. TEAMS=false gives the old free-for-all. */
/* MODE: 0 = free for all, 1 = Red vs Blue, 2 = Infestation (everybody teams up against the Infestation boss) */
let MODE=1;try{if(localStorage.tm==='0')MODE=0;else if(localStorage.tm==='2')MODE=2;else if(localStorage.tm==='3')MODE=3}catch(e){}
let TEAMS=MODE===1,INFM=MODE===2,DUEL=MODE===3,infOver=0;
const setMode=m=>{MODE=m;TEAMS=m===1;INFM=m===2;DUEL=m===3;try{localStorage.tm=m}catch(e){}};
const CENTERP=.45; // share of bots that like the center; the rest roam the whole map
const TCOL={1:'#00b2e1',2:'#f14e54'},TNAME={1:'Blue',2:'Red'},ZAV=320,GATH=1300,RTHI=.75,ZREG=4,RTDIST=1500; // ZREG = regen multiplier inside your own safe zone, ZAV = px from an enemy zone where bots start steering away, GATH = bots wander within this radius of the center, RTHI = HP fraction at which a resting bot leaves its zone, RTDIST = bots retreat to their zone when it is closer than this
const zr=tm=>{const y0=(WS-SZH)/2;return tm===1?{x0:0,x1:SZW,y0,y1:y0+SZH}:{x0:WS-SZW,x1:WS,y0,y1:y0+SZH}}; // zone rectangle: team 1 (blue) on the left, team 2 (red) on the right
function zoneAt(x,y){if(!TEAMS)return 0;const y0=(WS-SZH)/2;if(y<y0||y>y0+SZH)return 0;return x<SZW?1:x>WS-SZW?2:0}
const isInf=t=>!!t&&(t.cls==='infest'||t.cls==='infected'||t.cls==='hive'); // Infestation boss + the tanks it infected are on one side
const ally=(a,b)=>!!(a&&b&&((TEAMS&&a.tm&&a.tm===b.tm)||(isInf(a)&&isInf(b))||(INFM&&!a.boss&&!b.boss&&!isInf(a)&&!isInf(b)))); // Infestation mode: every uninfected tank is on one team
function tmSet(t,tm){t.tm=tm;t.col=TCOL[tm];const R=zr(tm);t.x=rand(R.x0+90,R.x1-90);t.y=rand(R.y0+90,R.y1-90)}
function zoneDist(t,tm){const R=zr(tm);return Math.hypot(Math.max(R.x0-t.x,0,t.x-R.x1),Math.max(R.y0-t.y,0,t.y-R.y1))}
function zonePoint(t,tm){const R=zr(tm);return{x:Math.max(R.x0+70,Math.min(R.x1-70,t.x)),y:Math.max(R.y0+70,Math.min(R.y1-70,t.y))}} // nearest spot well inside the zone
function zonePush(t){if(!TEAMS||t.cln)return;for(const tm of[1,2]){if(tm===t.tm)continue;const R=zr(tm),r=t.r;
  if(t.x>R.x0-r&&t.x<R.x1+r&&t.y>R.y0-r&&t.y<R.y1+r){
   const c=[tm===1?[R.x1+r-t.x,1,0]:[t.x-(R.x0-r),-1,0],[t.y-(R.y0-r),0,-1],[R.y1+r-t.y,0,1]].sort((a,b)=>a[0]-b[0])[0];
   t.x+=c[1]*c[0];t.y+=c[2]*c[0];if(c[1]*t.vx<0)t.vx=0;if(c[2]*t.vy<0)t.vy=0}}}
function zpush(t){let px=0,py=0;if(!TEAMS)return[0,0];for(const tm of[1,2]){if(tm===t.tm)continue;const R=zr(tm),qx=Math.max(R.x0,Math.min(R.x1,t.x)),qy=Math.max(R.y0,Math.min(R.y1,t.y)),dx=t.x-qx,dy=t.y-qy,d=Math.hypot(dx,dy);
  if(d<ZAV){const w=(1-d/ZAV)*2.5;if(d>0){px+=dx/d*w;py+=dy/d*w}else{const e=Math.hypot(WS/2-t.x,WS/2-t.y)||1;px+=(WS/2-t.x)/e*w;py+=(WS/2-t.y)/e*w}}}
 return[px,py]}
function drawZones(){if(!TEAMS)return;for(const tm of[1,2]){const R=zr(tm);X.fillStyle=TCOL[tm];X.globalAlpha=.13;X.fillRect(R.x0,R.y0,R.x1-R.x0,R.y1-R.y0);X.globalAlpha=.55;X.lineWidth=6;X.strokeStyle=TCOL[tm];X.setLineDash([30,22]);X.strokeRect(R.x0,R.y0,R.x1-R.x0,R.y1-R.y0);X.setLineDash([]);X.globalAlpha=1}}
function drawZonesMini(mx,my,k){if(!TEAMS)return;for(const tm of[1,2]){const R=zr(tm);X.fillStyle=TCOL[tm];X.globalAlpha=.5;X.fillRect(mx+R.x0*k,my+R.y0*k,(R.x1-R.x0)*k,(R.y1-R.y0)*k)}X.globalAlpha=.85}

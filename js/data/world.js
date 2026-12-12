/* WORLD: food shapes (SH) and walls (WL) */
// Food: n sides, r radius, hp, xp, bd body damage. ty 3 = large hexagon, ty 4 = diamond (both spawn in the center zone only)
const SH=[{n:4,r:14,hp:50,xp:10,col:'#ffe869',bd:5},{n:3,r:17,hp:100,xp:25,col:'#fc7677',bd:5},{n:5,r:23,hp:500,xp:100,col:'#768dfc',bd:5},{n:6,r:38,hp:1800,xp:500,col:'#fff200',bd:5},{n:4,dia:1,r:36,hp:4000,xp:1500,col:'#00e5ff',bd:5},{n:3,r:15,hp:100,xp:25,col:'#ff7ab8',bd:20,dr:1}];
/* Walls [x,y,w,h]. Every wall is an L (two rectangles). A hollow square of 4 corner Ls sits in the center,
   and Ls are scattered around the map, mirrored 4 ways so every quadrant is fair. Fixed seed = same map every game. */
const arenaWalls=()=>{const w=[],c=WS/2,T=40;
 const L=(x,y,sx,sy,A)=>{w.push([Math.min(x,x+sx*A),Math.min(y,y+sy*T),A,T],[Math.min(x,x+sx*T),Math.min(y,y+sy*A),T,A])};
 const h=560,A=260;L(c-h,c-h,1,1,A);L(c+h,c-h,-1,1,A);L(c-h,c+h,1,-1,A);L(c+h,c+h,-1,-1,A);
 let s=20251126;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let z=Math.imul(s^s>>>15,1|s);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296};
 const pl=[];for(let n=0;n<4000&&pl.length<10;n++){const x=450+R()*(c-700),y=450+R()*(c-700);
  if(x<SZW+350&&Math.abs(y-c)<SZH/2+350)continue;if(Math.hypot(x-c,y-c)<1150||pl.some(p=>Math.hypot(p[0]-x,p[1]-y)<470))continue;pl.push([x,y,R()<.5?1:-1,R()<.5?1:-1,150+R()*90])}
 for(const[x,y,sx,sy,a]of pl){L(x,y,sx,sy,a);L(WS-x,y,-sx,sy,a);L(x,WS-y,sx,-sy,a);L(WS-x,WS-y,-sx,-sy,a)}
 return w};
/* MAP: 0 = Arena (L-shaped walls, the original map), 1 = Maze (see data/maze.js). MAPSEL = what the menu picked, MAP = what is built; reset() applies the pick. */
let MAP=0; // the Maze map is switched off for now (broken), always the Arena
let MAPSEL=MAP,MZ=null,WL=[];
const WC=200,WGN=Math.ceil(WS/WC);let WGR=[];
function indexWalls(){WGR=Array.from({length:WGN*WGN},()=>[]);const m=150; // each 200px cell lists the walls within 150px of it, so a tank only tests the few walls near it
 for(const w of WL){const x0=Math.max(0,Math.floor((w[0]-m)/WC)),x1=Math.min(WGN-1,Math.floor((w[0]+w[2]+m)/WC)),y0=Math.max(0,Math.floor((w[1]-m)/WC)),y1=Math.min(WGN-1,Math.floor((w[1]+w[3]+m)/WC));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)WGR[y*WGN+x].push(w)}}
const wn=(x,y)=>WGR[Math.max(0,Math.min(WGN-1,(y/WC)|0))*WGN+Math.max(0,Math.min(WGN-1,(x/WC)|0))];
function buildMap(m){MAP=m;if(m===1){SZH=MZP*4;MZ=genMaze();WL=MZ.walls}else{SZH=1600;MZ=null;WL=arenaWalls()}indexWalls()}
function setMap(m){MAPSEL=m;try{localStorage.mp=m}catch(e){}}
buildMap(MAP);


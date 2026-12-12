/* MAZE: generator for the Maze map. 16x16 cells of 375px (hallways are 325px wide), mirrored 4 ways so every corner is fair,
   a square room in the middle (the center zone), an open bay on the left and right for the team safe zones, long hallways with some loops.
   H[r][c]=1: cell (r,c) is open to (r,c+1). V[r][c]=1: cell (r,c) is open to (r+1,c). MZSEED: change it for a different maze. */
const MZN=16,MZP=375,MZT=50,MZSEED=48151623,MZSTRAIGHT=.75,MZLOOP=.05,MZDEEP=.95; // MZSTRAIGHT = chance a hallway keeps going straight (more = longer hallways), MZDEEP = chance to continue from the newest cell (more = fewer side branches), MZLOOP = chance an extra wall is knocked out (loops)
function genMaze(){
 let s=MZSEED;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let z=Math.imul(s^s>>>15,1|s);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296};
 const N=MZN,Q=N/2,mat=()=>Array.from({length:N},()=>new Array(N).fill(0)),H=mat(),V=mat(),qH=mat(),qV=mat(),vis=mat();
 const DR=[-1,0,1,0],DC=[0,1,0,-1];
 const open=(r,c,d)=>{if(d===1)qH[r][c]=1;else if(d===3)qH[r][c-1]=1;else if(d===2)qV[r][c]=1;else qV[r-1][c]=1};
 const act=[],seed=(r,c,d)=>{vis[r][c]=1;act.push([r,c,d])};
 /* one quadrant (top-left, 8x8): grown outward from the corner of the center room, newest cell first so hallways run long */
 for(const[r,c]of[[Q-2,Q-2],[Q-2,Q-1],[Q-1,Q-2],[Q-1,Q-1]])seed(r,c,-1);
 qH[Q-2][Q-2]=qH[Q-1][Q-2]=1;qV[Q-2][Q-2]=qV[Q-2][Q-1]=1;
 open(Q-2,Q-2,0);seed(Q-3,Q-2,0);open(Q-2,Q-2,3);seed(Q-2,Q-3,3); // two exits from the room per quadrant
 while(act.length){
  const i=R()<MZDEEP?act.length-1:Math.floor(R()*act.length),[r,c,d]=act[i],o=[];
  for(let k=0;k<4;k++){const nr=r+DR[k],nc=c+DC[k];if(nr>=0&&nr<Q&&nc>=0&&nc<Q&&!vis[nr][nc])o.push(k)}
  if(!o.length){act.splice(i,1);continue}
  const k=(d>=0&&o.includes(d)&&R()<MZSTRAIGHT)?d:o[Math.floor(R()*o.length)];
  open(r,c,k);seed(r+DR[k],c+DC[k],k)}
 for(let r=0;r<Q;r++)for(let c=0;c<Q;c++){if(c<Q-1&&!qH[r][c]&&R()<MZLOOP)qH[r][c]=1;if(r<Q-1&&!qV[r][c]&&R()<MZLOOP)qV[r][c]=1}
 /* mirror the quadrant to all four corners */
 for(let r=0;r<Q;r++)for(let c=0;c<Q-1;c++)if(qH[r][c])H[r][c]=H[r][N-2-c]=H[N-1-r][c]=H[N-1-r][N-2-c]=1;
 for(let r=0;r<Q-1;r++)for(let c=0;c<Q;c++)if(qV[r][c])V[r][c]=V[N-2-r][c]=V[r][N-1-c]=V[N-2-r][N-1-c]=1;
 /* doors across the two middle lines (3 each, mirrored) */
 const pick=()=>{const a=[0,1,2,3,4,5];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,3)};
 for(const r of pick())H[r][Q-1]=H[N-1-r][Q-1]=1;
 for(const c of pick())V[Q-1][c]=V[Q-1][N-1-c]=1;
 /* the center room (4x4 cells) has no inner walls */
 for(let r=Q-2;r<=Q+1;r++)for(let c=Q-2;c<=Q+1;c++){if(c<Q+1)H[r][c]=1;if(r<Q+1)V[r][c]=1}
 /* the bays for the team safe zones (2x4 cells, left and right) are open too, each with two exits */
 for(let r=Q-2;r<=Q+1;r++){H[r][0]=H[r][N-2]=1;if(r<Q+1)V[r][0]=V[r][1]=V[r][N-2]=V[r][N-1]=1}
 H[Q-2][1]=H[Q+1][1]=H[Q-2][N-3]=H[Q+1][N-3]=1;
 /* every cell must be reachable */
 const seen=new Uint8Array(N*N),q=[0];seen[0]=1;
 for(let i=0;i<q.length;i++){const u=q[i],r=(u/N)|0,c=u%N,nb=[];if(r>0&&V[r-1][c])nb.push(u-N);if(r<N-1&&V[r][c])nb.push(u+N);if(c>0&&H[r][c-1])nb.push(u-1);if(c<N-1&&H[r][c])nb.push(u+1);for(const v of nb)if(!seen[v]){seen[v]=1;q.push(v)}}
 if(q.length!==N*N)console.warn('maze not connected',q.length);
 /* walls: long runs of cells with a wall between them become one rectangle [x,y,w,h] */
 const w=[];
 for(let c=1;c<N;c++){let r0=-1;for(let r=0;r<=N;r++){const on=r<N&&!H[r][c-1];if(on&&r0<0)r0=r;if(!on&&r0>=0){const y0=Math.max(0,r0*MZP-MZT/2),y1=Math.min(WS,r*MZP+MZT/2);w.push([c*MZP-MZT/2,y0,MZT,y1-y0]);r0=-1}}}
 for(let r=1;r<N;r++){let c0=-1;for(let c=0;c<=N;c++){const on=c<N&&!V[r-1][c];if(on&&c0<0)c0=c;if(!on&&c0>=0){const x0=Math.max(0,c0*MZP-MZT/2),x1=Math.min(WS,c*MZP+MZT/2);w.push([x0,r*MZP-MZT/2,x1-x0,MZT]);c0=-1}}}
 return{H,V,walls:w}}
function mzSpot(){const c=(Math.random()*MZN)|0,r=(Math.random()*MZN)|0;return[(c+.5)*MZP+rand(-50,50),(r+.5)*MZP+rand(-50,50)]} // a random spot in the middle of a hallway cell

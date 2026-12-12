/* STATE: global variables, input state, resize/theme */
const HF='"Marker Felt","Chalkboard SE","Comic Sans MS","Segoe Print","Bradley Hand",cursive',INK='#2b2b2b',PAPER='#fffaf0';
let W,H,dpr,zoom,zs=1,camx=0,camy=0,C={},SPEC=false,specT=null,tanks,shapes,bullets,P,running=false,uid=0,last=0,sig='';
const SERVER=typeof __SERVER!=='undefined'; // true when this code runs on the online game server (no screen, many human players)
let ONLINE=false,HUM=[]; // ONLINE: the browser is connected to a server and only draws what it receives. HUM: the human tanks on the server, each with .inp={x,y,a,f}
const keys={},mouse={x:0,y:0,down:false,seen:false},pt={};
function theme(){const s=getComputedStyle(document.documentElement);for(const k of['bg','grid','out','txt'])C[k]=s.getPropertyValue('--'+k).trim()}
function rs(){dpr=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;zoom=Math.max(.6,Math.min(1.15,Math.min(W,H)/650));theme()}
addEventListener('resize',rs);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);

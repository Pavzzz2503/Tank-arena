/* DUEL (1v1 test mode): a blank 1000x1000 room with only you and a Mirror Bot. The bot copies your movement (point-mirrored through the room's centre),
   aims back at you and fires whenever you fire. Both tanks' class, level and upgrades are set from the Duel setup panel, so it is a testing range. */
const DUELS=1000;let DU=null;const duelS=[0,0]; // DU = the mirror bot, duelS = [your kills, its kills]
const duelWalls=()=>{const c=WS/2,h=DUELS/2,T=2500;return[[0,c-h-T,WS,T],[0,c+h,WS,T],[c-h-T,c-h,T,2*h],[c+h,c-h,T,2*h]]}; // four slabs around the room (walls already stop tanks and bullets)
let duelCfg={bot:{cls:'base',lvl:1,st:[0,0,0,0,0,0,0,0]},me:{cls:'base',lvl:1,st:[0,0,0,0,0,0,0,0]}};try{const q=JSON.parse(localStorage.dc||'null');if(q&&q.bot&&q.me)duelCfg=q}catch(e){}
const duelSave=()=>{try{localStorage.dc=JSON.stringify(duelCfg)}catch(e){}};
function duelApply(t,c){if(!t||!CL[c.cls])return;t.cls=c.cls;t.tier=CL[c.cls].lv;t.lvl=Math.max(1,Math.min(400,c.lvl|0));t.tot=xpTo(t.lvl);t.xp=0;t.pts=0;t.ask=false;t.st=c.st.map(v=>Math.max(0,Math.min(MAXPT,v|0)));t.gc=[];t.gr=[];t.tz=null;
 for(const s of shapes)if(s.own===t)s.hp=0;for(const b of bullets)if(b.o===t&&b.mine)b.life=0;t.hp=t.mhp=S(t).mhp;t.sp=0}
function duelInit(){roundT=1e12;P.x=WS/2-250;P.y=WS/2;P.sp=0;DU=mk(true);DU.dm=1;DU.nm='Mirror Bot';DU.sp=0;DU.x=WS/2+250;DU.y=WS/2;tanks.push(DU);duelApply(P,duelCfg.me);duelApply(DU,duelCfg.bot);duelS[0]=duelS[1]=0;duelUi()}
function duelMirror(fl){const D=DU;if(!D||P.dead||!tanks.includes(D))return;const c=WS/2;D.x=2*c-P.x;D.y=2*c-P.y;D.vx=-P.vx;D.vy=-P.vy;D.ang=P.ang+Math.PI;if(fl)fire(D)}
function duelKill(t){t.hp=t.mhp;t.hit=0;t.sp=30;duelS[t===P?1:0]++;duelUi()} // nobody really dies in the test room: heal, count the kill and carry on
// ---- setup panel (lives inside the Admin column) ----
const dlEl=document.createElement('div');dlEl.id='dp';let dlWho='bot';
const dlCls=Object.keys(CL).filter(k=>!CL[k].boss&&!CL[k].inf).sort((a,b)=>CL[a].lv-CL[b].lv||CL[a].nm.localeCompare(CL[b].nm));
dlEl.innerHTML='<b id="dsc"></b><select id="dw"><option value="bot">Edit: Mirror Bot</option><option value="me">Edit: Me</option></select><select id="dc">'+dlCls.map(k=>'<option value="'+k+'">'+CL[k].nm+' (Lv '+CL[k].lv+')</option>').join('')+'</select><label>Level<input id="dl" type="number" min="1" max="400"></label><div id="dgr">'+UP.map((u,i)=>'<label style="color:'+u.col+'">'+u.n+'<input type="number" min="0" max="'+MAXPT+'" data-i="'+i+'"></label>').join('')+'</div><div><button id="dmx">Max upgrades</button><button id="dzr">Clear upgrades</button></div><button id="dsr">Reset score</button>';
const dlBtn=document.createElement('button');dlBtn.id='db';dlBtn.textContent='Duel setup';
$('adm').appendChild(dlBtn);$('adm').appendChild(dlEl);
const dlTarget=()=>dlWho==='me'?P:DU;
function duelFill(){const c=duelCfg[dlWho];$('dc').value=c.cls;$('dl').value=c.lvl;dlEl.querySelectorAll('[data-i]').forEach(e=>e.value=c.st[e.dataset.i])}
function duelRead(){const c=duelCfg[dlWho];c.cls=$('dc').value;c.lvl=Math.max(1,Math.min(400,+$('dl').value||1));dlEl.querySelectorAll('[data-i]').forEach(e=>c.st[e.dataset.i]=Math.max(0,Math.min(MAXPT,+e.value||0)));duelSave();if(DUEL&&running)duelApply(dlTarget(),c)}
dlBtn.onclick=()=>{dlEl.style.display=dlEl.style.display==='flex'?'none':'flex';duelFill()};
$('dw').onchange=()=>{dlWho=$('dw').value;duelFill()};
$('dc').onchange=duelRead;$('dl').onchange=duelRead;dlEl.querySelectorAll('[data-i]').forEach(e=>e.onchange=duelRead);
$('dmx').onclick=()=>{dlEl.querySelectorAll('[data-i]').forEach(e=>e.value=MAXPT);duelRead()};$('dzr').onclick=()=>{dlEl.querySelectorAll('[data-i]').forEach(e=>e.value=0);duelRead()};
$('dsr').onclick=()=>{duelS[0]=duelS[1]=0;duelUi()};
function duelUi(){$('dsc').textContent='You '+duelS[0]+' – '+duelS[1]+' Mirror Bot'}
setInterval(()=>{const on=DUEL&&running;dlBtn.style.display=on?'':'none';if(!on)dlEl.style.display='none'},250);

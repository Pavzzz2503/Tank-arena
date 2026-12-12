/* UI/MENU: start/death overlay, admin XP, spectate mode */
function showOv(dead){$('t').innerHTML=dead?'You died':'Tank <span>Arena</span>';$('st').style.display=dead?'flex':'none';if(dead){$('st1').firstChild.nodeValue=Math.floor(P.tot);$('st2').firstChild.nodeValue=P.lvl}
 $('s').textContent=dead?(cleanup?'The round ends when every player is gone.':'You respawn at Level '+lvlForXp(refundXp(P.tot))+' (half your XP, max Level 60).'):randTip();$('go').textContent=dead?'Respawn':'Play';menuMode(!dead);if(dead&&cleanup)$('go').style.display='none';ov.style.display='flex'}
$('go').onclick=()=>{audio();if(ONLINE){netRespawn();return}const back=running&&P.dead&&!SPEC;SPEC=false;specT=null;if(back)respawnP(); /* the battle goes on, you just rejoin it */ else{reset();running=true}ov.style.display='none'};
const give=n=>{if(!(n>0)||!running)return;const g=$('at').value;if(g==='all'){for(const b of tanks)if(b.bot)gain(b,n)}else if(g==='spec'){if(SPEC&&specT)gain(specT,n)}else if(!SPEC&&!P.dead)gain(P,n)};
$('ab').onclick=()=>{const a=$('ap');a.style.display=a.style.display==='flex'?'none':'flex'};
$('ag').onclick=()=>give(+$('ax').value||0);
function toBasic(t){if(!t||t.boss)return;t.cls='base';t.tier=0;t.lvl=1;t.xp=0;t.tot=0;t.pts=0;t.ask=false;t.st=[0,0,0,0,0,0,0,0];t.gc=[];t.gr=[];t.tz=null;for(const s of shapes)if(s.own===t)s.hp=0;for(const b of bullets)if(b.o===t&&b.mine)b.life=0;t.hp=t.mhp=S(t).mhp}
$('ar').onclick=()=>{if(!running)return;const g=$('at').value;if(g==='all'){for(const b of tanks)if(b.bot)toBasic(b)}else if(g==='spec'){if(SPEC&&specT)toBasic(specT)}else if(!SPEC&&!P.dead)toBasic(P);
 if(DUEL){for(const [w,t] of [['me',P],['bot',DU]])if(g==='all'||(g==='me'&&w==='me')){duelCfg[w]={cls:'base',lvl:1,st:[0,0,0,0,0,0,0,0]};if(t&&w==='bot')toBasic(t)}duelSave();duelFill()}}; // admin: send the chosen tank(s) back to a Level 1 Basic (in the 1v1 room it also resets the saved setup)
function startSpec(){audio();reset(true);P.dead=true;tanks=tanks.filter(x=>x!==P);SPEC=true;specT=tanks[0];running=true;ov.style.display='none';$('at').value='spec';$('ap').style.display='flex'}
function specNext(d){if(tanks.length)specT=tanks[(tanks.indexOf(specT)+d+tanks.length)%tanks.length]}
function specExit(){SPEC=false;specT=null;running=false;reset();showOv(false)}
function specUI(){upEl.style.display=SPEC?'none':'flex';$('sp').style.display=SPEC?'flex':'none';if(SPEC&&specT)$('spn').textContent=specT.nm+' \u00b7 '+CL[specT.cls].nm+' \u00b7 Lv '+specT.lvl}
$('sg').onclick=startSpec;$('wb').onclick=startSpec;$('spp').onclick=()=>specNext(-1);$('spnx').onclick=()=>specNext(1);$('spl').onclick=()=>{specT=tanks.filter(t=>!t.boss).sort((a,b)=>b.tot-a.tot)[0]};$('spx').onclick=specExit;
document.querySelectorAll('#ap [data-x]').forEach(b=>b.onclick=()=>give(+b.dataset.x));
$('ae').onclick=()=>{if(!running)return;if(cleanup)restartRound();else startCleanup();updAe()}; // admin: end the round now (starts the cleanup), press again to restart the round

// Infestation mode result screen
function infEnd(win){if(infOver)return;infOver=win?1:2;if(win&&!SPEC){AST.infw=(AST.infw||0)+1;achCheck();achSave()}
 $('t').innerHTML=win?'Victory!':'Defeat';$('st').style.display='none';$('s').textContent=win?'The Infestation has been destroyed. Well done, team!':'The Infestation won this time.';endMenu();ov.style.display='flex'}

// ---- main menu: Play (+ Settings) / Wiki (+ Changelog); Play opens the mode list
const MVIEWS=['mm','mq','ms','mcl','mo'];
function mview(v){ov.dataset.v=v;for(const k of MVIEWS)$(k).style.display=k===v?'flex':'none';$('s').style.display=v==='mm'?'':'none';$('t').style.display=''}
function menuMode(main){if(main)mview('mm');else{ov.dataset.v='';for(const k of MVIEWS)$(k).style.display='none';$('s').style.display=''}$('go').style.display=main?'none':'';$('bm').style.display='none';$('ver').style.display=main?'':'none'}
function startMode(m){audio();setMode(m);SPEC=false;specT=null;reset();running=true;ov.style.display='none'}
$('pl').onclick=()=>{audio();mview('mq')};
$('stb').onclick=()=>{audio();mview('ms')};
$('clb').onclick=()=>{mview('mcl')};
document.querySelectorAll('#ov .back').forEach(b=>{if(b.id!=='bm')b.onclick=()=>mview('mm')});
// round over: keep playing (same mode) or go back to the main menu
function endMenu(){menuMode(false);$('go').textContent='Keep playing';$('bm').style.display=''}
$('bm').onclick=()=>{if(ONLINE)netLeave();running=false;SPEC=false;specT=null;reset();showOv(false)};
document.querySelectorAll('#ov [data-m]').forEach(b=>b.onclick=()=>startMode(+b.dataset.m));
const sfx=$('sfx'),sfxShow=()=>{$('sfv').textContent=Math.round(SFXV*100)+'%';sfx.style.setProperty('--v',Math.round(SFXV*100)+'%')};
sfx.value=Math.round(SFXV*100);sfxShow();
sfx.oninput=()=>{audio();setSfx(sfx.value/100);sfxShow()};
sfx.onchange=()=>{audio();play('kill',1,1)}; // a short blip so you can hear the level
$('ver').textContent='v'+CHANGELOG[0].v;
$('clg').innerHTML=CHANGELOG.map((e,i)=>'<div class="cle"><div class="clh"><b>v'+e.v+'</b><span>'+e.d+'</span>'+(i?'':'<em>latest</em>')+'</div><ul>'+e.l.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>').join('');
mview('mm');

// ---- the owner's own cartoon drawings (cropped from the sketches, see data/art.js)
const img=(n,c)=>'<img class="'+(c||'')+'" src="'+ART[n][0]+'" width="'+ART[n][1]+'" height="'+ART[n][2]+'" alt="" draggable="false">';
const DEC=[['gm1','m_redbig'],['gm2','m_bluetop'],['gm3','m_redsm'],['gm4','m_bluebig'],['gm5','m_redring']];
const decoBox=document.createElement('div');decoBox.id='deco';decoBox.innerHTML=DEC.map(d=>'<div class="gy '+d[0]+'">'+img(d[1])+'</div>').join('');document.querySelector('#ov .card').appendChild(decoBox);
const cg=(a,b)=>'<span class="cg l">'+img(a)+'</span><span class="cg r">'+img(b)+'</span>';
$('mc2').insertAdjacentHTML('afterbegin',cg('i_bag','i_chomp'));
$('mc1').insertAdjacentHTML('afterbegin',cg('v_red','v_blue'));
$('mc0').insertAdjacentHTML('afterbegin',cg('f_red','f_multi'));

// hand-drawn title: every letter gets its own little tilt (deterministic, so it never jitters)
function wobTitle(){const t=$('t'),txt=t.textContent;if(t.querySelector('img.ttl')||!txt)return;if(t.dataset.w===txt&&t.querySelector('.L'))return;t.dataset.w=txt;
 if(/^tank\s*arena$/i.test(txt)){t.classList.add('big');t.innerHTML='<img class="ttl" src="'+ART.title[0]+'" width="'+ART.title[1]+'" height="'+ART.title[2]+'" alt="Tank Arena" draggable="false">';return} // the hand-drawn logo
 t.classList.remove('big');
 const big=/tank\s*arena/i.test(txt);t.classList.toggle('big',big);let i=0;
 t.innerHTML=[...txt].map((ch,n)=>{if(ch===' ')return '<span class="L sp"> </span>';i++;const r=Math.sin(i*12.9898+n)*43758.5453,f=r-Math.floor(r),g=Math.sin(i*78.233)*12345.678,h=g-Math.floor(g);
  return '<span class="L'+''+'" style="transform:rotate('+((f-.5)*14).toFixed(1)+'deg) translateY('+((h-.5)*6).toFixed(1)+'px)">'+ch+'</span>'}).join('')}
new MutationObserver(wobTitle).observe($('t'),{childList:true,characterData:true,subtree:true});wobTitle();

// random tip / fun fact under the logo, drawn with a "line boil" wobble (the outline re-jitters about 9 times a second)
let tipI=-1;function randTip(){let i;do{i=Math.floor(Math.random()*TIPS.length)}while(i===tipI&&TIPS.length>1);tipI=i;return TIPS[i]}
let tipTimer=0;const nextTip=()=>{$('s').textContent=randTip();clearInterval(tipTimer);tipTimer=setInterval(()=>{if(ov.dataset.v==='mm'&&ov.style.display!=='none'&&!document.hidden)$('s').textContent=randTip()},15000)};
$('s').onclick=()=>{if(ov.dataset.v==='mm')nextTip()}; // tap for a new one (the 15 second timer restarts)
tipTimer=setInterval(()=>{if(ov.dataset.v==='mm'&&ov.style.display!=='none'&&!document.hidden)$('s').textContent=randTip()},15000);
let boilN=1;setInterval(()=>{if(ov.style.display==='none'||document.hidden)return;boilN=boilN%6+1;$('boilT').setAttribute('seed',boilN)},110);

// ---- menu backdrop: a foggy tiled room (wall grid, perspective floor, warm glow, purple vignette), floating shapes and cartoon explosions
(function(){
 const L=[];for(let x=0;x<=1600;x+=40)L.push('M'+x+' 0V540');for(let y=0;y<=540;y+=40)L.push('M0 '+y+'H1600');
 let F='';for(let i=-14;i<=14;i++){const x=800+i*130;F+='M800 540L'+(800+(x-800)*5.2).toFixed(0)+' 900'}
 for(let k=1;k<=9;k++){const y=540+Math.pow(k/9,1.7)*360;F+='M0 '+y.toFixed(0)+'H1600'}
 $('mbg').innerHTML='<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+
 '<linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b97ad"/><stop offset="1" stop-color="#cfcbda"/></linearGradient>'+
 '<linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d4e0"/><stop offset=".55" stop-color="#ece4d2"/><stop offset="1" stop-color="#cfc6c0"/></linearGradient>'+
 '<radialGradient id="gg" cx="800" cy="760" r="330" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd890" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc070" stop-opacity=".45"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="gb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".7"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></linearGradient>'+
 '<radialGradient id="gv" cx="800" cy="520" r="980" gradientUnits="userSpaceOnUse"><stop offset=".45" stop-color="#4a3f8f" stop-opacity="0"/><stop offset="1" stop-color="#3b2f86" stop-opacity=".62"/></radialGradient></defs>'+
 '<rect width="1600" height="900" fill="url(#gw)"/><path d="'+L.join('')+'" stroke="#585577" stroke-opacity=".2" stroke-width="1.4" fill="none"/>'+
 '<rect y="540" width="1600" height="360" fill="url(#gf)"/><path d="'+F+'" stroke="#a0766e" stroke-opacity=".42" stroke-width="2" fill="none"/>'+
 '<rect x="796" y="560" width="8" height="190" fill="url(#gb)"/><ellipse cx="800" cy="770" rx="330" ry="150" fill="url(#gg)"/><rect width="1600" height="900" fill="url(#gv)"/></svg>';
 // floating shapes (like the arena food): hexagons, triangles, squares
 const SH=[['hex','#f4a742'],['tri','#e8584a'],['sq','#f7d54a'],['pent','#8e6fd1'],['tri','#7bcf7b'],['hex','#f4a742'],['sq','#f7d54a'],['tri','#8e6fd1']],PT={hex:'50,4 92,27 92,73 50,96 8,73 8,27',tri:'50,8 94,90 6,90',sq:'12,12 88,12 88,88 12,88',pent:'50,5 95,38 78,92 22,92 5,38'};
 $('mshp').innerHTML=Array.from({length:16},(_,i)=>{const [k,c]=SH[i%SH.length],side=i%2?1:0,x=side?72+Math.random()*25:3+Math.random()*25,y=6+Math.random()*80,z=26+Math.random()*30;
  return '<svg class="fs" viewBox="0 0 100 100" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;width:'+z.toFixed(0)+'px;animation-delay:-'+(Math.random()*6).toFixed(1)+'s;--r:'+((Math.random()-.5)*50).toFixed(0)+'deg"><polygon points="'+PT[k]+'" fill="'+c+'" stroke="#2b2b2b" stroke-width="6" stroke-linejoin="round"/></svg>'}).join('');
 // cartoon explosion: spiky rays + layered orange/yellow smoke puffs + a bright core
 function boomSVG(){const r=Math.random,n=13+Math.floor(r()*7);let sp='',cl='';
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(r()-.5)*.3,len=(i%2?78:112)+r()*40,w=.075+r()*.03,bx=Math.cos(a)*40,by=Math.sin(a)*40;
   sp+='<polygon points="'+(Math.cos(a-w)*40).toFixed(1)+','+(Math.sin(a-w)*40).toFixed(1)+' '+(Math.cos(a)*len).toFixed(1)+','+(Math.sin(a)*len).toFixed(1)+' '+(Math.cos(a+w)*40).toFixed(1)+','+(Math.sin(a+w)*40).toFixed(1)+'" fill="#ee5a24"/>'}
  for(const [c,R,k] of[['#ee5a24',50,.5],['#f58b1e',43,.42],['#fbbf24',33,.36],['#fde68a',20,.3]]){for(let j=0;j<9;j++){const a=j/9*Math.PI*2+r()*.5,d=R*(.45+r()*.12),rr=R*(.46+r()*.18);cl+='<circle cx="'+(Math.cos(a)*d).toFixed(1)+'" cy="'+(Math.sin(a)*d*.9).toFixed(1)+'" r="'+rr.toFixed(1)+'" fill="'+c+'"/>'}cl+='<circle r="'+(R*.62).toFixed(1)+'" fill="'+c+'"/>'}
  let rays='';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;rays+='M0 0L'+(Math.cos(a)*22).toFixed(1)+' '+(Math.sin(a)*22).toFixed(1)}
  return '<svg viewBox="-150 -150 300 300" aria-hidden="true">'+sp+cl+'<path d="'+rays+'" stroke="#fff8d0" stroke-opacity=".8" stroke-width="2.2"/></svg>'}
 window.boomAt=function(x,y,size){const d=document.createElement('div');d.className='boom';const s=size||(110+Math.random()*90);d.style.cssText='left:'+x+'px;top:'+y+'px;width:'+s+'px;height:'+s+'px;--r:'+((Math.random()-.5)*40).toFixed(0)+'deg;--r2:'+((Math.random()-.5)*16).toFixed(0)+'deg';d.innerHTML=boomSVG();$('mfx').appendChild(d);setTimeout(()=>d.remove(),1100)};
 const pre=()=>ov.style.display!=='none'&&['mm','mq','ms','mcl'].includes(ov.dataset.v);
 setInterval(()=>{if(!pre()||document.hidden)return;const left=Math.random()<.5,W2=innerWidth,H2=innerHeight;if(W2<640&&Math.random()<.5)return;
  boomAt((left?.04+Math.random()*.2:.76+Math.random()*.2)*W2,(.1+Math.random()*.78)*H2)},1500);
 ov.addEventListener('pointerdown',e=>{if(pre()&&!e.target.closest('button,input,.card'))boomAt(e.clientX,e.clientY,150)});
})();

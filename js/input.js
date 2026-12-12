/* INPUT: mouse, touch, keyboard */
cv.onpointerdown=e=>{audio();const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(e.pointerType==='mouse'){mouse.down=true;mouse.x=x;mouse.y=y;mouse.seen=true;return}
 const role=x<W/2?'move':'aim';for(const id in pt)if(pt[id].role===role)delete pt[id];pt[e.pointerId]={role,sx:x,sy:y,x,y};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(e.pointerType==='mouse'){mouse.x=x;mouse.y=y;mouse.seen=true}else if(pt[e.pointerId]){pt[e.pointerId].x=x;pt[e.pointerId].y=y}};
cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerType==='mouse')mouse.down=false;delete pt[e.pointerId]};
addEventListener('mouseup',()=>{mouse.down=false});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;audio();const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=true;if(k>='1'&&k<='8'&&running)up(k-1);if(running&&!e.repeat){if(k==='e')toggleAuto('f');if(k==='r')toggleAuto('s');if(k==='u')toggleUp()}if(k===' ')e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.down=false});

// auto fire (E) and auto spin (R, the barrel turns 20 degrees per second); on touch screens two buttons by the minimap
let AUTOF=false,AUTOS=false,spinA=0;
const TOUCHUI=('ontouchstart' in window)||matchMedia('(pointer:coarse)').matches;
function toggleAuto(w){if(w==='f')AUTOF=!AUTOF;else{AUTOS=!AUTOS;spinA=P.ang||0}autoUi(true)}
function autoUi(force){const show=running&&ov.style.display==='none'&&!P.dead,a=$('auto'),st=$('autost');
 if(force!==true&&autoUi.k===''+show+AUTOF+AUTOS+W+H)return;autoUi.k=''+show+AUTOF+AUTOS+W+H;
 a.style.display=show&&TOUCHUI?'flex':'none';$('afire').classList.toggle('on',AUTOF);$('aspin').classList.toggle('on',AUTOS);
 const ms=Math.round(Math.max(96,Math.min(150,Math.min(W,H)*.26)));a.style.right=(ms+22)+'px';a.style.bottom='calc(env(safe-area-inset-bottom,0px) + 40px)';
 st.style.display=show&&!TOUCHUI&&(AUTOF||AUTOS)?'block':'none';st.textContent=[AUTOF?'Auto fire (E)':'',AUTOS?'Auto spin (R)':''].filter(Boolean).join('  \u00b7  ')}
for(const [id,w] of[['afire','f'],['aspin','s']]){const b=$(id);b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();audio();toggleAuto(w)}}

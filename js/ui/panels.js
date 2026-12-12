/* UI/PANELS: class picker + upgrade panel (DOM) */
function renderCls(){const el=$('cls');if(!P.ask||P.dead){el.style.display='none';return}el.style.display='flex';el.innerHTML='<div class="ct">Choose your class</div>';
 for(const c of opts(P)){const b=document.createElement('button');b.innerHTML='<img src="'+icon(c)+'"><b>'+CL[c].nm+'</b><span class="lv">Lv '+CL[c].lv+'</span>';b.onpointerdown=e=>{e.preventDefault();pickCls(c)};el.appendChild(b)}
 const x=document.createElement('button');x.className='skip';x.textContent=P.cls==='base'&&P.lvl<20?'Skip (Spinner at Lv 20)':'Not now';x.onpointerdown=e=>{e.preventDefault();P.ask=false};el.appendChild(x)}
function renderUp(){const sg=P.pts+P.st.join()+P.cls+P.ask+P.lvl+P.dead;if(sg===sig)return;sig=sg;
 upEl.innerHTML='<div class="ph'+(P.pts?' hot':'')+'"><span>Upgrades</span><b>'+P.pts+'</b><i class="tg">'+(upEl.classList.contains('min')?'\u25b8':'\u25be')+'</i></div>';upEl.firstChild.onpointerdown=e=>{e.preventDefault();toggleUp()};renderCls();
 UP.forEach((s,i)=>{const b=document.createElement('button');b.style.setProperty('--c',s.col);b.className=P.pts>0&&P.st[i]<MAXPT?'':'off';let pips='';for(let j=0;j<MAXPT;j++)pips+='<i'+(j<P.st[i]?' class="on"':'')+'></i>';
  b.innerHTML='<em>'+(i+1)+'</em>'+s.n+'<u>'+pips+'</u>';b.onpointerdown=e=>{e.preventDefault();up(i)};upEl.appendChild(b)});
 const mb=(txt,fn,alt)=>{const b=document.createElement('button');b.className='util'+(alt?' alt':'');b.textContent=txt;b.onpointerdown=e=>{e.preventDefault();fn()};upEl.appendChild(b)};
 if(opts(P).length&&!P.ask&&!P.dead)mb('Classes',()=>{P.ask=true});
 mb('Wiki',()=>openWiki('tree'),1)}

function toggleUp(){upEl.classList.toggle('min');const t=upEl.querySelector('.tg');if(t)t.textContent=upEl.classList.contains('min')?'\u25b8':'\u25be'}

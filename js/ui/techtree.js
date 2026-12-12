/* UI/TECHTREE: tech tree screen (renderTree/2 = old; renderTree3 = active) */
function renderTree(){const el=$('tree'),lvs=[1].concat(TIERS);let h='<div class="th"><b>Tech tree</b><button id="tx">Close</button></div>';
 for(const lv of lvs){h+='<div class="tr"><div class="tl">Level '+lv+(Object.values(CL).some(c=>c.lv===lv)?'':' \u00b7 no tanks yet')+'</div><div class="tn">';
  for(const k in CL){const c=CL[k];if(c.lv!==lv)continue;const st=P.cls===k?' cur':anc(k,P.cls)?' path':opts(P).includes(k)?' av':'';
   h+='<div class="nd'+st+'"><img src="'+icon(k)+'"><b>'+c.nm+'</b>'+(c.from.length?'<span>from '+c.from.map(f=>CL[f].nm).join(' / ')+'</span>':'<span>start</span>')+'</div>'}
  h+='</div></div>'}
 el.innerHTML=h;el.style.display='block';$('tx').onpointerdown=()=>{el.style.display='none'}}
function renderTree2(){const el=$('tree'),cols=[1].concat(TIERS),pos={},by={};
 for(const k in CL)(by[CL[k].lv]=by[CL[k].lv]||[]).push(k);
 const my=k=>{const f=CL[k].from.filter(p=>pos[p]);return f.length?f.reduce((s,p)=>s+pos[p].y,0)/f.length:0};
 let rows=1;cols.forEach((lv,ci)=>{const ks=(by[lv]||[]).slice().sort((a,b)=>my(a)-my(b));ks.forEach((k,ri)=>{pos[k]={x:ci*150+8,y:ri*112+28}});rows=Math.max(rows,ks.length)});
 const w=cols.length*150+10,h=rows*112+40;let svg='',nodes='',hd='';
 cols.forEach((lv,ci)=>{hd+='<div class="tc" style="left:'+(ci*150+8)+'px;top:4px">'+(lv===1?'Start':'Lv '+lv)+'</div>'});
 for(const k in CL){const c=CL[k],p=pos[k],on=anc(k,P.cls);
  for(const f of c.from){const q=pos[f],x1=q.x+92,y1=q.y+46,x2=p.x,y2=p.y+46,hot=anc(f,P.cls)&&on,av=f===P.cls&&opts(P).includes(k);
   svg+='<path d="M'+x1+' '+y1+'C'+(x1+28)+' '+y1+','+(x2-28)+' '+y2+','+x2+' '+y2+'" fill="none" stroke="'+(hot?'#5b8def':av?'#7bdc7b':'rgba(43,43,43,.4)')+'" stroke-width="'+(hot||av?3:1.5)+'"/>'}
  const st=P.cls===k?' cur':on?' path':opts(P).includes(k)?' av':'';
  nodes+='<div class="nd'+st+'" style="left:'+p.x+'px;top:'+p.y+'px"><img src="'+icon(k)+'"><b>'+c.nm+'</b><span>'+(c.from.length?'from '+c.from.map(f=>CL[f].nm).join(' / '):'start')+'</span></div>'}
 el.innerHTML='<div class="th"><b>Tech tree</b><button id="tx">Close</button></div><div class="tw" style="width:'+w+'px;height:'+h+'px">'+hd+'<svg width="'+w+'" height="'+h+'">'+svg+'</svg>'+nodes+'</div>';
 el.style.display='block';$('tx').onpointerdown=()=>{el.style.display='none'}}
let TSEL=null,TREEHOST=null;
function renderTree3(sel){const el=TREEHOST||$('tree'),sx=el.scrollLeft,sy=el.scrollTop;if(sel!==undefined)TSEL=sel;if(!CL[TSEL])TSEL=null;
 const cols=[1].concat(TIERS),pos={},by={},A=new Set(),CH=new Set();
 for(const k in CL)if(!CL[k].boss&&!CL[k].inf)(by[CL[k].lv]=by[CL[k].lv]||[]).push(k);
 const my=k=>{const f=CL[k].from.filter(p=>pos[p]);return f.length?f.reduce((s,p)=>s+pos[p].y,0)/f.length:0};
 let rows=1;cols.forEach((lv,ci)=>{const ks=(by[lv]||[]).slice().sort((a,b)=>my(a)-my(b));ks.forEach((k,ri)=>{pos[k]={x:ci*150+8,y:ri*112+28}});rows=Math.max(rows,ks.length)});
 const upc=k=>CL[k].from.forEach(p=>{A.add(p);upc(p)});
 if(TSEL){upc(TSEL);for(const k in CL)if(CL[k].from.includes(TSEL))CH.add(k)}
 const w=cols.length*150+10,h=rows*112+40;let svg='',nodes='',hd='';
 cols.forEach((lv,ci)=>{hd+='<div class="tc" style="left:'+(ci*150+8)+'px;top:4px">'+(lv===1?'Start':'Lv '+lv)+'</div>'});
 for(const k in CL){const c=CL[k],p=pos[k],on=anc(k,P.cls);if(c.boss||c.inf)continue;
  for(const f of c.from){const q=pos[f],x1=q.x+92,y1=q.y+46,x2=p.x,y2=p.y+46;let col='rgba(43,43,43,.4)',sw=1.5;
   if(TSEL){if(k===TSEL||A.has(k)){col='#ffd166';sw=3.5}else if(f===TSEL){col='#7bdc7b';sw=3.5}else col='rgba(43,43,43,.12)'}
   else if(anc(f,P.cls)&&on){col='#5b8def';sw=3}else if(f===P.cls&&opts(P).includes(k)){col='#7bdc7b';sw=3}
   svg+='<path d="M'+x1+' '+y1+'C'+(x1+28)+' '+y1+','+(x2-28)+' '+y2+','+x2+' '+y2+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'"/>'}
  let st=P.cls===k?' cur':on?' path':opts(P).includes(k)?' av':'';
  if(TSEL)st=k===TSEL?' sel':A.has(k)?' anc':CH.has(k)?' chd':' dim';
  nodes+='<div class="nd'+st+'" data-k="'+k+'" style="left:'+p.x+'px;top:'+p.y+'px"><img src="'+icon(k)+'"><b>'+c.nm+'</b><span>'+(c.from.length?'from '+c.from.map(f=>CL[f].nm).join(' / '):'start')+'</span></div>'}
 const info=TSEL?'<div class="ti"><b>'+CL[TSEL].nm+'</b> \u00b7 unlocks at Lv '+CL[TSEL].lv+' \u00b7 comes from: '+(CL[TSEL].from.length?CL[TSEL].from.map(f=>CL[f].nm).join(' / '):'nothing (start)')+' \u00b7 leads to: '+([...CH].map(k=>CL[k].nm).join(', ')||'nothing yet')+'</div>':'<div class="ti">Tap a tank to see what it comes from and what it leads to.</div>';
 el.innerHTML=(TREEHOST?'':'<div class="th"><b>Tech tree</b><button id="tx">Close</button></div>')+info+'<div class="tw" style="width:'+w+'px;height:'+h+'px">'+hd+'<svg width="'+w+'" height="'+h+'">'+svg+'</svg>'+nodes+'</div>';
 el.style.display='block';el.scrollLeft=sx;el.scrollTop=sy;if($('tx'))$('tx').onclick=()=>{el.style.display='none'};
 el.querySelectorAll('.nd').forEach(n=>n.onclick=e=>{e.stopPropagation();renderTree3(TSEL===n.dataset.k?null:n.dataset.k)});
 el.querySelector('.tw').onclick=()=>renderTree3(null)}

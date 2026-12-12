/* RENDER/SCENE: camera (lookCam) and draw() - world, shapes, bullets, HUD text */
function lookCam(){let lx=0,ly=0;const k=CL[P.cls];
 if(k.look&&!P.dead){let vx=0,vy=0;const ta=Object.keys(pt).length;
  if(mouse.seen&&!ta){vx=(mouse.x-W/2)/(W/2);vy=(mouse.y-H/2)/(H/2)}
  else for(const id in pt){const p=pt[id];if(p.role==='aim'){vx=(p.x-p.sx)/60;vy=(p.y-p.sy)/60}}
  const m=Math.hypot(vx,vy),e=Math.max(0,Math.min(1,(m-.55)/.45));if(m>0){lx=vx/m*e;ly=vy/m*e}}
 const rr=k.rng*(1+.005*(P.r-k.r)/GROW)*LOOK;camx+=(lx*rr-camx)*.08;camy+=(ly*rr-camy)*.08}
/* stealth tanks fade out slowly during the last second of their timer; you still see your own tank faintly */
const rrect=(x,y,w,h,r)=>{X.beginPath();if(X.roundRect)X.roundRect(x,y,w,h,r);else X.rect(x,y,w,h)};
// cartoon HUD panel: paper with a thick ink outline and a hard offset shadow
const inkPanel=(x,y,w,h,r)=>{X.save();X.fillStyle=INK;rrect(x+3,y+3,w,h,r);X.fill();X.fillStyle=PAPER;rrect(x,y,w,h,r);X.fill();X.lineWidth=2.5;X.strokeStyle=INK;X.stroke();X.restore()};
function stAlpha(t,V){if(!CL[t.cls].stealth)return 1;const a=Math.max(0,Math.min(1,(t.sl||0)/Math.min(60,t.slm||300)));return(t===V||SPEC)?Math.max(.25,a):a} // your own tank stays faintly visible to you; everyone else (teammates too) goes fully invisible, except in spectator mode where every stealth tank shows faintly
function draw(){
 X=ctx;X.setTransform(dpr,0,0,dpr,0,0);X.fillStyle=C.out;X.fillRect(0,0,W,H);
 const V=SPEC&&specT?specT:P;{const vk=CL[V.cls],sm=(vk.smax||SIZE_MAX)-1,vm=(VIEW0+(VIEW1-VIEW0)*(sm>0?Math.max(0,Math.min(1,(V.r/vk.r-1)/sm)):0));zs+=(1/vm-zs)*.05}lookCam();specz+=((SPEC?SPECZ:1)-specz)*.05;const z=zoom*zs*specz,cx=V.x+camx,cy=V.y+camy,hw=W/2/z,hh=H/2/z;
 X.save();X.translate(W/2,H/2);X.scale(z,z);X.translate(-cx,-cy);
 X.fillStyle=C.bg;X.fillRect(0,0,WS,WS);
 X.fillStyle='rgba(0,0,0,.06)';if(MZ)X.fillRect(WS/2-MZP*2,WS/2-MZP*2,MZP*4,MZP*4);else{X.beginPath();X.arc(WS/2,WS/2,CR,0,TAU);X.fill()}
 const x0=Math.max(0,cx-hw),x1=Math.min(WS,cx+hw),y0=Math.max(0,cy-hh),y1=Math.min(WS,cy+hh);
 X.strokeStyle=C.grid;X.lineWidth=1;X.beginPath();
 for(let x=Math.ceil(x0/40)*40;x<=x1;x+=40){X.moveTo(x,y0);X.lineTo(x,y1)}
 for(let y=Math.ceil(y0/40)*40;y<=y1;y+=40){X.moveTo(x0,y);X.lineTo(x1,y)}
 X.stroke();X.strokeStyle='#4a4a52';X.lineWidth=30;X.strokeRect(-15,-15,WS+30,WS+30);
 drawZones();{const vw=WL.filter(w=>!(w[0]>x1||w[0]+w[2]<x0||w[1]>y1||w[1]+w[3]<y0));X.lineWidth=6;X.strokeStyle='rgba(0,0,0,.3)';for(const w of vw)X.strokeRect(w[0],w[1],w[2],w[3]);X.fillStyle='#5a5a62';for(const w of vw)X.fillRect(w[0],w[1],w[2],w[3]);X.lineWidth=3} // shapes and tanks drawn after this reuse this line width, so it must go back to 3 // outline pass first, then the fill, so joined walls read as one shape
 for(const s of shapes){if(s.x<x0-90||s.x>x1+90||s.y<y0-90||s.y>y1+90)continue;X.globalAlpha=s.fi>0?1-s.fi/120:1;X.fillStyle=s.col;
  if(s.dia){X.beginPath();for(let i=0;i<4;i++){const q=s.a+i*TAU/4,rr=i%2?s.r*1.15:s.r*.8;X.lineTo(s.x+Math.cos(q)*rr,s.y+Math.sin(q)*rr)}X.closePath();X.fill();X.stroke()}else if(s.sh){const ga=s.ga||0,f0=X.fillStyle,sk=X.strokeStyle;X.save();X.translate(s.x,s.y);X.rotate(ga);X.fillStyle='#999';X.strokeStyle='#727272';X.beginPath();X.rect(0,-s.r*.34,s.r*1.5,s.r*.68);X.fill();X.stroke();X.restore();X.fillStyle=f0;X.strokeStyle=sk;X.beginPath();X.arc(s.x,s.y,s.r,0,TAU);X.fill();X.stroke()} // Factory shooter drone: a tiny tank, circle body with a barrel
  else poly(s.x,s.y,s.r,s.n,s.a+(s.dr&&s.n===4?Math.PI/4:0));
  if(s.hp<s.mhp)bar(s.x,s.y+s.r+8,Math.min(60,s.r*1.4),s.hp/s.mhp,'#6c6')}X.globalAlpha=1;
 for(const b of bullets){if(b.dl>0||b.x<x0-90||b.x>x1+90||b.y<y0-90||b.y>y1+90)continue;const f=b.dead?Math.max(0,1-b.fd/FADE):1;X.globalAlpha=f;X.fillStyle=b.o.col;if(b.mine)poly(b.x,b.y,b.r*1.25*(2-f),3,b.a);else{X.beginPath();X.arc(b.x,b.y,b.r*(2-f),0,TAU);X.fill();X.stroke()}}X.globalAlpha=1;
 for(const t of tanks){const sal=stAlpha(t,V);if(sal<.01&&!(t.sp>0)){X.globalAlpha=1;continue}if(t.sp>0)X.globalAlpha=.5;else if(sal<1)X.globalAlpha=sal;drawGun(t);if(CL[t.cls].tur&&CL[t.cls].tbelow)turret(t,false);if(CL[t.cls].tent)infTent(t);if(CL[t.cls].teeth)teeth(t);if(CL[t.cls].hive)hiveBack(t);X.fillStyle=t.col;body(t);if(CL[t.cls].scar)scars(t);if(CL[t.cls].hive)hiveMouth(t);if(CL[t.cls].dur){const f=t.fb===undefined?1:t.fb,hh=Math.max(36,t.r*1.8),bx=t.x-t.r-12,by=t.y-hh/2;X.fillStyle='rgba(0,0,0,.4)';X.fillRect(bx-3,by-1,7,hh+2);X.fillStyle=t.lk?'#e44':'#f5a623';X.fillRect(bx-2,by+hh*(1-f),5,hh*f)} X.fillStyle=t.col;if(CL[t.cls].deco==='sq'){X.save();X.translate(t.x,t.y);X.rotate(t.ang+.26);X.fillStyle='#0092b8';X.strokeStyle='#007aa3';X.lineWidth=3;X.fillRect(-.38*t.r,-.38*t.r,.76*t.r,.76*t.r);X.strokeRect(-.38*t.r,-.38*t.r,.76*t.r,.76*t.r);X.restore()}if(t.hit>.02){X.globalAlpha=Math.min(1,t.hit)*sal;X.fillStyle='#fff';body(t);X.globalAlpha=1}if(CL[t.cls].tur)turret(t,true);if(t.cls==='infest'&&((t.fm||0)>20||(t.fr||0)>20))mergeFx(t);if(sal>.05&&t.hp<t.mhp-1)bar(t.x,t.y+t.r*(CL[t.cls].tri||1)+10,Math.max(44,t.r*1.6),t.hp/t.mhp,'#6c6');X.globalAlpha=1}
 drawFX();X.restore();
 // score pill (top left) and leaderboard (top right), drawn as glass panels
 {const sc='Score '+Math.floor(V.tot),cn=V.cls==='base'?'':CL[V.cls].nm;X.font='800 15px '+HF;const w1=X.measureText((SPEC?V.nm+'  ':'')+sc).width;X.font='600 12px '+HF;const w2=cn?X.measureText(cn).width+10:0,pw=w1+w2+24;
  inkPanel(10,10,pw,32,16);X.textAlign='left';X.textBaseline='middle';X.fillStyle=INK;X.font='800 15px '+HF;X.fillText((SPEC?V.nm+'  ':'')+sc,22,27);if(cn){X.fillStyle='rgba(43,43,43,.6)';X.font='600 12px '+HF;X.fillText(cn,22+w1+10,27)}X.textBaseline='alphabetic'}
 const lb=tanks.concat(P.dead&&!SPEC?[P]:[]).filter(t=>!t.boss).sort((a,b)=>b.tot-a.tot).slice(0,5);
 {const lw=Math.min(178,W*.4),lx=W-lw-10,lh=26+lb.length*20;inkPanel(lx,10,lw,lh,14);X.textBaseline='middle';X.textAlign='left';X.fillStyle='rgba(43,43,43,.55)';X.font='700 10px '+HF;X.fillText('LEADERBOARD',lx+12,23);
  lb.forEach((t,i)=>{const y=44+i*20;if(t===V){X.fillStyle='rgba(47,143,232,.2)';rrect(lx+5,y-10,lw-10,20,8);X.fill()}
   X.fillStyle=TEAMS&&t.tm?TCOL[t.tm]:t===V?'#1d6fc4':INK;X.font=(t===V?'800':'600')+' 12px '+HF;X.textAlign='left';X.fillText((i+1)+'  '+t.nm.slice(0,12),lx+12,y);X.textAlign='right';X.fillText(Math.floor(t.tot),lx+lw-12,y)}); X.textBaseline='alphabetic'}
 drawFeed();drawTimer();drawMini(V,cx,cy,hw,hh);
 {const bw=Math.min(380,W*.6),bx=W/2-bw/2,by=H-36,f=Math.min(1,V.xp/need(V));inkPanel(bx,by,bw,22,11);
  if(f>0){const g=X.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,'#f5c542');g.addColorStop(1,'#ffdf7a');X.fillStyle='#ffd24d';rrect(bx+2,by+2,Math.max(18,(bw-4)*f),18,9);X.fill()}
  X.textAlign='center';X.textBaseline='middle';X.font='800 12px '+HF;X.fillStyle=INK;X.fillText('Lv '+V.lvl+(V.pts?' \u00b7 '+V.pts+' upgrade'+(V.pts>1?'s':''):''),W/2,by+12);X.textBaseline='alphabetic'}
 for(const id in pt){const p=pt[id],dx=p.x-p.sx,dy=p.y-p.sy,d=Math.hypot(dx,dy)||1,k=Math.min(d,60)/d;X.globalAlpha=.4;X.strokeStyle=C.txt;X.lineWidth=2;X.beginPath();X.arc(p.sx,p.sy,60,0,TAU);X.stroke();X.fillStyle=C.txt;X.beginPath();X.arc(p.sx+dx*k,p.sy+dy*k,24,0,TAU);X.fill();X.globalAlpha=1}
}

/* RENDER/TANKS: poly(), bar(), drawGun() - tank & barrel visuals */
function poly(x,y,r,n,a){X.beginPath();for(let i=0;i<n;i++){const q=a+i*TAU/n;X.lineTo(x+Math.cos(q)*r,y+Math.sin(q)*r)}X.closePath();X.fill();X.stroke()}
function bar(x,y,w,f,col){X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x-w/2,y,w,5);X.fillStyle=col;X.fillRect(x-w/2+1,y+1,(w-2)*Math.max(0,f),3)}
function body(t){const k=CL[t.cls];if(k.tread){const R=t.r*1.25,f=X.fillStyle,sk=X.strokeStyle,lw=X.lineWidth;X.fillStyle='#444';X.strokeStyle='#363636';X.lineWidth=Math.max(1.2,t.r*.06);X.beginPath();X.arc(t.x,t.y,R,0,TAU);X.fill();X.stroke();if(!k.tplain){X.strokeStyle='rgba(125,125,125,.35)';X.lineWidth=Math.max(1,t.r*.035);X.beginPath();for(let i=0;i<60;i++){const q=i*TAU/60;X.moveTo(t.x+Math.cos(q)*t.r*1.06,t.y+Math.sin(q)*t.r*1.06);X.lineTo(t.x+Math.cos(q)*R*.97,t.y+Math.sin(q)*R*.97)}X.stroke()}X.fillStyle=f;X.strokeStyle=sk;X.lineWidth=lw} // Epsilon: dark ribbed ring around the body, drawn over the gun roots
 if(k.tri)poly(t.x,t.y,t.r*k.tri,3,t.ang);else if(k.sq)poly(t.x,t.y,t.r*k.sq,4,t.ang+Math.PI/4);else{X.beginPath();X.arc(t.x,t.y,t.r,0,TAU);X.fill();X.stroke()}} // tank body: circle, or triangle if class has tri (value = size vs radius)
function turret(t,over){const k=CL[t.cls],u=t.r/UNIT,hv=Math.round((k.dk?78:153)+(k.dk?150:102)*(t.hit||0)); // turret guns and their round caps, turning on their own (Auto Gunner family, Tri Bot)
 X.save();X.translate(t.x,t.y);X.fillStyle='rgb('+hv+','+hv+','+hv+')';X.strokeStyle='#727272';X.lineWidth=Math.max(1.5,t.r*.1);
 k.g.forEach((gg,i)=>{if(!gg.tur||(!k.tbelow||!!gg.top)!==over)return;const W=(gg.w||k.bw)*u,L=t.r*(gg.ln||k.ln)*(gg.ml||1),home=t.ang+(gg.a||0)*RAD,m=t.tz&&t.tz[i],ta=m?m.a:(gg.arc?home:home+3),mr=(gg.mx||0)*t.r;
  X.save();X.translate(Math.cos(home)*mr,Math.sin(home)*mr);X.save();X.rotate(ta);X.translate(-(t.gr[i]||0)*10*u,0);X.fillRect(0,-W/2,L,W);X.strokeRect(0,-W/2,L,W);X.restore();
  X.beginPath();X.arc(0,0,t.r*(gg.cr||.55),0,TAU);X.fill();X.stroke();X.restore()});
 X.restore()}
function drawGun(t){const k=CL[t.cls],u=t.r/UNIT;X.save();X.translate(t.x,t.y);
 if(k.rim==='disc'){X.fillStyle='#666';X.strokeStyle='#555';X.beginPath();X.arc(0,0,t.r*(k.dr||1.64),0,TAU);X.fill();X.stroke()} // Omega: one smooth continuous gun all the way around
 if(k.rim==='dark'){X.fillStyle='#4d4d52';poly(0,0,t.r+(k.rw||8)*t.r/k.r,48,0)} // plain dark round ring around the body (Prototype)
 if(k.rim==='ring'){X.fillStyle='#4d4d52';poly(0,0,t.r+(k.rw||16)*t.r/k.r,6,t.sa)}
 if(k.rim==='shuriken'){X.fillStyle='#3d3d3d';X.strokeStyle='#2c2c2c';X.lineWidth=Math.max(1.5,t.r*.09);X.lineJoin='round';for(let i=0;i<6;i++){const q=t.sa+i*TAU/6,P4=[[q-.3,.95],[q+.3,.95],[q+.42,1.5],[q-.18,1.5]];X.beginPath();P4.forEach(([an,rr],n)=>X[n?'lineTo':'moveTo'](Math.cos(an)*t.r*rr,Math.sin(an)*t.r*rr));X.closePath();X.fill();X.stroke()}} // Shuriken: 6 slanted dark blades, spinning
 if(k.rim==='razor'){X.fillStyle='#3d3d3d';X.strokeStyle='#2c2c2c';X.lineWidth=Math.max(1.5,t.r*.09);X.lineJoin='miter';for(let i=0;i<6;i++){const q=t.sa+i*TAU/6;X.beginPath();X.moveTo(Math.cos(q-.47)*t.r*.95,Math.sin(q-.47)*t.r*.95);X.lineTo(Math.cos(q+.1)*t.r*1.45,Math.sin(q+.1)*t.r*1.45);X.lineTo(Math.cos(q+.47)*t.r*.95,Math.sin(q+.47)*t.r*.95);X.closePath();X.fill();X.stroke()}} // Razor: 6 swept dark blades, spinning
 if(k.rim==='oct'){X.fillStyle='#444';poly(0,0,t.r*1.27,8,t.ang+.3927)}if(k.rim==='hx'){X.fillStyle='#444';poly(0,0,t.r*1.3,6,t.ang+.5236)}if(k.rim==='spikes'){X.fillStyle='#444';X.beginPath();for(let i=0;i<24;i++){const q=t.sa+i*TAU/24,rr=i%2?t.r*1.03:t.r*1.38;X.lineTo(Math.cos(q)*rr,Math.sin(q)*rr)}X.closePath();X.fill();X.stroke()}
 const hv=Math.round((k.dk?78:153)+(k.dk?150:102)*(t.hit||0));X.fillStyle='rgb('+hv+','+hv+','+hv+')';
 k.g.map((gg,i)=>[gg,i]).sort((p,q)=>(p[0].up?1:0)-(q[0].up?1:0)||(q[0].mine?1:0)-(p[0].mine?1:0)||(p[0].base?1:0)-(q[0].base?1:0)||(q[0].back?1:0)-(p[0].back?1:0)).forEach(([gg,i])=>{if(gg.hid||gg.tur)return;const W=(gg.w||k.bw)*u,L=t.r*(gg.ln||k.ln)*(gg.ml||1),sty=gg.sty||k.sty;X.save();X.rotate(t.ang+gg.a*RAD);X.translate(-(t.gr[i]||0)*(k.dur?20:10)*u,(gg.o||0)*u);
  if(sty==='dia'){const R=t.r*(gg.dr||1.9),c=t.r*(gg.dc||1.6),d=R-c;X.fillStyle='#4d4d52';X.strokeStyle='#363636';X.beginPath();for(let i=0;i<4;i++){const q=i*TAU/4,cs=Math.cos(q),sn=Math.sin(q);X.lineTo(cs*c+sn*d,sn*c-cs*d);X.lineTo(cs*c-sn*d,sn*c+cs*d)}X.closePath();X.fill();X.stroke()} // Predator: plain dark diamond plate, corners cut flat (drawn over the rear guns, under the mine layers)
  else if(sty==='trum'){X.beginPath();X.moveTo(0,-W*.25);X.lineTo(L,-W/2);X.lineTo(L,W/2);X.lineTo(0,W*.25);X.closePath();X.fill();X.stroke()}
  else if(sty==='bbuss'){const r=t.r,x1=1.9*r,f0=1.87*r;X.fillRect(0,-W/2,x1,W);X.strokeRect(0,-W/2,x1,W);X.beginPath();X.moveTo(f0,-.55*r);X.lineTo(L,-.94*r);X.lineTo(L,.94*r);X.lineTo(f0,.55*r);X.closePath();X.fill();X.stroke()} // Blunderbuss: barrel + flared muzzle
  else if(sty==='splt'){X.fillRect(0,-W/2,L,W);X.strokeRect(0,-W/2,L,W);const c0=L-.26*t.r;X.fillStyle='#555';X.fillRect(c0,-W/2,L-c0,W);X.strokeRect(c0,-W/2,L-c0,W)} // Split Shot: gun with dark muzzle band
  else if(sty==='buck'){const x0=28*u,x1=47*u,m=L-.33*t.r;X.beginPath();X.moveTo(x0,-31*u);X.lineTo(x1,-W/2);X.lineTo(x1,W/2);X.lineTo(x0,31*u);X.closePath();X.fill();X.stroke();X.fillRect(x1,-W/2,m-x1,W);X.strokeRect(x1,-W/2,m-x1,W);X.beginPath();X.moveTo(m,-W/2);X.lineTo(L,-.72*t.r);X.lineTo(L,.72*t.r);X.lineTo(m,W/2);X.closePath();X.fill();X.stroke()} // Buckshot: Shotgunner gun + flared muzzle
  else if(sty==='bnty'){const R=t.r,xe=1.37*R;X.beginPath();X.moveTo(xe,-W*.5);X.lineTo(L,-W*.455);X.lineTo(L,W*.455);X.lineTo(xe,W*.5);X.closePath();X.fill();X.stroke()} // Bounty Hunter: long barrel a little wider at the base than at the tip (recoils; the plate is the fixed 'dbnty' gun)
  else if(sty==='dhit'){const R=t.r,e=1.19*R,h=1.32*R,pth=(r,x)=>{X.beginPath();X.moveTo(x,-r);X.arc(0,0,r,-Math.PI/2,Math.PI/2,true);X.lineTo(x,r);X.closePath()};const f=X.fillStyle;X.fillStyle='#3f3f3f';pth(h,e);X.fill();X.fillStyle='#555';pth(h-.14*R,e-.1*R);X.fill();X.fillStyle=f} // Hitman: big dark D-shaped plate under the body (fixed)
  else if(sty==='dbnty'){const f=X.fillStyle,sk=X.strokeStyle,lj=X.lineJoin,R=t.r,xe=1.37*R,xs=.7*R,B=(gg.bw||35)*u;X.lineJoin='round';X.fillStyle='#3d3d3d';X.strokeStyle='#2d2d2d';X.beginPath();X.moveTo(xs,-B*.61);X.lineTo(xe,-B*.57);X.lineTo(xe,B*.57);X.lineTo(xs,B*.61);X.closePath();X.fill();X.stroke();X.fillStyle=f;X.strokeStyle=sk;X.lineJoin=lj} // Bounty Hunter plate: dark, never recoils
  else if(sty==='clus'){const x0=28*u,x1=47*u;X.beginPath();X.moveTo(x0,-31*u);X.lineTo(x1,-W/2);X.lineTo(x1,W/2);X.lineTo(x0,31*u);X.closePath();X.fill();X.stroke();X.fillRect(x1,-W/2,L-x1,W);X.strokeRect(x1,-W/2,L-x1,W)}
  else if(sty==='bshp'){X.beginPath();X.moveTo(0,-W/2);X.lineTo(L,-W*.28);X.lineTo(L,W*.28);X.lineTo(0,W/2);X.closePath();X.fill();X.stroke()} // Battleship: drone barrel wide at the base, narrow at the tip
  else if(sty==='necr'){X.beginPath();X.moveTo(0,-W*.32);X.lineTo(L,-W*.5);X.lineTo(L,W*.5);X.lineTo(0,W*.32);X.closePath();X.fill();X.stroke()} // Necromancer spawner: a short trapezoid, wider at the tip
  else if(sty==='drn'){X.beginPath();X.moveTo(0,0);X.lineTo(L,-W*.75);X.lineTo(L,W*.75);X.closePath();X.fill();X.stroke()} // Drone Maker spawner: a triangle that widens away from the body
  else if(sty==='mini'){const R=t.r,hh=gg.h*R;X.fillRect(1.27*R,-hh/2,.63*R,hh)} // Minigun: one thin barrel (recoils)
  else if(sty==='gat'){const R=t.r;X.fillRect(1*R,-W/2,L-1*R,W);X.strokeRect(1*R,-W/2,L-1*R,W)} // Gatling/Rotary: two same-length guns stacked on each barrel, each recoils on its own
  else if(sty==='dhouse'){const R=t.r,a0=(gg.x0||1.26)*R,a1=(gg.x1||2.02)*R,hh=(gg.hh||.78)*R;X.fillStyle='#7a7a7a';X.fillRect(a0,-hh,a1-a0,2*hh)} // Minigun housing / pod (fixed)
  else if(sty==='dshr'){const R=t.r,pts=[[.7,-.95],[1.78,-.74],[1.78,-.46],[1.38,0],[1.78,.46],[1.78,.74],[.7,.95]];X.fillStyle='#444';X.beginPath();for(const [x,y] of pts)X.lineTo(x*R,y*R);X.closePath();X.fill()} // Shrapnel: fixed dark flared mount with a V notch the barrel sits in
  else if(sty==='drec'){const R=t.r,pts=[[.7,-.95],[1.78,-.74],[1.78,-.46],[1.38,0],[1.78,.46],[1.78,.74],[.7,.95]];X.fillStyle='#444';X.beginPath();for(const [x,y] of pts)X.lineTo(x*R,y*R);X.closePath();X.fill();X.fillStyle='#555';X.fillRect(1.05*R,-.4*R,.4*R,.8*R)} // Recursive: Shrapnel mount plus an inner square
  else if(sty==='dfrag'){const R=t.r;X.fillStyle='#444';X.beginPath();for(const [x,y] of [[.67,-.85],[.67,.85],[2.04,.68],[1.5,.34],[2.25,0],[1.53,-.34],[2.04,-.68]].sort(()=>0))X.lineTo(x*R,y*R);X.closePath();X.fill();X.fillStyle='#555';X.fillRect(.94*R,-.59*R,.34*R,1.18*R)} // Fragment: fixed dark mount with a zig-zag front edge
  else if(sty==='plas'){const R=t.r;X.fillRect(0,-W/2,L,W);X.strokeRect(0,-W/2,L,W);X.fillStyle='#444';const c0=L-.37*R;X.fillRect(c0,-W/2,L-c0,W);X.strokeRect(c0,-W/2,L-c0,W)} // Plasma barrel: grey tube with a dark muzzle cap (recoils)
  else if(sty==='dplas'){const R=t.r;X.fillStyle='#444';const hs=gg.hs||1;X.beginPath();for(const [x,y] of [[.67,-.76],[1.24,-.44],[1.72,-.44],[1.72,.44],[1.24,.44],[.67,.76]])X.lineTo(x*R,y*hs*R);X.closePath();X.fill();X.fillStyle='#555';X.fillRect(1.28*R,-.3*hs*R,.38*R,.6*hs*R)} // Plasma: fixed dark mount behind the barrel
  else if(sty==='dpuls'){const R=t.r;X.fillStyle='#444';X.beginPath();for(const [x,y] of [[.67,-1.5],[1.2,-1.1],[1.72,-1.1],[1.72,1.1],[1.2,1.1],[.67,1.5]])X.lineTo(x*R,y*R);X.closePath();X.fill();X.fillStyle='#555';for(const sg of[-1,1])X.fillRect(1.28*R,(sg*.68-.3)*R,.38*R,.6*R)} // Pulsar: fixed dark mount for the twin barrels
  else if(sty==='ptube'){const R=t.r,c0=t.col;X.fillStyle='#4d4d52';X.strokeStyle='#3a3a3a';X.fillRect(.9*R,-.48*R,1.3*R,.96*R);X.strokeRect(.9*R,-.48*R,1.3*R,.96*R);X.fillStyle='#808080';X.fillRect(1.05*R,-.36*R,1.0*R,.72*R);X.fillStyle=c0;X.fillRect(1.15*R,-.25*R,.7*R,.5*R)} // Plasma cosmetic tube: dark case, grey frame, team-coloured core (fixed)
  else if(sty==='dbase'){const R=t.r,hh=gg.hh*R,a0=gg.x0*R,a1=gg.x1*R;if(gg.bev){const q=.72,m=.12*R,pg=(x0,x1,h0,h1)=>{X.beginPath();X.moveTo(x0,-h0);X.lineTo(x1,-h1);X.lineTo(x1,h1);X.lineTo(x0,h0);X.closePath();X.fill()};X.fillStyle='#444';pg(a0,a1,hh*q,hh);X.fillStyle='#555';pg(a0+m,a1-.13*R,hh*q-m,hh-m)}else{X.fillStyle='#444';X.fillRect(a0,-hh,a1-a0,2*hh);X.fillStyle='#555';X.fillRect(a0,-hh+.12*R,a1-a0-.13*R,2*hh-.24*R)}} // dark cosmetic base: never recoils
  else if(sty==='stub'){X.fillStyle='#999';X.fillRect(.9*t.r,-.4*t.r,.66*t.r,.8*t.r);X.strokeRect(.9*t.r,-.4*t.r,.66*t.r,.8*t.r)} // Omega: small barrel marking the facing direction
  else if(sty==='dring'){const R=t.r,a0=(gg.x0||1.75)*R,a1=(gg.x1||2.03)*R,hh=(gg.hh||.6)*R;X.fillStyle='#444';X.fillRect(a0,-hh,a1-a0,2*hh)} // Rotary black ring trim: fixed
  else if(sty==='epm'){const R=t.r;X.beginPath();X.moveTo(1.17*R,-.47*R);X.lineTo(1.67*R,-.7*R);X.lineTo(1.67*R,.7*R);X.lineTo(1.17*R,.47*R);X.closePath();X.fill();X.stroke()} // Epsilon 35px mine layer: flared wedge
  else if(sty==='dwall'){const f=X.fillStyle,sk=X.strokeStyle,lw=X.lineWidth;X.fillStyle='#3f3f3f';X.strokeStyle='#363636';X.fillRect(0,-W/2,L,W);X.strokeRect(0,-W/2,L,W);const m=Math.max(2,W*.16);X.fillStyle='#545454';X.fillRect(m,-W/2+m,L-2*m,W-2*m);X.fillStyle=f;X.strokeStyle=sk;X.lineWidth=lw} // Epsilon dark cosmetic wall: never fires or recoils
  else if(sty==='wall'){const R=t.r,f=X.fillStyle;X.fillStyle='#555';X.fillRect(.38*R,-.535*R,.79*R,1.07*R);X.strokeRect(.38*R,-.535*R,.79*R,1.07*R);X.fillStyle=f;X.fillRect(1.17*R,-W/2,L-1.17*R,W);X.strokeRect(1.17*R,-W/2,L-1.17*R,W)} // Castle/Fortress gun: a dark mount block, then the barrel
  else if(sty==='tri1'){X.beginPath();X.moveTo(35*u,0);X.lineTo(51*u,-21*u);X.lineTo(51*u,21*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='tri2'){X.beginPath();const m=-Math.sign(gg.o||1)*u;X.moveTo(30*u,17*m);X.lineTo(42*u,12*m);X.lineTo(42*u,-12*m);X.lineTo(24*u,-7.5*m);X.closePath();X.fill();X.stroke()}
  else if(sty==='trum2'){X.beginPath();X.moveTo(34*u,-2*u);X.lineTo(59.5*u,-18.5*u);X.lineTo(59.5*u,18.5*u);X.lineTo(34*u,2*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='stack'){X.fillRect(0,-W/2,L,W);X.strokeRect(0,-W/2,L,W);for(let j=0;j<5;j++){const xx=L*(.45+.11*j);X.beginPath();X.moveTo(xx,-W/2);X.lineTo(xx,W/2);X.stroke()}}
  else if(sty==='rngs'){const R=t.r,x0=.8*R,x1=gg.x1*R,x2=gg.x2*R,sh=gg.sh*R,eh=gg.eh*R;X.fillRect(x0,-sh,x1-x0,2*sh);X.strokeRect(x0,-sh,x1-x0,2*sh);const s2=sh*1.08;X.beginPath();X.moveTo(x1,-s2);X.lineTo(x2,-eh);X.lineTo(x2,eh);X.lineTo(x1,s2);X.closePath();X.fill();X.stroke()} // Range Spiker: long straight barrel that flares into a trumpet mouth
  else if(sty==='spk7'){X.beginPath();X.moveTo(32*u,-7*u);X.lineTo(60*u,-20*u);X.lineTo(60*u,20*u);X.lineTo(32*u,7*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='spk9'){X.beginPath();X.moveTo(34*u,-8*u);X.lineTo(66*u,-23*u);X.lineTo(66*u,23*u);X.lineTo(34*u,8*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='spk6'){X.beginPath();X.moveTo(34*u,-8*u);X.lineTo(70*u,-24*u);X.lineTo(70*u,24*u);X.lineTo(34*u,8*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='spk5'){X.beginPath();X.moveTo(24*u,-3*u);X.lineTo(44*u,-12*u);X.lineTo(44*u,12*u);X.lineTo(24*u,3*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='spk4'){X.beginPath();X.moveTo(24*u,-4*u);X.lineTo(44*u,-22*u);X.lineTo(44*u,22*u);X.lineTo(24*u,4*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='spkp'){X.beginPath();X.moveTo(32*u,-7*u);X.lineTo(56*u,-22*u);X.lineTo(56*u,22*u);X.lineTo(32*u,7*u);X.closePath();X.fill();X.stroke()} // Predator: longer mine layer that sticks out past the ring
  else if(sty==='spk3'){X.beginPath();X.moveTo(30*u,-9*u);X.lineTo(52*u,-29*u);X.lineTo(52*u,29*u);X.lineTo(30*u,9*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='shaped'){const R=t.r;for(const [a,b,h] of [[.9,1.87,.89],[2.74-.01,3.19,.92],[1.87,2.74,1]]){X.fillRect(a*R,-W*h/2,(b-a)*R,W*h);X.strokeRect(a*R,-W*h/2,(b-a)*R,W*h)}} // Shaped Charge: three stepped barrel segments (recoil) behind the fixed dark mount
  else if(sty==='anti'){X.beginPath();X.moveTo(28*u,-25*u);X.lineTo(64*u,-W/2);X.lineTo(L,-W/2);X.lineTo(L,W/2);X.lineTo(64*u,W/2);X.lineTo(28*u,25*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='laser'){X.fillRect(0,-W/2,L,W);X.strokeRect(0,-W/2,L,W);if(!k.lzc||t.lz>0){X.save();X.strokeStyle=gg.lc||'#e60000';X.lineWidth=1.5;X.beginPath();X.moveTo(L,0);X.lineTo(k.lzl||600,0);X.stroke();X.restore()}} // Agent: cosmetic pointer, red beam out to 600px
  else if(sty==='magblk'){X.beginPath();X.moveTo(24*u,-29*u);X.lineTo(46*u,-24*u);X.lineTo(67*u,-24*u);X.lineTo(67*u,24*u);X.lineTo(46*u,24*u);X.lineTo(24*u,29*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='mark'){X.beginPath();X.moveTo(28*u,-17.8*u);X.lineTo(49*u,-W/2);X.lineTo(L,-W/2);X.lineTo(L,W/2);X.lineTo(49*u,W/2);X.lineTo(28*u,17.8*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='spk2'){X.beginPath();X.moveTo(32*u,-7*u);X.lineTo(52*u,-23*u);X.lineTo(52*u,23*u);X.lineTo(32*u,7*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='spk8'){X.beginPath();X.moveTo(38*u,-8*u);X.lineTo(58*u,-24*u);X.lineTo(58*u,24*u);X.lineTo(38*u,8*u);X.closePath();X.fill();X.stroke()}
  else if(sty==='spk'){X.beginPath();X.moveTo(24*u,-7*u);X.lineTo(44*u,-23*u);X.lineTo(44*u,23*u);X.lineTo(24*u,7*u);X.closePath();X.fill();X.stroke()}
  else{const bx=(gg.bx||0)*u;X.fillRect(bx,-W/2,L-bx,W);X.strokeRect(bx,-W/2,L-bx,W);if(k.tip){const f=X.fillStyle;X.fillStyle=k.tip;X.fillRect(L-9*u,-W/2,9*u,W);X.strokeRect(L-9*u,-W/2,9*u,W);X.fillStyle=f}}
  X.restore()});
 if(k.ram){const c=Math.cos(t.ang),sn=Math.sin(t.ang),r=t.r,W=(a,b)=>[(a*c-b*sn)*r,(a*sn+b*c)*r],max=t.shm||100,pts=SHLD_PTS,tip=(f,sc)=>{X.beginPath();pts.forEach(([a,b],n)=>{const q=W(a*sc+(1-sc)*.95,b*sc);X[n?'lineTo':'moveTo'](q[0],q[1])});X.closePath()};
  if(t.shp===undefined||t.shp>0){X.save();X.globalAlpha*=.6+.4*Math.min(1,(t.shp===undefined?max:t.shp)/max);X.fillStyle='#454545';X.strokeStyle='#363636';X.lineWidth=Math.max(1.5,t.r*.07);X.lineJoin='miter';tip(0,1);X.fill();X.stroke();X.fillStyle='#575757';tip(0,.72);X.fill();X.strokeStyle='#e8e8e8';X.lineWidth=Math.max(1,t.r*.05);const a1=W(1.34,0),a2=W(1.46,0);X.beginPath();X.moveTo(a1[0],a1[1]);X.lineTo(a2[0],a2[1]);X.stroke();X.restore()}
  else{X.save();X.globalAlpha*=.28;X.strokeStyle='#555';X.setLineDash([4,4]);X.lineWidth=1.5;tip(0,1);X.stroke();X.restore()}} // Plower ram shield: broken = only a faint outline while it recharges
 if(k.shield){X.fillStyle='#444';X.beginPath();X.moveTo(0,0);X.arc(0,0,t.r*k.shield,t.ang+(k.sa0||1.2),t.ang+(k.sa1||5.08));X.closePath();X.fill()} // smooth armour arc behind the tank
 if(k.rim==='gear'){X.fillStyle='#555';X.beginPath();X.arc(0,0,t.r*1.25,0,TAU);X.fill()}
 if(k.rim==='half'){X.fillStyle='#3d3d3d';X.beginPath();const a0=t.ang+Math.PI/2,N=28;for(let i=0;i<=N;i++){const q=a0+i*Math.PI/N,rr=t.r*(i%2?1.3:1.42);X.lineTo(Math.cos(q)*rr,Math.sin(q)*rr)}X.closePath();X.fill();X.stroke()}
 if(k.rim==='hd'){const R=t.r*k.hr,H=t.r*k.hx,z=t.r*(k.hz||0);X.save();X.rotate(t.ang);X.fillStyle='#444';X.beginPath();X.moveTo(H,-R);X.lineTo(0,-R);
  if(z){for(let i=0;i<=72;i++){const q=-Math.PI/2-i*Math.PI/72,rr=R+(i%2?0:z);X.lineTo(Math.cos(q)*rr,Math.sin(q)*rr)}}else X.arc(0,0,R,-Math.PI/2,Math.PI/2,true);
  X.lineTo(H,R);X.closePath();X.fill();X.stroke();X.restore()}
 if(k.rim==='prime'){const R=t.r*k.hr,H=t.r*k.hx,lw=Math.max(1.5,t.r*.07);X.save();X.rotate(t.ang);X.lineWidth=lw;X.lineJoin='miter';X.fillStyle='#3f3f3f';X.strokeStyle='#333';X.beginPath();X.moveTo(H,-R);X.lineTo(0,-R);X.arc(0,0,R,-Math.PI/2,Math.PI/2,true);X.lineTo(H,R);X.closePath();X.fill();X.stroke();
  X.strokeStyle='rgba(120,120,120,.38)';X.lineWidth=Math.max(1,t.r*.03);X.beginPath();for(let i=0;i<=40;i++){const q=Math.PI/2+i*Math.PI/40;X.moveTo(Math.cos(q)*R*.78,Math.sin(q)*R*.78);X.lineTo(Math.cos(q)*R*.97,Math.sin(q)*R*.97)}X.stroke(); // tread ridges
  X.fillStyle='#555';X.strokeStyle='#444';X.lineWidth=lw;X.beginPath();X.rect(-.33*t.r,-R*.9,.72*t.r,R*1.8);X.fill();X.stroke();X.beginPath();X.rect(.43*t.r,-R*.9,.69*t.r,R*1.8);X.fill();X.stroke();X.restore()}
 X.restore()}

// Infestation / Infected: scar marks cut across the body (clipped to the body circle)
function scars(t){const R=t.r;X.save();X.beginPath();X.arc(t.x,t.y,R*.97,0,TAU);X.clip();X.translate(t.x,t.y);X.rotate(t.ang);X.lineCap='round';
 X.strokeStyle='rgba(60,10,70,.75)';X.lineWidth=Math.max(1.5,R*.07);X.beginPath();X.moveTo(-R*.9,-R*.55);X.lineTo(R*.8,R*.45);X.stroke();
 X.lineWidth=Math.max(1.2,R*.05);X.beginPath();X.moveTo(-R*.6,R*.7);X.lineTo(R*.2,-R*.1);X.lineTo(R*.9,-R*.6);X.stroke();
 X.strokeStyle='rgba(255,230,255,.55)';X.lineWidth=Math.max(1,R*.03);for(let i=0;i<5;i++){const u=-.45+i*.22;X.beginPath();X.moveTo(R*u-R*.07,R*(u*.58)-R*.16);X.lineTo(R*u+R*.07,R*(u*.58)+R*.16);X.stroke()} // stitches
 X.restore()}

// Infestation / Infected: white spikes around the body, like teeth (drawn under the body so only the points show)
function teeth(t){const R=t.r,n=Math.max(10,Math.round(R*.28)),h=R*.4,w=Math.PI/n*.8;X.save();X.fillStyle='#fff';X.strokeStyle='#bdb3c4';X.lineWidth=Math.max(1,R*.05);X.lineJoin='round';
 for(let i=0;i<n;i++){const a=t.ang+i*TAU/n;X.beginPath();X.moveTo(t.x+Math.cos(a-w)*R*.95,t.y+Math.sin(a-w)*R*.95);X.lineTo(t.x+Math.cos(a)*(R+h),t.y+Math.sin(a)*(R+h));X.lineTo(t.x+Math.cos(a+w)*R*.95,t.y+Math.sin(a+w)*R*.95);X.closePath();X.fill();X.stroke()}X.restore()}

// Hive (Infestation): pink-purple triangle with small tentacles at the corners and white teeth along the edges. Drawn under the body so only the tips show.
function hiveBack(t){const k=CL[t.cls],R=t.r*k.tri,T=performance.now()/260;X.save();X.lineCap='round';X.lineJoin='round';X.strokeStyle='#a23fb0';X.lineWidth=Math.max(2,t.r*.1);
 for(let v=0;v<3;v++)for(const o of[-.2,.2]){const i=v*2+(o>0?1:0),a=t.ang+v*TAU/3+o,L=t.r*.6,w=Math.sin(T+i*1.7)*t.r*.2,c=Math.cos(a),n=Math.sin(a);
  X.beginPath();X.moveTo(t.x+c*R*.7,t.y+n*R*.7);X.quadraticCurveTo(t.x+c*(R+L*.5)-n*w,t.y+n*(R+L*.5)+c*w,t.x+c*(R+L)+n*w*.7,t.y+n*(R+L)-c*w*.7);X.stroke()}
 X.fillStyle='#fff';X.strokeStyle='#bdb3c4';X.lineWidth=Math.max(1,t.r*.04);
 for(let i=0;i<3;i++){const a0=t.ang+i*TAU/3,a1=t.ang+(i+1)*TAU/3,x0=t.x+Math.cos(a0)*R,y0=t.y+Math.sin(a0)*R,x1=t.x+Math.cos(a1)*R,y1=t.y+Math.sin(a1)*R,ex=x1-x0,ey=y1-y0,el=Math.hypot(ex,ey),am=(a0+a1)/2,nx=Math.cos(am),ny=Math.sin(am),bw=R*.09,h=R*.28;
  for(let j=0;j<5;j++){const s=(j+.5)/5,px=x0+ex*s,py=y0+ey*s,ux=ex/el*bw,uy=ey/el*bw;X.beginPath();X.moveTo(px-ux,py-uy);X.lineTo(px+nx*h,py+ny*h);X.lineTo(px+ux,py+uy);X.closePath();X.fill();X.stroke()}}
 X.restore()}
// Infestation pieces: a ring fills while two of the same stage stay together (pink) or while a lone piece rebuilds its twin (gold)
function mergeFx(t){const m=t.fm||0,r=t.fr||0,f=Math.min(1,Math.max(m,r)/INFMERGE);X.save();X.lineCap='round';X.strokeStyle=r>m?'#ffe9a8':'#ffd1fb';X.lineWidth=4;X.beginPath();X.arc(t.x,t.y,t.r+9,-Math.PI/2,-Math.PI/2+f*TAU);X.stroke();
 if(m>r&&t.pa&&!t.pa.dead){X.globalAlpha*=.5;X.lineWidth=3;X.setLineDash([6,8]);X.beginPath();X.moveTo(t.x,t.y);X.lineTo(t.pa.x,t.pa.y);X.stroke()}X.restore()}
function hiveMouth(t){const r=t.r*.3;X.save();X.translate(t.x,t.y);X.rotate(t.ang);X.fillStyle='#4a1752';X.strokeStyle='#2f0d36';X.lineWidth=Math.max(1,t.r*.05);X.beginPath();X.ellipse(0,0,r,r*.8,0,0,TAU);X.fill();X.stroke();
 X.fillStyle='#fff';for(let i=0;i<8;i++){const a=i*TAU/8+.2,c=Math.cos(a),n=Math.sin(a),b=r*.18;X.beginPath();X.moveTo(c*r-n*b,n*r*.8+c*b);X.lineTo(c*r*.45,n*r*.36);X.lineTo(c*r+n*b,n*r*.8-c*b);X.closePath();X.fill()}X.restore()} // small toothy mouth in the middle of the Hive

// Infestation: tentacles trailing behind it, as if it drags them along. They stream out opposite to where it is heading and wave; faster = longer and straighter.
function infTent(t){const v=Math.hypot(t.vx||0,t.vy||0)*VK;if(v>.4){const a=Math.atan2(t.vy,t.vx);t.td=t.td===undefined?a:t.td+wrapA(a-t.td)*.12}else if(t.td===undefined)t.td=t.ang;
 const sp=Math.min(1,v/1.3),back=t.td+Math.PI,T=performance.now()/300;X.save();X.lineCap='round';X.strokeStyle='#9b3da8';
 for(let i=0;i<5;i++){const a=back+(i-2)*.3,c=Math.cos(a),n=Math.sin(a),L=t.r*(1.1+.9*sp)*(i%2?1:.8),w=Math.sin(T-i*.9)*t.r*(.28-.1*sp),x0=t.x+c*t.r*.7,y0=t.y+n*t.r*.7;
  X.lineWidth=Math.max(2,t.r*.13);X.beginPath();X.moveTo(x0,y0);X.bezierCurveTo(x0+c*L*.35-n*w,y0+n*L*.35+c*w,x0+c*L*.7+n*w,y0+n*L*.7-c*w,x0+c*L-n*w*.6,y0+n*L+c*w*.6);X.stroke()}
 X.restore()}

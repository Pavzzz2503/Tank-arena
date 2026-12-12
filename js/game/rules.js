/* RULES: stat calc S(), XP/level, class options, ancestry */
const S=t=>{const k=CL[t.cls],u=t.st,m=i=>1+UP[i].c*u[i]/MAXPT;return{mhp:k.hp*m(0)*(t.hpm||1),bhp:k.bhp*m(1),dmg:k.dmg*m(2),bs:k.bs*m(3),rg:k.rg*m(4)/60,bd:k.body*m(5),rl:k.rl*m(6)*.06,sp:k.mv*m(7)*(t.mvm||1)/540}};
const need=t=>XPB+t.lvl*XPL;
const ptsFor=l=>l<=10?2:l<=20?1:l<=50?((l-20)%3===0?1:0):l<=100?((l-50)%5===0?1:0):l<=150?((l-100)%10===0?1:0):((l-150)%50===0?1:0);
const opts=t=>Object.keys(CL).filter(c=>CL[c].from.includes(t.cls)&&t.lvl>=CL[c].lv&&CL[c].lv>t.tier);
const QL=new Set(TIERS);
const anc=(c,t)=>c===t||CL[t].from.some(p=>anc(c,p));
function stick(b,dt){if(!b.st){b.st=1;b.x-=b.vx*dt;b.y-=b.vy*dt}}

/* UI/WIKI: wiki overlay (Tanks / Tech tree / Mechanics / Achievements) + achievements (saved in localStorage) */
const ACH=[ // id, icon, name, description, test(stats, P) -> true when earned
 ['k1','\u{1F5E1}','First blood','Destroy another tank.',s=>s.kills>=1],
 ['k25','\u{1F3AF}','Hunter','Destroy 25 tanks.',s=>s.kills>=25],
 ['k100','⚔','Slayer','Destroy 100 tanks.',s=>s.kills>=100],
 ['k500','\u{1F451}','Warlord','Destroy 500 tanks.',s=>s.kills>=500],
 ['b1','\u{1F6F8}','Boss slayer','Destroy a boss.',s=>s.boss>=1],
 ['b5','\u{1F409}','Boss hunter','Destroy 5 bosses.',s=>s.boss>=5],
 ['g20','\u{1F9CC}','Giant slayer','Destroy a tank 20 or more levels above you.',s=>s.giant>=1],
 ['l15','⬆','Getting started','Reach level 15.',s=>s.lvl>=15],
 ['l45','\u{1F4C8}','Veteran','Reach level 45.',s=>s.lvl>=45],
 ['l75','\u{1F525}','Elite','Reach level 75.',s=>s.lvl>=75],
 ['l110','\u{1F48E}','Master','Reach level 110.',s=>s.lvl>=110],
 ['l150','\u{1F31F}','Legend','Reach level 150.',s=>s.lvl>=150],
 ['l180','\u{1F680}','Almost there','Reach level 180.',s=>s.lvl>=180],
 ['l220','\u{1F389}','Congrats','Reach level 220.',s=>s.lvl>=220],
 ['l400','\u{1F92F}','How?','Reach level 400. (secret)',s=>s.lvl>=400,1],
 ['prm','\u{1F3C1}','The pinnacle','Play the Prime.',s=>s.cls.prime],
 ['cln','\u{1F631}','What?','Destroy a Cleaner tank. (secret)',s=>s.clean>=1,1],
 ['imp','\u{1F9B8}','Impossible!','Destroy a boss while playing Basic. (secret)',s=>s.basicBoss>=1,1],
 ['inw','\u{1F9EF}','Exterminator','Win Infestation mode by destroying every piece of the boss.',s=>(s.infw||0)>=1],
 ['c10','\u{1F3B2}','Experimenter','Play 10 different tanks.',s=>Object.keys(s.cls).length>=10],
 ['c25','\u{1F4DA}','Tinkerer','Play 25 different tanks.',s=>Object.keys(s.cls).length>=25],
 ['c50','\u{1F9EA}','Collector','Play 50 different tanks.',s=>Object.keys(s.cls).length>=50],
 ['call','\u{1F3C6}','Completionist','Play every tank in the tech tree.',s=>Object.keys(CL).filter(k=>!CL[k].boss&&!CL[k].inf).every(k=>s.cls[k])],
 ['t5','⏱','Survivor','Stay alive for 5 minutes in one life.',s=>s.life>=18000],
 ['t15','\u{1F6E1}','Unkillable','Stay alive for 15 minutes in one life.',s=>s.life>=54000],
 ['sc1','\u{1F4B0}','Ten thousand','Reach a score of 10,000.',s=>s.score>=1e4],
 ['sc2','\u{1F911}','Hundred thousand','Reach a score of 100,000.',s=>s.score>=1e5],
 ['wsh','⚓','Admiral','Play the Warship.',s=>s.cls.warship],
 ['plw','\u{1F69C}','Bulldozer','Play the Plower.',s=>s.cls.plower],
 ['eps','\u{1F300}','Curveball','Play the Epsilon.',s=>s.cls.epsilon],
 ['d10','\u{1F480}','Persistent','Die 10 times. (secret)',s=>s.deaths>=10,1],
 ['d50','♻','Never give up','Die 50 times. (secret)',s=>s.deaths>=50,1]];
let AST={kills:0,boss:0,giant:0,lvl:0,deaths:0,life:0,score:0,cls:{},got:{}},AQ=[],AT=0;
try{const j=JSON.parse(localStorage.ta_ach||'null');if(j)AST=Object.assign(AST,j)}catch(e){}
function achSave(){try{localStorage.ta_ach=JSON.stringify(AST)}catch(e){}}
function achCheck(){for(const a of ACH)if(!AST.got[a[0]]){let ok=false;try{ok=a[4](AST)}catch(e){}if(ok){AST.got[a[0]]=1;AQ.push(a);achSave()}}}
function achKill(t){if(SPEC)return;if(t.boss){if(!(t.gen>0)){AST.boss++;if(P.cls==='base')AST.basicBoss=(AST.basicBoss||0)+1}}else{if(/^clean/.test(t.cls))AST.clean=(AST.clean||0)+1;AST.kills++;if(t.lvl>=P.lvl+20)AST.giant++}achCheck();achSave()}
function achDie(){if(SPEC)return;AST.deaths++;AST.life=0;achCheck();achSave()}
let achN=0;
function achTick(){if(SPEC||!P||P.dead)return;AST.life+=1;AST.lvl=Math.max(AST.lvl,P.lvl);AST.score=Math.max(AST.score,Math.floor(P.tot));if(!AST.cls[P.cls]){AST.cls[P.cls]=1;achSave()}
 if(++achN%30===0)achCheck();
 const el=$('toast');if(AT>0){AT--;if(AT===0)el.classList.remove('show')}else if(AQ.length){const a=AQ.shift();el.innerHTML='\u{1F3C5} Achievement unlocked<small><b>'+a[2]+'</b> – '+a[3]+'</small>';el.classList.add('show');AT=300}}
// ---- wiki screen
const BOSSN={
mship:{w:'Miniboss \u00b7 one boss at a time, back about 90 seconds after it falls',n:'Floats around the arena releasing waves of drones. They orbit it while it is calm and hunt tanks that come near. It does not shoot itself.',t:'Pop its drones first and then go for the ship. It has a lot of health, so bring friends or bring patience. Killing a boss counts toward the boss achievements.'},
fbost:{w:'Miniboss \u00b7 one boss at a time, back about 90 seconds after it falls',n:'A giant dark Speedster that wanders and sprays bullets from five barrels. Below half health it starts hunting nearby tanks and calms down again once it recovers.',t:'Keep your distance while it is hunting, since its bullets and its body both hurt. It is fast, so do not expect to outrun it.'},
cloak:{w:'Miniboss \u00b7 one boss at a time, back about 90 seconds after it falls',n:'Always stealthy and mostly standing still. When a tank comes within 650px and it has a clear line of sight, a red laser lights up for half a second, then it fires one heavy bullet and shows itself for a moment before fading away again. If it takes damage it blinks into view, then walks off to a new spot and stays there, and it keeps shooting while it moves.',t:'Watch for the laser: when it lights, move. It has a long reload, so right after a shot is your window. Hits make it relocate, so chasing it means chasing a ghost.'},
infest:{w:'Miniboss \u00b7 one boss at a time, back about 90 seconds after the last piece falls',n:'A bare purple body that chases the nearest tank it can see. When it dies it splits into two copies of the same size with 80% of the health and 5% more speed, up to 5 times (stages 1 to 5). Copies of the same stage regroup, and two that stay together for about 30 seconds merge into one piece of the stage above, keeping the damage you did as a fraction. A lone piece that stays close to the others rebuilds its missing twin in about 30 seconds. It heals 50 HP per second and sheds a Hive every 20 seconds and whenever a piece dies (20 hives at most). Infected tanks never shed hives.',t:'Keep attacking: a piece that is being shot at stops regrouping, but pieces left alone will merge back up. A ring around a piece shows its merge (pink) or rebuild (gold) progress. Tanks it kills become Infected: weaponless, Basic stats, and anything they kill becomes infected too. Infected tanks, hives and Infestation pieces are all on the same side. The boss only respawns after every piece is gone.'},
hive:{w:'Spawned by the Infestation \u00b7 up to 20 at a time',n:'A big pink-purple triangle with little tentacles and white teeth that never moves. It has 1000 health, regenerates 50 HP per second and hurts anything that touches it (60 body damage). It keeps 5 small 16px drones around it, replaces a lost drone every 2 seconds, and its drones disappear when it does.',t:'Hives are shed by the Infestation every 20 seconds and when a piece dies, so clear them while the pieces are busy. Tanks killed by a hive or its drones become Infected.'},
clean:{w:'Cleanup crew \u00b7 appears when the round ends',n:'Giant yellow tank that walks in from outside the map and hunts everyone. If nobody is in range it keeps marching on the nearest player, so the round always ends.',t:'Not a fair fight and not meant to be. Destroying one is a secret achievement.'},
clean2:{w:'Cleanup crew \u00b7 phase 2 of the round-end cleanup',n:'The upgraded cleanup crew: a double gun that fires in sequence. It marches and hunts just like the first one.',t:'Same advice as the first Cleaner: it only has fewer reasons to be fair.'}};
let WTAB='tanks',WSEL='base';
const WTABS=[['tanks','Tanks'],['tree','Tech tree'],['mech','Mechanics'],['ach','Achievements']];
function openWiki(tab,sel){if(sel&&CL[sel])WSEL=sel;WTAB=tab||WTAB;$('wk').style.display='flex';renderWiki()}
function closeWiki(){$('wk').style.display='none';TREEHOST=null}
function wkName(k){return '<span class="chip" data-k="'+k+'">'+CL[k].nm+'</span>'}
/* WEAPONS table: one row per kind of weapon on the tank (front guns, turret, mine layer, drone spawner...), with that weapon's own numbers (class stats with the per-gun changes applied) */
function wkWeapons(c){const gs=c.g.filter(g=>!g.cos&&!g.hid),r1=v=>Math.round(v*10)/10,f=(gs.find(x=>!x.drone&&!x.tur&&!x.sep)||{}).rlx||1,rows=new Map();
 for(const g of gs){let kind,dmg,hp,sp,rng,rl;const w=g.w||c.bw;
  if(g.drone){kind='Drone spawner';dmg=c.dmg*(g.dm||1);hp=c.bhp*(g.hm||1);sp=c.bs;rng=g.rng||c.rng;rl=c.rl+'ms, one drone at a time (limit '+c.md+')'}
  else if(g.tur){kind='Auto turret';dmg=g.ad!==undefined?g.ad:c.dmg*(g.dm||1);hp=g.ah!==undefined?g.ah:c.bhp*(g.hm||1);sp=g.as!==undefined?g.as:c.bs*(g.bsm||1);rng=g.rng||c.rng;rl=Math.round(g.ar!==undefined?g.ar:c.rl*(g.rlx||1))+'ms'}
  else{kind=g.mine?'Mine layer (limit '+(g.mcap||c.mx||8)+')':'Gun';dmg=c.dmg*(g.dm||1);hp=c.bhp*(g.hm||1);sp=c.bs*(g.bsm||1);rng=g.mine?'laid at the tank':(g.rng||c.rng)+'px';rl=c.dur?'fire meter':Math.round(g.sep!==undefined?g.sep:c.rl*(c.ind?(g.rlx||1):f))+'ms'+(c.seq&&g.sep===undefined?' each, in turn':'')}
  if(typeof rng==='number')rng+='px';
  const key=[kind,w,r1(dmg),r1(hp),r1(sp),rng,rl].join('|'),o=rows.get(key);if(o)o.n++;else rows.set(key,{n:1,kind,w,dmg:r1(dmg),hp:r1(hp),sp:r1(sp),rng,rl})}
 if(c.sp){const q=c.sp,e=q.list?q.list[0]:q,kd=q.mine?'mines':q.cv?'curving shards':q.rnd?'bullets in random directions':'bullets';rows.set('sp',{n:1,kind:'Main bullet bursts into '+q.n+' '+kd,w:e.bw,dmg:r1(e.dmg),hp:r1(e.bhp),sp:r1(e.bs),rng:q.cv?'arcs out, curls back in':(q.mine?'laid where it burst, ':'')+(e.rng!==undefined?e.rng+'px':'-'),rl:'when the bullet dies'})}
 for(const g of gs){if(g.mul){const m=g.mul;rows.set('mul',{n:1,kind:'Every '+m.gap+'px the bullet splits in 2 (each split)',w:'\u00d7'+m.s+' size',dmg:'\u00d7'+m.k,hp:'\u00d7'+m.k,sp:'same',rng:'keeps the remaining range',rl:'in flight, spread '+Math.round(m.sp*57.3)+'\u00b0 each side'});break}}
 if(rows.size<2)return '';
 return '<h3>Weapons</h3><table><tr><td><b>Weapon</b></td><td><b>Width</b></td><td><b>Damage</b></td><td><b>HP</b></td><td><b>Speed</b></td><td><b>Range</b></td><td><b>Reload</b></td></tr>'+[...rows.values()].map(x=>'<tr><td>'+(x.n>1?x.n+' x ':'')+x.kind+'</td><td>'+(typeof x.w==='number'?x.w+'px':x.w)+'</td><td>'+x.dmg+'</td><td>'+x.hp+'</td><td>'+x.sp+'</td><td>'+x.rng+'</td><td>'+x.rl+'</td></tr>').join('')+'</table><p style="opacity:.55;font-size:11px">The table above is the tank-wide base. Each weapon here has its own numbers.</p>'}
function wkTank(){const ks=Object.keys(CL).filter(k=>!CL[k].boss&&!CL[k].inf).sort((a,b)=>CL[a].lv-CL[b].lv),c=CL[WSEL]||CL.base,k=CL[WSEL]?WSEL:'base';let l='',last=-1;const bk=Object.keys(CL).filter(x=>CL[x].boss),isB=!!c.boss;
 for(const x of ks){if(CL[x].lv!==last){last=CL[x].lv;l+='<div class="lv">'+(last===1?'START':'LEVEL '+last)+'</div>'}l+='<button data-k="'+x+'"'+(x===k?' class="on"':'')+'><img src="'+icon(x)+'">'+CL[x].nm+'</button>'}
 if(bk.length){l+='<div class="lv">BOSSES</div>';for(const x of bk)l+='<button data-k="'+x+'"'+(x===k?' class="on"':'')+'><img src="'+icon(x)+'">'+CL[x].nm+'</button>'}
 const kids=Object.keys(CL).filter(x=>!CL[x].boss&&!CL[x].inf&&CL[x].from.includes(k)),gs=c.g.filter(g=>!g.cos),dr=c.g.some(g=>g.drone),mn=c.g.some(g=>g.mine),
  row=(a,b)=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>',tags=[];
 if(c.stealth)tags.push('Stealth (invisible while still)');if(c.ram)tags.push('Ram Shield');if(c.look)tags.push('Looks further toward the screen edge');if(c.dur)tags.push('Fire meter instead of reload');if(c.fbb)tags.push('Fires only from a full meter: let go mid-burst and the meter empties, run it dry and wait until it is full again');if(c.fbb)tags.push('Emptier fire meter = stronger bullets (at 0%: +'+c.fbb.d*100+'% damage, +'+c.fbb.h*100+'% bullet HP, +'+c.fbb.s*100+'% speed, +'+c.fbb.r*100+'% range)');if(dr)tags.push('Drone spawner');if(mn)tags.push('Mine layer');if(c.tur)tags.push('Auto turret (aims and fires by itself)');if(gs.some(g=>g.cv))tags.push('Curved bullets');if(c.seq)tags.push('Guns fire in turn');if(c.circ)tags.push('Drones circle you ('+c.circ+'px)');if(c.smax&&c.smax!==SIZE_MAX)tags.push('Max size '+Math.round(c.smax*100)+'%');
 let roles='';try{roles=roleOf(k).names.join(', ')}catch(e){}
 const st=gs.length?row('Health',c.hp)+row('Bullet damage',c.dmg)+row('Bullet HP',c.bhp)+row('Bullet speed',c.bs)+row('Range',c.rng+'px')+row(dr?'Drone spawn every':'Reload',c.rl+'ms')+row('Regen',MELEE_CLS.has(k)?'5 HP/s, +5/s more after 5s unhurt (max 100)':'2 HP/s, +2/s more after 5s unhurt (max 100)')+row('Body damage',c.body)+row('Move speed',c.mv)+row('Barrels',gs.length)+(()=>{const ws=gs.filter(g=>!g.drone&&!g.tur&&!g.mine).map(g=>g.w||c.bw);if(!ws.length)return'';const a=Math.min(...ws),b=Math.max(...ws);return row('Barrel width',(a===b?a:a+'\u2013'+b)+'px')})()+(dr?row('Drone limit',c.md):'')+(mn?row('Mine limit',c.mx||8):'')+row('Radius',c.r+(c.r?'':'')):row('Health',c.hp)+row('Regen',MELEE_CLS.has(k)?'5 HP/s, +5/s more after 5s unhurt (max 100)':'2 HP/s, +2/s more after 5s unhurt (max 100)')+row('Body damage',c.body)+row('Move speed',c.mv)+row('Radius',c.r);
 if(isB){const bn=BOSSN[k]||{w:'',n:''};return '<div class="wkl"><div class="wklist">'+l+'</div><div class="wkd"><div class="big"><img src="'+icon(k)+'"><div><b>'+c.nm+'</b><div style="opacity:.7">'+bn.w+'</div></div></div><p>'+c.info+'</p><table>'+row('Health',c.hp)+(c.rg?row('Regen',c.rg+' HP/s'):'')+(gs.length&&!dr&&k!=='mship'?row('Bullet damage',c.dmg)+row('Bullet HP',c.bhp)+row('Bullet speed',c.bs)+row('Range',c.rng+'px')+row('Reload',c.rl+'ms'):'')+row('Move speed',c.mv)+row('Radius',c.r)+'</table><h3>How it behaves</h3><p>'+bn.n+'</p><h3>Good to know</h3><p>'+bn.t+'</p></div></div>'}
 return '<div class="wkl"><div class="wklist">'+l+'</div><div class="wkd"><div class="big"><img src="'+icon(k)+'"><div><b>'+c.nm+'</b><div style="opacity:.7">Unlocks at level '+c.lv+'</div></div></div><p>'+c.info+'</p><table>'+st+'</table>'+wkWeapons(c)+(roles?'<p style="opacity:.7">Bot role: '+roles+'</p>':'')+
  (tags.length?'<h3>Abilities</h3>'+tags.map(x=>'<span class="tag">'+x+'</span>').join(''):'')+'<h3>Upgrades from</h3>'+(c.from.length?c.from.map(wkName).join(''):'<p>Nothing, this is the starting tank.</p>')+'<h3>Upgrades to</h3>'+(kids.length?kids.map(wkName).join(''):'<p>Final form.</p>')+'<p style="opacity:.55;font-size:11px">Base stats before stat-point upgrades and level growth. Played: '+(AST.cls[k]?'yes':'not yet')+'</p></div></div>'}
function wkMech(){return '<h3>Controls</h3><p>Move with WASD or the left thumb. Aim and shoot with the mouse or the right thumb. Spend upgrade points with keys 1–8 or by tapping.</p>'+
 '<h3>Stat upgrades</h3><p>Each stat has 10 points. At full points: Health +120%, Bullet damage +80%, Regen +500% (multiplier of base), Move speed +50%, Reload −60%, Bullet speed +100%, Bullet HP +80%, Body damage +70%.</p>'+
 '<h3>Level and size</h3><p>Tanks grow as they level, up to 150% of their base radius (a few tanks have different caps). View range starts 25% wider and scales up to 40% at maximum size.</p>'+
 '<h3>Tech tree</h3><p>You get a class choice at levels 15, 30, 45, 75, 110, 150, 180 and 220. Open the Tech tree tab, tap a tank to see where it comes from and what it leads to.</p>'+
 '<h3>Special mechanics</h3><p><b>Fire meter:</b> Gatling-type tanks drain a meter while firing and are locked when it is empty. <b>Drones:</b> drone tanks hunt food and enemies, or hold a formation around you while you fire. <b>Mines:</b> placed behind the tank, capped per tank. <b>Stealth:</b> Assassin and Shuriken turn invisible when still. <b>Ram Shield:</b> the Plower’s front shield has its own health (raised by Health points), no regen, and respawns 5 seconds after it breaks. <b>Curved bullets:</b> Epsilon bullets follow a curve; range is measured to the farthest point of the curve.</p>'+
 '<h3>Bots</h3><p>Each bot class has a role (shooter, sniper, melee, summoner, ambusher and more) that decides how it moves and fights. Bots use line of sight: if a wall blocks their target, they sidestep until it is clear.</p>'+
 '<h3>Maps</h3><p>Pick the map on the start screen. <b>Arena</b> is the original open map with scattered L-shaped walls. <b>Maze</b> has long hallways, many turns and loops, an open room in the middle with the best food, and a wide bay on each side for the team safe zones. Every mode has 24 tanks, you included.</p>'+
 '<h3>Game modes</h3><p><b>Free for all</b> and <b>Red vs Blue</b> are the classic modes. <b>Infestation (co-op)</b>: you and 23 bots all start at level 19 on the blue team and have to destroy the Infestation boss and every piece it splits into before the timer runs out. Tanks it kills turn infected; killing an infected tank cures it. You lose if time runs out or every tank is infected.</p><h3>Bosses and rounds</h3><p>One boss at a time can appear (Mothership, Fallen Booster or Cloaker). Rounds last 15 minutes, then a cleanup phase starts.</p>'}
function wkAch(){const n=ACH.filter(a=>AST.got[a[0]]).length;let h='<p><b>'+n+' / '+ACH.length+'</b> unlocked</p><div class="achbar"><div style="width:'+(n/ACH.length*100)+'%"></div></div>';
 h+='<p style="opacity:.7">Kills '+AST.kills+' · Bosses '+AST.boss+' · Deaths '+AST.deaths+' · Best level '+AST.lvl+' · Tanks played '+Object.keys(AST.cls).length+'</p>';
 for(const a of ACH){const ok=AST.got[a[0]];h+='<div class="ach'+(ok?' ok':'')+'"><i>'+(ok||!a[5]?a[1]:'❓')+'</i><div><b>'+(ok||!a[5]?a[2]:'Secret achievement')+'</b><span>'+(ok||!a[5]?a[3]:'Keep playing to find out.')+'</span></div></div>'}
 return h+'<p><button id="wkr" style="margin-top:14px;padding:6px 12px;border:0;border-radius:8px;background:rgba(255,255,255,.12);color:#fff;font:600 12px system-ui,sans-serif">Reset achievements</button></p>'}
function renderWiki(){const tb=$('wkt'),b=$('wkb');tb.innerHTML=WTABS.map(t=>'<button data-t="'+t[0]+'"'+(t[0]===WTAB?' class="on"':'')+'>'+t[1]+'</button>').join('');
 tb.querySelectorAll('button').forEach(x=>x.onclick=()=>{WTAB=x.dataset.t;renderWiki()});
 TREEHOST=null;if(WTAB==='tree'){TREEHOST=b;renderTree3();return}
 b.innerHTML=WTAB==='tanks'?wkTank():WTAB==='mech'?wkMech():wkAch();b.scrollLeft=0;
 b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{WSEL=x.dataset.k;const y=b.scrollTop;renderWiki();$('wkb').scrollTop=y});
 const r=$('wkr');if(r)r.onclick=()=>{if(confirm('Reset all achievements and stats?')){AST={kills:0,boss:0,giant:0,lvl:0,deaths:0,life:0,score:0,cls:{},got:{}};achSave();renderWiki()}}}
$('wkx').onclick=closeWiki;$('wkb0').onclick=()=>openWiki('tanks');

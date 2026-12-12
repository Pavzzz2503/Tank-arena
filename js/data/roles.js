/* Bot roles: which tanks belong to which AI class, and the numbers each class uses.
   A tank may be in several classes; roleOf() mixes them (see rule below). */
const ROLEL={
 Shooter:['Basic','Blast Lord','Auto Gunner','Auto Double','Auto Triple','Auto Ranger','Tri Bot','Quad Bot','Quin Bot','Auto Bot','Hybrid','Fusion','Duality','Prototype','Chimera','Mutant','Predator','Double','Double Blast','Sideshot','Sidekick','Threeway','Thunder','Triple','Burst','Fourway','Fiveway','Assault','Tri Blast','Four Blast','Storm','Storm Breaker','Storm Blast','Storm Spiker','Surge','Knight','Omicron','Omega','Warrior','Lion','Eclipse','Scatter','Eightway','Crosspiker','Crossfire','Prime'],
 Spammer:['Spammer','Blaster','Assassin','Nemesis','Terminator','Multiplier','Auto Blast'],
 Sniper:['Scout','Sniper','Marksman','Ranger','Magnifier','Agent','Anti Tank','Bounty Hunter','Nemesis','Terminator'],
 Spiker:['Spiker','Trail Maker','Comet','Double Spiker','Mega Spiker','Assault','Asteroid','Side Spiker','Storm Spiker','Tri Spiker','All Spiker','Castle','Fortress','Epsilon','Centaur','Crosspiker','Fragment','Knight','Warrior','Eclipse','Lion','Range Spiker','Mega Range Spiker'],
 Shotgunner:['Shotgunner','Buckshot','Blunderbuss','Split Shot','Multiplier','Cluster'],
 Speedster:['Apex','Trail Maker','Comet','Speedster','Asteroid','Interceptor','Rocket','Centaur','Hypersonic','Swept Wing'],
 Heavy:['Heavy','Cluster','Fragment','Shaped Charge','Castle','Fortress','Epsilon','Eclipse','Lion','Prime'],
 Melee:['Spinner','Sharpy','Smasher','Auto Smasher','Razor','Plower','Infected'],
 Ambusher:['Shuriken'],
 Summoner:['Drone Maker','Commander','Overseer','General','Dominus','Battleship','Warship','Dreadnought','Necromancer','Dreadlord','Overlord','Imperator'],
 Suppressor:['Gatling','Plasma','Gamma','Pulsar','Minigun','Dual Minigun','Rotary','Heavy Rotary','Rotary Cannon']};
/* p = mix priority (higher wins ties of style), tr = target range px, kp = keep distance px,
   fl = flee below this HP fraction, chg = charge when enemy HP fraction is below this,
   tk = aim error multiplier (lower = better tracking), zg = zigzag strength,
   flags: sw gun swerve, hr hit-and-run, fs spam while fleeing, ag spam shots when close, me melee */
const ROLEP={
 Shooter:{p:3,tr:385,kp:150,fl:.10,tk:.5,zg:.9},
 Spammer:{p:2,tr:385,kp:120,fl:.10,chg:.40,tk:.7,zg:.9,sw:1},
 Sniper:{p:5,tr:450,kp:200,fl:.40,tk:.2,zg:.7},
 Spiker:{p:1,tr:385,kp:170,fl:.20,tk:.8,zg:.9,fs:1},
 Shotgunner:{p:3,tr:350,kp:80,fl:.10,tk:.7,zg:.9,ag:1},
 Speedster:{p:6,tr:400,kp:120,fl:.40,tk:.6,zg:1.4,hr:1},
 Heavy:{p:4,tr:400,kp:150,fl:.10,chg:.50,tk:.7,zg:.8},
 Melee:{p:1,tr:350,kp:0,fl:.30,tk:1,zg:.4,me:1},
 Ambusher:{p:1,tr:350,kp:0,fl:.25,tk:1,zg:.2,me:1,am:1}, // stealth melee: stands still until someone is within 80px, kills them, runs off; fights back for a few seconds when hit
 Summoner:{p:1,tr:385,kp:220,fl:.10,tk:.7,zg:.9},
 Suppressor:{p:2,tr:425,kp:260,fl:.20,tk:2.2,zg:.6,sw:1,sup:1}}; // fire-meter tanks: spray with bad aim, ignore small food, back off and avoid everyone while the meter refills
/* Mix rule: longest target range, safest (highest) flee HP, highest charge threshold,
   best (lowest) tracking error, all flags; keep distance and zigzag come from the highest-priority class. */
function roleOf(key){const k=CL[key];if(k.rp)return k.rp;
 let cs=Object.keys(ROLEL).filter(r=>ROLEL[r].includes(k.nm));if(!cs.length)cs=['Shooter'];
 const top=cs.map(r=>ROLEP[r]).sort((a,b)=>b.p-a.p||a.kp-b.kp)[0],o={tr:0,fl:0,chg:0,tk:9,kp:top.kp,zg:top.zg,names:cs};
 for(const r of cs){const p=ROLEP[r];o.tr=Math.max(o.tr,p.tr);o.fl=Math.max(o.fl,p.fl);o.chg=Math.max(o.chg,p.chg||0);o.tk=Math.min(o.tk,p.tk);for(const f of['sw','hr','fs','ag','me','sup','am'])if(p[f])o[f]=1}
 return k.rp=o}
CL.infected.rp={tr:1200,fl:0,chg:0,tk:1,kp:0,zg:.4,names:['Melee']}; // Infected bots hunt from far away, never flee and never stop to rest

/* TUNING: balance numbers, arena size, XP, upgrade list (UP) */
/* =================== TUNING =================== */
const WS=6000,SZW=520,CR=720,NCOM=425,NHEX=5,NDIA=2,NDRN=12,KILLXP=.5; // arena size, team safe zone width/height, center zone radius, food counts, share of a victim's XP given to the killer
let SZH=1600; // team safe zone height (the Maze map sets 1500 so it fits its bays)
const DRFOOD=15,MAXPT=10,BODY=1,HIT=1,FADE=10,XPB=20,XPL=6,SIZE_MAX=1.5,GROW=.3,UNIT=34,TIERS=[10,20,45,75,110,150,180,220],HEALD=5000,SPAWN=3000,RING=false,VIEW0=1.25,VIEW1=1.4,STEALTH=5000,LOOK=.1,SPREAD=.04; // BODY=1: ram damage is exactly the other body's damage per frame (no modifier)
// Upgrades: c = total change at 10 points as a fraction of the class base (regen: f = flat HP/s per point)
const UP=[{n:'Health',c:1.2,col:'#e8556d'},{n:'Bullet HP',c:.8,col:'#f2a93b'},{n:'Damage',c:.8,col:'#d65db1'},{n:'Bullet Speed',c:1,col:'#6cc5f0'},{n:'Regen',c:5,col:'#7bdc7b'},{n:'Body Damage',c:.7,col:'#ff7a45'},{n:'Reload',c:-.6,col:'#5b8def'},{n:'Move Speed',c:.5,col:'#c0a1ff'}];

/* MOMENTUM: velocity kept per frame (was .9). Higher = tanks slide more and change direction slower; top speed stays the same. BOT_TURN = max bot aim turn speed, degrees per second. */
const MOM=.955,BOT_TURN=720,VK=(1-MOM)*9/MOM; // VK: tank vx/vy times VK = real pixels moved per frame (was exactly 1 when MOM was .9), used wherever the AI predicts or measures movement

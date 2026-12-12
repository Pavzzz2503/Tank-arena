#!/usr/bin/env node
/* Tank Arena online server. No dependencies: a tiny HTTP + WebSocket server around the real game simulation.
   Serves the game page at "/" and the game socket at "/ws". Run: node server/server.js   (PORT env var, default 8080) */
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const {create}=require('./sim.js');
const PORT=+process.env.PORT||8080,ROOT=path.join(__dirname,'..');
const SIM_HZ=+process.env.SIM_HZ||30,DT=60/SIM_HZ,TICK=1000/SIM_HZ,SEND_EVERY=1,SHAPES_EVERY=Math.round(SIM_HZ/5); // physics steps of DT frames at SIM_HZ per second, one snapshot per step; food list 5x/s. 30 Hz costs half the CPU of 60 Hz (free hosts have very little CPU) // 60 sim ticks/s, snapshot every 3rd tick (20/s), full food list every 6th snapshot
const api=create();api.init(+process.env.TANKS||0); // TANKS = total tanks in the arena (default: the game's normal count); lower it on weak hosts

// ---------- minimal WebSocket (RFC 6455): text frames, ping/pong, close ----------
function accept(key){return crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}
function frame(op,buf){const n=buf.length;let h;if(n<126)h=Buffer.from([0x80|op,n]);else if(n<65536){h=Buffer.alloc(4);h[0]=0x80|op;h[1]=126;h.writeUInt16BE(n,2)}else{h=Buffer.alloc(10);h[0]=0x80|op;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}return Buffer.concat([h,buf])}
class Conn{constructor(sock){this.sock=sock;this.buf=Buffer.alloc(0);this.rec=null;this.alive=true;this.msgs=0;this.t0=Date.now()
  sock.on('data',d=>{this.buf=Buffer.concat([this.buf,d]);if(this.buf.length>1<<20)return this.close();this.parse()});
  sock.on('close',()=>this.drop());sock.on('error',()=>this.drop())}
 send(obj){if(!this.alive||this.sock.writableLength>1<<19)return;this.sock.write(frame(1,Buffer.from(typeof obj==='string'?obj:JSON.stringify(obj))))}
 parse(){for(;;){const b=this.buf;if(b.length<2)return;let n=b[1]&127,off=2;const op=b[0]&15,masked=b[1]&128;
   if(n===126){if(b.length<4)return;n=b.readUInt16BE(2);off=4}else if(n===127){if(b.length<10)return;n=Number(b.readBigUInt64BE(2));off=10}
   if(n>65536)return this.close();if(b.length<off+(masked?4:0)+n)return;
   let p=b.subarray(off+(masked?4:0),off+(masked?4:0)+n);if(masked){const m=b.subarray(off,off+4);p=Buffer.from(p);for(let i=0;i<p.length;i++)p[i]^=m[i&3]}
   this.buf=b.subarray(off+(masked?4:0)+n);
   if(op===8)return this.close();if(op===9){this.sock.write(frame(10,p));continue}if(op===1)this.onText(p.toString())}}
 onText(s){let m;try{m=JSON.parse(s)}catch(e){return}if(!m||typeof m.t!=='string')return;
  if(Date.now()-this.t0>10000){this.t0=Date.now();this.msgs=0}
  if(++this.msgs>600)return this.close(); // flood guard (inputs go out ~30/s)
  if(m.t==='join'){if(this.rec)return;const rec=api.join(m.name);if(!rec)return this.send({k:'full'});this.rec=rec;this.send({k:'w',id:rec.id,name:rec.name});log('join',rec.name,'('+api.count()+' online)');return}
  if(m.t==='ping')return this.send({k:'pong',s:m.s});
  if(this.rec)api.input(this.rec,m)}
 close(){try{this.sock.end()}catch(e){}this.drop()}
 drop(){if(!this.alive)return;this.alive=false;clients.delete(this);if(this.rec){api.leave(this.rec);log('leave',this.rec.name,'('+api.count()+' online)')}}}
const clients=new Set();
const log=(...a)=>console.log(new Date().toISOString().slice(11,19),...a);

// ---------- HTTP: the game page ----------
const page=()=>{try{return fs.readFileSync(path.join(ROOT,'Tank_Arena.html'))}catch(e){return null}};
const server=http.createServer((req,res)=>{
 if(req.url==='/health'){res.writeHead(200,{'content-type':'text/plain'});return res.end('ok '+JSON.stringify(api.debug()))}
 if(req.url==='/'||req.url.startsWith('/?')||req.url==='/index.html'){const p=page();if(!p){res.writeHead(500);return res.end('Tank_Arena.html missing: run python3 build.py')}res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'});return res.end(p)}
 res.writeHead(404);res.end('not found')});
server.on('upgrade',(req,sock)=>{if(!req.url.startsWith('/ws')||!req.headers['sec-websocket-key']){sock.destroy();return}
 sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+accept(req.headers['sec-websocket-key'])+'\r\n\r\n');
 sock.setNoDelay(true);clients.add(new Conn(sock))});

// ---------- game loop ----------
let last=Date.now(),acc=0,ticks=0,snaps=0,worst=0;
setInterval(()=>{const now=Date.now();acc+=now-last;last=now;
 if(![...clients].some(c=>c.rec)){acc=0;return} // nobody playing: the world sleeps
 let n=Math.min(5,Math.floor(acc/TICK));acc-=n*TICK;if(acc>TICK*5)acc=0;
 const t0=process.hrtime.bigint();
 while(n-->0){api.tick(1,DT);if(++ticks%SEND_EVERY===0){snaps++;const withShapes=snaps%SHAPES_EVERY===0;
   for(const c of clients)if(c.rec)c.send(api.snap(c.rec,withShapes));api.endFrame()}}
 const ms=Number(process.hrtime.bigint()-t0)/1e6;if(ms>worst)worst=ms},TICK/2);
setInterval(()=>{if(clients.size)log('players',api.count(),JSON.stringify(api.debug()),'worst tick batch ms',worst.toFixed(1));worst=0},30000);
server.listen(PORT,()=>log('Tank Arena server on port',PORT));

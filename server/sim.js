/* SIM: loads the real game scripts into a Node vm (no screen) and exposes a small API for the server.
   The game code is the same files the browser uses; DOM, audio and drawing calls hit harmless stubs. */
const vm=require('vm'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const stub=(()=>{const f=function(){};const s=new Proxy(f,{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='length'?0:s,set:()=>true,apply:()=>s,construct:()=>s});return s})();
function create(){
 const ctx=vm.createContext({console,Math,JSON,Date,Object,Array,Set,Map,Float32Array,Int32Array,Uint8Array,Uint16Array,Uint32Array,Number,String,Boolean,Symbol,Promise,parseInt,parseFloat,isNaN,isFinite,setTimeout,clearTimeout,setInterval,clearInterval,
  performance:{now:()=>Date.now()},document:stub,window:stub,localStorage:stub,navigator:stub,Image:function(){return stub},Audio:function(){return stub},AudioContext:function(){return stub},webkitAudioContext:function(){return stub},
  addEventListener(){},removeEventListener(){},matchMedia:()=>stub,getComputedStyle:()=>stub,requestAnimationFrame(){},devicePixelRatio:1,innerWidth:1280,innerHeight:720,Path2D:function(){return stub},__SERVER:true});
 ctx.globalThis=ctx;
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 const skip=/^js\/(ui\/|render\/|input\.js|net\.js|main\.js|audio\.js|data\/(art|sfxdata|changelog|tips|blurbs)\.js)/;
 const files=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]).filter(f=>!skip.test(f));
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),ctx,{filename:f});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'glue.js'),'utf8'),ctx,{filename:'glue.js'});
 return ctx.__api;
}
module.exports={create};

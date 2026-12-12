/* MAIN: game loop and startup (loaded last) */
let fpsN=0,fpsT=0;const fpsE=document.getElementById("fps"); // frame rate indicator: averaged over half a second
function loop(now){fpsN++;if(!fpsT)fpsT=now;if(now-fpsT>=500){const f=fpsN*1000/(now-fpsT);fpsE.textContent=Math.round(f)+" fps";fpsE.className=f<30?"lo":f<50?"mid":"";fpsN=0;fpsT=now}const dt=Math.min(2.5,(now-last)/16.67||1);last=now;if(running){if(ONLINE)netFrame(dt);else step(dt)}draw();renderUp();specUI();if(running&&!ONLINE)achTick();requestAnimationFrame(loop)}
rs();reset();showOv(false);requestAnimationFrame(loop);

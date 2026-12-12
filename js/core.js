/* CORE: DOM shortcuts, canvas, drawing-context handle */
const $=id=>document.getElementById(id),cv=$('c'),ctx=cv.getContext('2d'),ov=$('ov'),upEl=$('up'),rand=(a,b)=>a+Math.random()*(b-a),TAU=6.2832,RAD=.01745;
let X=ctx; // current drawing context (swapped when drawing menu icons)

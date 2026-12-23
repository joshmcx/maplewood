/* ================================================================
   THE HEADLAMP: lies on a garage sale table on Maple Street. Nothing points to it.
   Once Eli has it he sees farther at night, for good. How far is in TUNE.nightLight.
   ================================================================ */
const LAMP={x:1247,y:1036,col:'#ffe27a'};
const hasLamp=()=>!!SAVE.flags.headlamp;
let lampK=0;                                    // 0 = off, 1 = on. It takes a moment to light up
const eliSees=()=>TUNE.nightLight.eli+(TUNE.nightLight.lamp-TUNE.nightLight.eli)*lampK;

// the lamp itself on its strap. x,y = its middle, k = how big
function drawLamp(x,y,k,on){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.lineCap=ctx.lineJoin='round';
 for(const[w,c]of[[7,OUT],[3.6,'#e8443a']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.ellipse(0,-1,15,8,0,0,6.283);ctx.stroke();}
 rr(ctx,-7,-3,14,13,3.5);inked('#3a3f55',2);
 ctx.beginPath();ctx.arc(0,3.5,4.9,0,6.283);inked(on?LAMP.col:'#cfd6e6',1.6);circle(-1.5,2,1.5,'#fff');
 ctx.restore();
}
// worn on his head, when he has no hat on. hx,hy = the middle of his head
function wornLamp(hx,hy,f){
 if(!hasLamp())return;
 const away=f.y<-.3,x=hx+f.x*6.5,y=hy-5.2+f.y*.8;
 ctx.save();ctx.lineCap='round';
 for(const[w,c]of[[4.4,OUT],[2.4,'#e8443a']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(hx-9.8,hy-4.6);ctx.quadraticCurveTo(hx+f.x*3,y+(away?-1:2.4),hx+9.8,hy-4.6);ctx.stroke();}
 if(!away){rr(ctx,x-3.6,y-3.2,7.2,6.6,2);inked('#3a3f55',1.5);circle(x,y,2.3,night()?LAMP.col:'#e6ecf7');circle(x-.7,y-.8,.8,'#fff');}
 ctx.restore();
}
live({x:LAMP.x,y:LAMP.y,w:60,h:50,sortY:1067,update(dt){lampK=hasLamp()?Math.min(1,lampK+dt*.8):0;},draw(){if(!hasLamp())drawLamp(LAMP.x,LAMP.y-4,.5,true);}});
live({x:LAMP.x,y:LAMP.y,w:60,h:60,z:'glow',draw(){const d=darkness();if(hasLamp()||d<.05)return;circle(LAMP.x,LAMP.y-2.2,2.6,LAMP.col);ctx.globalAlpha=d*.35;circle(LAMP.x,LAMP.y-2.2,9,LAMP.col);ctx.globalAlpha=1;}});   // somebody left it on
thing({x:LAMP.x,y:1082,r:50,up:62,verb:'Take',when:()=>!hasLamp(),act(){
 SAVE.flags.headlamp=1;poof(LAMP.x,LAMP.y,LAMP.col,14);A.sqv+=8;saveGame();
 tadaSoon({kind:'lamp',col:LAMP.col,top:'You found a light!',name:'Headlamp',text:'25 cents. You leave an IOU. Now you can see a lot farther at night.',item:()=>drawLamp(0,-2,1.6,true)});}});

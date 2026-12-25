/* ================================================================
   LIGHTS OUT: in the second half of his fight, Glord swallows the lights of the gym.
   It gets as dark as night in there. Eli sees what is close to him (farther with the headlamp),
   and every warning still glows on the floor. When Glord bonks into a wall the lamps come back on for a moment.
   It only changes what you see: it doesn't count as night, so nobody hits harder.
   Don't want it? Set on to false.
   ================================================================ */
const LIGHTSOUT={
 on:true,
 dark:.8,        // how dark it gets (1 = pitch black)
 out:.7,         // seconds until it's dark
 back:3.5,       // when he bonks into a wall, the lamps are on for this long
 flicker:.5,     // and they flicker this long before they go out again
};
let gymLamps=0,gymShade=0,gymT=0,gymTold=false;      // gymLamps = seconds the lamps stay on, gymShade = how dark it is right now
const gymIsOut=()=>LIGHTSOUT.on&&B.active&&!B.dead&&B.phase2;
function gymLights(secs){if(gymIsOut()){gymLamps=secs;sfx('clang',.5);}}
// drawNight() in 6-ui.js asks this for every picture
function gymDark(){
 const L=LIGHTSOUT,dt=clamp(T-gymT,0,.1);gymT=T;gymLamps=Math.max(0,gymLamps-dt);
 if(!gymIsOut()){gymTold=false;gymLamps=0;}
 else if(!gymTold){gymTold=true;float(P.x,P.y-46,'Who turned off the lights?!','#fff',1.6);}
 const lit=gymLamps>L.flicker||gymLamps>0&&Math.sin(gymLamps*50)>0;
 gymShade=clamp(gymShade+(gymIsOut()&&!lit?dt/L.out:-dt/.12),0,1);
 return gymShade*L.dark;
}
// the warnings shine through the dark: the circle of his slam, the lane of his charge, and his helpers
function gymGlow(hole){
 if(gymShade<=0)return;
 hole(B.x,B.y,B.state==='slamW'?260:190,.9);
 if(B.state==='chargeW'||B.state==='charge')for(let i=1;i<7;i++)hole(B.x+B.dir.x*i*85,B.y+B.dir.y*i*85,120,.75);
 for(const e of enemies)if(e.minion&&!e.dead)hole(e.x,e.y,75,.7);
}

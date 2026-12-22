
/* ================= SETUP: the screen ================= */
const cv=document.getElementById('c');let ctx=cv.getContext('2d');   // let, because drawTitleEli borrows it
let W=0,H=0,DPR=1,zoom=1;const SA={t:0,r:0,b:0,l:0};
const lightCv=document.createElement('canvas'),lctx=lightCv.getContext('2d');
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const OUT='#1a0d2b';
// The Screen option. 'auto' fills the window whichever way it is held. 'land' always gives a wide game:
// on a phone or iPad held upright the stage is turned a quarter turn, so it works even with rotation lock on;
// in a tall window on a computer the game stays the right way up and shrinks to fit.
const SCREENKEY='eli-vs-glord-screen';
let screenMode='auto';try{if(localStorage.getItem(SCREENKEY)==='land')screenMode='land';}catch(e){}
const VIEW={rot:false,k:1,x:0,y:0,pw:0};   // how the stage sits in the window
// where a touch is on the stage. Use this instead of e.clientX and e.clientY.
const at=e=>VIEW.rot?{x:e.clientY,y:VIEW.pw-e.clientX}:{x:(e.clientX-VIEW.x)/VIEW.k,y:(e.clientY-VIEW.y)/VIEW.k};
function resize(){
 const st=$('stage'),pw=innerWidth,ph=innerHeight,turn=screenMode==='land'&&ph>pw;
 W=pw;H=ph;Object.assign(VIEW,{rot:turn&&isTouch,k:1,x:0,y:0,pw});
 if(VIEW.rot){W=ph;H=pw;}
 else if(turn){W=Math.max(pw,900);H=Math.round(W*9/16);VIEW.k=pw/W;VIEW.y=Math.round((ph-H*VIEW.k)/2);}
 st.style.width=W+'px';st.style.height=H+'px';st.style.setProperty('--w',W/100+'px');
 st.style.transform=VIEW.rot?`translate(${pw}px,0) rotate(90deg)`:turn?`translate(0,${VIEW.y}px) scale(${VIEW.k})`:'none';
 for(const[c,on]of[['rot',VIEW.rot],['narrow',W<=560],['short',H<=500],['roomy',H>=600&&W>=900]])st.classList.toggle(c,on);
 DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;
 zoom=clamp(Math.min(W/1000,H/620),.6,1.25);   // how much of the world fits on screen
 const s=clamp(Math.round(DPR*zoom*4)/4,1,1.5);if(s!==tileScale){tileScale=s;tiles=new Map();}
 const sd=$('safe');if(sd){const c=getComputedStyle(sd);SA.t=parseFloat(c.paddingTop)||0;SA.r=parseFloat(c.paddingRight)||0;SA.b=parseFloat(c.paddingBottom)||0;SA.l=parseFloat(c.paddingLeft)||0;}
 lightCv.width=Math.ceil(W/2);lightCv.height=Math.ceil(H/2);
 showScreenMode();
}

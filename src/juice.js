/* ================================================================
   JUICE BOXES: how many Eli can carry, and how he gets one back.
   He starts with TUNE.juiceBoxes. One extra is hidden in every region, and each
   one lets him carry one more for good. Nothing points to them.
   Beating monsters gives a box back now and then, so a good fighter can keep
   going without a campfire. It never goes above the most he can carry.
   ================================================================ */
const JUICE={
 // each monster is worth some points. After this many points (picked at random in between) one box comes back
 every:[6,9],
 worth:{crit:.5,mini:.25,armor:1.5,mow:1.5},other:1,champ:3,   // other = every kind that isn't in the list
};
const FLAVORS=[
 {id:'cherry',name:'Cafeteria Cherry',   col:'#e8323c',x:5550,y:530,  line:'It rolled away from the lunch line in September.'},   // behind the trees next to the cafeteria
 {id:'berry', name:'Waterfall Berry',    col:'#3f7fe0',x:868,y:-690,  line:'Nice and cold. The waterfall is a very good fridge.'}, // on the ledge on top of Hidden Falls
 {id:'melon', name:'Honeydew Melon',     col:'#5fc34a',x:3436,y:2872, line:'Tastes like the whole farm. In a good way.'},          // between the sheep fence and the creek
 {id:'clock', name:'Thirteen O\'Clock Orange',col:'#ff9a2e',x:6560,y:3962,line:'Best before: 6:13. It is still good.'},          // behind the clock tower
 {id:'bone',  name:'Grumble Grape',      col:'#8a4fd8',x:6980,y:-1838,line:'Monster juice! It is just grape.'},                   // far up the tail of the Big Sleeper
 {id:'salt',  name:'Sea Breeze Peach',   col:'#ff8f6b',x:8455,y:5645, line:'It fell out of a car that turned around just in time.'}, // the last bit of the broken bridge
];
const gotFlavor=f=>!!SAVE.flags['juice '+f.id];
const maxJuice=()=>TUNE.juiceBoxes+FLAVORS.filter(gotFlavor).length-(wears('cats')?BADGES.cats.juice:0);

// draws a juice box. x,y = its middle, k = how big (1 = 18 wide)
function drawJuiceBox(x,y,k,col){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.lineCap=ctx.lineJoin='round';
 for(const[w,c]of[[4.4,OUT],[2,'#fff']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(3,-11);ctx.lineTo(4,-19);ctx.lineTo(9,-21);ctx.stroke();}
 ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(-6,-13);ctx.lineTo(10,-13);ctx.lineTo(9,-9);ctx.closePath();inked('#fff4dc',2);
 rr(ctx,-9,-9,18,24,2);inked(col,2);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-7,-7,3,20);
 ctx.beginPath();ctx.arc(1.5,4,5.2,0,6.283);ctx.fillStyle='#fff';ctx.fill();ctx.beginPath();ctx.arc(1.5,4.6,3,0,6.283);ctx.fillStyle=col;ctx.fill();ctx.fillStyle='#3d8f3a';ctx.fillRect(1,-.6,1.4,2.6);
 ctx.restore();
}
for(const f of FLAVORS){
 const there=()=>!gotFlavor(f);
 live({x:f.x,y:f.y,w:50,h:60,sortY:f.y+8,draw(){if(!there())return;oval(f.x,f.y+9,11,3.6,'rgba(10,0,25,.3)');drawJuiceBox(f.x,f.y-4,.85,f.col);if(Math.sin(T*2.2+f.x)>.86)star(f.x-6,f.y-14,5,'#fff',T);}});
 thing({x:f.x,y:f.y+6,r:50,up:36,verb:'Take',when:there,act(){
  SAVE.flags['juice '+f.id]=1;P.juice++;poof(f.x,f.y-8,f.col,14);saveGame();
  tadaSoon({kind:'juice',col:f.col,top:'One more juice box!',name:f.name,text:f.line+' Now you can carry '+maxJuice()+'.',item:()=>drawJuiceBox(0,-1,1.75,f.col)});}});
}

/* ---------- a box back for beating monsters ---------- */
let juicePts=0,juiceGoal=0,juiceFly=null;
const newGoal=()=>{juicePts=0;juiceGoal=JUICE.every[0]+Math.random()*(JUICE.every[1]-JUICE.every[0]);};newGoal();
// every monster counts once, even one that gets up again. The ones a boss calls for help have no goo and don't count
function juicePay(e){
 if(e.juiced||!e.goo)return;e.juiced=true;
 juicePts+=e.champ?JUICE.champ:JUICE.worth[e.type]??JUICE.other;
 if(P.juice>=maxJuice()||juiceFly){juicePts=Math.min(juicePts,juiceGoal/2);return;}   // full already: he can save up half of the next one
 if(juicePts>=juiceGoal){newGoal();juiceFly={x:e.x,y:e.y,t:0};}
}
// the box hops out of the monster, then flies to Eli
const juiceShow=live({x:0,y:0,w:60,h:60,z:'over',draw(){if(juiceFly)drawJuiceBox(juiceFly.x,juiceFly.y-12-Math.sin(Math.min(1,juiceFly.t/.5)*Math.PI)*34,.95,'#ff6b8b');}});
function updJuice(dt){
 const j=juiceFly;if(!j)return;j.t+=dt;juiceShow.x=j.x;juiceShow.y=j.y;
 if(j.t>.6){const dx=P.x-j.x,dy=P.y-j.y,d=Math.hypot(dx,dy)||1,s=Math.min(d,560*dt);j.x+=dx/d*s;j.y+=dy/d*s;
  if(d<20){juiceFly=null;if(P.juice<maxJuice()){P.juice++;float(P.x,P.y-46,'+1 juice box!','#ff9ab0',1.4);poof(P.x,P.y-16,'#ff6b8b',9);A.sqv+=6;}}}
}

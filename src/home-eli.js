/* ================================================================
   HOME, ELI'S VERSION: what is in the treehouse.
     ROOMS    what he can build, and what it costs in goo
     THINGS   what he can put in it. Three kinds:
                cost: buy it with goo at the building box
                when: a trophy that shows up by itself (from beating a boss)
                neither: it's lying somewhere in the world (see LOST)
     FRIENDS  who can move in, and where in the world they're stuck
   Nothing in here makes Eli stronger. Nothing on the map points to any of it.
   How it all works is in home.js.
   ================================================================ */
{
const{bx,fl,dot,egg,poly,ln,bar}=HD;
const eyesAt=(g,x,y,s,gap)=>{for(const o of[-1,1])gOval(g,x+o*gap,y,s*.8,s,OUT);};

/* ================= ROOMS =================
   x,y,w,h = where the floor is.  to + link = the bridge to the room it hangs on: [x,y,w,h]
   wall = color of the back wall (none = open deck)   door, spots, solid, keep, lights use the same numbers as x,y */
const win=(g,x,w)=>{bx(g,x,-24,w,38,'#8fd3ea',3,3);g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(x+4,10);g.lineTo(x+18,-20);g.lineTo(x+26,-20);g.lineTo(x+12,10);g.fill();ln(g,[x+w/2,-23,x+w/2,13],OUT,2.5);};
const frame=(g,x,y,w,h,c)=>bx(g,x,y,w,h,c,2,2.4);
Object.assign(ROOMS,{
 main:{name:"Eli's Treehouse",start:true,x:0,y:0,w:360,h:250,wall:'#a8743f',trim:'#c0504d',floor:'#c4935c',door:[180,236],
  gaps:()=>[[156,204],...(hasRoom('slide')?[[34,92]]:[])],
  keep:[[148,196,64,54],[26,200,74,50],[268,40,84,44]],solid:[[276,38,62,18],[232,38,30,14]],lights:[[60,-6,90],[180,30,130]],
  spots:[
   {at:[180,232],r:32,up:34,verb:'Climb down',act:()=>leaveHome()},
   {at:[307,64],r:48,up:52,carry:true,get verb(){return HOME.carry?'Put away':'Build';},act:()=>openBox()},
   {at:[247,60],r:32,up:56,verb:'Take goo',when:()=>SAVE.home.jar>0,act(){const n=SAVE.home.jar;SAVE.home.jar=0;P.goo+=n;float(HX+247,20,'+'+n+' goo',LIME,1.6);poof(HX+247,30,LIME,14);saveGame();}},
   {at:[247,60],r:32,up:56,verb:'Look',title:'An empty jar',when:()=>!SAVE.home.jar,text:'Written on tape: "THANK YOU ELI". It is empty right now.'},
   {at:[63,230],r:36,up:40,verb:'Slide!',when:()=>hasRoom('slide'),act:()=>leaveHome([TREEHOUSE.x-152,TREEHOUSE.y+92])},
  ],
  deco(g){win(g,38,52);
   // the flag, a map with too many arrows, and drawings
   frame(g,97,-26,42,34,'#fff6dc');ln(g,[103,-6,113,-16,123,-8,133,-18],'#e84a4a',2);ln(g,[128,-13,133,-18],OUT,2);ln(g,[128,-18,133,-13],OUT,2);
   if(hasRoom('slide')){for(const[w,c]of[[46,OUT],[40,'#ffcf3b'],[24,'#ffe58a']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.beginPath();g.moveTo(63,218);g.quadraticCurveTo(63,262,34,300);g.stroke();}}
   if(!hasRoom('den')){frame(g,186,-24,24,28,'#d8f0ff');dot(g,198,-10,6,'#b6ff3b',1.6);eyesAt(g,198,-11,1.6,2.4);}
   ln(g,[166,h0,166,h0-12],'#8a5a32',5);ln(g,[194,h0,194,h0-12],'#8a5a32',5);},
  props:[
   {key:'box',x:307,y:56,w:90,h:74,paint(g){gShadow(g,4,2,38,7);bx(g,-32,-28,64,28,'#7a4f2e',3,2.6);for(const o of[-31,24])bx(g,o,-28,7,28,'#c9cdd6',1,1.6);poly(g,[-34,-28,34,-28,28,-42,-28,-42],'#a8743f',2.6);bar(g,[-18,-40,-24,-54],'#d9b27a',4);bx(g,-32,-60,17,9,'#9aa3b5',2,2);bar(g,[8,-38,18,-54],'#ffcf3b',5);gText(g,'BUILD',0,-10,13,'#fff6dc','900 ');}},
   {key:'jar',x:247,y:52,w:50,h:70,paint(g){gShadow(g,3,1,15,4);bx(g,-15,-10,30,10,'#8a5a32',2);bx(g,-10,-40,20,30,'rgba(220,245,255,.55)',6);bx(g,-9,-46,18,7,'#d9534f',2,1.8);},
    live(){const n=SAVE.home.jar;if(!n)return;const h=clamp(6+n/Math.max(1,palGoo()*HOMETUNE.jarDays)*20,6,24);rr(ctx,-8.5,-12-h,17,h,4);ctx.fillStyle=LIME;ctx.fill();circle(-3,-14-h*.4,1.8,'#eaffc4');if(Math.sin(T*3)>.8)star(5,-34,5,'#fff',T);}},
  ]},
 loft:{name:"Friends' Loft",line:'Beds for everybody. Small ones.',done:'The hammocks are up',cost:150,to:'main',x:-420,y:14,w:310,h:224,link:[-124,112,138,46],wall:'#7f9f6a',trim:'#4f81bd',floor:'#b98a55',lights:[[-265,20,130,'#ffb0d8']],
  solid:[[-404,52,46,16],[-344,52,46,16],[-284,52,46,16],[-224,52,46,16]],
  deco(g){win(g,132,46);['#ff8a9e','#8fd3ff','#ffe07a','#b8f08a'].forEach((c,i)=>{const x=40+i*60;gShadow(g,x+2,54,26,7);egg(g,x,46,25,13,darker(c,.25),2.4);egg(g,x,43,18,8,c,1.6);});
   for(let i=0;i<15;i++){const x=6+i*21.4,y=-26+Math.sin(i*.9)*3;poly(g,[x-6,y,x+6,y,x,y+12],['#ff6b8b','#ffcf3b','#4fd8ff','#b6ff3b'][i%4],1.4);}
   egg(g,34,196,16,7,'#8fd3ff');egg(g,34,195,11,4,'#4f9fe0',1);egg(g,72,200,14,6,'#ff9a6b');egg(g,72,199,9,3.4,'#a8653f',1);}},
 kitchen:{name:'Snack Kitchen',line:'A stove, a table and a very loud bell.',done:'Dinner is whenever you ring the bell',cost:300,to:'main',x:472,y:14,w:310,h:224,link:[346,112,140,46],wall:'#e0a95c',trim:'#5cb85c',floor:'#d8b98a',lights:[[627,40,140]],
  solid:[[492,52,96,12],[590,150,84,34]],keep:[[690,44,60,40]],
  spots:[{at:[720,76],r:44,up:66,verb:'Ring',act(){float(HX+720,10,'DING DING DING','#ffe27a',1.6);HOME.ring=T;callPals(HX+632,196,'eat');}},
   {at:[520,72],r:40,up:44,verb:'Cook',title:'The stove',get text(){return['Pancakes. Round ones, mostly.','Soup of Whatever. It is orange today.','Grilled cheese. You are basically a chef.','Popcorn. The lid was a good idea. Next time.'];}}],
  deco(g){win(g,190,46);
   bx(g,20,18,94,32,'#8a5a32',3,2.6);bx(g,18,10,98,12,'#fff6dc',3,2.4);bx(g,26,24,36,24,'#c9cdd6',3,2);dot(g,37,15,6,'#3a3450',1.6);dot(g,54,15,6,'#3a3450',1.6);bx(g,29,-2,17,13,'#e84a4a',3,2);bx(g,84,2,16,12,'#8fd3ff',3,1.8);
   if(!hasRoom('stars')){bx(g,143,-22,30,40,'#fff6dc',3,2.4);gText(g,'MENU',158,-10,8,'#c0392b','900 ');for(let i=0;i<4;i++)ln(g,[149,-3+i*5,167-i%2*5,-3+i*5],'#6a5a70',1.4);}},
  props:[{key:'table',x:632,y:184,w:130,h:78,paint(g){gShadow(g,4,2,50,9);for(const o of[-34,30])bx(g,o,-24,6,24,'#8a5a32',2,2);egg(g,0,-30,46,17,'#a8743f',2.6);egg(g,0,-32,41,13,'#c9965a',1.2);for(const[a,b]of[[-24,-34],[2,-28],[24,-35]]){egg(g,a,b,9,4,'#fff',1.6);egg(g,a,b-2,6,3,'#e0a050',1.2);egg(g,a,b-4,6,3,'#e8b060',1.2);}}},
   {key:'bell',x:720,y:58,w:60,h:100,paint(g){gShadow(g,2,1,12,4);bar(g,[-14,0,-14,-60,10,-60],'#8a5a32',5);},live(){const s=Math.sin(T*22)*.5*Math.max(0,1-(T-(HOME.ring||-9))/1.6);ctx.save();ctx.translate(7,-57);ctx.rotate(s);ctx.beginPath();ctx.moveTo(-3,2);ctx.quadraticCurveTo(-8,6,-10,18);ctx.lineTo(10,18);ctx.quadraticCurveTo(8,6,3,2);ctx.closePath();inked(GOLD,2.2);circle(0,20,3,OUT);ctx.restore();}}]},
 den:{name:'Trophy Den',line:'Every big win gets a place on the wall.',done:'Bosses may look. Bosses may not touch',cost:600,to:'main',x:16,y:-372,w:328,h:244,link:[157,-146,46,194],wall:'#6a4f9a',trim:'#ffcf3b',floor:'#9a6a48',lights:[[90,-340,120,'#c9a0ff'],[270,-340,120,'#c9a0ff']],
  deco(g){const got=BOSSWALL.map(b=>!!SAVE.flags[b[0]]);
   BOSSWALL.forEach(([,name,col],i)=>{const x=22+i*40.6;poly(g,[x-15,-26,x+15,-26,x+15,2,x,16,x-15,2],got[i]?'#8a5a32':'#54407c',2.4);if(got[i]){egg(g,x,-9,10,9,col,2);eyesAt(g,x,-10,2.2,3.6);ln(g,[x-4,-4,x,-2,x+4,-4],OUT,1.6);for(const o of[-1,1])ln(g,[x+o*9,-20,x+o*5,-15],OUT,2);}else gText(g,'?',x,-2,18,'#a58fd0','900 ');});
   egg(g,164,150,104,52,'#4a3478',2.4);egg(g,164,150,88,42,'#7a54c0',1.4);star2(g,164,150,26,'#ffcf3b');}},
 stars:{name:'Star Deck',line:'No roof. Best seat in the sky.',done:'You can see everything from here',cost:1200,to:'kitchen',x:490,y:-372,w:280,h:236,link:[607,-154,46,212],floor:'#8f7a9a',lights:[[630,-250,150,'#9fc4ff']],
  solid:[[606,-322,48,18]],
  spots:[{at:[630,-292],r:52,up:62,verb:'Look up',get title(){return night()?'The night sky':'The big telescope';},get text(){return night()?['That one is shaped like a pancake. You name it The Pancake.','A purple star blinks twice. You blink back, just to be polite.','Somewhere under these same stars is a bus with everybody on it.','The Little Plunger. The Big Plunger. Science is great.']:['Clouds. One looks like Glord. You wait until it does not.','A crow looks back at you through the other end.'];}}],
  deco(g){for(let i=0;i<7;i++){const a=i/7*6.283;star2(g,140+Math.cos(a)*88,132+Math.sin(a)*58,5,'#d9c8f0');}g.strokeStyle='rgba(230,215,255,.5)';g.lineWidth=2;g.beginPath();g.ellipse(140,132,88,58,0,0,6.283);g.stroke();},
  props:[{key:'scope',x:630,y:-304,w:110,h:110,paint(g){gShadow(g,3,2,28,7);bar(g,[-18,0,0,-36,18,0],'#8a5a32',5);bar(g,[0,-36,0,-4],'#8a5a32',4);g.save();g.translate(0,-44);g.rotate(-.6);bx(g,-26,-9,42,18,'#4f81bd',4,2.6);bx(g,14,-12,18,24,'#ffcf3b',4,2.6);bx(g,-34,-6,9,12,'#3a3450',2,2);g.restore();}}],
  over(){const n=darkness();if(n>.1)for(let i=0;i<16;i++){ctx.globalAlpha=n*(.4+.5*Math.sin(T*2+i*1.7));star((i*83)%280,-60+(i*47)%60,2.6+i%3,'#fff',i);}ctx.globalAlpha=1;const c=['#ff6b8b','#ffcf3b','#4fd8ff','#b6ff3b'];ctx.strokeStyle=OUT;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=20;i++)ctx.lineTo(i*14,-62+Math.sin(i/20*3.14)*22);ctx.stroke();for(let i=1;i<10;i++)circle(i*28,-60+Math.sin(i/10*3.14)*22,4,c[i%4]);}},
 slide:{name:'The Slide',line:'The Rival Treehouse only has one on order.',done:'Yours came first',cost:250},
});
const h0=250;
function star2(g,x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.571,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fill();}
// the plaques in the den: [what SAVE.flags remembers, name, color]
var BOSSWALL=[['stanBeaten','Slowpoke Stan','#d8f03a'],['mamaBeaten','Mama Wobble','#ff8ad0'],['rustyBeaten','Old Rusty','#d9763a'],['bogeyBeaten','Big Bogey','#8fd05a'],['clawBeaten','Clawdia','#ff6b4a'],['echoBeaten','Echo Echo','#b8a0ff'],['glordBeaten','Glord','#8a4fd8'],['krankBeaten','Krankor','#c0683a']];
// friends sleep in the loft once it's there. Before that, on the floor
HOME.beds=i=>hasRoom('loft')?[HX-380+(i%4)*60+(i>3?20:0),i>3?120+(i>7?50:0):76]:[HX+60+(i%5)*46,120+(i/5|0)*36];

/* ================= THINGS =================
   w,d = how much floor it takes, h = how tall. flat = he can walk over it. paint(g): 0,0 is the middle of its front edge */
const trophy=(id)=>()=>!!SAVE.flags[id+'Beaten'];
Object.assign(THINGS,{
 bed:{name:"Eli's bed",start:true,w:58,d:62,h:78,paint(g){gShadow(g,4,-4,32,10);bx(g,-28,-72,56,20,'#8a5a32',4,2.6);bx(g,-27,-60,54,56,'#f4efe0',4,2.4);bx(g,-19,-57,38,15,'#fff',6,2);bx(g,-28,-40,56,36,'#ff8a3d',5,2.4);for(const o of[-14,2,18])ln(g,[o,-38,o,-6],'#ffb37a',4);bx(g,-29,-8,58,9,'#8a5a32',3,2.4);},
  use:{verb:'Sleep',when:()=>SAVE.clock>.6&&SAVE.clock<.98,act(){SAVE.clock=.985;wasNight=wasSunset=false;updJar();say('Good morning!',palIds().length?'Something rattled in the jar':'You slept in your own bed');fade();saveGame();}}},
 rug:{name:'Round rug',cost:40,flat:true,w:110,d:62,h:64,paint(g){egg(g,0,-31,55,31,'#d9534f',2.4);egg(g,0,-31,42,23,'#ffcf3b',1.2);egg(g,0,-31,29,15,'#d9534f',1.2);egg(g,0,-31,15,8,'#fff6dc',1.2);}},
 plant:{name:'Leafy plant',cost:40,w:26,d:16,h:62,paint(g){gShadow(g,2,-2,15,5);for(const[a,b,r]of[[-14,-44,-.7],[14,-46,.7],[-6,-54,-.2],[8,-55,.3],[0,-40,0]])egg(g,a,b,6,14,'#4fae45',2,r);poly(g,[-12,-24,12,-24,9,0,-9,0],'#d9763a');bx(g,-14,-29,28,8,'#e88a4a',2,2);}},
 beanbag:{name:'Beanbag',cost:60,w:48,d:28,h:38,paint(g){gShadow(g,3,-3,27,8);g.beginPath();g.moveTo(-24,-8);g.quadraticCurveTo(-22,-36,0,-37);g.quadraticCurveTo(22,-36,24,-8);g.quadraticCurveTo(22,2,0,2);g.quadraticCurveTo(-22,2,-24,-8);gInk(g,'#4f81bd',2.6);egg(g,0,-17,16,9,'#7fa8dc',1.2);},use:{verb:'Flop',act(x,y){A.sqv+=16;P.x=x;P.y=y+13;dust(x,y,8);float(P.x,P.y-44,'pfffft','#fff',1.2);}}},
 lamp:{name:'Lava lamp',cost:70,w:22,d:14,h:58,light:[100,'#ff8ad0'],paint(g){gShadow(g,2,-2,12,4);poly(g,[-10,0,10,0,6,-13,-6,-13],'#c9cdd6');poly(g,[-6,-13,6,-13,9,-44,-9,-44].map((v,i)=>v),'#ff9ad8');poly(g,[-9,-44,9,-44,5,-55,-5,-55],'#c9cdd6');},live(x,y){for(let i=0;i<3;i++){const q=(T*.16+i/3)%1;circle(x+Math.sin(T+i*2)*3,y-17-q*23,3.4-q,'#e8328f');}}},
 comics:{name:'Comic shelf',cost:80,w:56,d:16,h:66,paint(g){gShadow(g,3,-2,30,6);bx(g,-28,-64,56,64,'#8a5a32',3,2.6);const C=['#e84a4a','#ffcf3b','#4fd8ff','#5cb85c','#b06bff','#ff8a3d'],R=seeded(9);for(const y of[-42,-22,-4]){fl(g,-24,y-16,48,16,'#4a2c18');for(let x=-22;x<20;){const w=4+R()*4;bx(g,x,y-9-R()*6,w,15,C[R()*6|0],1,1.2);x+=w+.6;}}},
  use:{verb:'Read',text:['"Captain Waffle, issue 12." He is stuck in a toaster. To be continued.','Issue 13 is missing. Of course it is.','You read the one with the space cows again.','A bookmark falls out. It is a slice of cheese.']}},
 drums:{name:'Bucket drums',cost:120,w:72,d:26,h:48,paint(g){gShadow(g,3,-3,38,8);const p=(x,y,w,h,c)=>{poly(g,[x-w,y-h,x+w,y-h,x+w*.8,y,x-w*.8,y],c,2.2);egg(g,x,y-h,w,w*.36,'#fff6dc',2);};bar(g,[28,-6,28,-42],'#c9cdd6',3);egg(g,28,-42,13,4,'#ffcf3b',2);p(-20,-5,15,22,'#4f81bd');p(12,-5,15,22,'#e84a4a');p(-4,2,16,18,'#5cb85c');},use:{verb:'Drum',act(x,y){A.sqv+=6;['BOOM','tss','ba-dum','CRASH'].forEach((t,i)=>float(x-36+i*24,y-48-(i%2)*14,t,['#ffcf3b','#fff','#4fd8ff','#ff8a9e'][i],.8+i*.18));for(const p of HOME.pals)if(!night()&&Math.hypot(p.x-x,p.y-y)<170)p.hop=1;}}},
 fort:{name:'Blanket fort',cost:160,w:84,d:42,h:70,paint(g){gShadow(g,4,-4,46,10);poly(g,[-42,0,-30,-52,30,-52,42,0],'#6fa0d8',2.6);for(const o of[-22,0,22])ln(g,[o*.9,-50,o*1.45,-3],'#8fbde8',5);poly(g,[-16,0,0,-40,16,0],'#2a1638',2.4);poly(g,[-34,-50,-26,-62,28,-60,34,-50],'#ff9ad1',2.4);dot(g,6,-8,2,'#ffcf3b',.8);dot(g,-3,-8,2,'#ffcf3b',.8);bx(g,-14,-60,28,12,'#fff6dc',2,1.8);gText(g,'ELI + CO',0,-51,6.5,'#c0392b','900 ');},use:{verb:'Peek in',text:['Two eyes. Oh. It is a flashlight. Two flashlights.','Password? "Snacks." Correct.','It is exactly 40% cozier in here.']}},
 player:{name:'Record player',cost:200,w:50,d:22,h:50,paint(g){gShadow(g,3,-3,27,7);bx(g,-24,-24,48,24,'#c0504d',4,2.6);for(let i=0;i<3;i++)ln(g,[-16,-16+i*5,16,-16+i*5],'#8a2f3a',2);egg(g,0,-28,22,8,'#2a2438',2.4);egg(g,0,-28,7,2.8,'#ffcf3b',1.2);bar(g,[18,-38,8,-30],'#c9cdd6',2);},live(x,y){if(HOME.dance>0&&Math.random()<.06)float(x+(Math.random()-.5)*30,y-46,Math.random()<.5?'♪':'♫',['#ffe36b','#ff9ad1','#8fd3ff'][Math.random()*3|0],1.3);},
  use:{get verb(){return HOME.dance>0?'Stop':'Dance!';},act(){HOME.dance=HOME.dance>0?0:14;}}},
 tramp:{name:'Trampoline',cost:260,w:76,d:38,h:44,flat:true,paint(g){gShadow(g,4,0,42,11);for(const o of[-30,30])bar(g,[o,-14,o,0],'#c9cdd6',4);egg(g,0,-20,38,18,'#4f81bd',2.8);egg(g,0,-20,29,12.5,'#2a2438',2);egg(g,-4,-23,14,4,'#443c5c',.1);},
  use:{verb:'Bounce',act(x,y){P.x=x;P.y=y-18;P.vx=P.vy=0;HOME.hop=2.24;A.sqv+=12;}}},
 // from the bosses
 stopsign:{name:"Stan's stop sign",when:trophy('stan'),w:26,d:12,h:72,paint(g){gShadow(g,2,-1,13,4);bar(g,[0,-2,0,-44],'#c9cdd6',4);bx(g,-12,-5,24,6,'#6b6a7c',2,2);g.beginPath();for(let i=0;i<8;i++){const a=i*.785+.39;g.lineTo(Math.cos(a)*18,-54+Math.sin(a)*18);}g.closePath();gInk(g,'#e8323c',2.6);gText(g,'STOP',0,-49.5,12,'#fff','900 ');}},
 wobble:{name:'A tiny Wobbler in a jar',when:trophy('mama'),w:28,d:16,h:46,light:[80,'#ff8ad0'],paint(g){gShadow(g,2,-2,16,5);bx(g,-14,-36,28,36,'rgba(215,240,255,.45)',7,2.4);bx(g,-12,-43,24,8,'#8a5a32',2,2);},live(x,y){const s=Math.sin(T*3);ctx.beginPath();ctx.ellipse(x,y-11-s,9+s,8-s,0,0,6.283);inked('#ff8ad0',1.8);for(const o of[-1,1])circle(x+o*3,y-12-s,1.4,OUT);}},
 headlight:{name:"Old Rusty's headlight",when:trophy('rusty'),w:34,d:16,h:48,light:[150,'#fff0a0'],paint(g){gShadow(g,2,-2,18,5);bx(g,-13,-12,26,12,'#8a4a2a',2);dot(g,0,-28,17,'#d9763a',2.8);dot(g,0,-28,12,'#fff6c0',2);gOval(g,-4,-32,4,3,'#fff');}},
 golfball:{name:'The Golden Golf Ball',when:trophy('bogey'),w:30,d:16,h:50,paint(g){gShadow(g,2,-2,16,5);bx(g,-15,-14,30,14,'#5a3a20',2,2.4);bx(g,-9,-11,18,7,'#ffcf3b',1,1.4);poly(g,[-5,-14,5,-14,2,-22,-2,-22],'#fff',1.6);dot(g,0,-33,12,'#ffd94a',2.4);for(const[a,b]of[[-5,-36],[1,-38],[5,-33],[-2,-31],[3,-27]])gOval(g,a,b,1.5,1.3,'#d99a2a');gOval(g,-5,-39,3,2,'#fff8c8');}},
 clawbell:{name:"Clawdia's bell",when:trophy('clawdia'),w:44,d:22,h:58,paint(g){gShadow(g,3,-3,25,7);g.beginPath();g.moveTo(-9,-48);g.quadraticCurveTo(-18,-36,-22,-6);g.lineTo(22,-6);g.quadraticCurveTo(18,-36,9,-48);g.closePath();gInk(g,'#d9a83a',2.8);egg(g,0,-5,23,6,'#b8862a',2.4);dot(g,0,-52,5,'#d9a83a',2.4);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-11,-38,5,26);},use:{verb:'Ring',act(x,y){float(x,y-62,'BONNNNG','#ffe27a',1.6);A.sqv+=5;for(const p of HOME.pals)if(!night())p.hop=1;}}},
 gong:{name:'The Echo Gong',when:trophy('echo'),w:60,d:16,h:72,paint(g){gShadow(g,3,-2,32,6);bar(g,[-26,0,-26,-64,26,-64,26,0],'#6b4a8a',5);ln(g,[-10,-62,-10,-50],OUT,2);ln(g,[10,-62,10,-50],OUT,2);dot(g,0,-34,19,'#b8a0ff',2.8);dot(g,0,-34,12,'#d8c8ff',1.4);dot(g,0,-34,4,'#8a6fd0',1.4);},use:{verb:'Bong',act(x,y){for(let i=0;i<4;i++)setTimeout(()=>homeIn&&float(x+i*13,y-72-i*9,'bong',['#fff','#d8c8ff','#b8a0ff','#8a6fd0'][i],1.1),i*330);}}},
 throne:{name:"Glord's throne",when:trophy('glord'),w:70,d:34,h:96,paint(g){gShadow(g,4,-4,38,9);bx(g,-30,-84,60,80,'#55208c',8,3);for(const o of[-30,-10,10,30])dot(g,o,-86,6,'#ffcf3b',2.2);bx(g,-21,-74,42,42,'#8a4fd8',6,2);bx(g,-24,-32,48,18,'#ff5fa8',6,2.4);for(const o of[-35,23])bx(g,o,-42,12,42,'#6b2fb0',4,2.6);bx(g,-24,-16,48,16,'#55208c',2,2.4);star2(g,0,-54,11,'#ffcf3b');},use:{verb:'Sit',act(x,y){P.x=x;P.y=y+14;P.face={x:0,y:1};A.sqv+=8;float(x,y-92,'KING ELI','#ffcf3b',1.8);for(const p of HOME.pals)if(!night())p.hop=1;}}},
 // lying around in the world: LOST below says where
 gnome:{name:'Gnome Number Ten',w:22,d:14,h:46,paint(g){gShadow(g,2,-1,11,4);bx(g,-9,-17,18,17,'#4f81bd',5,2);dot(g,0,-20,8,'#f6c9a0',2);poly(g,[-9,-17,9,-17,3,-4,-3,-3],'#fff',1.8);poly(g,[-10,-23,10,-23,2,-45],'#e84a4a',2);dot(g,1,-19,2.6,'#ff9f80',1);eyesAt(g,0,-23,1.7,4);},use:{verb:'Look',text:['He was facing the other way a minute ago.','He has not moved. He has definitely not moved.','You turn around. You turn back. He is one inch closer.']}},
 owlclock:{name:'Owl clock',w:28,d:12,h:56,paint(g){gShadow(g,2,-1,15,4);g.beginPath();g.ellipse(0,-26,16,25,0,0,6.283);gInk(g,'#8a5a32',2.6);poly(g,[-14,-42,-15,-55,-5,-49],'#8a5a32',2);poly(g,[14,-42,15,-55,5,-49],'#8a5a32',2);dot(g,0,-17,10,'#fff6dc',2);for(const o of[-1,1]){dot(g,o*6,-37,6,'#ffcf3b',2);}poly(g,[-2,-32,2,-32,0,-27],'#ff8a3d',1.2);},live(x,y){const s=Math.sin(T*3)*2;for(const o of[-1,1])circle(x+o*6+s,y-37,2.6,OUT);const a=SAVE.clock*12.566;ctx.strokeStyle=OUT;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x,y-17);ctx.lineTo(x+Math.sin(a)*6,y-17-Math.cos(a)*6);ctx.stroke();}},
 scarecrow:{name:'A very small scarecrow',w:26,d:12,h:62,paint(g){gShadow(g,2,-1,12,4);bar(g,[0,0,0,-34],'#8a5a32',4);bar(g,[-19,-30,19,-30],'#8a5a32',3.4);poly(g,[-12,-34,12,-34,9,-12,-9,-12],'#e84a4a',2);for(const o of[-20,20])ln(g,[o,-30,o*1.2,-34,o,-30,o*1.25,-28],'#e8c860',2);dot(g,0,-42,9,'#e8c890',2.2);eyesAt(g,0,-43,1.6,3.4);ln(g,[-4,-38,0,-37,4,-38],OUT,1.4);egg(g,0,-49,15,4,'#e8c860',2);bx(g,-7,-60,14,11,'#e8c860',3,2);}},
 gumball:{name:'Gumball machine',w:30,d:16,h:66,paint(g){gShadow(g,2,-2,16,5);poly(g,[-12,0,12,0,9,-24,-9,-24],'#e84a4a',2.6);bx(g,-5,-14,10,9,'#c9cdd6',2,1.6);dot(g,0,-40,17,'rgba(225,245,255,.8)',2.6);const C=['#ff6b8b','#ffcf3b','#4fd8ff','#b6ff3b','#b06bff'],R=seeded(3);for(let i=0;i<22;i++){const a=R()*3.14,d=R()*13;dot(g,Math.cos(a)*d,-37+Math.sin(a)*d*.85,3,C[i%5],.8);}bx(g,-10,-62,20,8,'#e84a4a',3,2.2);},use:{verb:'Turn',act(x,y){float(x,y-68,['Red. Tastes like red.','Blue. Tastes like Tuesday.','Two at once! Do not tell anyone.','Green. Nope. Nope.'][Math.random()*4|0],'#fff',1.8);}}},
 shroom:{name:'Night-light mushroom',w:30,d:16,h:48,light:[140,'#5ff0e0'],paint(g){gShadow(g,2,-2,15,5);bx(g,-6,-22,12,22,'#eafcff',4,2.2);g.beginPath();g.moveTo(-21,-19);g.bezierCurveTo(-21,-52,21,-52,21,-19);g.quadraticCurveTo(0,-12,-21,-19);gInk(g,'#19b5c4',2.6);for(const[a,b,r]of[[-10,-30,4],[4,-36,3.4],[12,-26,3],[-2,-24,2.4]])gOval(g,a,b,r,r*.9,'#eafcff');}},
 bottle:{name:'Ship in a bottle',w:52,d:16,h:40,paint(g){gShadow(g,3,-2,28,5);for(const o of[-16,16])bx(g,o-4,-9,8,9,'#8a5a32',2,2);bx(g,22,-24,14,9,'#c9965a',2,2);egg(g,-2,-20,26,13,'rgba(205,238,255,.65)',2.4);poly(g,[-15,-17,11,-17,6,-10,-10,-10],'#a8743f',1.6);ln(g,[-2,-17,-2,-31],OUT,1.8);poly(g,[-1,-30,9,-19,-1,-19],'#fff',1.4);poly(g,[-4,-28,-12,-19,-4,-19],'#fff',1.4);}},
});

/* ================= FRIENDS =================
   x,y = where they're stuck. A group from packs.js is close by, so he can fight them or sneak past.
   fav = the thing they love most. Their lines hint at it, but nobody says it out loud */
Object.assign(FRIENDS,{
 waffles:{name:'Waffles',kind:'dog',x:770,y:2050,cry:'woof?',fav:'gnome',col:'#d9a05c',belly:'#fff1d8',ear:'#a8703a',meet:'Waffles licks your whole face. Your WHOLE face.',
  lines:['Waffles brings you a stick. It is a very good stick.','Waffles barks at nothing. Then barks at it again, to be sure.','Waffles wants somebody to guard. Somebody small, with a pointy hat.'],happy:['Waffles has been guarding that gnome all day. Not one gnome thief!']},
 fern:{name:'Fern',kind:'fox',x:1010,y:-1100,cry:'yip!',fav:'fort',col:'#f0823a',belly:'#fff6e8',ear:'#5a3020',meet:'Fern steals your sock. This means she likes you.',
  lines:['Fern has your sock. You have decided it is her sock.','Fern peeks at you from behind her own tail.','Foxes sleep in dens. Fern looks under every blanket, just checking.'],happy:['Fern moved nine socks into the fort. You own eight socks.']},
 dumpling:{name:'Dumpling',kind:'pig',x:845,y:2720,cry:'oink?',fav:'beanbag',col:'#ffb0bc',belly:'#ffd0d6',ear:'#f08a9c',meet:'Dumpling snorts so hard he falls over.',
  lines:['Dumpling sighs. The floor is very floor today.','Dumpling fell asleep standing up, then fell over, still asleep.','Dumpling tries to sit on something squishy. It was your foot.'],happy:['Dumpling has sunk into the beanbag. Only the nose is showing.']},
 turbo:{name:'Turbo',kind:'turtle',x:5190,y:3165,cry:'...help...',fav:'tramp',col:'#8fcf6a',belly:'#e8f0b0',ear:'#4f8f4a',meet:'Turbo gives you a high five. It takes a minute.',
  lines:['Turbo waves at you. You wave back. He is still waving.','Turbo says he was in the air once. Best two seconds of his life.','Turbo raced a snail yesterday. It was close.'],happy:['Boing. ............ Boing. Turbo has never been happier.']},
 button:{name:'Button',kind:'otter',x:1180,y:6030,cry:'eep eep!',fav:'drums',col:'#9a6a48',belly:'#f0dcc0',ear:'#7a4f34',meet:'Button gives you his second best rock.',
  lines:['Button taps a rock on the wall. Then on a pan. Then on you.','Button keeps his favorite rock in his armpit. It is warm.','Tap tap. Tappity tap. Button needs something LOUDER.'],happy:['BOOM tss BOOM tss. Button practices every single minute.']},
 blip:{name:'Blip',kind:'blob',x:7650,y:1440,cry:'blip...',fav:'shroom',col:'#a06bff',belly:'#d8c0ff',ear:'#7a45d8',meet:'Blip is a monster. A very, very small one. He hugs your shoe.',
  lines:['Blip says "blip". You think it means hello.','Blip does not like the dark. A monster! Afraid of the dark!','Blip hides under your hand when a light goes out.'],happy:['Blip glows a little when he sits by the mushroom. Blip!']},
});
// draw a friend. o = {x,y,dir,st,walk,hop}: 0,0 is the ground under it, and it looks to the right
window.drawPal=drawPal;
function drawPal(id,o){
 const F=FRIENDS[id],k=F.kind,c=F.col,w=o.walk||0,mv=o.st==='walk',nap=o.st==='sleep',dance=o.st==='dance',air=Math.abs(Math.sin((o.hop||0)*3.14))*12+(mv?Math.abs(Math.sin(w))*2.6:0)+(dance?Math.abs(Math.sin(w))*8:0),br=Math.sin(T*(nap?1.6:2.7)+o.x)*.03,bk=(T*.31+id.length*.17)%1<.035;
 const g=ctx,E=(x,y,a,b,col,lw,r)=>{g.beginPath();g.ellipse(x,y,a,b,r||0,0,6.283);inked(col,lw||2);},wag=Math.sin(T*(mv||dance?14:5))*(nap?0:.35);
 oval(o.x,o.y,14*(1-air*.02),4.6,'rgba(10,0,25,.3)');g.save();g.translate(o.x,o.y-air);g.scale((o.dir||1)*(1-br),1+br);if(dance)g.rotate(Math.sin(w*.5)*.16);
 const leg=(x,ph)=>E(x+(mv?Math.sin(w+ph)*3:0),-2.4-(mv?Math.max(0,Math.cos(w+ph))*2.4:0),3.2,3.6,k==='fox'?F.ear:darker(c,.12),1.6);
 if(k==='blob'){ // the baby monster: one jelly drop with two little horns
  const q=mv||dance?Math.sin(w)*.09:0;g.scale(1+q,1-q);for(const s of[-1,1]){g.beginPath();g.moveTo(s*4,-23);g.lineTo(s*9,-31);g.lineTo(s*10,-20);g.closePath();inked('#ffcf3b',1.8);}
  g.beginPath();g.moveTo(-14,-3);g.bezierCurveTo(-17,-32,17,-32,14,-3);g.quadraticCurveTo(9,1,5,-2);g.quadraticCurveTo(0,2,-5,-2);g.quadraticCurveTo(-9,1,-14,-3);inked(c,2.2);oval(-5,-20,4,2.4,'rgba(255,255,255,.45)',-.5);face(1,-12,1.25);g.restore();return;}
 if(k==='turtle'){leg(-9,0);leg(9,3);if(!nap)E(-17,-6,4,2.4,c,1.6,.3);const hx=nap?11:16,hy=nap?-6:-16;if(!nap){g.lineCap='round';for(const[lw,cc]of[[10,OUT],[6.4,c]]){g.strokeStyle=cc;g.lineWidth=lw;g.beginPath();g.moveTo(9,-8);g.lineTo(hx-1,hy);g.stroke();}}
  E(hx,hy,8,7.4,c,2);g.beginPath();g.moveTo(-16,-5);g.bezierCurveTo(-16,-30,13,-30,13,-5);g.closePath();inked('#c98a4a',2.3);g.strokeStyle='#8a5a32';g.lineWidth=1.8;g.beginPath();g.moveTo(-8,-6);g.lineTo(-5,-16);g.lineTo(3,-16);g.lineTo(6,-6);g.moveTo(-5,-16);g.lineTo(-7,-22);g.moveTo(3,-16);g.lineTo(5,-21);g.stroke();E(-1.5,-4,15,2.8,F.belly,1.8);
  g.fillStyle='#ff5a5a';for(const x of[-9,9]){circle(x-2.4,1,1.8,OUT);circle(x+2.4,1,1.8,OUT);}face(hx+2,hy,.85);g.restore();return;}
 // the tail
 g.save();g.translate(-10,-9);g.rotate(wag*(k==='pig'?.2:1));
 if(k==='fox'){g.beginPath();g.moveTo(2,3);g.bezierCurveTo(-16,6,-22,-10,-14,-19);g.bezierCurveTo(-9,-12,-3,-9,3,-4);g.closePath();inked(c,2);g.beginPath();g.moveTo(-14,-19);g.quadraticCurveTo(-19,-14,-18,-9);g.quadraticCurveTo(-13,-9,-10,-14);g.closePath();inked(F.belly,1.6);}
 else if(k==='pig'){g.lineCap='round';for(const[lw,cc]of[[5,OUT],[2.4,F.ear]]){g.strokeStyle=cc;g.lineWidth=lw;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-7,-1,-5,-6);g.quadraticCurveTo(-1,-8,-3,-3);g.stroke();}}
 else if(k==='otter')E(-7,5,10,3.6,darker(c,.12),2,-.15);
 else{g.lineCap='round';for(const[lw,cc]of[[7,OUT],[4,c]]){g.strokeStyle=cc;g.lineWidth=lw;g.beginPath();g.moveTo(1,0);g.quadraticCurveTo(-7,-2,-8,-11);g.stroke();}}
 g.restore();
 if(!nap){leg(-8,3);leg(7,0);}E(-1,nap?-6:-9,13,nap?7:8.6,c,2.2);if(!nap){leg(-4,0);leg(10,3);}
 if(k==='dog'){g.save();g.beginPath();g.ellipse(-1,nap?-6:-9,11.8,nap?6:7.5,0,0,6.283);g.clip();E(-6,-14,6,6,F.ear,.1);g.restore();}
 const hx=6,hy=nap?-9:-20;   // the head is big, that's what makes them cute
 const ear=(s)=>{g.save();g.translate(hx+s*7,hy-7);
  if(k==='dog'){g.rotate(s*.5+wag*.2);E(s*2,3,3.6,7.6,F.ear,2);}
  else if(k==='fox'){g.beginPath();g.moveTo(-s*5,2);g.lineTo(s*3,-12);g.lineTo(s*5,3);g.closePath();inked(c,2);g.beginPath();g.moveTo(-s*1.5,0);g.lineTo(s*2.4,-8);g.lineTo(s*3,1);g.closePath();g.fillStyle=F.ear;g.fill();}
  else if(k==='pig'){g.beginPath();g.moveTo(-s*4,0);g.lineTo(s*3,-7);g.lineTo(s*5,3);g.closePath();inked(F.ear,1.9);}
  else E(s*1,0,3.2,3.2,F.ear,1.8);
  g.restore();};
 if(k!=='dog'){ear(-1);ear(1);}
 E(hx,hy,11.6,10.4,c,2.3);
 g.save();g.beginPath();g.ellipse(hx,hy,10.5,9.3,0,0,6.283);g.clip();
 if(k==='fox'){oval(hx-7,hy+7,8,6.5,F.belly);oval(hx+10,hy+7,8,6.5,F.belly);}else if(k==='otter')oval(hx+2,hy+6,8.4,6.4,F.belly);else if(k==='dog'){oval(hx+3,hy+6,7.4,6.4,F.belly);oval(hx+2,hy-7,2.6,6,F.belly);}
 g.restore();
 if(k==='dog'){ear(-1);ear(1);}
 face(hx+2.4,hy+.6,1);
 if(k==='pig'){E(hx+3,hy+4,4.8,3.4,F.ear,1.6);circle(hx+1.4,hy+4,.9,OUT);circle(hx+4.6,hy+4,.9,OUT);}
 else{oval(hx+3,hy+3.2,2.2,1.6,OUT);g.strokeStyle=OUT;g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.moveTo(hx+.4,hy+5.8);g.quadraticCurveTo(hx+1.8,hy+7.4,hx+3,hy+5.4);g.quadraticCurveTo(hx+4.4,hy+7.4,hx+5.8,hy+5.8);g.stroke();
  if(k==='otter'){g.lineWidth=.9;for(const s of[-1,1])for(const a of[0,2.4]){g.beginPath();g.moveTo(hx+3+s*4,hy+4+a*.5);g.lineTo(hx+3+s*9,hy+3.4+a);g.stroke();}}
  if(k==='dog'&&(o.hop>0||dance))E(hx+3,hy+8.4,1.8,2.4,'#ff7a90',1.2);}
 g.restore();
 function face(x,y,s){ // two shiny eyes and pink cheeks. Closed when it naps, happy when it jumps
  const gap=4.6*s;oval(x-gap-2,y+3*s,2*s,1.3*s,'rgba(255,90,120,.45)');oval(x+gap+2,y+3*s,2*s,1.3*s,'rgba(255,90,120,.45)');
  for(const q of[-1,1]){const ex=x+q*gap;if(nap||bk||o.hop>0||dance){g.strokeStyle=OUT;g.lineWidth=1.7;g.lineCap='round';g.beginPath();if(nap||bk)g.arc(ex,y-.6,2.2*s,.3,2.84);else g.arc(ex,y+1.2,2.2*s,3.4,6.02);g.stroke();}
   else{oval(ex,y,2.1*s,2.7*s,OUT);circle(ex+.7*s,y-1*s,.9*s,'#fff');}}
  if(k==='blob'||k==='turtle'){g.strokeStyle=OUT;g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.arc(x,y+2.4*s,1.8*s,.3,2.84);g.stroke();}}
}

/* ---------- stuck in the vines, somewhere out in the world ---------- */
const CAGEHITS=4;   // a tap counts 1, a heavy hit 2
const cages=[],runners=[];
for(const id in FRIENDS){
 const F=FRIENDS[id],c={id,x:F.x,y:F.y,hp:CAGEHITS,shake:0,cry:5,o:{x:F.x,y:F.y-3,dir:-1,st:'sit',walk:0,hop:0}};cages.push(c);keepClear(F.x-60,F.y-60,120,120);
 live({x:c.x,y:c.y,w:90,h:110,sortY:c.y+12,update(dt){if(hasPal(id))return;
   c.shake=Math.max(0,c.shake-dt*3);c.cry-=dt;const dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy)||1;c.o.dir=dx<0?-1:1;
   if(d<30){P.x=c.x+dx/d*30;P.y=c.y+dy/d*30;collide(P);}
   if(c.cry<0&&d<620&&d>60){c.cry=4.5;float(c.x,c.y-52,F.cry,'#ffe9a8',2);}},
  draw(){if(hasPal(id))return;const s=Math.sin(T*50)*c.shake*3,x=c.x+s,y=c.y,left=c.hp/CAGEHITS;
   oval(x+3,y+7,27,9,'rgba(10,0,25,.34)');bend(x,y,-1);drawPal(id,c.o);bend(x,y,1);
   function bend(x,y,front){for(let i=0;i<6;i++){const a=[1.05,4.2,0,5.2,3.14,2.09][i],bx=Math.cos(a)*26,by=Math.sin(a)*10;if((by>.1?1:-1)!==front||i/6>=left+.1)continue;
     for(const[w,col]of[[8,OUT],[5,i%2?'#7a3bd6':'#5f2fae']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+bx,y+by+3);ctx.quadraticCurveTo(x+bx*1.25,y+by-26,x+bx*.1,y-47);ctx.stroke();}
     circle(x+bx*1.08,y+by-16,2.6,'#ff9ad8');}
    if(front>0){ctx.beginPath();ctx.arc(x,y-47,6.5,0,6.283);inked('#9d4dff',2);circle(x-2,y-49,1.8,'#e8d0ff');}}}});
}
// called when a swing reaches its middle
window.hitCages=S=>{for(const c of cages){
 if(hasPal(c.id)||Math.hypot(c.x-P.x,c.y-P.y)>S.range+26)continue;
 c.hp-=S.heavy||S.slam?2:1;c.shake=1;stop=Math.max(stop,.04);poof(c.x,c.y-22,'#9d4dff',9);if(c.hp>0)continue;
 const F=FRIENDS[c.id];SAVE.flags['friend '+c.id]=1;poof(c.x,c.y-20,LIME,20);shake=Math.max(shake,5);saveGame();
 runners.push({id:c.id,x:c.x,y:c.y,dir:TREEHOUSE.x<c.x?-1:1,st:'walk',walk:0,hop:0,t:3.4});
 tadaSoon({kind:'friend',col:F.col,top:'You saved somebody!',name:F.name,text:F.meet+' '+F.name+' is moving in at the treehouse.',wait:.35,item:()=>{ctx.save();ctx.scale(1.35,1.35);drawPal(c.id,{x:0,y:13,dir:1,st:'sit',walk:0,hop:0});ctx.restore();}});
}};
// off they go, home to the treehouse
const run=live({x:0,y:0,w:80,h:80,draw(){for(const r of runners)drawPal(r.id,r);}});
window.updRunners=dt=>{for(const r of runners){r.t-=dt;r.walk+=dt*16;const dx=TREEHOUSE.x-r.x,dy=TREEHOUSE.y-r.y,d=Math.hypot(dx,dy)||1;r.x+=dx/d*210*dt;r.y+=dy/d*210*dt;r.dir=dx<0?-1:1;run.x=r.x;run.y=r.y;run.sortY=r.y;if(Math.random()<dt*5)float(r.x,r.y-34,'♥','#ff6b8b',.8);}for(let i=runners.length;i--;)if(runners[i].t<0){poof(runners[i].x,runners[i].y-8,'#fff',8);runners.splice(i,1);}};

/* ---------- things lying around in the world ---------- */
const LOST=[
 ['gnome',418,1822,'He was standing a little apart from the others. He has a tiny suitcase.'],
 ['owlclock',2000,-1490,'It says WHO o\'clock.'],
 ['scarecrow',3050,4372,'Scarecrow Number Six. The crows did not even notice.'],
 ['gumball',5985,3560,'Heavy. Rattles. Worth it.'],
 ['shroom',5235,-1175,'It pulled its own roots out and climbed into your backpack.'],
 ['bottle',3395,6245,'It washed up on the beach. How did the ship get in there?'],
];
for(const[id,x,y,line]of LOST){
 const t=THINGS[id],there=()=>!SAVE.home.own[id];keepClear(x-40,y-50,80,90);
 live({x,y:y-20,w:t.w+50,h:t.h+50,sortY:y,draw(){if(!there())return;ctx.save();ctx.translate(x,y);ctx.scale(.8,.8);ctx.translate(-x,-y);drawThing(id,x,y);ctx.restore();if(Math.sin(T*2.1+x)>.88)star(x-8,y-t.h*.6,5,'#fff',T);}});
 thing({x,y:y+8,r:54,up:t.h*.8+10,verb:'Take',when:there,act(){
  SAVE.home.own[id]=1;poof(x,y-18,GOLD,14);A.sqv+=8;saveGame();
  tadaSoon({kind:'thing',col:GOLD,top:'For the treehouse!',name:t.name,text:line,item:()=>{const k=46/Math.max(t.w,t.h);ctx.save();ctx.scale(k,k);ctx.translate(0,t.h*.45);t.paint(ctx);ctx.restore();}});}});
}

/* ================= THE TREEHOUSE FROM THE OUTSIDE =================
   it grows along with the inside. Drawn right after the old treehouse */
window.homeOutside=(x,y)=>{
 const g=ctx,post=(a,b,c)=>bar(g,[a,b,a,c],'#8a5a32',5);
 const hut=(cx,cy,w,wall,roof,lit,foot)=>{for(const o of[-1,1])post(cx+o*(w/2-6),cy+22,foot??y+58);bx(g,cx-w/2-5,cy+16,w+10,8,'#7a4f2e',3,2.4);bx(g,cx-w/2,cy-18,w,35,wall,3,2.6);for(let i=1;i<4;i++)ln(g,[cx-w/2+3,cy-18+i*9,cx+w/2-3,cy-18+i*9],'rgba(50,25,10,.25)',1.3);
  bx(g,cx-8,cy-10,16,15,lit||'#ffd66b',2,2.2);ln(g,[cx,cy-10,cx,cy+5],OUT,1.6);poly(g,[cx-w/2-9,cy-16,cx,cy-42,cx+w/2+9,cy-16],roof,2.8);};
 const rope=(x0,y0,x1,y1)=>{for(const o of[0,-9]){g.beginPath();g.moveTo(x0,y0+o);g.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+11+o,x1,y1+o);g.strokeStyle=OUT;g.lineWidth=o?3.4:7;g.stroke();g.strokeStyle=o?'#e8cf9a':'#a8743f';g.lineWidth=o?1.4:4;g.stroke();}};
 if(hasRoom('stars')){const cx=x+112,cy=y-86;post(cx-20,cy+16,y-30);post(cx+20,cy+16,y-30);bx(g,cx-32,cy+8,64,9,'#8f7a9a',3,2.6);bar(g,[cx-29,cy+8,cx-29,cy-7,cx+29,cy-7,cx+29,cy+8],'#d9b27a',2.4);g.save();g.translate(cx,cy-12);g.rotate(-.6);bx(g,-14,-5,24,10,'#4f81bd',2,2);bx(g,9,-7,9,14,'#ffcf3b',2,2);g.restore();}
 if(hasRoom('den'))  {hut(x,y-84,58,'#6a4f9a','#ffcf3b','#d8b0ff',y-46);star(x,y-108,6,'#fff6dc',-1.57);}
 if(hasRoom('loft')) {rope(x-46,y+10,x-84,y+10);hut(x-112,y-8,56,'#7f9f6a','#4f81bd');}
 if(hasRoom('kitchen')){rope(x+46,y+10,x+84,y+10);hut(x+112,y-8,56,'#e0a95c','#5cb85c');for(let i=0;i<3;i++){const q=(T*.3+i/3)%1;g.globalAlpha=(1-q)*.5;circle(x+130+Math.sin(q*6)*5,y-46-q*34,4+q*6,'#fff');}g.globalAlpha=1;}
 if(hasRoom('slide')){for(const[w,c]of[[21,OUT],[15,'#ffcf3b'],[7,'#ffe58a']]){g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-40,y+12);g.bezierCurveTo(x-78,y+22,x-58,y+72,x-124,y+82);g.stroke();}}
 // by day a few of the friends hang around under the tree
 if(!night())palIds().slice(0,4).forEach((id,i)=>drawPal(id,{x:x+[98,-84,142,-122][i],y:y+[94,120,66,134][i],dir:[-1,1,-1,1][i],st:'sit',walk:0,hop:Math.max(0,Math.sin(T*.7+i*2)-.93)*9}));
};
}

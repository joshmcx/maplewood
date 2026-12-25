/* ================================================================
   QUESTS: somebody asks Eli for help over the walkie-talkie, and a small sign under the clock keeps track.
   A quest goes like this:
     call    they ask. The quest starts when they're done talking
     steps   things to find or do, in any order. questGot('antenna','hanger') ticks one off
     last    what to do when all the steps are done. questDone('antenna') finishes it
     thanks  what they say afterward, and prize() is what Eli gets
   The sign and the quest page (on the pause screen) are made from this list. They say WHAT, and give a clue,
   but there are no arrows and no marks on the map: finding it is the fun part.
   To make your own quest: copy the one below, change the words, and put the things into the world like further down.
   The next quest in the list is only offered once the one before it is done.
   ================================================================ */
const QUEST={
 wait:7,        // seconds of quiet before somebody calls
 newGame:100,   // in a brand-new game nobody calls before Eli has played this long, or lit a campfire
 cheer:6,       // how long the sign says "Quest done!"
 leastGoo:150,  // the prize is always enough goo for one upgrade, and never less than this
};
const QUESTS=[
 {id:'antenna',name:"Jun's Antenna",
  call:['J: Kssht. Eli! My antenna is too weak. I can hear YOU walking, but we can\'t tell if you\'re okay.','M: So we need a better one. On your treehouse. It\'s the tallest thing on Maple Street.','J: Get me something bendy, something shiny and something boingy. I made you a list!','D: I made the list. He said "boingy" and I wrote it down.'],
  steps:[
   {id:'hanger',name:'Something bendy',found:'A coat hanger',clue:'A coat hanger would do. Somebody behind Pine Street did laundry and never came back for it.'},
   {id:'lid',   name:'Something shiny',found:'A pot lid',clue:'There was a really good pot lid at the garage sale on Maple Street. Unless somebody took it.'},
   {id:'spring',name:'Something boingy',found:'A big spring',clue:'The trampoline next to the birthday house is missing a spring. Something keeps going "boing" over there.'},
  ],
  last:{name:'Put it up at the treehouse',clue:'You have everything. Up it goes!'},
  thanks:['J: Guys. GUYS. The needle is moving. That\'s Eli\'s treehouse!','M: Eli? If you can hear us, knock two times.','E: Knock. Knock.','D: HE KNOCKED! TWO TIMES! THAT\'S TWO!','M: Hi, Eli. We really missed you.'],
  prize(){
   const n=Math.max(QUEST.leastGoo,upgradeCost());addGoo(n,P.x,P.y);
   if(!P.hats.own.includes('antenna'))P.hats.own.push('antenna');P.hats.on='antenna';
   return{top:'Quest done!',name:this.name,text:`Jun left you his Antenna Hat, and ${n} goo. Change hats at a campfire.`,col:'#7fd8ff',item(){ctx.save();ctx.scale(1.9,1.9);drawHat('antenna',0,13,{x:.3,y:.95});ctx.restore();}};
  }},
];

/* ---------- how it works ---------- */
// what is saved: flags['quest antenna'] is 1 while it's on and 2 when it's done, flags['quest antenna hanger'] is 1 once that step is done
const questOn=id=>SAVE.flags['quest '+id]===1,questOver=id=>SAVE.flags['quest '+id]===2;
const stepDone=(q,s)=>!!SAVE.flags['quest '+q.id+' '+s.id],stepsDone=q=>q.steps.filter(s=>stepDone(q,s)).length;
const questReady=id=>{const q=QUESTS.find(q=>q.id===id);return questOn(id)&&stepsDone(q)===q.steps.length;};   // only the last part is left
const needs=(id,step)=>questOn(id)&&!SAVE.flags['quest '+id+' '+step];
let questT=0,questCheer=0,questBump=0;
function questStart(q){SAVE.flags['quest '+q.id]=1;questBump=1;sfx('chest');say('New quest!',q.name);questMonsters();saveGame();}
function questGot(id,step){
 if(!needs(id,step))return;
 const q=QUESTS.find(q=>q.id===id),s=q.steps.find(s=>s.id===step);SAVE.flags['quest '+id+' '+step]=1;
 const n=stepsDone(q),all=n===q.steps.length;questBump=1;sfx('chest');poof(P.x,P.y-20,GOLD,12);say(s.found+'!',all?q.last.name:`${n} of ${q.steps.length} for ${q.name}`);saveGame();
}
function questDone(id){
 if(!questReady(id))return;
 const q=QUESTS.find(q=>q.id===id);SAVE.flags['quest '+id]=2;questCheer=QUEST.cheer;questT=0;
 const prize=q.prize();saveGame();tadaSoon({kind:'thing',...prize});
}
// calls Eli once it has been quiet for a little while. If a fight cuts them off, they try again
function updQuests(dt){
 questCheer=Math.max(0,questCheer-dt);
 if(radioNow||radioWait>0||radioBusy()||noteAt||banner.t>0){questT=0;return;}
 const said=(id,lines)=>({id,lines:lines.map(l=>[l[0],l.slice(3)])}),glad=QUESTS.find(q=>questOver(q.id)&&!did('radio thanks '+q.id));   // they still have to say thank you
 if((questT+=dt)<(glad?1:QUEST.wait))return;
 questT=0;let t=null;
 if(glad)t=said('thanks '+glad.id,glad.thanks);
 else{
  const q=QUESTS.find(q=>!questOver(q.id));if(!q||questOn(q.id))return;
  if(did('radio hello'))t={...said('quest '+q.id,q.call),done:()=>questStart(q)};
  else if(SAVE.time>QUEST.newGame)t=TALKS.find(t=>t.id==='hello');        // first they have to say hello
 }
 if(t){radioNow={talk:t,i:0,t:0};radioLine();}
}

/* ---------- the sign under the clock, and the page on the pause screen ---------- */
let questSign='';
const questNow=()=>QUESTS.find(q=>questOn(q.id));
function drawQuestSign(){
 const q=questNow(),b=$('quest'),cheer=questCheer>0,on=(q||cheer)&&phase==='play'&&!bossFight()&&!(B.active&&!B.dead)&&!(noteAt&&W<760&&H<=500);   // on a small phone a note needs the room
 b.classList.toggle('on',!!on);if(!on)return;
 const n=q?stepsDone(q):0,key=cheer?'cheer':q.id+n;
 if(key!==questSign){questSign=key;
  const row=(s,ok)=>`<li class="${ok?'ok':''}">${ok?s.found:s.name}</li>`;
  b.innerHTML=cheer?'<b>Quest done!</b>':`<b>${q.name}</b><i>${n}/${q.steps.length}</i><ul>${n===q.steps.length?row(q.last):q.steps.map(s=>row(s,stepDone(q,s))).join('')}</ul>`;}
 if(questBump){questBump=0;b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');}
}
function renderQuests(){
 const list=QUESTS.filter(q=>questOn(q.id)||questOver(q.id)).sort((a,b)=>questOver(a.id)-questOver(b.id));
 $('quests').innerHTML=list.length?'<h3>Quests</h3>'+list.map(q=>{const over=questOver(q.id),ready=questReady(q.id);
  return `<div class="qcard ${over?'over':''}"><b>${q.name}</b>${over?'<small>Done!</small>':'<ul>'+q.steps.map(s=>{const ok=stepDone(q,s);return `<li class="${ok?'ok':''}">${ok?s.found:`${s.name}<small>${s.clue}</small>`}</li>`;}).join('')+(ready?`<li>${q.last.name}<small>${q.last.clue}</small></li>`:'')+'</ul>'}</div>`;}).join(''):'';
}
$('quest').addEventListener('click',()=>{if(phase!=='play')return;pause(true);$('quests').scrollIntoView({block:'center'});});

/* ================================================================
   JUN'S ANTENNA: the things in the world
   ================================================================ */
const drawHanger=(x,y,s)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineCap=ctx.lineJoin='round';
 for(const[w,c]of[[5.5,OUT],[2.6,'#ffb03b']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(-3,-15);ctx.arc(0,-15,3,Math.PI,.6);ctx.lineTo(0,-9);ctx.lineTo(-13,1);ctx.lineTo(13,1);ctx.lineTo(0,-9);ctx.stroke();}ctx.restore();};
const drawPotLid=(x,y,s)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.ellipse(0,0,12,5,0,0,6.283);inked('#aab3c4',2);ctx.beginPath();ctx.ellipse(0,-1.5,12,7,0,Math.PI,0);ctx.closePath();inked('#dfe6f0',2);oval(-4,-5,3.6,1.5,'#fff',-.4);ctx.beginPath();ctx.arc(0,-9.5,2.6,0,6.283);inked('#3a3350',1.6);ctx.restore();};
// a spring from (x,y) up to h higher
const drawCoil=(x,y,w,h)=>{ctx.lineCap=ctx.lineJoin='round';for(const[lw,c]of[[5.5,OUT],[2.8,'#c9d1e0']]){ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x-w,y);for(let i=1;i<=6;i++)ctx.lineTo(x+(i%2?w:-w),y-h*i/6);ctx.stroke();}};

/* 1. the coat hanger, on the clothesline behind Pine Street */
{const x=1001,y=2281,there=()=>needs('antenna','hanger');
 live({x,y:y-34,w:60,h:80,sortY:y+2,draw(){if(!there())return;ctx.save();ctx.translate(x,y-50);ctx.rotate(Math.sin(T*2.2)*.14);drawHanger(0,16,1.05);ctx.restore();if(Math.sin(T*2.3)>.86)star(x-9,y-44,5,'#fff',T);}});
 thing({x,y:y+8,r:54,up:78,verb:'Take',when:there,act(){questGot('antenna','hanger');}});}

/* 2. the pot lid. A raccoon got there first. He runs off twice, and then he's too full of cookies to run */
const COON={near:125,speed:330,
 spots:[[1250,1092],[1050,1300],[600,1328]],                                        // where he sits
 runs:[[[1180,1150],[1090,1215],[1050,1300]],[[1010,1238],[650,1238],[600,1328]]]}; // the way he takes to the next spot
{const C=COON,at=()=>Math.min(C.spots.length-1,SAVE.flags['quest coon']||0),there=()=>needs('antenna','lid')||C.away>0;
 let x=0,y=0,run=null,last=-1,dir=1,step=0,shy=0;C.away=0;
 const me=live({x:900,y:1220,w:1500,h:900,sortY:0,
  update(dt){
   if(C.away>0){C.away-=dt;x-=C.speed*.8*dt;y+=C.speed*.5*dt;dir=-1;step+=dt*22;me.sortY=y;return;}   // off to eat his sandwich
   if(!there())return;
   if(last!==at()&&!run){last=at();[x,y]=C.spots[last];}
   if(run){
    const[tx,ty]=run[0],d=Math.hypot(tx-x,ty-y),k=Math.min(d,C.speed*dt);if(d>1){x+=(tx-x)/d*k;y+=(ty-y)/d*k;if(Math.abs(tx-x)>3)dir=tx<x?-1:1;}step+=dt*22;
    if(d<4){run.shift();if(!run.length){run=null;last=at();}}
   }else{shy-=dt;dir=P.x<x?-1:1;
    if(at()<C.spots.length-1&&shy<=0&&phase==='play'&&Math.hypot(P.x-x,P.y-y)<C.near){
     run=C.runs[at()].map(p=>[...p]);SAVE.flags['quest coon']=at()+1;shy=1;float(x,y-52,['Mine!','MINE! Mine mine mine!'][at()-1]||'Mine!','#fff',1.6);poof(x,y,'#cbbfa8',8);sfx('squeak');saveGame();}}
   me.sortY=y;C.x=x;C.y=y;
  },
  draw(){if(!there()||last<0&&!(C.away>0))return;const moving=run||C.away>0,tired=!moving&&at()===C.spots.length-1;drawCoon(x,y,dir,moving?step:0,tired,C.away<=0);}});
 const [ex,ey]=C.spots[C.spots.length-1];
 thing({x:ex,y:ey,r:66,up:62,verb:'Swap snacks',title:'A very full raccoon',text:'You offer him a cheese sandwich. He looks at the lid. He looks at the sandwich. He slides the lid over. Good deal.',when:()=>needs('antenna','lid')&&at()===C.spots.length-1&&!run,act(){C.away=1.6;questGot('antenna','lid');}});}
// a raccoon with a pot lid for a hat
function drawCoon(x,y,dir,step,tired,lid){
 const hop=step?Math.abs(Math.sin(step))*5:0,puff=tired?Math.sin(T*7)*1.1:Math.sin(T*2.6)*.5;
 oval(x,y+3,17,5,'rgba(10,0,25,.28)');ctx.save();ctx.translate(x,y-hop);ctx.scale(dir,1);ctx.lineCap='round';
 // the tail, with rings
 const wag=Math.sin(step?step:T*2)*3,tail=[[-11,-6],[-19,-10+wag*.4],[-25,-17+wag*.7],[-27,-25+wag]];
 for(const[a,b]of tail){ctx.beginPath();ctx.arc(a,b,6.6,0,6.283);ctx.fillStyle=OUT;ctx.fill();}tail.forEach(([a,b],i)=>circle(a,b,4.8,i%2?'#4a4458':'#a29bb0'));
 for(const o of[-6,6]){ctx.beginPath();ctx.ellipse(o+(step?Math.sin(step+o)*4:0),1,4.4,3,0,0,6.283);inked('#4a4458',1.8);}
 ctx.beginPath();ctx.ellipse(0,-9,12+puff,11,0,0,6.283);inked('#8f889e',2.3);oval(2,-6,7,7,'#cdc7d6');
 // his head: ears, mask, nose
 for(const o of[-7,7]){ctx.beginPath();ctx.arc(o+3,-31,3.8,0,6.283);inked('#8f889e',2);}
 ctx.beginPath();ctx.ellipse(3,-23,12.5,9.6,0,0,6.283);inked('#a29bb0',2.3);oval(3,-19,7,4.6,'#f3eef8');
 for(const o of[-4.6,5.2])oval(o+4,-24,4.8,3.6,'#3a3350',o<0?-.35:.35);
 if(tired){ctx.strokeStyle='#fff';ctx.lineWidth=1.5;for(const o of[-.6,8.8]){ctx.beginPath();ctx.moveTo(o-1.8,-24);ctx.lineTo(o+1.8,-24);ctx.stroke();}oval(5,-15.6,2.2,2.6,'#ff7a93');}
 else for(const o of[0,9]){circle(o,-24.4,1.9,'#fff');circle(o+.6,-24.2,1,'#111');}
 circle(5.5,-19.6,1.7,OUT);if(lid)drawPotLid(3,-32,1.05);ctx.restore();
 if(tired&&Math.sin(T*1.7)>.2)label('*burp*',x+30,y-40,'#fff',11);
}

/* 3. the spring. A shambler stepped on it, and now he can't stop bouncing. He's always about as strong as Eli */
const BOING={x:1370,y:1800,health:2,goo:3,most:20};
function questMonsters(){
 if(!needs('antenna','spring')||enemies.some(e=>e.boing))return;
 const e=makeMonster('sham',BOING.x,BOING.y),lv=clamp(eliLevel(),e.level,BOING.most),up=lv-1,s=ETYPES.sham;
 e.level=lv;e.hp=e.maxHp=Math.round(s.hp*(1+TUNE.monsterHealthPerLevel*up)*BOING.health);e.dmg=s.dmg*(1+TUNE.monsterPowerPerLevel*up);e.goo=s.goo*(1+TUNE.monsterGooPerLevel*up)*BOING.goo;
 e.boing=true;enemies.push(e);
}
{let told=0;
 const me=live({x:BOING.x,y:BOING.y,w:1800,h:1800,z:'under',
 update(dt){for(const e of enemies)if(e.boing&&!e.dead){
   // up and down all the time, except while he winds up a hit: then he's down on the ground, so the hit is easy to read
   const still=e.state==='wind'||e.state==='sweep'||e.state==='kneel'||e.stun>0,was=e.lift||0;e.hopT=(e.hopT||0)+dt*5.2;e.lift=toward(was,still?5:9+Math.abs(Math.sin(e.hopT))*24,14,dt);
   told-=dt;if(told<=0&&Math.hypot(P.x-e.x,P.y-e.y)<520){told=2.4;float(e.x,e.y-62,'boing','#c9d1e0',1);sfx('boing',loudAt(e.x,e.y)*.5);}}},
 draw(){for(const e of enemies)if(e.boing&&!e.dead&&Math.abs(e.x-P.x)<900)drawCoil(e.x,e.y+16,9,Math.max(6,e.lift||0)+2);}});}

/* the last part: up on the roof of the treehouse */
thing({x:TREEHOUSE.x,y:TREEHOUSE.y,r:100,up:150,verb:'Put it up',when:()=>questReady('antenna'),act(){
 for(let i=0;i<3;i++)poof(TREEHOUSE.x-42,TREEHOUSE.y-60-i*36,['#ffd94a','#7fd8ff','#fff'][i],10);sfx('radio');shake=4;questDone('antenna');}});
// 9-art.js calls this right after it has drawn the treehouse
function drawAntenna(x,y){
 if(!questOver('antenna'))return;
 const bx=x-43,top=y-148;ctx.save();ctx.lineCap='round';for(const[w,c]of[[6,OUT],[3,'#c9d1e0']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(bx,y-30);ctx.lineTo(bx,top+22);ctx.stroke();}
 drawCoil(bx,top+28,6,20);ctx.save();ctx.translate(bx,y-92);ctx.rotate(-.9);drawPotLid(0,-3,1.3);ctx.restore();drawHanger(bx,top+8,1.25);
 const k=(T*.5)%1;if(T%4<2){ctx.globalAlpha=(1-k)*.8;ctx.strokeStyle='#7fd8ff';ctx.lineWidth=2.5;for(const s of[-1,1]){ctx.beginPath();ctx.arc(bx,top-14,12+k*20,s>0?-.6:Math.PI-.6,s>0?.6:Math.PI+.6);ctx.stroke();}ctx.globalAlpha=1;}
 circle(bx,top-14,3.4,OUT);circle(bx,top-14,2.2,T%1<.5?'#ff4d6d':'#7a2338');ctx.restore();
}
// now that they can hear him knock, they talk to him a little differently
TALKERS.E=['Eli','#ffcf3b'];
{const n=TALKS.length;
 talk('knock1',()=>questOver('antenna'),'D: Eli! Knock once for pizza, twice for tacos.','E: Knock. Knock. Knock.','D: He wants BOTH.');
 talk('knock2',()=>questOver('antenna')&&did('radio knock1'),'M: Eli, are you being careful out there?','E: ...','E: Knock.','M: That was a slow knock, Eli.');
 talk('knock3',()=>questOver('antenna')&&did('radio knock2'),'J: Knock if my antenna is the best thing anybody ever built.','E: Knock.','J: I am going to remember this day forever.');
 TALKS.splice(TALKS.findIndex(t=>t.id==='night'),0,...TALKS.splice(n));}   // before the talks about the time of day

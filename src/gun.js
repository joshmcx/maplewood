/* ================================================================
   THE GOOZOOKA and everything Eli can do to his guns.
   Junk-drawer science: a drain pipe, a jam jar of goo and a lot of tape.

   At a campfire he can buy
     GUNUPS     a faster pump. It counts for every gun
     GUNPARTS   parts that change what a shot DOES. One fits at a time, swapping is free
   And hidden around the world he can find
     JARS       six jars of strange goo, one in every region. Each one lets every gun hold more for good
   More damage is the +1 to +3 in weaponup.js. Dexterity makes guns shoot and refill faster (STATS in 1-tune.js).
   Want to change a part? The numbers are right here.
   Want a new one? Give it a line in GUNPARTS, and say what it does in gunHit or gunWall.
   ================================================================ */
const GUNUPS={
 pump:{name:'Faster Pump',col:'#8dff5a',cost:[140,300,600],add:.2},     // each level refills ammo this much faster
};
// Nothing points to these. add = how much more ammo every gun holds for each jar
const JARS={add:1,list:[
 {id:'attic', name:'Attic Apricot',  col:'#ffab4a',x:2320,y:220,  line:'The label says 1987. It is still wiggling.'},        // behind the red house next to Radio Jun
 {id:'moss',  name:'Mossy Marmalade',col:'#7ac943',x:80,y:-1180,  line:'The big tree was saving it for winter. Sorry, tree.'}, // on the far side of the giant tree
 {id:'lab',   name:'Jun\'s Batch 12', col:'#46cdd2',x:2560,y:2780, line:'Batches 1 to 11 exploded.'},                         // in the corner of Jun's lab in the barn
 {id:'mall',  name:'Food Court Fudge',col:'#a5673a',x:9200,y:2820, line:'The candle shop sold it as a candle.'},               // next to the candles in the mall
 {id:'rift',  name:'Upside-Down Jam',col:'#d06bff',x:7880,y:-240, line:'It falls up if you let go. Do not let go.'},          // in the middle of the Rift, by the floating house
 {id:'pier',  name:'Salty Jelly',    col:'#5a9bff',x:4740,y:6360, line:'It is jelly, the jam. Probably not the fish.'},       // at the very end of a pier
]};
const gotJar=j=>!!SAVE.flags['jar '+j.id],jars=()=>JARS.list.filter(gotJar).length;
const GUNPARTS={
 gum:   {name:'Bubble Gum',  col:'#ff8ad8',cost:220,job:'Shots bounce off walls and hop from monster to monster',
  hops:2, walls:3, far:210, keep:.7},          // hops = extra monsters, walls = bounces off walls, far = how far it can hop, keep = damage left after each hop
 straw: {name:'Pointy Straw',col:'#ffe14d',cost:260,job:'Shots fly farther and go right through monsters, lids and helmets',
  speed:1.25, life:1.45, keep:.85, armor:.65}, // keep = damage left after each monster, armor = damage that gets through a helmet
 freeze:{name:'Freezer Pop', col:'#9be8ff',cost:320,job:'Shots make monsters slow. Hit a cold one again and it freezes. Bosses only shiver',
  slow:.55, boss:.88, time:2.6, ice:1.5, again:4}, // slow = how fast a cold monster is, time = seconds it stays cold, ice = seconds frozen, again = seconds before it can freeze again
 soda:  {name:'Shaken Soda', col:'#ff9d3b',cost:400,job:'Every shot is a big fizzy boom that throws monsters back. Uses 2 ammo',
  ammo:2, dmg:1.5, r:92, k:.75, kb:2.3},       // r = how big the boom is, k = how much of the damage everyone near it takes
};
const gunUp=k=>SAVE.flags['gun '+k]||0,ownsPart=k=>!!SAVE.flags['part '+k],hasGun=()=>P.owned.ranged.some(k=>k!=='none');
const gunPart=()=>ownsPart(SAVE.flags.gunPart)?SAVE.flags.gunPart:'';
const shotCost=()=>GUNPARTS[gunPart()]?.ammo||1;
const gunHolds=k=>RANGED[k].max+JARS.add*jars();
const gunPower=()=>1+statSum('damage')*TUNE.gunStrength+statSum('gun');
const fireSpeed=()=>1+statSum('fire'),pumpSpeed=()=>(1+statSum('ammo'))*(1+GUNUPS.pump.add*gunUp('pump'));

/* ---------- ammo ---------- */
// It trickles back by itself, and hitting things up close gives a lot more
function addLoad(n,tell){
 if(P.ranged==='none'||P.ammo>=maxAmmo()){P.load=0;return;}
 P.load+=n*pumpSpeed();let got=0;while(P.load>=1&&P.ammo<maxAmmo()){P.load--;P.ammo++;got++;}
 if(got&&tell)float(P.x,P.y-34,'+'+got+' ammo','#7fd8ff');
}

/* ---------- a shot ---------- */
function shoot(){
 const R=RANGED[P.ranged],id=gunPart(),G=GUNPARTS[id]||{},one=R.shots===1;P.ammo-=shotCost();sfx(id==='soda'?'soda':'shoot');A.gunT=.7;A.recoil=1;P.shootCd=R.cd/fireSpeed()*(id==='soda'?1.5:1);
 const speed=R.speed*(G.speed||1),life=R.life*(G.life||1);
 const tg=nearestTarget(speed*life,true)||nearestTarget(260,false);
 let a=Math.atan2(P.face.y,P.face.x);if(tg){a=Math.atan2(tg.y-P.y,tg.x-P.x);P.face={x:Math.cos(a),y:Math.sin(a)};}
 // what bursts around the spot it lands on. The gum hops and the straw pokes, so those don't splat
 const splat=id==='soda'?{r:one?G.r:G.r*.5,k:one?G.k:G.k*.6}:id==='gum'||id==='straw'?null:R.splat;
 for(let i=0;i<R.shots;i++){const aa=a+(R.shots>1?(i/(R.shots-1)-.5)*R.fan:0);
  bullets.push({x:P.x+Math.cos(aa)*16,y:P.y-4+Math.sin(aa)*16,vx:Math.cos(aa)*speed,vy:Math.sin(aa)*speed,life,dmg:R.dmg*(G.dmg||1)*gunPower()*weaponK(P.ranged),
   kb:G.kb||R.kb||.6,r:(R.shots>1?4:6)*(id==='soda'?1.4:1),col:G.col||R.col,mine:true,kind:P.ranged,aim:tg,part:id,splat,hits:new Set(),hops:G.hops||0,walls:G.walls||0,shot:T});}
 if(typeof noise==='function')noise(P.x,P.y,id==='soda'?420:260);   // monsters nearby turn to look
 if(id==='soda'){push(-Math.cos(a),-Math.sin(a),12);kick(-Math.cos(a),-Math.sin(a),5);}
}
// how much of a shot a boss feels. The far away ones shrug off more, so nobody can win those fights by just emptying the gun
const shotOn=e=>e===B?TUNE.shotOnGlord:TUNE.shotOnBoss/(1+TUNE.shotOnBossDrop*Math.max(0,(e.level||1)-5));
const canHit=(b,e)=>!b.hits.has(e)&&(!inBones(e)||b.aim===e);
// a shot reached a monster
function gunHit(b,e){
 b.hits.add(e);hit(e,b.dmg,b.kb,1,b);if(b.part==='freeze')chill(e,b.shot);
 if(b.part==='straw'){b.dmg*=GUNPARTS.straw.keep;return;}
 if(b.part==='gum'&&b.hops>0){b.hops--;b.dmg*=GUNPARTS.gum.keep;const o=nextFoe(b);if(o){steer(b,o);bounceFx(b);return;}}
 b.life=0;gunSplat(b,e);
}
// a shot reached a wall. True = it bounced and keeps going
function gunWall(b,dt){
 const x=b.x-b.vx*dt,y=b.y-b.vy*dt;
 if(b.part==='gum'&&b.walls>0){
  const hx=blocked(b.x,y),hy=blocked(x,b.y);if(hx||!hy)b.vx*=-1;if(hy||!hx)b.vy*=-1;
  b.x=x;b.y=y;b.walls--;b.life=Math.max(b.life,.45);const o=nextFoe(b);if(o)steer(b,o);bounceFx(b);return true;
 }
 b.x=x;b.y=y;gunSplat(b,null);return false;
}
function nextFoe(b){
 let best=null,bd=GUNPARTS.gum.far;for(const e of targets()){const d=Math.hypot(e.x-b.x,e.y-b.y);if(d<bd&&canHit(b,e)&&!inBones(e)&&clearLine(b.x,b.y,e.x,e.y)){best=e;bd=d;}}return best;
}
function steer(b,e){const v=Math.hypot(b.vx,b.vy),d=Math.hypot(e.x-b.x,e.y-b.y)||1;b.vx=(e.x-b.x)/d*v;b.vy=(e.y-b.y)/d*v;b.life=Math.max(b.life,.45);}
// the goo goes everywhere, and everyone close gets some
function gunSplat(b,first){
 splatFx(b);if(!b.splat)return;
 const p={...b,splash:true};
 for(const e of targets()){if(!canHit(b,e)||inBones(e)||Math.hypot(e.x-b.x,e.y-b.y)>b.splat.r+e.r||!clearLine(b.x,b.y,e.x,e.y))continue;
  b.hits.add(e);hit(e,b.dmg*b.splat.k,b.kb*.8,1,p);if(b.part==='freeze')chill(e,b.shot);}
}

/* ---------- the cold ---------- */
// everything a cold monster does takes longer: walking, winding up, all of it. updMonsters and updBoss ask coldK
const coldK=e=>e.coldT>T?(e===B||e.brain||e.champ?GUNPARTS.freeze.boss:GUNPARTS.freeze.slow):1;
function chill(e,shot){
 const K=GUNPARTS.freeze;if(e.dead||inBones(e))return;
 const was=e.coldT>T&&e.coldBy!==shot;e.coldT=T+K.time;e.coldBy=shot;
 if(!was||e===B||e.brain||e.champ||kneeling(e)||e.iceT>T)return;
 e.iceT=T+K.ice+K.again;e.coldT=0;e.ice=K.ice;e.stun=Math.max(e.stun||0,K.ice);if(BUSY[e.state]){e.state='rec';e.t=.3;}e.cd=Math.max(e.cd,1);
 float(e.x,e.y-e.r-34,'FROZEN!',K.col,1.1);for(let i=0;i<8;i++){const a=i*.785;parts.push({x:e.x,y:e.y-6,vx:Math.cos(a)*190,vy:Math.sin(a)*150,t:.3,col:i%2?'#fff':K.col,r:3,spark:true});}
}

/* ---------- how it looks ---------- */
function splatFx(b){
 sfx('splat',loudAt(b.x,b.y)*.7);
 const big=b.part==='soda'&&b.splat,r=b.splat?b.splat.r:20;
 if(big){shake=Math.max(shake,b.splat.r>60?7:3);dust(b.x,b.y+6,8,130);parts.push({x:b.x,y:b.y,vx:0,vy:0,t:.22,life:.22,col:b.col,r:r*.7,pow:true,rot:Math.random()*6});}
 if(b.splat)parts.push({x:b.x,y:b.y,vx:0,vy:0,t:.26,col:b.col,r:r*.55,ring:true});
 for(let i=0,n=big?16:b.splat?9:4;i<n;i++){const a=Math.random()*6.283,s=(b.splat?r*3.2:90)*(.4+Math.random());parts.push({x:b.x,y:b.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.75,t:.22+Math.random()*.2,col:i%3?b.col:'#fff',r:2+Math.random()*(b.splat?3.5:1.5)});}
}
const bounceFx=b=>parts.push({x:b.x,y:b.y,vx:0,vy:0,t:.2,col:b.col,r:9,ring:true});
function drawShot(b){ // a wobbly blob of whatever is in the jar
 const a=Math.atan2(b.vy,b.vx),col=b.col,r=b.r,w=Math.sin(T*40+b.shot*9)*.12;
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(a);ctx.lineCap='round';
 ctx.globalAlpha=.4;ctx.strokeStyle=col;ctx.lineWidth=r*1.5;ctx.beginPath();ctx.moveTo(-r*4,0);ctx.lineTo(0,0);ctx.stroke();ctx.globalAlpha=1;
 if(b.part==='straw'){ctx.strokeStyle=OUT;ctx.lineWidth=r+2.5;ctx.beginPath();ctx.moveTo(-r*3,0);ctx.lineTo(r*1.6,0);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=r*.9;ctx.stroke();ctx.strokeStyle='#ff5a78';ctx.setLineDash([4,6]);ctx.stroke();ctx.setLineDash([]);}
 else{for(const[x,k]of[[-r*2.1,.38],[-r*1.2,.6]])circle(x,Math.sin(T*30+x)*1.5,r*k,col);ctx.beginPath();ctx.ellipse(0,0,r*(1.12+w),r*(.95-w),0,0,6.283);inked(col,2);circle(r*.2,-r*.35,r*.3,'#fff');
  if(b.part==='freeze'){ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<3;i++){const q=i*1.047+T*6;ctx.moveTo(Math.cos(q)*r*.9,Math.sin(q)*r*.9);ctx.lineTo(-Math.cos(q)*r*.9,-Math.sin(q)*r*.9);}ctx.stroke();}}
 ctx.restore();
}
function drawCold(e){
 if(e.ice>0&&e.stun>0&&!e.dead){ // a block of ice around him
  const w=e.r*1.35,h=e.r*2.5,y=e.y+e.r-h;ctx.save();ctx.globalAlpha=.55;rr(ctx,e.x-w,y,w*2,h,7);ctx.fillStyle='#a9ecff';ctx.fill();ctx.globalAlpha=.95;ctx.lineWidth=2.5;ctx.strokeStyle='#e9fbff';ctx.stroke();
  ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(e.x-w*.6,y+h*.42);ctx.lineTo(e.x-w*.25,y+h*.15);ctx.moveTo(e.x-w*.55,y+h*.62);ctx.lineTo(e.x-w*.05,y+h*.2);ctx.stroke();ctx.restore();return;}
 e.ice=0;if(!(e.coldT>T)||e.dead||e.hidden)return;
 ctx.save();ctx.strokeStyle='#dff8ff';ctx.lineWidth=2;ctx.lineCap='round';ctx.globalAlpha=Math.min(1,(e.coldT-T)*2);
 for(let i=0;i<4;i++){const a=T*1.3+i*1.571,x=e.x+Math.cos(a)*e.r*1.15,y=e.y-e.r*.3+Math.sin(a)*e.r*.75;ctx.beginPath();for(let j=0;j<3;j++){const q=j*1.047+a;ctx.moveTo(x+Math.cos(q)*4,y+Math.sin(q)*4);ctx.lineTo(x-Math.cos(q)*4,y-Math.sin(q)*4);}ctx.stroke();}
 ctx.restore();
}
// the gun itself: a drain pipe, a jam jar of goo on top, tape, and a funnel to shoot out of
function drawGoozooka(){
 const part=GUNPARTS[gunPart()],goo=part?part.col:'#8dff5a';
 rr(ctx,-6,-3.6,19,7.2,2.5);inked('#aab4c6',2);
 ctx.fillStyle='#e9eef5';ctx.fillRect(-4,-2.2,13,1.5);ctx.fillStyle='#e0563f';ctx.fillRect(-1.5,-3.4,2.6,6.8);ctx.fillStyle='#ffd84a';ctx.fillRect(8,-3.4,2.4,6.8);
 ctx.beginPath();ctx.moveTo(12,-3);ctx.lineTo(19,-7);ctx.lineTo(19,7);ctx.lineTo(12,3);ctx.closePath();inked(part?part.col:'#ff7a3d',2);
 rr(ctx,1,-11,7.5,8.5,2.2);inked('#e8fbff',1.8);rr(ctx,2,-8,5.5,4.7,1.4);ctx.fillStyle=goo;ctx.fill();ctx.fillStyle='#c9862f';ctx.fillRect(1.2,-12.2,7.1,2.2);
 rr(ctx,0,2.6,5,6.4,1.5);inked('#2b3a6b',1.8);
}

/* ---------- the shop at the campfire ---------- */
function renderGun(){
 $('gunH').style.display=$('gunUps').style.display=$('gunParts').style.display=hasGun()?'':'none';if(!hasGun())return;
 const says={pump:n=>'Ammo refill '+percent(GUNUPS.pump.add*n)};
 $('gunUps').innerHTML=Object.entries(GUNUPS).map(([k,u])=>{const lv=gunUp(k),c=u.cost[lv];
  return `<div class="up" data-g="${k}"><div><nobr><b>${u.name}</b> level ${lv}</nobr><small><nobr>${says[k](lv)}${c?` → <b>${says[k](lv+1).replace(/[^\d%]/g,'')}</b>`:''}</nobr></small></div>${c?`<button data-gup="${k}" ${P.goo<c?'disabled':''}>Upgrade: <nobr>${c} goo</nobr></button>`:'<b class="goo">MAX</b>'}</div>`;}).join('');
 $('gunParts').innerHTML=Object.entries(GUNPARTS).map(([k,g])=>{const own=ownsPart(k),on=gunPart()===k;
  return `<button data-part="${k}" aria-pressed="${on}" class="${on?'sel':''}" ${own||P.goo>=g.cost?'':'disabled'}><i style="background:${g.col}"></i>${g.name}<small>${g.job}.</small><small class="tag">${on?'On your gun':own?'Tap to put it on':'Buy: '+g.cost+' goo'}</small></button>`;}).join('');
}
function gunPop(row,txt,col){sfx('up');const b=document.createElement('b');row.style.setProperty('--c',col);b.className='gain';b.textContent=txt;row.append(b);row.classList.add('got');}
$('gunUps').addEventListener('click',e=>{
 const k=e.target.closest('[data-gup]')?.dataset.gup;if(!k)return;const u=GUNUPS[k],c=u.cost[gunUp(k)];if(!c||P.goo<c)return;
 P.goo-=c;SAVE.flags['gun '+k]=gunUp(k)+1;SAVE.flags.falls=0;renderRest();saveGame();upTold=true;gunPop($('gunUps').querySelector(`[data-g="${k}"]`),'+'+Math.round(u.add*100)+'%',u.col);
});
$('gunParts').addEventListener('click',e=>{
 const k=e.target.closest('[data-part]')?.dataset.part;if(!k)return;const g=GUNPARTS[k],fresh=!ownsPart(k);
 if(fresh){if(P.goo<g.cost)return;P.goo-=g.cost;SAVE.flags['part '+k]=1;SAVE.flags.falls=0;}
 SAVE.flags.gunPart=!fresh&&gunPart()===k?'':k;renderRest();saveGame();
 if(fresh)gunPop($('gunParts').querySelector(`[data-part="${k}"]`),'New!',g.col);
});
// a save from before the Goozooka: the pea blaster turned into one
function gunNews(){
 if(SAVE.flags.goozooka||!P.owned.ranged.includes('blaster'))return;SAVE.flags.goozooka=1;
 tadaSoon({...tadaWeapon('ranged','blaster'),top:'Your pea blaster grew up!',wait:.6});saveGame();
}

/* ---------- the hidden jars ---------- */
function drawJar(x,y,k,col){ // x,y = its middle, k = how big (1 = 20 wide)
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 rr(ctx,-10,-9,20,22,5);inked('#e8fbff',2);rr(ctx,-7.5,-3,15,13.5,3);ctx.fillStyle=col;ctx.fill();
 circle(-3,3,2.1,'rgba(255,255,255,.65)');circle(3.5,6.5,1.5,'rgba(255,255,255,.65)');circle(2,0,1.2,'rgba(255,255,255,.65)');
 rr(ctx,-8.5,-14,17,6,2);inked('#c9862f',2);ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(-7,-6,2.4,15);ctx.restore();
}
for(const j of JARS.list){
 const there=()=>!gotJar(j);
 live({x:j.x,y:j.y,w:50,h:60,sortY:j.y+8,draw(){if(!there())return;oval(j.x,j.y+8,11,3.6,'rgba(10,0,25,.3)');drawJar(j.x,j.y-3,.8,j.col);if(Math.sin(T*2.2+j.x)>.86)star(j.x-7,j.y-13,5,'#fff',T);}});
 thing({x:j.x,y:j.y+6,r:50,up:34,verb:'Take',when:there,act(){
  SAVE.flags['jar '+j.id]=1;if(P.ranged!=='none')P.ammo=maxAmmo();poof(j.x,j.y-8,j.col,14);saveGame();
  const k=P.ranged==='none'?'blaster':P.ranged;
  tadaSoon({kind:'juice',col:j.col,top:'More ammo!',name:j.name,text:j.line+(hasGun()?' Your '+RANGED[k].name+' holds '+gunHolds(k)+' now.':' It will fit on a gun, once you find one.'),item:()=>drawJar(0,-1,1.7,j.col)});}});
}

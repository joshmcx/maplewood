/* ================================================================
   INPUT: keyboard, touch joystick and the three buttons
   ================================================================ */
const K={},act={},hold={};
const keymap={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
const actmap={KeyJ:'swing',KeyK:'shoot',KeyL:'shoot',Space:'roll',ShiftLeft:'roll',ShiftRight:'roll',KeyE:'rest',KeyQ:'juice',KeyH:'juice'};
addEventListener('keydown',e=>{
 if(phase==='pause'&&mapOpen()){if(['Escape','KeyM','KeyP'].includes(e.code)&&!e.repeat)closeBigMap();return;}
 if((keymap[e.code]||actmap[e.code])&&isTouch&&!coarse)useKeys();
 if(keymap[e.code]){K[keymap[e.code]]=true;e.preventDefault();}
 if(actmap[e.code]){if(!e.repeat)act[actmap[e.code]]=true;hold[actmap[e.code]]=true;e.preventDefault();}
 if(e.code==='Escape'&&phase==='build'){closeBox();return;}
 if(e.code==='Escape'&&phase==='rest'){$('leave').click();return;}
 if(e.code==='Escape'||e.code==='KeyP'||e.code==='KeyM')pause(phase==='play');
});
addEventListener('keyup',e=>{if(keymap[e.code])K[keymap[e.code]]=false;if(actmap[e.code])hold[actmap[e.code]]=false;});
addEventListener('blur',()=>{for(const k in K)K[k]=false;for(const k in hold)hold[k]=false;joy=null;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});
let joy=null,isTouch=false;const JR=58,JDEAD=14,coarse=matchMedia('(pointer:coarse)').matches;   // JDEAD: this close to the middle of the stick, Eli stands still. coarse: a phone or tablet
function useTouch(){if(isTouch)return;isTouch=true;$('touch').classList.add('on');if(W){resize();showControls();}}
// a laptop with a touchscreen: back to the control keys when a key is pressed
function useKeys(){isTouch=false;$('touch').classList.remove('on');resize();showControls();}
if(coarse)useTouch();
cv.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse')return;useTouch();
 const p=at(e);if((phase==='play'||phase==='crawl')&&p.x<W*.5){   // a new thumb always takes over the stick
  // r: how far to push for full speed. Shorter close to the edge, so he never has to slide off the glass to run
  joy={id:e.pointerId,ox:p.x,oy:p.y,x:p.x,y:p.y,r:clamp(Math.min(p.x,H-p.y)-10,30,JR),at:performance.now()};try{cv.setPointerCapture(e.pointerId)}catch(_){}}
});
// the middle of the stick stays where the thumb first touched. When it followed the thumb, going back to that spot pulled Eli the other way
cv.addEventListener('pointermove',e=>{if(joy&&e.pointerId===joy.id){const p=at(e);joy.x=p.x;joy.y=p.y;joy.at=performance.now();}});
// a phone doesn't always say when a thumb slides off the edge. A real thumb is never perfectly still, so at the edge, silence means it's gone
const slidOff=()=>Math.min(joy.x,joy.y,W-joy.x,H-joy.y)<10&&performance.now()-joy.at>250;
cv.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();},{passive:false});   // keeps Safari's swipe-to-go-back out of the game
// no fingers left on the glass: let go of the stick, even if the browser forgot to say so
for(const t of['touchend','touchcancel'])addEventListener(t,e=>{if(!e.touches.length)joy=null;},{passive:true});
const endJoy=e=>{if(joy&&e.pointerId===joy.id)joy=null;};
cv.addEventListener('pointerup',endJoy);cv.addEventListener('pointercancel',endJoy);cv.addEventListener('lostpointercapture',endJoy);
document.querySelectorAll('.tb').forEach(b=>{
 const a=b.dataset.a;
 b.addEventListener('pointerdown',e=>{e.preventDefault();useTouch();try{b.setPointerCapture(e.pointerId)}catch(_){}act[a]=true;hold[a]=true;b.classList.add('down');});
 const up=()=>{hold[a]=false;b.classList.remove('down');};
 for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,up);
});
// clicking the health bar, or the H key on the screen, works too
for(const id of['juice','juiceRow','kJuice'])$(id).addEventListener('pointerdown',e=>{e.preventDefault();if(phase==='play')act.juice=true;});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());

/* ================================================================
   SCREENS
   ================================================================ */
const OVS=['ovMap','ovNews','ovHome','ovTitle','ovRest','ovDead','ovWin','ovPause'];
function show(id){document.activeElement?.blur?.();document.body.classList.toggle('playing',!id&&phase==='play');OVS.forEach(o=>$(o).classList.toggle('on',o===id));}
function pause(on){
 if(on&&phase==='play'){phase='pause';joy=null;for(const k in hold)hold[k]=false;askRestart(false);drawMap();renderQuests();show('ovPause');}
 else if(!on&&phase==='pause'){phase='play';show(null);}
}
const HOWTO=`<em style="--c:#b6ff3b"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="#fff"/></svg></em><span>Drag on the left side to move (or W A S D)</span>
<em style="--c:#ffcf3b"><svg viewBox="0 0 24 24"><path d="M5 19l11-11"/><path d="M14 4l6 6-3 2-5-5z" fill="#fff"/></svg></em><span><b>Swing</b> (J): tap to hit. Hold, then let go, for a heavy hit. Every swing uses stamina.</span>
<em style="--c:#7fd8ff"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M17 2v4h-4"/></svg></em><span><b>Roll</b> (Space): dodge through attacks. Uses stamina too.</span>
<em style="--c:#4fc1ff"><svg viewBox="0 0 24 24"><path d="M3 9h14l3 2v2h-6l-1 5H9l1-5H3z"/></svg></em><span><b>Shoot</b> (K): once you find a gun. Hold it to keep shooting. Ammo comes back slowly, and faster when you hit monsters up close.</span>
<em style="--c:#ff6b8b"><svg viewBox="0 0 24 24"><path d="M7 4h10v16H7z"/></svg></em><span><b>Heal</b> (H): drink a juice box. Eli stands still while he drinks. Campfires fill them up again.</span>`;
const HOWKEYS=[['#b6ff3b','W A S D','<b>Move</b>. The arrow keys work too.'],['#ffcf3b','J','<b>Swing</b>: tap to hit. Hold, then let go, for a heavy hit. Every swing uses stamina.'],['#7fd8ff','Space','<b>Roll</b>: dodge through attacks. Uses stamina too.'],['#4fc1ff','K','<b>Shoot</b>: once you find a gun. Hold it to keep shooting. Ammo comes back slowly, and faster when you hit monsters up close.'],['#ff6b8b','H','<b>Heal</b>: drink a juice box. Eli stands still while he drinks. Campfires fill them up again. Q works too.'],['#fff','E','<b>Use things</b>: rest at campfires, open, read, pet.'],['#c9b6ef','M','<b>Map</b> and pause.']].map(([c,k,t])=>`<kbd style="--c:${c}">${k}</kbd><span>${t}</span>`).join('');
// touch devices get touch buttons, computers get the control keys
function showControls(){$('keys').classList.toggle('on',!isTouch);for(const id of['howTo','howTo2']){$(id).innerHTML=isTouch?HOWTO:HOWKEYS;$(id).classList.toggle('keys',!isTouch);}}
showControls();
$('pauseBtn').addEventListener('click',()=>pause(true));
$('resume').addEventListener('click',()=>pause(false));
// Restart asks first, because it erases the saved game
function askRestart(on){$('sure').style.display=on?'':'none';$('resume').style.display=$('restart').style.display=on?'none':'';if(on)$('sure').scrollIntoView({block:'nearest'});}
$('restart').addEventListener('click',()=>askRestart(true));
$('sureNo').addEventListener('click',()=>askRestart(false));
$('sureYes').addEventListener('click',()=>{wipeGame();location.reload();});
// the Screen option, on the title and pause screens
function showScreenMode(){
 document.querySelectorAll('[data-scr]').forEach(b=>{const on=b.dataset.scr===screenMode;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);});
 const upright=innerHeight>innerWidth,t=VIEW.rot?'Now turn your screen so this reads the right way up.':screenMode==='land'?(upright?'The game stays wide, even in a tall window.':'Stays wide, however you hold it.'):upright&&isTouch?'Best held sideways. If it won\'t turn, tap Landscape.':'Auto fits whichever way you hold it.';
 document.querySelectorAll('.scrTip').forEach(e=>e.textContent=t);
}
document.querySelectorAll('[data-scr]').forEach(b=>b.addEventListener('click',()=>{screenMode=b.dataset.scr;try{localStorage.setItem(SCREENKEY,screenMode);}catch(e){}joy=null;resize();}));
// When the stage is turned, the browser can't tell which way a finger scrolls a menu, so this does it
let drag=null;
document.querySelectorAll('.ov').forEach(o=>{
 o.addEventListener('pointerdown',e=>{if(VIEW.rot&&!(drag&&drag.down))drag={o,id:e.pointerId,y0:at(e).y,y:at(e).y,v:0,moved:false,down:true};});
 o.addEventListener('click',e=>{if(drag&&drag.moved&&e.detail){e.stopPropagation();e.preventDefault();}},true);
});
addEventListener('pointermove',e=>{if(!drag||!drag.down||e.pointerId!==drag.id)return;const y=at(e).y;if(Math.abs(y-drag.y0)>10)drag.moved=true;
 if(drag.moved){drag.v=drag.y-y;drag.o.scrollTop+=drag.v;}drag.y=y;});
const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;d.down=false;
 const glide=()=>{if(drag!==d||Math.abs(d.v)<.5)return;d.o.scrollTop+=d.v;d.v*=.94;requestAnimationFrame(glide);};if(d.moved)glide();};
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
const UPS=Object.entries(STATS).map(([k,s])=>[k,s.name]);
// 'Health 140 → 180': what he has now, and what one more level makes it
const upText=k=>Object.keys(STATS[k].gives).map(g=>{const n=statStep(k,g),[name,at]=GIVES[g],now=statSum(g);return `<nobr>${name} ${at(now)}${atTop(k)?'':` → <b>${at(now+n)}</b>`}</nobr>`;}).join('<br>');
function renderRest(){
 $('sleep').style.display=SAVE.clock>.6&&SAVE.clock<.98?'':'none';   // only once the sun is going down
 $('restName').textContent=CAMPS[P.camp].name;$('gooNow').textContent=P.goo;
 $('ups').innerHTML=UPS.map(([k,n])=>{const l=P.lvl[k],c=atTop(k)?undefined:upgradeCost();
  return `<div class="up"><div><nobr><b>${n}</b> level ${l}</nobr><small>${upText(k)}</small></div>${c===undefined?'<b class="goo">MAX</b>':`<button data-up="${k}" ${P.goo<c?'disabled':''}>Upgrade: <nobr>${c} goo</nobr></button>`}</div>`;}).join('');
 renderWeaponUps();renderGun();
 renderSlots();
 $('badges').innerHTML=Object.entries(BADGES).map(([k,b])=>{const have=P.badges.own.includes(k);
  return `<button data-badge="${k}" aria-pressed="${wears(k)}" class="${wears(k)?'sel':''}" ${have?'':'disabled'}><canvas width="64" height="64"></canvas>${have?`${b.name}<small>${b.good}.</small>`:'???<small>Not found yet</small>'}</button>`;}).join('');
 document.querySelectorAll('#badges button').forEach(q=>drawBadge(q.firstChild.getContext('2d'),q.dataset.badge,32,32,27));
 const lo=(tab,kind,cur)=>'<div class="lo">'+Object.entries(tab).filter(([k])=>k!=='none').map(([k,w])=>{const have=P.owned[kind].includes(k);
  return `<button data-lo="${kind}" data-k="${k}" class="${k===cur?'sel':''}" ${have?'':'disabled'}>${have?weaponName(k):'???'}<small>${have?w.job:'Not found yet'}</small></button>`;}).join('')+'</div>';
 $('loadout').innerHTML=lo(MELEE,'melee',P.melee)+lo(RANGED,'ranged',P.ranged);
 renderHats();renderJumps();
 const lit=CAMPS.map((c,i)=>[c,i]).filter(([c,i])=>SAVE.camps[i]&&i!==P.camp);
 $('travelH').style.display=lit.length?'':'none';
 $('travel').innerHTML=lit.map(([c,i])=>`<button data-tr="${i}">${c.name}<small>${aboutCamp(c)}</small></button>`).join('');
}
$('ups').addEventListener('click',e=>{const k=e.target.closest('[data-up]')?.dataset.up;if(!k)return;const c=upgradeCost();if(atTop(k)||P.goo<c)return;P.goo-=c;P.lvl[k]++;SAVE.flags.falls=0;refill();renderRest();saveGame();upPop(k);upTold=true;});
$('loadout').addEventListener('click',e=>{const b=e.target.closest('[data-lo]');if(!b||b.disabled)return;if(b.dataset.lo==='melee')P.melee=b.dataset.k;else{P.ranged=b.dataset.k;P.ammo=maxAmmo();}renderRest();});
$('badges').addEventListener('click',e=>{const b=e.target.closest('[data-badge]');if(!b||b.disabled)return;wearBadge(b.dataset.badge);renderRest();saveGame();});
$('travel').addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(!b)return;P.camp=+b.dataset.tr;const c=CAMPS[P.camp];P.x=c.x;P.y=c.y+(c.tree?70:50);camReady=false;renderRest();});
$('start').addEventListener('click',()=>{phase='play';show(null);gunNews();if(hasSave){camReady=false;say(AREAS[areaAt(P.x,P.y)].name,'Welcome back');return;}hintI=0;hintT=6;say('Maple Street','It is very quiet out here. Too quiet.');});
$('wipe').addEventListener('click',()=>{const b=$('wipe');if(b.dataset.sure){wipeGame();location.reload();}else{b.dataset.sure=1;b.textContent='Tap again to erase everything';}});
$('leave').addEventListener('click',()=>{phase='play';show(null);radioSoon();crowSoon();});
// sleeping skips the rest of the night. .985 is right after sunrise
$('sleep').addEventListener('click',()=>{SAVE.clock=.985;wasNight=wasSunset=false;phase='play';show(null);say('Good morning!','The monsters calm down');saveGame();$('stage').animate([{opacity:0},{opacity:1}],1200);});
$('keepOn').addEventListener('click',()=>{phase='play';show(null);saveGame();});
$('again').addEventListener('click',()=>{wipeGame();location.reload();});

// buttons: labels, the ammo badge, dimming when you can't use them
const ui={};
function setUI(id,prop,val){const k=id+prop;if(ui[k]===val)return;ui[k]=val;const el=$(id);if(!el)return;
 if(prop==='text')el.textContent=val;else if(prop==='cd')el.style.setProperty('--cd',val);else if(prop==='hide')el.style.display=val?'none':'';else if(prop==='box')Object.assign(el.style,val);else el.classList.toggle('off',val);}
const KEYCAPS=document.querySelectorAll('#keys [data-k]');
function updButtons(){
 drawQuestSign();
 setUI('nAmmo','text',String(P.ammo));setUI('chg','cd',Math.min(1,P.charge/TUNE.chargeTime).toFixed(2));
 const sw=$('bSwing').querySelector('span'),sh=$('bShoot').querySelector('span');
 const mw=homeIn?homeVerb()||'Pick up':weaponName(P.melee,1),rw=weaponName(P.ranged,1);if(sw.textContent!==mw)sw.textContent=mw;
 if(sh.textContent!==rw)sh.textContent=rw;
 setUI('bShoot','hide',P.ranged==='none'||homeIn);setUI('bHeal','hide',homeIn);setUI('bShoot','off',P.ammo<shotCost());
 setUI('bSwing','off',homeIn?!homeVerb():P.st<=0);setUI('bRoll','off',P.st<=0);
 setUI('nJuice','text',String(P.juice));const low=P.juice>0&&P.healT<=0&&P.hp<P.maxHp*TUNE.healLow;for(const id of['bHeal','kJuice']){setUI(id,'off',P.juice<=0);$(id).classList.toggle('low',low);}
 const ci=nearCamp(),camp=ci>=0;setUI('bRest','hide',!(phase==='play'&&(camp||nearThing)&&!B.active));
 const rs=$('bRest').querySelector('span'),rt=atLadder()?'Climb up':camp?(SAVE.camps[ci]?'Rest here':'Light fire'):nearThing?.verb||'';if(rs.textContent!==rt)rs.textContent=rt;setUI('bRestFire','hide',!camp||atLadder());
 if(!isTouch){
  for(const k of KEYCAPS)k.classList.toggle('down',!!(K[k.dataset.k]||hold[k.dataset.k]));
  setUI('kSwing','off',homeIn?!homeVerb():P.st<=0);setUI('kJuice','hide',homeIn);setUI('kRoll','off',P.st<=0);setUI('kShoot','hide',P.ranged==='none'||homeIn);setUI('kShoot','off',P.ammo<shotCost());
  setUI('kRest','hide',!((camp||nearThing)&&!B.active));
  for(const[id,t]of[['kSwing',mw],['kShoot',rw+' ('+P.ammo+')'],['kJuice','Heal '+P.juice],['kRest',camp&&SAVE.camps[ci]&&!atLadder()?'Rest':rt]]){const s=$(id).firstElementChild;if(s.textContent!==t)s.textContent=t;}
 }
 for(const[id,r]of[['juice',hudBox],['juiceRow',juiceBox]])setUI(id,'box',{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
}

/* ================================================================
   DRAWING
   ================================================================ */
function draw(){
 if(homeIn){drawHome();return;}   // up in the treehouse: home.js
 const zoom0=zoomIn(),foe=windingUp()?P.swing.foe:null;   // crit.js
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#120b1f';ctx.fillRect(0,0,W,H);
 const vw=W/zoom,vh=H/zoom,tx=phase==='title'?TREEHOUSE.x+220:foe?(P.x+foe.x)/2:P.x+P.face.x*40,ty=phase==='title'?TREEHOUSE.y:foe?(P.y+foe.y)/2:P.y+P.face.y*30;
 const land=landOf(phase==='title'?TREEHOUSE:P),gx=clamp(tx-vw/2,land.x,land.x+land.w-vw),gy=clamp(ty-vh/2,land.y,land.y+land.h-vh);
 if(!camReady){camX=gx;camY=gy;}else{const k=Math.min(1,.016*7);camX+=(gx-camX)*k;camY+=(gy-camY)*k;}
 const sx=(Math.random()-.5)*shake+A.kickX,sy=(Math.random()-.5)*shake+A.kickY;
 const world=()=>ctx.setTransform(DPR*zoom,0,0,DPR*zoom,(-camX*zoom+sx)*DPR,(-camY*zoom+sy)*DPR);
 world();
 drawGround();camReady=true;
 const L=camX-80,Rr=camX+vw+80,U=camY-120,D=camY+vh+120,on=(x,y)=>x>L&&x<Rr&&y>U&&y<D;
 drawKit('under',L,Rr,U,D);drawGates();drawSplats();drawTraps(on);
 for(const c of CAMPS)if(!c.tree&&on(c.x,c.y))drawCampSpot(c,CAMPS.indexOf(c));
 for(const ch of CHESTS)if(on(ch.x,ch.y)&&!ch.inside)drawChest(ch,SAVE.chests[ch.id]);
 if(on(GYM.x,GYM.y)||on(GYM.x+GYM.w,GYM.y+GYM.h))drawGymLive();
 drawPile();
 for(const l of lobs)drawLob(l);
 drawBigUnder();
 // characters, sorted so the ones lower on screen stand in front
 for(const e of enemies)if(!e.dead&&Math.abs(e.x-P.x)<SIGHT.coneFrom)drawCone(e);
 for(const e of enemies)if(!e.dead&&on(e.x,e.y)){drawSweepFloor(e);drawRareFloor(e);}
 const list=[];for(const e of enemies)if(!e.dead&&on(e.x,e.y))list.push([e.y,()=>{drawMoving(e);drawCold(e);}]);for(const f of falls)if(on(f.e.x,f.e.y))list.push([f.e.y+4,()=>drawFall(f)]);
 if(!B.dead&&on(B.x,B.y))list.push([B.y+B.r*.5,()=>{drawGlord(B);drawCold(B);}]);
 if(phase!=='title')list.push([P.y,()=>{drawEli();}]);
 for(const t of trees)if(on(t.x,t.y))list.push([t.y+t.r*.4,()=>drawTree(t)]);
 sortKit(list,L,Rr,U,D,on);sortTraps(list,on);
 list.sort((a,b)=>a[0]-b[0]);for(const a of list)a[1]();
 drawTrapStars(on);drawBullets();drawParts();drawBigOver();
 // Eli gets drawn in front of the treehouse, so he can't vanish behind it
 if(on(TREEHOUSE.x,TREEHOUSE.y)){drawTreehouseTop();if(phase!=='title'&&Math.hypot(P.x-TREEHOUSE.x,P.y-TREEHOUSE.y+25)<(builtRooms().length>1?190:100))drawEli();}
 drawKit('over',L,Rr,U,D);drawGloomWall(L,Rr,U,D);
 drawBeam();
 ctx.setTransform(DPR,0,0,DPR,0,0);drawNight();drawRareGlow();
 world();
 drawKit('glow',L,Rr,U,D);drawLights(on);if(phase!=='title'){drawSparkles(L,Rr,U,D);drawSmoke(L,Rr,U,D);}
 if(!isTouch&&phase==='play'&&nearCamp()>=0&&!B.active){const c=CAMPS[nearCamp()];label(atLadder()?'Press E to climb up':SAVE.camps[nearCamp()]?'Press E to rest':'Press E to light the fire',c.x,c.y+(c.tree?108:70),GOLD,14);}
 drawThingMark();drawFireWay();
 drawTexts();
 ctx.setTransform(DPR,0,0,DPR,0,0);
 const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);
 vg.addColorStop(0,'rgba(20,5,40,0)');vg.addColorStop(1,`rgba(20,5,40,${.25+gloomAt(camX+vw/2,camY+vh/2)*.25})`);ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 if(P.hurtF>0){const hg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);hg.addColorStop(0,'rgba(255,0,40,0)');hg.addColorStop(1,`rgba(255,0,40,${P.hurtF})`);ctx.fillStyle=hg;ctx.fillRect(0,0,W,H);}
 drawLowHealth();drawCrawlEdge();
 drawBigFlash();zoom=zoom0;
 if(phase!=='title')drawHUD();
 if(slow>0){ctx.fillStyle=`rgba(127,216,255,${slow*.15})`;ctx.fillRect(0,0,W,H);}
}
// nearly out of health: the edges of the screen glow red, slowly, like a heartbeat. The middle stays clear so fights are easy to read
let lowGlow=0;
function drawLowHealth(){
 const share=P.hp/P.maxHp,L=TUNE.lowGlow,want=phase==='play'&&share<L.under?.6+.4*(1-share/L.under):0;
 lowGlow+=clamp(want-lowGlow,-.03,.03);if(lowGlow<=0)return;
 const a=lowGlow*(L.dim+(L.bright-L.dim)*(.5-.5*Math.cos(T*6.283/L.beat)));
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(W/2,H/2);   // stretched to the screen's shape, so every edge gets some
 const g=ctx.createRadialGradient(0,0,.72,0,0,1.42);g.addColorStop(0,'rgba(255,20,50,0)');g.addColorStop(1,`rgba(255,20,50,${a})`);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
// a monster's level, colored by how hard it is for Eli right now: green easy, yellow medium, red hard.
// Way above him it's just a skull. Buying an upgrade changes the colors right away. The limits are in TUNE
function levelTag(level,x,y,size){
 const more=level-eliLevel();
 if(more>=TUNE.levelSkull){drawSkull(x,y-size*.65,size*.75);return;}
 label('Lv '+level,x,y,more>=TUNE.levelHard?'#ff5252':more>=TUNE.levelMedium?'#ffd84a':'#7dff8a',size);
}
function drawSkull(x,y,r){
 const shape=()=>{ctx.beginPath();ctx.arc(x,y-r*.15,r*.95,2.5,6.924);ctx.lineTo(x+r*.52,y+r*.95);ctx.lineTo(x-r*.52,y+r*.95);ctx.closePath();};
 ctx.lineJoin='round';shape();ctx.lineWidth=5;ctx.strokeStyle='rgba(15,5,30,.9)';ctx.stroke();ctx.fillStyle='#fff';ctx.fill();
 for(const o of[-1,1])oval(x+o*r*.4,y-r*.05,r*.27,r*.31,'#1a0d2b');                        // eyes
 ctx.fillStyle='#1a0d2b';ctx.beginPath();ctx.moveTo(x,y+r*.22);ctx.lineTo(x+r*.13,y+r*.45);ctx.lineTo(x-r*.13,y+r*.45);ctx.fill();   // nose
 ctx.strokeStyle='#1a0d2b';ctx.lineWidth=Math.max(1,r*.11);for(const o of[-.2,.2]){ctx.beginPath();ctx.moveTo(x+o*r,y+r*.65);ctx.lineTo(x+o*r,y+r*.95);ctx.stroke();}   // teeth
}
function drawEnemy(e){
 const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,look=lookVec(e),lx=look?look.x:dx/d,ly=look?look.y:dy/d,fl=e.flash>0,C=c=>fl?'#fff':c;   // it looks at Eli, or wherever it's looking
 if(!e.gone&&!e.inAir&&!e.hidden){ctx.fillStyle='rgba(10,0,25,.32)';ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.82,e.r*1.05,e.r*.4,0,0,6.283);ctx.fill();}
 const lid=e.type==='armor'&&e.armor>0&&!e.gone;if(lid&&ly<-.45)drawLid(e,C,lx,ly);
 if(e.brain&&e.brain.draw)e.brain.draw(e,C,lx,ly);
 else if(e.type==='sham'||e.type==='armor')drawShambler(e,C,lx,ly);
 else if(e.type==='crit')drawCritter(e,C,lx,ly);
 else if(e.type==='spit')drawSpitter(e,C,lx,ly);
 else if(e.type==='mow')drawMow(e,C,lx,ly);
 else if(e.type==='jelly'||e.type==='mini')drawJelly(e,C,lx,ly);
 else if(e.type==='horn')drawHorn(e,C,lx,ly);
 else if(CITYART[e.type])CITYART[e.type](e,C,lx,ly);   // citymonsters.js
 else if(e.type==='bones'){drawBones(e,C,lx,ly);if(inBones(e))return;}   // no bars or level over a pile
 else if(e.type==='mail'){const was=playsMailbox(e);drawMail(e,C,lx,ly);if(was&&!e.gone)return;}   // nothing to see here, just a mailbox
 else if(e.type==='boo')drawBoo(e,C,lx,ly);
 else if(e.type==='fizz')drawFizz(e,C,lx,ly);
 if(e.type==='armor'&&e.armor>0)drawHelmet(e,C);
 if(lid&&ly>=-.45)drawLid(e,C,lx,ly);
 if(fl&&!e.gone){const k=e.flash/.12;ctx.globalAlpha=Math.min(1,k);star(e.x-lx*e.r*.6,e.y-ly*e.r*.6-4,(1.6-k)*e.r*.9+6,'#fff',e.wob);ctx.globalAlpha=1;}
 const top=e.type==='crit'?18:e.type==='spit'?20:e.type==='mini'?14:e.type==='mow'?28:e.type==='bones'?26:e.type==='mail'?44:e.type==='boo'?28:24;
 if(e.hype>0&&!e.gone)drawHype(e,top);
 if(e.stun>0)dizzyStars(e.x,e.y-e.r-top+6,e.r*.8+4);
 if(e.hp<e.maxHp&&!e.champ)hpPip(e.x,e.y-e.r-top,Math.max(0,e.hp/e.maxHp));
 if(!e.champ&&!e.gone)stanceBar(e.x,e.y-e.r-top+5,33,e);
 if(kneeling(e)&&!e.brain&&!e.gone)dizzyStars(e.x,e.y-e.r-6,e.r*.9+4,3);
 if(e.maxArmor&&e.armor>0&&e.armor<e.maxArmor){rr(ctx,e.x-18,e.y-e.r-top-9,36,5,2.5);ctx.fillStyle='rgba(15,5,30,.8)';ctx.fill();rr(ctx,e.x-17,e.y-e.r-top-8,34*e.armor/e.maxArmor,3,1.5);ctx.fillStyle='#c9cdd6';ctx.fill();}
 drawHuh(e,e.y-e.r-top-22);
 // its level, once it's awake
 if(!e.brain&&!e.baby&&(e.state!=='idle'||e.rare&&d<430)&&e.state!=='wind'&&e.state!=='sweep'&&!e.gone)levelTag(e.level,e.x,e.y-e.r-top-7-(e.maxArmor&&e.armor>0?5:0),13);
 if(night()&&e.state!=='idle'&&!e.rare){ctx.globalAlpha=.8;for(const o of[-1,1])circle(e.x+o*4+lx*4,e.y-e.r*.6,1.6,'#ff4d6d');ctx.globalAlpha=1;}
}
// a helmet shambler wears a trash can lid. It only comes off when the armor cracks.
function drawHelmet(e,C){
 const bob=-Math.abs(Math.sin(e.wk||0))*3*(e.mv||0)-(e.up||0)*3+((e.atkT||0)>0?5:e.state==='rec'?2:0);ctx.save();ctx.translate(e.x+Math.sin(e.sway||0)*25,e.y-26+bob);ctx.rotate((e.sway||0)*1.2);
 ctx.beginPath();ctx.ellipse(0,0,21,9,0,0,6.283);inked(C('#9aa3b5'),2.4);
 ctx.beginPath();ctx.ellipse(0,-2,15,5,0,Math.PI,0);ctx.fillStyle=C('#c9d1e0');ctx.fill();
 rr(ctx,-6,-8,12,5,2);inked(C('#6f7787'),1.8);
 ctx.strokeStyle='rgba(60,65,80,.6)';ctx.lineWidth=1.2;for(const o of[-12,-4,4,12]){ctx.beginPath();ctx.moveTo(o,-4);ctx.lineTo(o*1.1,5);ctx.stroke();}
 ctx.restore();
}
// a spitter: a fat purple flower pod that lobs goo
function drawSpitter(e,C,lx,ly){
 const wind=e.state==='wind',mv=e.mv||0,wk=(e.wk||0)*1.6,back=(e.atkT||0)/.25,sw=wind?1+Math.sin(T*30)*.03+(.7-Math.max(0,e.t))*.5:1+Math.sin(T*3+e.wob)*.04;
 ctx.save();ctx.translate(e.x-lx*7*back,e.y-ly*5*back-Math.abs(Math.sin(wk))*3*mv);ctx.rotate(Math.sin(wk)*.14*mv);
 for(let i=0;i<5;i++){const a=i/5*6.283+e.wob;ctx.save();ctx.rotate(a);ctx.beginPath();ctx.ellipse(e.r*.9,0,9,5,0,0,6.283);inked(C('#4fbf3a'),1.6);ctx.restore();}
 ctx.scale(sw,sw);
 ctx.beginPath();ctx.arc(0,-4,e.r,0,6.283);inked(C(wind?'#ff7ad9':'#c050c8'),2.4);
 oval(-4,-9,5,3,'rgba(255,255,255,.3)',-.5);
 for(const[sx,sy]of[[-7,2],[6,-12],[8,3]])circle(sx,sy,2,'rgba(80,0,80,.3)');
 const mx=lx*5,my=-3+ly*4;ctx.beginPath();ctx.arc(mx,my,wind?6:4,0,6.283);inked('#3a1430',1.6);
 if(wind)circle(mx,my,3,'#e07ad0');
 for(const o of[-1,1]){circle(mx+o*6-lx*2,my-7,2.6,'#fffbe0');circle(mx+o*6,my-7+ly,1.3,'#111');glowEye(e,mx+o*6-lx*2,my-7,3);}
 ctx.restore();
 if(wind)bang(e.x,e.y-34);
}
function drawLob(l){
 if(l.rock){drawRockLob(l);return;}
 const k=Math.min(1,l.t/l.dur),x=l.x0+(l.x-l.x0)*k,y=l.y0+(l.y-l.y0)*k-Math.sin(k*Math.PI)*90;
 ctx.strokeStyle=`rgba(224,122,208,${.4+k*.5})`;ctx.lineWidth=2.5;ctx.setLineDash([6,6]);ctx.beginPath();ctx.arc(l.x,l.y,36,0,6.283);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle=`rgba(224,122,208,${k*.25})`;ctx.beginPath();ctx.arc(l.x,l.y,36*k,0,6.283);ctx.fill();
 oval(x,l.y0+(l.y-l.y0)*k+4,7,3,'rgba(10,0,25,.3)');ctx.beginPath();ctx.arc(x,y,7,0,6.283);inked('#e07ad0',2);
}
function drawBullets(){
 for(const b of bullets){if(b.slip){drawSlip(b);continue;}if(b.mine){drawShot(b);continue;}const l=Math.hypot(b.vx,b.vy)||1,ux=b.vx/l,uy=b.vy/l;
  ctx.lineCap='round';ctx.strokeStyle=b.col;ctx.globalAlpha=.35;ctx.lineWidth=b.r*1.8;ctx.beginPath();ctx.moveTo(b.x-ux*22,b.y-uy*22);ctx.lineTo(b.x,b.y);ctx.stroke();
  ctx.globalAlpha=1;glowAt(b.x,b.y,b.r*3,b.col,.7,true);circle(b.x,b.y,b.r,b.col);circle(b.x,b.y,b.r*.55,'#fff');}
}
function drawGates(){
 for(const g of GATES){const open=SAVE.gates[g.id];
  if(g.kind==='log'){ // a fallen tree across Elm Bridge; once pushed, it lies along the side
   ctx.save();if(open){ctx.translate(g.x+40,g.y-30);ctx.rotate(Math.PI/2);ctx.translate(-g.x,-g.y);}
   oval(g.x+g.w/2+6,g.y+g.h/2+8,g.w*.7,g.h*.55,'rgba(10,0,25,.3)');
   rr(ctx,g.x+8,g.y,g.w-16,g.h,12);inked('#7a5233',3);ctx.strokeStyle='rgba(40,20,10,.45)';ctx.lineWidth=2;for(let y=g.y+14;y<g.y+g.h;y+=18){ctx.beginPath();ctx.moveTo(g.x+12,y);ctx.lineTo(g.x+g.w-12,y+5);ctx.stroke();}
   ctx.beginPath();ctx.ellipse(g.x+g.w/2,g.y+4,g.w/2-8,8,0,0,6.283);inked('#d9b27a',2);
   for(const[a,b,r]of[[0,g.h+10,26],[-18,g.h-6,18],[18,g.h-4,18]]){ctx.beginPath();ctx.arc(g.x+g.w/2+a,g.y+b,r,0,6.283);inked('#2f6a2c',2.4);}
   ctx.restore();
  }else{ // the school's chain-link gate
   if(open){ctx.save();ctx.translate(g.x,g.y);ctx.rotate(-1.3);rr(ctx,0,0,10,g.h,2);inked('#9aa3b5',2);ctx.restore();continue;}
   ctx.fillStyle='rgba(200,205,215,.45)';ctx.fillRect(g.x,g.y,g.w,g.h);ctx.strokeStyle='#9aa3b5';ctx.lineWidth=1;for(let y=g.y;y<g.y+g.h;y+=8){ctx.beginPath();ctx.moveTo(g.x,y);ctx.lineTo(g.x+g.w,y+8);ctx.stroke();}
   ctx.lineWidth=2.5;ctx.strokeStyle=OUT;ctx.strokeRect(g.x,g.y,g.w,g.h);rr(ctx,g.x-4,g.y+g.h/2-8,g.w+8,16,3);inked('#e84a4a',2);
  }
 }
}
function drawCampSpot(c,i){
 const lit=SAVE.camps[i];
 if(lit)drawCampfire(c.x,c.y);
 else{for(let k=0;k<8;k++){const a=k/8*6.283;ctx.beginPath();ctx.ellipse(c.x+Math.cos(a)*16,c.y+Math.sin(a)*9+3,4.4,3.4,0,0,6.283);inked('#9a94a8',1.8);}
  ctx.lineCap='round';ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(c.x-12,c.y-1);ctx.lineTo(c.x+12,c.y+5);ctx.stroke();ctx.strokeStyle='#5a4030';ctx.lineWidth=4.6;ctx.stroke();
  for(let k=0;k<2;k++){const q=(T*.4+k/2)%1;ctx.globalAlpha=(1-q)*.5;circle(c.x+Math.sin(q*5)*5,c.y-10-q*30,4+q*5,'#bbb');}ctx.globalAlpha=1;}
 label(c.name,c.x,c.y+40,lit?'#fff':'#c9b6ef',13);
}
function drawGymLive(){
 if(doorClosed)magicDoor(DOOR,'#9d4dff','157,77,255');
 const px=ARENA.x+ARENA.w/2;drawPortal(px,ARENA.y-112);   // portal.js
 ctx.font="28px 'Luckiest Guy',Impact,sans-serif";ctx.textAlign='center';ctx.lineWidth=6;ctx.lineJoin='round';ctx.strokeStyle=OUT;ctx.strokeText('SCHOOL GYM',px,ARENA.y-36);ctx.fillStyle=GOLD;ctx.fillText('SCHOOL GYM',px,ARENA.y-36);
}
// Glord's purple beam, rising over the gym
function drawBeam(){
 if(B.dead)return;
 const bx=ARENA.x+ARENA.w/2,by=ARENA.y-112;
 for(let i=0;i<6;i++){const q=(T*.25+i/6)%1;ctx.globalAlpha=(1-q)*.6;circle(bx+Math.sin(i*2.3+T)*40*(1-q),by-q*260,6-q*4,'#d9b3ff');}ctx.globalAlpha=1;
}
// the light around Eli: bright close by, then it fades out
function eliLight(s){
 const r=eliSees()*s,x=(P.x-camX)*s,y=(P.y-camY)*s,g=lctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba(0,0,0,.88)');g.addColorStop(.5,'rgba(0,0,0,.74)');g.addColorStop(.78,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');
 lctx.fillStyle=g;lctx.fillRect(x-r,y-r,r*2,r*2);
}
// night: the screen gets dark, and lights cut glowing holes in it
function drawNight(){
 const sun=sunGlow();
 if(sun>.01){ // low orange sun from the left
  ctx.globalCompositeOperation='multiply';ctx.globalAlpha=sun*.75;ctx.fillStyle='#ffb07c';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';
  const g=ctx.createLinearGradient(0,0,W,H*.4);g.addColorStop(0,'rgba(255,176,64,.34)');g.addColorStop(.55,'rgba(255,110,80,.12)');g.addColorStop(1,'rgba(150,60,150,.2)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
 }
 const d=Math.max(darkness(),gymDark());if(d<.02)return;
 const lw=lightCv.width,lh=lightCv.height,s=zoom/2;
 lctx.globalCompositeOperation='source-over';lctx.clearRect(0,0,lw,lh);lctx.fillStyle=`rgba(12,8,40,${d})`;lctx.fillRect(0,0,lw,lh);
 lctx.globalCompositeOperation='destination-out';
 const hole=(x,y,r,a)=>{const sx=(x-camX)*s,sy=(y-camY)*s,sr=r*s;if(sx<-sr||sy<-sr||sx>lw+sr||sy>lh+sr)return;const g=lctx.createRadialGradient(sx,sy,0,sx,sy,sr);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');lctx.fillStyle=g;lctx.beginPath();lctx.arc(sx,sy,sr,0,6.283);lctx.fill();};
 eliLight(s);
 CAMPS.forEach((c,i)=>{if(SAVE.camps[i])hole(c.x,c.y,c.tree?240:210,.95);});
 for(const h of HOUSES)if(gloomAt(h[0],h[1])<.5)hole(h[0]+h[2]*.35,h[4]?h[1]+h[3]+8:h[1]-8,70,.6);
 for(const ch of CHESTS)if(!SAVE.chests[ch.id])hole(ch.x,ch.y,70,.6);
 for(const l of KIT.lights)hole(l.x,l.y,l.r,l.a);
 for(const b of bullets)hole(b.x,b.y,40,.6);
 if(pile)hole(pile.x,pile.y,80,.7);trapGlow(hole);
 hole(ARENA.x+ARENA.w/2,ARENA.y-112,220,.8);
 for(const e of enemies)if(e.rare&&!e.dead)hole(e.x,e.y-8,125,.6);   // its own light, so Eli can see what it is
 if(B.active){hole(B.x,B.y,140,.5);gymGlow(hole);}
 lctx.globalCompositeOperation='source-over';
 ctx.drawImage(lightCv,0,0,W,H);
}
const bannerY=()=>H>600?Math.max(162,H*.17):H*.28;   // below the health panel
let hudBox={x:0,y:0,w:0,h:0},juiceBox={x:0,y:0,w:0,h:0},barLen={long:0,hp:0,st:0};
// one juice box on the health panel, 12 wide and 20 high. Empty ones are only an outline
function juiceIcon(x,y,full){
 ctx.save();ctx.lineCap='round';ctx.globalAlpha=full?1:.55;ctx.strokeStyle=full?'#fff':'#a58fc4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+7,y+5);ctx.lineTo(x+7.6,y+1);ctx.lineTo(x+10.5,y+1);ctx.stroke();
 rr(ctx,x+1,y+5,10,14,2);
 if(full){ctx.fillStyle='#ff4d78';ctx.fill();ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(x+2.5,y+7,2,10);circle(x+7.5,y+12,2,'#fff');}
 else{ctx.lineWidth=1.6;ctx.stroke();}
 ctx.restore();
}
function drawHUD(){
 drawGooWay();
 const sc=clamp(Math.min(W,H*1.6)/760,.78,1.15);
 ctx.save();ctx.translate(SA.l+10,SA.t+10);ctx.scale(sc,sc);
 // room is how wide the panel may get: it stops before the clock, and before the notes on a phone held sideways
 const room=((H<=500?Math.min(W/2-210,W-172):W-172-SA.r)-SA.l-16)/sc,mj=maxJuice();
 // juice boxes have their own strip outside the panel: right of the health bar, or under the panel on a phone. JS = how big they are
 const JS=1.25,JW=15*JS,all=TUNE.juiceBoxes+FLAVORS.length,stripW=n=>n*JW+13,small=room<48+340+8+stripW(all);
 // every Health or Stamina upgrade makes that bar longer. long = the bar with all upgrades
 const long=clamp(room-48,120,340),base=small?.62:.5,len=l=>long*(base+(1-base)*l/TUNE.maxUpgrade);
 if(barLen.long!==long)Object.assign(barLen,{long,hp:len(P.lvl.hp),st:len(P.lvl.st)});
 if(phase==='play')for(const k of['hp','st'])barLen[k]+=clamp(len(P.lvl[k])-barLen[k],-2,.6);   // back from the campfire, he sees it grow
 const bw=barLen.hp,sw=barLen.st;ctx.font='800 15px Nunito,sans-serif';const under=(P.ranged==='none'?36:88)+ctx.measureText(P.goo+(P.ranged==='none'?' goo':'')).width+16+ctx.measureText('Lv '+eliLevel()).width+10+(streakText()?ctx.measureText(streakText()).width+7:0);   // under = the row with goo and level
 const pw=Math.max(bw+48,sw+48,under),jx=small?0:pw+8,jy=small?98:3;
 hudBox={x:SA.l+10,y:SA.t+10,w:pw*sc,h:92*sc};juiceBox={x:SA.l+10+jx*sc,y:SA.t+10+jy*sc,w:stripW(mj)*sc,h:32*sc};
 rr(ctx,0,0,pw,92,16);ctx.fillStyle='rgba(18,8,32,.78)';ctx.fill();
 const bar=(y,val,max,w,c1,c2,txt)=>{rr(ctx,36,y,w,18,9);ctx.fillStyle='#2a1640';ctx.fill();const fw=Math.max(0,w*val/max);const gh=val===P.st?w*clamp(A.stGhost/max,0,1):0;if(gh>fw+2){rr(ctx,36,y,gh,18,9);ctx.fillStyle='#fff3c4';ctx.fill();}
  if(fw>2){rr(ctx,36,y,fw,18,9);const g=ctx.createLinearGradient(0,y,0,y+18);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fill();}
  if(txt){ctx.font='800 12px Nunito,sans-serif';ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText(txt,36+w-8,y+13.5);}};
 heart(20,10,20,'#ff4d6d');if(crawl){const[hp,c1,c2,txt]=crawlBar(bw);bar(10,hp,P.maxHp,bw,c1,c2,txt);}   // knocked down: the bar counts down his time (crawl.js)
 else bar(10,P.hp,P.maxHp,bw,'#ff8a9e','#e8304f',Math.ceil(P.hp)+' / '+P.maxHp);
 ctx.save();if(A.noSt>0)ctx.translate(Math.sin(A.noSt*60)*4,0);bolt(20,37,18,A.noSt>0?'#ff6b3d':'#3ddc84');bar(38,P.st,P.maxSt,sw,P.st<=0?'#ff9e6b':'#8af0b4',P.st<=0?'#d9541f':'#22b86a','');ctx.restore();
 rr(ctx,jx,jy,stripW(mj),32,14);ctx.fillStyle='rgba(18,8,32,.78)';ctx.fill();
 for(let i=0;i<mj;i++){ctx.save();ctx.translate(jx+7+i*JW,jy+3);ctx.scale(JS,JS);juiceIcon(0,0,i<P.juice);ctx.restore();}
 ctx.font='800 15px Nunito,sans-serif';ctx.textAlign='left';let x=14;
 if(P.ranged!=='none'){ctx.fillStyle='#7fd8ff';ctx.fillRect(x,70,5,12);ctx.fillRect(x+7,70,5,12);ctx.fillText(P.ammo,x+18,81);x+=52;}
 circle(x+8,76,8,LIME);circle(x+5,73,2.5,'#eaffc4');ctx.fillStyle=LIME;{const g=P.goo+(P.ranged==='none'?' goo':''),gw=ctx.measureText(g).width;ctx.fillText(g,x+22,81);drawStreak(x+22+gw,81,gw);}
 ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText('Lv '+eliLevel(),pw-10,81);
 const bx=small?stripW(mj)+8:0;P.badges.on.forEach((k,i)=>drawBadge(ctx,k,bx+(small?13:20)+i*32,small?114:112,13));   // on a phone they come after the juice boxes
 drawUpgradeSign(bx+(small?0:6)+P.badges.on.length*32,small?114:112);
 ctx.restore();
 drawWhistle();
 // the clock, next to the pause button
 {const nt=night(),t=SAVE.clock,txt=nt?'Night':t>.6&&t<.8?'Sunset':t>.92?'Sunrise':'Day';ctx.font='800 13px Nunito,sans-serif';const tw=ctx.measureText(txt).width+40,x2=W-SA.r-70-tw,y=SA.t+16;
  rr(ctx,x2,y,tw,30,15);ctx.fillStyle='rgba(18,8,32,.7)';ctx.fill();if(nt){circle(x2+16,y+15,7,'#ffe7a0');circle(x2+19,y+12,6,'rgba(18,8,32,1)');}else circle(x2+16,y+15,7,sunGlow()>.2?'#ff8a3d':GOLD);
  ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText(txt,x2+30,y+20);}
 if(B.active&&!B.dead){const{w,x:x2,y}=glordBar();
  rr(ctx,x2-8,y-24,w+16,44,12);ctx.fillStyle='rgba(18,8,32,.82)';ctx.fill();ctx.fillStyle='#fff';ctx.font="18px 'Luckiest Guy',Impact,sans-serif";ctx.textAlign='center';ctx.fillText(w<300?'GLORD':'GLORD, King of the Gloom',x2+w/2,y-5);levelTag(dangerAt(B.x,B.y),x2+w-20,y-6,14);
  rr(ctx,x2,y+2,w,10,5);ctx.fillStyle='#3a1050';ctx.fill();rr(ctx,x2,y+2,Math.max(0,w*B.hp/B.maxHp),10,5);ctx.fillStyle=B.phase2?'#ff3b6b':LIME;ctx.fill();stanceBar(x2+w/2,y+14,w,B);}
 drawFelled();
 if(banner.t>0&&!fellNow()){ctx.globalAlpha=Math.min(1,banner.t);ctx.textAlign='center';ctx.font=`${Math.min(38,W/16)}px 'Luckiest Guy',Impact,sans-serif`;ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle=OUT;ctx.strokeText(banner.txt,W/2,bannerY(),W-30);ctx.fillStyle=GOLD;ctx.fillText(banner.txt,W/2,bannerY(),W-30);
  if(banner.sub){ctx.font='800 16px Nunito,sans-serif';ctx.lineWidth=5;ctx.strokeText(banner.sub,W/2,bannerY()+28,W-30);ctx.fillStyle='#fff';ctx.fillText(banner.sub,W/2,bannerY()+28,W-30);}ctx.globalAlpha=1;}
 if(hintI>=0&&hintI<HINTS.length&&phase==='play'&&!B.active&&banner.t<=0){
  const t=hint(),a=Math.min(1,hintT*2,(6-hintT)*3);ctx.globalAlpha=Math.max(0,a);ctx.font='800 16px Nunito,sans-serif';
  const tw=Math.min(W-40,ctx.measureText(t).width+36),y=SA.t+20+(small?130:92)*sc;
  rr(ctx,(W-tw)/2,y,tw,38,19);ctx.fillStyle='rgba(255,207,59,.95)';ctx.fill();ctx.fillStyle='#1d0f33';ctx.textAlign='center';ctx.fillText(t,W/2,y+25,tw-20);ctx.globalAlpha=1;}
 if(isTouch)drawJoy();
}
// where Glord's health bar goes: at the bottom on a computer. With thumbs on the screen it goes to the top, between Eli's bars and the clock,
// and on an upright phone, where there's no room for it up there, right above the buttons
function glordBar(){
 const w=Math.min(520,W-40);if(!isTouch&&W>=860)return{w,x:(W-w)/2,y:H-SA.b-40};
 const right=b=>b&&b.y<SA.t+60?b.x+b.w:0,from=Math.max(right(hudBox),right(juiceBox))+20,to=W-SA.r-190,gap=to-from;      // 190 = the pause button and the clock
 if(gap>=200){const n=Math.min(w,gap);return{w:n,x:clamp((W-n)/2,from,to-n),y:SA.t+36};}
 return W>H?{w:Math.min(w,W-SA.l-SA.r-430),x:SA.l+190,y:H-SA.b-26}:{w,x:(W-w)/2,y:H-SA.b-(isTouch?210:250)};           // sideways without room at the top: between the stick and the buttons
}
// the map on the pause screen
// a drop of goo, r big, with its point at the top
function gooDrop(g,x,y,r,line,lw){
 g.beginPath();g.moveTo(x,y-r*1.75);g.bezierCurveTo(x+r*.35,y-r,x+r,y-r*.6,x+r,y);g.arc(x,y,r,0,Math.PI);g.bezierCurveTo(x-r,y-r*.6,x-r*.35,y-r,x,y-r*1.75);g.closePath();
 g.lineJoin='round';g.lineWidth=lw*2;g.strokeStyle=line;g.stroke();g.fillStyle=LIME;g.fill();g.beginPath();g.arc(x-r*.35,y-r*.05,r*.25,0,6.283);g.fillStyle='#eaffc4';g.fill();
}
// which way to the goo Eli dropped: a drop with an arrow, circling him. It goes away once the goo itself is in view
function drawGooWay(){
 if(!pile||phase!=='play')return;
 const ex=(P.x-camX)*zoom,ey=(P.y-camY)*zoom,way=throughPortal(pile),gx=(way.x-camX)*zoom,gy=(way.y-camY)*zoom;if(gx>30&&gx<W-30&&gy>40&&gy<H-30)return;
 const a=Math.atan2(gy-ey,gx-ex),R=Math.min(W,H)*.27+Math.sin(T*4)*3,x=ex+Math.cos(a)*R,y=ey+Math.sin(a)*R;
 circle(x,y,19,'rgba(18,8,32,.75)');gooDrop(ctx,x,y+4,8,OUT,1.5);
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(36,0);ctx.lineTo(23,-10);ctx.lineTo(23,10);ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle=OUT;ctx.stroke();ctx.fillStyle=LIME;ctx.fill();ctx.restore();
}
function drawMap(m=$('map')){
 const city=!homeIn&&inCity(P),WORLD=mapBox(city,m),g=m.getContext('2d'),k=m.width/WORLD.w,z=m.width/1120,w0=()=>g.setTransform(k,0,0,k,-WORLD.x*k,-WORLD.y*k);w0();
 g.fillStyle='#4a8a3c';g.fillRect(WORLD.x,WORLD.y,WORLD.w,WORLD.h);
 if(city)cityMap(g,WORLD);for(const a of KIT.maps)a(g);
 if(!city)g.fillStyle=riftFade(g,'rgba(80,20,150,.6)','rgba(80,20,150,0)');if(!city)g.fillRect(WORLD.x,WORLD.y,WORLD.w,WORLD.h);
 g.strokeStyle='#3f86ad';g.lineWidth=110;g.beginPath();for(let y=CREEK.y0;y<=CREEK.y1;y+=40)g.lineTo(creekX(y),y);g.stroke();
 g.fillStyle='#3f86ad';g.beginPath();g.ellipse(POND.x,POND.y,POND.rx,POND.ry,0,0,6.283);g.fill();
 for(const r of ROADS){g.fillStyle=r[4]==='dirt'?'#a5814f':'#6d6878';g.fillRect(r[0],r[1],r[2],r[3]);}g.fillStyle='#6d6878';g.beginPath();g.arc(CULDESAC.x,CULDESAC.y,CULDESAC.r,0,6.283);g.fill();
 g.fillStyle='#a8743f';for(const b of BRIDGES)g.fillRect(creekX(b.y)-72,b.y,144,b.h);
 g.fillStyle='#1d5a24';for(const t of trees){g.beginPath();g.arc(t.x,t.y,t.r*1.2,0,6.283);g.fill();}
 g.fillStyle='#c0504d';for(const h of HOUSES)g.fillRect(h[0],h[1],h[2],h[3]);
 for(const r of KIT.rooms){g.fillStyle=r.roofCol||'#d38b3a';g.fillRect(r.x,r.y,r.w,r.h);}
 g.fillStyle='#8a3b32';g.fillRect(SCHOOL.x,SCHOOL.y,SCHOOL.w,SCHOOL.h);g.fillStyle='#2b2140';g.fillRect(GYM.x,GYM.y,GYM.w,GYM.h);
 g.fillStyle='#ccc';for(const f of FENCE)g.fillRect(f.x-6,f.y,24,f.h);
 for(const gt of GATES){g.fillStyle=SAVE.gates[gt.id]?'#7dff9b':'#ff6b3d';g.fillRect(gt.x-10,gt.y,gt.w+20,gt.h);}
 // fog over places Eli hasn't been
 const seen=(x,y)=>SAVE.seen[Math.floor((y-SEEN.y)/100)*SEEN.w+Math.floor(x/100)],land=city?CITY:WORLD;
 g.fillStyle='rgba(18,8,32,.93)';for(let y=land.y;y<land.y+land.h;y+=100)for(let x=land.x;x<land.x+land.w;x+=100)if(!seen(x,y))g.fillRect(x-1,y-1,102,102);
 if(city)cityEdge(g,WORLD);
 for(const s of KIT.sights)if(SAVE.sights[s.id]){g.fillStyle='#ffcf3b';g.strokeStyle=OUT;g.lineWidth=14;g.beginPath();g.arc(s.x,s.y,38,0,6.283);g.stroke();g.fill();}
 CAMPS.forEach((c,i)=>{if(!seen(c.x,c.y))return;g.fillStyle=SAVE.camps[i]?'#ff8a3d':'#888';g.strokeStyle='#fff';g.lineWidth=16;g.beginPath();g.moveTo(c.x,c.y-90);g.lineTo(c.x+75,c.y+55);g.lineTo(c.x-75,c.y+55);g.closePath();g.stroke();g.fill();});
 g.fillStyle='#fff';g.strokeStyle='#ff3b6b';g.lineWidth=30;g.beginPath();g.arc(homeIn?TREEHOUSE.x:P.x,homeIn?TREEHOUSE.y:P.y,80,0,6.283);g.fill();g.stroke();
 // names of the regions Eli has set foot in
 g.setTransform(z,0,0,z,0,0);g.font='800 24px Nunito,sans-serif';g.textAlign='center';g.lineJoin='round';
 for(const[n,x,y]of[['Old Town',2100,330],['Whisper Woods',2100,-1700],['Honeydew Farms',2300,4600],['Downtown',7000,4600],['The Gloomlands',7300,-1700],['Barnacle Bay',2300,7000],[CITY.name,2400,8260]].filter(r=>city===r[2]>CITY.from))if(SAVE.flags['been '+n]){const X=(x-WORLD.x)*k/z,Y=(y-WORLD.y)*k/z;g.lineWidth=6;g.strokeStyle=OUT;g.strokeText(n,X,Y);g.fillStyle='#fff';g.fillText(n,X,Y);}
 // the goo he dropped, on top of everything
 const lost=pile&&inCity(pile)===city;$('mapGoo').textContent=lost?' The green drop is the goo you lost.':pile?' The goo you lost is on the other side of the swirl.':'';
 if(lost){const X=clamp((pile.x-WORLD.x)*k/z,20,1100),Y=clamp((pile.y-WORLD.y)*k/z,34,m.height/z-20);gooDrop(g,X,Y,17,'#fff',5);
  g.font='800 26px Nunito,sans-serif';g.lineWidth=7;g.strokeStyle=OUT;g.textAlign=X>784?'right':'left';const tx=X+(X>784?-30:30);g.strokeText('Your goo',tx,Y+9);g.fillStyle=LIME;g.fillText('Your goo',tx,Y+9);}
 const all=KIT.sights.filter(s=>!inCity(s)||SAVE.flags['been '+CITY.name]),got=all.filter(s=>SAVE.sights[s.id]);
 $('foundN').textContent=`Places found: ${got.length} of ${all.length} · Puzzles solved: ${PUZZLES.filter(p=>SAVE.flags['pz '+p.id]).length} of ${PUZZLES.length}`;
 $('foundList').textContent=got.length?got.map(s=>s.name).join(' · '):'Nothing yet. Go have a look around!';
}

/* ================= START ================= */
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,300));resize();   // iPhones report the new size late
buildWorld();buildPaintList();stats();refill();spawnMonsters();resetBoss();
P.x=TREEHOUSE.x+90;P.y=TREEHOUSE.y+100;loadGame();
window.gameEval=code=>eval(code);   // lets a test script peek inside the game
requestAnimationFrame(loop);

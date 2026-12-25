/* ================================================================
   HATS: only for looks. They don't make Eli stronger.
   Each one lies somewhere in the world. Nothing points to them.
   tall = how much higher his name has to float.
   At a campfire Eli can swap between the ones he has found.
   To add a hat: a line in HATBOX, its drawing in drawHat, and a hatSpot.
   ================================================================ */
const HATBOX={
 cap:     {name:'Backwards Cap',   col:'#2e6bff',line:'It smells like fresh laundry.'},
 beanie:  {tall:9,name:'Camp Beanie',     col:'#e84a4a',line:'Two sizes too warm.'},
 straw:   {tall:2,name:'Straw Hat',       col:'#e8c860',line:'The crows are taking you seriously now.'},
 cone:    {tall:15,name:'The Last Cone',   col:'#ff7a2b',line:'Zero scoops. Maximum style.'},
 wizard:  {tall:15,name:'Wizard Hat',      col:'#6b3fd6',line:'You know no spells. Nobody has to know.'},
 mushroom:{tall:6,name:'Mushroom Cap',    col:'#19b5c4',line:'A little damp. Very fancy.'},
 crossing:{name:'Crossing Cap',    col:'#d8f03a',line:'Stan is off duty. You are in charge of the street now.'},
 captain: {tall:3,name:"Captain's Hat",col:'#1f4f7a',line:'Permission to come aboard? Granted.'},
 antenna: {tall:17,name:'Antenna Hat',col:'#7fd8ff',line:'Reception: excellent. Style: also excellent.'},
 crown:   {tall:6,name:'Royal Crown',col:'#ffcf3b',line:'Glord always wanted one. Now you have one.'},
};
P.hats={own:[],on:null};
function findHat(id){
 if(!P.hats.own.includes(id))P.hats.own.push(id);P.hats.on=id;
 poof(P.x,P.y-26,HATBOX[id].col,12);A.sqv+=8;say(HATBOX[id].name,HATBOX[id].line);saveGame();
}
// a hat lying (or hanging) somewhere. lift = how high off the ground it is, needs = when it shows up
const HATSPOTS=[];   // for the crow (crow.js)
function hatSpot(id,x,y,lift,needs){
 const there=()=>!P.hats.own.includes(id)&&(!needs||needs());HATSPOTS.push({id,x,y,there});
 live({x,y:y-lift,w:60,h:70,sortY:y+2,draw(){if(!there())return;if(!lift)oval(x,y+1,13,4,'rgba(10,0,25,.28)');drawHat(id,x,y-lift+4,{x:.3,y:.95});}});
 thing({x,y:y+8,r:52,up:lift+26,verb:'Take',when:there,act(){findHat(id);}});
}
hatSpot('cap',1152,2282,52);                                  // drying on the clothesline behind Pine Street
hatSpot('beanie',2544,-1236,14);                              // left on a log at Camp Pinecone
hatSpot('straw',1812,4424,0);                                 // the crows were using it
hatSpot('cone',5212,3706,0);                                  // Cone Zone said there were none left
hatSpot('wizard',5718,2930,14);                               // on the counter of the costume shop
hatSpot('mushroom',5302,-1262,0);                             // Mushroom Woods
hatSpot('captain',5618,5985,0);                               // blown to the front of the ferry
hatSpot('crossing',2850,2024,0,()=>stanBeaten());             // Stan dropped it
hatSpot('crown',6525,1240,0,()=>!!SAVE.flags.glordBeaten);    // waiting in the gym once Glord is gone

// draw a hat on a head. x,y = the middle of the head, f = which way it looks, sway = how far the floppy bits lag behind
function drawHat(id,x,y,f,sway){
 const away=f.y<-.3,s=f.x<0?-1:1,side=Math.abs(f.x)>.55,sw=sway||0;
 // the round part of a hat: from ear to ear, h high
 const dome=(w,h,by)=>{ctx.beginPath();ctx.moveTo(x-w,y+by);ctx.bezierCurveTo(x-w,y+by-h*1.25,x+w,y+by-h*1.25,x+w,y+by);ctx.quadraticCurveTo(x,y+by+3.4,x-w,y+by);ctx.closePath();};
 const brim=(w,h,by,col)=>{ctx.beginPath();ctx.ellipse(x,y+by,w,h,0,0,6.283);inked(col,2.2);};
 const shine=(dx,dy,rx,ry,r)=>oval(x+dx,y+dy,rx,ry,'rgba(255,255,255,.35)',r||0);
 if(id==='cap'){ // worn backwards, of course
  const bill=()=>{ctx.beginPath();ctx.ellipse(x-f.x*12,y-3.4+(away?2.4:0),side?6.5:8.5,3,0,0,6.283);inked('#1e4fc7',2.2);};
  if(!away)bill();dome(12,12.5,-3);inked('#2e6bff',2.2);
  if(!away){ctx.beginPath();ctx.ellipse(x+f.x*8,y-4.2,side?2.6:4.6,3,0,Math.PI,0);ctx.closePath();inked(ELI.hair,1.6);}else bill();
  shine(-4,-10.5,4,1.8,-.4);circle(x,y-13.6,1.7,'#ffcf3b');
 }else if(id==='beanie'){
  dome(12.2,14,-4);inked('#e84a4a',2.2);ctx.strokeStyle='#b8303a';ctx.lineWidth=1.3;for(const k of[-6,-2,2,6]){ctx.beginPath();ctx.moveTo(x+k,y-6);ctx.quadraticCurveTo(x+k*.9,y-12,x+k*.5,y-14);ctx.stroke();}
  rr(ctx,x-12.8,y-7.6,25.6,6.4,3);inked('#fff4dc',2.2);ctx.beginPath();ctx.arc(x+sw*.8,y-17,4.4,0,6.283);inked('#fff4dc',2);
 }else if(id==='straw'){
  brim(19,5.4,-4,'#e8c860');ctx.strokeStyle='#b8902e';ctx.lineWidth=1;for(const k of[-15,-10,10,15]){ctx.beginPath();ctx.moveTo(x+k,y-3.4);ctx.lineTo(x+k*.8,y-5.6);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(x-10,y-5);ctx.quadraticCurveTo(x-9,y-16,x-3,y-15.6);ctx.quadraticCurveTo(x,y-14,x+3,y-15.6);ctx.quadraticCurveTo(x+9,y-16,x+10,y-5);ctx.quadraticCurveTo(x,y-2.4,x-10,y-5);ctx.closePath();inked('#f0d67c',2.2);
  ctx.strokeStyle='#c0504d';ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(x-9.2,y-6.6);ctx.quadraticCurveTo(x,y-4,x+9.2,y-6.6);ctx.stroke();
  ctx.strokeStyle='#e8c860';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-s*17,y-4);ctx.lineTo(x-s*22,y-7);ctx.moveTo(x-s*16,y-3);ctx.lineTo(x-s*21,y-1);ctx.stroke();
 }else if(id==='captain'){
  if(!away){ctx.beginPath();ctx.ellipse(x+f.x*7,y-3.6,side?7:9.5,3,0,0,6.283);inked('#1c1230',2);}
  ctx.beginPath();ctx.moveTo(x-10,y-6);ctx.quadraticCurveTo(x-19,y-13,x-12,y-16);ctx.quadraticCurveTo(x,y-20,x+12,y-16);ctx.quadraticCurveTo(x+19,y-13,x+10,y-6);ctx.quadraticCurveTo(x,y-3.4,x-10,y-6);ctx.closePath();inked('#fff',2.2);
  rr(ctx,x-11,y-8.6,22,5,2);inked('#1f4f7a',2);if(!away){const a=x+f.x*6;circle(a,y-9.6,3,'#ffcf3b');ctx.fillStyle='#1f4f7a';ctx.fillRect(a-.6,y-11.4,1.2,3.6);ctx.fillRect(a-1.7,y-9,3.4,1.1);}
  shine(-5,-14.6,4,1.6,-.2);
 }else if(id==='cone'){
  brim(14,4.4,-5,'#e0601c');ctx.beginPath();ctx.moveTo(x-9,y-5.5);ctx.lineTo(x-2.4+sw*.3,y-26);ctx.quadraticCurveTo(x+sw*.3,y-28,x+2.4+sw*.3,y-26);ctx.lineTo(x+9,y-5.5);ctx.quadraticCurveTo(x,y-3,x-9,y-5.5);ctx.closePath();inked('#ff7a2b',2.2);
  ctx.beginPath();ctx.moveTo(x-6.6,y-12);ctx.quadraticCurveTo(x,y-10,x+6.6,y-12);ctx.lineTo(x+4.7,y-18);ctx.quadraticCurveTo(x,y-16.4,x-4.7,y-18);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();
 }else if(id==='wizard'){
  brim(18,5,-4,'#5530b8');const tx=x-s*5-sw*1.4,ty=y-27;
  ctx.beginPath();ctx.moveTo(x-11,y-5);ctx.quadraticCurveTo(x-6,y-16,x-s*1-3,y-22);ctx.quadraticCurveTo(tx,ty-3,tx-s*5,ty+4);ctx.quadraticCurveTo(tx+s*3,ty+5,x+4,y-17);ctx.quadraticCurveTo(x+9,y-12,x+11,y-5);ctx.quadraticCurveTo(x,y-2.4,x-11,y-5);ctx.closePath();inked('#6b3fd6',2.2);
  ctx.strokeStyle=GOLD;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(x-9.8,y-6.8);ctx.quadraticCurveTo(x,y-4.2,x+9.8,y-6.8);ctx.stroke();star(x+1,y-12.5,3.3,'#ffe27a',.2);circle(x-4.4,y-10.5,.9,'#ffe27a');
 }else if(id==='mushroom'){
  ctx.beginPath();ctx.moveTo(x-17,y-3);ctx.bezierCurveTo(x-17,y-24,x+17,y-24,x+17,y-3);ctx.quadraticCurveTo(x,y+1.6,x-17,y-3);ctx.closePath();inked('#19b5c4',2.3);
  ctx.strokeStyle='#0f7f92';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-15,y-4.2);ctx.quadraticCurveTo(x,y,x+15,y-4.2);ctx.stroke();
  for(const[a,b,r]of[[-8,-10,3.2],[3,-14,2.6],[10,-8,2.4],[-1,-6.6,1.8]])circle(x+a,y+b,r,'#eafcff');shine(-6,-15,3.6,1.6,-.5);
 }else if(id==='crossing'){
  dome(12,11.5,-4);inked('#d8f03a',2.2);ctx.strokeStyle='#ff7a2b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-11,y-6);ctx.quadraticCurveTo(x,y-3,x+11,y-6);ctx.stroke();
  if(!away){ctx.beginPath();ctx.ellipse(x+f.x*10,y-3,side?6.5:10,3,0,0,6.283);inked('#2b2a36',2);const bx=x+f.x*6;ctx.beginPath();for(let i=0;i<8;i++){const a=i*.785+.39;ctx.lineTo(bx+Math.cos(a)*3.6,y-10+Math.sin(a)*3.6);}ctx.closePath();inked('#e8323c',1.5);ctx.fillStyle='#fff';ctx.fillRect(bx-2,y-10.7,4,1.5);}
  shine(-5,-12,3,1.5,-.4);
 }else if(id==='antenna'){ // tinfoil, with a spring on top
  drawCoil(x+sw*.4,y-14,3.4,9);circle(x+sw*.9,y-26,4.6,OUT);circle(x+sw*.9,y-26,3.2,'#ff4d6d');circle(x+sw*.9-1,y-27,1,'#fff');
  dome(12.4,13.5,-3);inked('#cfd8e6',2.2);ctx.strokeStyle='#97a2b8';ctx.lineWidth=1.2;for(const[a,b,c,d]of[[-8,-6,-4,-12],[-1,-5,2,-13],[5,-6,8,-10]]){ctx.beginPath();ctx.moveTo(x+a,y+b);ctx.lineTo(x+c,y+d);ctx.stroke();}
  ctx.strokeStyle='#7fd8ff';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(x-11.4,y-5.2);ctx.quadraticCurveTo(x,y-1.8,x+11.4,y-5.2);ctx.stroke();shine(-5,-11,3.4,1.6,-.4);
 }else if(id==='crown'){
  ctx.beginPath();ctx.moveTo(x-11,y-4);[[-13,-15],[-6.5,-10],[0,-18],[6.5,-10],[13,-15],[11,-4]].forEach(q=>ctx.lineTo(x+q[0],y+q[1]));ctx.quadraticCurveTo(x,y-1,x-11,y-4);ctx.closePath();inked('#ffcf3b',2.3);
  ctx.strokeStyle='#d9942a';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x-10,y-5.6);ctx.quadraticCurveTo(x,y-2.8,x+10,y-5.6);ctx.stroke();
  circle(x,y-8.6,2.2,'#e8323c');for(const k of[-7,7])circle(x+k,y-8,1.5,'#8fe07a');for(const[a,b]of[[-13,-15],[0,-18],[13,-15]])circle(x+a,y+b,1.8,'#fff2b0');
 }
}
// the hats on the campfire screen. The row only shows once Eli has found one
function renderHats(){
 const own=P.hats.own;$('hatH').style.display=$('hats').style.display=own.length?'':'none';if(!own.length)return;
 $('hats').innerHTML=[null,...own].map(k=>`<button data-hat="${k||''}" aria-pressed="${P.hats.on===k}" class="${P.hats.on===k?'sel':''}"><canvas width="96" height="96"></canvas>${k?HATBOX[k].name:'No hat'}</button>`).join('');
 const game=ctx;
 try{document.querySelectorAll('#hats button').forEach(b=>{ctx=b.firstChild.getContext('2d');ctx.setTransform(2,0,0,2,48,68);drawEliHead(0,0,{x:.3,y:.95},b.dataset.hat||null);});}finally{ctx=game;}
}
$('hats').addEventListener('click',e=>{const b=e.target.closest('[data-hat]');if(!b)return;P.hats.on=b.dataset.hat||null;renderHats();saveGame();});

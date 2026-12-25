/* ================================================================
   THE CROW WITH THE RED SCARF: she knows where everything is, and she likes company.
   After a campfire, or when Eli hasn't found anything for a while, she lands near him and caws.
   Walk up to her and she flies a bit further, again and again, until something is close.
   Then she sits down and Eli has to look around by himself. She never says what it is.
     Something GOLD in her beak   = there's something to find
     Something PURPLE in her beak = there's somebody strong, and Eli is ready for it
   Don't want to follow her? Just walk away. She'll be back after the next campfire.

   New chests, places, campfires, puzzles, cats and bosses count by themselves.
   Something else to find? Put it in leads() below.
   ================================================================ */
const CROW={
 wait:2.6,          // she comes this many seconds after a campfire
 bored:170,         // or after this many seconds without finding anything new
 near:125,          // this close, and she flies on
 hop:250,           // how far she flies each time
 stop:165,          // how close to a find she brings Eli. The rest is up to him
 stopTough:430,     // and how close to somebody strong. Far enough to get ready first
 shore:720,         // if the last bit is too narrow for her to be sure of, she stops this close, or doesn't go
 lair:420,          // she makes a detour of this size around bosses on the way
 lost:400,          // Eli is this far away: she comes back for him, twice
 shy:28,            // seconds she waits for Eli before she gives up
 strong:12,         // from this level on somebody strong comes first. Before that, a find does. Then they take turns
 above:2,           // she never leads him to a place more than this many levels above him
 speed:430,
 scarf:'#e8443a', gold:'#ffcf3b', purple:'#c79bff',
};
/* ---------- what's out there that Eli hasn't found ----------
   kind: tough = somebody strong. worth = how much she likes it: 2 is worth flying twice as far for */
const cityY=7600,sameWorld=(a,b)=>(a.y>cityY)===(b.y>cityY);   // the city behind the swirl lies far south. Nobody can walk there from town
const SWIRL={x:6525,y:690};
function leads(){
 const F=SAVE.flags,out=[],add=(id,o,worth,extra)=>out.push({id,x:o.x,y:o.y,worth,level:o.y>cityY?o.level||0:dangerAt(o.x,o.y),...extra});
 for(const s of KIT.sights)if(!SAVE.sights[s.id])add('sight '+s.id,s,1);
 for(const p of PUZZLES)if(SAVE.sights[p.name]&&!F['pz '+p.id])add('pz '+p.id,p,1);              // found it, but not solved yet
 for(const c of CHESTS)if(!SAVE.chests[c.id])add('chest '+c.id,c,c.melee||c.ranged?1.7:.9);
 CAMPS.forEach((c,i)=>{if(!SAVE.camps[i])add('camp '+c.name,c,1.5,{camp:true});});
 for(const c of KIT.cats)if(!SAVE.cats[c.kind])add('cat '+c.kind,c,1.7);
 for(const id in FRIENDS)if(!hasPal(id)&&FRIENDS[id].x!==undefined)add('friend '+id,FRIENDS[id],1.5);
 for(const f of FLAVORS)if(!gotFlavor(f))add('juice '+f.id,f,1.4);
 for(const j of JARS.list)if(!gotJar(j))add('jar '+j.id,j,1.2);
 for(const h of HATSPOTS)if(h.there())add('hat '+h.id,h,.9);
 if(!hasLamp())add('lamp',LAMP,1.4);
 if(!hasSash())add('sash',SASH,1.5);
 let back=false;                                               // the bosses who come back take turns, in the order of CHAMPS, like the long smoke
 for(const c of champsLeft()){if(c.after&&c.y<cityY){if(back)continue;back=true;}add('champ '+c.id,c,1,{tough:true,level:c.level||dangerAt(c.x,c.y)});}
 if(!SAVE.flags.glordBeaten)add('glord',{x:GYM.x-60,y:DOOR.y+60},1,{tough:true});
 // once Glord is gone and there's something on the other side, the swirl over the gym counts too
 if(SAVE.flags.glordBeaten&&P.y<cityY){const far=out.filter(o=>o.y>cityY);if(far.length)add('swirl',SWIRL,1,{tough:true,level:Math.max(...far.map(o=>o.level))});}
 return out;
}
// what she could show him now: on this side of the swirl, and not too hard
const canShow=o=>sameWorld(o,P)&&o.level<=eliLevel()+CROW.above;
// somebody strong: one level closer to Eli's own is worth walking 300 further for. A find is the closest good one, and a bit more so where it's exciting
function crowPicks(tough){
 const me=eliLevel(),ok=leads().filter(o=>canShow(o)&&!!o.tough===tough&&!crowNo.has(o.id)),far=o=>Math.hypot(o.x-P.x,o.y-P.y);
 const n=o=>(tough?far(o)+(me-o.level)*300:(far(o)+250)/o.worth/(1-clamp((me-o.level)*.02,0,.4)))*(1+2*(crowShown[o.id]||0));
 return ok.map(o=>[n(o),o]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
}

/* ---------- the way there ----------
   She only shows ways Eli can walk. It looks at squares, the most promising first, a few in every frame so the game stays smooth */
const wetBetween=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/20);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;for(const w of nearby(x,y,1))if(w.kind==='water'&&inBox(x,y,w,0))return true;}return false;};
function findWay(goal){
 const mid=c=>(c+.5)*CELL,stop=goal.tough?CROW.stopTough:CROW.stop,px=Math.floor(P.x/CELL),py=Math.floor(P.y/CELL);
 const seen=new Map(),heap=[],cost=(x,y)=>Math.hypot(mid(x)-goal.x,mid(y)-goal.y);
 const put=n=>{let i=heap.push(n)-1;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p;}heap[i]=n;};
 const take=()=>{const top=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=n.f)break;heap[i]=heap[c];i=c;}heap[i]=n;}return top;};
 const visit=(x,y,g,from)=>{const k=x+','+y,old=seen.get(k);if(old&&old.g<=g)return;const n={x,y,g,f:g+cost(x,y)*1.15,from};seen.set(k,n);put(n);};
 // Eli may stand right against a wall, so start from the open squares around him
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(openCell(px+a,py+b)&&clearLine(P.x,P.y,mid(px+a),mid(py+b)))visit(px+a,py+b,Math.hypot(mid(px+a)-P.x,mid(py+b)-P.y),null);
 // around traps, and around the homes of bosses, except the one she's going to
 const lairs=champsLeft().filter(c=>'champ '+c.id!==goal.id&&sameWorld(c,P)),slow=(x,y)=>lairs.some(c=>Math.hypot(mid(x)-c.x,mid(y)-c.y)<CROW.lair)||TRAPLIST.some(t=>Math.hypot(mid(x)-t.x,mid(y)-t.y)<t.K.r+30)?8:1;
 let steps=0,best=null;const walk=n=>{const l=[];for(let q=n;q;q=q.from)l.unshift({x:mid(q.x),y:mid(q.y)});return l;};
 return{goal,path:null,done:false,look(most){
  for(let i=0;i<most&&!this.done;i++){
   if(!heap.length||++steps>40000){this.done=true;if(best&&best.c<CROW.shore)this.path=walk(best);return;}   // on an island with a narrow plank: as close as she can get
   const n=take();if(seen.get(n.x+','+n.y)!==n)continue;
   n.c=cost(n.x,n.y);if(!best||n.c<best.c)best=n;
   if(n.c<stop&&!wetBetween({x:mid(n.x),y:mid(n.y)},goal)){this.path=walk(n);this.done=true;return;}
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b||!openCell(n.x+a,n.y+b)||a&&b&&!(openCell(n.x+a,n.y)&&openCell(n.x,n.y+b)))continue;visit(n.x+a,n.y+b,n.g+CELL*(a&&b?1.414:1)*slow(n.x+a,n.y+b),n);}
  }}};
}

/* ---------- what she does ---------- */
let crow=null,crowT=0,crowDull=0,crowSaw=-1,crowVisits=0;    // crow = where she is and what she's doing. crowT = seconds until she comes
const crowNo=new Set(),crowShown={};                          // no way to get there, and how often she showed him something this time
function crowSoon(){crow=null;crowT=CROW.wait;crowDull=0;}
const crowBusy=()=>hunted()||enemies.some(afterEli);
function crowThink(){                                          // picks something and starts looking for the way
 const tough=(crowVisits+(eliLevel()>=CROW.strong?1:0))%2===1,list=crowPicks(tough);const goal=list[0]||crowPicks(!tough)[0];
 if(goal)crow={st:'think',way:findWay(goal),goal,x:0,y:0,up:0,t:0,back:crow?.back||0,dir:1};else crow=null;
}
function crowFly(x,y){Object.assign(crow,{st:'fly',x0:crow.x,y0:crow.y,u0:crow.up,tx:x,ty:y,t:0,long:Math.max(.35,Math.hypot(x-crow.x,y-crow.y)/CROW.speed)});if(Math.abs(x-crow.x)>8)crow.dir=x<crow.x?-1:1;}
function crowLeave(happy){if(!crow||crow.st==='think'){crow=null;return;}if(crow.st==='leave')return;crow.st='leave';crow.t=0;if(crow.x<P.x)crow.dir=-1;else crow.dir=1;if(happy)crowCaw('Caw caw!');}
function crowCaw(txt){float(crow.x,crow.y-crow.up-58,txt||'Caw!','#fff',1.1);sfx('caw',loudAt(crow.x,crow.y));crow.cawT=6;}
// the next spot on the way: as far as she likes to fly, but always where Eli can still see her
function crowNext(){
 const p=crow.path,w=W/zoom*.38,h=H/zoom*.33;let best=crow.i,near=1e9;
 for(let k=crow.i;k<Math.min(p.length,crow.i+16);k++){const d=Math.hypot(p[k].x-P.x,p[k].y-P.y);if(d<near){near=d;best=k;}}   // Eli may have walked past her
 let k=Math.max(best,crow.i),run=0,last=k;const from=k;
 while(k<p.length-1&&run<CROW.hop){run+=Math.hypot(p[k+1].x-p[k].x,p[k+1].y-p[k].y);k++;if(Math.abs(p[k].x-P.x)<w&&Math.abs(p[k].y-P.y)<h)last=k;}
 crow.i=last>from?last:Math.min(p.length-1,from+2);crowFly(p[crow.i].x,p[crow.i].y);
}
const foundIt=o=>!leads().some(q=>q.id===o.id);
function updCrow(dt){
 // how long since he found something new?
 if(!crow){
  crowDull+=dt;crowLook-=dt;if(crowLook<=0){crowLook=2;const n=leads().length;if(n!==crowSaw){crowSaw=n;crowDull=0;}}
  if(crowDull>CROW.bored){crowDull=0;crowT=.01;}
  if(crowT>0&&!crowBusy()&&!bossFight()&&!B.active&&(crowT-=dt)<=0)crowThink();
  return;
 }
 if(crow.st==='sit'&&Math.hypot(P.x-crow.x,P.y-crow.y)>2500){crowSoon();return;}   // he went through the swirl, or woke up at a campfire far away
 const c=crow;c.t+=dt;c.cawT=(c.cawT??2)-dt;
 if((B.active&&!B.dead||bossFight())&&c.st!=='leave'){crowLeave();return;}
 if(c.st==='think'){
  c.way.look(200);if(!c.way.done)return;
  if(!c.way.path){crowNo.add(c.goal.id);crowThink();return;}   // Eli can't get there from here
  if(c.way.path.length<3){crowShown[c.goal.id]=(crowShown[c.goal.id]||0)+1;if((c.tries=(crowNear=crowNear+1))>4){crowNear=0;crow=null;return;}crowThink();return;}   // he's standing next to it already
  crowNear=0;c.path=c.way.path;c.way=null;c.i=0;const side=c.path[Math.min(5,c.path.length-1)].x<P.x?1:-1;
  Object.assign(c,{x:P.x+side*W/zoom*.55,y:P.y-60,up:200});crowNext();return;
 }
 if(c.st==='leave'){c.up+=dt*230;c.x+=c.dir*260*dt;if(c.t>2.4){crow=null;crowDull=0;}return;}
 if(c.st==='fly'){
  const k=Math.min(1,c.t/c.long),s=k*k*(3-2*k);c.x=c.x0+(c.tx-c.x0)*s;c.y=c.y0+(c.ty-c.y0)*s;c.up=c.u0*(1-s)+Math.sin(k*3.14)*46;
  if(k<1)return;c.up=0;c.st='sit';c.t=0;c.dir=P.x<c.x?-1:1;
  if(!c.hello){c.hello=true;crowVisits++;SAVE.flags.crowMet=1;crowCaw();}
  if(c.i>=c.path.length-1&&!c.there){c.there=true;crowShown[c.goal.id]=(crowShown[c.goal.id]||0)+1;crowCaw();c.dir=c.goal.x<c.x?-1:1;}
  return;
 }
 // she sits and waits
 if(crowBusy()){c.t=0;return;}                                 // first the fight
 if((c.lookT=(c.lookT||0)-dt)<=0){c.lookT=.5;if(foundIt(c.goal)){crowLeave(true);return;}}
 const d=Math.hypot(P.x-c.x,P.y-c.y);
 if(c.cawT<0&&d<700)crowCaw();
 if(d>CROW.lost){c.far=(c.far||0)+dt;if(c.far>4){if(c.there||c.back>=2){crowLeave();return;}const back=c.back+1,hello=c.hello;crow={st:'think',way:findWay(c.goal),goal:c.goal,x:0,y:0,up:0,t:0,back,hello,dir:1};}return;}
 c.far=0;
 if(c.there){if(c.t>45)crowLeave();return;}
 if(d<CROW.near){crowNext();return;}
 if(c.t>CROW.shy)crowLeave();
}
let crowLook=0,crowNear=0;

/* ---------- how she looks ---------- */
function drawCrow(){
 const c=crow;if(!c||c.st==='think')return;
 const flies=c.st!=='sit',peck=!flies&&c.there&&Math.sin(T*1.7)>.55?Math.abs(Math.sin(T*9))*.5:0,hop=flies?0:Math.max(0,Math.sin(T*3.1)-.86)*46,a=c.st==='leave'?clamp(2.4-c.t,0,1):1,ink='#2f2850';
 ctx.save();ctx.globalAlpha=a*clamp(1-c.up/260,.25,1);oval(c.x,c.y+3,16,5.4,'rgba(10,0,25,.32)');ctx.globalAlpha=a;
 ctx.translate(c.x,c.y-c.up-hop);ctx.scale(c.dir*2.2,2.2);ctx.lineCap=ctx.lineJoin='round';
 const tri=(p,col,lw)=>{ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();inked(col,lw||1.5);};
 if(!flies){ctx.strokeStyle='#ffb03b';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-1.5,-3);ctx.lineTo(-1.5,1);ctx.moveTo(2,-3);ctx.lineTo(2,1);ctx.stroke();}
 tri([-6,-8,-14,-5.5,-13,-3,-5,-4],ink);                       // tail
 ctx.beginPath();ctx.ellipse(0,-7,8,5.2,-.2,0,6.283);inked(ink,1.6);
 if(flies){const f=Math.sin(T*(c.st==='leave'?17:20));tri([-3,-9,-8,-9-15*f,-1,-9-13*f,4,-9],'#453b72');}
 else{ctx.beginPath();ctx.ellipse(-2,-7.4,5.4,3,-.25,0,6.283);ctx.fillStyle='#453b72';ctx.fill();}
 ctx.save();ctx.translate(5,-11);ctx.rotate(peck);
 ctx.beginPath();ctx.arc(2,-3,4.3,0,6.283);inked(ink,1.6);circle(3.4,-4,1.35,'#fff');circle(3.7,-4,.7,OUT);
 tri([5.6,-4.4,11,-2.6,5.6,-1],'#ffb03b',1.3);circle(12.4,-1.2,3.9,OUT);circle(12.4,-1.2,3,c.goal.tough?CROW.purple:CROW.gold);circle(11.4,-2.2,.9,'#fff');
 ctx.restore();
 const w=Math.sin(T*(flies?15:3))*1.6;tri([2.4,-8.5,-6.5-(flies?4:0),-7.6+w,-5.5-(flies?4:0),-2.6+w,3,-5],CROW.scarf,1.4);tri([1,-11.4,9.6,-9.6,8.6,-5.2,.6,-7],CROW.scarf,1.4);
 ctx.restore();
}
// the thing in her beak glitters, also in the dark, so he can find her at night
function drawCrowGlint(){
 const c=crow;if(!c||c.st==='think'||c.st==='leave')return;
 const x=c.x+c.dir*38,y=c.y-c.up-27,col=c.goal.tough?CROW.purple:CROW.gold,k=.5+.5*Math.sin(T*4),d=darkness();
 if(d>.05){ctx.globalAlpha=d*.3;circle(x-c.dir*14,y,40,col);ctx.globalAlpha=1;drawCrow();}
 else{ctx.globalAlpha=.16+.1*k;circle(x,y,17,col);}
 ctx.globalAlpha=.35+.65*k;star(x+c.dir*5,y-7,3+5*k,'#fff',T*.6);ctx.globalAlpha=1;
}
const crowBody=live({x:0,y:0,w:260,h:700,z:'over',draw:drawCrow}),crowShine=live({x:0,y:0,w:260,h:700,z:'glow',draw:drawCrowGlint});
function crowMoved(){if(crow)for(const o of[crowBody,crowShine]){o.x=crow.x;o.y=crow.y;}}

/* ---------- the walkie-talkie helps too ----------
   Jun's meter feels strong monsters. Each one is told once, when Eli is strong enough: the strongest one he's ready for first.
   They say which part of town, never the way */
const beforeTalk=(id,list)=>TALKS.splice(TALKS.findIndex(t=>t.id===id),0,...list);
const METER={
 krank:['J: That can\'t be right. The meter points at the school, and then past it. Way past it.','M: Past it is just a wall, Jun.','J: The needle doesn\'t care. Something on the other side is eating metal.'],
 stan2:['J: Um. The needle is BENT. Something on the old streets woke up again.','M: Is there purple smoke in the sky, or is that my glasses?','D: You don\'t wear glasses.'],
 mama2:['J: The woods again. The needle keeps going up and down. Up and down.','D: Like chewing?','J: Exactly like chewing. Oh no.','M: Eli, whatever is in there, it\'s hungry.'],
 rusty2:['J: The engine on the farms is back! And it sounds BETTER. That\'s a new motor!','M: Stop smiling, Jun.','J: I\'m not smiling. It\'s a really good motor.'],
 bogey2:['D: "FORE!" Did you hear that? He\'s back at the mini golf.','J: The ground is shaking. How big IS that ball?','M: Eli hits harder now. Good.'],
 claw2:['M: The lighthouse went dark last night. All of it.','J: And now there is a light walking around on the beach.','D: Lights don\'t walk.','M: Crabs do.'],
 echo2:['J: The crystals are humming again. The meter shows two Elis out there.','D: Which one is ours?','M: The one who says sorry to mushrooms. Be careful, Eli.'],
 glord:['J: The biggest signal in town comes from the school gym. I always said, stay away.','M: And now?','J: Now I say, go get him, Eli.'],
 echo:['J: When I point the meter at the Gloomlands, it screams.','D: Does it scream back?','J: Yes, actually. Twice.','M: Eli can take it.'],
 claw:['J: Strong signal from the beach. It goes click, click, click.','D: A crab?','J: A LOT of crab. Eli is strong enough, I think.'],
 bogey:['J: The meter found somebody strong downtown. He keeps yelling numbers.','D: Golf numbers?','M: Eli could win that.'],
 mama:['J: The meter says woods. Something in there is big, and it wobbles.','D: Is it jelly?','M: Eli is ready. Bring a spoon.'],
 rusty:['J: Big signal from the farms. It has an engine! I love it.','M: It has teeth, Jun.','D: Go, Eli. Watch your toes.'],
 stan:['J: The needle twitches when I point it at the old streets. Somebody big is napping there.','D: I could nap.','M: Eli could wake him up now. If he wants.'],
};
const toughNow=()=>leads().filter(o=>o.tough&&o.level<=eliLevel()).sort((a,b)=>b.level-a.level).find(o=>!did('radio meter '+o.id.replace('champ ','')));
beforeTalk('night',Object.keys(METER).map(id=>({id:'meter '+id,when:()=>toughNow()?.id.replace('champ ','')===id,lines:METER[id].map(l=>[l[0],l.slice(3)])})));
beforeTalk('glord',[{id:'crow',when:()=>did('crowMet'),lines:[['D','A crow with a red scarf just stole my lucky button!'],['J','Her again? She knows where EVERYTHING is.'],['M','Then maybe somebody should follow her.']]}]);

/* ---------- the travel list at the campfire ----------
   says how strong the monsters are around each fire, and how much there is still to find */
function aboutCamp(c){
 const near=o=>CAMPS.filter(q=>sameWorld(q,o)).reduce((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)<=Math.hypot(b.x-o.x,b.y-o.y)?a:b)===c;
 const n=leads().filter(o=>!o.camp&&!o.tough&&near(o)).length;
 return`Monsters: level ${c.level||dangerAt(c.x,c.y)}<br>${n?n+(n>1?' things':' thing')+' to find':'All found!'}`;
}

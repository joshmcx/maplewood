/* ================================================================
   PACKS: groups of monsters that hang around together.
   pack(x, y, 'who is in it'). They stand in a little circle around x,y.
   sham crit spit armor = the old gang    mow jelly horn = the tricky ones (monsters.js)    bones = gets back up (bones.js)
   mail boo fizz = the tricksters (tricksters.js)
   How tough they are comes from how far they are from the treehouse (see dangerAt in 3-world.js),
   so the same pack is much scarier out in the Gloomlands.
   Want a harder street? Add a name to a pack. Want a quiet one? Delete the line.
   ================================================================ */
const PACKS=[];
function pack(x,y,who){
 const list=who.split(' ');
 list.forEach((type,i)=>{const a=i/list.length*6.283+x,r=list.length<2?0:22+list.length*9;PACKS.push([type,Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r*.8),x+','+y]);});   // the last one is the group's name
}
// if somebody in a pack would stand inside a wall or a tree, find the nearest open spot instead
let settled=false;
function settlePacks(){
 if(settled)return;settled=true;
 // no loners right on top of a pack, or the two turn into one big crowd
 const spots=[...new Set(PACKS.map(p=>p[3]))].map(k=>k.split(',').map(Number));
 for(let i=SPAWNS.length;i--;)if(dangerAt(SPAWNS[i][1],SPAWNS[i][2])>2&&spots.some(([x,y])=>Math.hypot(x-SPAWNS[i][1],y-SPAWNS[i][2])<TUNE.packRoom))SPAWNS.splice(i,1);
 // loners from SPAWNS that stand close together count as a group too
 SPAWNS.forEach((s,i)=>{const pal=SPAWNS.slice(0,i).find(o=>Math.hypot(o[1]-s[1],o[2]-s[2])<140);s[3]=pal?pal[3]:'s'+i;});
 const open=(x,y,r)=>{for(const w of nearby(x,y,r+4))if(w.w!==undefined?Math.hypot(x-clamp(x,w.x,w.x+w.w),y-clamp(y,w.y,w.y+w.h))<r:Math.hypot(x-w.x,y-w.y)<w.r+r)return false;return true;};
 for(const p of PACKS){const r=ETYPES[p[0]].r+3,x=p[1],y=p[2];
  look:for(let far=0;far<200;far+=14)for(let a=0;a<6.28;a+=.7){const u=x+Math.cos(a)*far,v=y+Math.sin(a)*far;if(open(u,v,r)){p[1]=Math.round(u);p[2]=Math.round(v);break look;}}}
}
// ---------- Old Town. Small groups first, and each tricky monster shows up alone or nearly alone
pack(1180,1215,'sham crit');
pack(760,1945,'sham sham');
pack(1495,1215,'sham sham fizz');
pack(2050,495,'bones crit');                   // the first Rattlebones, on a street full of Halloween yards
pack(2060,850,'mow');                          // the first Mowbeast, mowing the lawns by itself
pack(2610,1470,'jelly');                       // the first Wobbler
pack(2150,1945,'sham mow sham');
pack(1410,2560,'mail');                         // the first Mailbiter. What a normal mailbox!
pack(1500,150,'boo');                           // the first Peekaboo
pack(2400,1110,'mail');
pack(2700,1480,'mail');
pack(900,-350,'mail');
pack(2795,990,'sham sham sham fizz');
pack(3400,495,'crit crit crit sham');
pack(3830,1200,'jelly crit crit');             // holding Elm Bridge
pack(3760,1800,'jelly sham sham');
pack(4250,560,'horn sham sham');               // the first Hollerhorn
pack(4270,1880,'boo crit crit');
pack(4710,1200,'armor sham sham horn');        // just inside the school gate
pack(5050,500,'fizz fizz sham sham');
pack(5350,1200,'bones bones sham spit');       // out of the science room
pack(5000,2050,'mow mow');                     // they think the football field needs a trim
pack(6095,400,'mow sham sham');
pack(6095,1360,'armor horn sham sham');        // Glord's doorstep
pack(6095,2100,'jelly jelly');
pack(6500,2250,'boo boo sham');
// ---------- Whisper Woods. Trees everywhere, so Mowbeasts bonk a lot
pack(1495,-300,'sham sham crit');
pack(1495,-760,'jelly crit crit');
pack(1150,-1190,'boo boo crit');
pack(400,-1720,'bones bones jelly');
pack(1800,-1230,'sham sham horn');
pack(2170,-850,'boo jelly');
pack(2650,-400,'mow crit crit');
pack(2950,-900,'boo crit spit');
pack(3300,-420,'bones armor sham');
pack(3450,-1820,'spit spit crit');
pack(4370,-500,'jelly jelly crit');
pack(4450,-1520,'horn armor fizz fizz');
// ---------- Honeydew Farms
pack(1495,2300,'sham sham crit');
pack(1495,2800,'mow sham sham');
pack(700,2640,'mail sham');
pack(600,3450,'bones sham horn');
pack(1050,4490,'bones bones sham horn');       // the haunted house at the fair called. It wants its staff back
pack(2330,4200,'crit crit crit boo spit');    // rustling in the corn
pack(3050,3920,'mow mow');                     // harvesting the wheat, badly
pack(3380,3450,'sham sham armor horn');        // holding County Bridge
pack(3350,2590,'mow sham');
pack(3850,3170,'jelly jelly');
pack(4290,3110,'sham sham fizz fizz');
pack(4500,3450,'mow fizz sham');
pack(4190,4490,'crit crit horn sham');
// ---------- Downtown
pack(5050,3450,'sham sham fizz fizz');
pack(5030,3010,'mail crit crit');
pack(5700,3450,'armor sham horn');
pack(6095,2880,'mow sham sham');
pack(6095,4280,'boo crit crit');
pack(6500,3060,'jelly crit crit');
pack(7200,3450,'armor armor horn');
pack(7170,3960,'sham sham sham fizz fizz');    // sightseeing in the square
pack(7490,2590,'mow mow');
pack(7900,3060,'mail mail horn');
pack(7900,4400,'bones bones crit');            // museum pieces
pack(7000,4650,'bones sham armor');
pack(8390,2700,'mow armor sham');
pack(8390,3550,'sham sham boo horn');
pack(8390,4570,'mow mow horn');
pack(9010,3360,'mail jelly');
pack(9300,4510,'jelly jelly crit');
// ---------- the Gloomlands. The worst of everything
pack(6095,40,'jelly jelly spit');
pack(6095,-300,'armor horn crit crit');
pack(5300,-930,'jelly boo crit spit');
pack(5000,-1480,'boo boo boo');
pack(6600,-770,'armor spit horn');
pack(7150,-200,'fizz fizz armor sham');
pack(7350,-760,'mow mow armor');
pack(7300,-1520,'bones bones bones horn');     // visiting their big cousin, the Sleeper
pack(8400,-1130,'armor jelly mail');
pack(8650,-750,'mow spit spit');
pack(9250,-1340,'armor armor fizz fizz');
pack(7750,240,'armor armor spit');
pack(7740,1360,'jelly jelly crit');
pack(8390,300,'mow mow sham');
pack(8390,1290,'armor bones bones horn');
pack(8700,1510,'mow boo crit crit');
pack(9350,620,'armor jelly');
// ---------- Barnacle Bay. Calm on the sand, tougher at the harbor and past it
pack(480,5420,'sham sham crit');
pack(1210,6080,'fizz sham sham');
pack(2060,6110,'bones bones crit');
pack(2640,5190,'sham sham horn');              // behind the boardwalk shops
pack(3260,5930,'mail crit');
pack(4200,5720,'armor sham horn');
pack(5420,5470,'boo boo crit');
pack(6330,5290,'mow mow');
pack(6470,6500,'jelly spit');                  // the back of lighthouse island
pack(7950,5000,'sham armor spit');
pack(8390,5330,'armor fizz crit');             // on the broken bridge
// ---------- The Fallen City, on the other side of the swirl. Rats come in crowds, golems hold the crossings
pack(700,9310,'rat rat rat');
pack(950,8860,'rat rat rat rat');
pack(560,8560,'bat bat fizz');
pack(300,8545,'rat rat golem');
pack(950,9560,'bat rat rat');
pack(430,10245,'sham sham armor horn');
pack(950,10080,'golem rat rat');
pack(430,8900,'mail');
pack(3230,8545,'mail rat rat');
pack(1300,9310,'golem bat');
pack(1250,9620,'bat bat bat');
pack(2010,9620,'mow sham sham horn');
pack(1500,10110,'boo boo');
pack(1200,8545,'bones bones spit');
pack(1900,8545,'golem golem');
pack(2130,8290,'rat rat rat rat rat');
pack(2350,8800,'bat bat rat rat');
pack(2150,9310,'golem fizz fizz');
pack(2350,9800,'golem rat rat rat');
pack(2650,8545,'crit crit crit bat bat');
pack(2900,9310,'golem golem bat');
pack(3000,9620,'rat rat rat rat');
pack(2700,10245,'bones bones bones boo');
pack(3350,8545,'golem bat bat');
pack(4000,8700,'mow golem bat');
pack(4400,8545,'rat rat rat rat fizz fizz');
pack(3500,10245,'golem spit spit bat');
pack(4200,10100,'golem golem bat bat');
pack(3300,10620,'jelly bat bat');
pack(4500,10700,'golem horn horn');

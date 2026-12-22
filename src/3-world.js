/* ================================================================
   WORLD: the map. The old town is the long strip in the middle, from
   Eli's treehouse on the left to Glord's gym on the right. The woods are
   up north, farms and downtown are down south, and the Gloomlands are
   out east. Past the farms, all along the south, is the sea. This file holds the old town's layout and the big roads.
   Each region adds its own places in its own file (r1 to r7).
   ================================================================ */
const WORLD={x:0,y:-2000,w:9600,h:9200};   // the top left corner, and the size
const SEEN={w:WORLD.w/100,h:WORLD.h/100};   // the map remembers which 100 by 100 squares Eli has seen. Only ever grow the world to the south: old saves count squares from the top left
const TREEHOUSE={x:330,y:1200};

// the areas. If two overlap, the first one in the list wins.
const AREAS=[
 {name:'Maple Street',   x:0,   y:0,    w:1450,h:2400},
 {name:'The Backyards',  x:1450,y:0,    w:1400,h:2400},
 {name:'Creek Park',     x:2850,y:0,    w:1710,h:2400},
 {name:'School Grounds', x:4560,y:0,    w:1640,h:2400},
 {name:'The Gym',        x:6200,y:600,  w:800, h:1200},
 {name:'Whisper Woods',  x:0,   y:-2000,w:4800,h:2000},
 {name:'Honeydew Farms', x:0,   y:2400, w:4800,h:2400},
 {name:'Downtown',       x:4800,y:2400, w:4800,h:2400},
 {name:'The Gloomlands', x:4800,y:-2000,w:4800,h:4400},
 {name:'Barnacle Bay',   x:0,   y:4800, w:9600,h:2400},
];
const areaAt=(x,y)=>AREAS.findIndex(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h);
// the RIFT is the hole in the sky where the monsters came from. The closer to it, the gloomier.
const RIFT={x:7700,y:-400};
// how tough the monsters are at a spot: 1 near the treehouse, higher the farther away it is
const dangerAt=(x,y)=>1+Math.floor(Math.max(0,Math.hypot(x-TREEHOUSE.x,y-TREEHOUSE.y)-TUNE.safeZone)/TUNE.levelEvery);
const gloomAt=(x,y)=>clamp(1.15-Math.hypot(x-RIFT.x,y-RIFT.y)/5200,0,1);   // 0 = sunny and green, 1 = deep in the monster realm

// roads: [x, y, width, height, kind]. No kind = a town street with sidewalks.
// 'country' = no sidewalk, 'dirt' = a dirt track, 'hwy' = the highway
const ROADS=[
 [450,1150,5750,100],   // Elm Avenue: the long road from the treehouse to the gym
 [1450,450,3600,90],    // Oak Street, up north
 [450,1900,2390,90],    // Pine Street, down south
 [1450,450,90,1540],    // Maple Street (the cross street)
 [2750,450,90,1540],    // Birch Street
 [800,520,80,630],      // Willow Lane, a dead end with a cul-de-sac
 // the big roads that tie the regions together
 [1450,-1500,90,1950,'country'],  // Forest Road, up into the woods
 [1450,1990,90,1410,'country'],   // Farm Lane, down to the farms
 [450,3400,8700,100,'country'],   // County Road, from the farms to downtown
 [6050,-900,90,4300],             // Station Road, from the Gloomlands past the gym to downtown
 [8300,-100,180,4900,'hwy'],      // Route 9, the highway out of town
];
const CULDESAC={x:840,y:470,r:95};

// the creek starts at the lake in the woods and runs all the way south.
const creekX=y=>3570+Math.sin(y/260)*40;
const CREEK={y0:-1000,y1:6200};   // it ends in the sea
const BRIDGES=[{y:1130,h:140,name:'Elm Bridge'},{y:430,h:130,name:'Footbridge',wood:true},{y:3380,h:140,name:'County Bridge'}];

// houses: [x, y, width, height, door faces down?]
const HOUSES=[
 // Maple Street
 [520,960,170,130,1],[960,960,180,130,1],[1200,960,170,130,1],
 [560,640,170,120,1],[930,640,170,120,1],[760,240,170,120,1],
 [520,1330,170,130,0],[800,1330,180,130,0],[1110,1330,170,130,0],
 [560,1680,170,120,1],[1000,1680,180,120,1],
 [550,2050,170,120,0],[900,2050,180,120,0],[1200,2050,170,120,0],
 // The Backyards: north block
 [1600,600,170,120,0],[1850,600,180,120,0],[2120,600,170,120,0],[2400,600,180,120,0],
 [1770,955,170,120,1],[2010,955,180,120,1],[2250,955,170,120,1],
 // The Backyards: south block
 [1620,1300,170,120,0],[1880,1300,180,120,0],[2140,1300,170,120,0],
 [1620,1700,170,120,1],[2040,1700,180,120,1],[2300,1700,170,120,1],[2540,1700,170,120,1],
 // along Oak and Pine
 [1600,250,170,120,1],[1900,250,180,120,1],[2250,250,170,120,1],[2550,250,170,120,1],
 [1650,2050,170,120,0],[1950,2050,180,120,0],[2300,2050,170,120,0],[2600,2050,170,120,0],
];

// hedges make the backyard blocks into places you cut through, with gaps
function hedgeLine(x1,y1,x2,y2,gaps){
 const out=[],horiz=y1===y2,a0=horiz?x1:y1,a1=horiz?x2:y2;let a=a0;
 for(const [g0,g1] of (gaps||[]).concat([[a1,a1]])){if(g0>a)out.push(horiz?{x:a,y:y1-10,w:g0-a,h:20,kind:'hedge'}:{x:x1-10,y:a,w:20,h:g0-a,kind:'hedge'});a=g1;}
 return out;
}
const HEDGES=[].concat(
 hedgeLine(1562,566,2732,566,[[2000,2085]]),hedgeLine(1562,1126,2732,1126,[[1630,1720],[2450,2540]]),
 hedgeLine(1562,566,1562,1126),hedgeLine(2732,566,2732,1126,[[800,885]]),
 hedgeLine(1562,1274,2732,1274,[[2400,2490]]),hedgeLine(1562,1880,2732,1880,[[1880,1980]]),
 hedgeLine(1562,1274,1562,1880,[[1500,1585]]),hedgeLine(2732,1274,2732,1880),
);

// things in the way: a car pileup that closed Elm Avenue for good
const PILEUP={x:2120,y:1118,w:90,h:164,kind:'pile'};

// shortcuts: they only open from the far side, so you find them on the way back
const GATES=[
 {id:'tree',name:'Fallen tree',x:3640,y:1126,w:44,h:148,kind:'log',openFrom:{x:3760,y:1200}},
 {id:'school',name:'School gate',x:4548,y:1136,w:16,h:128,kind:'gate',openFrom:{x:4640,y:1200}},
];

// the school fence: one gap where Oak Street comes in, and the gate on Elm
const FENCE=[{x:4550,y:0,w:12,h:430},{x:4550,y:560,w:12,h:576},{x:4550,y:1264,w:12,h:1136}];
const SCHOOL={x:4800,y:620,w:900,h:380};
const LOT={x:4700,y:1330,w:900,h:380};
const FIELD={x:4700,y:1820,w:1300,h:460};
const COURT={x:5200,y:230,w:420,h:240};
const POND={x:4120,y:820,rx:170,ry:100};
const PLAYGROUND={x:3080,y:1620};

// the gym, where Glord sleeps
const GYM={x:6200,y:750,w:650,h:900};
const ARENA={x:6230,y:780,w:590,h:840};
const DOOR={x:6200,y:1140,w:30,h:120};
const GYMWALLS=[{x:6200,y:750,w:650,h:30},{x:6200,y:1620,w:650,h:30},{x:6820,y:750,w:30,h:900},{x:6200,y:750,w:30,h:390},{x:6200,y:1260,w:30,h:390}];

// parked cars: [x, y, width, height, color]
const CARS=[[1000,1162,74,36,'#4f81bd'],[3020,1208,74,36,'#d9534f'],[2300,462,74,36,'#f0ad4e'],[1210,1912,74,36,'#5cb85c'],[2790,1500,36,74,'#9b59b6'],
 [4760,1400,36,74,'#e8e8e8'],[4880,1400,36,74,'#d9534f'],[5240,1400,36,74,'#4f81bd'],[5480,1560,36,74,'#5c6370'],[5380,1400,36,74,'#f0ad4e']];
const BUS=[5000,1630,210,58];

// campfires: rest, level up, and travel between the ones you've lit
const CAMPS=[
 {x:TREEHOUSE.x,y:TREEHOUSE.y,name:'The Treehouse',tree:true},
 {x:2250,y:1540,name:'Pumpkin Camp'},            // halfway between the treehouse and the creek
 {x:3950,y:1500,name:'Creek Camp'},
 {x:4930,y:1520,name:'Bus Stop Camp'},
];

// treasure chests: weapons and goo stashes
const CHESTS=[
 {x:840,y:400,  melee:'bat'},
 {x:2200,y:800, ranged:'blaster'},
 {x:300,y:330,  goo:50},
 {x:3120,y:260, goo:50},
 {x:5950,y:2200,goo:50},
];

// monsters: [type, x, y]. sham = shambler, crit = vine critter, spit = spitter, armor = helmet shambler
const SPAWNS=[
 // Maple Street: just a few slow shamblers
 ['sham',1130,1215],['sham',760,1940],['sham',1350,1965],['sham',800,440],['sham',880,450],['sham',1250,780],
 // The Backyards
 ['crit',1800,800],['crit',1830,830],['sham',2050,830],['crit',2450,760],['crit',2480,790],['sham',2000,500],
 ['sham',2400,1200],['sham',2500,1185],['crit',1760,1500],['crit',1790,1530],['crit',2520,1450],['crit',2550,1470],
 ['sham',2100,1945],['sham',2795,800],['sham',2795,1700],
 // Creek Park
 ['sham',3100,700],['spit',3260,900],['crit',3000,1480],['crit',3030,1510],['spit',3320,1750],['sham',3180,1680],
 ['sham',3850,640],['sham',3900,680],['spit',4060,580],['crit',4250,1100],['crit',4280,1130],['spit',4330,1290],['sham',4180,1260],
 ['spit',4150,1990],['sham',4050,1950],['crit',3800,2120],['crit',3830,2150],['sham',3330,1210],['sham',4320,2150],
 // School Grounds
 ['armor',4720,620],['crit',4700,480],['crit',4730,500],['sham',5000,330],['sham',5100,370],['sham',5050,290],
 ['armor',5700,480],['spit',5800,380],['armor',5450,410],
 ['armor',5100,1200],['armor',5220,1215],['spit',5320,1080],
 ['armor',5550,1500],['sham',5400,1660],['sham',5450,1690],
 ['armor',5500,2000],['crit',5550,2050],['crit',5580,2020],['spit',5900,1900],
 ['sham',5900,1150],['sham',5950,1250],['sham',5850,1300],['armor',6020,1200],
];

/* ---------- walls: everything Eli and the monsters bump into ---------- */
let walls=[];   // rectangles {x,y,w,h}
let solids=[];  // circles {x,y,r}
let trees=[];
const R2=a=>({x:a[0],y:a[1],w:a[2],h:a[3]});
function seeded(n){let s=((Math.floor(n)%2147483646)+2147483646)%2147483646+1;return ()=>(s=(s*16807)%2147483647)/2147483647;}
const inBox=(x,y,b,m)=>x>b.x-m&&x<b.x+b.w+m&&y>b.y-m&&y<b.y+b.h+m;

function buildWorld(){
 walls=[];
 for(const h of HOUSES)walls.push({x:h[0],y:h[1],w:h[2],h:h[3],kind:'house'});
 walls.push(...HEDGES,PILEUP,...FENCE.map(f=>({...f,kind:'fence'})),{...SCHOOL,kind:'school'},...GYMWALLS.map(w=>({...w,kind:'gym'})));
 for(const c of CARS)walls.push({...R2(c),kind:'car'});
 walls.push({...R2(BUS),kind:'car'});
 // the creek is a row of water blocks, with gaps for the bridges
 for(let y=CREEK.y0;y<CREEK.y1;y+=40){if(BRIDGES.some(b=>y+40>b.y&&y<b.y+b.h))continue;const cx=creekX(y+20);walls.push({x:cx-52,y,w:104,h:40,kind:'water'});}
 // bridge rails, so you can't jump into the water off the side of a bridge
 for(const b of BRIDGES){const cx=creekX(b.y+b.h/2);walls.push({x:cx-70,y:b.y-6,w:140,h:8,kind:'rail'},{x:cx-70,y:b.y+b.h-2,w:140,h:8,kind:'rail'});}
 for(const g of GATES)if(!SAVE.gates[g.id])walls.push({...g,kind:'gate',gate:g});
 // the pond is three circles of water
 solids=[-1,0,1].map(k=>({x:POND.x+k*POND.rx*.55,y:POND.y,r:POND.ry*(k?.85:1)}));
 walls.push(...KIT.walls);solids.push(...KIT.solids);
 CHESTS.forEach(ch=>ch.id=ch.id||Math.round(ch.x)+','+Math.round(ch.y));
 trees=[];buildGrid();
 // trees fill the empty grass of the old town
 const rnd=seeded(77),keep=CAMPS.concat(CHESTS,SPAWNS.map(s=>({x:s[1],y:s[2]})),GATES.map(g=>g.openFrom));
 const bad=(x,y,r)=>Math.hypot(x-TREEHOUSE.x,y-TREEHOUSE.y)<200||ROADS.some(a=>inBox(x,y,R2(a),r+16))||KIT.clear.some(b=>inBox(x,y,b,r))||[...nearby(x,y,r+50)].some(w=>w.w!==undefined?inBox(x,y,w,r+(w.kind==='house'?44:14)):Math.hypot(x-w.x,y-w.y)<w.r+r+8)||
  Math.hypot(x-CULDESAC.x,y-CULDESAC.y)<CULDESAC.r+r||inBox(x,y,LOT,r)||inBox(x,y,FIELD,r)||inBox(x,y,COURT,r)||inBox(x,y,{x:GYM.x-60,y:GYM.y-160,w:GYM.w+500,h:GYM.h+320},r)||
  Math.abs(x-creekX(y))<90+r||Math.hypot((x-POND.x)/(POND.rx+r+20),(y-POND.y)/(POND.ry+r+20))<1||Math.hypot(x-PLAYGROUND.x,y-PLAYGROUND.y)<120+r||
  keep.some(o=>Math.hypot(o.x-x,o.y-y)<r+46)||CAMPS.some(o=>Math.hypot(o.x-x,o.y-y)<r+130);
 for(let i=0;i<9000&&trees.length<330;i++){
  const x=30+rnd()*7140,y=30+rnd()*2340,r=22+rnd()*14;
  // thicker woods in the park and the north of Maple Street, fewer in the school
  const want=x>2850&&x<4560?.9:x<1450&&y<560?.95:x>4560?.25:.5;if(rnd()>want)continue;
  if(bad(x,y,r)||trees.some(t=>Math.hypot(x-t.x,y-t.y)<r+t.r+14))continue;
  trees.push({x,y,r,dead:gloomAt(x,y)>.8&&rnd()<.6});
 }
 plantGroves(bad);
 buildGrid();
}

/* a grid of buckets, so finding nearby walls is fast */
const GRID=256;let grid=new Map();
function buildGrid(){
 openCells.clear();
 grid=new Map();const add=(k,o)=>{let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(o);};
 for(const w of walls)for(let gx=Math.floor(w.x/GRID);gx<=Math.floor((w.x+w.w)/GRID);gx++)for(let gy=Math.floor(w.y/GRID);gy<=Math.floor((w.y+w.h)/GRID);gy++)add(gx+','+gy,w);
 for(const t of trees.map(t=>({x:t.x,y:t.y,r:t.r*(t.trunk||.6),tree:1})).concat(solids))for(let gx=Math.floor((t.x-t.r)/GRID);gx<=Math.floor((t.x+t.r)/GRID);gx++)for(let gy=Math.floor((t.y-t.r)/GRID);gy<=Math.floor((t.y+t.r)/GRID);gy++)add(gx+','+gy,t);
}
function nearby(x,y,r){
 const out=new Set();
 for(let gx=Math.floor((x-r)/GRID);gx<=Math.floor((x+r)/GRID);gx++)for(let gy=Math.floor((y-r)/GRID);gy<=Math.floor((y+r)/GRID);gy++){const a=grid.get(gx+','+gy);if(a)for(const o of a)out.add(o);}
 return out;
}
// push something round (Eli, a monster) out of anything it overlaps
function collide(o){
 o.hitWall=false;
 const list=[...nearby(o.x,o.y,o.r+4)];if(doorClosed)list.push(DOOR);
 for(const w of list){
  if(w.w!==undefined){
   const cx=clamp(o.x,w.x,w.x+w.w),cy=clamp(o.y,w.y,w.y+w.h),dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy);
   if(d<o.r){
    if(d===0){const l=o.x-w.x,r=w.x+w.w-o.x,t=o.y-w.y,b=w.y+w.h-o.y,m=Math.min(l,r,t,b);
     if(m===l)o.x=w.x-o.r;else if(m===r)o.x=w.x+w.w+o.r;else if(m===t)o.y=w.y-o.r;else o.y=w.y+w.h+o.r;}
    else{o.x=cx+dx/d*o.r;o.y=cy+dy/d*o.r;}
    o.hitWall=true;}
  }else{const dx=o.x-w.x,dy=o.y-w.y,d=Math.hypot(dx,dy),m=o.r+w.r;if(d<m&&d>0){o.x=w.x+dx/d*m;o.y=w.y+dy/d*m;o.hitWall=true;}}
 }
 o.x=clamp(o.x,WORLD.x+o.r+20,WORLD.x+WORLD.w-o.r-20);o.y=clamp(o.y,WORLD.y+o.r+30,WORLD.y+WORLD.h-o.r-20);
}
// is the straight line from a to b free of walls? (used by bullets and monster eyes)
function blocked(x,y){for(const w of nearby(x,y,1))if(w.w!==undefined&&w.kind!=='water'&&w.kind!=='rail'&&x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h)return true;return false;}

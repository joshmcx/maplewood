/* ================================================================
   ELI VS. GLORD (slim build)
   The game is split into labeled parts:
     TUNE      numbers that are easy to change
     WEAPONS   what each weapon does
     MONSTERS  how tough each monster is
     WORLD     where the roads, houses, creek and school are
     PAINT     how the ground of the world gets drawn
     ELI       moving, swinging, shooting, rolling
     MONSTER BRAINS, GLORD, SCREENS, DRAWING, GAME LOOP
     ART       drawing code for characters (no rules in there)
   ================================================================ */

/* ================= TUNE: the easy-to-change numbers ================= */
const TUNE={
 eliSpeed:175,            // how fast Eli walks
 jogSpeed:1.35, jogAfter:1.4,   // after this many seconds of steady moving he breaks into a jog, this many times as fast
 jogFoe:420,              // no jogging while a monster that's after him is this close
 jogRoll:.25,             // a roll out of a jog goes this much farther, so rolling always beats jogging
 rollSpeed:430,           // how fast a roll moves
 rollTime:.36,            // how long a roll lasts (Eli can't be hurt while rolling)
 rollCost:25,             // stamina for one roll
 stamina:100,             // stamina at level 0 (swings AND rolls use it)
 staminaRefill:60,        // stamina back per second...
 staminaWait:.5,          // ...starting this many seconds after a roll, or as soon as a swing is over
 health:100,              // health at level 0
 juiceBoxes:2,            // how many juice boxes he starts with. The hidden ones and the refills are in juice.js
 juiceHeal:.4, juiceTime:.5,  // one juice heals 40% of his health. Eli stands still this long while drinking
 healLow:.45,             // under this much health, the Heal button glows
  nightLight:{eli:320,lamp:470},                     // how far Eli sees at night, without and with the headlamp. Half of it is fully lit, then it fades
  lowGlow:{under:.3,dim:.15,bright:.55,beat:1.6},   // under 30% health the screen edges glow red: how faint, how bright, and seconds per beat
 leechMost:.12,           // one swing of a slurping weapon gives back 12% of his health at most
 swingBuffer:.25,         // press Swing or Roll this much too early and it still counts
 chargeTime:.45,          // hold Swing this long for a heavy hit
 staminaPerAmmo:40,       // hits worth this much stamina (about 2 or 3 bat hits) put one shot back in the gun
 gunStrength:.6,         // Strength helps guns less than it helps swings (.6 = 60% as much). Dexterity is the stat for guns
 ammoEvery:5,             // and one comes back by itself every 5 seconds. Dexterity and the Faster Pump speed up both (gun.js)
 shotOnBoss:.8,          // the bosses feel a bit less of a shot (.8 = 80%), so the boss fights stay fights
 shotOnBossDrop:.11,     // and the ones above level 5 have thicker skin: a bigger number means shots do less for each level (shotOn in gun.js)
 shotOnGlord:.35,        // Glord feels this much of a shot
 hurtTime:.6,             // after getting hit, Eli can't be hit again for this long
 secondChance:{over:.5,safe:1.5},   // no single hit can knock Eli out while he has at least this part of his health (.5 = half): it leaves him with 1, and nothing can hurt him for this many seconds
 perfectWindow:.2,        // dodge an attack in the first part of a roll for a "Perfect!"
 dayLength:540,           // seconds for a full day and night. A new game gets about 6 minutes of light, then night lasts about 1 minute 40
 toughOut:2.2,            // a monster that is winding up can't be shoved or stopped by a hit with less knockback (kb) than this
 shoveAgain:.15,          // hitting the same monster again right away only shoves it this much, so tapping can't hold it off
 shamStep:230,            // how fast a shambler steps in while it swings, so backing away isn't always enough
 crowd:5, crowdNear:110, packRoom:330,   // a second group only joins a fight if that makes 5 monsters or fewer, or if Eli comes this close. Loners keep this far from packs
 attackers:3,             // how many monsters may attack at the same moment (one more at night). The rest circle and wait
 nightPower:1.3,          // monsters hit this much harder at night
 nightSpeed:1.15,         // and move this much faster
 glordHealth:4800, glordPower:1.9, glordSpeed:70,
 // LEVELS. Every campfire upgrade makes Eli one level higher. Monsters have levels too:
 // level 1 near the treehouse, and one more for every 360 steps away from it (about 25 at the far corner).
 // If Eli's level matches theirs, it's a fair fight. If they're far above him, he should go get more goo.
 safeZone:900, levelEvery:360,
 // the color of the level over a monster's head: its level minus Eli's. Below medium is easy (green),
 // then medium (yellow), hard (red), and from skull on there's no number at all, just a skull
 levelMedium:-1, levelHard:3, levelSkull:10,
 bossHealthPerLevel:.25, bossHealthCurve:.012, bossPowerPerLevel:.24,   // bosses and the Hall Monitor get tougher by their own numbers. The curve makes the late ones keep up with a strong Eli
 monsterHealthPerLevel:.15, monsterPowerPerLevel:.31, monsterGooPerLevel:.3,   // .15 = 15% more for each level. Health grows slowest, so Strength really shows. Goo grows faster than health and power, so tough monsters are worth the risk
 mercyAfter:2, mercyGoo:.25, mercyMax:1,   // falling over and over without an upgrade: from the 2nd fall on, monsters pay 25% more goo per fall, up to double. Buying an upgrade resets it
 bossGoo:900, bossGooGrows:250, glordGoo:8000,   // a boss drops this much, and more for every level he has. Glord drops his own pile
 chestGoo:1.5,   // goo chests hold this many times the number they were placed with, and more in dangerous places, just like monsters
 maxUpgrade:8, upgradeCost:30, upgradeCostGrows:14, upgradeCostCurve:1.5,   // the first upgrade costs 30 goo. After n upgrades the next one costs 30 + 14*n + 1.5*n*n
 weaponCost:{bat:180,blaster:280,stick:340,plunger:280,spread:340,hammer:1000},   // the goo it takes to open the chest with this weapon in it
};
// STATS: what Eli can upgrade at a campfire. Each one can do several things, listed in gives:
// how much ONE level adds. The menu writes its text from this list.
// grows makes every next level add a bit more than the one before (times level x level).
//   health, stamina = points    damage, speed, refill = parts of 1, so .1 = 10%    roll = how much cheaper a roll gets
//   gun = how hard guns hit    fire = how fast they shoot    ammo = how fast ammo comes back
// Vigor, Endurance and Dexterity stop at TUNE.maxUpgrade. Strength has no top, it just keeps getting pricier
const STATS={
 hp:{name:'Vigor',    col:'#ff4d6d',gives:{health:40}},
 st:{name:'Endurance',col:'#3ddc84',gives:{stamina:20,roll:.06}},
 pw:{name:'Strength', col:'#ffc62e',gives:{damage:.3},grows:{damage:.02},noTop:true},
 dx:{name:'Dexterity',col:'#7fd8ff',gives:{speed:.1,refill:.1,gun:.15,fire:.07,ammo:.3}},   // the one for swinging fast AND for playing with the gun
};
// what the menu calls each thing, and the number it shows for it
const percent=n=>Math.round(100+n*100)+'%';
const GIVES={health:['Health',n=>TUNE.health+n],stamina:['Stamina',n=>TUNE.stamina+n],roll:['Roll cost',n=>Math.round(TUNE.rollCost*(1-n))],damage:['Damage',percent],speed:['Swing speed',percent],refill:['Stamina refill',percent],gun:['Gun damage',percent],fire:['Gun speed',percent],ammo:['Ammo refill',percent]};

/* ================= WEAPONS =================
   dmg = damage per hit, cd = seconds between swings, st = stamina per swing,
   range = reach, arc = how wide the swing is, kb = knockback, armor = how much armor one hit cracks,
   wind = pulling back before the hit, act = how long the hit itself takes, step = how far Eli steps in,
   heavy = the hold-to-charge hit,
   leech = how much of the damage comes back to Eli as health (.15 = 15%)

   KEEPING WEAPONS FAIR: stamina refills TUNE.staminaRefill per second, but not during a swing.
   So over a long fight a weapon does   dmg / (cd + st/60)   damage every second.
   The bat, stick and hammer all come out near 26. The broom is about 15, because it's a broom.
   The plunger is about 19: it hits softer because it also heals him.
   If you change dmg, cd or st, do that sum again. (For heavy hits, add .33 to cd for the charging.) */
const MELEE={
 broom: {name:'Broken Broom',short:'Broom', job:'Better than nothing. Barely.',
  dmg:9, cd:.38,range:56,arc:1.9,st:14,kb:.8,armor:1,len:34,wind:.05,act:.12,step:10,trail:'255,236,190',
  heavy:{dmg:22,cd:.5,arc:2.4,st:31}},
 bat:   {name:'Nail Bat',short:'Bat', job:'All-rounder. Every 3rd swing in a row is a spin.',
  dmg:18,cd:.42,range:62,arc:2.1,st:16,kb:1,  armor:2,len:37,wind:.06,act:.13,step:14,trail:'255,255,255',combo:true,
  heavy:{dmg:42,cd:.55,arc:2.7,st:33,kb:2.2}},
 stick: {name:'Hockey Stick',short:'Stick',job:'Longest reach and quick, small hits. Hold for a huge sweep that shoves everyone back',
  dmg:13,cd:.3, range:92,arc:1.7,st:12,kb:1.7,armor:1,len:48,wind:.05,act:.11,step:6,trail:'170,225,255',
  heavy:{dmg:34,cd:.5,arc:3.3,st:31,kb:3.5}},
 plunger:{name:'Super Plunger',short:'Plunger',job:'Softer hits, but every one slurps health back out of the monster. Hold for a mega slurp',
  dmg:14,cd:.46,range:60,arc:1.9,st:17,kb:1,  armor:1,len:39,wind:.06,act:.13,step:14,trail:'255,170,190',leech:.15,
  heavy:{dmg:31,cd:.6,arc:2.4,st:32,kb:1.8,leech:.3},
  // there are two in the game: the farmhouse chest and the Hall Monitor's last round. The second one Eli gets makes it golden: one free weapon level (weaponup.js) and more slurping
  plus:{job:'Two plungers in one. Slurps more health back',leech:.18,leechMost:.13,heavy:{leech:.34}}},
 hammer:{name:'Sledgehammer',short:'Hammer',job:'Slow, huge slams that crack armor. You can\'t roll mid-slam',
  dmg:36,cd:.85,range:62,arc:1.7,st:32,kb:2.1,armor:5,len:40,wind:.17,act:.13,step:18,trail:'255,214,140',commit:true,slam:true,
  heavy:{dmg:63,cd:1,st:50,pound:90,kb:3.8}},  // pound = Eli jumps and hits all around him when he lands
};
const RANGED={
 none:   {name:'No blaster',short:'None',job:'',max:0},
 // (it's still called blaster in here, so older saved games keep working)
 blaster:{name:'Goozooka',short:'Goo',job:'Long range. Shoots big blobs that splat on everyone near the monster you hit',dmg:60,cd:.55,col:'#8dff5a',max:10,speed:640,life:.95,shots:1,splat:{r:44,k:.4}},   // splat: r = how wide, k = how much of the damage the others get
 spread: {name:'Spread Shot',short:'Spread',job:'Five shots at once. Up close they all hit and blast monsters back',dmg:25,cd:.5,col:'#ffcf3b',max:6,speed:640,life:.5,shots:5,fan:.3,kb:1.4},
};

/* ================= MONSTERS =================
   hp = health, spd = speed, dmg = how hard it hits, goo = goo dropped,
   see = how close Eli has to be before it notices him */
const ETYPES={
 sham: {name:'Shambler',r:18,hp:60,spd:55, dmg:22,goo:30,see:300,reach:36,wind:.55},
 crit: {name:'Vine critter',r:10,hp:18,spd:120,dmg:12,goo:16,see:260,wind:.6},
 spit: {name:'Spitter',r:14,hp:30,spd:40, dmg:10,goo:26,see:340,wind:.7},
 armor:{name:'Helmet shambler',r:19,hp:60,spd:50, dmg:26,goo:46,see:300,reach:38,wind:.6,armor:10},
 // the tricky ones. How they think is in monsters.js
 mow:  {name:'Mowbeast',  r:20,hp:85,spd:60, dmg:24,goo:46,see:380,wind:.85},
 jelly:{name:'Wobbler',   r:21,hp:75,spd:66, dmg:20,goo:20,see:300,wind:.65},
 mini: {name:'Little Wobbler',r:10,hp:18,spd:105,dmg:9,goo:6,see:320,wind:.5},
 horn: {name:'Hollerhorn',r:14,hp:36,spd:62, dmg:0, goo:30,see:400,wind:1.1},
 bones:{name:'Rattlebones',r:15,hp:60,spd:82, dmg:24,goo:40,see:310,wind:.5},   // falls apart, then gets back up: bones.js
 // the tricksters: tricksters.js
 mail: {name:'Mailbiter', r:15,hp:58,spd:84, dmg:24,goo:44,see:300,wind:.62},
 boo:  {name:'Peekaboo',  r:14,hp:54,spd:126,dmg:25,goo:40,see:320,wind:.6},
 fizz: {name:'Fizzpop',   r:12,hp:20,spd:138,dmg:27,goo:24,see:330,wind:.8},
};

/* ================================================================
   WHAT'S NEW: a few light notes about what changed in the game
   ================================================================ */
// EVERY update that goes live gets a line here: n goes up by one, and 1 to 6 things of about 36 letters.
// Say what to look for, never where it is or how to beat it: finding out is the game. No names of real people, besides Eli.
// Two places show them. The "new version" box (update.js) reads news.json from the website, which build.py writes from this list.
// And when Eli starts the new version, a card shows whatever he hasn't read, counted from the last release he played (SAVEKEY-rel).
const RELEASES=[
 {n:1,items:['The very first version']},
 {n:2,items:['Every region has its own boss now','There is a seaside, if you walk far enough','The Goozooka is out there somewhere','Somebody is hunting you. Got a hall pass?','Sneak past monsters that can\'t see you','Weapons go up to +3 at a campfire']},
 {n:3,items:['Climb up into your treehouse and build','Friends are out there, stuck in vines','Sound! And every boss has its own song','Gold sparkles float to unlit campfires','Beat Glord? Somebody wants a rematch','Save a copy of your game with Backup']},
 {n:4,items:['The game tells you what\'s new, like this']},
 {n:5,items:['Kssht! Somebody is on your walkie-talkie','Shh. Monsters talk when nobody is looking','Some monsters go for walks now','The town remembers what you did','Glord has a surprise for round two','Tap the map to make it big']},
 {n:6,items:['Glord\'s health bar is out of the way']},
 {n:7,items:['Watch your step out there','Monsters never watch theirs']},
 {n:8,items:['Your first quest! Listen for Jun','A list under the clock keeps track','Somebody out there goes "boing"']},
 {n:9,items:['Three new kinds of monster moved in','Is that mailbox looking at you?','Don\'t turn your back on the laundry','Somebody shook the soda cans']},
 {n:10,items:['Old bosses are waking up again','Each one learned something new','Follow the purple smoke, if you dare']},
 {n:11,items:['A crow with a red scarf wants company','Jun\'s meter is picking something up','The travel list tells you more now']},
 {n:12,items:['Every part of town has its own music','The bosses sound a lot scarier now','Stand still for a second and listen']},
 {n:13,items:['The swirl changed its color','Rats. Really, really big rats','A city with a very hungry robot','For strong Elis only']},
];
const NEWS={
 box:4,        // how many the "new version" box shows
 card:8,       // how many the card shows
 firstSeen:2,  // a save from before this list existed counts as played up to this release
};
const RELEASE=RELEASES[RELEASES.length-1].n;
let newsRead=0;try{newsRead=+localStorage.getItem(SAVEKEY+'-rel')||0;}catch(e){}
// everything after release n, the newest first
const newsSince=(list,n)=>list.filter(r=>r.n>n).sort((a,b)=>b.n-a.n).flatMap(r=>r.items);
function newsSeen(n=RELEASE){newsRead=Math.max(n,newsRead);try{localStorage.setItem(SAVEKEY+'-rel',String(newsRead));}catch(e){}}
function newsFill(ul,items,most){
 const li=t=>{const e=document.createElement('li');e.textContent=t;return e;},more=items.length-most;
 ul.replaceChildren(...items.slice(0,most).map(li),...(more>0?[li(`And ${more} more`)]:[]));
}
// the card. The game waits behind it (phase 'news')
function openNews(items){phase='news';joy=null;newsFill($('newsList'),items,NEWS.card);show('ovNews');$('ovNews').scrollTop=0;}
function closeNews(){
 if(phase!=='news')return;
 newsSeen();phase='play';show(null);P.iT=Math.max(P.iT,.8);for(const k in hold)hold[k]=false;for(const k in act)act[k]=false;
}
$('newsOk').addEventListener('click',closeNews);
addEventListener('keydown',e=>{if(phase==='news'&&!e.repeat&&['Escape','Enter','Space'].includes(e.code)){e.preventDefault();closeNews();}});
// runs after the Start button's own work in 6-ui.js. Somebody new has nothing to catch up on
$('start').addEventListener('click',()=>{
 const items=hasSave?newsSince(RELEASES,newsRead||NEWS.firstSeen):[];
 if(items.length)openNews(items);else newsSeen();
});

/* ================================================================
   MONSTERS TALK TOO: when nobody has noticed Eli, he can hear what the monsters say to each other.
   They have hobbies, plans and opinions, and word gets around about what Eli did.
   Two of a group talk: the first one says something, and a friend answers. They stop when they see him.
     chat(who, when, 'what the first one says', 'what the other one says')
   who = the kinds that can start it ('' = anybody). It's only talk, it changes nothing in a fight.
   ================================================================ */
const GOSSIP={
 near:[100,430],       // how far away they are when Eli can hear them (from, to)
 every:[7,13],         // seconds between two chats (from, to)
 answer:2.1,           // the friend answers after this many seconds
 stay:2.6,             // how long the words stay up
 remember:14,          // this many other chats come first before one is heard again
};
const CHATS=[],chat=(who,when,a,b)=>CHATS.push({who:who?who.split(' '):null,when:when||(()=>true),special:!!(who||when),a,b});
/* ---------- what everybody talks about ---------- */
chat('',null,'Do we work weekends?','What is a weekend?');
chat('',null,'I found a sock.','Just one? Classic.');
chat('',null,'What are we guarding?','I thought YOU knew.');
chat('',null,'I had a dream I was a lamp.','Living the dream.');
chat('',null,'Is this my good side?','You have a good side?');
chat('',null,'Somebody left a sandwich.','Somebody left HALF a sandwich.');
chat('',null,'I miss the Gloom.','Your mom still calls every day.');
chat('',null,'What does "yard sale" mean?','They sell the yard, I guess.');
chat('',null,'I waved at a scarecrow.','Did he wave back?');
chat('',null,'These humans had SO many forks.','What is a fork?');
chat('',null,'I am going to learn piano.','With those hands?');
chat('',null,'I spy something purple.','Everything is purple.');
/* ---------- one kind at a time ---------- */
chat('sham armor',null,'My feet hurt.','You have feet?!');
chat('sham armor',null,'Left foot. Then right foot.','Slow down, show-off.');
chat('armor',null,'This is a helmet.','It says TRASH on it.');
chat('crit',null,'Wiggle wiggle!','Wiggle wiggle wiggle!');
chat('crit',null,'I bit a garden hose.','Did you win?');
chat('spit',null,'Ptoo! New record.','You hit the mailbox again.');
chat('jelly',null,'I ate a sock.','What flavor?');
chat('jelly',null,'Do I look like a grape?','A very nice grape.');
chat('mow',null,'Vrrr. Grass. Yum.','Save some for me.');
chat('horn',null,'HELLO!!!','I am right here, Kevin.');
chat('bones',null,'I lost my elbow.','You are holding it.');
chat('bones',null,'Knock knock.','Those are my knees.');
chat('mail',null,'Act natural.','I AM a mailbox.');
chat('mail',null,'Any mail for me?','Only bills.');
chat('boo',null,'Stop looking at me.','You stop first.');
chat('boo',null,'Who picked these flowers?','It is a floral print. Classy.');
chat('fizz',null,'Don\'t shake me.','I am ALREADY shaken.');
/* ---------- the time of day ---------- */
chat('',()=>night(),'It is past my bedtime.','You sleep in a bush.');
chat('',()=>night(),'I am scared of the dark.','WE are the dark.');
chat('',()=>SAVE.clock>.6&&SAVE.clock<.76,'Nice sunset.','Don\'t get mushy.');
/* ---------- the part of town ---------- */
chat('',()=>hereIs('Honeydew Farms'),'That cow is staring.','She was here first.');
chat('',()=>hereIs('Whisper Woods'),'Did that tree say something?','Be polite. Whisper back.');
chat('',()=>hereIs('Downtown'),'I got a parking ticket.','You don\'t have a car.');
chat('',()=>hereIs('Barnacle Bay'),'There is sand in my everything.','That is the beach for you.');
chat('',()=>hereIs('The Gloomlands'),'Home sweet home.','It smells like home, too.');
chat('',()=>hereIs('Old Town'),'Nice little street.','Bad service at the lemonade stand.');
/* ---------- news about Eli ---------- */
chat('',()=>!did('glordBeaten')&&!beat1('stan'),'Is there still a kid here?','No. They all took the bus.');
chat('',()=>beat1('stan')&&!did('glordBeaten'),'A KID beat Slowpoke Stan?','I heard he used a stick.');
chat('',()=>beat1('mama'),'Mama Wobble says hi.','She is a puddle!');
chat('',()=>beat1('rusty'),'Who mows the wheat now?','Not it.');
chat('',()=>beat1('bogey'),'Golf is canceled.','Finally.');
chat('',()=>beat1('echo'),'It is so quiet since Echo left.','...since Echo left.');
chat('',()=>beat1('claw'),'Clawdia lost her bucket.','I would cry too.');
chat('',()=>eliLevel()>=15,'How strong is that kid?','Let\'s not find out.');
chat('',()=>SAVE.cats.momo,'Did you see that round cat?','I thought it was the moon.');
chat('',()=>(SAVE.flags.monitorWins||0)>0,'The hall monitor is in a bad mood.','He gave ME a detention.');
chat('',()=>did('glordBeaten'),'So who is king now?','I nominate the cow.');
chat('',()=>did('glordBeaten'),'Glord still owes me a trophy.','Glord owes everybody a trophy.');
/* ---------- the Fallen City ---------- */
chat('rat',null,'I am the king.','You were king YESTERDAY.');
chat('rat',null,'Pizza?','Pizza.');
chat('bat',null,'I sleep upside down.','I sleep on Kevin.');
chat('golem',null,'I used to be a sidewalk.','I used to be a parking lot. Fancy.');
chat('golem',null,'Somebody stepped on me once.','That was your whole job.');
chat('',()=>hereIs(CITY.name)&&!did('krankBeaten'),'Did you feel that?','He is having lunch again.');
chat('',()=>hereIs(CITY.name)&&!did('krankBeaten'),'I parked my car right here.','Oh no. Oh, buddy.');
chat('',()=>hereIs(CITY.name)&&did('krankBeaten'),'It is safe to park again.','I never learned how to drive.');
/* ---------- groups that are out for a walk (roam.js) ---------- */
const WALKCHATS=[['Are we there yet?','No.'],['Where are we going?','For a walk.'],['We passed this tree already.','It is a nice tree.'],['Wait for me!','You have the short legs.'],['Is this a parade?','It is now.']].map(([a,b])=>({a,b}));

/* ---------- how it works ---------- */
let gossipT=4,gossipBack=null,heard=[];
const calmMonster=e=>!e.dead&&!e.champ&&!e.minion&&!e.baby&&!e.brain&&e.state==='idle'&&!(e.notice>.05)&&!(e.stareT>0);
const muttered=(e,txt)=>texts.push({x:e.x,y:e.y-e.r-34,txt,col:'#dcc8ff',t:GOSSIP.stay,long:true,size:13});
function updGossip(dt){
 if(phase!=='play'||homeIn)return;
 if(gossipBack&&(gossipBack.t-=dt)<=0){const{e,b}=gossipBack;gossipBack=null;if(calmMonster(e))muttered(e,b);}
 if((gossipT-=dt)>0)return;gossipT=1;                               // nobody there? Look again in a second
 if(B.active||enemies.some(afterEli))return;
 const[a,z]=GOSSIP.near,can=enemies.filter(e=>{const d=Math.hypot(e.x-P.x,e.y-P.y);return d>a&&d<z&&calmMonster(e)&&onScreen(e.x,e.y-40,-40);});
 const pairs=[];for(const e of can)for(const f of can)if(e!==f&&sameGroup(e,f)&&Math.hypot(e.x-f.x,e.y-f.y)<190)pairs.push([e,f]);if(!pairs.length)return;
 const[e,f]=pairs[Math.floor(Math.random()*pairs.length)],walking=roamers.some(g=>g.wait<=0&&g.list.includes(e));
 const list=(walking&&Math.random()<.6?WALKCHATS:CHATS.filter(c=>(!c.who||c.who.includes(e.type)&&c.who.includes(f.type))&&c.when())).filter(c=>!heard.includes(c));if(!list.length){heard=heard.slice(4);return;}
 // news and special chats are rarer in the list, so they get three tickets each
 const lots=list.flatMap(c=>c.special?[c,c,c]:[c]),c=lots[Math.floor(Math.random()*lots.length)];
 heard.push(c);heard=heard.slice(-GOSSIP.remember);muttered(e,c.a);gossipBack={e:f,b:c.b,t:GOSSIP.answer};
 gossipT=GOSSIP.every[0]+Math.random()*(GOSSIP.every[1]-GOSSIP.every[0]);
}

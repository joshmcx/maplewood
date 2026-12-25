/* ================================================================
   THE WALKIE-TALKIE: Maya, Jun and Dev are out there too, and sometimes Eli hears them.
   When he lights a campfire or gets up from one, his walkie-talkie crackles and they talk for a moment.
   They talk about what he did, where he is, what time it is, or just about sandwiches.
   He can't talk back: Jun borrowed a part of his. Nobody says where to go or how to win.
   Every talk is heard once. The first one in the list that fits is next, so put the important ones on top.
     talk('name', () => when it fits, 'M: what Maya says', 'J: what Jun says', 'D: what Dev says')
   Want your own? Copy a line and change the words.
   ================================================================ */
const RADIO={
 pause:45,             // at least this many seconds between two talks
 start:1.6,            // the crackle comes this long after he gets up
 line:1.5, letter:.052,// how long a line stays: this many seconds, and a bit more for every letter
};
const TALKERS={M:['Maya','#ffb347'],J:['Jun','#7fd8ff'],D:['Dev','#b6ff3b']},TALKS=[];
const talk=(id,when,...lines)=>TALKS.push({id,when,lines:lines.map(l=>[l[0],l.slice(3)])});
const did=k=>!!SAVE.flags[k],beat1=id=>did(id+'Beaten'),inPart=n=>did('been '+n),hereIs=n=>AREANOW()===n;
// which big part of town Eli is in right now
const AREANOW=()=>inCity(P)?CITY.name:P.y>4800?'Barnacle Bay':P.y<0&&P.x<4800?'Whisper Woods':P.y>2400?(P.x<4800?'Honeydew Farms':'Downtown'):P.y<0||P.x>7200?'The Gloomlands':'Old Town';

/* ---------- the very first one ---------- */
talk('hello',()=>true,'J: Kssht! Eli? ELI! I hid a walkie-talkie in your backpack. Surprise!','D: Say something, Eli!','J: He can\'t. I needed his talk button for the antenna.','M: Jun. Seriously?');
/* ---------- about what he did ---------- */
talk('glord',()=>did('glordBeaten'),'D: The purple light over the school went OUT.','M: He did it. Eli really did it.','D: I am crying. It is the onions. I am eating onions.','J: Eli, when we find you, you get your button back. Promise.');
talk('stan',()=>beat1('stan'),'J: The needle jumped! Something huge fell over on Pine Street.','D: Was it Eli?','M: Eli doesn\'t fall that loud.');
talk('mama',()=>beat1('mama'),'M: Listen. The woods stopped wobbling.','D: Woods can wobble?!','M: Not anymore.');
talk('rusty',()=>beat1('rusty'),'J: That old mower on the farms went quiet. I miss the engine a little.','M: It had teeth, Jun.','J: Great engine, though.');
talk('bogey',()=>beat1('bogey'),'D: Somebody downtown just yelled "FORE!" and then "OW!"','M: Go, Eli.');
talk('echo',()=>beat1('echo'),'D: Hello! ...Huh. Nobody said it back.','J: The echo is gone?','D: Eli beat an ECHO. How do you even do that?');
talk('claw',()=>beat1('claw'),'J: I can hear seagulls again. They sound really happy.','D: Somebody dropped fries.','M: Somebody dropped a giant crab, I think.');
talk('stan2',()=>beat1('stan2'),'J: Pine Street again! The needle went all the way around!','D: That guy got UP?','M: And now he is down again. Sleep tight, big guy.');
talk('mama2',()=>beat1('mama2'),'M: The woods burped. The whole WOODS.','D: Excuse you, woods.','J: Then the needle dropped to zero. Nice one, Eli.');
talk('rusty2',()=>beat1('rusty2'),'J: That engine was a V8! In a LAWNMOWER!','M: Was, Jun?','J: Was. There is a wheel rolling past our window.');
talk('bogey2',()=>beat1('bogey2'),'D: A golf ball just rolled down the street. It was as big as the car.','M: Which car?','D: There was a car.');
talk('claw2',()=>beat1('claw2'),'M: The lighthouse was on last night. Nobody lives there.','J: And now it is off.','D: Good night, lighthouse crab.');
talk('echo2',()=>beat1('echo2'),'D: Hello? Hello? Hello?','J: Dev, that was you all three times.','D: I know. I am just checking.');
talk('monitor',()=>(SAVE.flags.monitorWins||0)>0,'D: Do you guys ever hear whistling?','M: That\'s the hall monitor. He wrote me up for breathing.','D: I hope Eli has a hall pass.');
talk('twocats',()=>SAVE.cats.minmin&&SAVE.cats.momo,'D: I hear purring. Two purrs. One is VERY deep.','M: He found both cats!','D: Momo, if you can hear me, I still have half a tuna sandwich.');
talk('onecat',()=>SAVE.cats.minmin||SAVE.cats.momo,'J: Shh. Is that... purring?','M: He found a cat! Eli found a cat!','D: Scratch behind the ears for me.');
talk('friend',()=>Object.keys(SAVE.flags).some(k=>k.startsWith('friend ')),'M: There is a light on in Eli\'s treehouse. I can see it with the telescope.','D: And somebody is dancing in there. It is not Eli.','J: He has ROOMMATES?');
talk('falls',()=>SAVE.deaths>=3,'M: Eli? If you got gooed again, that is okay. I got gooed four times.','D: Eleven!','J: Dev, you counted the time you fell in soup.');
talk('strong',()=>eliLevel()>=12,'J: My meter says there is something really strong walking around out there.','M: A monster?','J: No. I think it is Eli.');
talk('krank',()=>did('krankBeaten'),'J: Whoa. My meter just broke. It says NINE HUNDRED CARS.','D: Is that a lot?','M: Eli, what are you DOING over there?');
talk('city1',()=>hereIs(CITY.name),'J: Eli? You sound super far away.','M: Where IS he?','D: I hear pigeons. And a very big tummy rumble.');
talk('city2',()=>hereIs(CITY.name)&&did('radio city1'),'M: There is a city on the back of my map. I thought it was a coffee stain.','D: Does it have pizza?','M: Not anymore.');
/* ---------- the time of day ---------- */
talk('night',()=>night(),'D: It\'s dark. Is it okay if we just keep talking?','M: Sure. What do you want to talk about?','D: Not the dark.');
talk('sunset',()=>SAVE.clock>.6&&SAVE.clock<.76,'M: Look at that sky. It is almost pretty when it\'s orange.','J: The purple part ruins it.','D: The purple part looks like jam.');
talk('night2',()=>night()&&did('radio night'),'D: Who wants a scary story? Once, there was a boy who ran out of snacks.','J: And then?','D: That\'s it. That\'s the story.');
/* ---------- the part of town he's in ---------- */
talk('bay1',()=>hereIs('Barnacle Bay'),'D: I smell the sea! We never go to the sea.','M: You smell your sock, Dev.','D: Same thing.');
talk('gloom1',()=>hereIs('The Gloomlands'),'J: Rule one out here: if the ground is soft, say sorry.','D: I said sorry. It said "no problem."');
talk('gloom2',()=>did('gloomNote'),'M: Somebody answered us. A grown-up voice, very far away.','J: It said "hold on." Then the battery died.','M: So we are holding on. You too, Eli.');
talk('town1',()=>hereIs('Downtown'),'D: Remember when your mom took us downtown and I got lost in the shoe store?','M: You were hiding. You wanted to live there.','D: They had a couch.');
talk('town2',()=>hereIs('Downtown')&&did('radio town1'),'J: Every clock downtown says 6:13. I checked nine of them.','M: So it is always almost dinner.','D: That is the worst thing you ever said.');
talk('farm1',()=>hereIs('Honeydew Farms'),'M: The fair was supposed to open the day after it happened.','D: I had a coupon for a corn dog. I still have it.','J: When this is over, we go. All four of us.');
talk('farm2',()=>hereIs('Honeydew Farms')&&did('radio farm1'),'D: A cow looked at me today.','J: And?','D: I think she knows things.');
talk('woods1',()=>hereIs('Whisper Woods'),'M: The trees whisper, but I wrote down what they say. It\'s mostly "leaf."','D: Leave?','M: LEAF, Dev.');
talk('woods2',()=>hereIs('Whisper Woods')&&did('radio woods1'),'J: We camped in the woods. Dev snored so loud, a monster knocked to complain.','D: He was very polite about it.');
talk('old1',()=>hereIs('Old Town'),'M: It\'s weird. I keep waiting for somebody\'s mom to yell "dinner."','D: DINNER!','M: ...Thanks, Dev.');
talk('old2',()=>hereIs('Old Town')&&did('radio old1'),'J: I left my night-light on at home. You can see it from the street.','D: You have a night-light?','J: It\'s a ROBOT that is also a light.');
/* ---------- just talking ---------- */
talk('bus',()=>true,'M: We ran after that bus for two whole blocks.','D: I ran one block. Then I waved.','J: Driver Pat waved back. Driver Pat looked really sad.');
talk('club',()=>true,'M: I vote we save Eli\'s seat in the club. All in favor?','J: Aye.','D: Aye. Can I put my feet on it until he is back?');
talk('name',()=>true,'D: What if the monsters are scared of US?','J: You did scream at that mushroom.','D: It started it.');
talk('list',()=>true,'M: Things we have: one rope, two flashlights, a map.','D: And eleven crackers.','M: We had twenty.','D: And eleven crackers.');
talk('home',()=>true,'D: What is the first thing you do when everybody is back?','M: Hug my brother. Then deny it.','J: Shower.','D: Yes. Jun first.');
talk('sing',()=>true,'D: Knock knock.','J: We don\'t have a door.','D: That makes this one really hard.');
talk('stars',()=>true,'J: I named a star after each of us.','M: Which one is Eli\'s?','J: The one that keeps moving.','M: Jun, that\'s... actually, yes. That\'s Eli.');

/* ---------- how it works ---------- */
let radioWait=0,radioGap=0,radioNow=null;     // seconds until it crackles, seconds until the next talk may come, and the talk that's going on
const nextTalk=()=>TALKS.find(t=>!did('radio '+t.id)&&t.when());
function radioSoon(){if(radioGap<=0&&!radioNow)radioWait=RADIO.start;}
function radioLine(){
 const[who,text]=radioNow.talk.lines[radioNow.i],[name,col]=TALKERS[who],b=$('radio');radioNow.t=RADIO.line+text.length*RADIO.letter;
 b.querySelector('b').textContent=name;b.querySelector('b').style.background=col;b.querySelector('span').textContent=text;b.classList.add('on');sfx('radio',radioNow.i?.5:1);
}
function radioOff(){radioNow=null;radioWait=0;$('radio').classList.remove('on');}
const radioBusy=()=>B.active&&!B.dead||hunted()||enemies.some(afterEli);     // no chatting in a fight
function updRadio(dt){
 radioGap-=dt;
 if(radioNow){
  if(radioBusy()||noteAt){radioOff();return;}                               // cut off. He gets to hear all of it another time
  if((radioNow.t-=dt)>0)return;
  if(++radioNow.i<radioNow.talk.lines.length){radioLine();return;}
  {const t=radioNow.talk;SAVE.flags['radio '+t.id]=1;radioGap=RADIO.pause;radioOff();if(t.done)t.done();}return;   // a quest starts once they're done talking: quests.js
 }
 if(radioWait<=0)return;
 if(radioBusy()){radioWait=RADIO.start;return;}                              // they wait until the fight is over
 if(banner.t>.4||noteAt)return;                                             // wait until the words on the screen are gone
 if((radioWait-=dt)>0)return;
 const t=nextTalk();if(t){radioNow={talk:t,i:0,t:0};radioLine();}
}
// up in the treehouse, on the pause screen and when Eli falls the walkie-talkie is quiet
function hushRadio(){if(radioNow&&(phase==='dead'||phase==='crawl'||phase==='title'||phase==='win'||homeIn))radioOff();$('radio').classList.toggle('wait',phase!=='play');}

/* ================================================================
   SOUND: every noise in the game starts here.
     sfx('hit')        plays a sound
     sfx('hit',.5)     the same, at half the loudness
     sfx('hit',1,.7)   the same, slower and deeper
   Fighting uses real recordings: clips.js says what there is. Every sound has a few versions that take turns.
   Everything else (goo, chests, winning) is made out of plain waves, in the list below.
   The music and the background sounds are in music.js. The songs in songs.js only play for a boss whose music can't be fetched.
   Which boss Eli is fighting is decided by songNow(), further down.
   ================================================================ */
/* Each sound is a list of parts that play together:
     [wave, from, to, seconds, loud, wait]
   wave = sine (soft), triangle (hollow), square (buzzy), sawtooth (rough), or hiss (like wind)
   from, to = how high it starts and ends (100 is a rumble, 1000 a whistle, 4000 a sizzle)
   wait = seconds before this part starts. Leave it out for right away. */
const SOUNDS={
 chime:  [['sine',1175,1170,.35,.2],['sine',1760,1755,.25,.1]],                   // Echo Echo's crystals
 whistle:[['square',2350,2450,.09,.1],['square',2300,2450,.28,.11,.12]],         // the Hall Monitor is coming
 slurp:  [['sine',300,900,.12,.2],['sine',350,1000,.12,.2,.17],['sine',400,1200,.14,.2,.34]],
 goo:    [['sine',520,820,.07,.2],['sine',780,1180,.08,.16,.06]],
 chest:  [['triangle',523,523,.1,.3],['triangle',659,659,.1,.3,.08],['triangle',784,784,.1,.3,.16],['triangle',1047,1047,.3,.3,.24]],
 fire:   [['hiss',300,1400,.45,.4],['triangle',392,392,.2,.22,.15],['triangle',587,587,.4,.22,.3]],
 rest:   [['triangle',392,392,.3,.22],['triangle',494,494,.3,.22,.15],['triangle',587,587,.6,.22,.3]],
 up:     [['square',523,523,.07,.13],['square',784,784,.07,.13,.07],['square',1047,1047,.22,.13,.14]],
 solve:  [['triangle',587,587,.12,.28],['triangle',740,740,.12,.28,.12],['triangle',880,880,.12,.28,.24],['triangle',1175,1175,.5,.28,.36]],
 tada:   [['square',523,523,.11,.15],['square',523,523,.11,.15,.14],['square',523,523,.11,.15,.28],['square',784,784,.6,.15,.42],['triangle',659,659,.6,.28,.42]],
 fell1: [['triangle',494,494,.5,.26],['triangle',784,784,.7,.28,.1],['sine',98,96,.5,.35]],
 felled: [['triangle',392,392,1.3,.3],['triangle',494,494,1.3,.26,.12],['triangle',587,587,1.3,.26,.24],['triangle',784,784,1.7,.34,.36],['sine',98,96,1.6,.5]],
 fall:   [['triangle',440,415,.22,.32],['triangle',370,349,.22,.32,.22],['triangle',311,233,.6,.32,.44]],
 crawl:  [['triangle',330,220,.3,.3],['sine',90,70,.12,.6,.35],['sine',90,70,.12,.5,.55]],
 caw:    [['sawtooth',820,560,.13,.09],['hiss',1700,1100,.13,.1],['sawtooth',780,500,.17,.09,.2],['hiss',1600,1000,.17,.1,.2]],   // the crow with the scarf
 radio:  [['hiss',2600,1500,.13,.16],['hiss',1200,2400,.07,.12,.15],['square',1250,1250,.05,.035,.2]],   // the walkie-talkie
 boing:  [['triangle',170,520,.12,.22],['triangle',480,240,.1,.12,.12]],                 // the shambler on a spring
 squeak: [['square',900,1500,.06,.06],['square',1300,1000,.07,.06,.08]],                 // the raccoon
 tap:    [['triangle',660,880,.05,.3]],
};
const LOUD={effects:1.5,clips:.8,music:.35,paused:.35};   // paused = how much of the music is left on the pause screen
/* ---------- fighting: every weapon sounds different ---------- */
// swing, hit = how fast its swish and its hits play (below 1 is deeper), on = what else you hear when it lands, and how fast and loud that is
const WEAPONSOUND={
 broom:  {swing:1.15,hit:1.12,on:['straw',1,1]},
 bat:    {swing:1,   hit:1,   on:['wood',.95,.8]},
 stick:  {swing:1.22,hit:1.06,on:['wood',1.3,.8]},
 plunger:{swing:.95, hit:1.02,on:['rubber',1,1]},
 hammer: {swing:.78, hit:.82, on:['clang',.6,.4]},
};
const swish=S=>sfx(S.heavy||S.slam||S.spin||S.foe?'heavy':'swing',1,WEAPONSOUND[P.melee].swing*(S.foe?.8:1));
const justCrit=()=>!!SND&&SND.ac.currentTime-(lastAt.crit??-9)<.15;   // a critical hit is so big that nothing else should get in its way
// something got hit. small = by a shot or a cat
function thwack(small,big){
 if(justCrit())return;if(small){sfx('hit',.55,1.15);return;}
 const w=WEAPONSOUND[P.melee],[on,speed,loud]=w.on;sfx(big?'bigHit':'hit',1,w.hit);sfx(on,loud,speed*(big?.85:1));
}
const REST={swing:.05,hit:.04,wood:.05,straw:.05,rubber:.05,bigHit:.05,thump:.07,pop:.05,goo:.07,spit:.12,splat:.06,chime:.09,clang:.06};   // the same sound never plays again sooner than this many seconds

/* ---------- the switch: on, fx (no music) or off ---------- */
const SOUNDKEY='eli-vs-glord-sound';
let soundMode='on';try{const s=localStorage.getItem(SOUNDKEY);if(s==='fx'||s==='off')soundMode=s;}catch(e){}
function showSoundMode(){
 document.querySelectorAll('[data-snd]').forEach(b=>{const on=b.dataset.snd===soundMode;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);});
}
function setSound(m){
 soundMode=m;try{localStorage.setItem(SOUNDKEY,m);}catch(e){}showSoundMode();
 if(m==='off'){stopSong(.05);if(SND)SND.ac.suspend().catch(()=>{});}else wakeSound();
}

/* ---------- the sound machine ---------- */
let SND=null,playing=0,tapped={real:0,heard:-1};const lastAt={};
// builds it: effects and music each have their own volume, and a limiter keeps a big fight from getting too loud
function makeSound(ac){
 const lim=ac.createDynamicsCompressor(),all=ac.createGain(),fx=ac.createGain(),music=ac.createGain(),tapes=ac.createGain(),hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=hiss.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 lim.threshold.value=-9;lim.ratio.value=10;lim.attack.value=.004;lim.release.value=.12;fx.gain.value=LOUD.effects;music.gain.value=LOUD.music;fx.connect(lim);music.connect(lim);tapes.connect(lim);all.gain.value=.68;lim.connect(all);all.connect(ac.destination);
 return {ac,fx,music,tapes,hiss};
}
// unpacks the recordings. They sit in one long clip, and a click at the start shows where it really begins
async function loadClips(S){
 const raw=Uint8Array.from(atob(CLIPDATA),c=>c.charCodeAt(0)).buffer;
 const b=await new Promise((yes,no)=>{const p=S.ac.decodeAudioData(raw,yes,no);if(p)p.catch(no);}),d=b.getChannelData(0);
 let i=0;while(i<d.length&&Math.abs(d[i])<.25)i++;if(i<b.sampleRate){S.zero=i/b.sampleRate;S.clips=b;}
}
// phones only allow sound after a tap, and turn it off again after a phone call. So every tap checks if it's awake
function wakeSound(){
 if(soundMode==='off')return;
 try{
  // some iPhones say the sound is running after a call, but its clock stands still. Then build a new one
  const real=performance.now();
  if(SND&&SND.ac.state==='running'&&real-tapped.real>1000){if(SND.ac.currentTime===tapped.heard){SND.ac.close().catch(()=>{});SND=song=null;playing=0;for(const k in lastAt)delete lastAt[k];}tapped={real,heard:SND?SND.ac.currentTime:-1};}
  if(!SND){
   if(navigator.audioSession)navigator.audioSession.type='ambient';   // iPhone: stays quiet when the phone is on silent, and doesn't stop other music
   SND=makeSound(new(window.AudioContext||window.webkitAudioContext)());loadClips(SND).catch(()=>{});
  }
  if(SND.ac.state!=='running')SND.ac.resume().catch(()=>{});
 }catch(e){}   // no sound here. The game works without it
}
const soundOn=()=>SND&&soundMode!=='off'&&SND.ac.state==='running';
for(const t of['touchend','pointerup','click','keydown'])addEventListener(t,wakeSound,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!SND)return;if(document.hidden)SND.ac.suspend().catch(()=>{});else wakeSound();});

// plays one wave, or a bit of hiss, that starts at the time at and dies away
function wave(S,out,kind,from,to,secs,loud,at,soft){
 const ac=S.ac,g=ac.createGain();let o;
 if(kind==='hiss'){
  loud*=2;   // the filter below makes it quieter
  o=ac.createBufferSource();o.buffer=S.hiss;o.loop=true;
  const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+secs);o.connect(f);f.connect(g);
 }else{o=ac.createOscillator();o.type=kind;o.frequency.setValueAtTime(from,at);if(to!==from)o.frequency.exponentialRampToValueAtTime(to,at+secs);o.connect(g);}
 const up=soft||.004;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(loud,at+up);g.gain.exponentialRampToValueAtTime(.0008,at+Math.max(secs,up+.01));g.connect(out);
 playing++;o.onended=()=>{playing--;g.disconnect();};
 if(kind==='hiss')o.start(at,Math.random()*.9);else o.start(at);o.stop(at+secs+.02);return o;
}
// plays one version of a recording, never the same one twice in a row, and a little higher or lower every time
const lastClip={};
function playClip(S,name,loud,speed,at){
 if(!S.clips)return;const list=CLIPS[name];let n=Math.floor(Math.random()*list.length);if(n===lastClip[name])n=(n+1)%list.length;lastClip[name]=n;
 const[from,secs]=list[n],o=S.ac.createBufferSource(),g=S.ac.createGain();o.buffer=S.clips;o.playbackRate.value=speed*(.95+Math.random()*.1);
 g.gain.value=loud*LOUD.clips*(.88+Math.random()*.2);o.connect(g);g.connect(S.fx);playing++;o.onended=()=>{playing--;g.disconnect();};o.start(at,S.zero+from,secs);
}
function playSound(S,name,loud,speed,at){
 if(CLIPS[name]){playClip(S,name,loud,speed,at);return;}
 const p=speed*(/^(goo|chime)$/.test(name)?.93+Math.random()*.14:1);
 for(const[kind,from,to,secs,l,wait]of SOUNDS[name])wave(S,S.fx,kind,from*p,to*p,secs,l*loud,at+(wait||0));
}
function sfx(name,loud=1,speed=1){
 if(!soundOn()||loud<.03||playing>44||name==='thump'&&justCrit())return;   // over 44 so much is going on that nobody would hear it
 const now=SND.ac.currentTime;if(now-(lastAt[name]??-9)<(REST[name]||.02))return;lastAt[name]=now;playSound(SND,name,loud,speed,now);
}
// how loud something over there is for Eli
const loudAt=(x,y)=>clamp(1.15-Math.hypot(x-P.x,y-P.y)/800,0,1);

/* ---------- music ---------- */
const NOTES={C:0,D:2,E:4,F:5,G:7,A:9,B:11},sharp=s=>s==='#'?1:s==='b'?-1:0;
const pitch=n=>440*Math.pow(2,(n-69)/12);                                         // 69 is the A in the middle
const noteOf=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);return 12*(+m[3]+1)+NOTES[m[1]]+sharp(m[2]);};
// the three notes of a chord, starting at its lowest
const chordOf=s=>{const m=/^([A-G])([#b]?)(m?)$/.exec(s),r=NOTES[m[1]]+sharp(m[2]);return[r,r+(m[3]?3:4),r+7];};
for(const k in SONGS){const s=SONGS[k];s.chord=s.chords.split(' ').map(chordOf);s.line=s.tune.flatMap(l=>l.split(' '));}
let song=null;
// which song should be playing right now, or '' for none
function songNow(){
 if(!['play','pause','tada'].includes(phase)||homeIn)return'';
 if(B.active&&!B.dead)return'glord';
 const e=enemies.find(e=>e.brain&&!e.dead&&e.champ&&SONGS[e.champ.id]&&e.state!=='idle'&&e.state!=='home');return e?e.champ.id:'';
}
const angry=id=>id==='glord'?B.phase2:enemies.some(e=>e.champ&&e.champ.id===id&&!e.dead&&e.half);   // the second half of the fight
function startSong(id){
 const g=SND.ac.createGain(),low=SND.ac.createBiquadFilter();low.type='lowpass';low.frequency.value=3200;   // takes the sharp edge off the notes, not the drums
 low.connect(g);g.connect(SND.music);
 song={id,out:low,beat:g,g,step:0,next:SND.ac.currentTime+.06};
}
function stopSong(secs){
 if(!song)return;const s=song,t=SND.ac.currentTime;song=null;s.g.gain.setValueAtTime(1,t);s.g.gain.linearRampToValueAtTime(0,t+secs);
 setTimeout(()=>s.g.disconnect(),secs*1000+300);
}
// one step of a song: bass, drums and tune
function playStep(S,s,at,len,mad){
 const Q=SONGS[s.id],n=s.step%Q.line.length,bar=Math.floor(n/Q.steps),i=n%Q.steps,ch=Q.chord[bar],again=Math.floor(s.step/Q.line.length)%2;
 const b={1:ch[0],5:ch[2],8:ch[0]+12}[Q.bass[i]];
 if(b!==undefined)wave(S,s.out,'triangle',pitch(b+36),pitch(b+36),len*1.5,.75,at),wave(S,s.out,'square',pitch(b+36),pitch(b+36),len*1.1,.16,at);   // the square is for small phone speakers, which can't play low notes
 const d=Q.drums[i];
 if(d==='k')wave(S,s.beat,'sine',190,48,.14,.65,at);else if(d==='s')wave(S,s.beat,'hiss',1900,1300,.12,.3,at);else if(d==='h')wave(S,s.beat,'hiss',7000,7000,.035,.12,at);
 const note=Q.line[n];
 if(note!=='.'&&note!=='-'){
  let hold=1;while(Q.line[n+hold]==='-')hold++;
  const f=pitch(noteOf(note)),l={sine:.75,triangle:.75,square:.27,sawtooth:.32}[Q.lead],secs=Math.max(.16,len*(hold+.4));
  const o=wave(S,s.out,Q.lead,f,f,secs,l,at,.012);
  if(Q.wobble)for(let k=0;k*.05<secs;k++)o.detune.setValueAtTime(Math.sin(k*1.4)*Q.wobble*2,at+k*.05);
  if(Q.echo){wave(S,s.out,'sine',f,f,secs*.8,l*.42,at+len*Q.echo);wave(S,s.out,'sine',f*2,f*2,secs*.5,l*.16,at);}
  if(again)wave(S,s.out,'triangle',f/2,f/2,secs,.3,at,.012);   // every second time around, a deeper voice joins in
 }
 if(mad)for(const h of[0,.5]){const k=ch[(i*2+h*2)%3]+72;wave(S,s.out,'square',pitch(k),pitch(k),.07,.1,at+len*h);}
}
const stepTime=(Q,mad)=>30/Q.speed/(mad?1.12:1);
// every frame: picks the song and writes the next few notes a moment ahead, so a slow frame can't make it stumble
function updSong(){
 if(!soundOn())return;const s=soundMode==='on'?songNow():'',id=hasTape(s)?'':s,now=SND.ac.currentTime;
 if(song&&song.id!==id)stopSong(.9);if(!song&&id)startSong(id);if(!song)return;
 const Q=SONGS[song.id],mad=angry(song.id),want=LOUD.music*(phase==='pause'?LOUD.paused:1);
 if(SND.want!==want){SND.want=want;SND.music.gain.setTargetAtTime(want,now,.12);}
 if(song.next<now)song.next=now+.03;
 while(song.next<now+.25){const len=stepTime(Q,mad);playStep(SND,song,song.next+(song.step%2?Q.swing*len:0),len,mad);song.step++;song.next+=len;}
}

/* ---------- sounds that go with something you can see ---------- */
// every frame: listens for things that just started
const EARS={roll:0,heal:0,full:false};
function updSound(){
 updSong();
 if(P.rollT>EARS.roll)sfx('roll');EARS.roll=P.rollT;
 if(P.healT>EARS.heal)sfx('slurp');EARS.heal=P.healT;
 const full=P.charging&&P.chargeFull;if(full&&!EARS.full)sfx('ready');EARS.full=full;
 for(const e of enemies)hearKneel(e);hearKneel(B);
}
function hearKneel(e){if(kneeling(e)&&!e.dead){if(!e.heardKneel){e.heardKneel=true;sfx('kneel',loudAt(e.x,e.y));}}else if(e.heardKneel)e.heardKneel=false;}
// buttons on the menus
document.addEventListener('click',e=>{if(e.target.closest('.ov button'))sfx('tap');});
document.querySelectorAll('[data-snd]').forEach(b=>b.addEventListener('click',()=>{setSound(b.dataset.snd);setTimeout(()=>sfx('hit'),150);}));
showSoundMode();

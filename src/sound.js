/* ================================================================
   SOUND: every noise in the game is made here, out of plain waves. There are no sound files.
     sfx('hit')        plays a sound from the list below
     sfx('hit',.5)     the same, at half the loudness
   The songs are in songs.js. Which one plays is decided by songNow(), further down.
   ================================================================ */
/* Each sound is a list of parts that play together:
     [wave, from, to, seconds, loud, wait]
   wave = sine (soft), triangle (hollow), square (buzzy), sawtooth (rough), or hiss (like wind)
   from, to = how high it starts and ends (100 is a rumble, 1000 a whistle, 4000 a sizzle)
   wait = seconds before this part starts. Leave it out for right away. */
const SOUNDS={
 swing:  [['hiss',700,2200,.13,.55]],
 heavy:  [['hiss',350,1500,.22,.5],['sawtooth',110,240,.16,.1]],
 ready:  [['triangle',880,1320,.09,.22]],                                         // a heavy hit is all charged up
 hit:    [['square',300,120,.07,.24],['hiss',1800,500,.07,.45]],
 bigHit: [['square',220,60,.16,.34],['hiss',1400,250,.17,.7],['sine',150,55,.2,.6]],
 crit:   [['sine',190,38,.5,.9],['sawtooth',330,50,.35,.35],['hiss',3200,180,.5,.8],['triangle',1320,1980,.35,.22,.05]],
 kneel:  [['triangle',620,200,.3,.35],['triangle',930,300,.3,.2,.05]],            // knocked off its feet
 clang:  [['square',1240,1180,.12,.16],['square',1870,1790,.17,.11],['hiss',5000,3500,.05,.3]],
 thump:  [['sine',140,45,.22,.7],['triangle',240,70,.13,.35],['hiss',500,160,.16,.5]],
 pop:    [['sine',240,760,.1,.45],['hiss',900,2600,.12,.35,.03]],                 // a monster turns into goo
 ouch:   [['square',420,150,.17,.3],['hiss',900,300,.12,.45]],
 roll:   [['hiss',320,950,.22,.55]],
 perfect:[['triangle',988,988,.09,.25],['triangle',1480,1480,.2,.25,.07]],
 shoot:  [['square',820,210,.1,.28],['hiss',2400,900,.05,.25]],
 soda:   [['sawtooth',300,60,.25,.35],['hiss',1600,300,.3,.6]],
 splat:  [['hiss',1100,300,.1,.35],['sine',320,130,.1,.3]],
 spit:   [['sine',480,220,.13,.25],['hiss',700,400,.08,.2]],
 golf:   [['triangle',1500,900,.05,.4],['hiss',3000,1500,.04,.3]],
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
 felled: [['triangle',392,392,1.3,.3],['triangle',494,494,1.3,.26,.12],['triangle',587,587,1.3,.26,.24],['triangle',784,784,1.7,.34,.36],['sine',98,96,1.6,.5]],
 fall:   [['triangle',440,415,.22,.32],['triangle',370,349,.22,.32,.22],['triangle',311,233,.6,.32,.44]],
 crawl:  [['triangle',330,220,.3,.3],['sine',90,70,.12,.6,.35],['sine',90,70,.12,.5,.55]],
 tap:    [['triangle',660,880,.05,.3]],
};
const LOUD={effects:1.5,music:.34,paused:.35};   // paused = how much of the music is left on the pause screen
const REST={swing:.05,hit:.04,bigHit:.05,thump:.07,pop:.05,goo:.07,spit:.12,splat:.06,chime:.09,clang:.06};   // the same sound never plays again sooner than this many seconds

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
 const lim=ac.createDynamicsCompressor(),all=ac.createGain(),fx=ac.createGain(),music=ac.createGain(),hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=hiss.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 lim.threshold.value=-14;lim.ratio.value=8;fx.gain.value=LOUD.effects;music.gain.value=LOUD.music;fx.connect(lim);music.connect(lim);all.gain.value=.8;lim.connect(all);all.connect(ac.destination);
 return {ac,fx,music,hiss};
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
   SND=makeSound(new(window.AudioContext||window.webkitAudioContext)());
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
function sfx(name,loud=1){
 if(!soundOn()||loud<.03||playing>44)return;   // so much is going on already that nobody would hear it
 const now=SND.ac.currentTime;if(now-(lastAt[name]??-9)<(REST[name]||.02))return;lastAt[name]=now;
 const p=/^(swing|heavy|hit|bigHit|pop|goo|thump|ouch|roll|shoot|splat|spit|golf|chime)$/.test(name)?.93+Math.random()*.14:1;   // a little higher or lower every time, so it doesn't get boring
 for(const[kind,from,to,secs,l,wait]of SOUNDS[name])wave(SND,SND.fx,kind,from*p,to*p,secs,l*loud,now+(wait||0));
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
 if(!soundOn())return;const id=soundMode==='on'?songNow():'',now=SND.ac.currentTime;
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
document.querySelectorAll('[data-snd]').forEach(b=>b.addEventListener('click',()=>{setSound(b.dataset.snd);setTimeout(()=>sfx('hit'),60);}));
showSoundMode();

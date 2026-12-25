/* ================================================================
   SONGS: the music for each boss. All of it was written for this game.
   Change the notes and see what happens! How to read a song:
     speed   how fast it goes. 100 is slow, 150 is fast
     steps   how many steps fit in one bar (8 is normal, 6 sways like a ship)
     swing   0 is straight, .3 makes it bounce
     chords  one for each bar. 'G' sounds happy, 'Gm' sounds spooky
     tune    one line for each bar, one note for each step:
             'C5' plays a note (a higher number is a higher note, # is a half step up, b a half step down)
             '-'  keeps holding it,  '.' is quiet
     bass    for each step: 1 is the chord's lowest note, 5 the middle one, 8 the high one, '.' is quiet
     drums   for each step: k = kick, s = snare, h = hi-hat, '.' is quiet
     lead    what plays the tune: sine (soft), triangle (flute), square (old video game), sawtooth (buzzy)
     echo    the tune comes back this many steps later, more quietly
   In the second half of a boss fight sound.js speeds the song up and adds fast little notes on top.
   ================================================================ */
const SONGS={
 // a marching band made of dump trucks
 krank:{speed:132,steps:8,swing:0,lead:'sawtooth',bass:'11.115.1',drums:'k.kss.hk',
  chords:'Cm Cm Ab G Cm Fm G Cm Eb Bb Ab G Cm Db G Cm',tune:[
  'C4 - . C4 Eb4 - D4 .',
  'C4 - . C4 G4 - F#4 .',
  'Ab4 - . Ab4 C5 - Ab4 .',
  'G4 - F#4 - G4 - . .',
  'C5 - . C5 Eb5 - D5 .',
  'C5 - Ab4 - F4 - Ab4 .',
  'G4 - B4 - D5 - B4 .',
  'C5 - - - . G4 G4 .',
  'Eb5 - . Eb5 G5 - Eb5 .',
  'D5 - . D5 F5 - D5 .',
  'C5 - Eb5 - C5 - Ab4 .',
  'B4 - D5 - F5 - D5 .',
  'Eb5 - D5 - C5 - G4 .',
  'Db5 - F5 - Ab5 - F5 .',
  'G5 - F5 - D5 - B4 .',
  'C5 - - - C4 C4 C4 .']},
 // half asleep: a big slow tuba, and a tune that keeps nodding off
 stan:{speed:104,steps:8,swing:.2,lead:'square',bass:'1...5...',drums:'k...s..h',
  chords:'Gm Gm Eb D Gm Cm D Gm',tune:[
  'G4 - . Bb4 D5 - - .',
  'D5 - Db5 - C5 - Bb4 .',
  'G4 - . Bb4 Eb5 - - .',
  'D5 - C5 - A4 - F#4 .',
  'G4 - . Bb4 D5 - - .',
  'Eb5 - D5 - C5 - G4 .',
  'F#4 - A4 - C5 - A4 -',
  'G4 - - - . . D4 .']},
 // the same tune after way too much coffee
 stan2:{speed:152,steps:8,swing:0,lead:'square',bass:'1.151.58',drums:'k.hks.hh',
  chords:'Gm Gm Eb D Gm Cm D Gm',tune:[
  'G4 G4 . Bb4 D5 . D5 .',
  'D5 Db5 C5 . Bb4 C5 Bb4 .',
  'G4 G4 . Bb4 Eb5 . Eb5 .',
  'D5 C5 A4 . F#4 A4 C5 .',
  'G4 G4 . Bb4 D5 . G5 .',
  'Eb5 D5 C5 . G4 C5 Eb5 .',
  'F#4 A4 C5 . D5 C5 A4 .',
  'G4 . G4 G4 . . D5 .']},
 // bouncy, like jelly
 mama:{speed:124,steps:8,swing:.12,lead:'triangle',bass:'1.8.5.8.',drums:'k.h.s.hh',wobble:14,
  chords:'Dm Dm Gm A Dm Bb A Dm',tune:[
  'D5 . A4 . F4 . A4 .',
  'D5 . E5 . F5 - D5 .',
  'G5 . D5 . Bb4 . D5 .',
  'E5 - C#5 - A4 - . .',
  'D5 . A4 . F4 . A4 .',
  'F5 . D5 . Bb4 . D5 .',
  'E5 . C#5 . A4 . C#5 E5',
  'D5 - - - . . D5 D5']},
 // an old engine that won't stop
 rusty:{speed:138,steps:8,swing:.24,lead:'sawtooth',bass:'11511151',drums:'khshkhsh',
  chords:'Em Em A Em G A B Em',tune:[
  'E4 . G4 A4 . G4 E4 .',
  'E4 . G4 A4 B4 - A4 G4',
  'A4 . C#5 E5 . C#5 A4 .',
  'G4 - E4 - . . D4 D#4',
  'G4 . B4 D5 . B4 G4 .',
  'A4 . C#5 E5 . C#5 A4 .',
  'B4 - D#5 - F#5 - D#5 B4',
  'E5 - - - . E4 E4 .']},
 // a very fancy golf club, with a villain in it
 bogey:{speed:128,steps:8,swing:0,lead:'square',bass:'1.5.1.5.',drums:'k.s.k.sh',
  chords:'C Am F G C Fm G C',tune:[
  'E5 . E5 F5 G5 - E5 .',
  'C5 . C5 D5 E5 - C5 .',
  'A4 . C5 . F5 - A5 .',
  'G5 - F#5 - F5 - D5 .',
  'E5 . E5 F5 G5 - C6 .',
  'Ab5 - G5 - F5 - C5 .',
  'D5 . G5 . B4 . D5 .',
  'C5 - . C5 C5 - . .']},
 // glass bells, and every note comes back, just like her attacks
 echo:{speed:108,steps:8,swing:0,lead:'sine',bass:'1.....5.',drums:'k..h..h.',echo:3,
  chords:'Bm G D A Bm G F# Bm',tune:[
  'F#5 - - . D5 - B4 .',
  'G5 - - . D5 - B4 .',
  'F#5 - - . A5 - D5 .',
  'E5 - - . C#5 - A4 .',
  'F#5 - B5 - - . F#5 .',
  'G5 - D5 - - . B4 .',
  'A#4 - C#5 - F#5 - E5 .',
  'D5 - C#5 - B4 - - .']},
 // a song for sailors, six steps to a bar
 claw:{speed:172,steps:6,swing:0,lead:'square',bass:'1..5..',drums:'k.hs.h',
  chords:'Am Am G G Am F E Am C G Am E C G E Am',tune:[
  'A4 - B4 C5 - A4',
  'E5 - D5 C5 - A4',
  'G4 - A4 B4 - G4',
  'D5 - C5 B4 - G4',
  'A4 - B4 C5 - E5',
  'F5 - E5 C5 - A4',
  'E5 - D5 B4 - G#4',
  'A4 - - A4 - .',
  'E5 - E5 E5 - C5',
  'D5 - D5 D5 - B4',
  'C5 - B4 A4 - C5',
  'B4 - A4 G#4 - .',
  'E5 - G5 E5 - C5',
  'D5 - G5 D5 - B4',
  'B4 - C5 D5 - G#4',
  'A4 - - A4 - .']},
 // the King of the Gloom: galloping bass, and everything at once
 glord:{speed:150,steps:8,swing:0,lead:'sawtooth',bass:'1.111.18',drums:'k.hks.hk',
  chords:'Cm Ab Fm G Cm Ab G Cm',tune:[
  'C5 - - G4 C5 - D5 -',
  'Eb5 - - C5 Ab4 - C5 -',
  'F5 - - Eb5 C5 - Ab4 -',
  'G5 - F5 - D5 - B4 -',
  'C5 - - G4 Eb5 - D5 C5',
  'Ab5 - G5 - Eb5 - C5 -',
  'G5 - - F5 D5 - B4 D5',
  'C5 - - - G4 - G4 G4']},
};
// the ones who come back: their old song, faster, until they get their own
for(const[id,old,k]of[['mama2','mama',1.14],['rusty2','rusty',1.14],['bogey2','bogey',1.14],['claw2','claw',1.14],['echo2','echo',1.14]])SONGS[id]={...SONGS[old],speed:Math.round(SONGS[old].speed*k)};

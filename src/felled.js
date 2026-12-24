/* ================================================================
   FELLED! The big gold words when Eli beats somebody important.
     felled(0,'name')   Enemy felled         a rare monster with glowing eyes. Small, quick and near the top,
                                             because its friends may still be fighting
     felled(1,'name')   ENEMY FELLED         a tough monster with a name
     felled(2,'name')   GREAT ENEMY FELLED   the boss of a region
     felled(3,'name')   LEGEND FELLED        Glord
   ================================================================ */
const FELLED={
 words:['ENEMY FELLED','ENEMY FELLED','GREAT ENEMY FELLED','LEGEND FELLED'],
 time:3.4,                      // seconds on screen. New badges wait until it's done
 small:1.3,                     // the same for the small one
};
let fell=null;
function felled(tier,name){fell={tier,name,at:T};banner.t=0;sfx(tier<1?'fell1':'felled');slow=Math.max(slow,tier>1?.9:tier?.5:.12);}
const fellNow=()=>!!fell&&T-fell.at<(fell.tier?FELLED.time:FELLED.small);
function drawFelled(){
 if(!fellNow()){fell=null;return;}
 if(!fell.tier){drawFelledSmall();return;}
 const t=T-fell.at,g=ctx,a=Math.min(1,t/.5,(FELLED.time-t)/.7),y=H*.42,txt=FELLED.words[fell.tier],ease=1-Math.pow(1-clamp(t/FELLED.time,0,1),3);
 g.save();g.globalAlpha=a;
 // a dark band behind the words, soft at the top and the bottom
 const h=Math.min(96,H*.17),bg=g.createLinearGradient(0,y-h,0,y+h);bg.addColorStop(0,'rgba(12,4,24,0)');bg.addColorStop(.35,'rgba(12,4,24,.8)');bg.addColorStop(.65,'rgba(12,4,24,.8)');bg.addColorStop(1,'rgba(12,4,24,0)');g.fillStyle=bg;g.fillRect(0,y-h,W,h*2);
 g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
 let s=Math.min(64,H*.13);g.font=`${s}px 'Luckiest Guy',Impact,sans-serif`;const wide=g.measureText(txt).width;if(wide>W*.8){s*=W*.8/wide;g.font=`${s}px 'Luckiest Guy',Impact,sans-serif`;}
 const word=(k,al,line)=>{g.save();g.globalAlpha=a*al;g.translate(W/2,y);g.scale(k,1+(k-1)*.35);if(line){g.lineWidth=s*.16;g.strokeStyle=OUT;g.strokeText(txt,0,s*.3);}g.fillStyle=GOLD;g.fillText(txt,0,s*.3);g.restore();};
 // the faint echo behind it slowly stretches out
 word(1.03+.1*ease,.22);word(1.015+.05*ease,.2);word(1,1,true);
 const lw=Math.min(W*.6,s*8)*Math.min(1,t/.6),ly=y+s*.55;g.fillStyle='#e84a4a';g.fillRect(W/2-lw/2,ly,lw,3);
 g.font=`800 ${Math.max(15,s*.34)}px Nunito,sans-serif`;g.lineWidth=5;g.strokeStyle=OUT;g.strokeText(fell.name,W/2,ly+s*.52);g.fillStyle='#fff';g.fillText(fell.name,W/2,ly+s*.52);
 g.restore();
}
// no dark band, and high enough that Eli and whoever is after him stay in sight
function drawFelledSmall(){
 const t=T-fell.at,g=ctx,s=Math.min(27,W/15),y=H<=500?SA.t+40:bannerY()-22,pop=1+.35*Math.max(0,1-t/.14);
 g.save();g.globalAlpha=Math.min(1,(FELLED.small-t)/.35);g.translate(W/2,y);g.scale(pop,pop);g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
 g.font=`${s}px 'Luckiest Guy',Impact,sans-serif`;g.lineWidth=6;g.strokeStyle=OUT;g.strokeText(FELLED.words[0],0,0);g.fillStyle=GOLD;g.fillText(FELLED.words[0],0,0);
 g.font='800 13px Nunito,sans-serif';g.lineWidth=4;g.strokeText(fell.name,0,18);g.fillStyle='#fff';g.fillText(fell.name,0,18);g.restore();
}

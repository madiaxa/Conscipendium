'use strict';
;(function(){
 termChoice(['Rising whistle','Clap','Sung vowel'],(k,w)=>{
  const C=58,R=24;let g='',ft=14/w,tt=w/18;for(let i=0;i<C;i++)for(let j=0;j<R;j++){const t=i/C,f=j/R;let v=0
   if(k===0){const c=.15+.65*t,s=Math.hypot(.02*ft,.65*tt*.06+.01);v=Math.exp(-(((f-c)/s)**2))}
   if(k===1){v=Math.exp(-(((t-.4)/(.009*tt+.012))**2))*(1-.5*f)}
   if(k===2){for(let h=1;h<7;h++)v+=Math.exp(-(((f-.14*h)/(.016*ft+.008))**2))/(1+.35*h);v*=t>.1&&t<.9?1.2:0}
   v=Math.min(1,v);if(v>.06)g+='<rect x="'+(60+i*9.3).toFixed(1)+'" y="'+(190-(j+1)*7.4).toFixed(1)+'" width="9.5" height="7.6" fill="var(--red)" opacity="'+v.toFixed(2)+'"/>'}
  g+=svgSeg(60,192,602,192,'muted')+svgSeg(60,192,60,10,'muted')+svgTag(600,218,'time','ink','end')+svgTag(68,22,'pitch')
  termShow(228,'Spectrogram of the chosen sound',g)
  return ['The whistle draws a rising line.','A clap contains all pitches for a moment, so it draws an upright stripe.','A sung note draws level lines, the lowest for its pitch and the others for its overtones.'][k]+' '+(w<10?'Short slices show when something happens and blur the pitch.':w>32?'Long slices show the pitch sharply and blur the moment.':'The slices are a compromise.')
 },[['Length of a slice (ms)',5,60,1,18]])
})()

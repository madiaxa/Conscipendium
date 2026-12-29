'use strict';
;(function(){
 termSliders([['Temperature on the ground (°C)',-10,15,1,1],['Temperature at 200 m (°C)',-10,15,1,6],['Extra warmth of the smoke (°C)',0,10,.5,2]],(a,b,s)=>{
  const top=h=>h<=200?a+(b-a)*h/200:b-(h-200)*.0065,X=t=>40+(t+16)*13,Y=h=>220-h*.4;let h=0;while(h<500&&a+s-.0098*h>top(h)-1e-9)h+=2;let g='';for(let y=0;y<=500;y+=100)g+=svgSeg(40,Y(y),540,Y(y),'line')+(y?svgTag(600,Y(y)+6,y+' m','muted','end'):'')
  g+=svgLine([0,200,500].map(y=>[X(top(y)),Y(y)]),'neg',4)+svgSeg(X(a+s),Y(0),X(a+s-.0098*h),Y(h),'red',4,'8 5')+svgBox(40,Y(h)-5,500,10,h<500?'muted':'none','none')+svgTag(40,248,'blue: air','neg')+svgTag(600,248,'red: smoke','red','end')
  termShow(258,'Temperature of the air and of rising smoke against height',g)
  return (b>a?'An inversion: it is '+(b-a)+' °C warmer at 200 m than on the ground. ':'No inversion: the air is not warmer above. ')+(h===0?'Smoke without extra warmth stays on the ground.':h<500?'The smoke stops at about '+h+' m and spreads out there.':'The smoke rises beyond 500 m and is carried away.')
 })
})()

'use strict';
;(function(){
 let s=3;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647-.5}
 const Z=Array.from({length:40},()=>[rnd()+rnd()+rnd(),rnd()*2])
 termChoice(['Calm situation','Unsettled situation'],(k,d)=>{
  const f=(z,t)=>12+3*Math.sin(t*.8)+z[0]*.3*Math.exp((k?.42:.2)*t)+(k?Math.sin(t*1.3+z[1]*4)*.12*t:0),X=t=>60+t*53,Y=v=>220-(v+2)*7
  let g=svgSeg(60,220,590,220,'muted');Z.forEach(z=>{g+=svgLine(steps(0,10,40).map(t=>[X(t),Math.max(6,Math.min(219,Y(f(z,t))))]),'line',1.5)})
  g+=svgLine(steps(0,10,40).map(t=>[X(t),Y(12+3*Math.sin(t*.8))]),'red',3)+svgSeg(X(d),10,X(d),220,'neg',2,'6 5')
  for(let t=0;t<=10;t+=2)g+=svgTag(X(t),246,t,'muted','middle')
  g+=svgTag(52,Y(20)+5,'20°','muted','end')+svgTag(52,Y(10)+5,'10°','muted','end')+svgTag(52,Y(0)+5,'0°','muted','end')
  termShow(258,'Forty temperature forecasts over ten days, spreading apart',g)
  const v=Z.map(z=>f(z,d)).sort((a,b)=>a-b),w=v[35]-v[4]
  return 'On day '+d+', 32 of the 40 members lie between '+round(v[4],1)+' and '+round(v[35],1)+' °C. '+(w<2?'They agree closely.':w<5?'Give a range and not a single number.':'A single number would be misleading.')
 },[['Day',0,10,1,5]])
})()

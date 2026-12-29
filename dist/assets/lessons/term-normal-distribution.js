'use strict';
;(function(){
 const F=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p}
 termSliders([['Height to compare (cm)',140,200,1,190],['Mean (cm)',160,180,1,170],['Standard deviation (cm)',4,12,1,8]],(x,m,s)=>{
  const f=t=>Math.exp(-.5*((t-m)/s)**2)/s*4,X=t=>20+(t-140)*580/60,Y=v=>190-v*165,T=steps(140,200,150)
  let g='';if(x<200)g+=svgPath('M'+X(x)+' 190L'+steps(x,200,80).map(t=>X(t).toFixed(1)+' '+Y(f(t)).toFixed(1)).join('L')+'L600 190Z','none',0,'red')
  g+=svgLine(T.map(t=>[X(t),Y(f(t))]),'ink',3)+svgSeg(20,190,600,190,'muted')+[140,150,160,170,180,190,200].map(v=>svgTag(X(v),216,v,'muted',v===140?'start':v===200?'end':'middle')).join('')
  termShow(226,'A bell curve with the part above the chosen height filled',g)
  const z=(x-m)/s,q=1000*(1-F(z))
  return x+' cm is '+round(Math.abs(z),2)+' standard deviations '+(z>=0?'above':'below')+' the mean. About '+(q<1?'fewer than 1':commas(q))+' in 1,000 '+(q<1.5&&q>=1?'is':'are')+' taller.'
 })
})()

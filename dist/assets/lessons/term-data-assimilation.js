'use strict';
;(function(){
 termSliders([['Typical error of the forecast (°C)',.2,5,.1,2],['Typical error of the thermometer (°C)',.2,5,.1,1]],(a,b)=>{
  const w=a*a/(a*a+b*b),t=15+3*w,e=Math.sqrt(a*a*b*b/(a*a+b*b)),X=q=>310+(q-16.5)*38,B=(m,s)=>steps(4,29,300).map(q=>[X(q),220-Math.min(190,70/s)*Math.exp(-((q-m)**2)/2/s/s)]).filter(p=>p[0]>10&&p[0]<610)
  let g=svgSeg(10,220,610,220,'muted')+svgLine(B(15,a),'neg',3,'7 5')+svgLine(B(18,b),'ink',3,'2 5')+svgLine(B(t,e),'red',4)
  for(let q=10;q<=24;q+=2)g+=svgTag(X(q),246,q+'°','muted','middle')
  termShow(258,'Three bell curves: forecast, thermometer and the combination',g)
  return 'The best estimate is '+round(t,1)+' °C, with '+Math.round(w*100)+'% of the weight on the thermometer. Its typical error is '+round(e,2)+' °C, smaller than either source alone. The combination is the solid curve.'
 })
})()

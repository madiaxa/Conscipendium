'use strict';
;(function(){
 termSliders([['Room temperature (°C)',10,35,1,21],['Relative humidity (%)',10,100,1,53],['Window pane (°C)',-5,25,1,9]],(t,h,w)=>{
  const e=q=>6.112*Math.exp(17.62*q/(243.12+q)),v=h/100*e(t),L=Math.log(v/6.112),d=243.12*L/(17.62-L)
  const X=q=>60+(q+15)*10.4;let g=svgSeg(X(-15),110,X(38),110,'muted',3)
  for(let q=-10;q<=35;q+=5)g+=svgSeg(X(q),104,X(q),116,'muted')+(q%10===0?svgTag(X(q),140,q+'°','muted','middle'):'')
  g+=svgDot(X(d),110,9,'neg')+svgTag(X(Math.min(30,Math.max(-12,d))),74,'dew point '+round(d,1)+'°','neg','middle')+svgDot(X(t),110,9,'red')+svgTag(X(t),40,'room','red','middle')+svgSeg(X(t),50,X(t),98,'red')+svgBox(X(w)-6,150,12,30,'ink')+svgTag(X(w),204,'pane','ink','middle')
  termShow(216,'A temperature scale with the room, the dew point and the window pane',g)
  return 'The dew point is '+round(d,1)+' °C. '+(w<d?'The pane is colder, so water condenses on it.':'The pane is warmer, so it stays dry.')+' To heat the room without adding water, raise the temperature and lower the humidity together. The dew point then stays put.'
 })
})()

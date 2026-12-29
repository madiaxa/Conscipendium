'use strict';
;(function(){
 termSliders([['Average wind along the route (km/h)',0,250,5,60]],w=>{
  const e=5570/(900+w),b=5570/(900-w),h=x=>Math.floor(x+1/120)+' h '+String(Math.round((x*60)%60)%60).padStart(2,'0')+' min';let g=''
  ;[['with the wind',e,'neg'],['against it',b,'red']].forEach(([t,v,c],i)=>{g+=svgTag(20,34+i*76,t+': '+h(v),c)+svgBox(20,46+i*76,v*64,32,c)})
  termShow(162,'Two bars for the flight times in each direction',g)
  return 'Eastward the flight takes '+h(e)+' and westward '+h(b)+', together '+h(e+b)+'. Without wind both together take '+h(2*5570/900)+'. '+(w?'The wind costs more on the way back than it saves on the way out, because the airplane spends more time fighting it.':'')
 })
})()

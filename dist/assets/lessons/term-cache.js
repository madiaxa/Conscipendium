'use strict';
;(function(){
 termSliders([['Requests that are hits (%)',50,100,1,90],['Extra time for a miss (ns)',5,200,5,100]],(h,m)=>{
  const miss=1-h/100,average=1+miss*m,scale=560/(1+m)
  const row=(y,name,v,c)=>svgTag(20,y,name)+svgBox(20,y+10,scale*v,26,c)+svgTag(600,y,round(v,1)+' ns','ink','end')
  termShow(218,'Three bars: the time of a hit, the average time and the time of a miss',row(26,'a hit',1,'neg')+row(98,'on average',average,'red')+row(170,'a miss',1+m,'neg'))
  return 'The average request takes '+round(average,1)+' ns, '+(miss?'and '+round(100*miss*m/average,0)+'% of that is time spent on misses.':'because nothing ever misses.')
 })
})()

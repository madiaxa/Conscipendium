'use strict';
;(function(){
 termSliders([['Distance to the server (km)',10,15000,10,5000],['Bandwidth (Mbit/s)',1,1000,1,50],['Size of the file (MB)',.01,200,.01,.1]],(d,b,m)=>{
  const w=d/100,t=m*8/b*1000,a=w+t,f=v=>v>=1000?round(v/1000,1)+' s':round(v,1)+' ms'
  const g=svgTag(20,30,'wait: '+f(w),'red')+svgTag(600,30,'transfer: '+f(t),'neg','end')+svgBox(20,46,580,44,'neg')+svgBox(20,46,580*w/a,44,'red')
  termShow(104,'One bar divided into waiting and transfer',g)
  return 'Together '+f(a)+'. '+(w>t?'Most of it is waiting. A faster connection hardly helps, but a closer server would.':'Most of it is transfer. Here more bandwidth helps.')
 })
})()

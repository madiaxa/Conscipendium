'use strict';
;(function(){
 termSliders([['New wishes each week',0,4,.5,1],['Days of work for each wish',.5,5,.5,1.5],['Planned weeks',4,40,1,20]],(w,d,p)=>{
  const add=w*d/5,end=add<1?p/(1-add):Infinity,mx=Math.min(Math.max(p*1.2,end*1.1),p*4),Y=[];for(let t=0;t<=mx;t+=mx/80)Y.push([t,Math.max(0,p+add*t-t)])
  termPlot('Work that is left, week by week',[['plan',[[0,p],[p,0]],'neg'],['with wishes',Y,'red']],[0,Math.ceil(mx),0,Math.ceil(add>1?p+(add-1)*mx:p)],'Weeks','Work left (weeks)')
  return add===0?'Without new wishes the project ends after '+p+' weeks.':add>=1?'The wishes bring in work faster than it is done. The project never ends.':'Every week adds '+round(w*d,1)+' days of work. The project takes '+round(end,1)+' weeks, '+round(end-p,1)+' more than planned.'
 })
})()

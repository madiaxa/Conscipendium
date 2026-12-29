'use strict';
;(function(){
 termSliders([['Players who would stumble (%)',2,80,1,30],['Testers',1,20,1,5]],(p,n)=>{
  const f=k=>100*(1-(1-p/100)**k);termPlot('Chance to see the problem at least once',[['',steps(1,20,19).map(k=>[k,f(k)]),'red']],[1,20,0,100],'Testers','Chance (%)',[[n,f(n),'','ink']])
  return 'With '+n+(n===1?' tester':' testers')+' you see it with a chance of '+Math.round(f(n))+'%. For 90% you need '+Math.ceil(Math.log(.1)/Math.log(1-p/100))+'. Common problems show up quickly, and rare ones need many people.'
 })
})()

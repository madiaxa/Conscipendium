'use strict';
;(function(){
 termSliders([['Years to wait',0,50,1,10],['Interest rate (%)',0,15,.5,5]],(n,r)=>{
  const f=t=>1000/(1+r/100)**t;termPlot('Present value of 1,000 against the time of waiting',[['',steps(0,50,100).map(t=>[t,f(t)]),'red']],[0,50,0,1000],'Years to wait','Value today',[[n,f(n),'','ink']])
  return '1,000 in '+n+(n===1?' year':' years')+' is worth '+commas(f(n))+' today. '+(r===0?'Without interest, waiting costs nothing.':'Put '+commas(f(n))+' aside at '+round(r,1)+'%, and it will grow to 1,000 by then.')
 })
})()

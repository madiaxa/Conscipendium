'use strict';
;(function(){
 termSliders([['Half-life (years)',1000,20000,100,5700],['Time that has passed (years)',0,50000,100,11400]],(h,t)=>{
  const f=x=>100*2**(-x/h),v=f(t)
  termPlot('Share that remains against time',[['',steps(0,50000,200).map(x=>[x,f(x)]),'red']],[0,50000,0,100],'Years','Left (%)',[[t,v,'','ink']])
  return commas(t)+' years are '+round(t/h,2)+' half-lives. '+(v<.1?round(v,3):round(v,1))+'% is left. After five half-lives about 3% remains, and after ten about 0.1%.'
 })
})()

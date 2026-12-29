'use strict';
;(function(){
 termSliders([['Inflation each year (%)',0,15,.5,4],['Years',1,40,1,20]],(r,n)=>{
  const f=t=>100/(1+r/100)**t
  termPlot('What 100 in a drawer can buy, in the prices of today',[['',steps(0,40,120).map(t=>[t,f(t)]),'red']],[0,40,0,100],'Years','Buys as much as',[[n,f(n),'','ink']])
  return 'After '+n+(n===1?' year':' years')+' the 100 buys what '+round(f(n),1)+' buys today. A basket that costs 100 now will cost '+round(10000/f(n),0)+'. '+(r?'Prices double in about '+round(Math.log(2)/Math.log(1+r/100),0)+' years.':'Without inflation nothing changes.')
 })
})()

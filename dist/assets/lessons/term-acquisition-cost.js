'use strict';
;(function(){
 termSliders([['Campaign spending ($)',100,4000,100,1200]],s=>{
  const N=x=>x/(6+.0075*x),n=N(s),avg=s/n,next=100/(N(s+100)-N(s)),profit=q=>N(q)*20-q
  termPlot('Profit of the campaign against its spending',[['',steps(0,4000,100).map(x=>[x,x?profit(x):0]),'red']],[0,4000,-1600,800],'Spending ($)','Profit ($)',[[s,profit(s),'','ink']])
  return 'The campaign wins '+Math.round(n)+' customers at $'+round(avg,2)+' each on average. The next one costs about $'+round(next,2)+'. '+(next>20?'That is more than the $20 it brings, so the last dollars lose money'+(avg<20?' although the average still looks good.':'.'):'More spending still pays.')
 })
})()

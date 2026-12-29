'use strict';
;(function(){
 termSliders([['Bandwidth (MHz)',.5,20,.5,1],['Signal compared with noise (times)',0,1000,1,3]],(b,s)=>{
  const C=(b,s)=>b*Math.log2(1+s),c=C(b,s)
  termPlot('Capacity against the strength of the signal for this bandwidth',[['capacity',steps(0,1000,300).map(x=>[x,C(b,x)]),'red']],[0,1000,0,Math.max(10,C(b,1000)*1.1)],'Signal / noise','Capacity (Mb/s)',[[s,c,'','ink']])
  return 'The capacity is '+round(b,1)+' × log₂('+(1+s)+') = '+round(c,2)+' megabits per second. Twice the bandwidth gives '+round(2*c,2)+'. A signal twice as strong gives '+round(C(b,2*s),2)+'.'
 })
})()

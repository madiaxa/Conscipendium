'use strict';
;(function(){
 const rates=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50]
 termSliders([['How common the item is (step 1 to 12)',1,12,1,1],['False alarms among innocent bags (%)',.5,10,.5,1]],(k,f)=>{
  const p=rates[k-1],yes=p*100,no=(100-p)*f,share=100*yes/(yes+no)
  let g=svgTag(20,34,'Alarms in 10,000 bags','ink')+svgBox(20,50,580,50,'line')+svgBox(20,50,580*share/100,50,'red')+svgTag(20,130,'right: '+commas(yes),'red')+svgTag(600,130,'false: '+commas(no),'muted','end')
  termShow(146,'A bar divided into right alarms and false alarms',g)
  return 'The item is in '+p+'% of the bags. An alarm is right '+(share<10?round(share,1):Math.round(share))+'% of the time. '+(share<50?'Most alarms are still false, although the scanner never misses.':'Now an alarm is more likely right than wrong, and the scanner itself did not change.')
 })
})()

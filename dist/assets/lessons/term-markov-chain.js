'use strict';
;(function(){
 termSliders([['Sun after sun (%)',5,95,1,80],['Sun after rain (%)',5,95,1,40]],(a,b)=>{
  a/=100;b/=100;const run=s=>{const P=[[0,s]];for(let i=1;i<=14;i++){s=s*a+(1-s)*b;P.push([i,s])}return P},A=run(1),B=run(0),s=b/(1-a+b)
  termPlot('Chance of sun in the coming days',[['sunny start',A,'red'],['rainy start',B,'neg']],[0,14,0,1],'Days from now','Chance of sun')
  return 'In the long run '+round(100*s,1)+'% of the days are sunny. After 5 days the two forecasts differ by '+round(100*Math.abs(A[5][1]-B[5][1]),1)+' points.'+(Math.abs(a-b)<.005?' Here the weather of today has no influence at all.':a<b?' Sun and rain tend to alternate, so the forecast swings back and forth.':'')
 })
})()

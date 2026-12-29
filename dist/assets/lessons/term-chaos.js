'use strict';
;(function(){
 termSliders([['Parameter r',2.8,4,.01,3.9],['First value',.1,.9,.01,.3]],(r,s)=>{
  let a=s,b=s+1e-6;const A=[[0,a]],B=[[0,b]];let split=0
  for(let i=1;i<=50;i++){a=r*a*(1-a);b=r*b*(1-b);A.push([i,a]);B.push([i,b]);if(!split&&Math.abs(a-b)>.1)split=i}
  termPlot('Two sequences that start almost equal',[['first',A,'red'],['second',B,'neg']],[0,50,0,1],'Step','Value')
  return split?'The two sequences differ by more than 0.1 from step '+split+' on. Until then a forecast works, and afterward it is worthless.':'The sequences stay together for 50 steps. '+(r<3?'They settle on a single value.':r<3.57?'They settle into a cycle.':'Here the rule falls into a cycle or has not yet spread the error far enough.')
 })
})()

'use strict';
;(function(){
 termSliders([['First value',0,12,1,2],['Second value',0,12,1,4],['Third value',0,12,1,9]],(...v)=>{
  const mean=(v[0]+v[1]+v[2])/3,sd=Math.sqrt(v.reduce((t,x)=>t+(x-mean)**2,0)/3),X=x=>60+x*41
  // The band reaches one standard deviation to each side of the average.
  let g=svgBox(X(mean-sd),42,2*sd*41,54,'tint')+svgSeg(40,96,580,96,'muted',2)
  for(let i=0;i<13;i+=2)g+=svgSeg(X(i),96,X(i),103,'muted',2)+svgTag(X(i),126,i,'muted','middle')
  g+=svgSeg(X(mean),30,X(mean),96,'red',3,'6 5')+svgTag(Math.min(530,Math.max(70,X(mean))),20,'average '+round(mean,2),'red','middle')
  const level={}
  for(const x of v){level[x]=(level[x]||0)+1;g+=svgDot(X(x),99-14*level[x],7)}
  termShow(136,'Three values on a number line, with a band of one standard deviation on each side of their average',g)
  return 'Average '+round(mean,2)+'. Standard deviation '+round(sd,2)+'. '+(sd<1e-9?'All three values are equal, so nothing is spread out.':'Slide all three by the same amount and only the average moves.')
 })
})()

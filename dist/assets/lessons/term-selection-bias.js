'use strict';
;(function(){
 termSliders([['Return of those who like it (%)',10,100,5,80],['Return of those who dislike it (%)',0,100,5,10],['People asked',10,1000,10,100]],(a,b,n)=>{
  const p=50,x=p*a,y=(100-p)*b,s=100*x/(x+y),e=196*Math.sqrt(s/100*(1-s/100)/n);let g='';[['the truth: '+p+'%',p,'neg'],['the survey: '+round(s,1)+'%',s,'red']].forEach(([t,v,c],i)=>{g+=svgTag(20,30+i*76,t,c)+svgBox(20,42+i*76,580,28,'soft')+svgBox(20,42+i*76,5.8*v,28,c)})
  g+=svgSeg(20+5.8*Math.max(0,s-e),132,20+5.8*Math.min(100,s+e),132,'ink',4);termShow(160,'True share and share found by the survey',g)
  return 'The survey is off by '+round(Math.abs(s-p),1)+' points. The black line shows the uncertainty from chance, ±'+round(e,1)+' points. Asking more people shortens the line and does not move the bar.'
 })
})()

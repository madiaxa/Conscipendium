'use strict';
;(function(){
 termSliders([['Contrast that one atom leaves in percent',50,100,1,90],['Number of atoms',0,60,1,0]],(s,n)=>{
  const c=(s/100)**n,a=[];for(let i=0;i<=400;i++){const x=-3+6*i/400;a.push([x,(1+c*Math.cos(2*Math.PI*x))/2])}
  termPlot('Interference stripes with the remaining contrast',[['brightness',a,'red'],['no stripes',[[-3,.5],[3,.5]],'ink']],[-3,3,0,1],'position','')
  return 'The contrast is '+(c<.001?'less than 0.1':round(100*c,1))+'%.'+(c===1?' The pattern is complete.':c<.05?' The stripes can hardly be seen.':'')
 })
})()

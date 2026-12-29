'use strict';
;(function(){
 termSliders([['People who are sick (%)',.5,50,.5,1],['Sick people the test finds (%)',50,100,1,90],['Healthy people it alarms (%)',0,30,1,9]],(p,s,f)=>{
  const a=p*10*s/100,b=(1000-p*10)*f/100,c=a+b?100*a/(a+b):0,w=Math.max(18,p/100*560)
  let g=svgBox(30,40,w,170,'soft','red')+svgBox(30,210-170*s/100,w,170*s/100,'red')+svgBox(34+w,40,556-w,170,'soft','muted')+svgBox(34+w,210-170*f/100,556-w,170*f/100,'neg')
  g+=svgTag(30,26,'sick','red')+svgTag(590,26,'healthy','neg','end')+svgTag(310,240,'filled: positive tests','muted','middle')
  termShow(252,'One thousand people divided into sick and healthy, with the positive tests filled in',g)
  return 'Positive tests: '+Math.round(a)+' from sick people and '+Math.round(b)+' from healthy ones. '+(a+b?'A positive result means a chance of about '+Math.round(c)+'%, up from '+p+'% before the test.':'')+(f===0?' Without false alarms, a positive result is certain.':'')
 })
})()

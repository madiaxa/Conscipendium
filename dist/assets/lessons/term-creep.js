'use strict';
;(function(){
 termSliders([['Load (% of the design load)',50,150,5,100],['Temperature (°C)',500,600,5,540]],(s,t)=>{
  const rate=.05*(s/100)**5*Math.exp(-36000*(1/(t+273)-1/813)),f=y=>.1*s/100+rate*y,b=f(10)
  termPlot('Stretch of the bar over ten years',[['now',steps(0,10,50).map(y=>[y,f(y)]),'red'],['design',steps(0,10,50).map(y=>[y,.1+.05*y]),'neg']],[0,10,0,2],'Years','Stretch (%)')
  return 'After ten years the bar has stretched by '+round(b,2)+'%. The design allows for 0.60%. '+(b>1?'Such a part would have to be replaced early.':b<.4?'The part has a wide margin.':'The part stays near its plan.')
 })
})()

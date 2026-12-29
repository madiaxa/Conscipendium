'use strict';
;(function(){
 termSliders([['Disturbance d in √(25 + d)',-20,60,1,10]],d=>{
  const e=x=>Math.sqrt(25+x),a=x=>5+x/10,b=x=>5+x/10-x*x/1000,P=f=>steps(-20,60,100).map(x=>[x,f(x)])
  termPlot('The exact root and the first two approximations against the disturbance',[['exact',P(e),'ink'],['first order',P(a),'muted'],['second order',P(b),'red']],[-20,60,0,12],'disturbance d','root',[[d,e(d),'','ink']])
  const off=Math.abs(b(d)-e(d))
  return 'Exact '+round(e(d),3)+'. First order '+round(a(d),3)+'. Second order '+round(b(d),3)+', which is off by '+round(off,3)+'. '+(off<=.01?'Two corrections are enough here.':off<.3?'Another correction would be needed for the next digits.':'The disturbance is no longer small compared with 25.')
 })
})()

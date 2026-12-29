'use strict';
;(function(){
 termSliders([['Moment t (s)',.2,2.5,.1,2],['Step (s)',.01,1.5,.01,1]],(t,h)=>{
  const f=x=>5*x*x,m=(f(t+h)-f(t))/h
  termPlot('Distance fallen against time, with a line through two points of the curve',[['ball',steps(0,4,120).map(x=>[x,f(x)]),'red'],['line',steps(0,4,60).map(x=>[x,f(t)+m*(x-t)]),'neg']],[0,4,0,80],'Time (s)','Distance (m)',[[t,f(t),'','ink'],[t+h,f(t+h),'','ink']])
  return 'Over the step the ball falls '+round(f(t+h)-f(t),3)+' m, which is '+round(m,2)+' m/s on average. The derivative at this moment is 10t = '+round(10*t,2)+' m/s. '+(h<.03?'The line can no longer be told from the tangent.':'Make the step smaller.')
 })
})()

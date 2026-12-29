'use strict';
;(function(){
 const plus=(v,d)=>(+v).toFixed(d).replace('-','−')
 const S=h=>4/3*(h*h-9.8*h)
 termSliders([['Greatest height of the ball (m)',0,10,.1,1]],h=>{
  termPlot('Action of each path against its greatest height',[['',steps(0,10,100).map(x=>[x,S(x)]),'red']],[0,10,-40,10],'Greatest height (m)','Action (J s)',[[h,S(h),'','ink']])
  return 'With a greatest height of '+round(h,1)+' m the action is '+plus(S(h),1)+' J s. '+(Math.abs(h-4.9)<.06?'This is the smallest value, and the path that the ball takes.':Math.abs(h-4.9)<.6?'You are near the lowest point, where the curve is almost level.':h<4.9?'A higher path has a smaller action.':'A lower path has a smaller action.')
 })
})()

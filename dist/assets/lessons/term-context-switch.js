'use strict';
;(function(){
 const T=[.01,.02,.05,.1,.5,1,5,10,50,100]
 termSliders([['Length of a turn (step 1 to 10)',1,10,1,8],['Programs that want to run',2,50,1,10]],(k,n)=>{
  const t=T[k-1],waste=.005/(t+.005),wait=(n-1)*(t+.005)
  let g=svgTag(20,34,'one turn and its switch','muted')+svgBox(20,46,580*(1-waste),44,'neg')+svgBox(600-580*waste,46,580*waste,44,'red')+svgTag(20,120,'useful '+round(100-100*waste,2)+'%','neg')+svgTag(600,120,'switching '+round(100*waste,2)+'%','red','end')
  termShow(134,'A bar divided into useful time and switching time',g)
  return 'A turn lasts '+t+' ms. Switching takes '+round(waste*100,2)+'% of the time, and a program waits up to '+round(wait,wait<10?2:0)+' ms for its next turn. '+(wait>200?'You would notice this delay.':waste>.05?'The programs respond fast, but much work is wasted.':'Both costs are small.')
 })
})()

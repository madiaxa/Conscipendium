'use strict';
;(function(){
 termSliders([['Rhythm of the shaking (Hz)',.05,1.5,.01,.3],['Damping (%)',1,40,1,5]],(f,z)=>{
  z/=100;const A=x=>{const r=x/.5;return 1/Math.hypot(1-r*r,2*z*r)},mx=Math.max(4,Math.min(12,1/(2*z)*1.08))
  termPlot('Motion of the tower against the rhythm of the shaking',[['',steps(.05,1.5,300).map(x=>[x,Math.min(mx,A(x))]),'red']],[0,1.5,0,mx],'Rhythm (Hz)','Times the push',[[f,Math.min(mx,A(f)),'','ink']])
  return 'At '+round(f,2)+' Hz the tower moves '+round(A(f),1)+' times as far as under the same force held still. '+(Math.abs(f-.5)<.03?'This is resonance. Only the damping limits it.':f<.5?'It follows the slow force.':'It is too sluggish to follow such a quick force.')+(A(f)>mx?' The peak is higher than the drawing.':'')
 })
})()

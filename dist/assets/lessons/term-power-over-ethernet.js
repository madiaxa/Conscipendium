'use strict';
;(function(){
 termSliders([['Power that the device needs (W)',2,50,1,13],['Length of the cable (m)',5,100,5,60]],(p,l)=>{
  const R=.125*l,V=52,q=V*V-4*R*p,I=(V-Math.sqrt(q))/(2*R),loss=I*I*R,s=p+loss;let g=svgTag(20,30,'device: '+p+' W','neg')+svgTag(600,30,'lost in the cable: '+round(loss,1)+' W','red','end')+svgBox(20,46,580,40,'red')+svgBox(20,46,580*p/s,40,'neg')
  termShow(100,'Power from the switch, divided into use and loss',g)
  return 'The switch sends '+round(s,1)+' W with a current of '+round(I*1000,0)+' mA. '+round(100*loss/s,1)+'% stays in the cable as heat. The loss grows with the square of the current, so twice the power costs about four times the loss.'
 })
})()

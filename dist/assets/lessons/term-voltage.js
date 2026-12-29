'use strict';
;(function(){
 termSliders([['Voltage (V)',1,24,.5,9],['Resistance (Ω)',10,1000,10,450]],(v,r)=>{
  const i=v/r,h=v*7;let g=svgPath('M70 200V'+(200-h)+'H250L440 200H560','ink',4,'none')+svgSeg(20,200,600,200,'line')+svgArrow(44,200,44,Math.min(186,204-h),'red',4)+svgTag(600,30,'height of the hill: '+round(v,1)+' V','red','end')
  for(let k=0;k<6;k++){const t=k/6,x=t<.4?80+t*425:250+(t-.4)/.6*190,y=t<.4?200-h-8:200-h+(t-.4)/.6*h-10;g+=svgDot(x,y,6,'neg','neg')}g+=svgTag(460,176,'resistor','muted')
  termShow(214,'Charge as balls that a battery lifts and that roll down through a resistor',g)
  return round(v,1)+' V / '+r+' Ω = '+(i<.1?round(i*1000,1)+' mA':round(i,2)+' A')+'. Each coulomb delivers '+round(v,1)+' J. The power is '+(v*i<1?round(v*i*1000,0)+' mW':round(v*i,2)+' W')+'. Twice the voltage gives twice the current and four times the power.'
 })
})()

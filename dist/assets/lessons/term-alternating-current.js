'use strict';
;(function(){
 termSliders([['Frequency (Hz)',10,100,5,50],['Voltage marked on the socket (V)',100,240,5,230]],(f,v)=>{
  const top=v*Math.SQRT2
  termPlot('Voltage over 40 milliseconds as a sine wave, with the marked voltage as a dashed line',[['voltage',steps(0,40,400).map(t=>[t,top*Math.sin(2*Math.PI*f*t/1000)]),'red'],['marked value',[[0,v],[40,v]],'neg']],[0,40,-400,400],'Time (ms)','Voltage (V)')
  return 'The voltage runs from −'+Math.round(top)+' to +'+Math.round(top)+' V. One cycle takes '+round(1000/f,1)+' ms, and the voltage passes zero '+2*f+' times each second. The frequency changes the timing and leaves the peak alone.'
 })
})()

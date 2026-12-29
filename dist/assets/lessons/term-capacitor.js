'use strict';
;(function(){
 termSliders([['Resistance (ohms)',100,2000,100,1000],['Capacitance (thousandths of a farad)',.2,2,.1,1],['Time since the switch closed (s)',0,5,.1,1]],(R,C,t)=>{
  const tau=R*C/1000,V=s=>10*(1-Math.exp(-s/tau)),v=V(t)
  termPlot('Voltage of the capacitor against time as it is charged from 10 volts',[['',steps(0,5,200).map(s=>[s,V(s)]),'red']],[0,5,0,10],'Time (s)','Voltage (V)',[[t,v,round(v,1)+' V','ink']])
  return 'The time constant is '+round(tau,2)+' s. After '+round(t,1)+' s the capacitor has '+round(v,2)+' V, or '+Math.round(v*10)+'% of the full 10 V, and stores '+round(C/1000*v*v/2*1000,1)+' thousandths of a joule. After one time constant it is always about 63% full.'
 })
})()

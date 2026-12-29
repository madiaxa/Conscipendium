'use strict';
;(function(){
 termSliders([['Compression ratio',7,15,.5,10],['Octane number of the fuel',80,105,1,95],['Spark moved later (°)',0,12,1,0]],(r,o,s)=>{
  const T=300*(r**.32)*(1.52-.012*s),L=970+(o-95)*7,k=T-L,W=v=>560*Math.max(0,Math.min(1,(v-600)/500))
  const g=svgTag(30,30,'temperature of the last gas',k>0?'red':'neg')+svgBox(30,42,560,34,'soft')+svgBox(30,42,W(T),34,k>0?'red':'neg')+svgSeg(30+W(L),30,30+W(L),96,'ink',4)+svgTag(Math.min(480,Math.max(120,30+W(L))),120,'limit of the fuel','ink','middle')
  termShow(134,'A bar for the temperature of the last gas and a mark for the limit of the fuel',g)
  return (k>40?'Strong knock.':k>0?'Light knock.':k>-30?'Just quiet.':'Quiet, with a margin.')+(s>4?' The late spark costs power, because the gas has less time to push the piston.':k>0?' Try a later spark, a better fuel or less compression.':'')
 })
})()

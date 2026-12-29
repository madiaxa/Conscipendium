'use strict';
;(function(){
 const W=[['Microwave',30],['Infrared',.01],['Green light',.00053]]
 termChoice(W.map(w=>w[0]),(k,e)=>{
  const d=10**e,l=W[k][1],r=l/d,n=Math.min(300,Math.max(1,Math.round(r)));let g=svgLine(steps(0,1,120).map(t=>[20+580*t,60-34*Math.sin(2*Math.PI*t)]),'red',4)
  const w=580/Math.max(1,r);if(r<1)g+=svgBox(20,112,580,34,'soft','ink');else for(let i=0;i<n;i++)g+=svgBox(20+i*w,112,Math.max(.6,Math.min(w*.8,60*1+w*.2)),34,'neg')
  g+=svgTag(20,172,'one wavelength above, the parts below','muted')
  termShow(184,'One wavelength and the parts that fit into it',g)
  const f=v=>v>=1?round(v,1)+' mm':v>=.001?round(v*1000,1)+' µm':round(v*1e6,0)+' nm'
  return 'The wavelength is '+f(l)+' and one part measures '+f(d)+'. '+(r>=8?commas(r)+' parts fit into one wave. The wave feels a smooth substance.':r>=1?'Only about '+round(r,1)+' fit into one wave. The wave notices the single parts and is scattered.':'Each part is larger than the wave, so there is no common effect.')
 },[['Size of one part (as a power of ten, in mm)',-5,1,.1,.3]])
})()

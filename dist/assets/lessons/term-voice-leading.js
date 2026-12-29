'use strict';
;(function(){
 const C=[['F major',[[65,69,72],[60,65,69],[69,72,77]]],['G major',[[67,71,74],[59,62,67],[62,67,71]]],['A minor',[[69,72,76],[60,64,69],[64,69,72]]]],N=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','B♭','B']
 termChoice(C.map(c=>c[0]),(k,v)=>{
  const a=[60,64,67],b=C[k][1][v-1],Y=m=>222-(m-57)*8.6;let g=svgTag(150,20,'C major','ink','middle')+svgTag(470,20,C[k][0],'ink','middle'),s=0;a.forEach((n,i)=>{const d=b[i]-n;s+=Math.abs(d);g+=svgSeg(176,Y(n),444,Y(b[i]),d?'red':'neg',4)+svgDot(160,Y(n),12)+svgTag(134,Y(n)+6,N[n%12],'ink','end')+svgDot(460,Y(b[i]),12)+svgTag(486,Y(b[i])+6,N[b[i]%12])})
  termShow(240,'Three voices moving from one chord to the next, higher notes higher up',g)
  return 'Together the voices move '+s+(s===1?' semitone. ':' semitones. ')+a.map((n,i)=>{const d=b[i]-n;return N[n%12]+(d?' moves '+(d>0?'up ':'down ')+Math.abs(d):' stays')}).join(', ')+'.'+(s<=5?' This is the smooth way.':'')
 },[['Arrangement',1,3,1,1]])
})()

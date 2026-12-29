'use strict';
;(function(){
 const N=[[3,'long radio waves'],[2,'medium-wave radio'],[1,'short-wave radio'],[0,'FM radio and television'],[-1,'mobile phones and microwave ovens'],[-2,'radar'],[-3,'body scanners'],[-4,'heat radiation'],[-5,'warmth of your skin'],[-6,'near infrared, remote controls'],[-7,'ultraviolet'],[-8,'extreme ultraviolet'],[-9,'soft X-rays'],[-10,'medical X-rays'],[-11,'hard X-rays'],[-12,'gamma rays']]
 termSliders([['Steps toward shorter waves',0,15,1,3]],k=>{
  const e=N[k][0],f=3e8/10**e,unit=e>=3?'1 km':e>=0?10**e+' m':e>=-2?10**(e+2)+' cm':e===-3?'1 mm':e>=-6?10**(e+6)+' µm':e>=-9?10**(e+9)+' nm':10**(e+12)+' pm'
  const X=i=>30+i*37.3;let g=svgSeg(X(0),80,X(15),80,'line',14)+svgSeg(X(9.15),80,X(9.42),80,'red',26)+svgTag(X(9.3),48,'visible light','red','middle')+svgDot(X(k),80,11,'neg')+svgTag(X(0),120,'long','muted')+svgTag(X(15),120,'short','muted','end')
  g+=svgLine(steps(0,580,580).map(x=>[20+x,180-26*Math.sin(x/(60-k*3.5)*Math.PI*2/1.2)]),'neg',3)
  termShow(220,'The spectrum from long to short waves with a marker, and a sketch of a wave',g)
  return 'Wavelength about '+unit+', frequency about '+(f>=1e18?commas(f/1e18)+' million million million':f>=1e12?commas(f/1e12)+' million million':commas(f/1e6*100)/100>=1?commas(f/1e6)+' million':commas(f))+' Hz: '+N[k][1]+'. The wave below is a sketch and is not to scale.'
 })
})()

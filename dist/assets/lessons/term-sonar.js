'use strict';
;(function(){
 termSliders([['Position of the ship (km)',0,20,.2,4],['Speed of sound assumed (m/s)',1400,1600,10,1500]],(x,c)=>{
  const f=u=>3200-1900*Math.exp(-(((u-12)/2.6)**2))+260*Math.sin(u*1.1),X=u=>20+u*29,Y=d=>40+d*.052,t=2*f(x)/1500,m=u=>f(u)*c/1500,U=steps(0,20,120);let g=svgSeg(20,40,600,40,'neg',3)+svgPath('M20 226L'+U.map(u=>X(u).toFixed(1)+' '+Y(f(u)).toFixed(1)).join('L')+'L600 226Z','ink',2,'line')
  g+=svgLine(U.filter(u=>u<=x+.01).map(u=>[X(u),Y(m(u))]),'red',4)+svgSeg(X(x),42,X(x),Y(f(x)),'red',2,'5 5')+svgPath('M'+(X(x)-18)+' 28h36l-7 14h-22z','ink',2,'ink')
  termShow(230,'A ship above the sea floor with the measured depths as a red line',g)
  return 'The echo takes '+round(t,2)+' s. '+round(t,2)+' × '+commas(c)+' / 2 = '+commas(m(x))+' m. '+(Math.abs(c-1500)<5?'':'The true speed here is 1,500 m/s, so the depth is off by '+Math.round(Math.abs(m(x)-f(x)))+' m.')
 })
})()

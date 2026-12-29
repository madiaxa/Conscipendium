'use strict';
;(function(){
 termSliders([['Latitude of both cities (°)',0,75,1,41],['Difference in longitude (°)',10,180,5,70]],(p,l)=>{
  const R=6371,r=Math.PI/180,f=p*r,L=l*r,par=R*Math.cos(f)*L,c=2*Math.asin(Math.cos(f)*Math.sin(L/2)),X=u=>310+u*1.55,Y=v=>236-v*2.45,S=steps(-l/2,l/2,120)
  const lat=u=>Math.abs(l-180)<.1?(Math.abs(Math.abs(u)-90)<.01?p:90):Math.atan(Math.tan(f)*Math.cos(u*r)/Math.cos(L/2))/r;let g='';for(let a=0;a<=90;a+=15)g+=svgSeg(20,Y(a),600,Y(a),'line',1);for(let a=-180;a<=180;a+=30)g+=svgSeg(X(a),Y(0),X(a),Y(90),'line',1)
  g+=svgLine(S.map(u=>[X(u),Y(p)]),'neg',4,'8 5')+svgLine(S.map(u=>[X(u),Y(lat(u))]),'red',4)+svgDot(X(-l/2),Y(p),6)+svgDot(X(l/2),Y(p),6)+svgTag(20,262,'equator','muted')+svgTag(600,262,'red: geodesic, blue: same latitude','muted','end')
  termShow(272,'A flat map of the northern half with two routes between two cities',g)
  return 'Along the same latitude it is '+commas(par)+' km, along the great circle '+commas(R*c)+' km. '+(par-R*c<1?'On the equator the two routes are the same.':'The curved line on the map saves '+commas(par-R*c)+' km.')
 })
})()

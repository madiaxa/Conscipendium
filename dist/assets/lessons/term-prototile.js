'use strict';
;(function(){
 termSliders([['Corners of the shape',3,10,1,5]],n=>{
  const a=180-360/n,k=Math.floor(360/a+1e-9),R=n<5?84:n<7?66:46;let g='<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="270"/></clipPath></defs><g clip-path="url(#termClip)">',L=n<4?95:n<6?76:n<8?56:40
  for(let i=0;i<k;i++){let x=310,y=135,d=i*a;const P=[[x,y]];for(let j=0;j<n-1;j++){x+=L*Math.cos(d*Math.PI/180);y-=L*Math.sin(d*Math.PI/180);P.push([x,y]);d+=360/n}g+=svgPath('M'+P.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z','red',2,'tint')}
  g+='</g>'+svgDot(310,135,5);termShow(270,'Copies of a regular shape placed around one point',g)
  const r=360-k*a;return 'Each angle is '+round(a,1)+'°. '+k+' copies fit around the point and '+(r<.01?'close the circle. This shape can cover the plane.':'leave a gap of '+round(r,1)+'°. This shape alone cannot cover the plane.')
 })
})()

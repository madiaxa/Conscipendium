'use strict';
;(()=>{
const pi=Math.PI
sliders('#approachParams',[['k',-3,3,.1,1],['Power m in x = 10⁻ᵐ',1,9,1,2]],(k,m)=>{
 const x=10**(-m)
 $('#approachResult').textContent='Parabola · '+round(k/(1+k*k),7)+'   /   Straight line · '+round(k*x/(x*x+k*k),7)
})
sliders('#sectorParams',[['Radius',1,5,.1,3],['Half-angle (degrees)',5,180,5,90]],(r,d)=>{
 const theta=d*pi/180,c=Math.cos(theta),h=3*r*(1+c)/8,R=26*r
 let points=['310,154']
 for(let i=-120;i<=120;i++)points.push((310+R*Math.sin(theta*i/120))+','+(154-R*Math.cos(theta*i/120)))
 $('#sectorDiagram').innerHTML='<circle cx="310" cy="154" r="'+R+'" stroke="var(--muted)" fill="none" stroke-dasharray="4 5"/><polygon points="'+points.join(' ')+'" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/><path d="M310 6v296M157 154h306" stroke="var(--muted)"/><circle cx="310" cy="'+(154-h*26)+'" r="6" fill="var(--neg)"/>'
 $('#sectorRead').textContent='Volume '+round(2*pi*r**3*(1-c)/3)+' · Fraction of ball '+round((1-c)/2,4)+' · Mean height '+round(h)
})
sliders('#ringParams',[['Expansion a',-2,2,.1,.5],['Rotation b',-2,2,.1,1],['Vortex k',-3,3,.25,1],['Inner radius h',.1,1.9,.1,.7]],(a,b,k,h)=>{
 const t=2*pi,R=2
 let svg='<circle cx="310" cy="175" r="144" fill="var(--tint)" stroke="var(--red)"/><circle cx="310" cy="175" r="'+72*h+'" fill="var(--paper)" stroke="var(--red)"/>'
 function arrow(x,y,u,v,col){
  const len=Math.hypot(u,v)
  if(len<.01)return
  const sx=u/len,sy=v/len,z=Math.min(5,len*.45)
  svg+='<g transform="translate('+x+' '+y+') rotate('+(Math.atan2(sy,sx)*180/pi)+')" stroke="var(--'+col+')" fill="none" stroke-width="2"><path d="M0 0H'+len+' l-'+z+' '+(-.64*z)+' M'+len+' 0 l-'+z+' '+(.64*z)+'"/></g>'
 }
 for(let j=0;j<3;j++){
  const r=h+(2-h)*(j+.5)/3
  if(h>1.55&&j!==1)continue
  const n=Math.round(13*r+3)
  for(let i=0;i<n;i++){
   const x=r*Math.cos(t*i/n),y=r*Math.sin(t*i/n),w=b+k/(r*r),u=a*x-w*y,v=a*y+w*x
   const s=24/(1+Math.hypot(u,v))
   arrow(310+72*x-u*s/2,175-72*y+v*s/2,u*s,-v*s,'neg')
  }
 }
 arrow(323,31,-26,0,'red');arrow(310+Math.min(9,32*h),175+72*h,-Math.min(18,64*h),0,'red')
 $('#ringPlot').innerHTML=svg+'<g font-size="16" fill="var(--ink)"><text x="15" y="37">Outer ↺</text><text x="515" y="319">Inner ↻</text></g>'
 $('#ringRead').innerHTML='Circulation · '+round(t*(b*4+k))+' outer + ('+round(-t*(b*h*h+k))+') inner = '+round(t*b*(4-h*h))+'<br>Net flux · '+round(t*a*(4-h*h))+' &nbsp; Area · '+round(pi*(4-h*h))+'<br>Blue arrows show velocity direction with compressed lengths.'
})
practice('#thirdExam',[
 ['For the helix a=3, b=4, find curvature.','inverse length',.12,.001,'Divide a by squared speed.','3/(9+16)=3/25.'],
 ['Find the volume of the unit ball above the cone φ=π/3 (the sector containing the north pole).','cubic units',Math.PI/3,.001,'Integrate the sine from zero to π/3.','The solid angle is π. The radial integral is 1/3.'],
 ['Find counterclockwise circulation of (−2y,3x) on an ellipse of semiaxes 2 and 3.','work units',30*pi,.001,'Qₓ−Pᵧ is constant.','Multiply 5 by the area 6π.'],
 ['Find the outward flux of (x,2y,3z) through a unit cube.','flow units',6,.001,'The surface is closed.','Divergence is 1+2+3 and the cube volume is one.']
])
})();

'use strict';
;(function(){
 const fmt=n=>String(+n.toFixed(4)),pi=Math.PI
 const x=v=>180+v*29,y=v=>160-v*29
 const segment=(a,b,c,d,color='muted',dash=false)=>'<line x1="'+x(a)+'" y1="'+y(b)+'" x2="'+x(c)+'" y2="'+y(d)+'" stroke="var(--'+color+')" stroke-width="2" '+(dash?'stroke-dasharray="5 4"':'')+'/>'
 const ring=(a,b,r,solid=false)=>'<circle cx="'+x(a)+'" cy="'+y(b)+'" r="'+r+'" fill="var(--'+(solid?'ink':'paper')+')" stroke="var(--'+(solid?'ink':'red')+')" stroke-width="2.5"/>'
 const oval=(a,b,c='neg')=>'<ellipse cx="180" cy="160" rx="'+a*29+'" ry="'+b*29+'" fill="none" stroke="var(--'+c+')" stroke-width="'+(c==='neg'?3:1.25)+'"/>'
 const axes=segment(-5.6,0,5.6,0,'line')+segment(0,-5.4,0,5.4,'line')
 sliders('#elPins',[['Pin separation (cm)',0,9.8,.2,8],['Pencil parameter (degrees)',0,360,1,90]],(gap,deg)=>{
  const c=gap/2,b=Math.sqrt(25-c*c),t=deg*pi/180,u=5*Math.cos(t),v=b*Math.sin(t)
  const left=Math.hypot(u+c,v),right=Math.hypot(u-c,v)
  $('#elString').innerHTML=axes+oval(5,b)+segment(-c,0,u,v,'red')+segment(c,0,u,v,'red')+ring(-c,0,3,true)+ring(c,0,3,true)+ring(u,v,5)
  $('#elRead').textContent=(gap===0?'Circle. ':'')+'Focal distances '+fmt(left)+' + '+fmt(right)+' = 10 cm. Full height '+fmt(2*b)+' cm. Pencil ('+fmt(u)+', '+fmt(v)+') cm. Eccentricity '+fmt(c/5)+'.'
 })
 sliders('#elTurn',[['Ray angle (degrees)',0,360,1,45]],deg=>{
  const t=deg*pi/180,c=Math.cos(t),s=Math.sin(t),u=5*c,v=3*s
  const direction=(Math.atan2(v,u)*180/pi+360)%360
  $('#elCompass').innerHTML=axes+oval(5,5,'muted')+oval(3,3,'muted')+oval(5,3)+segment(0,0,u,5*s)+segment(u,5*s,u,v,'red',true)+segment(3*c,v,u,v,'red',true)+ring(u,5*s,2,true)+ring(3*c,v,2,true)+ring(u,v,5)
  $('#elPoint').textContent='Point ('+fmt(u)+', '+fmt(v)+') cm. Direction from the center '+fmt(direction)+'°. The ray supplies x from the outer circle and y from the inner circle.'
 })
 sliders('#elSize',[['Semimajor axis (cm)',1,60,1,50],['Short axis as a percentage of long axis',2,100,1,60],['Number of doublings after four sides',0,7,1,0]],(a,ratio,k)=>{
  const b=a*ratio/100,n=4*2**k,h=((a-b)/(a+b))**2
  const approx=pi*(a+b)*(1+3*h/(10+Math.sqrt(4-3*h)))
  let length=0,integral=0,pts=[],last=[a,0]
  for(let i=1;i<=n;i++){
   const t=2*pi*i/n,u=a*Math.cos(t),v=b*Math.sin(t)
   length+=Math.hypot(u-last[0],v-last[1])
   pts.push(x(5*u/a)+','+y(5*v/a))
   last=[u,v]
  }
  for(let i=0;i<4096;i++){
   const t=pi*(i+.5)/8192
   integral+=Math.hypot(a*Math.sin(t),b*Math.cos(t))*2*pi/4096
  }
  $('#elRim').innerHTML=axes+oval(5,5*b/a)+'<polygon points="'+pts.join(' ')+'" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="6 4"/>'
  $('#elLength').textContent='Semiaxes '+a+' and '+fmt(b)+' cm. Area '+fmt(pi*a*b)+' cm². '+n+' chords total '+fmt(length)+' cm. Numerical rim '+fmt(integral)+' cm. Shortfall '+fmt(integral-length)+' cm. Ramanujan estimate '+fmt(approx)+' cm.'
 })
 // Sixteen positions at equal times. Kepler's equation M = E − e sin E is solved by Newton's method.
 const anomaly=(M,e)=>{let E=M+e*Math.sin(M);for(let i=0;i<60;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));return E}
 sliders('#elOrbit',[['Eccentricity',0,.95,.01,.6]],e=>{
  const b=5*Math.sqrt(1-e*e),spots=Array.from({length:16},(_,k)=>anomaly(2*pi*k/16,e))
  $('#elOrbitPlot').innerHTML=axes+oval(5,b)+spots.map(E=>segment(5*e,0,5*Math.cos(E),b*Math.sin(E),'line')).join('')+spots.map(E=>ring(5*Math.cos(E),b*Math.sin(E),4)).join('')+ring(5*e,0,6,true)
  const near=(pi/2-e)/pi
  $('#elOrbitRead').textContent='Nearest distance '+round(1-e,2)+' a and farthest '+round(1+e,2)+' a. The body spends '+round(100*near,1)+'% of each orbit on the half nearer to the Sun. Neighboring lines from the Sun enclose equal areas.'
 })
})();

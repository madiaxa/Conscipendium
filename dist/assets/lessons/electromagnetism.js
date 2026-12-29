'use strict';
;(function(){
// Flux of a point charge at distance d from the center of a sphere of radius 1, by rings
sliders('#emFlux',[['Distance of the charge from the center',0,2,.02,0]],d0=>{
 const d=Math.abs(d0-1)<.005?(d0<1?.995:1.005):d0;let f=0;const N=4000
 for(let i=0;i<N;i++){const c=-1+2*(i+.5)/N,r2=1+d*d-2*d*c;f+=(1-d*c)/r2**1.5*(2/N)/2}
 const R=95,cx=230,cy=160;let g='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'
 for(let i=0;i<20;i++){const a=2*Math.PI*i/20,x=Math.cos(a),y=Math.sin(a),r2=(x-d)**2+y*y,r=Math.sqrt(r2),s=Math.min(52,34/r2);if(s<3)continue;g+=svgArrow(cx+R*x,cy-R*y,cx+R*x+s*(x-d)/r,cy-R*y-s*y/r,'red',2.5)}
 g+='<circle cx="'+(cx+R*d).toFixed(1)+'" cy="'+cy+'" r="9" fill="var(--ink)"/>'
 $('#emFluxPlot').innerHTML=g
 const inside=Math.abs(d0-1)<.005?null:d0<1
 $('#emFluxRead').innerHTML=inside===null?'The charge sits <b>in the skin</b>. Half of its lines leave through the balloon, but a real charge has some size, and the law needs it to be clearly inside or outside.':'The field on the skin lies between '+round(1/(1+d)**2,2)+' and '+(1/(1-d)**2<1000?round(1/(1-d)**2,2):commas(1/(1-d)**2))+' times its value for a charge in the center. The total flux is <b>'+round(Math.abs(f)<.0005?0:f,2)+' × Q/ε₀</b>.'
})
// Crossed fields. E up, B out of the page, m = q = B = 1
sliders('#emCross',[['Electric field E',0,1,.05,.5],['Starting speed to the right',-1,2,.05,0]],(E,v)=>{
 const pts=[],T=6*Math.PI,k=v-E;for(let i=0;i<=900;i++){const t=T*i/900;pts.push([E*t+k*Math.sin(t),k*(Math.cos(t)-1)])}
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),a=Math.min(...xs,-.5),b=Math.max(...xs,.5),c=Math.min(...ys,-.5),e=Math.max(...ys,.5),z=Math.min(540/(b-a),220/(e-c),60),X=x=>310+(x-(a+b)/2)*z,Y=y=>170-(y-(c+e)/2)*z
 let g='<path d="M'+pts.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')+'" fill="none" stroke="var(--red)" stroke-width="3.5"/><circle cx="'+X(0).toFixed(1)+'" cy="'+Y(0).toFixed(1)+'" r="7" fill="var(--ink)"/>'
 g+=svgTag(20,28,'E: up','muted')+svgTag(600,28,'B: toward you','muted','end')
 $('#emCrossPlot').innerHTML=g
 $('#emCrossRead').innerHTML=Math.abs(k)<1e-9?(E?'The two forces cancel. The charge runs <b>straight ahead</b> at the speed E/B = '+round(E,2)+'.':'Without speed and without E there is no force. The charge <b>stays at rest</b>.'):'The charge circles with radius <b>'+round(Math.abs(k),2)+'</b> while the center of the circle '+(E?'drifts to the right at the speed E/B = <b>'+round(E,2)+'</b>. It never gets away along E.':'stays in place.')
})
// Polarization
sliders('#emPol',[['Share of the brightness in y (%)',0,100,5,50],['Delay of y (°)',0,180,5,0],['Angle of the filter (°)',0,180,5,45]],(s,dd,al)=>{
 const a=Math.sqrt(1-s/100),b=Math.sqrt(s/100),d=dd*Math.PI/180,A=al*Math.PI/180,R=115,cx=310,cy=165
 let p='';for(let i=0;i<=240;i++){const w=2*Math.PI*i/240;p+=(i?'L':'M')+(cx+R*a*Math.cos(w)).toFixed(1)+' '+(cy-R*b*Math.cos(w-d)).toFixed(1)}
 let g=svgSeg(cx-150,cy,cx+150,cy,'line',2)+svgSeg(cx,cy-145,cx,cy+145,'line',2)+svgSeg(cx-140*Math.cos(A),cy+140*Math.sin(A),cx+140*Math.cos(A),cy-140*Math.sin(A),'neg',3,'9 6')+'<path d="'+p+'" fill="none" stroke="var(--red)" stroke-width="4"/>'
 g+=svgTag(24,30,'solid: tip of E','red')+svgTag(24,60,'dashed: filter','neg')+svgTag(cx+158,cy+6,'x','muted')+svgTag(cx+8,24,'y','muted')
 $('#emPolPlot').innerHTML=g
 const re=a*Math.cos(A)+b*Math.cos(d)*Math.sin(A),im=b*Math.sin(d)*Math.sin(A),I=re*re+im*im,S=2*a*b*Math.sin(d)
 $('#emPolRead').innerHTML='The field draws '+(Math.abs(S)>.9999?'a <b>circle</b>':Math.abs(S)<1e-6?'a <b>line</b>':'an <b>ellipse</b>')+'. The filter passes <b>'+round(100*I,1)+'%</b> of the brightness.'
})
// Classical collapse of hydrogen
sliders('#emFall',[['Starting radius, in units of 5.29 × 10⁻¹¹ m',.5,4,.1,1]],r=>{
 const T=1.5562*r**3,pts=[];for(let i=0;i<=600;i++){const x=1-(1-i/600)**3;pts.push([T*x,r*(1-i/600)])}
 const top=T<=1.6?1.6:T<=16?16:T<=50?50:100
 plotChart('#emFallPlot',[['radius',pts,'red']],[0,top,0,4],'time (10⁻¹¹ s)','radius')
 $('#emFallRead').innerHTML='The electron reaches the proton after <b>'+round(T,2)+' × 10⁻¹¹ s</b>, which is '+round(r**3,2)+' times as long as from the normal size.'
})
practice('#emPractice',[
['A charge of 3 × 10⁻⁹ C sits inside a closed box. What is the electric flux out of the box?','V m',339,1.5,'Neither the shape of the box nor the place of the charge matters.','3 × 10⁻⁹/8.854 × 10⁻¹² = 339 V m.'],
['A long wire carries 10 A. How strong is the magnetic field at a distance of 2 cm, in units of 10⁻⁴ T?','10⁻⁴ T',1,.005,'Integrate B around a circle.','B = μ₀I/(2πr) = 1.257 × 10⁻⁶ × 10/(2π × 0.02) = 1.0 × 10⁻⁴ T.'],
['A coil of 200 turns has an area of 0.005 m². The field through it rises from 0 to 0.3 T in 0.06 s. How large is the voltage?','V',5,.03,'Voltage is the rate of change of the total flux.','200 × 0.005 × 0.3/0.06 = 5 V.'],
['Light has an electric field with an amplitude of 600 V/m. How large is the amplitude of its magnetic field, in units of 10⁻⁶ T?','10⁻⁶ T',2,.01,'In a light wave B = E/c.','600/(3.00 × 10⁸) = 2.0 × 10⁻⁶ T.'],
['The acceleration of a charge is tripled. By which factor does its radiated power grow?','times',9,.01,'Look at the Larmor formula.','P is proportional to a², so by 9.']])
})();

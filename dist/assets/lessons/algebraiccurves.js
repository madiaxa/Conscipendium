'use strict';
;(function(){
const fmt=x=>String(Number(x.toFixed(4))).replace('-','−')
const seg=(x,y,a,b,c='muted',w=1)=>'<path stroke="var(--'+c+')" stroke-width="'+w+'" d="M'+x+' '+y+' L'+a+' '+b+'"/>'
const dot=(x,y,r=4,c='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>'
const label=(x,y,v)=>'<text x="'+x+'" y="'+y+'" fill="var(--ink)" font-size="16">'+v+'</text>'
sliders('#acTrace',[['Shape c',-1,1,.1,1],['Pencil time t',-1.5,1.5,.05,-1]],(c,t)=>{
 const x=t*t-c,y=t*x,dx=2*t,dy=3*t*t-c
 const h=155/(1.5*(2.25-c)),left=Math.max(c,.35),w=512/(left+2.25-c),X=v=>64+w*(v+left),Y=v=>180-h*v
 const pts=Array.from({length:401},(_,i)=>{const u=(i-200)/100;return X(u*u-c).toFixed(2)+','+Y(u*(u*u-c)).toFixed(2)})
 let g=seg(0,Y(0),640,Y(0))+seg(X(0),0,X(0),360)+label(616,203,'x')+label(X(0)+12,22,'y')
 for(let i=-1;i<=3;i++)if(X(i)>10&&X(i)<610)g+=seg(X(i),176,X(i),184)+label(X(i)-5,205,i)
 for(let i=-5;i<=5;i++)if(i&&Y(i)>18&&Y(i)<350)g+=seg(X(0)-4,Y(i),X(0)+4,Y(i))+label(X(0)-30,Y(i)+5,i)
 g+='<polyline fill="none" stroke="var(--ink)" stroke-width="3" points="'+pts.join(' ')+'"/>'+dot(X(0),Y(0),5,'ink')
 // At the cusp the first derivative is zero. The first surviving term is horizontal.
 const a=dx||dy?dx:1,b=dy
 g+=seg(X(x-10*a),Y(y-10*b),X(x+10*a),Y(y+10*b),'red',2)
 $('#acPlot').innerHTML=g+dot(X(x),Y(y),7)
 const state=c===0?'Cusp · one visit at t = 0.':c>0?'Node · two visits at t = ±'+fmt(Math.sqrt(c))+'.':'Acnode · the isolated origin has no real visit.'
 $('#acRead').textContent=state+' At the selected time, (x, y) = ('+fmt(x)+', '+fmt(y)+'). Velocity ('+fmt(dx)+', '+fmt(dy)+'). '+(dx?'Tangent slope '+fmt(dy/dx)+'.':dy?'Vertical tangent.':'The horizontal tangent comes from the quadratic term in x.')
})
sliders('#acGenus',[['Degree',2,10,1,4],['Ordinary nodes',0,10,1,1],['Ordinary cusps',0,10,1,0],['Punctures after normalization',0,6,1,0]],(d,n,c,p)=>{
 const arithmetic=(d-1)*(d-2)/2,g=arithmetic-n-c,h=2*g-2+p
 const start='Arithmetic genus '+arithmetic+'. Total δ = '+(n+c)+'. '
 $('#acBudget').textContent=start+(g<0?'Impossible for an irreducible curve. The defects exceed its arithmetic genus.':'If realized, genus '+g+', with '+(2*n+c)+' points over the singularities. After puncturing, χ = '+(-h)+'. '+(h>0?'Disk cover · area '+2*h+'π.':!g&&!p?'Sphere cover.':'Plane cover.'))
})
sliders('#acDisk',[['Starting radius',0,.94,.01,.8]],r=>{
 const distance=x=>Math.log((1+x)/(1-x)),s=r+.05
 const X=x=>320+x*140
 let g='<circle cx="320" cy="155" r="140" stroke="var(--ink)" stroke-width="2" fill="none"/>'+seg(180,155,460,155)
 for(let i=-4;i<=4;i++){
  const x=X(Math.tanh(i/2))
  g+=seg(x,147,x,163,'ink',1.5)
  if(Math.abs(i)<4)g+=label(x-5,i%2?190:139,i)
 }
 $('#acDiskPlot').innerHTML=g+seg(X(r),155,X(s),155,'red',5)+dot(X(r),155,3)+dot(X(s),155,3)
 $('#acDistance').textContent='Radius '+fmt(r)+' to '+fmt(s)+'. Distance from the center grows from '+fmt(distance(r))+' to '+fmt(distance(s))+'. This step measures '+fmt(distance(s)-distance(r))+' hyperbolic units.'
})
sliders('#acHeight',[['Center height h',0,2,.05,.6]],h=>{
 const x=320,y=240-75*h
 let g='<rect x="0" y="0" width="640" height="240" fill="var(--soft)"/>'
 g+=seg(0,240,640,240,'ink',2)+seg(x,0,x,240,'line')+label(16,229,'y > 0')+label(16,263,'y = 0')
 const circle=(cy,r,col,dash='')=>'<circle cx="320" cy="'+cy+'" r="'+r+'" stroke="var(--'+col+')" stroke-width="2.5" fill="none" stroke-dasharray="'+dash+'"/>'
 if(h>0&&h<1)g+='<path d="M'+(x-75*Math.sqrt(1-h*h))+' 240 a'+75*Math.sqrt(1-h*h)+' '+75*Math.sqrt(1-h*h)+' 0 0 1 '+150*Math.sqrt(1-h*h)+' 0" stroke="var(--muted)" stroke-width="2" fill="none"/>'
 g+='<defs><clipPath id="acSky"><rect width="640" height="240"/></clipPath></defs>'+circle(y,75,'muted','4 5')+'<g clip-path="url(#acSky)">'+circle(y,75,'red')+'</g>'+dot(x,y,3,'ink')
 if(h<=1)for(const sign of [-1,1])g+=dot(x+sign*75*Math.sqrt(1-h*h),240)
 $('#acArc').innerHTML=g
 const kind=h===0?'Geodesic · two ideal endpoints.':h<1?'Hypercycle · two ideal endpoints. The inner arc is the geodesic joining them.':h===1?'Horocycle · one ideal point.':'Hyperbolic circle · no ideal points. Hyperbolic center height '+fmt(Math.sqrt(h*h-1))+'.'
 $('#acBend').textContent=kind+' Geodesic curvature '+fmt(h)+'. The black dot is the Euclidean center.'
})
const cases=[[9,10,3,10,0,0],[10,18,5,9,4,0],[10,18,5,9,3,1],[4,7,2,0,5,0]]
let cut=0
function slices(){
 const [d,num,den,triples,doubles,singles]=cases[$('#acCase').selectedIndex]
 const cols=new Map()
 for(let j=0;3*j<=d;j++){
  const k=d-3*j,end=Math.ceil(k*num/den)
  for(let l=end-3*k;l<(k?end:1);l++){
   if(!cols.has(l))cols.set(l,[])
   cols.get(l).push(j)
  }
 }
 const C=[0,1,2].map(a=>[...cols.values()].filter(arr=>arr.length>a).length)
 const B=[3*triples+2*doubles+singles,2*triples+doubles,triples]
 const inj=C.every((c,i)=>c<=B[i]),sur=C.every((c,i)=>c>=B[i])
 const verdict=inj&&sur?'Unique solution for all target data.':inj?'Only the zero polynomial satisfies homogeneous conditions.':sur?'Every target is reached. Kernel dimension '+(C.reduce((sum,c,i)=>sum+c-B[i],0))+'.':'The lists cross. The test is inconclusive.'
 const X=l=>36+l*16,Y=j=>124-j*30
 let g=seg(25,140,632,140)
 for(let l=0;l<=35;l+=5)g+=label(X(l)-5,163,l)
 for(const [l,rows] of cols){
  const active=rows.length>cut
  if(active)g+=seg(X(l),Y(rows[0])+8,X(l),Y(rows.at(-1))-8,'line',12)
  rows.forEach((j,i)=>{g+=dot(X(l),Y(j),4.6,i===cut?'red':i<cut?'line':'ink')})
 }
 $('#acDots').innerHTML=g
 $('#acResult').textContent='s = '+num+'/'+den+'. At a = '+cut+', '+C[cut]+' columns survive against '+B[cut]+' conditions. C = ('+C.join(', ')+'), B = ('+B.join(', ')+'). '+verdict
}
$('#acCase').onchange=slices
sliders('#acSlice',[['Cut a · remove this many dots from the foot of each column',0,2,1,0]],a=>{cut=a;slices()})
})();

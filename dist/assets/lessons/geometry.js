'use strict';
;(()=>{
const pi=Math.PI
const txt=(x,y,s,c='ink',size=18)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="var(--'+c+')">'+s+'</text>'
const line=(x,y,u,v,c='muted',w=2)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"/>'
const dot=(x,y,r,c='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>'
sliders('#geoDiskVars',[['Circle center a',-2,2,.05,.5],['Point height p',.15,.8,.05,.45]],(a,p)=>{
 const b=(1+p*p)/(2*p),r=Math.sqrt(a*a+b*b-1),u=Math.abs(a)
 const x=310+154*a,y=180-154*b
 $('#geoDisk').innerHTML='<defs><clipPath id="unitDisk"><circle cx="310" cy="180" r="154"/></clipPath></defs><circle cx="310" cy="180" r="154" fill="var(--soft)" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 5"/>'+line(156,180,464,180,'neg',3)+'<circle cx="'+x+'" cy="'+y+'" r="'+154*r+'" stroke="var(--red)" fill="none" stroke-width="3.5" clip-path="url(#unitDisk)"/>'+dot(310,180-p*154,6,'ink')+txt(310,166-p*154,'P')+txt(122,187,'−1')+txt(491,187,'1')+(u>=1?dot(310+154*Math.sign(a)/(u+Math.sqrt(u*u-1)),180,6,'red'):'')
 $('#geoDiskReport').textContent=(u<1?'Ultraparallel · no intersection':u===1?'Limiting parallel · common ideal endpoint only':'Intersection at x = '+round(Math.sign(a)/(u+Math.sqrt(u*u-1))))+' · Center height '+round(b)+' · Distance to P from origin '+round(Math.log((1+p)/(1-p)))
})
sliders('#geoSide',[['Side length s',.1,1.45,.05,1]],s=>{
 const data=[['Hyperbolic',Math.cosh(s),-1],['Euclidean',1,0],['Elliptic',Math.cos(s),1]]
 $('#geoAngles').innerHTML='<table><tr><th>Metric</th><th>Each angle</th><th>Sum</th><th>Area</th></tr>'+data.map(([name,c,k])=>{
  const a=Math.acos(c/(1+c)),area=k?(3*a-pi)/k:Math.sqrt(3)*s*s/4
  return '<tr><td>'+name+'</td><td>'+round(a*180/pi,2)+'°</td><td>'+round(a*540/pi,2)+'°</td><td>'+round(area,5)+'</td></tr>'
 }).join('')+'</table>'
})
const sets=['∅','{a}','{b}','{a,b}','{c}','{a,c}','{b,c}','X']
const elems=[1,2,4],options=[1,2,4,3,5,6]
let opened=new Set([0,7])
function inspect(o){
 for(const x of o)for(const y of o)for(const [r,op] of [[x|y,'∪'],[x&y,'∩']])if(!o.has(r))return {missing:r,desc:sets[x]+' '+op+' '+sets[y]+' = '+sets[r]+' is missing.'}
 const os=[...o],t0=elems.every(a=>elems.every(b=>a===b||os.some(s=>!!(s&a)!==!!(s&b))))
 const t1=elems.every(a=>o.has(7^a)),connected=!os.some(a=>a&&a!==7&&o.has(7^a))
 return {t0,t1,connected,desc:'Topology · '+o.size+' open sets · '+(connected?'Connected':'Disconnected')+' · '+(t1?'T₁ and Hausdorff (discrete)':t0?'T₀ only':'Fails T₀')}
}
function closure(o){
 const v=new Set(o)
 for(let m=inspect(v);m.missing!==undefined;m=inspect(v))v.add(m.missing)
 return v
}
function readOpen(){
 $$('#geoSubsets button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(opened.has(options[i])));b.textContent=(opened.has(options[i])?'✓ ':'+ ')+sets[options[i]]})
 $('#geoOpen').textContent=inspect(opened).desc
}
$('#geoSubsets').innerHTML=options.map(()=>'<button type="button"></button>').join('')
function custom(){ $$('#geoPresets button').forEach(b=>b.setAttribute('aria-pressed','false'));readOpen() }
$$('#geoSubsets button').forEach((b,i)=>b.onclick=()=>{const x=options[i];if(opened.has(x))opened.delete(x);else opened.add(x);custom()})
$('#geoClose').onclick=()=>{opened=closure(opened);custom()}
bank('#geoPresets',['Missing set','Indiscrete','Nested','Discrete'],i=>{opened=new Set([0,7,...[[3,6],[],[1,3],options][i]]);readOpen()})
bank('#geoGlueChoices',['Cylinder','Möbius band','Torus','Klein bottle'],i=>{
 const flip=i%2,pair=i>1
 const labels=pair?['A','A','A','A']:flip?['A','B','B','A']:['A','A','B','B']
 let svg='<rect x="185" y="40" width="250" height="208" fill="var(--soft)" stroke="var(--muted)" stroke-width="2" stroke-dasharray="7 6"/>'
 function edge(x,y,u,v,c){
  return line(x,y,u,v,c,4)+'<path d="M-11 -8L2 0L-11 8" transform="translate('+((x+u)/2)+' '+((y+v)/2)+')rotate('+Math.atan2(v-y,u-x)*180/pi+')" fill="none" stroke="var(--'+c+')" stroke-width="4"/>'
 }
 svg+=edge(185,248,185,40,'red')+edge(435,flip?40:248,435,flip?248:40,'red')
 if(pair)svg+=edge(185,40,435,40,'neg')+edge(185,248,435,248,'neg')
 ;[[185,40],[435,40],[185,248],[435,248]].forEach(([x,y],j)=>{svg+=dot(x,y,5,'ink')+txt(x+(x<300?-21:21),y+6,labels[j])})
 $('#geoGlueArt').innerHTML=svg+txt(310,151,'One face')+txt(310,24,pair?'Pair 2':'Free edge','muted',16)
 $('#geoGlueReport').textContent=(pair?'1 vertex − 2 edges':'2 vertices − 3 edges')+' + 1 face = 0 · '+(flip?'Nonorientable':'Orientable')+' · Boundary circles '+(pair?0:flip?1:2)
})
sliders('#geoGroupVars',[['Step x',-3,3,.25,2],['Step y',-3,3,.25,1],['Sol height z',-2,2,.1,.5]],(x,y,z)=>{
 $('#geoGroups').textContent='Nil · Final point (0, 0, '+round(x*y,3)+'). Sol · x length '+round(Math.abs(x)*Math.exp(z))+' and y length '+round(Math.abs(y)*Math.exp(-z))+'. Rectangle area '+round(Math.abs(x*y))+'.'
})
sliders('#geoFourVars',[['Angle α (degrees)',0,360,5,35],['Angle β (degrees)',0,360,5,110]],(a,b)=>{
 let vec=[],svg=''
 ;[[158,3,a,'xy','red'],[461,2,b,'zw','neg']].forEach(([cx,r,d,label,col])=>{
  const x=r*Math.cos(d*pi/180),y=r*Math.sin(d*pi/180)
  vec.push(x,y)
  svg+=line(cx-123,146,cx+123,146)+line(cx,24,cx,266)+'<circle cx="'+cx+'" cy="146" r="'+r*35+'" fill="none" stroke="var(--line)" stroke-width="2"/>'+line(cx,146,cx+x*35,146-y*35,col,4)+dot(cx+x*35,146-y*35,6,col)+txt(cx,286,label+' plane')
 })
 $('#geoFour').innerHTML=svg
 $('#geoFourRead').textContent='Vector ('+vec.map(v=>round(v,2)).join(', ')+') · Length '+round(Math.hypot(...vec),5)+' · Squared length '+round(vec.reduce((s,v)=>s+v*v,0),2)
})
let form=0,m=1,n=1
function showForm(){
 const v=[2*m*n,m*m+n*n,m*m-n*n][form]
 $('#geoFormResult').textContent=['2mn','m² + n²','m² − n²'][form]+' = '+v+' · '+(v%2?'Odd':'Even')+' square · Signature '+[0,2,0][form]+(m===0&&n===0?' · This is the zero class.':'')
}
bank('#geoFormMode',['S² × S²','Two positive lines','One of each sign'],i=>{form=i;showForm()})
sliders('#geoFormVars',[['Coefficient m',-5,5,1,1],['Coefficient n',-5,5,1,1]],(x,y)=>{m=x;n=y;showForm()})
practice('#geoQuiz',[
 ['How many open sets does the discrete topology on four points have?','sets',16,0,'Each point is either in or out.','2⁴ subsets qualify.'],
 ['Find the Euler characteristic of the orientable closed surface with five handles.','Euler characteristic',-8,0,'Start with the sphere.','2−2×5 = −8.'],
 ['Compute χ for the connected sum of four copies of S¹ × S³.','Euler characteristic',-6,0,'There are three gluings.','The summands have zero Euler characteristic. Each gluing subtracts two.'],
 ['Find the area of a hyperbolic triangle of angles 30°, 40°, 50° in curvature −1.','square units',pi/3,.001,'Find the defect in radians.','The angle sum is 120°, so the defect is π/3.']
])
})();
;(function(){
 const show=(k,s)=>$('#gm'+k).textContent=s
 const names=Array.from({length:7},(_,i)=>(i+1).toString(2).padStart(3,'0'))
 // Corners 1, 2, 4 and midpoints 3, 6, 5. The remaining point is 7.
 const h=174*Math.sqrt(3),cy=42+2*h/3
 const pts=[null,[240,42],[66,42+h],[153,42+h/2],[414,42+h],[327,42+h/2],[240,42+h],[240,cy]]
 let a=1,b=2
 function draw(){
  let g=''
  for(const [i,j] of [[1,2],[1,4],[2,4],[1,6],[2,5],[4,3],[3,5]]){
   const set=[i,j,i^j],selected=a!==b&&set.includes(a)&&set.includes(b)
   const tag=i===3?'<circle cx="240" cy="'+cy+'" r="'+h/3+'"':'<path d="M'+pts[i]+'L'+pts[j]+'"'
   g+=tag+' fill="none" stroke="var(--'+(selected?'red':'muted')+')" stroke-width="'+(selected?5:1.5)+'"/>'
  }
  for(let i=1;i<8;i++){
   const [x,y]=pts[i]
   g+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="var(--'+([a,b,a^b].includes(i)?'red':'ink')+')"/><text font-size="17" text-anchor="middle" fill="var(--ink)" x="'+(x+(i===3?-28:i===5?28:i===7?26:0))+'" y="'+(y+(i===1?-14:i===7?-5:i===3||i===5?4:27))+'">'+names[i-1]+'</text>'
  }
  $('#gmFano').innerHTML=g
  show('Line',a===b?'Choose two different stations.':names[a-1]+' + '+names[b-1]+' = '+names[(a^b)-1]+' · the three stations on one route.')
 }
 bank('#gmA',names.map(n=>'From '+n),i=>{a=i+1;draw()})
 bank('#gmB',names.map(n=>'To '+n),i=>{b=i+1;draw()},1)
 sliders('#gmHorizon',[['Coefficient k',-1,1,.25,.5]],k=>{
  const val=(x,w)=>Math.abs(w)<1e-8?'horizon':round(x/w)
  show('Points',[-4,-2,-1,0,1,2,4].map(x=>x+' → '+val(x,1+k*x)).concat('direction → '+val(1,k)).join(' · '))
 })
 sliders('#gmSSA',[['Angle (degrees)',10,145,5,30],['Radius',1,13,.5,7]],(angle,r)=>{
  const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180),d=r*r-100*s*s
  const ts=(Math.abs(d)<1e-7?[10*c]:d<0?[]:[10*c-Math.sqrt(d),10*c+Math.sqrt(d)]).filter(x=>x>1e-7)
  const xy=t=>[212+10*t*c,186-10*t*s]
  $('#gmRay').innerHTML='<circle cx="312" cy="186" r="'+r*10+'" stroke="var(--muted)" fill="none"/><path d="M312 186H212L'+xy(26)+'" stroke="var(--ink)" stroke-width="2" fill="none"/><g fill="var(--ink)" font-size="16"><text x="201" y="208">A</text><text x="306" y="208">B</text></g>'+ts.map(t=>'<path d="M312 186L'+xy(t)+'" stroke="var(--red)" stroke-width="2"/><circle cx="'+xy(t)[0]+'" cy="'+xy(t)[1]+'" r="5" fill="var(--red)"/>').join('')
  show('Hits','Height '+round(10*s)+' · triangles '+ts.length+(ts.length?' · possible AC lengths '+ts.map(t=>round(t)).join(' and '):''))
 })
 sliders('#gmBoost',[['Δt (s)',-8,8,1,3],['Δx (light-seconds)',-8,8,1,5],['Speed fraction',-.95,.95,.05,.6]],(t,x,v)=>{
  const g=1/Math.sqrt(1-v*v),i=t*t-x*x
  show('Interval',(i>0?'Timelike':i<0?'Spacelike':x||t?'Lightlike':'Same event')+' · Δt′ = '+round(g*(t-v*x))+' s · Δx′ = '+round(g*(x-v*t))+' light-seconds · interval '+i+' s²')
 })
})();

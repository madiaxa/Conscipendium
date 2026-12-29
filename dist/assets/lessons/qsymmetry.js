'use strict';
;(function(){
const frac=v=>{const n=Math.round(2*v);return (n<0?'−':'')+(n%2?Math.abs(n)+'/2':Math.abs(n)/2)}
// Two neutron paths, one with a turned spin
sliders('#syTurn',[['Rotation θ in degrees',0,720,10,0]],a=>{
 const f=t=>(1+Math.cos(t*Math.PI/360))/2,pts=[];for(let t=0;t<=720;t+=6)pts.push([t,f(t)])
 plotChart('#syTurnPlot',[['counting rate',pts,'red']],[0,720,0,1],'rotation in degrees','share of the largest rate',[[a,f(a),'','red']])
 $('#syTurnRead').innerHTML='The rate is <b>'+round(100*f(a),1)+'%</b> of the largest one, and the average overlap of the turned spin with the old one is <b>cos(θ/2) = '+round(Math.abs(Math.cos(a*Math.PI/360))<1e-9?0:Math.cos(a*Math.PI/360),2)+'</b>.'+(a===360?' A full turn has reversed the sign.':a===720?' Two full turns restore the state.':'')
})
// Sorting |m₁, m₂⟩ into multiplets
sliders('#syAdd',[['Spin j₁',0,2.5,.5,1],['Spin j₂',0,2.5,.5,.5]],(a,b)=>{
 const A=2*a+1,B=2*b+1,X=i=>110+48*(A-1-i),Y=l=>52+44*l;let g='',list=[]
 for(let k=0;k<Math.min(A,B);k++){
  let d='M'+X(0)+' '+Y(k);for(let i=1;i<=A-1-k;i++)d+='L'+X(i)+' '+Y(k);for(let l=k+1;l<B;l++)d+='L'+X(A-1-k)+' '+Y(l)
  g+='<path d="'+d+'" fill="none" stroke="var(--'+(k%2?'ink':'red')+')" stroke-width="'+(9-k)+'" stroke-linejoin="round" stroke-linecap="round" opacity=".45"/>'
  list.push(a+b-k);g+=svgTag(420,56+36*k,'j = '+frac(a+b-k)+', '+(2*(a+b-k)+1)+(a+b-k?' states':' state'),k%2?'ink':'red')
 }
 for(let i=0;i<A;i++)for(let l=0;l<B;l++)g+='<circle cx="'+X(i)+'" cy="'+Y(l)+'" r="6" fill="var(--ink)"/>'
 for(let i=0;i<A;i++)g+=svgTag(X(i),Y(B-1)+34,frac(a-i),'muted','middle')
 for(let l=0;l<B;l++)g+=svgTag(76,Y(l)+6,frac(b-l),'muted','end')
 g+=svgTag(20,26,'m₂','muted')+svgTag(X(0)+34,Y(B-1)+34,'m₁','muted')
 $('#syAddPlot').innerHTML=g
 $('#syAddRead').innerHTML='<b>'+A+' × '+B+' = '+A*B+'</b> states fall into <b>'+list.length+'</b> multiplet'+(list.length>1?'s':'')+' with j = '+list.map(frac).join(', ')+'.'
})
// Dipole decays: squares of Clebsch–Gordan coefficients
const fact=n=>n<2?1:n*fact(n-1)
function cg(a,p,b,q,j,m){
 if(Math.abs(p+q-m)>1e-9||j>a+b||j<Math.abs(a-b)||Math.abs(p)>a||Math.abs(q)>b||Math.abs(m)>j)return 0
 let s=0;for(let k=0;k<20;k++){const t=[a+b-j-k,a-p-k,b+q-k,j-b+p+k,j-a-q+k];if(t.some(v=>v<-1e-9))continue;s+=(k%2?-1:1)/(fact(k)*t.map(v=>fact(Math.round(v))).reduce((x,y)=>x*y))}
 return s*Math.sqrt((2*j+1)*fact(j+a-b)*fact(j-a+b)*fact(a+b-j)/fact(a+b+j+1))*Math.sqrt(fact(j+m)*fact(j-m)*fact(a-p)*fact(a+p)*fact(b-q)*fact(b+q))
}
const share=v=>{for(const n of[1,2,3,4,5,6,10,15])if(Math.abs(v*n-Math.round(v*n))<1e-6)return n===1?String(Math.round(v)):Math.round(v*n)+'/'+n;return round(v,2)}
const cases=[[1.5,.5],[1,0],[1,1],[2,1],[.5,.5]]
bank('#syEckKind',cases.map(([u,l])=>frac(u)+' to '+frac(l)),i=>{
 const [u,l]=cases[i],X=m=>310+112*m;let lines='',tags='',count=0,missing=[]
 for(let m=-u;m<=u;m++)for(const q of[-1,0,1]){
  const n=m+q;if(Math.abs(n)>l)continue
  const v=cg(l,n,1,-q,u,m)**2;if(v<1e-9){missing.push(frac(m)+' to '+frac(n));continue}
  count++;lines+=svgSeg(X(m),86,X(n),262,'red',1+7*v)
  const t=q>0?.26:q?.66:.46;tags+='<text x="'+(X(m)+112*q*t).toFixed(1)+'" y="'+(86+176*t+6).toFixed(1)+'" font-size="16" text-anchor="middle" fill="var(--ink)" stroke="var(--paper)" stroke-width="7" stroke-linejoin="round" paint-order="stroke">'+share(v)+'</text>'
 }
 let g=lines+tags
 for(let m=-u;m<=u;m++)g+=svgSeg(X(m)-34,84,X(m)+34,84,'ink',5)+svgTag(X(m),66,frac(m),'ink','middle')
 for(let m=-l;m<=l;m++)g+=svgSeg(X(m)-34,264,X(m)+34,264,'ink',5)+svgTag(X(m),296,frac(m),'ink','middle')
 g+=svgTag(12,28,'upper states, m','muted')+svgTag(12,328,'lower states, m′','muted')
 $('#syEckPlot').innerHTML=g
 $('#syEckRead').innerHTML='<b>'+count+'</b> lines. The shares of every upper state add up to <b>1</b>.'+(missing.length?' No line from m = '+missing.join(', ')+'.':'')
})
// Restriction of a rotation multiplet to the rotations of a cube
const size=[1,8,6,6,3],turn=[0,120,180,90,180],irreps=[['A₁',1,[1,1,1,1,1]],['A₂',1,[1,1,-1,-1,1]],['E',2,[2,-1,0,0,2]],['T₁',3,[3,0,-1,1,-1]],['T₂',3,[3,0,1,-1,-1]]]
sliders('#syCube',[['Angular momentum ℓ',0,8,1,1]],l=>{
 const chi=turn.map(t=>t?Math.sin((l+.5)*t*Math.PI/180)/Math.sin(t*Math.PI/360):2*l+1),parts=[]
 for(const [name,dim,c] of irreps){const n=Math.round(c.reduce((s,v,i)=>s+v*chi[i]*size[i],0)/24);for(let i=0;i<n;i++)parts.push([name,dim])}
 const gap=Math.min(56,250/parts.length),y0=150-gap*(parts.length-1)/2
 let g=svgSeg(40,150,190,150,'ink',5)+svgTag(115,126,'ℓ = '+l,'ink','middle')+svgTag(115,184,(2*l+1)+(l?' states':' state'),'muted','middle')
 parts.forEach(([name,dim],i)=>{const y=y0+gap*i;g+=svgSeg(194,150,316,y,'muted',2,'5 5');for(let k=0;k<dim;k++)g+=svgSeg(322+46*k,y,362+46*k,y,'red',5);g+=svgTag(480,y+6,name+', '+dim+(dim>1?' states':' state'))})
 $('#syCubePlot').innerHTML=g
 $('#syCubeRead').innerHTML='The '+(2*l+1)+' state'+(l?'s':'')+' may split into <b>'+parts.length+'</b> level'+(parts.length>1?'s':'')+': <b>'+parts.map(p=>p[0]).join(' + ')+'</b>.'+(parts.length===1?' The cube cannot split this level.':'')
})
// Spin 1 and spin 3/2 in a crystal field
let spin=0,bend=0,field=0
const levels=(s,e,b)=>s?[1.25+b/2-Math.sqrt((1+b)**2+3*e*e),1.25-b/2-Math.sqrt((1-b)**2+3*e*e),1.25+b/2+Math.sqrt((1+b)**2+3*e*e),1.25-b/2+Math.sqrt((1-b)**2+3*e*e)]:[0,1-Math.hypot(e,b),1+Math.hypot(e,b)]
function drawKram(){
 const n=spin?4:3,series=[];for(let i=0;i<n;i++){const pts=[];for(let k=0;k<=100;k++)pts.push([k/100,levels(spin,k/100,field)[i]]);series.push(['',pts,i%2?'ink':'red'])}
 const now=levels(spin,bend,field),apart=[...new Set(now.map(v=>Math.round(v*1e6)))].length
 plotChart('#syKramPlot',series,[0,1,spin?-1:-.5,spin?5:2.5],'distortion e','energy',now.map(v=>[bend,v,'','ink']))
 $('#syKramRead').innerHTML='<b>'+apart+'</b> different level'+(apart>1?'s':'')+' for '+n+' states. '+(spin?field?'The field has broken the pairs.':'At zero field each level holds a pair, whatever the distortion.':apart===3?'Nothing protects a pair here.':field||bend?'Two levels cross at this point.':'The pair at 1 is due to the symmetry around the axis. Distort the crystal.')
}
sliders('#syKram',[['Distortion e',0,1,.05,0],['Magnetic field b',0,1,.05,0]],(e,b)=>{bend=e;field=b;drawKram()})
bank('#syKramKind',['Spin 1','Spin 3/2'],i=>{spin=i;drawKram()})
practice('#syPractice',[
['Two particles have the spins 3/2 and 1. How many states does the largest multiplet of the total spin have?','states',6,.01,'The largest j is the sum of both.','j = 5/2, so 2j + 1 = 6.'],
['An atom has L = 1, S = 1/2 and J = 3/2. What is its Landé factor?','units',1.333,.005,'Insert the values in 1 + (J(J + 1) + S(S + 1) − L(L + 1))/(2J(J + 1)).','1 + (3.75 + 0.75 − 2)/7.5 = 4/3.'],
['An upper state with j = 3/2, m = 1/2 decays to j = 1/2 by dipole light. Which share goes to m′ = 1/2?','units',.6667,.005,'You need the square of ⟨½ ½, 1 0|3/2 1/2⟩.','The coefficient is √(2/3), so the share is 2/3.'],
['How many states of hydrogen have n = 4, without counting the spin?','states',16,.01,'The symmetry of the Kepler problem joins all ℓ below n.','1 + 3 + 5 + 7 = 16.'],
['An f electron has ℓ = 3. Into how many levels can a cube split its seven states?','levels',3,.01,'No level may hold more than three states, and one part has a single state.','A₂ + T₁ + T₂, with 1 + 3 + 3 states.'],
['The spin of a neutron turns at 1.832 × 10⁸ radians per second in a field of 1 tesla. How long must it stay in 1 millitesla for a turn of 720°?','microseconds',68.6,.5,'720° are 4π radians.','4π/(1.832 × 10⁵ per second) = 6.86 × 10⁻⁵ s.']])
})();

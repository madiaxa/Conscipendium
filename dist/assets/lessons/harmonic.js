'use strict';
;(function(){
const N=12,hours=new Set([0,4,8])
$('#haHours').innerHTML=Array.from({length:N},(_,i)=>'<button type="button">'+(i||12)+'</button>').join('')
const buttons=$$('#haHours button')
function clock(){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(hours.has(i))))
 const size=Array.from({length:N},(_,k)=>{let c=0,s=0;hours.forEach(x=>{const a=-2*Math.PI*k*x/N;c+=Math.cos(a);s+=Math.sin(a)});return Math.hypot(c,s)}),top=Math.max(1,hours.size)
 let g=svgTag(30,30,'Size of f̂(k), from 0 to '+top,'muted')
 size.forEach((v,k)=>{const h=220*v/top,x=36+k*47;g+='<rect x="'+x+'" y="'+(275-h).toFixed(1)+'" width="32" height="'+h.toFixed(1)+'" fill="var(--'+(k?'node':'soft')+')" stroke="var(--red)" stroke-width="2"/>'+svgTag(x+16,302,k,'ink','middle')})
 $('#haClockPlot').innerHTML=g+svgSeg(26,275,602,275,'ink',2)
 const live=size.map((v,k)=>[v,k]).filter(t=>t[0]>1e-9).map(t=>t[1])
 $('#haClockRead').innerHTML=hours.size?'<b>'+hours.size+(hours.size===1?' mark':' marks')+' and '+live.length+' frequencies that are not 0: '+live.join(', ')+'.</b> The product '+hours.size+' × '+live.length+' = '+hours.size*live.length+(hours.size*live.length===12?' is exactly 12, the smallest value possible.':' is at least 12, as it must be.'):'No hour is marked, so the transform is 0. Mark at least one hour.'
}
buttons.forEach((b,i)=>b.onclick=()=>{hours.has(i)?hours.delete(i):hours.add(i);clock()})
clock()

const need=t=>{let n=0;while(2*Math.exp(-Math.PI*n*n*t)>1e-10)n++;return n}
sliders('#haTheta',[['t, as a power of 10',-2,2,.1,-1]],e=>{
 const t=10**e,sum=u=>{let s=1;for(let n=1;n<60;n++)s+=2*Math.exp(-Math.PI*n*n*u);return s},A=sum(t),B=sum(1/t)/Math.sqrt(t)
 const half=(y0,u,h,name,c)=>{let d='',g=svgTag(20,y0-104,name,'ink')+svgSeg(20,y0,600,y0,'line',2);for(let i=0;i<=290;i++){const x=(i-145)/145*8;d+=(i?'L':'M')+(310+x*36).toFixed(1)+' '+(y0-90*Math.exp(-Math.PI*x*x*u)).toFixed(1)}
  for(let n=-8;n<=8;n++){const v=90*Math.exp(-Math.PI*n*n*u),X=310+36*n;g+=svgSeg(X,y0,X,y0-v,c,3)+'<circle cx="'+X+'" cy="'+(y0-v).toFixed(1)+'" r="4" fill="var(--'+c+')"/>'}
  return g+'<path d="'+d+'" fill="none" stroke="var(--'+c+')" stroke-width="2"/>'}
 $('#haThetaPlot').innerHTML=half(150,t,1,'The bell curve, height 1','red')+half(320,1/t,1,'Its transform, height '+round(1/Math.sqrt(t),2),'neg')
 const a=need(t),b=need(1/t),w=n=>n===1?'only the term n = 0':'the terms up to n = '+(n-1)
 $('#haThetaRead').innerHTML='<b>t = '+(t<.1||t>=10?round(t,t<.1?3:1):round(t,2))+'. The left side is '+A.toFixed(10)+' and the right side '+B.toFixed(10)+'.</b> To reach an error near 10⁻¹⁰, the left side needs '+w(a)+' and the right side '+w(b)+'.'
})

sliders('#haWalk',[['Hours on the clock',3,24,1,12],['Steps',0,300,1,20],['Chance to stay in place (%)',0,60,5,0]],(n,m,r)=>{
 const stay=r/100,hat=k=>stay+(1-stay)*Math.cos(2*Math.PI*k/n)
 const p=Array.from({length:n},(_,x)=>{let s=0;for(let k=0;k<n;k++)s+=(m?hat(k)**m:1)*Math.cos(2*Math.PI*k*x/n);return Math.max(0,s/n)})
 const top=Math.max(...p),w=560/n
 let g=svgTag(30,28,'Tallest bar: '+round(100*top,1)+'%','muted')
 p.forEach((v,x)=>{const h=200*v/top;g+='<rect x="'+(30+x*w).toFixed(1)+'" y="'+(255-h).toFixed(1)+'" width="'+(w*.8).toFixed(1)+'" height="'+h.toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="1.5"/>';if(n<=12||x%3===0)g+=svgTag(30+x*w+w*.4,282,x||n,'ink','middle')})
 const even=255-200/n/top
 $('#haWalkPlot').innerHTML=g+svgSeg(24,even,596,even,'neg',2.5,'8 5')+svgSeg(24,255,596,255,'ink',2)
 const gap=p.reduce((s,v)=>s+Math.abs(v-1/n),0)/2,slow=Math.max(...Array.from({length:n-1},(_,i)=>Math.abs(hat(i+1))))
 $('#haWalkRead').innerHTML='<b>After '+m+(m===1?' step':' steps')+' the distance from the even distribution is '+round(gap,3)+'.</b> '+(slow>1-1e-9?'One frequency has size 1 and never fades, so the walk alternates between even and odd hours.':'The slowest frequency shrinks by the factor '+round(slow,3)+' with each step. The dashed line marks the even distribution.')
})
practice('#haPractice',[
 ['How many characters does the group ℤ/4 × ℤ/6 have?','characters',24,.01,'There are as many as elements.','4 × 6 = 24.'],
 ['On a clock with 15 hours, H consists of the multiples of 5. How many characters are 1 on all of H?','characters',5,.01,'|H| × |H⊥| = 15.','H has 3 elements, so there are 15/3 = 5.'],
 ['Add e^(−πn²/4) over all whole n. Give the total to 4 decimals.','decimal form',2.00001,.0002,'Use Poisson’s formula with t = 1/4.','1/√t = 2, and the total is 2(1 + 2e^(−4π) + …) ≈ 2.00001.'],
 ['A walk on a clock with 8 hours stays with probability 1/2 and otherwise moves one hour either way. What is the transform of one step at k = 4?','whole numbers',0,.001,'1/2 + (1/2) cos(2πk/8).','cos π = −1, so it is 1/2 − 1/2 = 0. This frequency vanishes after a single step.']
])
})();

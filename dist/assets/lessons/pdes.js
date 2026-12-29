'use strict';
;(function(){
// Burgers without friction
sliders('#pdBurg',[['Time',0,2,.05,.5]],t=>{
 const a=[],b=[];for(let i=-200;i<=600;i++){const s=2*Math.PI*i/400;a.push([s+t*Math.sin(s),Math.sin(s)]);b.push([s,Math.sin(s)])}
 plotChart('#pdBurgPlot',[['now',a,'red'],['start',b,'muted']],[0,6.2832,-1.5,1.5],'x','u',[[3.1416,0,'','ink']])
 $('#pdBurgRead').innerHTML=t<1-1e-9?'The steepest slope is <b>−'+round(1/(1-t),2)+'</b>, at x = π. At the start it was −1.':t<1+1e-9?'<b>The front is vertical.</b> The slope at x = π has become infinite.':'<b>The curve has folded over.</b> Near x = π it gives three values at one place. It is no longer the graph of a density, and the shock rule must take over.'
})
// Plucked string of length 1, plucked at 0.3 to height 1, speed 1, period 2
const pluck=x=>{x=((x%2)+2)%2;const f=y=>y<.3?y/.3:(1-y)/.7;return x<=1?f(x):-f(2-x)},shape=t=>{const p=[];for(let i=0;i<=200;i++){const x=i/200;p.push([x,(pluck(x-t)+pluck(x+t))/2])}return p}
const first=shape(0)
let running=0
const drawPluck=t=>{
 const p=shape(t),top=Math.max(...p.map(q=>q[1])),low=Math.min(...p.map(q=>q[1]))
 plotChart('#pdPluckPlot',[['now',p,'red'],['start',first,'muted']],[0,1,-1.2,1.2],'place along the string','height')
 $('#pdPluckRead').innerHTML='After '+round(t/2,2)+' periods the highest point is at <b>'+round(top,2)+'</b> and the lowest at <b>'+round(low,2)+'</b>. '+(t<.005||t>1.995?'The string has its first shape.':Math.abs(t-1)<.005?'After half a period the shape is turned upside down and left to right.':'Two copies of half the shape have moved apart and been reflected at the ends.')
}
sliders('#pdPluck',[['Time in periods',0,1,.01,0]],s=>{cancelAnimationFrame(running);drawPluck(2*s)})
const setPluck=s=>{const r=$('#pdPluckParam0');r.value=s;$('#pdPluckParam0Value').textContent=String(Math.round(s*100)/100);drawPluck(2*s)}
$('#pdPluckGo').onclick=()=>{
 cancelAnimationFrame(running)
 if(reduceMotion()){const now=Number($('#pdPluckParam0').value);setPluck(now>=1?0:Math.min(1,now+.25));return}
 let from=null
 const step=now=>{if(from===null)from=now;const s=Math.min(1,(now-from)/6000);setPluck(s);if(s<1)running=requestAnimationFrame(step)}
 running=requestAnimationFrame(step)
}
addEventListener('pagehide',()=>cancelAnimationFrame(running))
// Cooling rod, start is a hat of height 1 with its top at 1
const peak=1,coef=[];for(let n=1;n<=200;n++)coef.push(2*Math.sin(n*peak)/(n*n*peak*(Math.PI-peak)))
const hat=x=>x<peak?x/peak:(Math.PI-x)/(Math.PI-peak)
sliders('#pdHeat',[['Time',0,3,.01,.05]],t=>{
 const a=[],b=[],one=[];for(let i=0;i<=300;i++){const x=Math.PI*i/300;let s=0;for(let n=1;n<=200;n++){const d=n*n*t;if(d>40)break;s+=coef[n-1]*Math.exp(-d)*Math.sin(n*x)}a.push([x,s]);b.push([x,hat(x)])}
 const w1=coef[0]*Math.exp(-t),w2=Math.abs(coef[1])*Math.exp(-4*t),top=Math.max(...a.map(p=>p[1]))
 plotChart('#pdHeatPlot',[['now',a,'red'],['start',b,'muted']],[0,3.1416,0,1.2],'place along the rod','temperature')
 $('#pdHeatRead').innerHTML='The warmest point has '+round(top,3)+'. The first wave has the size <b>'+round(w1,3)+'</b> and the second <b>'+round(w2,3)+'</b>, which is '+round(100*w2/w1,1)+'% of the first.'
})
// Temperature of a plate
sliders('#pdLap',[['Top',0,100,5,100],['Right',0,100,5,0],['Bottom',0,100,5,0],['Left',0,100,5,0]],(T,R,B,L)=>{
 const N=15,u=Array.from({length:N+2},()=>Array(N+2).fill((T+R+B+L)/4))
 for(let i=0;i<=N+1;i++){u[0][i]=T;u[N+1][i]=B}
 for(let i=1;i<=N;i++){u[i][0]=L;u[i][N+1]=R}
 const w=2/(1+Math.sin(Math.PI/(N+1)));for(let k=0;k<120;k++)for(let i=1;i<=N;i++)for(let j=1;j<=N;j++)u[i][j]+=w*((u[i-1][j]+u[i+1][j]+u[i][j-1]+u[i][j+1])/4-u[i][j])
 const lo=Math.min(T,R,B,L),hi=Math.max(T,R,B,L),s=17,x0=182,y0=42;let g=''
 for(let i=1;i<=N;i++)for(let j=1;j<=N;j++){const v=hi>lo?(u[i][j]-lo)/(hi-lo):.5;g+='<rect x="'+(x0+(j-1)*s)+'" y="'+(y0+(i-1)*s)+'" width="'+s+'" height="'+s+'" fill="var(--red)" fill-opacity="'+(.03+.9*v).toFixed(3)+'"/>'}
 g+='<rect x="'+x0+'" y="'+y0+'" width="'+N*s+'" height="'+N*s+'" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="'+(x0+N*s/2)+'" cy="'+(y0+N*s/2)+'" r="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>'
 g+=svgTag(310,30,'top '+T,'ink','middle')+svgTag(310,322,'bottom '+B,'ink','middle')+svgTag(170,175,'left '+L,'ink','end')+svgTag(450,175,'right '+R,'ink')
 $('#pdLapPlot').innerHTML=g
 const all=u.slice(1,-1).flatMap(r=>r.slice(1,-1))
 $('#pdLapRead').innerHTML='The middle has the temperature <b>'+round(u[8][8],2)+'</b>. The average of the four sides is '+round((T+R+B+L)/4,2)+'. Inside, the squares lie between '+round(Math.min(...all),1)+' and '+round(Math.max(...all),1)+'.'
})
practice('#pdPractice',[
['A wave obeys uₜₜ = 9uₓₓ. It starts as a single hump at x = 0 at rest. At which positive x is a hump after 4 seconds?','units of length',12,.01,'The speed is the root of the factor.','The speed is 3, so half of the hump is at 12 and the other half at −12.'],
['A rod of length π with k = 1 and cold ends starts with sin(3x). By which factor has it shrunk at time 0.2?','units (a number below 1)',.1653,.001,'The wave with number n decays like e to the power −n²t.','e⁻¹·⁸ ≈ 0.165.'],
['A layer of soil lets a cold front reach a depth of 20 cm in one day. How many days does it take to reach 1 m in the same soil?','days',25,.1,'Diffusion time grows with the square of the distance.','Five times the depth takes 25 times as long.'],
['A square plate has sides at 10, 20, 50 and 60 degrees. What is the steady temperature in the middle?','degrees',35,.1,'Use symmetry and superposition.','Turn the plate and add the four solutions. The middle is the average, 140/4 = 35.'],
['Cars follow the density rule uₜ + (u(1 − u))ₓ = 0. A shock joins u = 0.2 on the left with u = 1 on the right. What is its speed?','units (negative means to the left)',-.2,.002,'Divide the jump of the flow by the jump of the density.','(0 − 0.16)/(1 − 0.2) = −0.2. The end of the jam moves backward.']])
})();

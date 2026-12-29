'use strict';
;(function(){
// A number without zeros at its end.
const tidy=(v,d=2)=>round(v,d).replace(/\.?0+$/,'')
// A growing monomial ideal in two variables.
const mono=(a,b)=>{const up=n=>n>1?'<sup>'+n+'</sup>':'';return (a?'x'+up(a):'')+(b?'y'+up(b):'')||'1'}
let chosen=[],at=[8,3]
function stair(message){
 const W=44,H=31,X=i=>50+i*W,Y=j=>300-j*H,inside=(i,j)=>chosen.some(([a,b])=>i>=a&&j>=b)
 let g=''
 for(let i=0;i<=12;i++)for(let j=0;j<=8;j++){
  const c=chosen.some(([a,b])=>a===i&&b===j),t=inside(i,j)
  g+='<rect x="'+(X(i)-W/2+1)+'" y="'+(Y(j)-H/2+1)+'" width="'+(W-2)+'" height="'+(H-2)+'" fill="var(--'+(c?'red':t?'line':'paper')+')" stroke="var(--line)"/>'
 }
 g+='<circle cx="'+X(at[0])+'" cy="'+Y(at[1])+'" r="8" fill="none" stroke="var(--ink)" stroke-width="3"/>'
 for(let i=0;i<=12;i+=2)g+=svgTag(X(i),332,i,'muted','middle')
 for(let j=0;j<=8;j+=2)g+=svgTag(18,Y(j)+5,j,'muted','middle')
 $('#caStairPlot').innerHTML=g
 const col=chosen.length?Math.min(...chosen.map(p=>p[0])):Infinity,row=chosen.length?Math.min(...chosen.map(p=>p[1])):Infinity
 let left=0;if(col===0&&row===0)for(let i=0;i<60;i++)for(let j=0;j<60;j++)if(!inside(i,j))left++
 $('#caStairRead').innerHTML='<b>'+(message||'The circle marks '+mono(...at)+'.')+'</b> '+(chosen.length?'Chosen: '+chosen.map(p=>mono(...p)).join(', ')+'. ':'Nothing is chosen yet. ')+(col===0&&row===0?(left?'Only '+left+(left===1?' monomial is':' monomials are')+' still free, so the end is near.':'No monomial is left, because 1 was chosen.'):chosen.length?'A whole '+(col?'column':'row')+' is still free, so infinitely many first moves remain.':'')
}
sliders('#caStair',[['Exponent of x',0,12,1,8],['Exponent of y',0,8,1,3]],(a,b)=>{at=[a,b];stair()})
$('#caStairAdd').onclick=()=>{
 const m=chosen.find(([a,b])=>at[0]>=a&&at[1]>=b)
 if(m)return stair(mono(...at)+' is a multiple of '+mono(...m)+', so it adds nothing.')
 chosen.push([...at]);stair(mono(...at)+' was added.')
}
$('#caStairNew').onclick=()=>{chosen=[];stair()}

// The common points of x² + y² = r and xy = c.
sliders('#caElim',[['x² + y² =',1,9,.5,5],['xy =',-4,4,.25,2]],(r,c)=>{
 const X=v=>310+45*v,Y=v=>170-45*v,d=r*r-4*c*c,s=v=>tidy(v)
 let g=svgSeg(20,170,600,170,'line',2)+svgSeg(310,8,310,332,'line',2)+'<circle cx="310" cy="170" r="'+(45*Math.sqrt(r)).toFixed(1)+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'
 if(c)for(const e of [1,-1]){const p=[];for(let u=Math.abs(c)/3.6;u<=6.3;u*=1.06)p.push(X(e*u).toFixed(1)+','+Y(e*c/u).toFixed(1));g+='<polyline points="'+p.join(' ')+'" fill="none" stroke="var(--red)" stroke-width="3"/>'}
 else g+=svgSeg(20,170,600,170,'red',3)+svgSeg(310,8,310,332,'red',3)
 let pts=[]
 if(c===0)pts=[[Math.sqrt(r),0],[-Math.sqrt(r),0],[0,Math.sqrt(r)],[0,-Math.sqrt(r)]]
 else if(d>=0)for(const w of d?[(r+Math.sqrt(d))/2,(r-Math.sqrt(d))/2]:[r/2])for(const e of [1,-1])pts.push([c/(e*Math.sqrt(w)),e*Math.sqrt(w)])
 pts.forEach(([x,y])=>{g+='<circle cx="'+X(x).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="7" fill="var(--ink)" stroke="var(--paper)" stroke-width="2"/>'})
 $('#caElimPlot').innerHTML=g
 $('#caElimRead').innerHTML='The equation for y is y⁴ − '+s(r)+'y² + '+s(c*c)+' = 0. <b>'+(d<0?'There is no real common point.':pts.length+' real common points: '+pts.map(p=>'('+s(p[0])+', '+s(p[1])+')').join(', ')+'.')+'</b> '+(d<0?'The four roots for y are complex, and so are the points.':d===0?'The curves touch, and each root for y is double.':'')
})

// Points of xy = 1 over the value t of x + cy.
sliders('#caHyp',[['Value t',-4,4,.25,0],['Lean c',-1,1,.05,0]],(t,c)=>{
 const X=v=>310+45*v,Y=v=>170-35*v,s=v=>tidy(v)
 let g=svgSeg(20,170,600,170,'line',2)+svgSeg(310,8,310,332,'line',2)
 for(const e of [1,-1]){const p=[];for(let u=.215;u<=6.4;u*=1.06)p.push(X(e*u).toFixed(1)+','+Y(e/u).toFixed(1));g+='<polyline points="'+p.join(' ')+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'}
 g+=svgSeg(X(t-c*4.6),Y(4.6),X(t+c*4.6),Y(-4.6),'red',2,'6 5')
 const d=t*t-4*c;let ys=[]
 if(Math.abs(c)<1e-9)ys=t?[1/t]:[];else if(d>=0)ys=d?[(t+Math.sqrt(d))/(2*c),(t-Math.sqrt(d))/(2*c)]:[t/(2*c)]
 ys.forEach(y=>{if(Math.abs(y)<4.7)g+='<circle cx="'+X(1/y).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="7" fill="var(--red)"/>'})
 $('#caHypPlot').innerHTML=g+svgTag(X(t)+10,192,'t','red')
 $('#caHypRead').innerHTML='The points over t = '+s(t)+' satisfy '+(Math.abs(c)<1e-9?s(t)+' · y = 1':s(c)+' · y² − ('+s(t)+') · y + 1 = 0')+'. <b>'+(Math.abs(c)<1e-9?(t?'One point, y = '+s(ys[0])+'.':'No point at all, real or complex.'):d>0?'Two real points, y = '+s(ys[0])+' and y = '+s(ys[1])+'.':Math.abs(d)<1e-9?'One point, counted twice.':'Two complex points, y = '+s(t/(2*c))+' ± '+s(Math.sqrt(-d)/Math.abs(2*c))+'i.')+'</b>'
})
practice('#caPractice',[
 ['What is the dimension over k of k[x, y]/(x³, y⁴)?','dimensions',12,.01,'Count the monomials that are multiples of neither.','3 × 4 = 12.'],
 ['How many elements has ℤ/12 ⊗ ℤ/18 over ℤ?','elements',6,.01,'Use the greatest common divisor.','gcd(12, 18) = 6.'],
 ['What is the Krull dimension of ℂ[x, y, z]/(x² + y² + z² − 1)?','dimensions',2,.01,'One equation in three variables.','3 − 1 = 2.'],
 ['What is the dimension of 𝔪/𝔪² at the origin of the surface z² = xy?','dimensions',3,.01,'Does the equation have a linear part?','It has none, so x, y and z are independent, and the answer is 3. The surface is singular there.']
])
})();

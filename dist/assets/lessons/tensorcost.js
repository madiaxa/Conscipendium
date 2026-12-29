'use strict';
;(function(){
const neg=(v,d=2)=>{const n=+Number(v).toFixed(d);return String(n===0?0:n).replace('-','−')}
const lg=Math.log2
// Strassen's seven products on small whole numbers.
let A=[1,2,3,4],B=[5,6,7,8]
function seven([a,b,c,d],[e,f,g,h]){
 const m=[(a+d)*(e+h),(c+d)*e,a*(f-h),d*(g-e),(a+b)*h,(c-a)*(e+f),(b-d)*(g+h)]
 return {m,c:[m[0]+m[3]-m[4]+m[6],m[2]+m[4],m[1]+m[3],m[0]-m[1]+m[2]+m[5]]}
}
const eight=([a,b,c,d],[e,f,g,h])=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h]
function showSeven(){
 const {m,c}=seven(A,B),s=eight(A,B),rows=v=>'rows ('+neg(v[0])+', '+neg(v[1])+') and ('+neg(v[2])+', '+neg(v[3])+')'
 $('#tcSeven').innerHTML='<p>A has the '+rows(A)+'. B has the '+rows(B)+'.</p><p>'+m.map((v,i)=>'m'+'₁₂₃₄₅₆₇'[i]+' = '+neg(v)).join(', ')+'</p>'
 $('#tcSevenRead').innerHTML='From the seven products: '+rows(c)+'.<br>By the usual rule: '+rows(s)+'. <b>'+(c.every((v,i)=>v===s[i])?'They agree.':'They differ.')+'</b>'
}
$('#tcSevenNew').onclick=()=>{const pick=()=>Array.from({length:4},()=>Math.floor(Math.random()*19)-9);A=pick();B=pick();showSeven()}
showSeven()
sliders('#tcGrow',[['Number of cuts',1,20,1,10]],k=>{
 $('#tcGrowRead').innerHTML='n = '+commas(2**k)+'. School method: 8<sup>'+k+'</sup> = '+commas(8**k)+' multiplications. Strassen: 7<sup>'+k+'</sup> = '+commas(7**k)+'. <b>That is '+neg(100*(7/8)**k,1)+'%.</b>'
})
// W as a limit of two simple tensors. The error has three entries t and one entry t squared.
sliders('#tcBorder',[['Small number t = 1/2ᵏ, choose k',0,20,1,2]],k=>{
 const t=2**-k,err=Math.sqrt(3*t*t+t**4)
 $('#tcBorderRead').innerHTML='t = 1/'+commas(2**k)+'. Size of the error (root of the sum of squares): <b>'+(err<.001?err.toExponential(2).replace('e-',' × 10^−'):neg(err,4))+'</b>. Largest coefficient in the two simple tensors: <b>'+commas(2**k)+'</b>.'
})
sliders('#tcOmega',[['Size n = 2ᵏ, choose k',4,20,1,10]],k=>{
 $('#tcOmegaRows').innerHTML=[['3 (school)',3],['2.807 (Strassen 1969)',lg(7)],['2.3712 (August 2026)',2.371177],['2.25 (upper bound, October 2026)',2.25],['2 (size of the result)',2]].map(([n,e])=>'<tr><th scope="row">'+n+'</th><td>'+commas(Math.round(2**(k*e)))+'</td><td>'+neg(100*2**(k*(e-3)),4)+'%</td></tr>').join('')
})
// Half the perimeter of a convex hull, and the shortest tree of wires.
function hull(p){
 const s=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
 const half=q=>{const h=[];for(const x of q){while(h.length>1&&turn(h[h.length-2],h[h.length-1],x)<=1e-12)h.pop();h.push(x)}h.pop();return h}
 return [...half(s),...half(s.reverse())]
}
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const halfway=p=>{const h=hull(p);return h.reduce((s,a,i)=>s+far(a,h[(i+1)%h.length]),0)/2}
function tree(p){
 const on=[0],edges=[];let sum=0
 while(on.length<p.length){
  let best=null
  for(const i of on)for(let j=0;j<p.length;j++)if(!on.includes(j)&&(!best||far(p[i],p[j])<best[0]))best=[far(p[i],p[j]),i,j]
  sum+=best[0];on.push(best[2]);edges.push([best[1],best[2]])
 }
 return {sum,edges}
}
sliders('#tcHull',[['C, to the right',-1,2,.05,.5],['C, upward',-.5,1.2,.05,.85],['D, to the right',-1,2,.05,.5],['D, upward',-.5,1.2,.05,.3]],(a,b,c,d)=>{
 const p=[[0,0],[1,0],[a,b],[c,d]],k=165,X=x=>225+x*k,Y=y=>220-y*k,h=hull(p),w=halfway(p),t=tree(p),three=halfway(p.slice(0,3))
 let g='<path d="M'+h.map(q=>X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('L')+'Z" fill="var(--tint)" stroke="var(--red)" stroke-width="4" stroke-linejoin="round"/>'
 for(const [i,j] of t.edges)g+='<path d="M'+X(p[i][0])+' '+Y(p[i][1])+'L'+X(p[j][0])+' '+Y(p[j][1])+'" stroke="var(--neg)" stroke-width="2.5" stroke-dasharray="7 5"/>'
 p.forEach((q,i)=>{g+='<circle cx="'+X(q[0])+'" cy="'+Y(q[1])+'" r="7" fill="var(--ink)"/>'+svgTag(X(q[0])+(i===1?12:-12),Y(q[1])+(i>1?-12:22),'ABCD'[i],'ink',i===1?'start':'end')})
 $('#tcHullPlot').innerHTML=g
 $('#tcHullRead').innerHTML='Half the perimeter (solid band): <b>'+neg(w,3)+'</b>. Shortest wires that connect the points (dashed): '+neg(t.sum,3)+'. '+(w-three<1e-9?'D costs nothing extra.':'D adds '+neg(w-three,3)+' to the cost for A, B and C.')
})
// The rank bound of Theorem 2.1 for a cut of rank r.
sliders('#tcRank',[['Rank r of Y',2,256,1,64],['q, powers of two in G',1,60,1,20],['b, binary places in Z',0,60,1,2],['Size of L compared with Y (%)',0,90,5,0]],(r,q,b,e)=>{
 const x=e/100,v=(1-x*x)*r*(q-lg(1+x/Math.sqrt(1-x*x)))/(q+b),m=Math.max(0,Math.ceil(v-1e-9))
 $('#tcRankRead').innerHTML='Lower bound '+neg(Math.max(0,v),2)+', so <b>Z has at least rank '+m+'</b> out of '+r+'. '+(m===r?'Z must have the full rank.':'')
})
// A fraction at every place.
sliders('#tcPlaces',[['Numerator',1,200,1,12],['Denominator',1,200,1,35]],(a,b)=>{
 const rows=[['∞, the usual size',a+'/'+b,a/b]];let x=a,y=b
 for(let p=2;p<=200;p++){
  let k=0
  while(x%p===0){x/=p;k--}
  while(y%p===0){y/=p;k++}
  if(k)rows.push([String(p),k>0?commas(p**k):'1/'+commas(p**-k),p**k])
 }
 $('#tcPlacesRows').innerHTML=rows.map(r=>'<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td></tr>').join('')
 $('#tcPlacesRead').innerHTML='At all other primes the size is 1. <b>Product of all sizes: '+neg(rows.reduce((s,r)=>s*r[2],1),6)+'</b>.'
})
askSeries('tcJudge',[
 ['A news report says that an AI model has proved a famous conjecture. It links to a PDF that was posted yesterday. What do you know?',0,'A posted proof is a claim. It may be right, but nobody outside has had time to check it.'],
 ['A researcher downloads the files of a formal proof, runs the proof checker on another computer, and it accepts them. What do you know?',1,'The formal statement follows from the axioms used. Whether it says what the paper claims is another question.'],
 ['Three specialists publish their own full account of a proof and extend it to further cases. What do you know?',2,'They had to understand every step in order to write it down and go further. Refereeing is still useful, but this is strong evidence.'],
 ['The scope file of a formal project says that the general theorem of a paper is not among its statements. What do you know about that theorem?',0,'The checker says nothing about it as a separate statement. Whether steps of it were used inside another proof would need a closer look.']
],['It is claimed, not confirmed','A formal statement has been proved','Independent people have understood it'],'Choose the strongest statement that the report supports.')
practice('#tcFinal',[
 ['1. Cost by the half-perimeter rule','bits × km',21,.01,'Take the bits of 8 values and half the perimeter of a 3 by 4 rectangle.','3 bits × 7 km = 21.'],
 ['2. Cost of three wires along sides','bits × km',30,.01,'Use both short sides and one long side.','3 bits × (3 + 3 + 4) km = 30.'],
 ['3. Extra cost of the fifth station','bits × km',0,.001,'Is the crossing point inside the rubber band?','It lies inside the hull, so the cost does not change.'],
 ['4. Least cost of the dearest of four products','bits × km',7,.01,'Subtract the scale times log 4.','21 − 7 × 2 = 7.']
])
})();

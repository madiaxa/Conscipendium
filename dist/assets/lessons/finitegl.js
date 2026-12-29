'use strict';
;(function(){
const primes=[2,3,5,7,11,13,17,19,23,29]
sliders('#fgFill',[['Number of the prime in the list 2, 3, 5, … 29',1,10,1,2]],i=>{
 const q=primes[i-1],order=(q*q-1)*(q*q-q),rows=[['Determinant characters',q-1,1],['Steinberg and twists',q-1,q],['Induced, two characters',(q-1)*(q-2)/2,q+1],['Not induced',(q*q-q)/2,q-1]]
 $('#fgFillTable').innerHTML='<thead><tr><th>Family</th><th>Number</th><th>Dimension</th><th>Sum of squares</th><th>Share</th></tr></thead><tbody>'+rows.map(([name,n,d])=>'<tr><th>'+name+'</th><td>'+commas(n)+'</td><td>'+d+'</td><td>'+commas(n*d*d)+'</td><td>'+round(100*n*d*d/order,1)+'%</td></tr>').join('')+'</tbody>'
 $('#fgFillRead').innerHTML='q = '+q+'. The squares add to <b>'+commas(rows.reduce((s,[,n,d])=>s+n*d*d,0))+'</b>, and the group has '+commas(order)+' elements. '+(q>12?'The two large families each approach one half.':'')
})
const mod=(a,q)=>(a%q+q)%q
function factorDegrees(a,b,c,q){
 // Roots of x³ + ax² + bx + c with multiplicity, by division.
 let p=[1,a,b,c],roots=[]
 for(let r=0;r<q;r++)for(;p.length>1;){
  const d=[];let v=0
  for(const x of p){v=mod(v*r+x,q);d.push(v)}
  if(d.pop()!==0)break
  p=d;roots.push(r)
 }
 return [roots,p.length-1]
}
let q=3,at=[0,2,1]
function show(){
 const [a,b,c]=at.map(x=>mod(x,q)),el=$('#fgLabelRead'),poly='x³'+[[a,'x²'],[b,'x'],[c,'']].map(([k,t])=>k?' + '+(k>1||!t?k:'')+t:'').join('')
 if(!c){el.innerHTML=poly+' modulo '+q+' has constant term 0. <b>It is not a label</b>, because 0 is not the eigenvalue of an invertible matrix. Change c.';return}
 const [roots,rest]=factorDegrees(a,b,c,q),deg=[...roots.map(()=>1),...(rest?[rest]:[])]
 const names=roots.map(r=>'root '+r).join(', ')
 if(new Set(roots).size<roots.length){el.innerHTML=poly+' modulo '+q+' has a repeated root ('+names+'). <b>It needs a partition as well</b>, so it does not name a single representation.';return}
 const dim=(q-1)*(q*q-1)*(q**3-1)/deg.reduce((s,d)=>s*(q**d-1),1)
 el.innerHTML=poly+' modulo '+q+(rest===3?' does not factor.':' has factors of degrees '+deg.join(', ')+(names?' ('+names+')':'')+'.')+' <b>The representation has dimension '+commas(dim)+(rest===3?' and is cuspidal.':'.')+'</b>'
}
sliders('#fgLabel',[['Coefficient a',0,6,1,0],['Coefficient b',0,6,1,2],['Coefficient c',0,6,1,1]],(...v)=>{at=v;show()})
bank('#fgLabelField',['q = 2','q = 3','q = 5','q = 7'],i=>{q=[2,3,5,7][i];show()},1)
})();

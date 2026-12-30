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
// The character table of GL₂(𝔽₃). A value is [real part, multiple of i√2].
const classes=[['1',1],['−1',1],['1, block',8],['−1, block',8],['1 and −1',12],['trace 1, det −1',6],['trace −1, det −1',6],['trace 0, det 1',6]]
const rows3=[['trivial',1,1,1,1,1,1,1,1],['det',1,1,1,1,-1,-1,-1,1],['St',3,3,0,0,1,-1,-1,-1],['St × det',3,3,0,0,-1,1,1,-1],['induced',4,-4,1,-1,0,0,0,0],['π₁',2,-2,-1,1,0,[0,-1],[0,1],0],['π₂',2,2,-1,-1,0,0,0,2],['π₅',2,-2,-1,1,0,[0,1],[0,-1],0]].map(([name,...v])=>[name,v.map(x=>[x].flat().concat(0).slice(0,2))])
const minus=x=>String(x).replace('-','−'),show2=([a,b])=>b?(b<0?'−':'')+'i√2':minus(a)
let pick=[2,5]
function compare(){
 const [[nameA,A],[nameB,B]]=pick.map(i=>rows3[i])
 const part=classes.map(([,size],i)=>[size*(A[i][0]*B[i][0]+2*A[i][1]*B[i][1]),size*(A[i][1]*B[i][0]-A[i][0]*B[i][1])])
 const line=(name,cells)=>'<tr><th>'+name+'</th>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>'
 $('#fgRowTable').innerHTML='<thead><tr><th>Class</th><th>Size</th><th>'+nameA+'</th><th>'+nameB+'</th><th>Contribution</th></tr></thead><tbody>'+classes.map(([name,size],i)=>line(name,[size,show2(A[i]),show2(B[i]),part[i][1]?minus(part[i][1])+' × i√2':minus(part[i][0])])).join('')+'</tbody>'
 const sum=part.reduce((s,p)=>s+p[0],0)
 $('#fgRowRead').innerHTML='The contributions add up to <b>'+minus(sum)+'</b>, and '+minus(sum)+'/48 is '+minus(sum/48)+'. '+(pick[0]===pick[1]?'<b>The row has length 1</b>, so '+nameA+' is irreducible.':'<b>The two rows are orthogonal</b>, so '+nameA+' and '+nameB+' are different pieces.')
}
['A','B'].forEach((side,k)=>bank('#fgRow'+side,rows3.map(r=>r[0]),i=>{pick[k]=i;compare()},pick[k]))
})();

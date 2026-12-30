'use strict';
;(function(){
const N=20000,count=(a,b,c,top,xm,ym)=>{const r=new Int32Array(top+1);for(let y=-ym;y<=ym;y++)for(let x=-xm;x<=xm;x++){const n=a*x*x+b*x*y+c*y*y;if(n<=top)r[n]++}return r}
const small=[count(1,1,6,120,13,6),count(2,1,3,120,9,8),count(2,-1,3,120,9,8)]
sliders('#swAvg',[['Squared length n',1,120,1,2]],n=>{
 const v=small.map(r=>r[n]),a=(v[0]+v[1]+v[2])/3,top=Math.max(6,...v)
 $('#swAvgPlot').innerHTML=[...v,a].map((c,i)=>'<rect x="'+(40+i*145)+'" y="'+(195-140*c/top).toFixed(1)+'" width="95" height="'+(140*c/top).toFixed(1)+'" fill="var(--'+(i===3?'soft':'node')+')" stroke="var(--'+(i===3?'neg':'red')+')" stroke-width="2.5"/>'+svgTag(87+i*145,185-140*c/top,i===3?round(a,2):String(c),'ink','middle')+svgTag(87+i*145,228,i===3?'average':'L'+'₁₂₃'[i],'muted','middle')).join('')+svgSeg(20,195,600,195,'muted',1.5)
 let sum=0
 for(let d=1;d<=n;d++)if(n%d===0&&d%23)sum+=[1,2,3,4,6,8,9,12,13,16,18].includes(d%23)?1:-1
 $('#swAvgRead').innerHTML='Vectors of squared length '+n+': '+v.join(', ')+'. The average is '+round(a,3)+'. <b>The divisors of '+n+' give 2/3 × '+sum+' = '+round(2*sum/3,3)+'.</b>'+(v[0]===v[1]?'':' No single count agrees with it.')
})
const tau=[0,1,-24,252,-1472,4830]
sliders('#swLeech',[['h',0,46,1,30]],h=>{
 const c=65520/691,row=[1,2,3,4,5].map(n=>{let s=0;for(let d=1;d<=n;d++)if(n%d===0)s+=d**11;return Math.round(c*s+(24*h-c)*tau[n])})
 $('#swLeechTable').innerHTML='<thead><tr><th>Squared length</th>'+row.map((_,i)=>'<th>'+2*(i+1)+'</th>').join('')+'</tr></thead><tbody><tr><th>Vectors</th>'+row.map(x=>'<td>'+commas(x)+'</td>').join('')+'</tr></tbody>'
 $('#swLeechRead').innerHTML='<b>'+commas(row[0])+' vectors of squared length 2 force '+commas(row[1])+' of squared length 4.</b>'+(h?'':' This is the Leech lattice. The 196,560 vectors are its shortest.')
})
let mean
sliders('#swSize',[['Coefficients (in hundreds)',1,200,1,1]],k=>{
 if(!mean){
  const a=count(1,1,6,N,160,60),b=count(2,1,3,N,110,90)
  mean=[0];let s=0,t=0,div=new Int32Array(N+1)
  const good=[1,2,3,4,6,8,9,12,13,16,18]
  for(let d=1;d<=N;d++)if(d%23){const c=good.includes(d%23)?1:-1;for(let n=d;n<=N;n+=d)div[n]+=c}
  for(let n=1;n<=N;n++){s+=((a[n]-b[n])/2)**2;t+=div[n]**2;if(n%100===0)mean[n/100]=[s/n,t/n]}
 }
 const [c,e]=mean[k]
 $('#swSizeRead').innerHTML='After '+commas(100*k)+' coefficients, <b>the mean square of the cusp form is '+round(c,4)+'</b>. The L-values give 0.4218. For the Eisenstein series, whose coefficients are the divisor sums, the mean square is '+round(e,2)+(k<20?'.':' and still growing.')
})
const primes=[2,3,5,7,11,13,17,19,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97]
const solutions=(n,q)=>{let s=0;for(let x=0;x<q;x++)for(let y=0;y<q;y++)if((x*x+x*y+6*y*y-n)%q===0)s++;return s}
const chi=p=>p%23===0?0:[1,2,3,4,6,8,9,12,13,16,18].includes(p%23)?1:-1
function density(n,p){
 // The count is stable modulo p to the power a + 1, where a is the exponent of p in n.
 let q=p
 for(let m=n;m%p===0;m/=p)q*=p
 const s=solutions(n,q)
 return [q,s,s/q]
}
let shown=[]
sliders('#swDens',[['Number n',1,60,1,59],['How many primes besides 23',0,24,1,6]],(n,k)=>{
 if(shown[0]!==n)shown=[n,density(n,23),primes.map(p=>density(n,p))]
 const [,own,all]=shown,partial=[Math.PI/Math.sqrt(23)*own[2]]
 for(const d of all)partial.push(partial.at(-1)*d[2])
 let truth=0
 for(let d=1;d<=n;d++)if(n%d===0)truth+=chi(d)
 truth*=2/3
 const rows=[[23,own],...primes.slice(0,Math.min(k,8)).map((p,i)=>[p,all[i]])]
 $('#swDensTable').innerHTML='<thead><tr><th>Prime</th><th>Modulus</th><th>Solutions</th><th>Density</th></tr></thead><tbody>'+rows.map(([p,[q,s,d]])=>'<tr><th>'+p+'</th><td>'+commas(q)+'</td><td>'+commas(s)+'</td><td>'+round(d,3)+'</td></tr>').join('')+'</tbody>'
 const top=Math.max(1,truth,...partial)*1.15,X=i=>50+i*22.5,Y=v=>205-165*v/top
 $('#swDensPlot').innerHTML=svgSeg(40,205,600,205,'muted',1.5)+svgSeg(40,Y(truth),600,Y(truth),'neg',2.5)+partial.slice(0,k+1).map((v,i)=>'<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="6" fill="var(--red)"/>').join('')+svgTag(320,240,'primes included, 0 to 24','muted','middle')+svgTag(596,Y(truth)-10,'average '+round(truth,2),'ink','end')
 $('#swDensRead').innerHTML='For n = '+n+' the product with '+k+(k===1?' prime':' primes')+' besides 23 is <b>'+round(partial[k],3)+'</b>. The true average is <b>'+round(truth,3)+'</b>. '+(truth?'':'<b>One density is 0</b>, or will be when its prime is included, so no lattice of the genus has a vector of squared length '+n+'.')
})
})();

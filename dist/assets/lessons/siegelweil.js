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
})();

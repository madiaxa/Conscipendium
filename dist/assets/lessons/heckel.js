'use strict';
;(function(){
let part
sliders('#hkClass',[['Terms (in hundreds)',1,200,1,1]],k=>{
 if(!part){
  const N=20000,c=new Int32Array(N+1)
  for(const [A,C,s] of [[1,6,1],[2,3,-1]])for(let y=-95;y<=95;y++)for(let x=-150;x<=150;x++){const n=A*x*x+x*y+C*y*y;if(n<=N)c[n]+=s}
  part=[0];let s=0
  for(let n=1;n<=N;n++){s+=c[n]/2/n;if(n%100===0)part[n/100]=s}
 }
 $('#hkClassRead').innerHTML='After '+commas(100*k)+' terms the sum is <b>'+round(part[k],5)+'</b>. The exact value is 0.36841, so the difference is '+round(part[k]-.3684093,5)+'. The sums wander around the limit and settle slowly.'
})
const H=[['1','10',[]],['3','10',[[3,1]]],['567','130',[[3,4],[7,1]]],['43,659','170',[[3,4],[7,2],[11,1]]],['392,931','10',[[3,6],[7,2],[11,1]]],['1,724,574,159','130',[[3,7],[7,3],[11,2],[19,1]]],['2,498,907,956,391','290',[[3,9],[7,4],[11,2],[19,1],[23,1]]],['1,671,769,422,825,579','170',[[3,10],[7,4],[11,2],[19,1],[23,1],[223,1]]],['88,417,613,265,912,513,891','4,810',[[3,14],[7,5],[11,3],[19,1],[23,1],[31,1],[61,1]]],['21,857,510,418,232,875,496,803','410',[[3,13],[7,5],[11,3],[19,2],[23,1],[31,1],[2381,1]]]]
sliders('#hkHur',[['k',1,10,1,3]],k=>{
 const [n,d,f]=H[k-1],all=f.reduce((s,[p,e])=>s+e*Math.log(p),0),inert=f.reduce((s,[p,e])=>s+(p%4===3?e*Math.log(p):0),0),q=f.filter(([p])=>p%4===1).map(([p])=>p)
 $('#hkHurRead').innerHTML='H'+[...String(k)].map(sub).join('')+' = '+n+' / '+d+'. '+(f.length?'The numerator is '+f.map(([p,e])=>p+(e>1?'<sup>'+e+'</sup>':'')).join(' × ')+'. <b>Primes with remainder 3 make up '+round(100*inert/all,0)+'% of its logarithm.</b>'+(q.length?' The prime '+q.join(', ')+' has remainder 1.':''):'The numerator is 1.')+' Denominator: 2 × '+[5,13,17,29,37,41].filter(p=>4*k%(p-1)===0).join(' × ')+'.'
})
})();

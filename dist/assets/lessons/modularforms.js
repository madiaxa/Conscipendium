'use strict';
;(function(){
// The path of a point under T and S until it lies in the fundamental domain.
function reduce(x,y){
 const steps=[[x,y,'']]
 for(let i=0;i<200;i++){
  const n=Math.round(x)
  if(n){x-=n;steps.push([x,y,'T'+(n===-1?'':n===1?'⁻¹':'^'+(-n))])}
  if(x*x+y*y<1-1e-12){const d=x*x+y*y;x=-x/d;y=y/d;steps.push([x,y,'S'])}else break
 }
 return steps
}
sliders('#mfReduce',[['Real part of τ',-1,1,.01,.38],['Imaginary part of τ',.01,1.5,.01,.05]],(x,y)=>{
 const X=u=>310+190*u,Y=v=>330-145*Math.min(2.1,v),path=reduce(x,y)
 let arc='M'+X(-.5)+' 20V'+Y(Math.sqrt(.75));for(let a=120;a>=60;a-=2)arc+='L'+X(Math.cos(a*Math.PI/180)).toFixed(1)+' '+Y(Math.sin(a*Math.PI/180)).toFixed(1)
 let g='<path d="'+arc+'V20Z" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgSeg(20,330,600,330,'ink',2)
 ;[-1,-.5,0,.5,1].forEach(u=>{g+=svgTag(X(u),353,String(u).replace('-','−'),'muted','middle')})
 path.forEach((p,i)=>{if(i)g+=svgSeg(X(Math.max(-1.5,Math.min(1.5,path[i-1][0]))),Y(path[i-1][1]),X(Math.max(-1.5,Math.min(1.5,p[0]))),Y(p[1]),'neg',2,'5 4');})
 path.forEach((p,i)=>{g+='<circle cx="'+X(Math.max(-1.5,Math.min(1.5,p[0]))).toFixed(1)+'" cy="'+Y(p[1]).toFixed(1)+'" r="'+(i===0||i===path.length-1?7:4)+'" fill="var(--'+(i===path.length-1?'red':'ink')+')"/>'})
 $('#mfReducePlot').innerHTML=g+svgTag(X(0),Y(1.5),'F','red','middle')
 const e=path.at(-1),names=path.slice(1).map(p=>p[2].replace(/\^(−|-)?(\d+)/,(m,s,d)=>'<sup>'+(s?'−':'')+d+'</sup>'))
 $('#mfReduceRead').innerHTML='<b>'+(names.length?names.length+(names.length===1?' step':' steps')+': '+names.join(', then ')+'.':'The point already lies in F.')+'</b> It ends at '+round(e[0],3)+' + '+round(e[1],3)+'i. The imaginary part grew by the factor '+round(e[1]/y,1)+'.'
})

const M=60n,sigma=(n,k)=>{let s=0n;for(let d=1n;d<=n;d++)if(n%d===0n)s+=d**k;return s}
const series=(c,k,len=9)=>[1n,...Array.from({length:len},(_,i)=>c*sigma(BigInt(i+1),k))]
const times=(a,b,len=a.length)=>Array.from({length:len},(_,n)=>{let s=0n;for(let i=0;i<=n;i++)s+=(a[i]||0n)*(b[n-i]||0n);return s})
const E4=series(240n,3n),E6=series(-504n,5n),big=v=>String(v).replace('-','−').replace(/\B(?=(\d{3})+(?!\d))/g,',')
// τ(n) from the product of (1 − qⁿ)²⁴.
const tau=(()=>{const L=901;let a=Array(L).fill(0n);a[0]=1n
 // The cube of the product is ∑ (−1)ᵐ(2m+1)q^(m(m+1)/2), by Jacobi. Take its eighth power.
 const c=[];for(let m=0;m*(m+1)/2<L;m++)c.push([m*(m+1)/2,BigInt((m%2?-1:1)*(2*m+1))])
 for(let r=0;r<8;r++){const b=Array(L).fill(0n);for(const [e,v] of c)for(let i=0;i+e<L;i++)if(a[i])b[i+e]+=a[i]*v;a=b}
 return n=>a[n-1]})()
const pairs=[['E₄ × E₄ and E₈',times(E4,E4),series(480n,7n),1n],['E₄ × E₆ and E₁₀',times(E4,E6),series(-264n,9n),1n],['E₆ × E₆ and E₁₂',times(E6,E6),series(65520n,11n),691n]]
bank('#mfPair',pairs.map(p=>p[0]),i=>{
 const [name,a,b,den]=pairs[i],rows=[]
 for(let n=0;n<=6;n++){const s=n&&den>1n?big(b[n])+'/691':big(b[n]),d=n?a[n]*den-b[n]:0n;rows.push('<tr><th>'+n+'</th><td>'+big(a[n])+'</td><td>'+s+'</td><td>'+(d?big(d)+'/691'+' = '+big(d/-762048n)+' × c':'0')+'</td></tr>')}
 $('#mfPairRows').innerHTML=rows.join('')
 $('#mfPairRead').innerHTML=den>1n?'<b>They differ, and every difference is a multiple of c = −762,048/691.</b> The multiples are 1, −24, 252, −1,472, 4,830 and −6,048. They are the coefficients of a new form, which the next section introduces.':'<b>Every coefficient agrees.</b> The space of forms of this weight has dimension 1, so agreement of the constant terms already proves it for all n.'
})

sliders('#mfHecke',[['m',1,30,1,2],['n',1,30,1,3]],(m,n)=>{
 const g=(a,b)=>b?g(b,a%b):a,d=g(m,n),lhs=tau(m)*tau(n);let parts=[],sum=0n
 for(let r=1;r<=d;r++)if(d%r===0){const t=BigInt(r)**11n*tau(m*n/r/r);sum+=t;parts.push((r>1?r+'¹¹ × ':'')+'τ('+m*n/r/r+')')}
 $('#mfHeckeRead').innerHTML='τ('+m+') × τ('+n+') = '+big(tau(m))+' × '+big(tau(n))+' = <b>'+big(lhs)+'</b>. '+(d===1?'The numbers are coprime, and τ('+m*n+') is '+(sum===lhs?'the same.':'different.'):'Here τ('+m*n+') = '+big(tau(m*n))+' is not enough. The full rule adds one term for each common divisor: '+parts.join(' + ')+' = <b>'+big(sum)+'</b>.')
})

const ps=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97]
const eta=(()=>{const L=100,a=Array(L).fill(0);a[1]=1;const mul=n=>{for(let i=L-1;i>=n;i--)a[i]-=a[i-n]};for(let n=1;n<L;n++){mul(n);mul(n);if(11*n<L){mul(11*n);mul(11*n)}}return a})()
const count=p=>{let n=0;for(let x=0;x<p;x++)for(let y=0;y<p;y++)if((y*y+y-x*x*x+x*x)%p===0)n++;return n}
range($('#mfCurve'),'mfCurveP','Show primes up to',0,ps.length-1,1,7,v=>showCurve(v),v=>ps[v])
function showCurve(v){
 const rows=ps.slice(0,v+1).map(p=>[p,count(p),eta[p]])
 $('#mfCurveRows').innerHTML=rows.slice(-8).map(([p,n,a])=>'<tr><th>'+p+'</th><td>'+n+'</td><td>'+String(p-n).replace('-','−')+'</td><td>'+String(a).replace('-','−')+'</td></tr>').join('')
 const same=rows.every(([p,n,a])=>p-n===a),[p,n]=rows.at(-1)
 $('#mfCurveRead').innerHTML='<b>'+(same?'The last two columns agree for all '+rows.length+' primes up to '+p+'.':'The columns differ.')+'</b> For p = '+p+' the difference has size '+Math.abs(p-n)+', and 2√p is '+round(2*Math.sqrt(p),1)+'.'
}
showCurve(7)
practice('#mfPractice',[
 ['What is the dimension of the space of modular forms of weight 36 for SL₂(ℤ)?','dimensions',4,.01,'Take the whole part of k/12. Is k ≡ 2 (mod 12)?','36/12 = 3, and 3 + 1 = 4.'],
 ['What is the dimension of the space of weight 26?','dimensions',2,.01,'26 ≡ 2 (mod 12).','The whole part of 26/12 is 2, and nothing is added.'],
 ['An eigenform of weight 12 with a₁ = 1 has a(2) = −24. What is a(4)?','whole numbers',-1472,.5,'a(2)² = a(4) + 2¹¹.','576 − 2048 = −1472.'],
 ['How many vectors of squared length 4 does the lattice E₈ have?','vectors',2160,.5,'240 × σ₃(2).','240 × 9 = 2160.']
])
})();

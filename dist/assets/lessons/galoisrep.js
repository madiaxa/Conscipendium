'use strict';
;(function(){
const primes=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101],neg=x=>String(x).replace('-','−')
// q times the product of (1 − qⁿ)ᵏ(1 − qᴺⁿ)ᵏ
const eta=(N,k,top)=>{const a=Array(top+1).fill(0);a[1]=1;for(const s of [1,N])for(let n=s;n<=top;n+=s)for(let j=0;j<k;j++)for(let i=top;i>=n;i--)a[i]-=a[i-n];return a}
const f=eta(23,1,101)
sliders('#grCubic',[['Number of the prime in the list 2, 3, 5, … 101',1,26,1,6]],i=>{
 const p=primes[i-1],roots=[];for(let x=0;x<p;x++)if((x*x*x-x-1+p)%p===0)roots.push(x)
 const n=roots.length
 $('#grCubicRead').innerHTML='p = '+p+'. '+(n?'Solutions: '+roots.join(', ')+'.':'There is no solution.')+(p===23?' <b>23 divides the discriminant.</b> Two of the three solutions have fallen together, and there is no Frobenius matrix. The coefficient is '+f[p]+'.':' Frobenius is '+['a rotation','an exchange','','the identity'][n]+', with trace <b>'+neg(n-1)+'</b>. The coefficient of q<sup>'+p+'</sup> is <b>'+neg(f[p])+'</b>.')
})
const good=primes.filter(p=>p!==11&&p<98)
sliders('#grCurve',[['Number of the prime in the list, without 11',1,good.length,1,1]],i=>{
 const p=good[i-1];let n=1
 for(let x=0;x<p;x++)for(let y=0;y<p;y++)if((y*y+y-x*x*x+x*x)%p===0)n++
 const a=p+1-n,m=x=>(x%5+5)%5
 $('#grCurveRead').innerHTML='p = '+p+' has '+n+' points, so a = '+neg(a)+'. The polynomial is x² '+(a<0?'+ '+(-a):'− '+a)+'x + '+p+'. '+(p===5?'For p = 5 = ℓ the rule for Frobenius does not apply. The count is still divisible by 5.':'Modulo 5 the trace is '+m(a)+' and 1 + p is '+m(p+1)+'. <b>So the eigenvalues modulo 5 are 1 and '+m(p)+'.</b>')
})
})();

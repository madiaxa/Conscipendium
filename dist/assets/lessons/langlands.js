'use strict';
;(function(){
const primes=[3,5,7,13,17,19,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101],neg=x=>String(x).replace('-','−')
// q times the product of (1 − qⁿ)ᵏ(1 − qᴺⁿ)ᵏ
const eta=(N,k,top)=>{const a=Array(top+1).fill(0);a[1]=1;for(const s of [1,N])for(let n=s;n<=top;n+=s)for(let j=0;j<k;j++)for(let i=top;i>=n;i--)a[i]-=a[i-n];return a}
const one=eta(23,1,101),two=eta(11,2,101),count=(p,f)=>{let n=0;for(let x=0;x<p;x++)if(((f(x)%p)+p)%p===0)n++;return n}
const one3=p=>{const n=count(p,x=>x*x*x-x-1);return n+(n===1?' solution':' solutions')}
const curve=p=>{let n=1;for(let x=0;x<p;x++)n+=count(p,y=>y*y+y-x*x*x+x*x);return p+1-n}
sliders('#llMatch',[['Number of the prime in the list 3, 5, 7, 13, … 101',1,primes.length,1,3]],i=>{
 const p=primes[i-1],r=count(p,x=>x*x+1)
 $('#llMatchRead').innerHTML='p = '+p+'.<br>x² + 1 = 0 has '+r+' solutions, minus 1 gives <b>'+neg(r-1)+'</b>. The remainder '+p%4+' modulo 4 gives <b>'+(p%4===1?1:'−1')+'</b>.<br>x³ − x − 1 = 0 has '+one3(p)+', minus 1 gives <b>'+neg(count(p,x=>x*x*x-x-1)-1)+'</b>. The product gives <b>'+neg(one[p])+'</b>.<br>y² + y = x³ − x² has '+(p+1-curve(p))+' points, so a = <b>'+neg(curve(p))+'</b>. The product gives <b>'+neg(two[p])+'</b>.'
})
sliders('#llSym',[['Number of the prime in the list 3, 5, 7, 13, … 101',1,primes.length,1,4],['Symmetric power k',1,8,1,1]],(i,k)=>{
 const p=primes[i-1],a=two[p],t=Math.acos(a/2/Math.sqrt(p))
 let s='<circle cx="310" cy="165" r="140" fill="none" stroke="var(--line)" stroke-width="2"/>'+svgSeg(150,165,470,165,'line',1)+svgSeg(310,10,310,320,'line',1),sum=0
 for(let j=0;j<=k;j++){const u=(k-2*j)*t;sum+=Math.cos(u);s+='<circle cx="'+(310+140*Math.cos(u))+'" cy="'+(165-140*Math.sin(u))+'" r="7" fill="'+(j===0||j===k?'var(--red)':'var(--ink)')+'"/>'}
 $('#llSymPlot').innerHTML=s
 $('#llSymRead').innerHTML='p = '+p+', a = '+neg(a)+', θ = '+round(t*180/Math.PI,1)+'°. The symmetric power k = '+k+' has <b>'+(k+1)+' eigenvalues</b>, each separated from the next by the angle 2θ. Their sum is <b>'+round(sum,3)+'</b>.'
})
})();

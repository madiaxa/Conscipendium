'use strict';
;(function(){
const primes=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61]
sliders('#slCubic',[['Number of the prime in the list 2, 3, 5, … 61',1,18,1,4]],i=>{
 const p=primes[i-1],c=[];for(let x=0;x<p;x++)c.push(x*x*x%p)
 let n=0,first
 for(let x=0;x<p;x++)for(let y=0;y<p;y++)for(let z=0;z<p;z++)if((3*c[x]+4*c[y]+5*c[z])%p===0&&(x||y||z)){n++;if(!first||x+y+z<first[0]+first[1]+first[2])first=[x,y,z]}
 const [x,y,z]=first,v=3*x**3+4*y**3+5*z**3
 $('#slCubicRead').innerHTML='Modulo '+p+' there are <b>'+commas(n)+' solutions</b> besides zero. One is (x, y, z) = ('+first.join(', ')+'), since 3x³ + 4y³ + 5z³ = '+commas(v)+' = '+commas(v/p)+' × '+p+'.'
})
const leg=(a,p)=>{a=(a%p+p)%p;let r=1;for(let e=(p-1)/2;e--;)r=r*a%p;return r===1?0:1}
const selmer=n=>{
 const P=[];for(let p=3,m=n;m>1&&p<=n;p+=2)if(m%p===0){P.push(p);m/=p}
 const k=P.length,A=P.map((p,i)=>P.map((q,j)=>i===j?0:leg(q,p)))
 A.forEach((r,i)=>r[i]=r.reduce((s,v)=>s+v,0)%2)
 const D=u=>P.map((p,i)=>P.map((q,j)=>i===j?leg(u,p):0)),add=(X,Y)=>X.map((r,i)=>r.map((v,j)=>v^Y[i][j])),T=X=>X.map((r,i)=>r.map((v,j)=>X[j][i]))
 const [a,b,c,d]=n%2?[add(A,D(2)),D(2),D(2),add(A,D(-2))]:[D(2),add(A,D(2)),add(T(A),D(2)),D(-1)]
 const M=[...a.map((r,i)=>[...r,...b[i]]),...c.map((r,i)=>[...r,...d[i]])]
 let rank=0
 for(let j=0;j<2*k;j++){const i=M.findIndex((r,t)=>t>=rank&&r[j]);if(i<0)continue;[M[i],M[rank]]=[M[rank],M[i]];M.forEach((r,t)=>{if(t!==rank&&r[j])r.forEach((v,u)=>r[u]=v^M[rank][u])});rank++}
 return 2*k-rank
}
const free=[];for(let n=1;n<62;n++)if(![4,9,25,49].some(q=>n%q===0))free.push(n)
const ranks={17:0,34:2,41:2}
sliders('#slSel',[['Number of n in the list of squarefree numbers up to 61',1,free.length,1,4]],i=>{
 const n=free[i-1],s=selmer(n),r=ranks[n]??s
 $('#slSelRead').innerHTML='n = '+n+': the 2-Selmer group has '+2**(2+s)+' elements, so <b>s = '+s+' and the rank is at most '+s+'</b>. '+(s===0?n+' is not a congruent number.':r===s?'The rank is '+r+', so the bound is exact, and '+n+' is a congruent number.':'<b>The rank is 0. The bound is not exact</b>, and '+n+' is not a congruent number.')
})
const ms=[5,7,9,11],ls=[2,3,5,7,13],mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c],one=t=>[1-Math.cos(t),-Math.sin(t)],num=([a,b])=>round(a,3)+(b<0?' − ':' + ')+round(Math.abs(b),3)+'i'
sliders('#slEuler',[['Choice of m from 5, 7, 9, 11',1,4,1,1],['Choice of ℓ from 2, 3, 5, 7, 13',1,5,1,2]],(i,j)=>{
 const m=ms[i-1],l=ls[j-1]
 if(m%l===0){$('#slEulerPlot').innerHTML='';$('#slEulerRead').innerHTML='The prime ℓ = '+l+' divides m = '+m+'. The relation is stated for primes that do not divide m. Choose another pair.';return}
 let prod=[1,0],h=1;const pts=[];while(h*l%m!==1)h++
 for(let a=1;a<m*l;a+=m)if(a%l){const z=one(2*Math.PI*a/m/l);pts.push(z);prod=mul(prod,z)}
 const X=x=>200+x*110,Y=y=>165-y*110>330?330:165-y*110
 let s=svgSeg(20,165,600,165,'line',1)+svgSeg(200,10,200,320,'line',1)+'<circle cx="310" cy="165" r="110" fill="none" stroke="var(--line)"/>'+svgTag(310,184,'1','muted','middle')+svgTag(200+220+8,184,'2','muted','start')
 for(const [x,y] of pts)s+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="6" fill="var(--ink)"/>'
 const out=prod[0]>3.5||prod[0]<-1.6||Math.abs(prod[1])>1.4
 if(!out)s+='<rect x="'+(X(prod[0])-7)+'" y="'+(Y(prod[1])-7)+'" width="14" height="14" fill="var(--red)"/>'
 $('#slEulerPlot').innerHTML=s
 const u=one(2*Math.PI/m),v=one(2*Math.PI*h/m),q=mul(u,[v[0]/(v[0]**2+v[1]**2),-v[1]/(v[0]**2+v[1]**2)])
 $('#slEulerRead').innerHTML='m = '+m+', ℓ = '+l+': '+pts.length+' factors, with product <b>'+num(prod)+'</b>'+(out?' (outside the picture)':'')+'. Here 1 − ζ<sub>m</sub> = '+num(u)+'. '+(h===1?'Since ℓ leaves remainder 1 modulo m, h = 1 and the quotient is 1.':'Since '+h+' × '+l+' leaves remainder 1 modulo '+m+', h = '+h+' and the quotient (1 − ζ<sub>m</sub>)/(1 − ζ<sub>m</sub><sup>h</sup>) = <b>'+num(q)+'</b>.')
})
})();

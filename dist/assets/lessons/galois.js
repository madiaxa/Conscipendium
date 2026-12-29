'use strict';
;(function(){
// The cubic x³ + px + q with real coefficients p and q, solved numerically
function cubic(p,q){
 const D=-4*p**3-27*q*q
 if(D>=0){if(!p)return {D,roots:[[0,0],[0,0],[0,0]]};const r=2*Math.sqrt(-p/3),t=Math.acos(Math.max(-1,Math.min(1,3*q/(p*r))))/3;return {D,roots:[0,1,2].map(k=>[r*Math.cos(t-2*Math.PI*k/3),0])}}
 const s=Math.sqrt(q*q/4+p**3/27),a=Math.cbrt(q>0?-q/2-s:-q/2+s),x=a-(a?p/(3*a):0),im=Math.sqrt(Math.max(0,3*x*x/4+p))
 return {D,roots:[[x,0],[-x/2,im],[-x/2,-im]]}
}
sliders('#gaCubic',[['Coefficient p of x',-9,9,1,-3],['Constant term q',-9,9,1,1]],(p,q)=>{
 const {D,roots}=cubic(p,q),S=40,X=x=>310+x*S,Y=y=>150-y*S;let g=svgSeg(20,150,600,150,'line',2)+svgSeg(310,15,310,285,'line',2)
 for(let k=-7;k<=7;k++)if(k)g+=svgSeg(X(k),145,X(k),155,'muted',1.5)
 roots.forEach(([x,y])=>g+='<circle cx="'+X(x).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="9" fill="var(--red)"/>')
 $('#gaCubicPlot').innerHTML=g+svgTag(598,140,'real numbers','muted','end')+svgTag(320,30,'imaginary','muted')
 let rational=null;for(let t=-10;t<=10;t++)if(t**3+p*t+q===0){rational=t;break}
 const minus=n=>String(n).replace('-','−'),square=D>=0&&Number.isInteger(Math.sqrt(D))
 let s='The discriminant is '+minus(D)+'. '
 if(D===0)s+='<b>Two roots coincide,</b> and all roots are whole numbers, so nothing has to be added to ℚ.'
 else if(rational!==null){s+='<b>'+minus(rational)+' is a root,</b> so the cubic splits. ';const d=-3*rational*rational-4*p,r=Math.sqrt(d);s+=d>=0&&Number.isInteger(r)?'All roots are rational, and the group has one element.':'The other two need a square root, and the group has 2 elements.'}
 else s+='No root is rational, so the cubic is irreducible. '+(square?'<b>The discriminant is the square of '+Math.sqrt(D)+', so the group is A₃ with 3 elements.</b> One root gives the other two by rational operations.':'<b>The discriminant is not a square, so the group is S₃ with 6 elements.</b> All arrangements of the roots occur.')
 $('#gaCubicRead').innerHTML=s
})
// Subgroups and fields of x⁴ − 2. r sends the root t to it and fixes i. s is complex conjugation.
const rows=[['{e}','ℚ(t, i)',8,1,'The whole splitting field. Only the identity fixes everything.'],
['{e, s}','ℚ(t)',4,0,'Conjugation fixes the real numbers t = ⁴√2.'],
['{e, r²s}','ℚ(it)',4,0,'This element sends t to −t and i to −i, so it fixes the product it.'],
['{e, r²}','ℚ(√2, i)',4,1,'r² sends t to −t and fixes i, so it fixes t² = √2 and i.'],
['{e, rs}','ℚ((1 + i)t)',4,0,'rs sends t to it and i to −i. So (1 + i)t goes to (1 − i)it = (1 + i)t.'],
['{e, r³s}','ℚ((1 − i)t)',4,0,'r³s sends t to −it and i to −i. So (1 − i)t goes to (1 + i)(−it) = (1 − i)t.'],
['{e, r², s, r²s}','ℚ(√2)',2,1,'All four fix t² = √2 and move i.'],
['{e, r, r², r³}','ℚ(i)',2,1,'The four powers of r fix i and turn the square of roots.'],
['{e, r², rs, r³s}','ℚ(i√2)',2,1,'r² fixes both i and √2. The element rs changes the sign of each, so it fixes their product.'],
['All eight','ℚ',1,1,'Only the rational numbers stay fixed under every symmetry.']]
const at=[[310,40],[70,130],[190,130],[310,130],[430,130],[550,130],[130,220],[310,220],[490,220],[310,310]],up=[[0,1],[0,2],[0,3],[0,4],[0,5],[1,6],[2,6],[3,6],[3,7],[3,8],[4,8],[5,8],[6,9],[7,9],[8,9]],short=['L','t','it','√2, i','(1+i)t','(1−i)t','√2','i','i√2','ℚ']
bank('#gaTower',rows.map(r=>r[0]),i=>{
 const [H,F,deg,normal,why]=rows[i];let g=up.map(([a,b])=>svgSeg(...at[a],...at[b],a===i||b===i?'red':'line',a===i||b===i?3:2)).join('')
 at.forEach(([x,y],k)=>{const on=k===i;g+='<rect x="'+(x-50)+'" y="'+(y-20)+'" width="100" height="40" rx="7" fill="var(--'+(on?'node':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="'+(on?3:1.5)+'"/>'+svgTag(x,y+6,short[k],'ink','middle')})
 $('#gaTowerPlot').innerHTML=g
 $('#gaTowerRead').innerHTML='<b>The fixed field is '+F+', of degree '+deg+' over ℚ.</b> The subgroup has '+8/deg+(deg===8?' element, and 8 / 1 = 8. ':' elements, and 8 / '+8/deg+' = '+deg+'. ')+why+(normal?' The subgroup is normal, so this field is itself a Galois extension of ℚ.':' The subgroup is not normal, so this field is not a splitting field over ℚ.')
},0)
// The Frobenius map and subfields
bank('#gaFrob',['2','3','4','6','8','12'],i=>{
 const n=[2,3,4,6,8,12][i],q=2**n,seen=new Set(),count={}
 // Nonzero elements are powers of a generator, so squaring doubles the exponent modulo q − 1. Zero is alone.
 for(let a=0;a<q-1;a++)if(!seen.has(a)){let k=0,x=a;while(!seen.has(x)){seen.add(x);x=2*x%(q-1);k++}count[k]=(count[k]||0)+1}
 count[1]++
 $('#gaFrobRead').innerHTML='<div class="tableView" tabindex="0" role="region" aria-label="Orbits of squaring"><table><tr><th>Size of an orbit</th><th>Orbits</th><th>Elements</th></tr>'+Object.keys(count).map(k=>'<tr><td>'+k+'</td><td>'+commas(count[k])+'</td><td>'+commas(k*count[k])+'</td></tr>').join('')+'</table></div>Squaring returns to the start after '+n+' steps on all '+commas(q)+' elements. An orbit of size d belongs to an irreducible polynomial of degree d, so there are <b>'+commas(count[n])+' irreducible polynomials of degree '+n+' over 𝔽₂.</b>'
},1)
// Regular polygons
sliders('#gaPoly',[['Corners of the polygon',3,30,1,7]],n=>{
 const gcd=(a,b)=>b?gcd(b,a%b):a,un=[];for(let k=1;k<n;k++)if(gcd(k,n)===1)un.push(k)
 const phi=un.length,ok=Number.isInteger(Math.log2(phi)),R=115,P=k=>[155+R*Math.cos(2*Math.PI*k/n),150-R*Math.sin(2*Math.PI*k/n)]
 let g='<circle cx="155" cy="150" r="'+R+'" fill="none" stroke="var(--line)" stroke-width="2"/><path d="M'+Array.from({length:n},(_,k)=>P(k).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z" fill="none" stroke="var(--muted)" stroke-width="2"/>'
 for(let k=0;k<n;k++){const [x,y]=P(k),on=un.includes(k);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(on?8:5)+'" fill="var(--'+(on?'red':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="2"/>'}
 g+=svgTag(320,100,'Large dots: powers ζᵏ','ink')+svgTag(320,126,'with k coprime to '+n,'ink')+svgTag(320,176,'There are '+phi+' of them.','red')
 $('#gaPolyPlot').innerHTML=g
 $('#gaPolyRead').innerHTML='<b>The regular '+n+'-gon '+(ok?'can':'cannot')+' be constructed with compass and straightedge.</b> The field of its corners has degree '+phi+' over ℚ, which is '+(ok?'a power of 2.':'not a power of 2.')
})
})();

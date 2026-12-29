'use strict';
;(function(){
const primes=[];for(let n=2;n<2000;n++)if(primes.every(p=>p*p>n||n%p))primes.push(n)
// Coefficients from the constant term up. Every leading coefficient is 1.
const fields=[['x² + 5',[5,0,1]],['x² − x − 1',[-1,-1,1]],['x³ − 2',[-2,0,0,1]],['x³ − x − 1',[-1,-1,0,1]],['x⁴ + 1',[1,0,0,0,1]]]
const mod=(a,p)=>((a%p)+p)%p
const at=(f,x,p)=>f.reduceRight((s,c)=>mod(s*x+c,p),0)
// Divide f by a monic g modulo p. Return the quotient, or null if a remainder is left.
function divide(f,g,p){
 const r=f.map(c=>mod(c,p)),q=[]
 for(let i=r.length-g.length;i>=0;i--){const c=r[i+g.length-1];q[i]=c;g.forEach((b,j)=>{r[i+j]=mod(r[i+j]-c*b,p)})}
 return r.some(Boolean)?null:q
}
function factor(f,p){
 let rest=f.map(c=>mod(c,p));const out=[]
 for(let x=0;x<p&&rest.length>1;x++)while(rest.length>1&&at(rest,x,p)===0){const g=[mod(-x,p),1];out.push(g);rest=divide(rest,g,p)}
 if(rest.length===5){
  search:for(let b=0;b<p;b++)for(let c=0;c<p;c++){const q=divide(rest,[c,b,1],p);if(q){out.push([c,b,1],q);rest=[1];break search}}
 }
 if(rest.length>1)out.push(rest)
 return out
}
const power=n=>n===1?'':[...String(n)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
const write=g=>g.map((c,i)=>[c,i]).filter(t=>t[0]).reverse().map(([c,i])=>(c===1&&i?'':c)+(i?'x'+power(i):'')).join(' + ')
const pattern=(f,p)=>{const g=factor(f,p),keys=g.map(String),many=new Set(keys).size<keys.length;return many?'ramified':g.map(h=>h.length-1).sort((a,b)=>a-b).join(' + ')}
let field=0,place=3
function showPrime(){
 const f=fields[field][1],p=primes[place],g=factor(f,p),seen={}
 g.forEach(h=>{const k=write(h);seen[k]=seen[k]||[0,h.length-1];seen[k][0]++})
 const parts=Object.entries(seen)
 $('#nfPrimeRead').innerHTML='<b>Modulo '+p+', '+fields[field][0]+' ≡ '+parts.map(([k,[e]])=>(parts.length>1||e>1?'('+k+')'+power(e):k)).join('')+'.</b> '+(parts.length===1&&parts[0][1][0]===1?'It does not factor, so ('+p+') stays prime, with norm '+p+power(f.length-1)+'.':'So ('+p+') is a product of prime ideals of norm '+parts.map(([k,[e,d]])=>p+power(d)+(e>1?' (taken '+e+' times)':'')).join(' and ')+(parts.some(t=>t[1][0]>1)?'. This prime ramifies.':'.'))
}
function tally(){
 const n={};primes.forEach(p=>{const k=field===4&&p>2?(p%8===1?'1 + 1 + 1 + 1':'2 + 2'):pattern(fields[field][1],p);n[k]=(n[k]||0)+1})
 $('#nfTally').innerHTML=Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<tr><th>'+k+'</th><td>'+v+'</td><td>'+round(100*v/primes.length,1)+'%</td></tr>').join('')
}
bank('#nfField',fields.map(f=>f[0]),i=>{field=i;tally();showPrime()})
range($('#nfPrime'),'nfPrimeN','Prime p',0,45,1,3,v=>{place=v;showPrime()},v=>primes[v])

const list=[2,3,7,23,29,41,43,47,61,67],form=n=>{for(let y=0;5*y*y<=n;y++){const x=Math.sqrt(n-5*y*y);if(Number.isInteger(x))return [x,y]}return null}
let first=1,second=2
$('#nfPair').innerHTML=['First','Second'].map((n,i)=>'<label>'+n+' prime <select id="nfPick'+i+'">'+list.map((p,j)=>'<option value="'+j+'"'+(j===i+1?' selected':'')+'>'+p+'</option>').join('')+'</select></label> ').join('')
function showPair(){
 const a=list[first],b=list[second],say=n=>{const r=form(n);return n+(r?' = '+r[0]+'² + 5 × '+r[1]+'²':' does not have the form')},c=p=>form(p)?'first (principal)':'second'
 $('#nfPairRead').innerHTML=say(a)+', so its prime ideals lie in the '+c(a)+' class. '+(a===b?'':say(b)+', so its prime ideals lie in the '+c(b)+' class. ')+'<b>The product: '+say(a*b)+'.</b> '+(form(a)&&form(b)?'Principal times principal is principal.':!form(a)&&!form(b)?'Second class times second class is the first class.':'First class times second class is the second class.')
}
$('#nfPick0').onchange=e=>{first=+e.target.value;showPair()}
$('#nfPick1').onchange=e=>{second=+e.target.value;showPair()}
showPair()

const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),frac=(n,d)=>{const g=gcd(n,d)||1;n/=g;d/=g;return (n<0?'−':'')+Math.abs(n)+(d>1?'/'+d:'')}
sliders('#nfAdele',[['Entry at 2, in eighths',0,7,1,3],['Entry at 3, in ninths',0,8,1,4],['Entry at 5, in fifths',0,4,1,2],['Real entry, in tenths',-50,50,1,27]],(a,b,c,x)=>{
 const start=a*45+b*40+c*72,real=x/10,n=Math.floor(real-start/360+1e-12),q=start+360*n
 const row=(name,m,d)=>{const t=m*(360/d)-q;return '<tr><th>'+name+'</th><td>'+frac(m,d)+'</td><td>'+frac(t,360)+'</td></tr>'}
 $('#nfAdeleRows').innerHTML=row('2',a,8)+row('3',b,9)+row('5',c,5)+'<tr><th>real</th><td>'+round(real,1)+'</td><td>'+round(real-q/360,4)+'</td></tr>'
 $('#nfAdeleRead').innerHTML='<b>Subtract '+frac(a,8)+' + '+frac(b,9)+' + '+frac(c,5)+(n?(n<0?' − ':' + ')+Math.abs(n):'')+' = '+frac(q,360)+'.</b> In the last column the entry at 2 has an odd denominator, the entry at 3 has none divisible by 3, and the entry at 5 none divisible by 5. All are integral at their own prime, and the real entry lies between 0 and 1.'
})

const chi=n=>[1,3,7,9].includes(n%20)?1:[11,13,17,19].includes(n%20)?-1:0,most=3000,total=[0]
{const a=Array(most+1).fill(0);for(let d=1;d<=most;d++){const c=chi(d);if(c)for(let m=d;m<=most;m+=d)a[m]+=c}for(let n=1;n<=most;n++)total[n]=total[n-1]+a[n]}
const limit=Math.PI*2/Math.sqrt(20)
sliders('#nfCount',[['Largest norm N',20,3000,20,200]],N=>{
 const pts=[];for(let n=5;n<=N;n+=Math.max(1,Math.floor(N/200)))pts.push([n,total[n]/n])
 plotChart('#nfCountPlot',[['ideals ÷ N',pts,'red'],['h = 2',[[0,limit],[N,limit]],'neg'],['h = 1',[[0,limit/2],[N,limit/2]],'muted']],[0,N,0,2],'Largest norm N','Ideals ÷ N')
 $('#nfCountRead').innerHTML='<b>There are '+commas(total[N])+' ideals of norm at most '+commas(N)+', which is '+round(total[N]/N,3)+' for each unit of N.</b> The formula gives '+round(limit/2,3)+' × h, so the count points to h = '+Math.round(total[N]/N/(limit/2))+'.'
})
practice('#nfPractice',[
 ['What is the norm of 3 + 2√−5?','whole numbers',29,.01,'Use a² + 5b².','9 + 5 × 4 = 29. So 29 is a value of the form.'],
 ['A prime p factors in a field of degree 6 into prime ideals that all have e = 1 and residue degree 2. How many are there?','prime ideals',3,.01,'The sum of e × f over the prime ideals is the degree.','6 ÷ 2 = 3.'],
 ['A field has 2 real embeddings and 3 pairs of complex ones. What is the rank of its unit group?','independent units',4,.01,'r + s − 1.','2 + 3 − 1 = 4. The degree of the field is 8.'],
 ['A polynomial of degree 4 has the Galois group S₄. What share of primes (in %) leaves it irreducible modulo p?','%',25,.1,'Count the 4-cycles among the 24 permutations.','There are 6 cycles of length 4, and 6/24 = 25%.']
])
})();

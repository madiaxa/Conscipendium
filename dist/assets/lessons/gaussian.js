'use strict';
;(function(){
// ---- Gaussian integer arithmetic (pure functions) ----
const fix=x=>x===0?0:x
const add=(z,w)=>[z[0]+w[0],z[1]+w[1]],sub=(z,w)=>[z[0]-w[0],z[1]-w[1]]
const mul=(z,w)=>[fix(z[0]*w[0]-z[1]*w[1]),fix(z[0]*w[1]+z[1]*w[0])]
const conj=z=>[z[0],fix(-z[1])],norm=z=>z[0]*z[0]+z[1]*z[1]
const same=(z,w)=>z[0]===w[0]&&z[1]===w[1]
const UNITS=[[1,0],[0,1],[-1,0],[0,-1]]
const assocs=z=>UNITS.map(u=>mul(u,z))
const MINUS='−'
function fmt(z){
 const a=fix(z[0]),b=fix(z[1])
 if(b===0)return (a<0?MINUS:'')+Math.abs(a)
 const bi=(Math.abs(b)===1?'':Math.abs(b))+'i'
 if(a===0)return (b<0?MINUS:'')+bi
 return (a<0?MINUS:'')+Math.abs(a)+(b<0?' '+MINUS+' ':' + ')+bi
}
const paren=z=>z[0]!==0&&z[1]!==0?'('+fmt(z)+')':fmt(z)
const sup=n=>n===1?'':String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
const LIMIT=1e6
function parse(s){
 s=String(s).trim().replace(/[−–—]/g,'-').replace(/j/gi,'i').toLowerCase()
 if(s.startsWith('(')&&s.endsWith(')'))s=s.slice(1,-1)
 if(/\d\s+\d/.test(s))return null
 s=s.replace(/\s/g,'').replace(/(\d)[*·]i/g,'$1i')
 if(!s||!/^[+-]?(\d*i|\d+)([+-](\d*i|\d+))*$/.test(s))return null
 let a=0,b=0
 for(const t of s.match(/[+-]?[^+-]+/g)){
  if(t.endsWith('i')){const c=t.slice(0,-1);b+=c===''||c==='+'?1:c==='-'?-1:Number(c)}
  else a+=Number(t)
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return null
 }
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return null
 return [fix(a),fix(b)]
}
const inRange=z=>Math.abs(z[0])<=LIMIT&&Math.abs(z[1])<=LIMIT
function divExact(z,w){
 const n=norm(w);if(!n)return null
 const p=mul(z,conj(w))
 return p[0]%n===0&&p[1]%n===0?[fix(p[0]/n),fix(p[1]/n)]:null
}
function divRound(z,w){
 const n=norm(w),p=mul(z,conj(w))
 const q=[fix(Math.round(p[0]/n)),fix(Math.round(p[1]/n))]
 return {q,r:sub(z,mul(q,w)),p,n}
}
// associate with positive real part and non-negative imaginary part, plus the unit u with canon = u·z
function canon(z){
 if(!z[0]&&!z[1])return {z,u:[1,0]}
 for(const u of UNITS){const w=mul(u,z);if(w[0]>0&&w[1]>=0)return {z:w,u}}
}
// ---- ordinary integers ----
let sieve=new Uint8Array(2),sieveN=2
const SIEVE_MAX=1<<24
function ensureSieve(n){
 if(n<sieveN||sieveN>=SIEVE_MAX)return
 const size=Math.min(SIEVE_MAX,Math.max(n+1,sieveN*2,1<<16)),s=new Uint8Array(size)
 s[0]=s[1]=1
 for(let i=2;i*i<size;i++)if(!s[i])for(let j=i*i;j<size;j+=i)s[j]=1
 sieve=s;sieveN=size
}
function powmod(a,e,m){
 if(m<94906265){let r=1;a%=m;while(e>0){if(e%2===1)r=r*a%m;a=a*a%m;e=Math.floor(e/2)}return r}
 let r=1n,A=BigInt(a)%BigInt(m),E=BigInt(e),M=BigInt(m)
 while(E>0n){if(E&1n)r=r*A%M;A=A*A%M;E>>=1n}
 return Number(r)
}
function mulmod(a,b,m){return m<94906265?a*b%m:Number(BigInt(a)*BigInt(b)%BigInt(m))}
function millerRabin(n){
 for(const p of [2,3,5,7,11,13,17,19,23,29,31,37]){if(n===p)return true;if(n%p===0)return false}
 let d=n-1,s=0;while(d%2===0){d/=2;s++}
 for(const a of [2,3,5,7,11,13,17]){
  let x=powmod(a,d,n);if(x===1||x===n-1)continue
  let comp=true
  for(let r=1;r<s;r++){x=mulmod(x,x,n);if(x===n-1){comp=false;break}}
  if(comp)return false
 }
 return true
}
function isPrime(n){
 if(n<2||!Number.isSafeInteger(n))return false
 if(n<sieveN)return !sieve[n]
 return millerRabin(n)
}
function factorInt(n){
 const out=[]
 for(let p=2;p*p<=n;p+=p===2?1:2){
  if(n%p===0){let e=0;while(n%p===0){n/=p;e++}out.push([p,e])}
 }
 if(n>1)out.push([n,1])
 return out
}
function twoSquares(p){
 for(let x=1;2*x*x<=p;x++){const y=Math.round(Math.sqrt(p-x*x));if(y*y===p-x*x)return [Math.max(x,y),Math.min(x,y)]}
 return null
}
// ---- Gaussian factorization ----
function gaussFactor(z){
 const N=norm(z),factors=[]
 let rest=z
 for(const [p,e] of factorInt(N)){
  if(p===2){
   for(let k=0;k<e;k++)rest=divExact(rest,[1,1])
   factors.push({p:[1,1],e,over:2,kind:'ramified'})
  }else if(p%4===3){
   for(let k=0;k<e/2;k++)rest=divExact(rest,[p,0])
   factors.push({p:[p,0],e:e/2,over:p,kind:'inert'})
  }else{
   const [x,y]=twoSquares(p),pi=[x,y],pb=[y,x]
   let k1=0,k2=0
   while(k1+k2<e){const t=divExact(rest,pi);if(t){rest=t;k1++}else{rest=divExact(rest,pb);k2++}}
   if(k1)factors.push({p:pi,e:k1,over:p,kind:'split'})
   if(k2)factors.push({p:pb,e:k2,over:p,kind:'split'})
  }
 }
 return {unit:rest,factors,N}
}
function factorText(f){
 const parts=f.factors.map(({p,e})=>paren(p)+sup(e))
 const u=f.unit
 if(!parts.length)return fmt(u)
 if(same(u,[1,0]))return parts.join(' · ')
 return fmt(u)+' · '+parts.join(' · ')
}
// 0 zero, -1 unit, 1 ramified (1+i), 2 split, 3 inert, 4 composite
function kind(z){
 const [a,b]=z,N=norm(z)
 if(!N)return 0
 if(N===1)return -1
 if(a===0||b===0){const m=Math.abs(a+b);return m%4===3&&isPrime(m)?3:4}
 if(N===2)return 1
 return isPrime(N)?2:4
}
function euclid(a,b){
 // extended Euclidean algorithm: rows [r, s, t, q] with r = a·s + b·t
 const steps=[]
 let r0=a,s0=[1,0],t0=[0,0],r1=b,s1=[0,0],t1=[1,0]
 while(norm(r1)){
  const {q,r}=divRound(r0,r1)
  steps.push({a:r0,b:r1,q,r})
  const s2=sub(s0,mul(q,s1)),t2=sub(t0,mul(q,t1))
  ;[r0,s0,t0,r1,s1,t1]=[r1,s1,t1,r,s2,t2]
 }
 const c=canon(r0)
 return {steps,g:c.z,s:mul(c.u,s0),t:mul(c.u,t0),raw:r0}
}

// ---- shared drawing helpers ----
const cssVar=k=>getComputedStyle(document.body).getPropertyValue('--'+k).trim()
const deg=z=>{let t=Math.atan2(z[1],z[0])*180/Math.PI;return t<0?t+360:t}
const sqrtText=n=>{const r=Math.round(Math.sqrt(n));return r*r===n?String(r):'√'+n}
const sum=(xs)=>xs.reduce((a,b)=>a+b,0)
function arrow(x1,y1,x2,y2,color,w=3){
 const a=Math.atan2(y2-y1,x2-x1),h=9,len=Math.hypot(x2-x1,y2-y1)
 if(len<1)return ''
 const p=(t)=>[x2-h*Math.cos(a+t),y2-h*Math.sin(a+t)].map(v=>v.toFixed(1)).join(',')
 return '<path d="M'+x1+','+y1+'L'+x2.toFixed(1)+','+y2.toFixed(1)+'" stroke="var(--'+color+')" stroke-width="'+w+'" fill="none"/><path d="M'+p(.45)+'L'+x2.toFixed(1)+','+y2.toFixed(1)+'L'+p(-.45)+'" stroke="var(--'+color+')" stroke-width="'+w+'" fill="none"/>'
}
const label=(x,y,s,color='ink',anchor='start')=>'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="14" paint-order="stroke" stroke="var(--paper)" stroke-width="3" text-anchor="'+anchor+'" fill="var(--'+color+')">'+esc(s)+'</text>'
function readPair(a,b){
 const z=parse($(a).value),w=parse($(b).value)
 return [z,w]
}
function onEnter(ids,fn){ids.forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter')fn()}))}
const badInput='Enter Gaussian integers such as 3 + 4i, −2i or 7, with parts no larger than one million in size.'

// ---- multiplication lab ----
sliders('#gzMulVars',[['Real part of z',-4,4,1,2],['Imaginary part of z',-4,4,1,1],['Real part of w',-4,4,1,1],['Imaginary part of w',-4,4,1,1]],(a,b,c,d)=>{
 const z=[a,b],w=[c,d],p=mul(z,w)
 const m=Math.max(4,...[z,w,p].flat().map(Math.abs)),s=130/m,X=x=>210+x*s,Y=y=>150-y*s
 let g=''
 const step=m>12?5:m>6?2:1
 for(let k=-Math.ceil(m/step)*step;k<=m;k+=step){
  if(Math.abs(k*s)<=145)g+='<path d="M'+X(-m*1.6)+','+Y(k)+'H'+X(m*1.6)+'" stroke="var(--line)"/>'
  if(Math.abs(k*s)<=205)g+='<path d="M'+X(k)+','+Y(m*1.15)+'V'+Y(-m*1.15)+'" stroke="var(--line)"/>'
 }
 g+='<path d="M5,150H415M210,5V295" stroke="var(--muted)"/>'
 g+=label(408,166,'real','muted','end')+label(216,18,'imaginary','muted')
 g+=arrow(210,150,X(z[0]),Y(z[1]),'neg')+arrow(210,150,X(w[0]),Y(w[1]),'muted',2.2)+arrow(210,150,X(p[0]),Y(p[1]),'red')
 const tags=new Map()
 for(const [v,t,c] of [[z,'z','neg'],[w,'w','muted'],[p,'zw','red']]){
  if(!norm(v))continue
  const key=v.join()
  tags.set(key,{v,t:tags.has(key)?tags.get(key).t+' = '+t:t,c})
 }
 const used=[[240,16],[393,162]]
 for(const {v,t,c} of tags.values()){
  const x=X(v[0]),y=Y(v[1]),angle=Math.atan2(y-150,x-210)
  for(let i=0;i<48;i++){
   const a=angle+i*Math.PI/4,r=17+12*Math.floor(i/8),u=x+r*Math.cos(a),vY=y+r*Math.sin(a)
   if(u<45||u>375||vY<11||vY>288||used.some(([a,b])=>Math.abs(a-u)<46&&Math.abs(b-vY)<17))continue
   used.push([u,vY]);g+=label(u,vY+5,t,c,'middle');break
  }
 }
 $('#gzMulPlot').innerHTML=g
 const desc=(name,v)=>name+' = '+fmt(v)+' · length '+sqrtText(norm(v))+(norm(v)?' ≈ '+round(Math.sqrt(norm(v)),3)+' · angle '+round(deg(v),1)+'°':'')
 let txt=desc('z',z)+'<br>'+desc('w',w)+'<br><b>'+desc('zw',p)+'</b>'
 if(norm(z)&&norm(w)){
  const t=deg(z)+deg(w)
  txt+='<br>Check · lengths '+round(Math.sqrt(norm(z)),3)+' × '+round(Math.sqrt(norm(w)),3)+' = '+round(Math.sqrt(norm(p)),3)+' · angles '+round(deg(z),1)+'° + '+round(deg(w),1)+'° = '+round(t,1)+'°'+(t>=360?' = '+round(t-360,1)+'° after a full turn':'')
 }else txt+='<br>A product with zero is zero, which has no angle.'
 $('#gzMulRead').innerHTML=txt
})

// ---- division lab ----
function division(){
 const [a,b]=readPair('#gzDivA','#gzDivB')
 if(!a||!b||!inRange(a)||!inRange(b)){$('#gzDivRead').textContent=badInput;$('#gzDivPlot').innerHTML='';return}
 if(!norm(b)){$('#gzDivRead').textContent='Division by zero is undefined. Choose β ≠ 0.';$('#gzDivPlot').innerHTML='';return}
 const {q,r,p,n}=divRound(a,b),qb=mul(q,b)
 const ex=[p[0]/n,p[1]/n]
 // plot in a window centred on alpha
 const L=Math.sqrt(n),R=Math.max(L*1.7,Math.sqrt(norm(r))*1.4,2),s=135/R,X=x=>210+(x-a[0])*s,Y=y=>150-(y-a[1])*s
 let g=''
 const range=Math.ceil(R/L)+2
 for(let j=-range;j<=range;j++)for(let k=-range;k<=range;k++){
  const m=[q[0]+j,q[1]+k],P=mul(m,b),P1=mul([m[0]+1,m[1]],b),P2=mul([m[0],m[1]+1],b)
  g+='<path d="M'+X(P1[0])+','+Y(P1[1])+'L'+X(P[0])+','+Y(P[1])+'L'+X(P2[0])+','+Y(P2[1])+'" stroke="var(--line)" fill="none"/>'
 }
 for(let j=-range;j<=range;j++)for(let k=-range;k<=range;k++){
  const P=mul([q[0]+j,q[1]+k],b),x=X(P[0]),y=Y(P[1])
  if(x>-10&&x<430&&y>-10&&y<310)g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.2" fill="var(--muted)"/>'
 }
 g+='<circle cx="'+X(qb[0]).toFixed(1)+'" cy="'+Y(qb[1]).toFixed(1)+'" r="'+(L/Math.SQRT2*s).toFixed(1)+'" stroke="var(--muted)" stroke-dasharray="5 4" fill="none"/>'
 if(Math.abs(X(0)-210)<230&&Math.abs(Y(0)-150)<170)g+='<circle cx="'+X(0)+'" cy="'+Y(0)+'" r="4" fill="var(--ink)"/>'+label(X(0)+7,Y(0)-7,'0','ink')
 g+=arrow(X(qb[0]),Y(qb[1]),X(a[0]),Y(a[1]),'red')
 g+='<circle cx="'+X(qb[0]).toFixed(1)+'" cy="'+Y(qb[1]).toFixed(1)+'" r="6" stroke="var(--red)" stroke-width="2.5" fill="var(--paper)"/>'
 g+='<circle cx="210" cy="150" r="5.5" fill="var(--neg)"/>'+(norm(r)?label(218,145,'α','neg')+label(X(qb[0])+9,Y(qb[1])+(qb[1]>a[1]?-13:18),'qβ','red'):label(220,144,'α = qβ','neg'))
 g+='<rect x="1" y="1" width="418" height="298" rx="6" stroke="var(--line)" fill="none"/>'
 $('#gzDivPlot').innerHTML=g
 const ok=norm(r)<n
 $('#gzDivRead').innerHTML='α/β = α·β̄ / N(β) = ('+esc(fmt(p))+') / '+n+' ≈ '+round(ex[0],3)+(ex[1]<0?' − ':' + ')+round(Math.abs(ex[1]),3)+'i'+
  '<br>Round each part · q = <b>'+esc(fmt(q))+'</b>'+
  '<br>qβ = ('+esc(fmt(q))+')('+esc(fmt(b))+') = '+esc(fmt(qb))+
  '<br>ρ = α − qβ = <b>'+esc(fmt(r))+'</b>'+
  '<br>N(ρ) = '+norm(r)+' and N(β) = '+n+'. '+(norm(r)===0?'The remainder is zero, so β divides α exactly.':ok?'The remainder is smaller'+(norm(r)*2<=n?', and at most half of N(β), as promised.':'.'):'Check failed.')
}
$('#gzDivGo').onclick=division;onEnter(['#gzDivA','#gzDivB'],division);division()

// ---- gcd lab ----
function gcdRun(){
 const [a,b]=readPair('#gzGcdA','#gzGcdB')
 if(!a||!b||!inRange(a)||!inRange(b)){$('#gzGcdRead').textContent=badInput;return}
 if(!norm(a)&&!norm(b)){$('#gzGcdRead').textContent='Every Gaussian integer divides 0, so gcd(0, 0) is not defined. Make one of them nonzero.';return}
 const e=euclid(a,b)
 let h=e.steps.map((s,i)=>(i+1)+'. '+esc(fmt(s.a))+' = ('+esc(fmt(s.q))+')('+esc(fmt(s.b))+') + ('+esc(fmt(s.r))+') · N = '+norm(s.r)).join('<br>')
 if(!e.steps.length)h='β = 0, so the gcd is α itself up to a unit.'
 const g=e.g
 h+='<br><b>gcd = '+esc(fmt(g))+'</b>, norm '+norm(g)+(norm(g)===1?'. The numbers are coprime.':'. Its associates '+assocs(g).slice(1).map(fmt).join(', ')+' are equally valid answers.')
 h+='<br>Bézout · ('+esc(fmt(a))+')('+esc(fmt(e.s))+') + ('+esc(fmt(b))+')('+esc(fmt(e.t))+') = '+esc(fmt(add(mul(a,e.s),mul(b,e.t))))
 $('#gzGcdRead').innerHTML=h
}
$('#gzGcdGo').onclick=gcdRun;onEnter(['#gzGcdA','#gzGcdB'],gcdRun);gcdRun()

// ---- explanations shared by the factoring lab and the map ----
function explain(z){
 const k=kind(z),N=norm(z),[a,b]=z
 const sq=v=>v<0?'('+MINUS+(-v)+')²':v+'²'
 const head='<b>'+esc(fmt(z))+'</b> at ('+fmt([a,0])+', '+fmt([b,0])+') · N = '+sq(a)+' + '+sq(b)+' = '+N
 if(k===0)return {head:'<b>0</b> at the origin. Every Gaussian integer divides 0, so it is neither prime nor a unit.',body:''}
 if(k===-1)return {head,body:'A unit. It divides every Gaussian integer and is neither prime nor composite.'}
 const as=assocs(z).map(fmt).join(', ')
 if(k===1)return {head,body:'<b>Gaussian prime</b> ◆ above 2. Its norm is 2, and 2 = −i(1 + i)² ramifies. Associates · '+as+'. Its conjugate '+fmt(conj(z))+' is also an associate.'}
 if(k===2){
  const c=conj(z)
  return {head,body:'<b>Gaussian prime</b> ● of split type. The norm '+N+' is an ordinary prime with '+N+' ≡ 1 (mod 4), so '+N+' = ('+fmt(z)+')('+fmt(c)+') splits into two different primes. Associates · '+as+'. The conjugate '+fmt(c)+' is not an associate. There are 8 Gaussian primes of norm '+N+'.'}
 }
 if(k===3){const q=Math.abs(a+b);return {head,body:'<b>Gaussian prime</b> ■ of inert type. It is an associate of the ordinary prime '+q+', and '+q+' ≡ 3 (mod 4) cannot be a sum of two squares, so it stays prime. Its norm '+N+' = '+q+'² is not prime, which is why the norm test does not apply on the axes. Associates · '+as+'.'}}
 const f=gaussFactor(z),total=sum(f.factors.map(x=>x.e))
 const check=f.factors.map(({p,e})=>norm(p)+(e>1?sup(e):'')).join(' · ')
 let why=''
 if(a===0||b===0){const m=Math.abs(a+b);why=isPrime(m)?' On the axis, '+m+' ≡ '+(m%4)+' (mod 4) is an ordinary prime that '+(m===2?'ramifies':'splits')+'.':' On the axis, '+m+' is not an ordinary prime.'}
 else if((a-b)%2===0)why=' Both parts are '+(a%2===0?'even, so 2 divides it.':'odd, so 1 + i divides it.')
 else why=' Its norm '+N+' is not prime.'
 return {head,body:'Not prime, it has '+total+' prime factors counted with repetition.'+why+'<br>Factorization · <b>'+esc(factorText(f))+'</b><br>Norm check · '+check+' = '+N}
}

// ---- factoring lab ----
function factorRun(){
 const z=parse($('#gzFacIn').value)
 if(!z||!inRange(z)){$('#gzFacRead').textContent=badInput;return}
 const e=explain(z);$('#gzFacRead').innerHTML=e.head+'<br>'+e.body
}
const facExamples=['5','3','2','7 + i','65','12 + 5i','2 + 11i','1000 + 999i']
bank('#gzFacPick',facExamples,i=>{$('#gzFacIn').value=facExamples[i];factorRun()},-1)
$('#gzFacGo').onclick=factorRun;onEnter(['#gzFacIn'],factorRun);factorRun()

// ---- sums of two squares lab ----
function squaresRun(){
 const input=$('#gzSqIn').value.trim(),raw=/^\d{1,3}([,_ ])\d{3}(?:\1\d{3})*$/.test(input)?input.replace(/[ ,_]/g,''):input,n=Number(raw)
 if(!/^\d+$/.test(raw)||!Number.isSafeInteger(n)||n<1||n>1e12){$('#gzSqRead').textContent='Enter a whole number from 1 to 1,000,000,000,000.';return}
 const fs=factorInt(n)
 const ftxt=fs.map(([p,e])=>p+sup(e)).join(' · ')||'1'
 const bad=fs.filter(([p,e])=>p%4===3&&e%2)
 let h='n = '+n+' = '+ftxt
 if(bad.length){
  h+='<br><b>Not a sum of two squares.</b> '+bad.map(([p,e])=>p+' ≡ 3 (mod 4) appears to the odd power '+e).join(' and ')+'.'
  $('#gzSqRead').innerHTML=h;return
 }
 const ones=fs.filter(([p])=>p%4===1)
 const r2=4*ones.reduce((s,[,e])=>s*(e+1),1)
 const reps=[]
 for(let b=0;2*b*b<=n;b++){const a=Math.round(Math.sqrt(n-b*b));if(a*a+b*b===n)reps.push([a,b])}
 let count=0
 for(const [a,b] of reps)count+=(a===0||b===0)?4:a===b?4:8
 h+='<br><b>A sum of two squares.</b> Every prime ≡ 3 (mod 4) appears to an even power.'
 h+='<br>With a ≥ b ≥ 0 · '+reps.slice(0,24).map(([a,b])=>a+'² + '+b+'²').join(', ')+(reps.length>24?', and '+(reps.length-24)+' more':'')
 h+='<br>Formula r₂(n) = 4'+ones.map(([,e])=>' · '+(e+1)).join('')+' = '+r2+' · direct count with signs and order = '+count+(r2===count?' ✓':'')
 if(reps.length){const [a,b]=reps[0];h+='<br>As a norm · '+n+' = N('+fmt([a,b])+') = ('+fmt([a,b])+')('+fmt(conj([a,b]))+')'}
 $('#gzSqRead').innerHTML=h
}
$('#gzSqGo').onclick=squaresRun;onEnter(['#gzSqIn'],squaresRun);squaresRun()

// ---- practice ----
practice('#gzPractice',[
 ['Compute the norm of 5 − 12i.','norm',169,0,'Add the squares of the two parts. The minus sign disappears when you square.','25 + 144 = 169 = 13². So |5 − 12i| = 13.'],
 ['How many Gaussian integers have norm 65?','numbers',16,0,'65 = 5 · 13. Use r₂(n) = 4 · ∏(e + 1).','4 · 2 · 2 = 16. They are the sign and order variations of 1 + 8i and 4 + 7i.'],
 ['How many Gaussian primes have norm 29?','primes',8,0,'29 ≡ 1 (mod 4) splits into two non-associate primes.','5 + 2i and 5 − 2i, each with four associates, give 8 primes.'],
 ['How many Gaussian primes have norm 49?','primes',4,0,'7 ≡ 3 (mod 4) is inert. Which numbers have norm 49 and are prime?','Only the associates 7, 7i, −7 and −7i. No other Gaussian integer has norm 49, because 49 = a² + b² forces one part to be 0.'],
 ['What is the norm of gcd(13, 8 + i)?','norm',13,0,'N(8 + i) = 65 = 5 · 13. Which prime above 13 divides 8 + i?','(8 + i)(3 − 2i)/13 = 2 − i, so 3 + 2i divides 8 + i. The gcd is 3 + 2i up to a unit, a prime above 13 with norm 13.'],
 ['In how many ways is 325 a sum of two squares, counting signs and order?','pairs',24,0,'325 = 5² · 13.','4 · (2 + 1) · (1 + 1) = 24. With a ≥ b ≥ 0 the forms are 18² + 1², 17² + 6² and 15² + 10².']
])

// ---- the map ----
;(function(){
 const lab=$('#gzMapLab'),wrap=$('#gzWrap'),cv=$('#gzMap'),ctx=cv.getContext('2d')
 const START={cx:0,cy:0,s:24}
 let st={...START},W=0,H=0,dpr=1,sel=[3,2],hover=null,show=0,pending=false
 const cache=new Map()
 const shapes=[null,'diamond','circle','square']
 // 0 none, 1-3 prime kind, -2 unknown (not computed at this zoom)
 function quickKind(x,y,slowOK){
  if(x===0&&y===0)return 0
  if(x===0||y===0){const m=Math.abs(x+y);if(m%4!==3)return 0;if(m<sieveN)return sieve[m]?0:3;if(!slowOK)return -2;return isPrime(m)?3:0}
  const N=x*x+y*y
  if(N===2)return 1
  if(!(N&1))return 0
  if(N<sieveN)return sieve[N]?0:2
  if(!slowOK)return -2
  let v=cache.get(N);if(v===undefined){if(cache.size>300000)cache.clear();v=millerRabin(N);cache.set(N,v)}
  return v?2:0
 }
 function size(){
  const r=wrap.getBoundingClientRect();dpr=window.devicePixelRatio||1
  W=Math.max(200,r.width||wrap.clientWidth);H=Math.max(200,r.height||wrap.clientHeight)
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px'
  draw()
 }
 const toPx=(x,y)=>[W/2+(x-st.cx)*st.s,H/2-(y-st.cy)*st.s]
 const fromPx=(px,py)=>[st.cx+(px-W/2)/st.s,st.cy-(py-H/2)/st.s]
 function request(){if(!pending){pending=true;window.requestAnimationFrame?.(()=>{pending=false;if(cv.isConnected)paint()})}}
 const draw=request
 function mark(c,kindN,px,py,r){
  c.beginPath()
  if(kindN===2)c.arc(px,py,r,0,7)
  else if(kindN===3)c.rect(px-r*.9,py-r*.9,r*1.8,r*1.8)
  else{c.moveTo(px,py-r*1.25);c.lineTo(px+r*1.25,py);c.lineTo(px,py+r*1.25);c.lineTo(px-r*1.25,py);c.closePath()}
  c.fill()
 }
 function paint(){
  const s=st.s,col={paper:cssVar('paper'),line:cssVar('line'),grid:cssVar('grid'),muted:cssVar('muted'),ink:cssVar('ink'),red:cssVar('red'),neg:cssVar('neg')}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=col.paper;ctx.fillRect(0,0,W,H)
  const [xa,yb]=fromPx(0,H),[xb,ya]=fromPx(W,0)
  const x0=Math.floor(xa),x1=Math.ceil(xb),y0=Math.floor(yb),y1=Math.ceil(ya)
  const far=Math.max(x0*x0,x1*x1)+Math.max(y0*y0,y1*y1)
  ensureSieve(Math.min(far+1,SIEVE_MAX))
  // grid
  let step=1;while(step*s<14)step*=step%3===1?5:2
  const digits=String(Math.max(Math.abs(x0),Math.abs(x1))).length
  let lab=1;while(lab*s<Math.max(48,digits*8+18))lab*=String(lab)[0]==='2'?2.5:2
  if($('#gzGrid').checked){
   ctx.strokeStyle=col.grid;ctx.lineWidth=1;ctx.beginPath()
   for(let x=Math.ceil(x0/step)*step;x<=x1;x+=step){const [p]=toPx(x,0);ctx.moveTo(Math.round(p)+.5,0);ctx.lineTo(Math.round(p)+.5,H)}
   for(let y=Math.ceil(y0/step)*step;y<=y1;y+=step){const [,p]=toPx(0,y);ctx.moveTo(0,Math.round(p)+.5);ctx.lineTo(W,Math.round(p)+.5)}
   ctx.stroke()
  }
  const [ox,oy]=toPx(0,0)
  ctx.strokeStyle=col.muted;ctx.lineWidth=1;ctx.beginPath()
  if(oy>-2&&oy<H+2){ctx.moveTo(0,Math.round(oy)+.5);ctx.lineTo(W,Math.round(oy)+.5)}
  if(ox>-2&&ox<W+2){ctx.moveTo(Math.round(ox)+.5,0);ctx.lineTo(Math.round(ox)+.5,H)}
  ctx.stroke()
  // norm circle
  if(sel&&$('#gzCircle').checked&&norm(sel)){
   ctx.strokeStyle=col.muted;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(ox,oy,Math.sqrt(norm(sel))*s,0,7);ctx.stroke();ctx.setLineDash([])
  }
  // points
  const count=(x1-x0+1)*(y1-y0+1),slowOK=count<=40000
  let unknown=false
  const colors=[null,col.ink,col.red,col.neg]
  if(s>=9){
   ctx.fillStyle=col.line
   const d=Math.max(1.2,Math.min(2.5,s*.07))
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const [px,py]=toPx(x,y);ctx.fillRect(px-d/2,py-d/2,d,d)}
  }
  const r=Math.max(.7,Math.min(s*.34,13))
  for(let k=1;k<=3;k++){
   if(show&&show!==k)continue
   ctx.fillStyle=colors[k]
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
    const t=quickKind(x,y,slowOK)
    if(t===-2){unknown=true;continue}
    if(t!==k)continue
    const [px,py]=toPx(x,y)
    if(s<4)ctx.fillRect(px-s/2,py-s/2,Math.max(1,s*.9),Math.max(1,s*.9))
    else mark(ctx,k,px,py,r)
   }
  }
  // labels for primes when zoomed in
  if(s>=54){
   ctx.font='11px '+cssVar('sans');ctx.textAlign='center';ctx.fillStyle=col.muted
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const t=quickKind(x,y,true);if(t>0&&(!show||show===t)){const [px,py]=toPx(x,y);ctx.fillText(fmt([x,y]),px,py+r+13)}}
  }
  // axis labels with a halo so they stay readable over the marks
  ctx.font='12px '+cssVar('sans');ctx.lineWidth=3.5;ctx.strokeStyle=col.paper;ctx.fillStyle=col.muted;ctx.lineJoin='round'
  const ly=Math.min(H-6,Math.max(14,oy+15)),lx=Math.min(W-6,Math.max(4,ox+5))
  const txt=(t,x,y)=>{ctx.strokeText(t,x,y);ctx.fillText(t,x,y)}
  ctx.textAlign='center'
  for(let x=Math.ceil(x0/lab)*lab;x<=x1;x+=lab)if(x){const [p]=toPx(x,0);txt(fmt([x,0]),p,ly)}
  ctx.textAlign=ox>W-60?'right':'left'
  for(let y=Math.ceil(y0/lab)*lab;y<=y1;y+=lab)if(y){const [,p]=toPx(0,y);txt(fmt([0,y]),ox>W-60?W-6:lx,p+4)}
  // selection, associates, conjugate
  const ring=(z,color,w,rad,dash)=>{const [px,py]=toPx(z[0],z[1]);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.beginPath();ctx.arc(px,py,rad,0,7);ctx.stroke();ctx.setLineDash([])}
  const big=Math.max(7,r+5)
  if(sel){
   if($('#gzAssoc').checked&&norm(sel)){
    assocs(sel).slice(1).forEach(z=>ring(z,col.ink,1.4,big,[3,3]))
    const c=conj(sel);if(!assocs(sel).some(z=>same(z,c)))ring(c,col.neg,1.6,big,[7,3])
   }
   ring(sel,col.ink,2.5,big)
  }
  if(hover&&!(sel&&same(hover,sel)))ring(hover,col.muted,1.2,big)
  $('#gzNote').hidden=!unknown
  $('#gzNote').textContent='Primes this far from the origin are only drawn when you zoom in.'
 }
 function info(){
  if(!sel){$('#gzInfo').textContent='Select a point to inspect it.';return}
  const e=explain(sel)
  $('#gzInfo').innerHTML=e.head+'<br>'+e.body
 }
 function select(z,center){
  sel=[fix(Math.max(-LIMIT,Math.min(LIMIT,z[0]))),fix(Math.max(-LIMIT,Math.min(LIMIT,z[1])))]
  if(center){st.cx=sel[0];st.cy=sel[1];if(st.s<14)st.s=24}
  else{const [px,py]=toPx(sel[0],sel[1]);if(px<20||px>W-20||py<20||py>H-20){st.cx=sel[0];st.cy=sel[1]}}
  info();draw()
 }
 function zoom(f,px=W/2,py=H/2){
  const [x,y]=fromPx(px,py)
  st.s=Math.max(1,Math.min(140,st.s*f))
  st.cx=x-(px-W/2)/st.s;st.cy=y+(py-H/2)/st.s
  clamp();draw()
 }
 function clamp(){st.cx=Math.max(-LIMIT,Math.min(LIMIT,st.cx));st.cy=Math.max(-LIMIT,Math.min(LIMIT,st.cy))}
 const nearest=(px,py)=>{const [x,y]=fromPx(px,py);return [fix(Math.round(x)),fix(Math.round(y))]}
 // pointer handling: drag to pan, two fingers to pinch, tap to select
 const pts=new Map();let moved=0,pinch=null
 const local=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,local(e));moved=0;if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),s:st.s}}})
 cv.addEventListener('pointermove',e=>{
  const p=local(e)
  if(!pts.has(e.pointerId)){
   const z=nearest(...p);if(!hover||!same(hover,z)){hover=z;const t=kind(z);$('#gzHover').textContent='Pointer at '+fmt(z)+' · norm '+norm(z)+(t>=1&&t<=3?' · Gaussian prime':'');draw()}
   return
  }
  const old=pts.get(e.pointerId);pts.set(e.pointerId,p)
  if(pts.size===2&&pinch){
   const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])
   zoom(pinch.s*d/pinch.d/st.s,(a[0]+b[0])/2,(a[1]+b[1])/2);moved+=10;return
  }
  const dx=p[0]-old[0],dy=p[1]-old[1];moved+=Math.abs(dx)+Math.abs(dy)
  st.cx-=dx/st.s;st.cy+=dy/st.s;clamp();draw()
 })
 const up=e=>{
  if(!pts.has(e.pointerId))return
  const p=pts.get(e.pointerId);pts.delete(e.pointerId)
  if(pts.size<2)pinch=null
  if(moved<6&&pts.size===0)select(nearest(...p),false)
 }
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);pinch=null})
 cv.addEventListener('pointerleave',()=>{if(hover){hover=null;$('#gzHover').textContent='';draw()}})
 cv.addEventListener('wheel',e=>{e.preventDefault();const [px,py]=local(e);zoom(Math.exp(-e.deltaY*(e.deltaMode===1?.05:.0016)),px,py)},{passive:false})
 cv.addEventListener('keydown',e=>{
  const mv={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(mv){e.preventDefault();const z=sel||[Math.round(st.cx),Math.round(st.cy)];select([z[0]+mv[0],z[1]+mv[1]],false);return}
  if(e.key==='+'||e.key==='='){e.preventDefault();zoom(1.4)}
  else if(e.key==='-'||e.key==='_'){e.preventDefault();zoom(1/1.4)}
  else if(e.key==='Escape'&&lab.classList.contains('big')){e.stopPropagation();toggleBig()}
 })
 $('#gzZoomIn').onclick=()=>zoom(1.5);$('#gzZoomOut').onclick=()=>zoom(1/1.5)
 $('#gzReset').onclick=()=>{st={...START};select([3,2],false)}
 function toggleBig(){
  const b=lab.classList.toggle('big'),btn=$('#gzBig')
  btn.innerHTML=icon(b?'close':'expand');btn.title=b?'Close expanded map':'Expand map';btn.setAttribute('aria-label',btn.title)
  requestAnimationFrame(size);if(b)cv.focus()
 }
 $('#gzBig').onclick=toggleBig
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lab.classList.contains('big'))toggleBig()})
 const go=()=>{const z=parse($('#gzGoIn').value);if(!z||!inRange(z)){$('#gzInfo').textContent=badInput;return}select(z,true)}
 $('#gzGo').onclick=go;onEnter(['#gzGoIn'],go)
 ;['#gzGrid','#gzCircle','#gzAssoc'].forEach(id=>$(id).onchange=draw)
 bank('#gzShow',['All primes','● Split, norm p ≡ 1 mod 4','■ Inert, p ≡ 3 mod 4','◆ 1 + i and associates'],i=>{show=i;draw()})
 $('#gzLegend').innerHTML='<span><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="var(--red)"/></svg>Split · a + bi with a² + b² = p ≡ 1 (mod 4)</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="2" width="10" height="10" fill="var(--neg)"/></svg>Inert · q ≡ 3 (mod 4) on the axes</span><span><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 0.5 13.5 7 7 13.5 0.5 7Z" fill="var(--ink)"/></svg>Ramified · 1 + i</span>'
 const ro=window.ResizeObserver && new ResizeObserver(size), mo=window.MutationObserver && new MutationObserver(draw);ro?.observe(wrap)
 mo?.observe(document.body,{attributes:true,attributeFilter:['class','style']});if(typeof signal!=='undefined')signal.addEventListener('abort',()=>{ro?.disconnect();mo?.disconnect()})
 info();size()
})()

})();

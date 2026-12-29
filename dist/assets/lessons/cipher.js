'use strict';
;(function(){
 const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',mod=(n,m)=>((n%m)+m)%m
 // Approximate percentages of letters in ordinary English text.
 const english=[8.2,1.5,2.8,4.3,12.7,2.2,2,6.1,7,.15,.8,4,2.4,6.7,7.5,1.9,.1,6,6.3,9.1,2.8,1,2.4,.15,2,.07]
 const letters=s=>s.toUpperCase().replace(/[^A-Z]/g,'')
 const move=(s,k)=>s.replace(/[A-Za-z]/g,c=>{const low=c>='a',n=A.indexOf(c.toUpperCase()),v=A[mod(n+k,26)];return low?v.toLowerCase():v})

 let shift=7,guess=null
 function score(text,k){
  // Compare observed and expected counts if the key were k.
  const n=text.length,seen=Array(26).fill(0)
  for(const c of text)seen[mod(A.indexOf(c)-k,26)]++
  return seen.reduce((s,o,i)=>{const e=n*english[i]/100;return s+(o-e)**2/e},0)
 }
 const best=text=>Array.from({length:26},(_,k)=>k).sort((a,b)=>score(text,a)-score(text,b))[0]
 function shiftDraw(){
  const plain=$('#crShiftText').value,out=move(plain,shift),t=letters(out),n=t.length
  $('#crShiftOut').textContent=out||' '
  const top=guess??0,H=v=>v*8.5
  let g='<path d="M20 180H606" stroke="var(--ink)" stroke-width="2"/>'
  for(let i=0;i<26;i++){
   const x=24+i*22.4,share=n?100*[...t].filter(c=>c===A[i]).length/n:0,h=Math.min(170,H(share)),e=H(english[mod(i-top,26)])
   g+='<rect x="'+x+'" y="'+(180-h)+'" width="9" height="'+h+'" fill="var(--red)"/><rect x="'+(x+10)+'" y="'+(180-e)+'" width="8" height="'+e+'" fill="none" stroke="var(--neg)" stroke-width="1.5"/><text x="'+(x+9)+'" y="200" font-size="14" text-anchor="middle" fill="var(--ink)">'+A[i]+'</text>'
  }
  $('#crShiftPlot').innerHTML=g
  $('#crShiftRead').textContent=guess===null?'Solid bars are letters in the ciphertext. Outlined bars are typical English, not yet shifted.':!n?'There are no letters to count.':'Eve guesses key '+guess+' from '+n+' letters and reads “'+move(out,-guess).slice(0,80)+'”. '+(guess===shift?'She is right.':'She is wrong. The real key is '+shift+'. Short or unusual texts have unusual counts.')
 }
 $('#crShiftText').oninput=()=>{guess=null;shiftDraw()}
 sliders('#crShiftVars',[['Key',0,25,1,7]],k=>{shift=k;guess=null;shiftDraw()})
 $('#crShiftBreak').onclick=()=>{guess=best(letters(move($('#crShiftText').value,shift)));shiftDraw()}

 // Rejection sampling keeps all 26 letters equally likely.
 function randomKey(n){
  const out=[],box=new Uint8Array(1)
  while(out.length<n){crypto.getRandomValues(box);if(box[0]<234)out.push(box[0]%26)}
  return out
 }
 let pad=randomKey(24)
 const join=(s,k,sign)=>[...s].map((c,i)=>A[mod(A.indexOf(c)+sign*k[i],26)]).join('')
 const spaced=s=>s.match(/.{1,4}/g)?.join(' ')||''
 function padDraw(){
  const real=letters($('#crPadText').value),fake=letters($('#crPadFake').value),key=pad.slice(0,real.length),c=join(real,key,1)
  const rows=[['Real message',real],['Random key',key.map(k=>A[k]).join('')],['Ciphertext',c]]
  if(fake.length===real.length&&real)rows.push(['Other message',fake],['Its key',join(c,[...fake].map(x=>A.indexOf(x)),-1)])
  $('#crPadOut').textContent=rows.map(([n,s])=>n.padEnd(15)+spaced(s)).join('\n')
  $('#crPadRead').textContent=!real?'Type at least one letter.':fake.length!==real.length?'The other message has '+fake.length+' letters and the real one has '+real.length+'. Make them equal. Length is the one thing the pad reveals.':'Both keys produce the same ciphertext. Both were equally likely, so Eve cannot tell the messages apart. Spaces and punctuation are dropped.'
 }
 $('#crPadText').oninput=$('#crPadFake').oninput=padDraw
 $('#crPadNew').onclick=()=>{pad=randomKey(24);padDraw()}
 padDraw()

 let symbols=26
 const power=n=>{const e=Math.floor(n+1e-9),m=10**(n-e);return e<6?Math.round(10**n).toLocaleString('en-US'):round(m,1)+' × 10^'+e}
 function price(len,rate){
  const digits=len*Math.log10(symbols),sec=digits-Math.log10(2)-rate,units=[['years',Math.log10(31557600)],['days',Math.log10(86400)],['hours',Math.log10(3600)],['minutes',Math.log10(60)]]
  const u=units.find(u=>sec>=u[1]),time=sec<0?'less than a second':u?power(sec-u[1])+' '+u[0]:round(10**sec,0)+' seconds'
  $('#crKeyRead').textContent=power(digits)+' possibilities, equal to '+round(digits/Math.log10(2),1)+' bits. At '+power(rate)+' guesses per second the average search takes '+time+'. '+(digits/Math.log10(2)<50?'Within reach of a determined attacker.':digits/Math.log10(2)<80?'Costly but not out of the question.':'Out of reach for searching alone.')
 }
 let priceVals=[8,10]
 bank('#crKeySet',['Digits (10)','Lowercase (26)','Letters and digits (62)','All keyboard symbols (95)','Bits (2)'],i=>{
  symbols=[10,26,62,95,2][i];priceVals[0]=i===4?128:Math.min(priceVals[0],24)
  sliders('#crKeyVars',[[i===4?'Number of bits':'Number of random symbols',1,i===4?256:24,1,priceVals[0]],['Guesses per second (power of ten)',0,15,1,priceVals[1]]],(...v)=>{priceVals=v;price(...v)})
 },1)

 function stream(seed){let s=seed*2654435761>>>0;return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
 // A 64 by 40 picture. A block is four neighboring cells in one row.
 function house(x,y){
  if(y>=36)return 1
  if(Math.hypot(x-54,y-7)<4.6)return 1
  if(y>=8&&y<20&&Math.abs(x-27.5)<=(y-7)*1.6)return 1
  if(y>=20&&x>=12&&x<44){
   if(x>=24&&x<32&&y>=26)return 1
   return x<14||x>=42||(y>=24&&y<29&&((x>=16&&x<21)||(x>=35&&x<40)))?1:0
  }
  return 0
 }
 const boat=(x,y)=>y>=33?(x+y)%2:y>=27&&x>=14+(y-27)&&x<50-(y-27)?1:x>=31&&x<33&&y>=5&&y<27?1:x>=34&&y>=8&&y<24&&x-34<(y-7)?1:0
 const cells=f=>Array.from({length:640},(_,b)=>[0,1,2,3].reduce((n,i)=>n*2+f(b%16*4+i,Math.floor(b/16)),0))
 function table(key){
  const draw=stream(key)
  for(;;){
   const t=Array.from({length:16},(_,i)=>i)
   for(let i=15;i>0;i--){const j=Math.floor(draw()*(i+1));[t[i],t[j]]=[t[j],t[i]]}
   // Keep the example clear by moving blank and full blocks to mixed patterns.
   if(![0,15].includes(t[0])&&![0,15].includes(t[15]))return t
  }
 }
 let view=0,blockKey=5
 function blockDraw(){
  const a=cells(house),b=cells(boat),t=table(blockKey),draw=stream(blockKey+99),flow=a.map(()=>Math.floor(draw()*16))
  const out=a.map((v,i)=>view===0?v:view===1?t[v]:view===2?v^flow[i]:(v^flow[i])^(b[i]^flow[i]))
  let d=''
  out.forEach((v,i)=>{for(let k=0;k<4;k++)if(v>>(3-k)&1)d+='M'+(i%16*4+k)*10+' '+Math.floor(i/16)*10+'h10v10h-10Z'})
  $('#crBlock').innerHTML='<rect width="640" height="400" fill="var(--paper)" stroke="var(--line)"/><path d="'+d+'" fill="var(--ink)"/>'
  $('#crBlockRead').textContent=new Set(out).size+' different blocks appear among 640. '+['This is the picture before encryption.','Equal blocks stay equal, so the outline survives. A new key changes the texture and not the shapes.','Each block meets a different part of the stream. No outline is left.','A boat was encrypted with the same stream. Subtracting the two ciphertexts removes the stream and leaves both pictures overlaid.'][view]
 }
 bank('#crBlockMode',['Plain picture','Each block alone','With a counter','Same nonce twice, subtracted'],i=>{view=i;blockDraw()},1)
 sliders('#crBlockVars',[['Key',1,50,1,5]],k=>{blockKey=k;blockDraw()})

 // SHA-256 following FIPS 180-4. Constants come from cube and square roots of primes.
 const primes=[];for(let n=2;primes.length<64;n++)if(primes.every(p=>n%p))primes.push(n)
 function root(p,k){
  // First 32 fractional bits of the kth root, found exactly with integers.
  const N=BigInt(p)<<BigInt(32*k);let lo=0n,hi=1n<<40n
  while(hi-lo>1n){const m=(lo+hi)/2n;if(m**BigInt(k)<=N)lo=m;else hi=m}
  return Number(lo&0xffffffffn)
 }
 const K=primes.map(p=>root(p,3)),H0=primes.slice(0,8).map(p=>root(p,2)),rot=(x,n)=>x>>>n|x<<32-n
 function sha256(text){
  const bytes=[...new TextEncoder().encode(text)],bits=bytes.length*8
  bytes.push(128);while(bytes.length%64!==56)bytes.push(0)
  for(let i=7;i>=0;i--)bytes.push(Math.floor(bits/2**(8*i))%256)
  const h=H0.slice()
  for(let o=0;o<bytes.length;o+=64){
   const w=Array.from({length:16},(_,i)=>(bytes[o+4*i]<<24|bytes[o+4*i+1]<<16|bytes[o+4*i+2]<<8|bytes[o+4*i+3])>>>0)
   for(let i=16;i<64;i++){
    const x=w[i-15],y=w[i-2]
    w[i]=(w[i-16]+(rot(x,7)^rot(x,18)^x>>>3)+w[i-7]+(rot(y,17)^rot(y,19)^y>>>10))>>>0
   }
   let [a,b,c,d,e,f,g,q]=h
   for(let i=0;i<64;i++){
    const t1=(q+(rot(e,6)^rot(e,11)^rot(e,25))+(e&f^~e&g)+K[i]+w[i])>>>0,t2=((rot(a,2)^rot(a,13)^rot(a,22))+(a&b^a&c^b&c))>>>0
    q=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0
   }
   ;[a,b,c,d,e,f,g,q].forEach((v,i)=>h[i]=(h[i]+v)>>>0)
  }
  return h
 }
 const hex=h=>h.map(v=>v.toString(16).padStart(8,'0'))
 function hashDraw(){
  const a=sha256($('#crHashA').value),b=sha256($('#crHashB').value),n=a.reduce((s,v,i)=>{let x=(v^b[i])>>>0;while(x){s+=x&1;x>>>=1}return s},0)
  $('#crHashOut').textContent='First\n'+hex(a).join(' ')+'\nSecond\n'+hex(b).join(' ')
  $('#crHashRead').textContent=n?n+' of 256 bits differ, '+round(100*n/256,0)+'%. Two unrelated fingerprints would differ in about half.':'The fingerprints match because the texts are identical, letter for letter.'
 }
 $('#crHashA').oninput=$('#crHashB').oninput=hashDraw;hashDraw()

 function powmod(b,e,m){let r=1;b%=m;while(e){if(e&1)r=r*b%m;b=b*b%m;e=Math.floor(e/2)}return r%m}
 const groups=[[23,5],[467,2],[7919,7]]
 bank('#crDhPrime',groups.map(g=>'Prime '+g[0].toLocaleString('en-US')),i=>{
  const [p,g]=groups[i]
  sliders('#crDhVars',[['Alice’s secret',1,p-2,1,[6,153,4021][i]],['Bob’s secret',1,p-2,1,[15,197,6733][i]]],(a,b)=>{
   const X=powmod(g,a,p),Y=powmod(g,b,p),s=powmod(Y,a,p),t=powmod(X,b,p)
   let tries=1,v=g%p;while(v!==X){v=v*g%p;tries++}
   $('#crDhTable').innerHTML='<table><thead><tr><th></th><th>Alice</th><th>Eve sees</th><th>Bob</th></tr></thead><tbody><tr><td>Agreed</td><td>'+p+', '+g+'</td><td>'+p+', '+g+'</td><td>'+p+', '+g+'</td></tr><tr><td>Secret</td><td>'+a+'</td><td>?</td><td>'+b+'</td></tr><tr><td>Sent</td><td>'+g+'^'+a+' leaves '+X+'</td><td>'+X+' and '+Y+'</td><td>'+g+'^'+b+' leaves '+Y+'</td></tr><tr><td>Shared</td><td>'+Y+'^'+a+' leaves <strong>'+s+'</strong></td><td>?</td><td>'+X+'^'+b+' leaves <strong>'+t+'</strong></td></tr></tbody></table>'
   const work=Math.floor(Math.log2(a))+[...a.toString(2)].filter(c=>c==='1').length-1
   $('#crDhRead').textContent='Both hold '+s+'. Alice needed '+work+(work===1?' multiplication':' multiplications')+' to make her public number. Eve finds the secret '+tries+' after '+tries+(tries===1?' try':' tries')+', stepping through the powers one at a time.'
  })
 })

 const small=[3,5,7,11,13,17,19,23,29,31,37,41,43,47],gcd=(a,b)=>b?gcd(b,a%b):a
 sliders('#crRsaVars',[['First prime, position in the list',1,14,1,1],['Second prime, position in the list',1,14,1,4],['Message number',0,200,1,4]],(i,j,m)=>{
  const p=small[i-1],q=small[j-1],n=p*q
  if(p===q){$('#crRsaTable').innerHTML='';$('#crRsaRead').textContent='Both primes are '+p+'. Choose two different ones. Eve could undo this product with a square root.';return}
  const f=(p-1)*(q-1);let e=3;while(gcd(e,f)>1)e+=2
  let d=1;while(d*e%f!==1)d++
  const c=powmod(m,e,n),back=powmod(c,d,n)
  $('#crRsaTable').innerHTML='<table><tbody>'+[['Primes, secret',p+' and '+q],['Public key',n+' with exponent '+e],['Secret product',(p-1)+' × '+(q-1)+' = '+f],['Private exponent',d+', since '+e+' × '+d+' = '+e*d+' leaves 1'],['Ciphertext',m+'^'+e+' leaves '+c],['Decrypted',c+'^'+d+' leaves '+back]].map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</tbody></table>'
  let divisions=1,t=2;while(n%t){t++;divisions++}
  $('#crRsaRead').textContent=(m<n?'The message came back as '+back+'.':'The message is not below '+n+', so only its remainder '+back+' came back. Long messages must be handled another way.')+' Eve can split '+n+' with '+divisions+(divisions===1?' trial division':' trial divisions')+'.'+(c===m%n?' For this message the ciphertext equals the message, one more reason real systems add randomness.':'')
 })

 practice('#crPractice',[
  ['Number the letters from A = 0. Encrypt W with a shift of 9. What number results?','whole numbers',5,.01,'W is 22. Add 9 and take the remainder after 26.','22 + 9 = 31, which leaves 5, the letter F.'],
  ['A lock has a random code of 6 decimal digits. How many codes are possible?','codes',1000000,.5,'Ten choices for each digit.','10⁶ = 1,000,000.'],
  ['One key has 56 bits and another has 66. How many times more work is the longer to search?','whole numbers',1024,.5,'Each bit doubles the work.','2¹⁰ = 1,024.'],
  ['With prime 23 and base 5, Alice’s secret is 3. What does she send?','whole numbers',10,.01,'5³ = 125.','125 = 5 × 23 + 10.'],
  ['Bob then sends 4. What shared secret does Alice compute?','whole numbers',18,.01,'Raise 4 to her secret, 3.','4³ = 64 = 2 × 23 + 18.'],
  ['For RSA primes 5 and 11 with e = 3, find the private exponent d below 40.','whole numbers',27,.01,'(5 − 1)(11 − 1) = 40. Find a multiple of 3 that leaves 1.','3 × 27 = 81 = 2 × 40 + 1.']
 ])
})();

'use strict';
;(function(){
 const lg=Math.log2,cent=r=>1200*lg(r),wholeGcd=(a,b)=>b?wholeGcd(b,a%b):Math.abs(a)
 const TAU=2*Math.PI,num=(v,d=2)=>round(v,d),sign=(v,d=1)=>(v>0?'+':'')+round(v,d)
 // Sound. Nothing plays until the reader presses a button.
 let audio,out
 function hush(){if(out){const old=out;out=null;old.gain.setTargetAtTime(0,audio.currentTime,.01);setTimeout(()=>old.disconnect(),90)}}
 async function melody(tones){
  hush()
  try{
   if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
   if(audio.state!=='running')await audio.resume()
   hush();out=audio.createGain();out.gain.value=.16;out.connect(audio.destination)
   const start=audio.currentTime+.04
   tones.forEach((f,i)=>{for(let j=1;j<6;j++){
    const o=audio.createOscillator(),v=audio.createGain(),t=start+.3*i
    o.frequency.value=f*j;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.6/j**1.2,t+.015);v.gain.exponentialRampToValueAtTime(.0001,t+.34)
    o.connect(v);v.connect(out);o.start(t);o.stop(t+.36)
   }})
  }catch{hush();toast('For playback, open this lesson in a browser with Web Audio support.')}
 }
 addEventListener('pagehide',hush);document.addEventListener('keydown',e=>{if(e.key==='Escape')hush()})
 const table=(head,rows)=>'<table><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(d=>'<td>'+d+'</td>').join('')+'</tr>').join('')+'</table>'

 // Overtone and undertone scales
 let segKind=0,segN=8
 const segNotes=()=>Array.from({length:segN+1},(_,i)=>segKind?[2*segN,2*segN-i]:[segN+i,segN])
 function drawSeg(){
  const notes=segNotes(),X=r=>40+540*lg(r)
  let g=svgSeg(40,80,580,80,'line',3)+svgTag(40,138,'0 cents','muted')+svgTag(580,138,'1,200','muted','end')
  for(let k=0;k<=12;k++)g+=svgSeg(40+45*k,98,40+45*k,108,'muted',1)
  notes.forEach(([a,b])=>{g+=svgSeg(X(a/b),50,X(a/b),92,segKind?'neg':'red',4)})
  g+=svgTag(40,30,segKind?'Equal steps in string length':'Equal steps in hertz',segKind?'neg':'red')
  $('#tmSegView').innerHTML=g
  const first=cent(notes[1][0]/notes[1][1]),last=1200-cent(notes[segN-1][0]/notes[segN-1][1])
  $('#tmSegRead').textContent=notes.map(([a,b])=>a+'/'+b).join(' · ')+'. The lowest step has '+num(first,1)+' cents and the highest '+num(last,1)+' cents.'
 }
 range($('#tmSegVars'),'tmSegN','Steps in the octave',4,16,1,segN,v=>{segN=v;drawSeg()})
 bank('#tmSegKind',['Overtone scale','Undertone scale'],i=>{segKind=i;drawSeg()})
 $('#tmSegPlay').onclick=()=>melody(segNotes().map(([a,b])=>200*a/b));$('#tmSegStop').onclick=hush

 // Tonality diamond
 bank('#tmDiaPick',['1 3 5','1 3 5 7','1 3 5 7 9','1 3 5 7 9 11'],i=>{
  const odd=Array.from({length:i+3},(_,k)=>2*k+1),seen=new Set()
  const cell=(a,b)=>{const g=wholeGcd(a,b);a/=g;b/=g;while(a<b)a*=2;while(a>=2*b)b*=2;const h=wholeGcd(a,b);return a/h+'/'+b/h}
  const rows=odd.map(b=>['<strong>'+b+'</strong>',...odd.map(a=>{const q=cell(a,b);seen.add(q);return q})])
  $('#tmDiaView').innerHTML=table(['',...odd],rows)
  $('#tmDiaRead').textContent=odd.length**2+' cells hold '+seen.size+' different notes. A row shares its denominator and is an otonality. A column shares its numerator and is a utonality.'
 })

 // Comma pump
 let pumpHow=0,pumpN=5
 const comma=cent(81/80)
 function drawPump(){
  const drift=[-comma,0,0][pumpHow],pts=Array.from({length:pumpN+1},(_,i)=>[i,i*drift])
  plotChart('#tmPumpView',[['Home note C',pts,'red']],[0,10,-240,40],'Repetitions','Cents from the start',pts.map(([x,y])=>[x,y,'','red']))
  $('#tmPumpRead').textContent=[
   'After '+pumpN+(pumpN===1?' repetition':' repetitions')+' C lies '+num(pumpN*comma,1)+' cents below its start. Every chord was pure.',
   'C stays in place. The fifth from D to A has 680.4 cents in every repetition, 21.5 cents less than a pure fifth. That is the wolf.',
   'C stays in place. Every fifth has 696.6 cents, 5.4 cents less than pure, so four fifths reach a pure major third and the comma is gone.'][pumpHow]
 }
 range($('#tmPumpVars'),'tmPumpN','Repetitions',1,10,1,pumpN,v=>{pumpN=v;drawPump()})
 bank('#tmPumpHow',['Pure chords, held notes','Fixed D at 9/8','Narrow all fifths'],i=>{pumpHow=i;drawPump()})

 // Twelve notes with one denominator
 let nejiD=32
 const nejiNotes=()=>Array.from({length:13},(_,k)=>Math.round(nejiD*2**(k/12)))
 function drawNeji(){
  const notes=nejiNotes(),miss=notes.map((n,k)=>cent(n/nejiD)-100*k),big=Math.max(...miss.map(Math.abs))
  let g=svgSeg(40,85,590,85,'ink',2)+svgTag(40,20,'Cents above (+) or below (−) equal steps','muted')
  miss.forEach((m,k)=>{const x=50+44*k,y=85-m*.85;g+=svgSeg(x,85,x,y,m<0?'neg':'red',14)+svgTag(x,162,k,'muted','middle')})
  $('#tmNejiView').innerHTML=g
  $('#tmNejiRead').textContent='Numerators '+notes.join(' : ')+' over '+nejiD+'. The largest difference from equal steps is '+num(big,1)+' cents.'
 }
 range($('#tmNejiVars'),'tmNejiD','Shared denominator',12,100,1,nejiD,v=>{nejiD=v;drawNeji()});drawNeji()
 $('#tmNejiPlay').onclick=()=>melody(nejiNotes().map(n=>200*n/nejiD));$('#tmNejiStop').onclick=hush

 // Temperament measures
 const PR=[2,3,5,7],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
 const patent=(n,size)=>PR.slice(0,size).map(p=>Math.round(n*lg(p)))
 function measure(rows){ // one or two vals, unweighted
  const n=rows[0].length,W=PR.slice(0,n).map(p=>1/lg(p)),V=rows.map(v=>v.map((x,i)=>x*W[i])),J=W.map(()=>1)
  let G,C
  if(V.length===1){C=Math.sqrt(dot(V[0],V[0]));G=[dot(V[0],J)/dot(V[0],V[0])]}
  else{
   const [a,b]=V,aa=dot(a,a),bb=dot(b,b),ab=dot(a,b),det=aa*bb-ab*ab,x=dot(a,J),y=dot(b,J)
   if(det<1e-9)return null
   C=Math.sqrt(det);G=[(x*bb-y*ab)/det,(y*aa-x*ab)/det]
  }
  const T=J.map((_,i)=>V.reduce((s,v,k)=>s+G[k]*v[i],0)),E=1200*Math.sqrt(T.reduce((s,t)=>s+(t-1)**2,0))
  return {C,E,n,r:V.length,w:W.reduce((s,x)=>s*x,1),primes:T.map((t,i)=>1200*t/W[i])}
 }
 const choose=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-k+i)/i;return v}
 const norms=['L2','Breed','Smith','Sintel']
 function scaled({C,E,n,r,w},how){
  const c=[C,C/n**(r/2),C/Math.sqrt(choose(n,r)),C/w**(r/n)][how]
  const e=[E,E/Math.sqrt(n),E*Math.sqrt((r+1)/(n-r)),E/w**(1/n)/Math.sqrt(n)][how]
  return [c,e,c*e/1200]
 }

 // Length, height and area for the primes 2 and 3
 sliders('#tmAreaVars',[['Steps to the octave (prime 2)',1,14,1,5],['Steps to 3/1 (prime 3)',1,22,1,7]],(a,b)=>{
  const u=b/lg(3),k=(a+u)/2,S=25,X=x=>70+S*x,Y=y=>375-S*y
  const C=Math.hypot(a,u),area=Math.abs(a-u),err=1200*area/C
  // foot of the perpendicular from the enlarged just map
  const q=5*(a+u)/(C*C),tip=[X(5),Y(5)]
  $('#tmAreaView').innerHTML='<polygon points="'+[[0,0],[a,u],[a+5,u+5],[5,5]].map(([x,y])=>X(x)+','+Y(y)).join(' ')+'" fill="var(--tint)" stroke="var(--line)"/>'+
   svgSeg(X(0),Y(0),X(15),Y(0),'muted',1)+svgSeg(X(0),Y(0),X(0),Y(14),'muted',1)+svgSeg(X(0),Y(0),X(14.5),Y(14.5),'line',2,'5 5')+
   svgArrow(X(0),Y(0),X(a),Y(u),'red')+svgArrow(X(0),Y(0),...tip,'neg')+svgSeg(...tip,X(q*a),Y(q*u),'ink',3,'3 3')+
   svgTag(X(a)+10,Y(u)+(u<a?20:-8),'val','red')+svgTag(440,392,'prime 2, weighted','muted')+svgTag(8,16,'prime 3, weighted','muted')+svgTag(tip[0]+(u<a?-12:14),tip[1]+(u<a?-10:22),'just','neg',u<a?'end':'start')
  $('#tmAreaRead').textContent='Weighted val ⟨'+a+' '+num(u,3)+']. Complexity '+num(C,3)+', error '+num(err,2)+' cents, simple badness '+num(area,4)+'. '+(wholeGcd(a,b)>1?'Both numbers share the factor '+wholeGcd(a,b)+', so some steps are never used.':err<12?'The val points almost exactly along the just map.':'The val points away from the just map, so the fifth or the octave is far off.')
 })

 // Two equal divisions, one 5-limit temperament
 let pairA=12,pairB=19,pairHow=0
 const named={'81/80':'meantone','32805/32768':'schismic','3125/3072':'magic','250/243':'porcupine','15625/15552':'hanson (kleismic)','128/125':'augmented','2048/2025':'srutal (diaschismic)','648/625':'dimipent (diminished)','25/24':'dicot','256/243':'blackwood','135/128':'mavila'}
 function drawPair(){
  const a=patent(pairA,3),b=patent(pairB,3),m=measure([a,b])
  $('#tmPairTable').innerHTML=table(['Division','Prime 2','Prime 3','Prime 5'],[[pairA,...a],[pairB,...b]])
  if(!m){$('#tmPairRead').textContent='These two vals point the same way. They span no area, so they do not define a temperament of rank 2. Change one of them.';return}
  let c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const g=c.reduce((s,x)=>wholeGcd(s,x),0);c=c.map(x=>x/g)
  let size=c.reduce((s,x,i)=>s+x*cent(PR[i]),0);if(size<0){c=c.map(x=>-x);size=-size}
  let top=1n,low=1n;c.forEach((x,i)=>{const v=BigInt(PR[i])**BigInt(Math.abs(x));if(x>0)top*=v;else low*=v})
  const ratio=top+'/'+low,shown=ratio.length>28?'a ratio with '+String(top).length+' digits on each side':ratio
  m.C/=g
  const [C,E,B]=scaled(m,pairHow)
  $('#tmPairRead').innerHTML='Shared comma <b>['+c.map(x=>String(x).replace('-','−')).join(' ')+'⟩</b>, '+shown+', '+num(size,2)+' cents'+(named[ratio]?'. This is '+named[ratio]+' temperament':'')+'.<br>'+norms[pairHow]+' convention: complexity '+num(C,3)+', error '+num(E,3)+' cents, simple badness '+num(B,5)+'.<br>Best tuning: octave '+num(m.primes[0],2)+', 3/1 '+num(m.primes[1],2)+', 5/1 '+num(m.primes[2],2)+' cents.'+(g>1?' The determinants shared the factor '+g+', which was divided out.':'')
 }
 range($('#tmPairVars'),'tmPairA','First division',5,72,1,pairA,v=>{pairA=v;drawPair()})
 range($('#tmPairVars'),'tmPairB','Second division',5,72,1,pairB,v=>{pairB=v;drawPair()})
 bank('#tmPairNorm',norms,i=>{pairHow=i;drawPair()})

 // Septimal temperaments
 const sept=[['Meantone',12,19],['Magic',19,22],['Pajara',12,22],['Orwell',22,31],['Miracle',10,31],['Garibaldi',41,53]].map(([name,a,b])=>({name,a,b,m:measure([patent(a,4),patent(b,4)])}))
 bank('#tmSeptNorm',norms,how=>{
  const rows=sept.map(t=>[t,...scaled(t.m,how)]),cx=Math.max(...rows.map(r=>r[1]))*1.15,ex=Math.max(...rows.map(r=>r[2]))*1.15
  plotChart('#tmSeptView',[],[0,cx,0,ex],'Complexity','Error (cents)',rows.map(([t,c,e])=>[c,e,'',t.name==='Meantone'?'red':t.name==='Magic'?'neg':'ink']))
  const place={Orwell:[-12,6,'end'],Garibaldi:[0,-13,'middle'],Miracle:[-12,8,'end']}
  $('#tmSeptView').innerHTML+=rows.map(([t,c,e])=>{const [dx,dy,side]=place[t.name]||[12,-9,'start'];return svgTag(70+530*c/cx+dx,282-222*e/ex+dy,t.name,t.name==='Meantone'?'red':t.name==='Magic'?'neg':'ink',side)}).join('')
  $('#tmSeptTable').innerHTML=table(['Temperament','From','Complexity','Error (cents)','Simple badness'],rows.map(([t,c,e,b])=>[t.name,t.a+' and '+t.b,num(c,3),num(e,3),num(b,5)]))
  const order=rows.slice().sort((p,q)=>p[3]-q[3]).map(r=>r[0].name)
  $('#tmSeptRead').textContent=norms[how]+' convention. From least to most badness: '+order.join(', ')+'. The axes change their numbers. The arrangement of the points and the order stay the same.'
 })

 // Euler product with the first few primes, s = 1
 const euler=[2,3,5,7,11,13,17,19]
 const factor=(p,x)=>1/Math.sqrt(1+1/(p*p)-2*Math.cos(TAU*x*lg(p))/p)
 sliders('#tmProdVars',[['Number of primes',1,8,1,1],['Steps to inspect',5,32,1,12]],(k,N)=>{
  const use=euler.slice(0,k),f=x=>use.reduce((s,p)=>s*factor(p,x),1),pts=[]
  for(let x=5;x<=32.001;x+=.05)pts.push([x,f(x)])
  plotChart('#tmProdView',[['Product',pts,'red']],[5,32,0,Math.ceil(Math.max(...pts.map(p=>p[1])))],'Equal steps per octave','Score',[[N,f(N),String(N),'ink']])
  const best=[];for(let n=5;n<=32;n++)best.push([f(n),n]);best.sort((a,b)=>b[0]-a[0])
  $('#tmProdRead').textContent='Primes used: '+use.join(', ')+'. '+N+' steps score '+num(f(N),3)+'. '+(k===1?'Every whole number scores the same, because prime 2 always lands on a step.':'The best three whole numbers from 5 to 32 are '+best.slice(0,3).map(b=>b[1]).join(', ')+'.')
 })

 // Z function by Euler–Maclaurin summation
 const BER=[1/6,-1/30,1/42,-1/30,5/66,-691/2730,7/6]
 const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]]
 function zed(x){
  const t=TAU*x/Math.LN2,M=Math.ceil(t)+30;let re=0,im=0
  for(let n=1;n<M;n++){const r=1/Math.sqrt(n),a=t*Math.log(n);re+=r*Math.cos(a);im-=r*Math.sin(a)}
  const L=Math.log(M),P=[Math.cos(t*L)/Math.sqrt(M),-Math.sin(t*L)/Math.sqrt(M)],q=.25+t*t
  // M^(1-s)/(s-1) + M^(-s)/2
  let add=mul(P,[-.5*M/q+.5,-t*M/q]);re+=add[0];im+=add[1]
  let term=mul(P,[.5/M,t/M]),fact=1
  BER.forEach((b,j)=>{const i=j+1;fact*=(2*i-1)*2*i;re+=term[0]*b/fact;im+=term[1]*b/fact;term=mul(mul(term,[(2*i-.5)/M,t/M]),[(2*i+.5)/M,t/M])})
  const th=t/2*Math.log(t/TAU)-t/2-Math.PI/8+1/(48*t)+7/(5760*t**3)
  return re*Math.cos(th)-im*Math.sin(th)
 }
 sliders('#tmZVars',[['Equal steps per octave',3,72,.1,12,v=>String(v)]],x=>{
  const d=.01,pts=[];for(let i=-100;i<=100;i++)pts.push([x+i*d,zed(x+i*d)])
  let l=100,r=100;const s=Math.sign(pts[100][1])||1
  while(l>0&&pts[l][1]*s>0)l--
  while(r<200&&pts[r][1]*s>0)r++
  const cross=(p,q)=>p[0]+(q[0]-p[0])*p[1]/(p[1]-q[1]),a=cross(pts[l],pts[l+1]),b=cross(pts[r-1],pts[r])
  let top=pts[l+1],area=0;for(let i=l+1;i<r;i++){if(Math.abs(pts[i][1])>Math.abs(top[1]))top=pts[i];area+=Math.abs(pts[i][1])*d}
  const N=Math.round(top[0]),gap=(b-a)*lg((a+b)/2/Math.LN2)
  plotChart('#tmZView',[['Z',pts,'red']],[x-1,x+1,-10,10],'Equal steps per octave','Z',[[x,pts[100][1],'','ink'],[a,0,'','neg'],[b,0,'','neg']])
  $('#tmZRead').textContent='Here Z = '+num(pts[100][1],3)+'. This '+(s>0?'peak':'dip')+' lies between the zeros at '+num(a,3)+' and '+num(b,3)+'. Its largest size is '+num(Math.abs(top[1]),2)+' at '+num(top[0],2)+' steps. Area '+num(area,3)+', gap '+num(gap,2)+' times the usual distance.'+(Math.abs(top[0]-N)<.13?' As '+N+' steps, its octave has about '+num(1200*N/top[0],0)+' cents.':' It is not close to a whole number of steps.')
 })
})();

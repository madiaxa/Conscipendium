'use strict';
;(function(){
const H=.0380998,HM=.1157676 // ħ²/2m in eV nm² and ħ/m in nm² per femtosecond, for an electron
const line=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
const wavePath=(pts,X,Y,c,w=2.5,dash='')=>'<path d="M'+pts.map(([x,y])=>X(x).toFixed(1)+' '+Y(y).toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const root=(f,a,b)=>{let s=f(a);for(let i=0;i<80;i++){const m=(a+b)/2,v=f(m);if((v>0)===(s>0))a=m;else b=m}return (a+b)/2}
// Spreading packet
sliders('#qwPack',[['Width at the start (nm)',.2,3,.1,.5],['Time (femtoseconds)',0,40,1,0]],(s,t)=>{
 const T=2*s*s/HM,w=s*Math.sqrt(1+(t/T)**2),g=w=>x=>Math.exp(-x*x/2/w/w)/w/Math.sqrt(2*Math.PI),top=g(s)(0)
 plotChart('#qwPackPlot',[['now',line(-16,16,400,g(w)),'red'],['at the start',line(-16,16,400,g(s)),'muted']],[-16,16,0,Math.ceil(top*10+.5)/10],'place (nm)','density (1/nm)')
 $('#qwPackRead').innerHTML=(t?'The width has grown from '+round(s,1)+' nm to <b>'+round(w,2)+' nm</b>. ':'The packet starts with a width of <b>'+round(s,1)+' nm</b>. ')+'This packet widens noticeably after about '+round(T,1)+' fs. The spread of its velocity is '+round(HM/2/s,3)+' nm per fs and does not change.'
})
// Finite well: half width a, depth V. Energies are counted from the bottom.
const levels=(a,V)=>{const z=a*Math.sqrt(V/H),out=[]
 for(let n=0;n*Math.PI/2<z;n++){const lo=n*Math.PI/2+1e-9,hi=Math.min(z,(n+1)*Math.PI/2)-1e-9
  const u=root(n%2?u=>-u*Math.cos(u)-Math.sqrt(Math.max(0,z*z-u*u))*Math.sin(u):u=>u*Math.sin(u)-Math.sqrt(Math.max(0,z*z-u*u))*Math.cos(u),lo,hi);out.push({n,k:u/a,E:H*(u/a)**2,q:Math.sqrt(Math.max(0,V/H-(u/a)**2))})}
 return out}
sliders('#qwWell',[['Depth (eV)',.05,8,.05,3],['Width (nm)',.4,2,.1,1]],(V,w)=>{
 const a=w/2,ls=levels(a,V),X=x=>310+125*x,Y=e=>318-265*e/V
 let g='<path d="M20 '+Y(V)+'H'+X(-a)+'V318H'+X(a)+'V'+Y(V)+'H600" fill="none" stroke="var(--ink)" stroke-width="3"/>'+svgTag(24,42,'edge','muted')
 for(const l of ls){
  const c=l.n%2?Math.sin:Math.cos,out=c(l.k*a),f=x=>Math.abs(x)<=a?c(l.k*x):(l.n%2&&x<0?-1:1)*out*Math.exp(-l.q*(Math.abs(x)-a)),size=Math.min(24,265/(ls.length+1)*.6)
  g+=svgSeg(20,Y(l.E),600,Y(l.E),'line',1.5)+wavePath(line(-2.3,2.3,300,f),X,v=>Y(l.E)-size*v,l.n%2?'neg':'red',2.8)
 }
 $('#qwWellPlot').innerHTML=g+svgTag(310,350,'width '+round(w,1)+' nm','muted','middle')
 $('#qwWellRead').innerHTML='<b>'+(ls.length===1?'One bound state':ls.length+' bound states')+'.</b> '+(ls.length===1?'It lies':'They lie')+' '+ls.slice(0,6).map(l=>round(V-l.E,3)).join(', ')+' eV below the edge. The highest wave falls by a factor of e within '+round(1/ls.at(-1).q,2)+' nm outside.'
})
// One wall
const pass=(E,V,w)=>{const d=V-E;if(Math.abs(d)<1e-7)return 1/(1+V*w*w/4/H);const s=d>0?Math.sinh(Math.sqrt(d/H)*w)**2:-(Math.sin(Math.sqrt(-d/H)*w)**2);return 1/(1+V*V*s/(4*E*d))}
sliders('#qwBar',[['Energy (eV)',.1,8,.1,1],['Height of the wall (eV)',.5,4,.1,2],['Width of the wall (nm)',.05,1,.05,.3]],(E,V,w)=>{
 const t=pass(E,V,w)
 plotChart('#qwBarPlot',[['quantum',line(.01,8,500,e=>pass(e,V,w)),'red'],['classical',[[0,0],[V,0],[V,1],[8,1]],'muted']],[0,8,0,1],'energy (eV)','fraction transmitted',[[E,t,'','ink']])
 $('#qwBarRead').innerHTML='<b>'+(t>=.001?round(100*t,2)+'%':(100*t).toExponential(1).replace('e-',' × 10 to the power −')+' %')+' of the electrons pass.</b> '+(E<V?'The energy is '+round(V-E,1)+' eV below the top. The rough formula 16(E/V)(1 − E/V)e<sup>−2κw</sup> gives '+round(1600*(E/V)*(1-E/V)*Math.exp(-2*w*Math.sqrt((V-E)/H)),2)+'%'+(Math.sqrt((V-E)/H)*w<1?', which is unreliable for so thin a wall.':'.'):E===V?'The energy equals the height of the wall.':'The energy is above the wall, and still '+round(100*(1-t),2)+'% are reflected.')
})
// Alpha decay. Z and A belong to the nucleus that remains. Measured half-lives in seconds.
const year=3.15576e7,nuclei=[['Uranium-238',90,234,4.27,4.468e9*year],['Radium-226',88-2,222,4.87,1603*year],['Radon-222',84,218,5.59,3.8222*86400],['Polonium-212',82,208,8.95,294.3e-9]]
const span=s=>{const u=[[year,'years'],[86400,'days'],[3600,'hours'],[1,'seconds'],[1e-3,'milliseconds'],[1e-6,'microseconds'],[1e-9,'nanoseconds'],[0,'attoseconds']],[d,name]=u.find(([d])=>s>=d),v=s/(d||1e-18);return (v>=1e6?(v>=1e18?'more than 10¹⁸':v>=1e15?commas(v/1e15)+' million billion':v>=1e12?commas(v/1e12)+' trillion':v>=1e9?round(v/1e9,1)+' billion':round(v/1e6,1)+' million'):v>=100?commas(Number(v.toPrecision(3))):round(v,1))+' '+name}
const half=(Z,A,Q)=>{const R=1.2*(Math.cbrt(A)+Math.cbrt(4)),mu=3727.38*A/(A+4),b=2*Z*1.43996/Q,x=R/b,G=2*Math.sqrt(2*mu*Q)/197.327*b*(Math.acos(Math.sqrt(x))-Math.sqrt(x*(1-x)));return {R,b,G,t:Math.LN2*2*R/(Math.sqrt(2*Q/mu)*2.99792e23)*Math.exp(G)}}
bank('#qwAlphaKind',nuclei.map(n=>n[0]),k=>{const [name,Z,A,q,T]=nuclei[k]
 sliders('#qwAlpha',[['Energy of the alpha particle, Q (MeV)',3.5,9.5,.01,q]],Q=>{
  const {R,b,G,t}=half(Z,A,Q),V=r=>2*Z*1.43996/r,top=V(R)
  plotChart('#qwAlphaPlot',[['potential energy',[[0,0],[R,0],[R,top],...line(R,80,300,V)],'ink'],['Q',[[0,Q],[80,Q]],'red']],[0,80,0,32],'distance (fm)','energy (MeV)',[[b,Q,'','red']])
  $('#qwAlphaRead').innerHTML='The barrier reaches from '+round(R,1)+' fm to '+round(b,1)+' fm, and G = '+round(G,1)+'. The model gives a half-life of <b>'+span(t)+'</b>. '+(Math.abs(Q-q)<.005?'Measured for '+name+': '+span(T)+'.':name+' itself has Q = '+round(q,2)+' MeV and a measured half-life of '+span(T)+'.')
 })})
// Double well with hard outer walls. k solves k cot(kw) = −κ tanh or coth(κb/2).
const pair=(b,V,w=1)=>{const f=odd=>k=>{const q=Math.sqrt(V/H-k*k),h=q*b/2;return k*Math.cos(k*w)+q*(odd?1/Math.tanh(h):Math.tanh(h))*Math.sin(k*w)};return [0,1].map(o=>{const k=root(f(o),1e-6,Math.min(Math.PI/w,Math.sqrt(V/H))-1e-9);return {k,q:Math.sqrt(V/H-k*k),E:H*k*k}})}
sliders('#qwDbl',[['Width of the wall (nm)',.1,1,.02,.3],['Height of the wall (eV)',1,5,.1,2]],(b,V)=>{
 const s=pair(b,V),X=x=>310+200*x/1.5,pts=s.map((l,o)=>{const f=x=>{const u=Math.abs(x),g=x<0&&o?-1:1,e=Math.sin(l.k);return g*(u>=1+b/2?0:u>=b/2?Math.sin(l.k*(1+b/2-u)):e*(o?Math.sinh(l.q*u)/Math.sinh(l.q*b/2):Math.cosh(l.q*u)/Math.cosh(l.q*b/2)))};return line(-1-b/2,1+b/2,300,f)})
 const L=X(-1-b/2),R=X(1+b/2),l=X(-b/2),r=X(b/2),h=60+30*V
 $('#qwDblPlot').innerHTML='<path d="M'+L+' 20V280H'+l+'V'+(280-h)+'H'+r+'V280H'+R+'V20" fill="none" stroke="var(--ink)" stroke-width="3"/>'+wavePath(pts[0],X,v=>170-80*v,'red',3)+wavePath(pts[1],X,v=>170-80*v,'neg',3,'9 5')+svgSeg(L,170,R,170,'line',1.5)+svgTag(24,322,'solid: even','red')+svgTag(596,322,'dashed: odd','neg','end')
 const d=(s[1].E-s[0].E)*1000,t=2067.834/d
 $('#qwDblRead').innerHTML='The even state has '+round(s[0].E*1000,2)+' meV and the odd one '+round(s[1].E*1000,2)+' meV. They differ by <b>'+(d<.01?round(d,5):round(d,3))+' meV</b>. An electron put on the left is on the right after '+(t<1000?round(t,0)+' femtoseconds.':t<1e6?round(t/1000,2)+' picoseconds.':round(t/1e6,2)+' nanoseconds.')
})
// Oscillator states in units of √(ħ/mω)
const osc=(n,x)=>{let a=0,b=Math.PI**-.25*Math.exp(-x*x/2);for(let k=1;k<=n;k++)[a,b]=[b,Math.sqrt(2/k)*x*b-Math.sqrt((k-1)/k)*a];return b}
sliders('#qwOsc',[['Level n',0,30,1,0]],n=>{
 const A=Math.sqrt(2*n+1),B=Math.ceil(A+2),top=n<2?.7:n<6?.5:.35
 let out=0;const st=.002;for(let x=A+st/2;x<A+8;x+=st)out+=2*st*osc(n,x)**2
 plotChart('#qwOscPlot',[['state n = '+n,line(-B,B,900,x=>osc(n,x)**2),'red'],['classical',line(-A,A,900,x=>1/Math.PI/Math.sqrt(Math.max(1e-9,A*A-x*x))),'neg']],[-B,B,0,top],'place','density')
 $('#qwOscRead').innerHTML='Energy <b>'+round(n+.5,1)+' ħω</b>. A classical swing with this energy turns back at ±'+round(A,2)+'. The quantum particle is found beyond these points with probability <b>'+round(100*out,1)+'%</b>.'
})
practice('#qwPractice',[
['An electron is shut in a box 0.5 nm long. What is its lowest energy?','eV',1.504,.01,'E₁ = π² × (ħ²/2m)/L².','9.8696 × 0.0381/0.25 ≈ 1.504.'],
['What is the de Broglie wavelength of an electron with the kinetic energy 100 eV?','nm',.1226,.001,'k = √(E/(ħ²/2m)) and λ = 2π/k.','k = √(100/0.0381) ≈ 51.23 per nm, so λ ≈ 0.1226 nm.'],
['An electron meets a wall 1 eV higher than its energy and 1 nm wide. How large is e to the power −2κw, in millionths?','millionths',35.6,1,'κ = √(1/0.0381) per nm.','κ ≈ 5.123, so e to the power −10.246 ≈ 3.55 × 10⁻⁵.'],
['A molecule vibrates with ħω = 0.27 eV. What is the energy of the state n = 2?','eV',.675,.001,'Add one half to n.','2.5 × 0.27 = 0.675.'],
['A coherent state of an oscillator has on average 4 quanta. How likely is it to find none?','percent',1.83,.02,'The numbers follow a Poisson distribution with mean 4.','e⁻⁴ ≈ 0.0183.']])
})();

'use strict';
;(function(){
const line=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
// Level n of ψ″ = (U(x) − E)ψ for an even U, by Numerov steps from the middle and bisection on the number of zeros.
function level(U,n,hi,end){
 const N=1600,odd=n%2,want=(n-odd)/2
 const walk=(E,keep)=>{const X=end(E),h=X/N,q=h*h/12,k=x=>E-U(x);let a=odd?0:1,b=odd?h:1-h*h*k(0)/2+h**4*k(0)**2/24,z=0,out=[[0,a],[h,b]]
  if(odd)b=h-h**3*k(h/2)/6
  for(let i=1;i<N;i++){const x=i*h,c=(2*b*(1-5*q*k(x))-a*(1+q*k(x-h)))/(1+q*k(x+h));if(c*b<0)z++;a=b;b=c;if(keep)out.push([x+h,c]);if(Math.abs(b)>1e60)break}
  return keep?out:z}
 let lo=0;while(walk(hi)<=want)hi*=2
 for(let i=0;i<60;i++){const m=(lo+hi)/2;walk(m)>want?hi=m:lo=m}
 return {E:(lo+hi)/2,wave:()=>{const w=walk(lo,true);let low=w.length-1,best=Infinity;for(let i=Math.floor(w.length*.45);i<w.length;i++)if(w[i][0]**2>0&&Math.abs(w[i][1])<best&&U(w[i][0])>lo){best=Math.abs(w[i][1]);low=i}return w.slice(0,low+1)}}
}
// Perturbation series of the anharmonic oscillator
const terms=[1/2,3/4,-21/8,333/16,-30885/128,916731/256,-65518401/1024]
sliders('#qpSer',[['λ',.01,.3,.01,.05],['Highest order',0,6,1,1]],(l,k)=>{
 const E=level(x=>x*x+2*l*x**4,0,2,()=>5).E/2,sums=[];let s=0;terms.forEach((c,i)=>{s+=c*l**i;sums.push(s)})
 const r=Math.max(.02,Math.min(.4,3*Math.abs(sums[1]-E))),lo=E-r,hi=E+r
 plotChart('#qpSerPlot',[['partial sums',sums.slice(0,k+1).map((v,i)=>[i,v]),'red'],['exact',[[0,E],[6,E]],'ink']],[0,6,lo,hi],'order','energy (ħω)',sums.slice(0,k+1).map((v,i)=>[i,v,'','red']))
 const best=sums.reduce((b,v,i)=>Math.abs(v-E)<Math.abs(sums[b]-E)?i:b,0)
 $('#qpSerRead').innerHTML='Up to order '+k+' the energy is <b>'+round(sums[k],5)+'</b>. The exact value is '+round(E,5)+', so the error is '+round(Math.abs(sums[k]-E),5)+'. Up to the sixth order the best result comes at order '+best+'.'+(sums[k]<lo||sums[k]>hi?' This sum lies outside the picture.':'')
})
// Two coupled levels
sliders('#qpTwo',[['ε',-3,3,.1,-2],['Coupling v',0,1.5,.1,.5]],(e,v)=>{
 const f=x=>Math.sqrt(x*x+v*v),mix=v===0&&e===0?.5:(1-e/(f(e)||1))/2
 plotChart('#qpTwoPlot',[['upper',line(-3,3,120,f),'red'],['uncoupled',line(-3,3,2,x=>x),'muted'],['lower',line(-3,3,120,x=>-f(x)),'ink'],['',line(-3,3,2,x=>-x),'muted']],[-3,3,-3.5,3.5],'ε','energy',[[e,f(e),'','red'],[e,-f(e),'','ink']])
 $('#qpTwoRead').innerHTML='The energies are ±'+round(f(e),3)+', and the gap is <b>'+round(2*f(e),3)+'</b>. '+(Math.abs(e)<1e-9?(v?'The states are equal mixtures.':'The levels touch, because nothing couples them.'):'Second-order theory shifts each level by v²/2|ε| = '+round(v*v/2/Math.abs(e),3)+'. The true shift is '+round(f(e)-Math.abs(e),3)+'. In the upper state the first level has a share of '+round(100*(1-mix),0)+'%.')
})
// Helium with an effective charge
const helium=z=>27.2114*(z*z-27/8*z)
sliders('#qpHe',[['Effective charge ζ',1,2.4,.01,2]],z=>{
 plotChart('#qpHePlot',[['average energy',line(1,2.4,140,helium),'red'],['measured',[[1,-79.005],[2.4,-79.005]],'ink']],[1,2.4,-82,-58],'effective charge ζ','energy (eV)',[[z,helium(z),'','red']])
 $('#qpHeRead').innerHTML='The average energy is <b>'+round(helium(z),2)+' eV</b>, which is '+round(helium(z)+79.005,2)+' eV above the measured value. '+(Math.abs(z-27/16)<.006?'This is the minimum. Each electron hides about 0.31 of a charge from the other.':z===2?'This is the result of first-order perturbation theory.':'')
})
// Bohr–Sommerfeld rule for |x|^s
const gamma=z=>{const g=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];z-=1;let x=.9999999999998099;g.forEach((c,i)=>x+=c/(z+i+1));const t=z+7.5;return Math.sqrt(2*Math.PI)*t**(z+.5)*Math.exp(-t)*x}
const rule=(n,s)=>((n+.5)*Math.sqrt(Math.PI)*gamma(1.5+1/s)/gamma(1+1/s))**(2*s/(s+2))
sliders('#qpWkb',[['Exponent s',1,12,1,4],['Level n',0,12,1,0]],(s,n)=>{
 const W=rule(n,s),r=level(x=>x**s,n,W+2,E=>E**(1/s)+(s<2?6:s<4?3.4:1.7)),t=r.E**(1/s),half=r.wave(),B=t*1.35,top=r.E*1.8+.5,size=Math.max(...half.map(p=>Math.abs(p[1])))
 const wave=[...half.slice().reverse().map(([x,y])=>[-x,n%2?-y:y]),...half].map(([x,y])=>[x,r.E+y/size*top*.17])
 plotChart('#qpWkbPlot',[['wave function',wave,'red'],['level',[[-B,r.E],[B,r.E]],'muted'],['potential',line(-B,B,400,x=>Math.abs(x)**s),'ink']],[-B,B,0,top],'x','energy')
 $('#qpWkbRead').innerHTML='The rule gives <b>'+round(W,4)+'</b> and the exact level is <b>'+round(r.E,4)+'</b>. The error is '+round(100*Math.abs(W/r.E-1),2)+'%.'+(s===2?' For the oscillator the rule is exact.':'')
})
// Golden rule
sliders('#qpGold',[['Time',2,20,1,5]],t=>{
 const f=t=>w=>Math.abs(w)<1e-9?t*t/400:Math.sin(w*t/2)**2/(w/2)**2/400
 plotChart('#qpGoldPlot',[['now',line(-4,4,800,f(t)),'red'],['at time 5',line(-4,4,800,f(5)),'muted']],[-4,4,0,1],'final minus initial energy','probability (scaled)')
 $('#qpGoldRead').innerHTML='Height <b>'+round(t*t/25,2)+'</b> times that at time 5. The central peak ends at ±'+round(2*Math.PI/t,2)+'. The area below the curve is <b>'+round(t/5,2)+'</b> times as large, so the total probability grows in step with time.'
})
// Landau–Zener passage with H = [[t/2, v],[v, −t/2]]
sliders('#qpLz',[['Slowness of the passage, v²/ħα',0,.8,.02,.1]],s=>{
 const v=Math.sqrt(s),T=20,dt=.01,n=Math.round(2*T/dt)
 const up=t=>{const r=Math.sqrt(t*t/4+v*v)||1e-12,c=Math.sqrt(Math.max(0,(1+t/2/r)/2)),d=Math.sqrt(Math.max(0,(1-t/2/r)/2));return [c,d]}
 const [c,d]=up(-T);let y=[d,0,-c,0]
 const D=(t,[a,b,p,q])=>[t/2*b+v*q,-t/2*a-v*p,v*b-t/2*q,-v*a+t/2*p],go=(y,k,h)=>y.map((x,i)=>x+h*k[i]),pts=[]
 for(let i=0;i<=n;i++){const t=-T+i*dt;if(i%20===0){const [c,d]=up(t);pts.push([t,(c*y[0]+d*y[2])**2+(c*y[1]+d*y[3])**2])}
  const a=D(t,y),b=D(t+dt/2,go(y,a,dt/2)),e=D(t+dt/2,go(y,b,dt/2)),f=D(t+dt,go(y,e,dt));y=y.map((x,j)=>x+dt*(a[j]+2*b[j]+2*e[j]+f[j])/6)}
 const P=Math.exp(-2*Math.PI*s)
 plotChart('#qpLzPlot',[['on the upper curve',pts.map(([t,p])=>[t,Math.min(1,p)]),'red'],['formula',[[0,P],[T,P]],'ink']],[-T,T,0,1],'time','probability')
 $('#qpLzRead').innerHTML='After the passage the system is on the upper curve with probability <b>'+round(P,3)+'</b>. '+(s===0?'There is no coupling, so it goes straight on.':P>.5?'The passage is fast, and the system mostly jumps the gap.':P>.05?'The outcome is mixed.':'The passage is slow, and the system follows the lower curve.')
})
practice('#qpPractice',[
['A box from 0 to L has a small extra potential of 0.02 eV in its left half. By how much does the lowest level rise in first order?','eV',.01,.0002,'Average the extra potential over the density of the state.','The density is symmetric, so half of it lies in the left half: 0.5 × 0.02.'],
['Two states lie 0.5 eV apart and are coupled by 0.05 eV. How far does second-order theory push the lower one down?','meV',5,.05,'Square the coupling and divide by the distance.','0.05²/0.5 = 0.005 eV.'],
['A state decays with a mean lifetime of 1.6 ns. How wide is its energy? Use ħ = 6.582 × 10⁻¹⁶ eV s.','10⁻⁷ eV',4.11,.05,'Γ = ħ/τ.','6.582 × 10⁻¹⁶/1.6 × 10⁻⁹ ≈ 4.11 × 10⁻⁷ eV.'],
['Two levels cross at the rate α with the coupling v, and v²/ħα = 0.25. How likely is a jump across the gap?','percent',20.8,.2,'Use e to the power −2π × 0.25.','e to the power −1.571 ≈ 0.208.'],
['The rule of Bohr and Sommerfeld for a potential |x| gives E proportional to (n + 1/2) to the power 2/3. What is the ratio of the levels n = 4 and n = 0?','ratio',4.327,.01,'Raise 4.5/0.5 to the power 2/3.','9 to the power 2/3 ≈ 4.327.']])
})();

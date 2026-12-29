'use strict';
;(function(){
const {PI,sqrt,exp,abs,sin,cos,log}=Math
const run=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
sliders('#qfChain',[['Distance a of the beads',.1,2,.1,1],['Lowest frequency m',0,3,.1,1]],(a,m)=>{
 const top=Math.min(PI/a,10),w=k=>sqrt(m*m+4/a/a*sin(k*a/2)**2),e=k=>sqrt(m*m+k*k)
 plotChart('#qfChainPlot',[['row',run(0,top,200,w),'red'],['relativistic',run(0,10,200,e),'neg']],[0,10,0,10],'momentum k','energy')
 let good=0;for(let k=0;k<=PI/a;k+=.005){if(e(k)>0&&w(k)/e(k)<.99)break;good=k}
 $('#qfChainRead').innerHTML='The two energies agree within 1% up to the momentum <b>'+round(good,2)+'</b>. The shortest wave of the row has k = '+round(PI/a,2)+'. One quantum at rest costs the energy '+round(m,1)+'.'
})
sliders('#qfCas',[['Distance d of the walls',.5,5,.1,1],['Damping length s',.01,.3,.01,.1]],(d,s)=>{
 const total=D=>{const q=exp(-PI*s/D);return PI/2/D*q/(1-q)**2},smooth=D=>D/2/PI/s/s,diff=D=>total(D)-smooth(D)
 plotChart('#qfCasPlot',[['difference',run(.5,5,200,diff),'red'],['−π/24d',run(.5,5,200,D=>-PI/24/D),'neg']],[.5,5,-.4,0],'distance d','energy',[[d,diff(d),'','ink']])
 $('#qfCasRead').innerHTML='Sum over all waves: '+round(total(d),4)+'. Energy of free space: '+round(smooth(d),4)+'. Difference: <b>'+round(diff(d),4)+'</b>. The formula −π/24d gives '+round(-PI/24/d,4)+'.'
})
// Bessel functions by their integrals: J0, Y0, K0
const J0=x=>{let s=0;const n=60+Math.ceil(x);for(let i=0;i<n;i++)s+=cos(x*sin(PI*(i+.5)/n));return s/n}
const K0=x=>{let s=0;const h=.05;for(let i=0;i<=400;i++){const t=i*h,v=x*Math.cosh(t);if(v>60)break;s+=(i?1:.5)*exp(-v)*h}return s}
const Y0=x=>{let s=0;const n=200+Math.ceil(4*x);for(let i=0;i<n;i++){s+=sin(x*sin(PI*(i+.5)/n))/n}const h=.02;let k=0;for(let i=0;i<=700;i++){const v=x*Math.sinh(i*h);if(v>50)break;k+=(i?1:.5)*exp(-v)*h}return s-2/PI*k}
sliders('#qfCone',[['Time t between the events',0,6,.25,2],['Mass m',.2,2,.1,1]],(t,m)=>{
 const com=x=>x<t?.5*J0(m*sqrt(t*t-x*x)):0,cor=x=>x<t?-.25*Y0(m*sqrt(Math.max(1e-9,t*t-x*x))):K0(m*sqrt(Math.max(1e-9,x*x-t*t)))/2/PI
 const a=run(0,8,320,com),b=run(0,8,320,x=>Math.min(.6,cor(x)))
 plotChart('#qfConePlot',[['signal',a,'red'],['correlation',b,'neg']],[0,8,-.3,.6],'distance x','value',t?[[t,0,'cone','ink']]:[])
 const x=t+1
 $('#qfConeRead').innerHTML='One unit outside the light cone, at x = '+round(x,2)+', the correlation is <b>'+round(cor(x),4)+'</b> and the commutator <b>exactly 0</b>. '+(t?'At x = 0 the commutator has the size '+round(abs(com(0)),3)+'.':'At equal times it vanishes for every distance.')
})
let rule=0,nb=1,nd=2
function fillDraw(){
 const put=n=>{const f=[0,0,0,0,0];if(rule){for(let i=0;i<Math.min(5,n);i++)f[i]=1}else f[0]=n;return f}
 const B=put(nb),low=put(nd)
 // Under commutators the d quanta run to the wave that lowers the energy most
 const F=rule?low:[0,0,0,0,nd]
 const eb=B.reduce((s,v,i)=>s+v*(i+1),0),ed=F.reduce((s,v,i)=>s+v*(i+1),0)*(rule?1:-1),X=i=>150+i*95
 let g=svgTag(20,30,'first kind b','ink')+svgTag(20,165,'second kind d','ink')
 for(let i=0;i<5;i++)for(const [row,f,sg] of [[60,B,1],[195,F,rule?1:-1]]){g+='<rect x="'+X(i)+'" y="'+(row-12)+'" width="76" height="46" rx="6" fill="var(--'+(f[i]?'node':'soft')+')" stroke="var(--'+(f[i]?'red':'muted')+')" stroke-width="2"/>'+svgTag(X(i)+38,row+17,f[i],'ink','middle')+svgTag(X(i)+38,row+58,(sg<0?'−':'+')+(i+1),'muted','middle')}
 $('#qfFillPlot').innerHTML=g
 $('#qfFillRead').innerHTML='Total energy <b>'+round(eb+ed,0)+'</b>. '+(rule?(nb>5||nd>5?'Only five waves are available here, so some quanta found no place. ':'')+'Every quantum costs energy, and the empty state is the lowest. No wave holds more than one.':nd?'Each quantum of the second kind lowers the energy, and any number may enter the same wave. There is no lowest state.':'So far nothing is wrong. Add quanta of the second kind.')
}
bank('#qfRule',['Commutators','Anticommutators'],k=>{rule=k;fillDraw()})
sliders('#qfFill',[['Quanta of the first kind',0,8,1,1],['Quanta of the second kind',0,8,1,2]],(b,d)=>{nb=b;nd=d;fillDraw()})
practice('#qfPractice',[
['A field has the mass 3. What is the energy of the state with one quantum of momentum 4 and two quanta at rest, above the vacuum?','units of energy',11,.001,'Each quantum has √(p² + m²).','5 + 3 + 3 = 11.'],
['At which distance is the Casimir pressure between ideal plates equal to 1 pascal? Use 1.30 × 10⁻²⁷ N m² / d⁴.','nanometers',189.9,1.5,'Take the fourth root.','The fourth root of 1.30 × 10⁻²⁷ is 1.90 × 10⁻⁷, so 190 nm.'],
['A complex field has 5 quanta of kind a and 7 of kind b. What is Q?','units',-2,.001,'Q counts a minus b.','5 − 7 = −2.'],
['A correlation at equal times falls off like e^(−mr). For a particle of 200 MeV, over which distance does it fall by the factor e? Use ħc = 197.3 MeV fm.','fm',.9865,.01,'The distance is 1/m.','197.3/200 = 0.99 fm.'],
['A wave of the light field already holds 9 photons. How many times more likely is emission into it than into an empty wave?','times',10,.001,'The factor is n + 1.','9 stimulated and 1 spontaneous give 10.']])
})();

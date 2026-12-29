'use strict';
;(function(){
const line=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
// Two particles in a box of length 1
let kind=0,pa=1,pb=2
const box=(n,x)=>Math.SQRT2*Math.sin(n*Math.PI*x)
function drawPair(){
 const N=36,s=360/N,sign=[0,1,-1][kind],same=pa===pb,none=same&&kind===2
 const f=(x,y)=>none?0:!kind?(box(pa,x)*box(pb,y))**2/2+(box(pb,x)*box(pa,y))**2/2:same?(box(pa,x)*box(pa,y))**2:(box(pa,x)*box(pb,y)+sign*box(pb,x)*box(pa,y))**2/2
 let top=0,v=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=f((i+.5)/N,(j+.5)/N);v.push(p);top=Math.max(top,p)}
 let g='';v.forEach((p,k)=>{const i=Math.floor(k/N),j=k%N,o=top?p/top:0;if(o>.015)g+='<rect x="'+(60+i*s)+'" y="'+(370-(j+1)*s)+'" width="'+(s+.4)+'" height="'+(s+.4)+'" fill="var(--red)" fill-opacity="'+o.toFixed(2)+'"/>'})
 g+='<rect x="60" y="10" width="360" height="360" fill="none" stroke="var(--ink)" stroke-width="2"/>'+svgSeg(60,370,420,10,'ink',1.5,'6 6')+svgTag(240,394,'place of one','muted','middle')+svgTag(436,40,'place of','muted')+svgTag(436,66,'the other','muted')+svgTag(436,104,'(upward)','muted')
 $('#qiPairPlot').innerHTML=g
 let S=0;for(let i=0;i<2000;i++){const x=(i+.5)/4000;S+=box(pa,x)*box(pb,x)/4000}
 const P=same?.25:.25+sign*S*S
 $('#qiPairRead').innerHTML=none?'<b>No such state exists.</b> The two terms cancel, because both fermions would be in level '+pa+'.':'Both are in the left half with probability <b>'+round(100*P,1)+'%</b>. '+(same?'With both in the same level the places are independent.':kind===0?'Two particles with names give 25%, like two coins.':kind===1?'Bosons gather near the diagonal.':'Fermions are never at the same place.')
}
sliders('#qiPair',[['Level of one',1,5,1,1],['Level of the other',1,5,1,2]],(a,b)=>{pa=a;pb=b;drawPair()})
bank('#qiPairKind',['Particles with names','Bosons','Fermions'],k=>{kind=k;drawPair()})
// Two photons
sliders('#qiHom',[['Delay (pulse durations)',-6,6,.1,5]],d=>{
 const f=t=>(1-Math.exp(-t*t/4))/2
 plotChart('#qiHomPlot',[['different exits',line(-6,6,240,f),'red'],['two balls',[[-6,.5],[6,.5]],'muted']],[-6,6,0,.6],'delay','probability',[[d,f(d),'','red']])
 $('#qiHomRead').innerHTML='The photons leave on different sides with probability <b>'+round(100*f(d),1)+'%</b>. '+(Math.abs(d)<.05?'Nothing tells them apart, and the two ways cancel.':f(d)>.49?'The time of arrival tells the two ways apart, so the probabilities are added.':'They can be told apart in part.')
})
// Counting states
const choose=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)}
sliders('#qiCount',[['Particles',2,6,1,2],['Levels',1,12,1,2]],(N,M)=>{
 const all=[M**N,choose(N+M-1,N),choose(M,N)],p=[M/all[0],M/all[1],0]
 $('#qiCountPlot').innerHTML=['with names','bosons','fermions'].map((s,i)=>{const y=20+74*i;return svgTag(150,y+32,s,'ink','end')+'<rect x="164" y="'+y+'" width="340" height="48" fill="var(--soft)" stroke="var(--line)"/><rect x="164" y="'+y+'" width="'+(340*p[i]).toFixed(1)+'" height="48" fill="var(--pos)"/>'+svgTag(612,y+32,all[i]?round(100*p[i],p[i]<.01&&p[i]?2:1)+'%':'–','ink','end')}).join('')
 $('#qiCountRead').innerHTML='There are <b>'+commas(all[0])+'</b> states for particles with names, <b>'+commas(all[1])+'</b> for bosons and <b>'+commas(all[2])+'</b> for fermions. The bars show how likely it is that all share one level. '+(all[2]?'':'So many fermions do not fit. ')+(N<M+1&&M>1?'Bosons do it '+round(all[0]/all[1],1)+' times as often as particles with names.':'')
})
// Creation and annihilation operators on three levels
let fermi=true,occ=[0,0,0],sign=1,square=1,story=[]
const small='₀₁₂₃₄₅₆₇₈₉',digits=n=>String(n).split('').map(c=>small[c]).join('')
function drawOps(){
 let g='';for(let k=0;k<3;k++){const x=50+190*k;g+=svgSeg(x,160,x+140,160,'ink',3)+svgTag(x+70,196,'level '+(k+1),'muted','middle');const n=square?occ[k]:0
  for(let i=0;i<Math.min(n,15);i++)g+='<circle cx="'+(x+20+25*(i%5))+'" cy="'+(145-27*Math.floor(i/5))+'" r="10" fill="var(--red)"/>'}
 $('#qiOpPlot').innerHTML=g
 const root=Math.sqrt(square),size=root===1?'':Number.isInteger(root)?root+' ':'√'+square+' '
 $('#qiOpRead').innerHTML=(story.length?story.slice().reverse().join(' ')+' |0,0,0⟩ = ':'The vacuum: ')+'<b>'+(square?(sign<0?'−':'')+size+'|'+occ.join(',')+'⟩':'0')+'</b>'+(square?'':'. This is the zero vector and not the vacuum. Start again.')
}
function act(k,add){
 if(!square||story.length>=12)return
 const c=fermi?'c':'a';story.push(c+small[k+1]+(add?'†':''))
 if(fermi){for(let i=0;i<k;i++)if(occ[i])sign=-sign;if(occ[k]===(add?1:0))square=0;else occ[k]=add?1:0}
 else if(add){occ[k]++;square*=occ[k]}else{square*=occ[k];occ[k]=Math.max(0,occ[k]-1)}
 drawOps()
}
const fresh=()=>{occ=[0,0,0];sign=1;square=1;story=[];drawOps()}
bank('#qiOpKind',['Fermions','Bosons'],k=>{fermi=k===0;fresh()})
bank('#qiOpKeys',['Create in 1','Create in 2','Create in 3','Remove from 1','Remove from 2','Remove from 3','Start again'],k=>k===6?fresh():act(k%3,k<3),-1)
// Exchange hole of the free electron gas
sliders('#qiHole',[['Electrons per cubic nanometer',5,200,5,85]],n=>{
 const kF=Math.cbrt(3*Math.PI**2*n),g=r=>{const x=kF*r;return x<.02?x*x/5:1-9*((Math.sin(x)-x*Math.cos(x))/x**3)**2},E=.0380998*kF*kF;let half=0;while(g(half)<.5)half+=.0002
 plotChart('#qiHolePlot',[['equal spins',line(0,.8,400,g),'red'],['random crowd',[[0,1],[.8,1]],'muted']],[0,.8,0,1.2],'distance (nm)','relative chance',[[half,.5,'','red']])
 $('#qiHoleRead').innerHTML='The Fermi energy is <b>'+round(E,2)+' eV</b> and the average energy '+round(.6*E,2)+' eV. The chance reaches half of its normal value at a distance of <b>'+round(half,3)+' nm</b>.'+(n===85?' This is the density of copper.':'')
})
// Average occupation numbers. Energies in eV from the chemical potential.
sliders('#qiStat',[['Temperature (K)',100,6000,100,1500],['Energy above μ (eV)',-1,1,.05,.2]],(T,E)=>{
 const b=1/(8.617333e-5*T),F=e=>1/(Math.exp(b*e)+1),B=e=>e>0?1/Math.expm1(b*e):NaN,M=e=>Math.exp(-b*e),show=v=>v<.0005?(v<1e-99?'practically 0':(()=>{const p=Math.floor(Math.log10(v));return round(v/10**p,1)+' × 10 to the power −'+(-p)})()):round(v,3)
 plotChart('#qiStatPlot',[['fermions',line(-1,1,400,F),'red'],['bosons',line(-1,1,800,B),'neg'],['classical',line(-1,1,400,M),'muted']],[-1,1,0,2],'energy above μ (eV)','average number',[[E,F(E),'','red']])
 $('#qiStatRead').innerHTML='A level '+(Math.abs(E)<1e-9?'at μ':round(Math.abs(E),2)+' eV '+(E>0?'above μ':'below μ'))+' holds on average <b>'+show(F(E))+'</b> fermions'+(E>1e-9?' or <b>'+show(B(E))+'</b> bosons. The classical formula gives '+show(M(E))+'.':'. Bosons cannot have a level there.')
})
practice('#qiPractice',[
['Three bosons are spread over four levels. How many different states are there?','states',20,.01,'Use (N + M − 1)!/(N!(M − 1)!).','6!/(3! × 3!) = 20.'],
['Three fermions of equal spin are spread over four levels. How many states are there?','states',4,.01,'Choose the levels that are taken.','4!/(3! × 1!) = 4. Exactly one level stays empty.'],
['A level holds 8 bosons. By which factor is it more likely that another one enters than for an empty level?','times',9,.01,'The rate is proportional to n + 1.','8 + 1 = 9.'],
['Sodium has about 2.5 × 10²⁸ free electrons per cubic meter. What is its Fermi energy?','eV',3.12,.05,'k = (3π²n) to the power 1/3, about 9.05 per nm. Multiply its square by 0.0381 eV nm².','9.05² × 0.0381 ≈ 3.12.'],
['At 300 K the thermal energy, Boltzmann’s constant times the temperature, is 0.02585 eV. What is the average number of electrons in a level 0.1 eV above the chemical potential?','percent',2.05,.03,'Use 1/(e to the power 0.1/0.02585, plus 1).','e to the power 3.868 ≈ 47.9, and 1/48.9 ≈ 0.0205.']])
})();

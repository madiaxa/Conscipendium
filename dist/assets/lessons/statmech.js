'use strict';
;(function(){
// Logarithms of factorials, for the numbers of arrangements
const LF=[0];for(let i=1;i<=4100;i++)LF.push(LF[i-1]+Math.log(i))
const ways=(q,n)=>LF[q+n-1]-LF[q]-LF[n-1]
const sizes=[1,2,5,10,20,50,100,200,400]
sliders('#smBlocks',[['Step of the size, from 5 to 2,000 atoms',1,9,1,1]],k=>{
 const s=sizes[k-1],A=3*s,B=2*s,q=5*s,w=[];let top=-1e99;for(let a=0;a<=q;a++){const v=ways(a,A)+ways(q-a,B);w.push(v);top=Math.max(top,v)}
 let Z=0,near=0;const p=w.map(v=>Math.exp(v-top));p.forEach((x,a)=>{Z+=x;if(Math.abs(a/q-.6)<=.05+1e-9)near+=x})
 plotChart('#smBlocksPlot',[['likelihood',p.map((x,a)=>[100*a/q,x]),'red']],[0,100,0,1.05],'share of the energy in A (%)','relative',[])
 $('#smBlocksRead').innerHTML='With <b>'+commas(5*s)+' atoms</b> the share lies between 55% and 65% with the probability <b>'+(near/Z>.9995?'more than 99.9':round(100*near/Z,1))+'%</b>.'
})
// Oscillator
const cap=t=>{const x=1/t;return x>60?0:x*x*Math.exp(x)/(Math.exp(x)-1)**2}
sliders('#smFreeze',[['Temperature, in units of ħω/k<sub>B</sub>',.05,2,.05,1]],t=>{
 const pts=[];for(let i=1;i<=300;i++)pts.push([2*i/300,cap(2*i/300)])
 plotChart('#smFreezePlot',[['quantum',pts,'red'],['classical',[[0,1],[2,1]],'ink']],[0,2,0,1.2],'temperature','heat capacity (classical = 1)',[[t,cap(t),'','red']])
 const r=Math.exp(-1/t);let g='';for(let n=0;n<6;n++){const p=(1-r)*r**n,x=60+90*n;g+='<rect x="'+x+'" y="'+(125-100*p).toFixed(1)+'" width="56" height="'+Math.max(1,100*p).toFixed(1)+'" fill="var(--pos)"/>'+svgTag(x+28,152,'n = '+n,'muted','middle')}
 $('#smFreezeBars').innerHTML=g+svgSeg(40,125,600,125,'muted',2)
 $('#smFreezeRead').innerHTML='The oscillator is in its lowest state with the probability <b>'+round(100*(1-r),1)+'%</b>. Its heat capacity is <b>'+round(cap(t),3)+' k<sub>B</sub></b>, and the classical value is 1.'
})
// Planck, x = hν/kT
sliders('#smPlanck',[['Temperature (K)',1000,10000,100,3000]],T=>{
 const f=nu=>{const x=47.99243*nu/T;return x<1e-9?0:nu**3/(Math.exp(x)-1)},pk=2.821439*T/47.99243,M=f(pk),a=[],b=[]
 for(let i=0;i<=500;i++){const nu=1500*i/500;a.push([nu,f(nu)/M]);b.push([nu,nu*nu*T/47.99243/M])}
 plotChart('#smPlanckPlot',[['Planck',a,'red'],['classical',b,'ink']],[0,1500,0,1.2],'frequency (10¹² Hz)','relative energy',[[pk,1,'','red']])
 $('#smPlanckRead').innerHTML='The highest point lies at <b>'+commas(pk)+' × 10¹² Hz</b>'+(pk<400?', in the infrared':pk<790?', in visible light':', in the ultraviolet')+'. The total energy is <b>'+round((T/3000)**4,2)+' times</b> that at 3,000 K. Visible light covers about 400 to 790.'
})
// Occupation
let kind=0,tt=.2;const names=['Fermions','Bosons','Classical particles'],occ=(e,k)=>k===2?Math.exp(-e/tt):1/(Math.exp(e/tt)+(k?-1:1))
function drawOcc(){
 const make=k=>{const p=[];for(let i=0;i<=600;i++){const e=-1+3*i/600;if(k===1&&e<=0)continue;p.push([e,occ(e,k)])}return p}
 const rows=[kind,...[0,1,2].filter(k=>k!==kind)].map((k,i)=>[['fermions','bosons','classical'][k],make(k),i?i===1?'ink':'muted':'red'])
 plotChart('#smOccPlot',rows,[-1,2,0,2],'energy above μ','particles per state')
 const a=occ(tt,kind),b=occ(4*tt,kind)
 $('#smOccRead').innerHTML='<b>'+names[kind]+'</b> at '+round(tt,2)+' units of temperature: a state one k<sub>B</sub>T above μ holds <b>'+round(a,3)+'</b> on average, and one 4 k<sub>B</sub>T above holds '+round(b,4)+'. '+(kind===0?'A state at μ is half full at any temperature.':kind===1?'Close to μ the number grows without limit.':'Far above μ all three rules agree.')
}
sliders('#smOcc',[['Temperature k<sub>B</sub>T',.02,1,.02,.2]],t=>{tt=t;drawOcc()})
bank('#smOccKind',names,k=>{kind=k;drawOcc()})
// Ising model on a 40 by 40 torus, single flips in order, with a repeatable generator
sliders('#smIsing',[['Temperature, in units of J/k<sub>B</sub>',1.5,4,.05,1.5]],T=>{
 const n=40,s=new Int8Array(n*n).fill(1),p4=Math.exp(-4/T),p8=Math.exp(-8/T);let r=12345,sum=0
 for(let k=0;k<300;k++){
  let m=0
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*n+j,h=s[a]*(s[((i+1)%n)*n+j]+s[((i+n-1)%n)*n+j]+s[i*n+(j+1)%n]+s[i*n+(j+n-1)%n]);let go=h<=0;if(!go){r=(Math.imul(r,1664525)+1013904223)>>>0;go=r/4294967296<(h===2?p4:p8)}if(go)s[a]=-s[a];m+=s[a]}
  if(k>=150)sum+=Math.abs(m)/(n*n)
 }
 let d='';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(s[i*n+j]>0)d+='M'+(170+7*j)+' '+(20+7*i)+'h7v7h-7z'
 $('#smIsingPlot').innerHTML='<rect x="169" y="19" width="282" height="282" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="'+d+'" fill="var(--red)"/>'
 const M=sum/150,ex=T<2.2692?(1-Math.sinh(2/T)**-4)**.125:0
 $('#smIsingRead').innerHTML='The average magnetization is <b>'+round(M,2)+'</b>. For an infinite grid the exact value is '+round(ex,2)+'. '+(T<2.2?'Most magnets agree.':T<2.4?'Patches of all sizes come and go.':'The common direction is lost, and what is left comes from the small size of the grid.')
})
practice('#smPractice',[
['A system has two states with an energy difference of 0.10 eV. At 300 K, by which factor is the lower one more likely?','times',47.9,.6,'Compute the difference divided by kT.','kT = 0.02585 eV, so the factor is e^3.868 = 47.9.'],
['Three energies 0, ε and 2ε have βε = 1. What is the partition function?','units',1.503,.003,'Add three Boltzmann factors.','1 + e⁻¹ + e⁻² = 1 + 0.368 + 0.135 = 1.503.'],
['How large is the heat capacity at constant volume of a classical gas whose molecules have 3 squares for flight, 3 for rotation and none for vibration? Give it for one molecule in units of the Boltzmann constant.','Boltzmann constants',3,.005,'Every square adds half a Boltzmann constant.','6 × ½ = 3.'],
['The average number of photons in a wave pattern is 1. How large is its ħω, in units of the thermal energy kT?','kT',.693,.003,'Solve 1/(e^x − 1) = 1.','e^x = 2, so x = ln 2 = 0.693.'],
['A gas of bosons condenses at 400 nK. Which share of the atoms is in the lowest state at 100 nK, if they do not interact and move in a box?','%',87.5,.1,'Divide the temperature by the critical one, raise the ratio to the power 3/2 and subtract the result from 1.','(1/4) to the power 1.5 is 1/8, so 87.5%.']])
})();

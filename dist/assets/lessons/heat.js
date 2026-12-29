'use strict';
;(function(){
// Mixing. Energies in kJ, masses in grams.
const c=4.18e-3,melt=.334
function mix(ice,drink,warm,add){
 const spare=drink*c*warm,need=ice?add*melt:0
 if(spare<need)return {t:0,left:add-spare/melt,spare,melted:spare,heated:0}
 const t=(spare-need)/(c*(drink+add))
 return {t,left:0,spare,melted:need,heated:add*c*t}
}
let ice=true,cup=[300,25,100]
function pour(){
 const [m,t,a]=cup,r=mix(ice,m,t,a),full=m*c*t,k=full?540/full:0
 let x=40,g=svgTag(40,28,'Energy the drink could give up before it reaches 0 °C','muted')
 for(const [v,fill,line] of [[r.melted,'neg','neg'],[r.heated,'red','red'],[full-r.melted-r.heated,'soft','muted']]){
  if(v*k>.5)g+='<rect x="'+x.toFixed(1)+'" y="46" width="'+(v*k).toFixed(1)+'" height="48" fill="var(--'+fill+')" stroke="var(--'+line+')"/>'
  x+=Math.max(0,v*k)
 }
 g+=svgTag(40,120,'melts ice '+round(r.melted,1)+' kJ','neg')+svgTag(300,120,'warms what you added '+round(r.heated,1)+' kJ','red')+svgTag(40,150,'stays in the drink '+round(Math.max(0,full-r.melted-r.heated),1)+' kJ','muted')
 $('#heMixPlot').innerHTML=g
 $('#heMixRead').innerHTML='<b>Final temperature '+round(r.t,1)+' °C.</b> '+(r.left>.5?'About '+round(r.left,0)+' g of ice is left.':ice?'All the ice has melted.':'')
}
sliders('#heMix',[['Drink (g)',100,500,10,300],['Temperature of the drink (°C)',0,95,1,25],['Amount you add (g)',10,300,10,100]],(...v)=>{cup=v;pour()})
bank('#heMixKind',['Ice at 0 °C','Water at 0 °C'],i=>{ice=i===0;pour()})
// Entropy of a flow of 1,000 J.
sliders('#heFlow',[['Body that gives heat (°C)',-20,400,1,100],['Body that takes heat (°C)',-20,400,1,20]],(a,b)=>{
 const out=-1000/(a+273.15),into=1000/(b+273.15),sum=out+into
 $('#heFlowRead').innerHTML='1,000 J leave: '+round(out,3).replace('-','−')+' J/K. They arrive: +'+round(into,3)+' J/K. <b>Total '+(sum>0?'+':'')+round(sum,3).replace('-','−')+' J/K.</b> '+(a>b?'This happens by itself.'+(a-b<=5?' It makes very little entropy, but heat crosses so small a difference slowly.':''):a===b?'No heat flows between equal temperatures. This is the limit that a reversible process approaches.':'The total would fall, so this never happens by itself.')
})
// Engines and heat pumps at the Carnot limit.
let machine=0,sides=[550,20]
function runMachine(){
 const [h,k]=sides.map(t=>t+273.15)
 if(h<=k){$('#heRunPlot').innerHTML=svgTag(310,120,'The hot side must be warmer than the cold side.','muted','middle');$('#heRunRead').textContent='Raise the upper temperature or lower the other one.';return}
 const eff=1-k/h,wide=machine===0,up=wide?100:100,work=wide?100*eff:100*eff,low=100-work
 const pipe=(x,y,w,hh,color)=>'<rect x="'+x+'" y="'+y.toFixed(1)+'" width="'+w+'" height="'+Math.max(1,hh).toFixed(1)+'" fill="var(--'+color+')"/>'
 let g='<rect x="20" y="70" width="110" height="110" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/>'+svgTag(75,120,'hot side','red','middle')+svgTag(75,145,sides[0]+' °C','red','middle')
 g+='<rect x="490" y="70" width="110" height="110" fill="var(--soft)" stroke="var(--neg)" stroke-width="2"/>'+svgTag(545,120,'cold side','neg','middle')+svgTag(545,145,sides[1]+' °C','neg','middle')
 g+='<circle cx="310" cy="125" r="44" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>'+svgTag(310,131,wide?'engine':'pump','ink','middle')
 g+=pipe(132,125-up*.3,132,up*.6,'red')+pipe(356,125-low*.3,132,low*.6,'neg')+pipe(310-work*.3,wide?171:22,(work*.6).toFixed(1),wide?34:57,'ink')
 g+=svgTag(198,82,'heat 100 kJ '+(wide?'→':'←'),'red','middle')+svgTag(422,82,'heat '+round(low,0)+' kJ '+(wide?'→':'←'),'neg','middle')
 g+=wide?svgTag(310,228,'work '+round(work,1)+' kJ ↓','ink','middle'):svgTag(310,16,'work '+round(work,1)+' kJ ↓','ink','middle')
 $('#heRunPlot').innerHTML=g
 $('#heRunRead').innerHTML=wide?'<b>At most '+round(100*eff,0)+'% of the heat can become work.</b> At least '+round(low,0)+' of every 100 kJ must go to the cold side.':'<b>Highest COP for heating: '+round(1/eff,1)+'.</b> Moving 100 kJ into the hot side needs at least '+round(work,1)+' kJ of work.'
}
sliders('#heRun',[['Hot side (°C)',10,1200,1,550],['Cold side (°C)',-30,60,1,20]],(...v)=>{sides=v;runMachine()})
bank('#heRunKind',['Heat engine','Heat pump'],i=>{
 machine=i
 for(const [n,v] of [[0,i?35:550],[1,i?0:20]]){const s=$('#heRunParam'+n);s.value=v;$('#heRunParam'+n+'Value').textContent=v;sides[n]=v}
 runMachine()
})
// Arrangements of molecules in two halves.
sliders('#heCount',[['Number of molecules',2,100,2,4]],n=>{
 const v=[1];for(let k=1;k<=n;k++)v.push(v[k-1]*(n-k+1)/k)
 const top=v[n/2],w=540/(n+1),all=2**n
 let g=svgTag(40,20,'arrangements','muted')+svgSeg(40,250,580,250,'ink',2)+svgTag(580,290,'molecules on the left','muted','end')
 v.forEach((q,k)=>{const h=205*q/top;g+='<rect x="'+(40+k*w+w*.1).toFixed(1)+'" y="'+(250-h).toFixed(1)+'" width="'+(w*.8).toFixed(1)+'" height="'+h.toFixed(1)+'" fill="var(--'+(k===n?'red':'neg')+')"/>'})
 const every=n<=12?1:n<=40?5:10
 for(let k=0;k<=n;k+=every)g+=svgTag((40+(k+.5)*w).toFixed(1),270,k,'muted','middle')
 $('#heCountPlot').innerHTML=g
 let near=0;v.forEach((q,k)=>{if(Math.abs(k-n/2)<=n/10)near+=q})
 const big=x=>x<1e7?commas(x):'about '+(x/10**Math.floor(Math.log10(x))).toFixed(1)+' × 10^'+Math.floor(Math.log10(x))
 $('#heCountRead').innerHTML='<b>All on the left: 1 arrangement of '+big(all)+'.</b> Between 40% and 60% on the left: '+round(100*near/all,1)+'% of all arrangements.'
})
})();

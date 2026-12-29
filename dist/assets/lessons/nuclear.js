'use strict';
;(function(){
 const time=s=>s<120?round(s,s<10?1:0)+' s':s<7200?round(s/60,0)+' minutes':s<172800?round(s/3600,1)+' hours':s<63e6?round(s/86400,s<864000?1:0)+' days':round(s/31557600,1)+' years'
 const big=n=>n>=1e12?round(n/1e12,1)+' trillion':n>=1e9?round(n/1e9,1)+' billion':n>=1e6?round(n/1e6,1)+' million':commas(n)
 const sup=n=>String(Math.round(n)).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]||(c==='-'?'⁻':'')).join('')
 const sci=v=>{const e=Math.floor(Math.log10(v)+1e-9);return round(v/10**e,1)+' × 10'+sup(e)}

 // Measured binding energy for each nucleon in MeV
 const bound=[[1,0],[2,1.112],[3,2.827],[4,7.074],[6,5.332],[7,5.606],[9,6.463],[12,7.680],[14,7.476],[16,7.976],[20,8.032],[24,8.261],[28,8.448],[32,8.493],[40,8.551],[48,8.723],[52,8.776],[56,8.790],[62,8.795],[64,8.736],[84,8.717],[90,8.710],[98,8.635],[120,8.505],[132,8.428],[138,8.393],[142,8.346],[152,8.244],[166,8.142],[184,8.005],[197,7.916],[208,7.867],[232,7.615],[235,7.591],[238,7.570]]
 // Each part: count, nucleons, binding energy for each nucleon, label
 const changes=[
  ['Join deuterium and tritium',[[1,2,1.1123,'H-2'],[1,3,2.8273,'H-3']],[[1,4,7.0739,'He-4']],'One loose neutron is left over.'],
  ['Join three helium nuclei',[[3,4,7.0739,'He-4']],[[1,12,7.6801,'C-12']],'Old stars make their carbon in this way.'],
  ['Split uranium-235',[[1,235,7.5909,'U-235']],[[1,141,8.3261,'Ba-141'],[1,92,8.5127,'Kr-92']],'The later decay of the pieces and the speed of the neutrons bring the total near 200 MeV.'],
  ['Split iron-56',[[1,56,8.7904,'Fe-56']],[[2,28,8.4477,'Si-28']],'You would have to pay for this.'],
  ['Join two silicon nuclei',[[2,28,8.4477,'Si-28']],[[1,56,8.6427,'Ni-56']],'This is close to the last step that still pays inside a massive star.']
 ]
 bank('#nkBindPick',changes.map(c=>c[0]),i=>{
  const [,from,to,more]=changes[i],sum=list=>list.reduce((s,[n,a,b])=>s+n*a*b,0),gain=sum(to)-sum(from)
  plotChart('#nkBind',[['MeV for each nucleon',bound,'ink']],[0,240,0,9.6],'Number of nucleons','Binding energy',from.map(([,a,b,n])=>[a,b,n,'neg']).concat(to.map(([,a,b,n])=>[a,b,n,'red'])))
  $('#nkBindRead').textContent='Before: '+round(sum(from),1)+' MeV of binding. After: '+round(sum(to),1)+' MeV. '+(gain>0?'The change releases '+round(gain,1)+' MeV. ':'The change costs '+round(-gain,1)+' MeV. ')+more
 })

 // Chain reaction
 sliders('#nkChainVars',[['Multiplication factor k',.95,1.05,.001,1.01],['Generations to follow',10,1000,10,500]],(k,n)=>{
  const end=1000*k**n,top=Math.max(1000,end),pts=Array.from({length:101},(_,i)=>[n*i/100,1000*k**(n*i/100)])
  plotChart('#nkChain',[['Fissions in each generation',pts,'red']],[0,n,0,top*1.08],'Generation','Starting from 1,000')
  $('#nkChainRead').textContent='k = '+round(k,3)+'. After '+commas(n)+' generations 1,000 fissions have become '+(end<.5?'none':big(end))+(k===1?'. The reaction is critical and steady.':k<1?'. The reaction is dying out.':', a factor of '+(end/1000<100?round(end/1000,1):big(end/1000))+'. At a ten-thousandth of a second for each generation this takes '+round(n*1e-4,3)+' s.')
 })

 // Slowing by elastic collisions
 const targets=[['Hydrogen',1,'Ordinary water. It slows neutrons fastest and swallows a few, so the fuel must be enriched.'],['Deuterium',2,'Heavy water. It takes a few more collisions and swallows hardly any neutrons, so natural uranium will do.'],['Carbon',12,'Graphite. It takes many more collisions, so the core must be large, but it swallows few neutrons and withstands great heat.'],['Sodium',23,'Used as a coolant in fast reactors, because it slows neutrons so little.'],['Uranium',238,'Useless as a moderator. The neutron would be swallowed long before it was slow.']]
 bank('#nkSlowPick',targets.map(t=>t[0]),i=>{
  const [name,A,text]=targets[i],a=((A-1)/(A+1))**2,xi=A===1?1:1+a*Math.log(a)/(1-a),n=Math.log(2e6/.025)/xi,limit=130
  plotChart('#nkSlow',[[name,Array.from({length:131},(_,j)=>[j,Math.max(-1.602,6.301-j*xi/Math.LN10)]),'red']],[0,limit,-2,7],'Collisions','Energy in eV, as a power of ten',n<=limit?[[n,-1.602,'Slow','ink']]:[])
  $('#nkSlowRead').textContent=name+': about '+commas(n)+' collisions on average from 2 million eV to 0.025 eV. In one head-on hit the neutron can lose up to '+round(100*(1-a),A>100?1:0)+'% of its energy. '+text
 })

 // One group of delayed neutrons. Shares: 650 pcm, decay 0.08 per second, prompt generation 20 microseconds.
 const beta=.0065,decay=.08,life=2e-5
 function kinetics(pcm){
  const r=pcm*1e-5,b=(beta-r)/life+decay,c=-decay*r/life,d=Math.sqrt(b*b-4*c),q=-.5*(b+(b>=0?1:-1)*d)
  let s1=q,s2=q?c/q:0
  if(s2>s1)[s1,s2]=[s2,s1]
  const slope=r/life,A=s1===s2?1:(slope-s2)/(s1-s2)
  return {s1,s2,at:t=>A*Math.exp(s1*t)+(1-A)*Math.exp(s2*t)}
 }
 sliders('#nkControlVars',[['Change of reactivity (pcm)',-600,800,10,100]],pcm=>{
  if(pcm>=600){
   const over=(pcm*1e-5-beta)/life
   $('#nkControl').innerHTML=svgTag(310,170,'Too fast to draw on this scale','red','middle')
   $('#nkControlRead').textContent=pcm<650?'Only '+(650-pcm)+' pcm below prompt critical. The power would multiply by e, about 2.7, every '+round(1/kinetics(pcm).s1,2)+' s. No reactor is allowed near this point.':pcm===650?'Exactly prompt critical. The delayed neutrons no longer hold the reaction back.':'Beyond prompt critical. Without feedback the power would multiply by e, about 2.7, every '+round(1000/over,1)+' thousandths of a second. No motor could respond.'
   return
  }
  const k=kinetics(pcm),end=k.at(60),top=Math.max(1.2,Math.min(end*1.05,50)),pts=Array.from({length:241},(_,i)=>{const t=60*(i/240)**2;return [t,k.at(t)]})
  plotChart('#nkControl',[['Power',pts,'red'],['Before',[[0,1],[60,1]],'neg']],[0,60,0,top],'Time (s)','Power compared with the start')
  $('#nkControlRead').textContent=(pcm===0?'Balanced. The power stays where it is.':'The power jumps at once to '+round(k.at(.5),2)+' times its value and is '+(end>=1000?big(end):round(end,2))+' times after a minute. '+(pcm>0?'In the long run it multiplies by e, about 2.7, every '+time(1/k.s1)+'. If all neutrons were prompt, this would take '+round(life/(pcm*1e-5)*1000,1)+' thousandths of a second.':'It goes on falling slowly, because delayed neutrons still arrive.'))
 })

 // Steady state: rods + fuel feedback + water feedback = 0
 sliders('#nkHeatVars',[['Reactivity added by moving the rods (pcm)',-1500,600,20,0],['Flow of water (% of normal)',50,120,5,100]],(rods,flow)=>{
  const f=flow/100,water0=17.5,fuel0=600,perPower=3*(fuel0+water0/f)+30*water0/f,zero=3*(fuel0+water0)+30*water0
  const P=Math.max(0,(zero+rods)/perPower),rise=35*P/f,Tin=290,out=Tin+rise,fuel=Tin+rise/2+fuel0*P
  $('#nkHeatRead').textContent=P===0?'The rods hold the reactor below criticality. The chain reaction stops and only decay heat remains.':'The reactor settles at '+round(100*P,0)+'% of its usual power. The water leaves at '+round(out,0)+' °C and the fuel averages '+round(fuel,0)+' °C. '+(out>=345?'At this pressure water boils at about 345 °C. The rods would be covered by steam and overheat. The protection system would have dropped the rods long before this.':P>1.1?'This is above the limit for the fuel. The protection system would drop the rods.':'The water is '+round(345-out,0)+' °C below its boiling point at this pressure.')
 })

 // Decay heat
 let core=3400
 const after=t=>.066*(t**-.2-(t+3.156e7)**-.2)
 let logTime=3.56
 function drawDecay(){
  const t=10**logTime,p=after(t),MW=core*p,kg=MW*1e6/(4186*70+2.257e6)
  plotChart('#nkDecay',[['Decay heat',Array.from({length:151},(_,i)=>[i*.05,100*after(10**(i*.05))]),'red']],[0,7.5,0,7],'Time in seconds, as a power of ten','Share of full power (%)',[[logTime,100*p,time(t),'ink']])
  $('#nkDecayRead').textContent=time(t)+' after shutdown a reactor of '+commas(core)+' MW of heat still makes '+round(100*p,2)+'%, which is '+(MW>=1?round(MW,1)+' MW':round(MW*1000,1)+' kW')+'. To carry that away by boiling takes '+(kg*60>=10?commas(kg*60):round(kg*60,2))+' kg of water a minute.'
 }
 sliders('#nkDecayVars',[['Time since shutdown, as a power of ten of 1 s',0,7.5,.02,3.56]],v=>{logTime=v;drawDecay()})
 bank('#nkDecayPick',['Large station, 3,400 MW','Micro-reactor, 3 MW'],i=>{core=[3400,3][i];drawDecay()})

 // Reactor families
 const plants=[
  ['Pressurized water','Uranium at 3 to 5%','Ordinary water','Ordinary water, kept liquid','155 bar','About 325 °C','If the water is lost, the chain reaction stops, but decay heat must still be removed. The commonest kind by far.',1,1],
  ['Boiling water','Uranium at 3 to 5%','Ordinary water','Ordinary water that boils in the core','About 70 bar','About 285 °C','One loop fewer. Steam from the core drives the turbine directly.',1,0],
  ['Heavy water','Natural uranium','Heavy water in a cool tank','Heavy water in separate tubes','About 100 bar','About 310 °C','No enrichment, and fuel can be changed while it runs. Heavy water is expensive.',1,1],
  ['Gas-cooled, high temperature','Coated uranium grains in graphite','Graphite','Helium gas','About 70 bar','750 °C and more','The graphite warms slowly and the coated grains withstand great heat. The core is large for its power.',1,1],
  ['Sodium-cooled fast','Plutonium and uranium oxides','None','Liquid sodium','Near normal pressure','About 550 °C','It can make more fuel than it uses. Sodium burns in air, so a second sodium loop separates the core from the water.',0,2],
  ['Molten salt','Uranium or plutonium dissolved in salt, with thorium','Graphite, or none','The fuel salt itself','Near normal pressure','About 650 °C','The salt expands when hot and can drain into safe tanks. Corrosion and repairs are the difficulty.',1,1],
  ['Micro-reactor with heat pipes','Uranium at up to 20%','Often a metal hydride, or none','Sodium or potassium in sealed pipes','Near normal pressure','600 to 800 °C','No pumps in the core. Drums at the side control it. It needs rich fuel because many neutrons escape.',0,3]
 ]
 bank('#nkPlantPick',plants.map(p=>p[0]),i=>{
  const [name,fuel,slows,carries,pressure,hot,text,moderated,loops]=plants[i]
  let g='<rect x="30" y="50" width="130" height="150" rx="14" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'
  if(moderated&&i!==1&&i!==0)g+='<rect x="42" y="64" width="106" height="122" rx="6" fill="var(--line)"/>'
  if(i===5)g+='<rect x="46" y="70" width="98" height="110" rx="6" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/>'+svgTag(95,130,'fuel salt','red','middle')
  else if(i===3)for(let y=0;y<5;y++)for(let x=0;x<5;x++)g+='<circle cx="'+(56+x*20)+'" cy="'+(78+y*23)+'" r="7" fill="var(--red)"/>'
  else for(let x=0;x<6;x++)g+='<rect x="'+(50+x*16)+'" y="74" width="8" height="102" rx="2" fill="var(--red)"/>'
  if(i===1)for(const [x,y] of [[62,64],[92,58],[122,66],[78,60],[110,60]])g+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="none" stroke="var(--neg)" stroke-width="2"/>'
  if(loops===3)for(let k=0;k<4;k++)g+=svgSeg(150,84+k*28,290,84+k*28,'neg',5)
  else g+='<path d="M160 80H290V170H160" fill="none" stroke="var(--neg)" stroke-width="6"/>'
  let x=290
  if(loops===0)g+='<path d="M290 80H410V104" fill="none" stroke="var(--neg)" stroke-width="6"/><path d="M290 170H410V150" fill="none" stroke="var(--neg)" stroke-width="6"/>'
  else{
   if(loops===2){g+='<rect x="262" y="72" width="34" height="106" rx="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/><path d="M296 90H348V160H296" fill="none" stroke="var(--neg)" stroke-width="4" stroke-dasharray="7 4"/>';x=348}
   g+='<rect x="'+(x-22)+'" y="66" width="52" height="118" rx="8" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/><path d="M'+(x+30)+' 84H410V104M'+(x+30)+' 168H410V150" fill="none" stroke="var(--muted)" stroke-width="5"/>'+svgTag(x+4,208,loops===3?'heat exchanger':'steam generator','ink','middle')
  }
  g+='<path d="M388 112L452 92V162L388 142Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'+svgSeg(452,127,500,127,'ink',5)+'<circle cx="528" cy="127" r="28" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'+svgTag(528,133,'G','ink','middle')+svgTag(424,240,'turbine','ink','middle')+svgTag(528,178,'generator','ink','middle')+svgTag(95,228,'core','ink','middle')
  $('#nkPlant').innerHTML=g+svgTag(30,30,name,'red')
  $('#nkPlantFacts').innerHTML='<table><tbody>'+[['Fuel',fuel],['Slows the neutrons',slows],['Carries the heat',carries],['Pressure of the coolant',pressure],['Temperature at the outlet',hot]].map(r=>'<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td></tr>').join('')+'</tbody></table>'
  $('#nkPlantRead').textContent=text
 })

 // Fuel for a small reactor
 sliders('#nkMicroVars',[['Electricity (MW)',.1,10,.1,1],['Share of heat turned into electricity (%)',20,45,1,33],['Years between refueling',1,20,1,5],['Burnup (megawatt-days for each kilogram)',5,120,5,40]],(MW,eff,years,burn)=>{
  const heat=MW/eff*100,days=years*365.25,kg=heat*days/burn,split=heat*days*8.64e10/8.2e13,litres=MW*1000*days*24/4
  $('#nkMicroRead').textContent='The core makes '+round(heat,1)+' MW of heat. In '+years+(years===1?' year':' years')+' it needs about '+commas(kg)+' kg of uranium, of which only '+round(split,1)+' kg are actually split. Diesel generators would burn '+big(litres)+' liters for the same electricity. Just after shutdown the decay heat is about '+(heat*.06>=1?round(heat*.06,1)+' MW':commas(heat*60)+' kW')+'.'
 })

 // Chains of beta decays after a single dose of neutrons
 const chains=[['Uranium to plutonium','Np-239','Pu-239',2.356,23.5/1440,20],['Thorium to uranium-233','Pa-233','U-233',26.97,21.8/1440,200]]
 let made=0
 function drawBreed(day){
  const [,mid,end,half,first,span]=chains[made],a=Math.LN2/first,b=Math.LN2/half
  const middle=t=>a/(a-b)*(Math.exp(-b*t)-Math.exp(-a*t)),last=t=>1-Math.exp(-a*t)-middle(t)
  const pts=f=>Array.from({length:161},(_,i)=>{const t=span*(i/160)**2;return [t,100*f(t)]})
  plotChart('#nkBreed',[[mid,pts(middle),'neg'],[end,pts(last),'red']],[0,span,0,105],'Days after the neutrons were caught','Share of the nuclei (%)',[[day,100*last(day),'','red'],[day,100*middle(day),'','neg']])
  $('#nkBreedRead').textContent='After '+round(day,1)+' days, '+round(100*middle(day),1)+'% are '+mid+' and '+round(100*last(day),1)+'% have become '+end+'. The half-life of '+mid+' is '+round(half,1)+' days.'+(made?' That is long enough for many of them to catch a second neutron and be lost, unless they are moved out of the core.':' The change is almost complete within two weeks.')
 }
 bank('#nkBreedPick',chains.map(c=>c[0]),i=>{made=i;const span=chains[i][5];sliders('#nkBreedVars',[['Time (days)',0,span,span/100,i?27:2.4]],drawBreed)})

 // Waste
 const left=[['Iodine-131',8.02/365.25],['Cesium-137',30.1],['Americium-241',432],['Plutonium-239',24110],['Iodine-129',16e6]]
 sliders('#nkWasteVars',[['Time, as a power of ten of 1 year',-1.5,7,.05,2.5]],p=>{
  const years=10**p,rows=left.map(([n,h])=>[n,h,.5**(years/h)])
  $('#nkWaste').innerHTML=rows.map(([n,h,s],i)=>{const y=30+i*54;return svgTag(12,y+12,n)+'<rect x="190" y="'+(y-8)+'" width="320" height="28" rx="4" fill="var(--soft)" stroke="var(--line)"/><rect x="190" y="'+(y-8)+'" width="'+(320*s).toFixed(1)+'" height="28" rx="4" fill="var(--'+(i<2?'red':'neg')+')"/>'+svgTag(520,y+12,s<.0001?'none':s<.01?'under 1%':round(100*s,0)+'%','muted')}).join('')
  const span=years<1?round(years*365.25,0)+' days':years<1e6?commas(years)+(Math.round(years)===1?' year':' years'):round(years/1e6,1)+' million years'
  $('#nkWasteRead').textContent='After '+span+': '+rows.map(([n,,s])=>n+' '+(s<.0001?'gone':round(100*s,s<.01?2:0)+'%')).join(', ')+'. The bars show what is left of each, not how much there was. Half-lives run from 8 days to 16 million years.'
 })

 // Reaction rates after Bosch and Hale (1992), in cubic meters per second for temperatures in keV
 const fits={
  DT:[34.3827,1124656,1.17302e-9,1.51361e-2,7.51886e-2,4.60643e-3,1.35e-2,-1.0675e-4,1.366e-5],
  DDn:[31.397,937814,5.4336e-12,5.85778e-3,7.68222e-3,0,-2.964e-6,0,0],
  DDp:[31.397,937814,5.65718e-12,3.41267e-3,1.99167e-3,0,1.0506e-5,0,0],
  DHe:[68.7508,1124572,5.51036e-10,6.41918e-3,-2.02896e-3,-1.9108e-5,1.35776e-4,0,0]
 }
 function rate(k,T){
  const [G,m,a,b,c,d,e,f,g]=fits[k],th=T/(1-T*(b+T*(d+T*f))/(1+T*(c+T*(e+T*g)))),xi=Math.cbrt(G*G/(4*th))
  return a*th*Math.sqrt(xi/(m*T*T*T))*Math.exp(-3*xi)*1e-6
 }
 const DD=T=>rate('DDn',T)+rate('DDp',T)
 sliders('#nkFuseVars',[['Temperature (keV)',2,100,1,15]],T=>{
  const line=f=>Array.from({length:101},(_,i)=>{const p=.3+1.7*i/100;return [p,Math.log10(f(10**p))]}),x=Math.log10(T)
  plotChart('#nkFuse',[['D + T',line(t=>rate('DT',t)),'red'],['D + D',line(DD),'neg'],['D + He-3',line(t=>rate('DHe',t)),'ink']],[.3,2,-28,-20.5],'Temperature in keV, as a power of ten','Rate, as a power of ten',[[x,Math.log10(rate('DT',T)),'','red'],[x,Math.log10(DD(T)),'','neg'],[x,Math.log10(rate('DHe',T)),'','ink']])
  const dt=rate('DT',T)
  $('#nkFuseRead').textContent=T+' keV is about '+commas(T*11.604)+' million degrees. Deuterium and tritium react '+commas(dt/DD(T))+' times as readily as deuterium with itself and '+commas(dt/rate('DHe',T))+' times as readily as deuterium with helium-3. '+(T<5?'Everything is slow here.':T>60?'The best temperature for deuterium and tritium has been passed, and the others begin to catch up.':'')
 })

 // Uniform plasma, half deuterium and half tritium
 const eV=1.602e-19,cases=[['A large tokamak',1,10,3],['A small high-field tokamak',3,12,.9],['An experiment of the 1990s',.4,20,.8]]
 function balance(n20,T,tau){
  const n=n20*1e20,alpha=n*n/4*rate('DT',T)*3.52e6*eV,lost=3*n*T*1e3*eV/tau+5.35e-37*n*n*Math.sqrt(T),fusion=alpha*5
  return {alpha,lost,fusion,need:lost-alpha,Q:lost>alpha?fusion/(lost-alpha):Infinity,triple:n*T*tau}
 }
 bank('#nkLawPick',cases.map(c=>c[0]),i=>{
  const [,n,T,tau]=cases[i]
  sliders('#nkLawVars',[['Density (10²⁰ for each cubic meter)',.2,10,.1,n],['Temperature (keV)',3,40,1,T],['Confinement time (s)',.1,8,.1,tau]],(n,T,tau)=>{
   const b=balance(n,T,tau)
   $('#nkLawRead').textContent='Triple product '+sci(b.triple)+' keV·s/m³. Each cubic meter makes '+(b.fusion>=1e6?round(b.fusion/1e6,2)+' MW':round(b.fusion/1e3,0)+' kW')+' of fusion power. Its helium supplies '+round(b.alpha/1e3,0)+' kW and the losses are '+round(b.lost/1e3,0)+' kW. '+(b.Q===Infinity?'Ignition. The heaters can be switched off.':'The heaters must add '+round(b.need/1e3,0)+' kW, so Q = '+(b.Q<.1?round(b.Q,3):round(b.Q,b.Q<10?2:0))+'.')
  })
 })

 // Circles in a magnetic field
 const spins=[['Deuterium nucleus',3.344e-27,1],['Helium from fusion, 3,500 keV',6.645e-27,2],['Electron',9.109e-31,1]]
 bank('#nkSpinPick',spins.map(s=>s[0]),i=>sliders('#nkSpinVars',[['Magnetic field (tesla)',0,20,.1,5.3],['Temperature (keV)',1,40,1,10]],(B,T)=>{
  const [,m,q]=spins[i],E=(i===1?3500:T)*1e3*eV,c=2.998e8,mc2=m*c*c,p=Math.sqrt(E*(E+2*mc2))/c,v=p*c*c/(E+mc2),r=p/(q*eV*B)
  $('#nkSpinRead').textContent='It moves at about '+commas(v/1000)+' km per second. '+(B===0?'With no field it flies straight and reaches a wall 2 m away in '+round(2/v*1e6,2)+' millionths of a second.':'In a field of '+round(B,1)+' tesla it circles with a radius of '+(r>=.01?round(r*100,1)+' cm':r>=.001?round(r*1000,1)+' mm':round(r*1000,3)+' mm')+'. A wall 2 m away is '+commas(2/r)+' times as far.')+(i===1?' The energy comes from the reaction and does not depend on the temperature.':'')
 }))

 // Ways to confine a plasma
 const traps=[
  ['Tokamak','Magnet coils stand around a ring-shaped chamber. A current in the plasma adds the twist. It holds heat very well, but the current must be driven and can break down.'],
  ['Stellarator','The coils themselves are twisted, and so is the plasma. No current is needed inside, so it can run without a break. The coils are hard to make.'],
  ['Laser capsule','Beams or X-rays blast the surface of a tiny capsule outward and drive the rest inward. It fuses before it can fly apart. A plant would have to repeat this many times a second.'],
  ['Mirror','A straight tube with stronger fields at the ends, where the lines crowd together. Most particles are turned back there. Those that move straight along the line escape.']
 ]
 bank('#nkTrapPick',traps.map(t=>t[0]),i=>{
  let g=''
  if(i===0){
   g+='<ellipse cx="310" cy="130" rx="200" ry="78" fill="none" stroke="var(--tint)" stroke-width="52"/><ellipse cx="310" cy="130" rx="200" ry="78" fill="none" stroke="var(--red)" stroke-width="26" opacity=".55"/>'
   for(let k=0;k<12;k++){const a=k*Math.PI/6+.26,x=310+200*Math.cos(a),y=130+78*Math.sin(a);g+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+(8+18*Math.abs(Math.cos(a))).toFixed(1)+'" ry="34" fill="none" stroke="var(--ink)" stroke-width="4"/>'}
   g+=svgArrow(250,130,370,130,'red',4)+svgTag(310,116,'current','red','middle')
  }
  if(i===1){
   const ring=(s,c,w,o)=>{let d='';for(let k=0;k<=240;k++){const a=2*Math.PI*k/240,q=1+.09*Math.sin(5*a)*s;d+=(k?'L':'M')+(310+205*q*Math.cos(a)).toFixed(1)+' '+(130+78*q*Math.sin(a)+7*Math.cos(5*a)).toFixed(1)}return '<path d="'+d+'Z" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" opacity="'+o+'"/>'}
   g+=ring(1,'tint',50,1)+ring(1,'red',24,.55)
   for(let k=0;k<15;k++){const a=k*2*Math.PI/15,x=310+205*Math.cos(a),y=130+78*Math.sin(a),t=(k%3-1)*24;g+='<path transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+t+')" d="M0 -36C26 -30 8 -8 20 6S8 38 0 36C-26 30 -8 8 -20 -6S-8 -38 0 -36Z" fill="none" stroke="var(--ink)" stroke-width="3.5"/>'}
  }
  if(i===2){
   for(let k=0;k<12;k++){const a=k*Math.PI/6;g+=svgArrow(310+120*Math.cos(a),130+120*Math.sin(a),310+58*Math.cos(a),130+58*Math.sin(a),'neg',4)}
   g+='<circle cx="310" cy="130" r="46" fill="var(--soft)" stroke="var(--ink)" stroke-width="5"/><circle cx="310" cy="130" r="38" fill="none" stroke="var(--red)" stroke-width="7"/><circle cx="310" cy="130" r="8" fill="var(--red)"/>'+svgTag(450,110,'Beams or X-rays','neg')+svgTag(450,136,'Red: frozen fuel','red')+svgTag(450,162,'About 2 mm across','muted')
  }
  if(i===3){
   for(const s of [-1,-.5,0,.5,1])g+='<path d="M40 '+(130+s*22)+'C120 '+(130+s*22)+' 150 '+(130+s*78)+' 310 '+(130+s*78)+'S500 '+(130+s*22)+' 580 '+(130+s*22)+'" fill="none" stroke="var(--neg)" stroke-width="2.5"/>'
   g+='<ellipse cx="310" cy="130" rx="150" ry="48" fill="var(--red)" opacity=".35"/>'
   for(const x of [80,540])g+='<rect x="'+(x-12)+'" y="66" width="24" height="42" fill="var(--ink)"/><rect x="'+(x-12)+'" y="152" width="24" height="42" fill="var(--ink)"/>'
   g+=svgTag(310,244,'Strong magnets at both ends','ink','middle')
  }
  $('#nkTrap').innerHTML=g
  $('#nkTrapRead').textContent=traps[i][0]+'. '+traps[i][1]
 })

 // From gain to electricity
 sliders('#nkGainVars',[['Gain, fusion energy over energy delivered',.5,200,.5,4],['Electricity that becomes delivered energy (%)',.5,60,.1,.7],['Heat that becomes electricity (%)',20,60,1,40]],(gain,driver,turbine)=>{
  const back=gain*driver/100*turbine/100,use=100/back
  $('#nkGainRead').textContent='For each 100 units of electricity put in, '+round(driver,1)+' reach the fuel, fusion releases '+round(gain*driver,1)+' units of heat and the turbine returns '+round(100*back,1)+' units of electricity. '+(back<1?'The plant would consume more than it makes. At this efficiency it needs a gain of '+commas(Math.ceil(1e4/driver/turbine))+' only to break even.':use>50?'It makes a little more than it uses, but '+round(use,0)+'% of its output runs the plant itself.':'About '+round(use,0)+'% of its output runs the plant, and the rest can be sold.')
 })

 practice('#nkPractice',[
  ['Uranium-233 has 92 protons. How many neutrons does it have?','neutrons',141,.01,'Subtract the protons from the total number of nucleons.','233 − 92 = 141.'],
  ['Of 400 g of an isotope with a half-life of 12 years, how much is left after 36 years?','grams',50,.1,'36 years are three half-lives.','400 → 200 → 100 → 50.'],
  ['A generation has 1,000 fissions and k = 1.1. How many fissions are in the third generation after it?','fissions',1331,1,'Multiply by 1.1 three times.','1,000 × 1.1 × 1.1 × 1.1 = 1,331.'],
  ['A subcritical core has k = 0.95. By what factor does it multiply its neutron source?','times',20,.1,'Use 1 / (1 − k).','1 / 0.05 = 20.'],
  ['A reactor of 2,000 MW of heat still makes 1% a few hours after shutdown. How much heat must be removed?','MW',20,.1,'Take 1% of 2,000.','2,000 × 0.01 = 20 MW, enough to heat thousands of homes.'],
  ['A plasma has n = 2 × 10²⁰ for each cubic meter and T = 15 keV. What confinement time reaches a triple product of 3 × 10²¹?','seconds',1,.01,'Divide the triple product by n and by T.','3 × 10²¹ / (2 × 10²⁰ × 15) = 1.'],
  ['A plasma is heated with 25 MW and produces 100 MW of fusion power. What is Q?','no unit',4,.01,'Divide the fusion power by the heating power.','100 / 25 = 4.']
 ])
})();

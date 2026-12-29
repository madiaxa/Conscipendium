'use strict';
;(function(){
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const label=(x,y,s,c='ink',a='start')=>'<text x="'+x+'" y="'+y+'" font-size="16" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
 const many=n=>Math.round(n).toLocaleString('en-US')

 // Planck's law, per meter of wavelength, and the eye's daylight sensitivity.
 const h=6.626e-34,c0=2.998e8,kB=1.381e-23,sb=5.67e-8
 const planck=(nm,T)=>{const l=nm*1e-9;return 2*Math.PI*h*c0*c0/l**5/(Math.exp(h*c0/(l*kB*T))-1)}
 const eye=nm=>1.019*Math.exp(-285.4*(nm/1000-.559)**2)
 function radiator(T){
  let seen=0,lumens=0
  for(let nm=380;nm<=780;nm+=2){
   const p=planck(nm,T)*2e-9
   if(nm>=400&&nm<=700)seen+=p*(nm===400||nm===700?.5:1)
   lumens+=683*eye(nm)*p
  }
  const all=sb*T**4
  return {seen:seen/all,efficacy:lumens/all}
 }

 // Approximate screen color of one wavelength.
 function hue(nm){
  let r=0,g=0,b=0
  if(nm<380||nm>750)return null
  if(nm<440){r=(440-nm)/60;b=1}else if(nm<490){g=(nm-440)/50;b=1}else if(nm<510){g=1;b=(510-nm)/20}
  else if(nm<580){r=(nm-510)/70;g=1}else if(nm<645){r=1;g=(645-nm)/65}else r=1
  const fade=nm<420?.35+.65*(nm-380)/40:nm>700?.35+.65*(750-nm)/50:1
  return 'rgb('+[r,g,b].map(v=>Math.round(255*(v*fade)**.8)).join(',')+')'
 }

 sliders('#ltHeatVars',[['Temperature (K)',800,6600,50,1900]],T=>{
  const X=nm=>40+nm*.18,peak=2.898e6/T,top=planck(peak,T),r=radiator(T)
  let g=''
  for(let nm=400;nm<700;nm+=10)g+='<rect x="'+X(nm).toFixed(1)+'" y="40" width="2.2" height="210" fill="'+hue(nm)+'" opacity=".55"/>'
  g+=line(40,250,600,250,'muted',1.5)
  const pts=Array.from({length:151},(_,i)=>100+i*20)
  g+='<polyline fill="none" stroke="var(--ink)" stroke-width="3" points="'+pts.map(nm=>X(nm).toFixed(1)+','+(250-195*planck(nm,T)/top).toFixed(1)).join(' ')+'"/>'
  for(const nm of [500,1000,1500,2000,2500,3000])g+=line(X(nm),250,X(nm),256)+label(X(nm),276,nm,'muted','middle')
  g+=label(40,24,'Strength at each wavelength')+label(600,304,'Wavelength (nm)','muted','end')
  $('#ltHeat').innerHTML=g
  const pct=100*r.seen
  $('#ltHeatRead').textContent='Strongest at '+many(peak)+' nm, '+(peak>700?'in the infrared':peak<400?'in the ultraviolet':'in the visible range')+'. Between 400 and 700 nm lies '+(pct<.01?'less than 0.01':round(pct,pct<1?2:1))+'% of the radiated energy. Efficacy '+round(r.efficacy,r.efficacy<1?2:1)+' lumens per watt. Each curve is drawn to the same height. The true height rises steeply with temperature.'
 })

 const parts=[
  ['Filament','A coiled coil of tungsten wire. Almost all of the lamp’s resistance is here, so almost all of the heat is too. It runs near 2,500 °C.'],
  ['Gas','Argon with a little nitrogen. It cannot burn the tungsten, and it knocks many escaping atoms back. It also carries away some heat.'],
  ['Glass','Keeps oxygen out. In an old bulb a gray film of evaporated tungsten collects on the inside.'],
  ['Lead wires','Carry current to and from the filament. They are thick, so they stay far cooler. The part sealed in the glass is chosen to expand like glass.'],
  ['Base','The metal tip is one contact and the threaded side is the other. The current enters one and leaves by the other. Its direction reverses many times each second on household supply.']
 ]
 bank('#ltBulbPart',parts.map(p=>p[0]),i=>{
  const c=k=>k===i?'red':'muted',w=k=>k===i?4.5:2
  let coil='M262 128'
  for(let k=0;k<12;k++)coil+='c'+(-3)+' -20 11 -20 8 0'
  $('#ltBulb').innerHTML='<path d="M310 18c-68 0-112 46-112 102 0 48 36 66 52 104h120c16-38 52-56 52-104 0-56-44-102-112-102Z" fill="var(--'+(i===1?'tint':'paper')+')" stroke="var(--'+c(2)+')" stroke-width="'+w(2)+'"/>'
   +'<path d="M272 256V206L262 128M348 256V206L358 128" fill="none" stroke="var(--'+c(3)+')" stroke-width="'+w(3)+'"/><path d="M292 224V170L284 134M328 224V170L336 134M292 170H328" fill="none" stroke="var(--line)" stroke-width="3"/>'
   +'<path d="'+coil+'" fill="none" stroke="var(--'+c(0)+')" stroke-width="'+(i===0?3.5:2)+'"/>'
   +'<path d="M250 224H370V292L330 312H290L250 292Z" fill="var(--soft)" stroke="var(--'+c(4)+')" stroke-width="'+w(4)+'"/>'+[242,260,278].map(y=>line(250,y,370,y-6,c(4),w(4)>3?3:1.5)).join('')
   +label(440,60,parts[i][0],'red')
  $('#ltBulbRead').textContent=parts[i][1]
 })

 // Heat balance: V²/R(T) equals radiation from the coil. Coiling hides 40% of the surface.
 function filament(V,length,diameter){
  const area=Math.PI*diameter*diameter/4,skin=Math.PI*diameter*length
  const R=T=>5.65e-8*(T/300)**1.2*length/area
  let lo=300,hi=8000
  for(let i=0;i<60;i++){const T=(lo+hi)/2;if(V*V/R(T)>.6*.32*T/2800*sb*T**4*skin)lo=T;else hi=T}
  const P=V*V/R(lo)
  return {T:lo,P,hot:R(lo),cold:R(300),lumens:P*radiator(lo).efficacy,hours:1000*Math.exp(1.02e5*(1/lo-1/2750))}
 }
 sliders('#ltFilVars',[['Voltage (V)',40,150,1,120],['Uncoiled length (cm)',30,100,1,58],['Wire thickness (micrometers)',25,70,1,45]],(V,cm,um)=>{
  const f=filament(V,cm/100,um/1e6)
  if(f.T>3695){$('#ltFilRead').textContent='The balance would need '+many(f.T)+' K, but tungsten melts at about 3,695 K. This wire flashes and breaks. Make it longer or thinner, or lower the voltage.';return}
  $('#ltFilRead').textContent=many(f.T)+' K. '+round(f.P,1)+' W and about '+many(f.lumens)+' lumens, '+round(f.lumens/f.P,1)+' lumens per watt. Resistance '+many(f.hot)+' Ω hot and '+many(f.cold)+' Ω cold, so the first surge can reach '+round(f.hot/f.cold,0)+' times the normal current. Estimated life '+(f.hours>1e5?'over 100,000 hours. It is hardly glowing white.':f.hours<1?'under one hour.':many(f.hours)+' hours.')
 })

 sliders('#ltGapVars',[['Band gap (eV)',1.2,3.6,.01,1.9]],E=>{
  const nm=1240/E,color=hue(nm),up=170-E*36
  const name=nm>750?'infrared, as in a remote control':nm>620?'red':nm>590?'orange':nm>570?'yellow':nm>495?'green':nm>450?'blue':nm>=380?'violet':'ultraviolet'
  let g='<rect x="40" y="'+(up-34).toFixed(1)+'" width="250" height="34" fill="var(--soft)" stroke="var(--muted)"/><rect x="40" y="170" width="250" height="34" fill="var(--soft)" stroke="var(--muted)"/>'
  g+=label(50,(up-12).toFixed(1),'Upper band','muted')+label(50,193,'Lower band','muted')
  g+='<circle cx="220" cy="'+(up-14).toFixed(1)+'" r="8" fill="var(--neg)"/><circle cx="220" cy="186" r="8" fill="var(--paper)" stroke="var(--red)" stroke-width="2.5"/>'+line(220,(up-2).toFixed(1),220,174,'ink',2,'5 5')
  const ripple='M310 122'+' q'+(nm/60).toFixed(1)+' -26 '+(nm/30).toFixed(1)+' 0 t'+(nm/30).toFixed(1)+' 0'.repeat(1)+(' t'+(nm/30).toFixed(1)+' 0').repeat(Math.max(1,Math.floor(170/(nm/30))-2))
  g+='<path d="'+ripple+'" fill="none" stroke="'+(color||'var(--muted)')+'" stroke-width="4"'+(color?'':' stroke-dasharray="4 5"')+'/>'
  g+='<rect x="520" y="82" width="70" height="78" rx="8" fill="'+(color||'var(--paper)')+'" stroke="var(--ink)" stroke-width="2"/>'+label(555,184,many(nm)+' nm','ink','middle')+label(40,228,'Filled circle: electron. Open circle: hole.','muted')
  $('#ltGap').innerHTML=g
  $('#ltGapRead').textContent='1,240 / '+round(E,2)+' = '+many(nm)+' nm, '+name+'. '+(color?'':'Your eyes would see nothing. ')+'The LED needs roughly '+round(E,1)+' volts before it conducts well.'
 })

 const lamps=[['Filament',13,1000],['Halogen',18,2000],['Compact fluorescent',65,8000],['LED',100,15000]]
 sliders('#ltCostVars',[['Hours per day',.5,24,.5,4],['Price of electricity (cents per kWh)',5,50,1,18]],(hours,price)=>{
  $('#ltCost').innerHTML='<table><thead><tr><th>Lamp for 800 lumens</th><th>Power</th><th>Energy per year</th><th>Cost per year</th><th>Lamps in 10 years</th></tr></thead><tbody>'+lamps.map(([name,eff,life])=>{
   const watts=800/eff,kwh=watts*hours*365/1000
   return '<tr><td>'+name+'</td><td>'+round(watts,0)+' W</td><td>'+round(kwh,0)+' kWh</td><td>$'+round(kwh*price/100,2)+'</td><td>'+Math.ceil(hours*3650/life)+'</td></tr>'
  }).join('')+'</tbody></table><p class="note">Typical values: '+lamps.map(l=>(l[0]==='LED'?'LED':l[0].toLowerCase())+' '+l[1]+' lm/W and '+l[2].toLocaleString('en-US')+' h').join(', ')+'. Products vary.</p>'
 })

 const screen=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))
 sliders('#ltPixVars',[['Red crystal angle (°)',0,45,1,45],['Green crystal angle (°)',0,45,1,20],['Blue crystal angle (°)',0,45,1,0]],(...angles)=>{
  const pass=angles.map(a=>Math.sin(2*a*Math.PI/180)**2),leak=pass.map(p=>Math.max(p,.001)),color='rgb('+leak.map(screen).join(',')+')'
  let g=''
  angles.forEach((a,i)=>{
   const x=40+i*130,only=[0,0,0];only[i]=screen(leak[i])
   g+='<rect x="'+x+'" y="30" width="110" height="110" rx="6" fill="rgb('+only.join(',')+')" stroke="var(--ink)" stroke-width="1.5"/>'
   for(const dx of [28,55,82])for(const dy of [38,82]){
    const t=a*Math.PI/180,u=15*Math.sin(t),v=15*Math.cos(t)
    g+='<line x1="'+(x+dx-u).toFixed(1)+'" y1="'+(30+dy-8+v).toFixed(1)+'" x2="'+(x+dx+u).toFixed(1)+'" y2="'+(30+dy-8-v).toFixed(1)+'" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>'
   }
   g+=label(x+55,165,['Red','Green','Blue'][i],'ink','middle')+label(x+55,188,round(100*pass[i],0)+'% open','muted','middle')
  })
  g+='<rect x="450" y="30" width="130" height="110" rx="6" fill="'+color+'" stroke="var(--ink)" stroke-width="2"/>'+label(515,165,'From a distance','ink','middle')
  $('#ltPix').innerHTML=g
  $('#ltPixRead').textContent='The crystals pass '+pass.map(p=>round(50*p,1)+'%').join(', ')+' of the unpolarized light reaching each shutter. '+(pass.every(p=>p<.001)?'This is the darkest the pixel can go. The model lets one part in a thousand leak through.':'The eye blends three neighbors into one color.')
 })

 // A fixed scene keeps the four panels comparable.
 const stars=[[70,60,2.4],[128,170,2],[190,44,2],[236,120,3],[300,196,2],[340,70,2.4],[402,150,2],[560,206,2.6],[96,214,2],[590,48,2]]
 const panels=[
  ['LCD, one backlight','The lamp behind the whole picture is on, so the black sky is a raised gray. Power hardly depends on the picture.'],
  ['LCD, Mini-LED zones','Zones without stars go dark. Every zone containing something bright still leaks, which leaves a halo around it. Power follows the number of lit zones.'],
  ['OLED','Each black pixel is off. The stars stand on true black, and a mostly dark picture takes little power. Long use wears the brightest pixels first.'],
  ['Micro-LED','Each black pixel is off, as in OLED. The crystals can also shine brighter and wear more slowly. The difficulty is placing millions of them.']
 ]
 bank('#ltSkyType',panels.map(p=>p[0]),i=>{
  let g='<rect x="0" y="0" width="620" height="250" rx="8" fill="'+(i===0?'#2b2d33':'#000')+'"/>'
  let lit=0
  const things=stars.concat([[490,100,38]])
  if(i===1)for(let x=0;x<620;x+=62)for(let y=0;y<250;y+=50)if(things.some(([a,b,r])=>a+r>x&&a-r<x+62&&b+r>y&&b-r<y+50)){lit++;g+='<rect x="'+x+'" y="'+y+'" width="62" height="50" fill="#2b2d33"/>'}
  g+=things.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(i===3?'#fff':'#f1eee2')+'"/>').join('')
  $('#ltSky').innerHTML=g
  $('#ltSkyRead').textContent=panels[i][1]+(i===1?' Here '+lit+' of 50 zones are lit.':'')+' The gray is exaggerated so that you can see it on your own screen.'
 })

 sliders('#ltYieldVars',[['Successful transfers, 99% plus this many nines after the point',0,6,1,2],['Screen · 1 Full HD, 2 4K, 3 8K',1,3,1,2]],(nines,size)=>{
  const [name,w,hh]=[['Full HD',1920,1080],['4K',3840,2160],['8K',7680,4320]][size-1],n=w*hh*3,bad=n*10**(-2-nines)
  $('#ltYieldRead').textContent=name+' needs '+many(n)+' separate LEDs in three colors. With '+(nines?'99.'+'9'.repeat(nines):'99')+'% success, about '+(bad<10?round(bad,1):many(bad))+' are dead or missing on each screen. '+(bad>100?'Each must be found and repaired, which is slow and costly.':bad>1?'A repair step could handle this few.':'Most screens would come out perfect.')
 })

 practice('#ltPractice',[
  ['A star’s surface is at 4,830 K. At which wavelength does it radiate most strongly?','nanometers',600,2,'Divide 2,898,000 by the temperature.','2,898,000 / 4,830 = 600.'],
  ['A lamp draws 9 W and gives 810 lumens. What is its efficacy?','lumens per watt',90,.1,'Divide light by power.','810 / 9 = 90.'],
  ['A 230 V lamp has a hot resistance of 529 Ω. What power does it use?','watts',100,.2,'Use V²/R.','230² / 529 = 52,900 / 529 = 100.'],
  ['An LED’s crystal has a band gap of 2.48 eV. What wavelength does it emit?','nanometers',500,2,'Divide 1,240 by the energy.','1,240 / 2.48 = 500, a blue-green.'],
  ['An LCD shutter’s crystals stand at 15°. What percentage of the unpolarized light passes?','percent',12.5,.2,'Work out ½ × sin²(30°).','sin 30° = 0.5, its square is 0.25 and half of that is 0.125.'],
  ['A watch screen has 200,000 pixels of three LEDs each. If 1 transfer in 100,000 fails, how many faults do you expect?','LEDs',6,.01,'Count the LEDs first.','600,000 / 100,000 = 6.']
 ])
})();

'use strict';
;(function(){
const SUN=5772
const life=m=>10*m**-2.5 // billions of years
const years=g=>{const n=g*1e9,f=(v,u)=>(v>=100?commas(+v.toPrecision(2)):round(v,1))+' '+u;return n>=1e12?f(n/1e12,'trillion years'):n>=1e9?f(n/1e9,'billion years'):n>=1e6?f(n/1e6,'million years'):commas(+n.toPrecision(2))+' years'}
const big=v=>v>=1000?commas(+v.toPrecision(3)):v>=100?round(v,0):v>=1?round(v,1):String(+v.toPrecision(2))

// Parallax. The drawing keeps the baseline and moves the star.
sliders('#stShift',[['Distance of the star (parsecs)',1.3,100,.1,1.3]],d=>{
 const p=1/d,x=230+330*Math.log(d/1.3)/Math.log(100/1.3)
 $('#stShiftPlot').innerHTML='<ellipse cx="70" cy="115" rx="16" ry="70" fill="none" stroke="var(--line)" stroke-width="2"/><circle cx="70" cy="115" r="11" fill="var(--ink)"/>'+svgSeg(70,45,x,115,'neg',2.5)+svgSeg(70,185,x,115,'neg',2.5)+svgSeg(70,115,x,115,'line',2,'6 5')+'<circle cx="70" cy="45" r="7" fill="var(--neg)"/><circle cx="70" cy="185" r="7" fill="var(--neg)"/><circle cx="'+x.toFixed(1)+'" cy="115" r="9" fill="var(--red)"/>'+svgTag(20,24,'Earth in January','muted')+svgTag(20,222,'Earth in July','muted')+svgTag(92,108,'Sun','ink')+svgTag(x,88,'star','red','middle')
 $('#stShiftRead').innerHTML='<b>The parallax is '+round(p,3)+' arcseconds.</b> The star is '+round(d*3.2616,1)+' light-years away. A coin of 2.4 cm covers this angle at a distance of '+round(4.95*d,1)+' km.'
})

// Planck's law, scaled to its own highest point. Wavelengths are in nanometers.
const glow=(l,t)=>1/(l**5*(Math.exp(14387769/(l*t))-1))
const curve=t=>{const top=glow(2897772/t,t);return Array.from({length:156},(_,i)=>{const l=50+i*10;return [l,Math.min(1,glow(l,t)/top)]})}
// An approximate screen color for a glowing body.
function tint(t){
 const h=t/100,clip=v=>Math.round(Math.min(255,Math.max(0,v)))
 const r=h<=66?255:329.7*(h-60)**-.1332,g=h<=66?99.47*Math.log(h)-161.12:288.12*(h-60)**-.0755,b=h>=66?255:h<=19?0:138.52*Math.log(h-10)-305.04
 return 'rgb('+[r,g,b].map(clip).join(',')+')'
}
sliders('#stHeat',[['Surface temperature (K)',2500,30000,100,5800]],t=>{
 const peak=2898000/t,same=Math.abs(t-SUN)<60
 plotChart('#stHeatPlot',[['this star',curve(t),'red'],['Sun',curve(SUN),'neg']],[0,1600,0,1],'Wavelength (nanometers)','Strength')
 const X=l=>70+530*l/1600
 $('#stHeatPlot').innerHTML+='<rect x="'+X(380).toFixed(1)+'" y="60" width="'+(X(750)-X(380)).toFixed(1)+'" height="222" fill="var(--muted)" opacity=".14"/>'+svgTag(X(565),278,'visible','ink','middle')
 $('#stHeatDisk').innerHTML='<rect x="170" y="4" width="280" height="92" rx="8" fill="#14161a"/><circle cx="310" cy="50" r="36" fill="'+tint(t)+'"/>'
 $('#stHeatRead').innerHTML='<b>At '+commas(t)+' K the light is strongest at '+commas(peak)+' nanometers, '+(peak<380?'in the ultraviolet':peak>750?'in the infrared':'inside the visible range')+'.</b> '+(same?'This is close to the Sun.':'Each square meter shines '+big((t/SUN)**4)+' times as strongly as a square meter of the Sun.')+' The star looks '+(t<3500?'orange-red':t<4800?'orange':t<5500?'pale yellow':t<7500?'white':t<10500?'white with a trace of blue':'blue-white')+'.'
})

// Absorption lines in nanometers. The star holds hydrogen, sodium and calcium.
const lines={Hydrogen:[410.2,434,486.1,656.3],Sodium:[589,589.6],Helium:[447.1,501.6,587.6,667.8],Calcium:[393.4,396.8,422.7]}
const found=[...lines.Hydrogen,...lines.Sodium,...lines.Calcium],names=Object.keys(lines)
bank('#stLinesPick',names,i=>{
 const X=l=>25+570*(l-385)/300,own=lines[names[i]],hit=own.filter(l=>found.includes(l)),zoom=l=>330+(l-588.5)*85
 const band=(y,h,list,at,c)=>list.map(l=>'<path d="M'+at(l).toFixed(1)+' '+y+'v'+h+'" stroke="var(--'+c+')" stroke-width="3"/>').join('')
 const near=l=>l>586.5&&l<590.5
 let g=svgTag(25,20,'Light of the star','ink')+'<rect x="25" y="30" width="570" height="34" fill="var(--soft)" stroke="var(--line)"/>'+band(30,34,found,X,'ink')+svgTag(25,88,names[i],'red')+'<rect x="25" y="98" width="570" height="34" fill="var(--soft)" stroke="var(--line)"/>'+band(98,34,own,X,'red')
 g+=svgTag(25,178,'Close-up near 588','muted')+'<rect x="230" y="152" width="230" height="26" fill="var(--soft)" stroke="var(--line)"/>'+band(152,26,found.filter(near),zoom,'ink')+'<rect x="230" y="184" width="230" height="26" fill="var(--soft)" stroke="var(--line)"/>'+band(184,26,own.filter(near),zoom,'red')+svgTag(475,172,'star','ink')+svgTag(475,204,'element','red')
 $('#stLinesPlot').innerHTML=g
 $('#stLinesRead').innerHTML='<b>'+(hit.length===own.length?'All '+own.length+' lines of '+names[i].toLowerCase()+' appear in the star.':names[i]+' does not fit. '+hit.length+' of its '+own.length+' lines appear in the star.')+'</b> Its lines lie at '+own.map(l=>round(l,1)).join(', ')+' nanometers.'+(names[i]==='Helium'?' The line at 587.6 is close to the sodium line at 589.0 but not the same.':'')
})

// The Hertzsprung–Russell diagram. Hot stars stand on the left.
const HX=t=>75+525*Math.log(40000/t)/Math.log(40000/2400),HY=l=>355-31*(Math.log10(l)+4)
function chart(radii){
 let g=svgTag(12,20,'Luminosity (Sun = 1)','muted')+svgTag(600,412,'Temperature (K)','muted','end')
 for(const [e,name] of [[-4,'0.0001'],[-2,'0.01'],[0,'1'],[2,'100'],[4,'10,000'],[6,'10⁶']])g+=svgSeg(75,HY(10**e),600,HY(10**e),'line',1)+svgTag(68,HY(10**e)+5,name,'muted','end')
 for(const t of [40000,20000,10000,5000,2500])g+=svgSeg(HX(t),45,HX(t),355,'line',1)+svgTag(HX(t),380,commas(t),'muted',t===40000?'start':t===2500?'end':'middle')
 if(radii)for(const r of [.01,1,100]){
  const pts=Array.from({length:60},(_,i)=>{const t=40000*(2400/40000)**(i/59);return [HX(t),HY(r*r*(t/SUN)**4)]}).filter(p=>p[1]>=45&&p[1]<=355)
  g+='<path d="M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'" fill="none" stroke="var(--neg)" stroke-width="1.5" stroke-dasharray="7 6"/>'+svgTag(pts.at(-1)[0]-6,pts.at(-1)[1]-24,r+' R','neg','end')
 }
 return g
}
// The main sequence of the model: luminosity M^3.5, with a radius that grows a little more slowly than the mass of heavy stars.
const onBand=m=>{const l=m**3.5,r=m<1?m:m**.57;return [SUN*(l/(r*r))**.25,l]}
const bandPath=()=>'<path d="M'+Array.from({length:60},(_,i)=>.13*(25/.13)**(i/59)).map(m=>{const [t,l]=onBand(m);return HX(t).toFixed(1)+' '+HY(l).toFixed(1)}).join('L')+'" fill="none" stroke="var(--node)" stroke-width="20" stroke-linecap="round"/>'
const stars=[['Sun',5772,1],['Sirius A',9845,24.7],['Betelgeuse',3600,88300],['Rigel',12100,120000],['Sirius B',25400,.0245],['A red dwarf',3200,.005]]
let place={t:SUN,e:0,name:'Sun'}
function drawMap(){
 const {t,e,name}=place,l=10**e,r=Math.sqrt(l)*(SUN/t)**2,x=HX(t),y=HY(l)
 $('#stMapPlot').innerHTML=chart(false)+bandPath()+chart(true).slice(chart(false).length)+stars.map(([,T,L])=>'<circle cx="'+HX(T).toFixed(1)+'" cy="'+HY(L).toFixed(1)+'" r="5" fill="var(--muted)"/>').join('')+'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="9" fill="var(--red)" stroke="var(--paper)" stroke-width="2"/>'+svgTag(x+(x>420?-15:15),y+6,name||'your star','red',x>420?'end':'start')
 $('#stMapRead').innerHTML=(name==='Sun'?'<b>The Sun is the unit on both scales.</b> Its surface has 5,772 K, and its radius is 696,000 km. ':'<b>'+(name||'Your star')+' has '+big(r)+' times the radius of the Sun.</b> It has '+commas(+t.toPrecision(3))+' K and '+big(l)+' times the Sun’s luminosity. ')+(r>=100?'If it replaced the Sun, its surface would lie at '+big(r*.00465)+' times the distance of the Earth.':r<.05?'That is '+big(r*109.2)+' times the radius of the Earth.':r>10?'It is a giant.':'')
}
const mapT=range($('#stMap'),'stMapT','Surface temperature (K)',2500,38000,100,5800,v=>{place={t:v,e:place.e};drawMap()},commas)
const mapL=range($('#stMap'),'stMapL','Luminosity (Sun = 1)',-4,6,.05,0,v=>{place={t:place.t,e:v};drawMap()},v=>big(10**v))
bank('#stMapPick',stars.map(s=>s[0]),i=>{
 const [name,t,l]=stars[i];place={t,e:Math.log10(l),name}
 mapT.value=t;mapL.value=place.e;$('#stMapTValue').textContent=commas(t);$('#stMapLValue').textContent=big(l);drawMap()
})

// Three supplies of energy for the Sun, in years.
const watts=3.828e26,mass=1.988e30,second=3.156e7
const supplies=[['Coal',3e7*mass,'Burning coal'],['Slow shrinking',6.674e-11*mass**2/6.957e8,'Slow shrinking under gravity'],['Fusion',.0071*.1*mass*2.998e8**2,'Fusion of a tenth of the hydrogen']].map(([a,j,b])=>[a,j/watts/second,b])
bank('#stFuel',supplies.map(s=>s[0]),i=>{
 const X=y=>30+56*(Math.log10(y)-1),now=4.6e9
 let g=svgTag(30,22,'Lifetime in years','muted')
 supplies.forEach(([name,y],k)=>{const top=38+k*48;g+='<rect x="30" y="'+top+'" width="'+(X(y)-30).toFixed(1)+'" height="36" fill="var(--'+(k===i?'red':'soft')+')" stroke="var(--'+(k===i?'red':'neg')+')" stroke-width="2"/>'+svgTag(X(y)>300?42:X(y)+10,top+25,name,k===i&&X(y)>300?'paper':'ink')})
 g+=svgSeg(X(now),34,X(now),186,'ink',2,'6 5')+svgTag(X(now)-8,22,'needed','ink','end')
 for(const [e,n] of [[1,'10'],[3,'1,000'],[5,'100,000'],[7,'10⁷'],[9,'10⁹']])g+=svgTag(X(10**e),212,n,'muted',e===1?'start':'middle')
 const [,y,long]=supplies[i]
 $('#stFuelPlot').innerHTML=g
 $('#stFuelRead').innerHTML='<b>'+long+' would keep the Sun shining for about '+years(+(y/1e9).toPrecision(2))+'.</b> '+(y>now?'That is enough for the 4.6 billion years so far and more than five billion to come.':'The solar system is '+commas(+(now/y).toPrecision(2))+' times as old as that.')
})

// Mass and lifetime. The slider moves in equal factors.
range($('#stMass'),'stMassM','Mass (Sun = 1)',-1,1.6,.01,0,drawMass,v=>round(10**v,10**v<1?2:1))
function drawMass(v){
 const m=10**v,g0=life(m),X=q=>75+525*(Math.log10(q)+1)/2.6,Y=y=>300-41*(Math.log10(y)+3)
 let g=svgTag(12,20,'Lifetime (years)','muted')+svgTag(600,352,'Mass (Sun = 1)','muted','end')
 for(const [y,n] of [[.001,'10⁶'],[.01,'10⁷'],[.1,'10⁸'],[1,'10⁹'],[10,'10¹⁰'],[100,'10¹¹'],[1000,'10¹²']])g+=svgSeg(75,Y(y),600,Y(y),'line',1)+svgTag(68,Y(y)+5,n,'muted','end')
 for(const q of [.1,1,8,40])g+=svgSeg(X(q),35,X(q),300,'line',1)+svgTag(X(q),324,q,'muted',q===40?'end':q===.1?'start':'middle')
 g+=svgSeg(75,Y(13.8),600,Y(13.8),'neg',2,'9 5')+svgTag(596,Y(13.8)-8,'age of the universe','neg','end')+svgSeg(X(.1),Y(life(.1)),X(40),Y(life(40)),'red',3)+'<circle cx="'+X(m).toFixed(1)+'" cy="'+Y(g0).toFixed(1)+'" r="8" fill="var(--ink)"/>'
 $('#stMassPlot').innerHTML=g
 $('#stMassRead').innerHTML='<b>'+(Math.abs(m-1)<.005?'The Sun':'A star of '+round(m,m<1?2:1)+' solar masses')+' shines '+(Math.abs(m-1)<.005?'':'as '+big(m**3.5)+' Suns ')+'for about '+years(g0)+'.</b> '+(m<.25?'It slowly becomes a white dwarf of helium.':m<8?'It swells into a giant and leaves a white dwarf.':'Its center collapses. A neutron star or a black hole remains.')+(g0>13.8?' No star of this kind has reached its end yet.':'')
}
drawMass(0)

// A cluster of 120 stars. The masses follow a rule in which light stars are common.
const members=Array.from({length:120},(_,i)=>{const u=(i+.5)/120;return .4*(1-u*(1-(.4/18)**1.1))**(-1/1.1)})
const wobble=i=>((i*7919)%100)/100-.5
function cluster(age){
 const out={band:[],giants:[],dwarfs:[],gone:0}
 members.forEach((m,i)=>{const t=life(m);if(age<t)out.band.push([m,i]);else if(age<1.1*t)out.giants.push([m,i,(age-t)/(.1*t)]);else if(m<8)out.dwarfs.push([m,i,age-1.1*t]);else out.gone++})
 return out
}
range($('#stCluster'),'stClusterAge','Age of the cluster',-2.3,1.1,.01,-2,drawCluster,v=>years(+(10**v).toPrecision(2)))
function drawCluster(v){
 const age=10**v,c=cluster(age),end=(10/age)**.4,top=Math.max(...c.band.map(s=>s[0]))
 let g=chart(false)
 const dot=(t,l,r,fill,stroke)=>'<circle cx="'+Math.min(596,Math.max(79,HX(t))).toFixed(1)+'" cy="'+Math.min(351,Math.max(48,HY(l))).toFixed(1)+'" r="'+r+'" fill="var(--'+fill+')" stroke="var(--'+stroke+')" stroke-width="2.5"/>'
 for(const [m,i] of c.band){const [t,l]=onBand(m);g+=dot(t*(1+.05*wobble(i)),l*(1+.35*wobble(i+31)),4.5,'red','red')}
 for(const [m,i,f] of c.giants){const l=m**3.5;g+=dot(4900-900*f,Math.min(3e5,Math.max(40,l*3)*(1+4*f)),8,'paper','red')}
 for(const [m,i,old] of c.dwarfs){const t=Math.max(4500,28000*(1+old*18)**-.45);g+=dot(t*(1+.08*wobble(i)),.00012*(t/SUN)**4,2.5,'neg','neg')}
 if(c.band.length<120){const [t,l]=onBand(end);g+=svgTag(Math.min(430,HX(t)+16),Math.max(62,HY(l)-10),'turnoff','ink')}
 $('#stClusterPlot').innerHTML=g
 $('#stClusterRead').innerHTML='<b>After '+years(+age.toPrecision(2))+', stars above '+round(end,1)+' solar masses have left the band.</b> '+(c.band.length===120?'No star in this cluster is that heavy, so all 120 are still there.':'The heaviest one still on it has '+round(top,1)+'. The cluster holds '+c.band.length+' stars on the band, '+c.giants.length+(c.giants.length===1?' giant':' giants')+' and '+c.dwarfs.length+(c.dwarfs.length===1?' white dwarf':' white dwarfs')+'. '+c.gone+(c.gone===1?' star has':' stars have')+' exploded.')
}
drawCluster(-2)
})();

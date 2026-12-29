'use strict';
;(function(){
// BEGIN CORE
// Lengths are in meters. 0.95 allows for the ends and the insulation of a thin wire.
const wave=mhz=>300/mhz,both=mhz=>.95*wave(mhz)/2
// Share of the power that a half-wave dipole catches, compared with its best position. The station lies along y.
// turn is the angle between the wire and the direction of the station. tilt is measured from level.
function caught(turn,tilt,kind){
 const r=Math.PI/180,x=Math.sin(turn*r)*Math.cos(tilt*r),y=Math.cos(turn*r)*Math.cos(tilt*r),z=Math.sin(tilt*r)
 const s=1-y*y,f=s<1e-6?Math.PI/4:Math.cos(Math.PI/2*y)/s
 return f*f*(kind===0?x*x:kind===1?z*z:x*x+z*z)
}
// Radio horizon in kilometers, with the usual allowance for air that bends the wave.
const reach=(mast,own)=>4.12*(Math.sqrt(mast)+Math.sqrt(own))
// Inductance of a square coil in henries, from Neumann's formula for parallel sides.
const mu=4e-7*Math.PI,gap=.005,thin=.0004,strays=25e-12
const sides=(a,d)=>mu/2/Math.PI*(a*Math.asinh(a/d)-Math.hypot(a,d)+d)
const pair=(a,d)=>4*(sides(a,d)-sides(a,Math.hypot(a,d)))
function coil(a,n){
 let sum=n*4*(sides(a,thin)-sides(a,a))
 for(let k=1;k<n;k++)sum+=2*(n-k)*pair(a,k*gap)
 return sum
}
const rhythm=(l,c)=>1/(2*Math.PI*Math.sqrt(l*c))/1000
// Name, smallest and largest capacitance in farads.
const caps=[['Air, 365 pF',15e-12,365e-12],['Plastic, both halves, 200 pF',10e-12,200e-12]]
function span(cap,cm,n){
 const l=coil(cm/100,n),[,lo,hi]=caps[cap]
 return {low:rhythm(l,hi+strays),high:rhythm(l,lo+strays),micro:l*1e6,wire:4*cm/100*n+.6,wide:(n-1)*gap*100}
}
// A loop hears along its plane. The floor stands for what a real loop still picks up in its silent direction.
const loopHears=(plane,station)=>Math.max(.02,Math.abs(Math.cos((plane-station)*Math.PI/180)))
// END CORE

// 1. The length.
const service=f=>f<87.5?(f<=95&&f>=76?'In Japan this is part of the FM band.':'Few public stations use this frequency.'):f<=108?'This is in the FM band.':f<=137?'Aircraft use this range. In some countries you may not listen to them.':f>=162&&f<=163?'Weather stations in the United States and Canada are here.':'Ships, taxis and many other services share this range. Check what you may listen to.'
sliders('#antCutVars',[['Frequency (MHz)',76,170,.5,98]],f=>{
 const w=wave(f),b=both(f),k=140,x0=30,mid=x0+k*w/4,arm=k*b/2
 let path='';for(let i=0;i<=80;i++)path+=(i?'L':'M')+(x0+k*w*i/80).toFixed(1)+' '+(70-32*Math.sin(2*Math.PI*i/80)).toFixed(1)
 let g=svgSeg(x0,70,x0+k*w,70,'line',1.5)+'<path d="'+path+'" fill="none" stroke="var(--neg)" stroke-width="3"/>'+svgTag(x0,24,'one wavelength, '+round(w,2)+' m','neg')
 g+=svgSeg(x0,70,x0,175,'line',1.5,'5 5')+svgSeg(x0+k*w/2,70,x0+k*w/2,175,'line',1.5,'5 5')
 g+=svgSeg(mid-arm,150,mid-5,150,'red',5)+svgSeg(mid+5,150,mid+arm,150,'red',5)+svgSeg(mid-5,150,mid-5,185,'ink',2)+svgSeg(mid+5,150,mid+5,185,'ink',2)
 g+=svgTag(x0+k*w/2+12,155,'the two wires, '+round(b,2)+' m','red')
 g+=svgSeg(450,215,590,215,'ink',2)+svgSeg(450,209,450,221,'ink',2)+svgSeg(590,209,590,221,'ink',2)+svgTag(520,206,'1 m','ink','middle')
 $('#antCut').innerHTML=g
 $('#antCutRead').innerHTML='<b>Each wire: '+round(100*b/2,0)+' cm</b>, plus 2 cm for the terminal strip. The wave is '+round(w,2)+' m long and half of it is '+round(w/2,2)+' m. '+service(f)
})

// 2. The radio at hand.
const radios=[['Antenna socket','socket'],['USB receiver','usb'],['Only a metal rod','rod']]
bank('#antRadio',radios.map(r=>r[0]),i=>when('radio',radios[i][1]))

// 3. Direction and tilt.
let kind=0,turn=15,tilt=0
const decibels=p=>10*Math.log10(p)
function drawTurn(){
 const p=caught(turn,tilt,kind),X=310,Y=185,r=Math.PI/180,R=95
 let shape='';for(let a=0;a<=360;a+=5){const q=Math.sqrt(caught(turn-a,tilt,kind))*R,px=X+q*Math.sin(a*r),py=Y-q*Math.cos(a*r);shape+=(a?'L':'M')+px.toFixed(1)+' '+py.toFixed(1)}
 const l=115*Math.cos(tilt*r),dx=l*Math.sin(turn*r),dy=-l*Math.cos(turn*r)
 let g='<path d="'+shape+'Z" fill="var(--soft)" stroke="var(--neg)" stroke-width="2"/>'
 g+=svgTag(X,20,'station','ink','middle')+svgArrow(X,28,X,72,'ink',3)
 g+=svgSeg(X-dx,Y-dy,X+dx,Y+dy,'red',6)+'<circle cx="'+X+'" cy="'+Y+'" r="8" fill="var(--red)"/>'
 g+=svgTag(20,24,'seen from above','muted')+svgTag(20,56,'antenna','red')+svgTag(20,88,'best directions','neg')
 g+='<rect x="560" y="60" width="26" height="190" fill="var(--soft)" stroke="var(--line)"/><rect x="560" y="'+(250-190*p).toFixed(1)+'" width="26" height="'+(190*p).toFixed(1)+'" fill="var(--red)"/>'+svgTag(573,44,'signal','ink','middle')
 $('#antTurn').innerHTML=g
 const share=p<.0005?'Almost nothing arrives.':'<b>'+(p<.095?round(100*p,1):round(100*p,0))+'% of the power</b> that the best position would catch'+(p>.995?'.':', or '+round(-decibels(p),0)+' decibels less.')
 const why=kind===1&&tilt<30?'The pushes go up and down, across the level wire. Tilt it.':kind===0&&tilt>60?'The pushes go from side to side, across the upright wire. Lower it.':p>.9?'The wire lies along the pushes.':tilt<30&&turn<45?'The end of the wire points toward the station, so few of the pushes go along it.':'Part of each push still goes across the wire.'
 $('#antTurnRead').innerHTML=share+' '+why
}
range($('#antTurnVars'),'antTurnA','Angle between the wire and the station (°)',0,90,5,15,v=>{turn=v;drawTurn()})
range($('#antTurnVars'),'antTiltA','Tilt from level (°)',0,90,5,0,v=>{tilt=v;drawTurn()})
bank('#antPol',['Pushes from side to side','Pushes up and down','Pushes both ways'],i=>{kind=i;drawTurn()})

// 4. Height.
sliders('#antHighVars',[['Height of the station’s mast (m)',30,500,10,150],['Height of your antenna (m)',1,20,.5,2]],(mast,own)=>{
 const top=Math.ceil(reach(mast,20)/20)*20
 plotChart('#antHigh',[['',Array.from({length:77},(_,i)=>[1+i/4,reach(mast,1+i/4)]),'red']],[0,20,0,top],'Height of your antenna (m)','Distance to the radio horizon (km)',[[own,reach(mast,own),round(reach(mast,own),0)+' km','ink']])
 const more=own*2,gain=reach(mast,more)-reach(mast,own)
 $('#antHighRead').innerHTML='<b>The horizon is about '+round(reach(mast,own),0)+' km away.</b> At twice the height, '+round(more,more%1?1:0)+' m, it moves out by only '+round(gain,1)+' km. But the signal from a distant station becomes about twice as strong, which is 6 decibels.'
})

// 5. The coil and the capacitor.
let cap=0,side=40,turns=17
function drawLoop(){
 const s=span(cap,side,turns),X=f=>40+540*(Math.log(f)-Math.log(300))/(Math.log(3500)-Math.log(300)),a=Math.max(300,s.low),b=Math.min(3500,s.high)
 let g=''
 for(const f of [300,500,1000,2000,3000])g+=svgSeg(X(f),40,X(f),145,'line',1)+svgTag(X(f),168,commas(f),'muted','middle')
 g+=svgTag(40,24,'Frequency (kHz)','muted')
 g+='<rect x="'+X(530).toFixed(1)+'" y="48" width="'+(X(1700)-X(530)).toFixed(1)+'" height="30" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'+svgTag((X(530)+X(1700))/2,69,'AM band','ink','middle')
 g+='<rect x="'+X(a).toFixed(1)+'" y="100" width="'+(X(b)-X(a)).toFixed(1)+'" height="30" fill="var(--tint)" stroke="var(--red)" stroke-width="2.5"/>'+svgTag((X(a)+X(b))/2,121,'your loop','red','middle')
 $('#antLoop').innerHTML=g
 const lowMiss=s.low>560,highMiss=s.high<1600
 $('#antLoopRead').innerHTML='<b>From '+commas(Math.round(s.low/10)*10)+' to '+commas(Math.round(s.high/10)*10)+' kHz</b>, with '+round(s.wire,0)+' m of wire in a winding '+round(s.wide,0)+' cm wide.<br>'+(lowMiss&&highMiss?'This capacitor cannot cover the whole band. Choose the turns for the stations you want.':lowMiss?'The lower end of the band is out of reach. Add turns.':highMiss?'The upper end of the band is out of reach. Take turns away.':'This covers practically the whole AM band.')
}
bank('#antCap',caps.map(c=>c[0]),i=>{cap=i;drawLoop()})
range($('#antLoopVars'),'antSide','Side of the box (cm)',25,60,1,40,v=>{side=v;drawLoop()})
range($('#antLoopVars'),'antTurns','Turns',8,36,1,17,v=>{turns=v;drawLoop()})

// 6. Two stations on one frequency. Angles count clockwise from the top of the drawing.
const places=[['Avon',35],['Borla',105]]
sliders('#antNullVars',[['Direction of the flat side of the loop (°)',0,180,5,0]],plane=>{
 const r=Math.PI/180,X=210,Y=155,at=(a,d)=>[X+d*Math.sin(a*r),Y-d*Math.cos(a*r)],[a,b]=places.map(p=>loopHears(plane,p[1]))
 let g='<path d="M'+Array.from({length:73},(_,i)=>at(i*5,95*loopHears(plane,i*5)).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z" fill="var(--soft)" stroke="var(--line)" stroke-width="2"/>'
 places.forEach(([name,dir],i)=>{const col=i?'neg':'ink',p=at(dir,122),q=at(dir,40),t=at(dir,134);g+=svgArrow(...p,...q,col,3)+svgTag(t[0]+(i?4:0),t[1]+(i?6:0),name,col)})
 g+=svgSeg(...at(plane,58),...at(plane+180,58),'red',9)+svgTag(20,24,'seen from above','muted')+svgTag(20,290,'red: the flat side of the loop','red')
 ;[[a,'Avon','ink'],[b,'Borla','neg']].forEach(([v,name,col],i)=>{const x=450+90*i;g+='<rect x="'+x+'" y="50" width="34" height="200" fill="var(--soft)" stroke="var(--line)"/><rect x="'+x+'" y="'+(250-200*v).toFixed(1)+'" width="34" height="'+(200*v).toFixed(1)+'" fill="var(--'+col+')"/>'+svgTag(x+17,274,name,col,'middle')})
 $('#antNull').innerHTML=g
 const ratio=Math.max(a,b)/Math.min(a,b),loud=a>b?'Avon':'Borla',weak=a>b?'Borla':'Avon'
 $('#antNullRead').innerHTML='Avon '+round(100*a,0)+'%, Borla '+round(100*b,0)+'% of the strongest possible signal. '+(ratio<2?'You hear both at once and understand neither.':ratio<8?loud+' is stronger, but '+weak+' still disturbs it.':'<b>'+loud+' stands alone.</b> The loop opens toward '+weak+', whose wave cannot drive a current around it.')
})
})();

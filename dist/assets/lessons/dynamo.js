'use strict';
;(function(){
// BEGIN CORE
// The field of a round magnet is the sum of many thin rings of current around its edge. Lengths are in meters, fields in tesla.
function ellip(m){
 let a=1,b=Math.sqrt(1-m),p=1,s=m/2
 for(let i=0;i<30&&Math.abs(a-b)>1e-12;i++){const d=(a-b)/2,t=(a+b)/2;b=Math.sqrt(a*b);a=t;p*=2;s+=p/2*d*d}
 const K=Math.PI/2/a
 return [K,K*(1-s)]
}
function above(r,z,a=.01,L=.005,Br=1.31,n=8){
 let up=0
 for(let i=0;i<n;i++){
  const h=z+L*(i+.5)/n,q=(a+r)**2+h*h,w=(a-r)**2+h*h,[K,E]=ellip(Math.min(1-1e-12,4*a*r/q))
  up+=2e-7/Math.sqrt(q)*(K+(a*a-r*r-h*h)/w*E)
 }
 return up*Br/(4e-7*Math.PI)*L/n
}
const poles=8,circle=.045,fields=new Map()
// Field at a given height, looked up by the distance from the axis of one magnet. The height is rounded to 0.1 mm.
function sheet(mm){
 const key=Math.round(mm*10)
 if(!fields.has(key))fields.set(key,Array.from({length:72},(_,i)=>above(i/1000+1e-9,key/1e4)))
 const t=fields.get(key)
 return r=>{const x=r*1000,i=Math.floor(x);return i>=70?0:t[i]+(t[i+1]-t[i])*(x-i)}
}
// Flux through one turn of radius b when the rotor has turned by the angle psi.
function flux(b,mm,psi){
 const f=sheet(mm),nr=6,na=16;let sum=0
 for(let i=0;i<nr;i++)for(let j=0;j<na;j++){
  const r=b*Math.sqrt((i+.5)/nr),t=2*Math.PI*(j+.5)/na,x=circle+r*Math.cos(t),y=r*Math.sin(t)
  for(let k=0;k<poles;k++){const g=psi+2*Math.PI*k/poles;sum+=(k%2?-1:1)*f(Math.hypot(x-circle*Math.cos(g),y-circle*Math.sin(g)))}
 }
 return sum*Math.PI*b*b/nr/na
}
// Coils of 28 AWG wire, wound 6 mm thick around a core of 20 mm.
const ohmsPerMeter=.213,full=.36,thick=6,core=10,spare=.4
function coil(turns){
 const per=Math.floor(thick/full);let length=0
 for(let i=0;i<turns;i++)length+=2*Math.PI*(core+(Math.floor(i/per)+.5)*full*.9)/1000
 return {length,outside:2*(core+Math.ceil(turns/per)*full*.9),ohms:(length+spare)*ohmsPerMeter}
}
const linked=(turns,gap,psi)=>{const out=coil(turns).outside/2;let s=0;for(const u of [.17,.5,.83])for(const v of [.17,.5,.83])s+=flux((core+(out-core)*u)/1000,gap+thick*v,psi);return turns*s/9}
const shapes=new Map()
// Linked flux and its rate of change over one full cycle, which is a quarter of a turn of the rotor.
function shape(turns,gap){
 const key=turns+'/'+gap
 if(!shapes.has(key)){
  const n=24,step=Math.PI/2/n,at=i=>linked(turns,gap,i*step),row=Array.from({length:n+1},(_,i)=>at(i)),slope=row.map((_,i)=>i===n?0:-(at(i+.5)-at(i-.5))/step)
  slope[n]=slope[0];shapes.set(key,{row,slope,peak:Math.max(...slope)})
 }
 return shapes.get(key)
}
const speed=rpm=>rpm*2*Math.PI/60
const peakVolts=(turns,gap,rpm,coils=4)=>coils*shape(turns,gap).peak*speed(rpm)
// After the diodes and the capacitor, a meter shows almost the peak.
const meterVolts=peak=>Math.max(0,peak-.4)

// The blades are cut into rings. In each ring the push on the blade must match the slowing of the wind.
const air=1.2,tip=.2,root=.045,chord=.045,blades=4
function plate(angle){
 const s=Math.sign(angle)||1,a=Math.abs(angle),deg=a*180/Math.PI,w=1/(1+Math.exp((deg-8)/1.2))
 return [s*(w*2*Math.PI*.85*Math.sin(a)+(1-w)*1.045*Math.sin(2*a)),.03+1.8*Math.sin(a)**2*(1-w*.5)]
}
// Torque divided by ½ × air × swept area × radius × wind². The ratio is tip speed divided by wind speed.
function torqueShare(ratio,pitch){
 const n=12;let total=0
 for(let i=0;i<n;i++){
  const r=root+(tip-root)*(i+.5)/n,dr=(tip-root)/n,solid=blades*chord/(2*Math.PI*r),local=Math.max(ratio*r/tip,1e-6)
  const look=phi=>{
   const [lift,drag]=plate(phi-pitch*Math.PI/180),s=Math.sin(phi),c=Math.cos(phi),cn=lift*c+drag*s,ct=lift*s-drag*c
   const F=Math.max(1e-4,2/Math.PI*Math.acos(Math.min(1,Math.exp(-blades/2*(tip-r)/(r*Math.abs(s))))))
   const k=solid*cn/(4*F*s*s),kp=solid*ct/(4*F*s*c);let a
   if(k<=2/3)a=k/(1+k)
   else{const g1=2*F*k-(10/9-F),g2=2*F*k-F*(4/3-F),g3=2*F*k-(25/9-2*F);a=Math.abs(g3)<1e-6?1-1/(2*Math.sqrt(g2)):(g1-Math.sqrt(Math.max(0,g2)))/g3}
   return {miss:s/(1-a)-c/local*(1-kp),a,ct,s}
  }
  let lo=1e-4,before=look(lo).miss,found=null
  for(let j=1;j<=60;j++){
   const hi=1e-4+(Math.PI/2-2e-4)*j/60,after=look(hi).miss
   if(before*after<=0){
    let a=lo,b=hi,fa=before
    for(let m=0;m<30;m++){const mid=(a+b)/2,fm=look(mid).miss;if(fm*fa>0){a=mid;fa=fm}else b=mid}
    const hit=look((a+b)/2)
    if(Math.abs(hit.miss)<.01){found=hit;break}
   }
   lo=hi;before=after
  }
  if(found){const w=(1-found.a)/found.s;total+=w*w*blades*chord*dr*found.ct*r}
 }
 return total/(Math.PI*tip**3)
}
const curves=new Map(),fine=.1
function curve(pitch){
 if(!curves.has(pitch))curves.set(pitch,Array.from({length:91},(_,i)=>torqueShare(i*fine,pitch)))
 return curves.get(pitch)
}
const inWind=wind=>.5*air*Math.PI*tip*tip*wind**3
function torque(wind,w,pitch){
 const c=curve(pitch),x=w*tip/wind/fine,i=Math.floor(x)
 return i>=90?-1:(c[i]+(c[i+1]-c[i])*(x-i))*.5*air*Math.PI*tip**3*wind*wind
}
// A load is a resistance and a voltage it needs before current flows. The two diodes in the path need 0.6 V together.
const loads=[['Nothing',Infinity,0],['One LED with 1 kΩ',1000,1.9],['100 Ω resistor',100,0],['47 Ω resistor',47,0],['Coils joined together',0,0]]
const built=[250,3]
function give(w,load,direct){
 const [,R,need]=loads[load],peak=4*shape(...built).peak*w,own=4*coil(built[0]).ohms,drop=direct?0:.6;let taken=0,used=0,flow=0
 if(R!==Infinity)for(let i=0;i<40;i++){
  const e=peak*Math.sin(Math.PI*(i+.5)/40),amps=Math.max(0,(e-drop-need)/(R+own))
  taken+=e*amps/40;used+=(amps*amps*R+need*amps)/40;flow+=amps/40
 }
 return {peak,taken,used,flow}
}
const friction=.002
function settle(wind,load,pitch){
 let w=0
 for(let x=1;x<900;x++)if(torque(wind,x,pitch)-give(x,load,load===4).taken/x-friction>0)w=x
 return w
}
// END CORE

const both=f=>f(1)+f(-1),label=(x,y,s,c='ink',a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="17" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
// 1. The parts from the side, with the wind coming from the left. One millimeter is 2 units along the shaft and 0.8 across it.
const parts=[
 ['Blades','blades','Four flat blades in a wooden hub. The wind pushes on them at a slant, so they turn the shaft.'],
 ['Shaft','shaft','A threaded steel rod, 8 mm thick. Everything that turns is clamped to it between nuts.'],
 ['Bearings','bearings','Two skateboard bearings, one in each upright. They carry the shaft with very little friction.'],
 ['Magnet disk','rotor','Eight magnets in a wooden disk, with north and south facing the coils by turns. It is called the <strong>rotor</strong>, the part that rotates.'],
 ['Coils','coils','Four coils glued to the front upright. They stand still, so no sliding contact is needed. This is the <strong>stator</strong>, the part that stays.'],
 ['Frame','frame','A base and two uprights. They hold the magnets a few millimeters from the coils, and that distance decides how much voltage you get.']
]
function drawParts(key){
 const c=k=>'var(--'+(k===key?'red':'ink')+')',t=k=>k===key?'var(--tint)':'var(--soft)'
 const box=(x,y,w,h,k)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+t(k)+'" stroke="'+c(k)+'" stroke-width="2.5"/>'
 let g=box(236,144,24,240,'frame')+box(352,144,24,240,'frame')+box(200,384,250,14,'frame')
 g+=box(96,196,340,8,'shaft')+box(134,164,72,72,'blades')
 g+=both(s=>'<path d="M'+(158-8*s)+' '+(200-s*20)+'L'+(158-8*s)+' '+(200-s*160)+'L'+(182-8*s)+' '+(200-s*160)+'L'+(182-8*s)+' '+(200-s*20)+'Z" fill="'+t('blades')+'" stroke="'+c('blades')+'" stroke-width="2.5"/>')
 g+=both(s=>box(246,s>0?205:187,14,8,'bearings')+box(352,s>0?205:187,14,8,'bearings'))
 g+=both(s=>box(260,200+s*36-12,12,24,'coils'))+box(278,150,22,100,'rotor')
 g+=both(s=>box(278,200+s*36-8,10,16,'rotor'))
 g+=svgArrow(16,120,88,120,'neg',4)+svgArrow(16,200,88,200,'neg',4)+svgArrow(16,280,88,280,'neg',4)+label(14,96,'wind','neg','start')
 g+=label(248,132,'front upright','frame'===key?'red':'ink')+label(394,132,'rear upright','frame'===key?'red':'ink')
 $('#dyoSide').innerHTML=g
}
bank('#dyoPart',parts.map(p=>p[0]),i=>{drawParts(parts[i][1]);$('#dyoPartRead').innerHTML=parts[i][2]})

// 2. Turn the magnets past the coils by hand.
let angle=0,flipped=false
const plain=shape(...built)
function drawTurn(){
 const cx=150,cy=165,s=2.25,at=(deg,r)=>[cx+s*r*Math.cos(deg*Math.PI/180),cy-s*r*Math.sin(deg*Math.PI/180)]
 let g='<circle cx="'+cx+'" cy="'+cy+'" r="'+s*62.5+'" fill="var(--soft)" stroke="var(--muted)" stroke-width="2"/><circle cx="'+cx+'" cy="'+cy+'" r="9" fill="var(--paper)" stroke="var(--muted)" stroke-width="2"/>'
 for(let k=0;k<8;k++){
  const [x,y]=at(angle+45*k,45),n=k%2===0
  g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+s*10+'" fill="var(--'+(n?'red':'neg')+')"/><text x="'+x.toFixed(1)+'" y="'+(y+6).toFixed(1)+'" font-size="18" font-weight="700" text-anchor="middle" fill="var(--paper)">'+(n?'N':'S')+'</text>'
 }
 for(let k=0;k<4;k++){const [x,y]=at(90*k,45);g+='<circle cx="'+x+'" cy="'+y+'" r="'+s*12.8+'" fill="none" stroke="var(--ink)" stroke-width="9" opacity=".55"/>'+(flipped&&k===1?label(x,y-38,'turned over','red'):'')}
 // The two curves are scaled to their own peaks.
 const X=d=>330+d*2.9,top=Math.max(...plain.row)
 g+=label(330,40,'flux','neg','start')+label(591,40,'voltage','red','end')+svgSeg(330,165,591,165,'line',2)
 const path=(row,big,c,dash)=>'<polyline points="'+row.map((v,i)=>X(i*90/24).toFixed(1)+','+(165-95*v/big).toFixed(1)).join(' ')+'" fill="none" stroke="var(--'+c+')" stroke-width="3"'+(dash?' stroke-dasharray="8 5"':'')+'/>'
 const part=flipped?.5:1
 g+=path(plain.row,top,'neg',true)+path(plain.slope.map(v=>v*part),plain.peak,'red')+svgSeg(X(angle),60,X(angle),272,'muted',2,'4 4')+label(330,300,'0°','muted','start')+label(591,300,'90° of rotation','muted','end')
 $('#dyoTurn').innerHTML=g
 const i=angle/90*24,j=Math.min(23,Math.floor(i)),mix=row=>row[j]+(row[j+1]-row[j])*(i-j),f=mix(plain.row)/top,v=mix(plain.slope)/plain.peak*part
 $('#dyoTurnRead').textContent='Flux through a coil: '+Math.round(100*f)+'% of its peak. Voltage: '+Math.round(100*v)+'% of its peak. '+(Math.abs(f)>.97?'The magnets are exactly behind the coils. The flux is greatest, but at this moment it does not change, so there is no voltage.':Math.abs(f)<.08?'Each coil lies between a north and a south magnet. The flux is passing through zero.':'The flux is changing.')+(flipped?' One coil is turned over, so it cancels one of the others and only half the voltage is left.':'')
}
range($('#dyoTurnVars'),'dyoAngle','Rotor angle (°)',0,90,1,0,v=>{angle=v;drawTurn()})
bank('#dyoFlip',['All coils the same way up','One coil turned over'],i=>{flipped=i===1;drawTurn()})

// 3. Plan the coils.
sliders('#dyoPlanVars',[['Turns in each coil',100,350,10,250],['Gap from magnet to coil (mm)',1,12,1,3],['Speed (turns per minute)',50,1500,10,200]],(turns,gap,rpm)=>{
 const c=coil(turns),peak=peakVolts(turns,gap,rpm),v=meterVolts(peak)
 $('#dyoPlanRead').innerHTML='One coil: '+round(c.length+spare,1)+' m of wire, '+round(c.ohms,1)+' Ω, '+Math.round(c.outside)+' mm across.<br>Four coils in a row: <b>'+round(peak,1)+' V</b> at the peak, or about '+round(v,1)+' V on a meter after the diodes and the capacitor.<br>'+(peak<2.5?'A red LED stays dark or barely glows.':peak<6?'A red LED glows.':peak<=22?'A red LED with a 1 kΩ resistor shines well.':peak<=36?'This is more than the LED’s resistor was chosen for. Slow down.':'This is too much for the diodes, which are rated for 40 V. Slow down.')
})

// 4. Compare a measurement with the calculation.
function check(){
 const n=id=>String($(id).value).trim()===''?NaN:Number($(id).value),fps=n('#dyoFps'),frames=n('#dyoFrames'),volts=n('#dyoVolts'),read=$('#dyoCheckRead')
 if(![fps,frames].every(x=>Number.isFinite(x)&&x>0)||!Number.isFinite(volts)||volts<0){read.textContent='Enter numbers above zero. The voltage may be zero.';return}
 const rpm=60*fps/frames,want=meterVolts(peakVolts(...built,rpm)),share=want>0?volts/want:0
 read.textContent='The rotor makes '+commas(rpm)+' turns per minute. '+(frames<8?'Fewer than 8 frames for a turn make this number rough. ':'')+(want<.5?'That is too slow for a useful comparison.':'The calculation gives '+round(want,1)+' V, and you have '+Math.round(100*share)+'% of that. '+(share>1.3?'That is more than expected. Count the frames again, and check that the meter is set to DC volts.':share>=.7?'That is a good machine.':share>=.4&&share<=.6?'About half is typical for one coil turned over. It can also mean a gap of 6 to 8 mm.':share>=.2?'Look at the gap first, then at the coils one by one.':'A break or a wrong diode is likely. Go back to the bare coils.'))
}
for(const id of ['#dyoFps','#dyoFrames','#dyoVolts'])$(id).oninput=check
check()

// 5. The turbine and the dynamo together.
let load=1,wind=4,pitch=20
function drawWind(){
 const w=settle(wind,load,pitch),r=give(w,load,load===4),rpm=w*60/(2*Math.PI),most=1000*Math.ceil((9*wind/tip*9.55+1)/1000),end=Math.min(most,2400)
 const pts=Array.from({length:120},(_,i)=>end*(i+1)/120),blade=pts.map(n=>[n,torque(wind,speed(n),pitch)*speed(n)]),asks=pts.map(n=>[n,give(speed(n),load,load===4).taken+friction*speed(n)])
 const peak=Math.max(...blade.map(p=>p[1])),high=peak*1.25
 plotChart('#dyoWind',[['blades give',blade.filter(p=>p[1]>=0),'neg'],['dynamo takes',asks.filter(p=>p[1]<=high),'red']],[0,end,0,high],'Speed (turns per minute)','Power (W)',w?[[rpm,r.taken+friction*w,'settles here','ink']]:[])
 const says=wind>8?'Do not run it in this wind. The magnets, the blades and the diodes were not planned for it.':load===4?'Joining the coils slows the machine but does not stop it in a real wind.':load===0?'With nothing to drive, the blades race. Keep a load connected.':r.peak>22&&load===1?'The voltage is higher than the LED’s resistor was chosen for.':'The two curves cross where the blades give exactly what the dynamo and the bearings take.'
 $('#dyoWindRead').innerHTML='The wind carries '+round(inWind(wind),1)+' W through the circle of the blades. The machine settles near <b>'+commas(Math.round(rpm/10)*10)+' turns per minute</b>, and the blade tips move at '+Math.round(w*tip*3.6)+' km/h.<br>Peak voltage inside the coils: '+round(r.peak,1)+' V. '+(load===0?'No power is used.':load===4?'All the power heats the coils.':'Useful power: <b>'+(r.used<.1?Math.round(1000*r.used)+' mW':round(r.used,2)+' W')+'</b>, or '+round(100*r.used/inWind(wind),1)+'% of the wind.')+'<br>'+says
}
bank('#dyoLoad',loads.map(l=>l[0]),i=>{load=i;drawWind()},1)
range($('#dyoWindVars'),'dyoSpeed','Wind (m/s)',2,10,.5,4,v=>{wind=v;drawWind()},v=>round(v,1))
range($('#dyoWindVars'),'dyoPitch','Blade angle (°)',5,45,5,20,v=>{pitch=v;drawWind()})
drawWind()
})();

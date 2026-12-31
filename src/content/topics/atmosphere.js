'use strict'
// Earth science
window.simulations.atmosphere={
'find-the-quake'(k){
 const {view,panel}=k.split(),W=680,H=440,KM=.5,VP=6,VS=3.5,names=['Alder','Birch','Cedar'];let sta,quake,mark,shown,tries=0
 const c=k.canvas(view,W,H,'A map with three stations. One canvas unit is half a kilometer.',pen=>{
  for(let x=0;x<=W;x+=100)k.line(pen,[[x,0],[x,H]],k.color('line'),1);for(let y=0;y<=H;y+=100)k.line(pen,[[0,y],[W,y]],k.color('line'),1)
  sta.forEach(([x,y],i)=>{const r=dist[i].value/KM;pen.beginPath();pen.arc(x,y,r,0,7);pen.strokeStyle=k.color(['red','neg','ink'][i]);pen.lineWidth=2.5;pen.setLineDash([[],[10,6],[3,6]][i]);pen.stroke();pen.setLineDash([]);pen.fillStyle=k.color(['red','neg','ink'][i]);pen.beginPath();pen.moveTo(x,y-11);pen.lineTo(x+10,y+8);pen.lineTo(x-10,y+8);pen.fill();k.text(pen,names[i],x,y+25,k.color('ink'),'center',14,'600')})
  if(mark){k.line(pen,[[mark[0]-9,mark[1]],[mark[0]+9,mark[1]]],k.color('ink'),3);k.line(pen,[[mark[0],mark[1]-9],[mark[0],mark[1]+9]],k.color('ink'),3)}
  if(shown){k.text(pen,'★',quake[0],quake[1]+10,k.color('red'),'center',30)}
  k.line(pen,[[20,H-16],[120,H-16]],k.color('muted'),3);k.text(pen,'50 km',70,H-22,k.color('muted'),'center',13)
 })
 const waves=k.canvas(view,W,270,'Three seismograms. The first burst is the P wave and the larger one is the S wave.',pen=>{const X=s=>70+s*10.6;sta.forEach((q,i)=>{const y=48+i*78,d=Math.hypot(q[0]-quake[0],q[1]-quake[1])*KM,a=6,b=a+d/VP,e=a+d/VS,r=k.random(i+tries*7+3),pts=[];for(let s=0;s<57;s+=.08){const amp=(s>b?9*Math.exp(-(s-b)/5):0)+(s>e?25*Math.exp(-(s-e)/7):0)+.9;pts.push([X(s),y+amp*(Math.sin(s*9+i)*.6+(r()-.5))])}k.line(pen,pts,k.color(['red','neg','ink'][i]),1.3);k.text(pen,names[i],8,y+5,k.color('ink'),'left',14,'600')});for(let s=0;s<=55;s+=5){k.line(pen,[[X(s),12],[X(s),240]],k.color('line'),1);k.text(pen,s,X(s),258,k.color('muted'),'center',12)}k.text(pen,'seconds',8,258,k.color('muted'),'left',12)
  const m=ruler.value;k.line(pen,[[X(m),8],[X(m),240]],k.color('red'),2,[5,5]);k.line(pen,[[X(ruler2.value),8],[X(ruler2.value),240]],k.color('neg'),2,[5,5])});waves.el.style.marginTop='12px'
 const ruler=k.slider(panel,'Red ruler, first arrival (s)',0,55,.2,14,()=>gap(),v=>k.round(v,1)),ruler2=k.slider(panel,'Blue ruler, second arrival (s)',0,55,.2,20,()=>gap(),v=>k.round(v,1)),sum=k.status(panel)
 const dist=names.map(n=>k.slider(panel,'Distance from '+n+' (km)',10,300,2,60,()=>{c.draw();ask()})),box=k.status(panel),row=k.row(panel)
 k.button(row,'Check the place',()=>{if(!mark){box.textContent='Click the map where the three circles meet.';return}const e=Math.hypot(mark[0]-quake[0],mark[1]-quake[1])*KM;box.innerHTML='Your mark is <b>'+Math.round(e)+' km</b> from the earthquake. '+(e<8?'That is close enough to send help.':'Measure the waves again. The first burst is small and the second is large.')},true);k.button(row,'Show the answer',()=>{shown=true;sta.forEach((q,i)=>dist[i].value=Math.round(Math.hypot(q[0]-quake[0],q[1]-quake[1])*KM/2)*2);c.draw();box.textContent='The star marks the earthquake. All three circles pass through it.'});k.button(row,'New earthquake',()=>fresh())
 function gap(){const g=ruler2.value-ruler.value;sum.innerHTML=g>0?'The gap is <b>'+k.round(g,1)+' s</b>. Every second of gap means 8.4 km, so the distance is about <b>'+Math.round(g/(1/VS-1/VP))+' km</b>.':'Put the red ruler on the first burst and the blue ruler on the second.';waves.draw()}
 const ask=()=>box.textContent=mark?'Press Check the place, or move your mark.':'Set the three distances. Then click where the circles meet.'
 k.handles(c,()=>mark?[{x:mark[0],y:mark[1],name:'Your mark'}]:[],(i,x,y)=>{mark=[x,y];c.draw();ask()},{step:8,empty:(x,y)=>{mark=[x,y];c.draw();ask()}})
 k.button(row,'Mark the middle',()=>{mark=[W/2,H/2];c.draw();ask();c.el.focus()});k.note(panel,'With a keyboard, mark the middle and move the cross with the arrow keys.')
 function fresh(){tries++;do{sta=[[120+Math.random()*90,80+Math.random()*80],[470+Math.random()*120,70+Math.random()*90],[230+Math.random()*220,310+Math.random()*60]];quake=[70+Math.random()*540,60+Math.random()*320]}while(sta.some(q=>Math.hypot(q[0]-quake[0],q[1]-quake[1])<70||Math.hypot(q[0]-quake[0],q[1]-quake[1])>560));mark=null;shown=false;dist.forEach(d=>d.value=60);gap();c.draw();ask()}
 fresh()
},

'climate-dial'(k){
 const {view,panel}=k.split()
 // The FaIR model of Millar and others (2017): four pools of CO₂ in the air, which drain more slowly as land and sea fill up and warm. Energy balance with two ocean layers.
 const part=[.2173,.2240,.2824,.2763],life=[1e9,394.4,36.54,4.304],GT=7.82
 // Emissions from fuel, cement and land use in billion tonnes of CO₂ a year, rounded from the Global Carbon Budget.
 const past=[[1850,2.6],[1900,4.6],[1950,11.5],[1960,15],[1970,20],[1980,24.3],[1990,28],[2000,30.5],[2010,38],[2025,42]]
 const paths=['Stop at once','Fall to zero in 2050','Stay as today','Grow 1% a year']
 function run(kind,sens,removal){
  let pools=part.map(()=>0),T=0,O=0,out=[],em=0;const F2=3.93,lam=F2/sens
  const e=y=>{if(y<=2025){const i=past.findIndex(p=>p[0]>=y);if(!i)return past[0][1];const [a,b]=past[i-1],[c,d]=past[i];return b+(d-b)*(y-a)/(c-a)}let v=kind===0?0:kind===1?42*Math.max(0,(2050-y)/25):kind===2?42:42*Math.exp(Math.min(75,y-2025)*.01);return v-(y>=2050?removal:0)}
  // The slowing s is the one that makes the first hundred years of a pulse add up to the wanted number.
  const hold=s=>part.reduce((t,a,i)=>t+s*a*life[i]*(1-Math.exp(-100/s/life[i])),0),slow=want=>{let lo=.01,hi=60;for(let i=0;i<40;i++){const m=Math.sqrt(lo*hi);hold(m)<want?lo=m:hi=m}return lo}
  let sum=0
  for(let y=1850;y<=2225;y++){em=e(y);sum+=em;const air=pools.reduce((a,b)=>a+b,0)*GT,s=slow(Math.min(97,32.4+.019*(sum-air)/3.664+4.165*T));pools=pools.map((p,i)=>p*Math.exp(-1/s/life[i])+part[i]*em/GT);const C=Math.max(180,278+pools.reduce((a,b)=>a+b,0)),F=F2*Math.log2(C/278);for(let i=0;i<4;i++){const d=(F-lam*T-.73*(T-O))/8.2;O+=.73*(T-O)/109/4;T+=d/4}out.push([y,C,T,em])}
  return out
 }
 let data=[],old=null
 const plot=(name,i,lo,hi,label)=>k.canvas(view,680,250,label,pen=>{const top=Math.max(hi,...data.map(d=>d[i]))*1.04,low=Math.min(lo,...data.map(d=>d[i])),[X,Y]=k.axes(pen,{x0:1850,x1:2225,y0:low,y1:top,w:680,h:250,xname:'Year',yname:name,digits:i===2?1:0,ticks:5,plain:true});pen.fillStyle=k.color('tint');pen.globalAlpha=.6;pen.fillRect(X(2025),16,X(2225)-X(2025),192);pen.globalAlpha=1;if(i===2){k.line(pen,[[X(1850),Y(1.5)],[X(2225),Y(1.5)]],k.color('neg'),1.5,[6,6])}if(old)k.line(pen,old.map(d=>[X(d[0]),Math.max(16,Y(d[i]))]),k.color('muted'),2,[4,5]);k.line(pen,data.map(d=>[X(d[0]),Y(d[i])]),k.color('red'),3)})
 const A=plot('CO₂ (parts per million)',1,278,480,'Carbon dioxide from 1850 to 2225'),B=plot('Warming since 1850 (°C)',2,0,2,'Global warming from 1850 to 2225');B.el.style.marginTop='12px'
 const kind=k.choice(panel,'Emissions from now on',paths,()=>show(),2),sens=k.slider(panel,'Warming when CO₂ doubles (°C)',1.5,6,.1,3,()=>show(),v=>k.round(v,1)),removal=k.slider(panel,'Remove CO₂ from 2050 (billion tonnes a year)',0,20,1,0,()=>show()),box=k.status(panel),row=k.row(panel)
 k.button(row,'Keep this line to compare',()=>{old=data;show()});k.button(row,'Remove the line',()=>{old=null;show()})
 k.note(panel,'Experts judge that the warming from a doubling is likely between 2.5 and 4 °C. The dashed blue line marks 1.5 °C.')
 function show(){data=run(kind.value,sens.value,removal.value);const at=y=>data[y-1850],n=at(2025),h=at(2100),z=at(2225),over=data.find(d=>d[2]>=1.5);box.innerHTML='In 2025 the model shows '+Math.round(n[1])+' parts per million and '+k.round(n[2],1)+' °C of warming. In 2100 it shows <b>'+Math.round(h[1])+'</b> and <b>'+k.round(h[2],1)+' °C</b>, and in 2225 '+k.round(z[2],1)+' °C.'+(over?' It passes 1.5 °C in '+over[0]+'.':'')+(kind.value===0&&!removal.value?' The warming does not vanish when emissions stop, because much of the CO₂ stays.':kind.value===2?' Steady emissions do not mean a steady climate. The CO₂ keeps piling up.':'');A.draw();B.draw()}
 show();k.test={run}
},

'weather-balloon'(k){
 const {view,panel}=k.split(),Rd=287,g=9.81,cp=1004,es=T=>6.112*Math.exp(17.67*(T-273.15)/(T-29.65)),ws=(T,p)=>.622*es(T)/(p-es(T))
 const wet=(T,p)=>{const w=ws(T,p),L=2.5e6;return g*(1+L*w/Rd/T)/(cp+L*L*w*.622/Rd/T/T)}
 let up=0,now
 function profile(){
  const T0=warm.value+273.15,Td=Math.min(damp.value,warm.value)+273.15,e=es(Td),w0=.622*e/(1000-e);let T=T0,p=1000,air=T0-heat.value,cape=0,cin=0,base=null,free=null,top=null,out=[]
  for(let z=0;z<=14000;z+=50){const sat=T<=0?0:ws(T,p);if(base===null&&w0>=sat)base=z
   const w=base===null?w0:sat,Tv=T*(1+.61*w),Av=air*(1+.61*w0*Math.exp(-z/2500)*.8),b=g*(Tv-Av)/Av
   out.push([z,T-273.15,air-273.15,b])
   if(b>0){if(base!==null&&free===null&&z>=base)free=z;if(free!==null){cape+=b*50;top=z}}else if(free===null)cin-=b*50
   T-=(base===null?g/cp:wet(T,p))*50;const lap=z<1500&&lid.checked&&z>=1000?-.004:z<11000?lapse.value/1000:0;air-=lap*50;p*=Math.exp(-g*50/Rd/Math.max(180,air))}
  return {out,base,free,top,cape,cin}
 }
 const c=k.canvas(view,680,520,'Temperature against height for the air around and for the rising parcel.',pen=>{
  const [X,Y]=k.axes(pen,{x0:-70,x1:50,y0:0,y1:14,w:520,h:520,xname:'Temperature (°C)',yname:'Height (km)',digits:0,ticks:6}),d=now.out,vis=d.filter(q=>q[1]>-70&&q[2]>-70)
  if(now.free!==null){pen.fillStyle=k.color('red');pen.globalAlpha=.18;pen.beginPath();const a=d.filter(q=>q[0]>=now.free&&q[0]<=now.top&&q[1]>-70);a.forEach((q,i)=>i?pen.lineTo(X(q[1]),Y(q[0]/1000)):pen.moveTo(X(q[1]),Y(q[0]/1000)));a.slice().reverse().forEach(q=>pen.lineTo(X(Math.max(-70,q[2])),Y(q[0]/1000)));pen.fill();pen.globalAlpha=1}
  k.line(pen,vis.map(q=>[X(q[2]),Y(q[0]/1000)]),k.color('neg'),3,[10,6]);k.line(pen,vis.map(q=>[X(q[1]),Y(q[0]/1000)]),k.color('red'),3)
  const at=d[Math.min(d.length-1,Math.round(up/50))];if(at[1]>-70)k.dot(pen,X(at[1]),Y(at[0]/1000),7,k.color('red'),k.color('paper'))
  // The cloud grows beside the plot.
  pen.fillStyle=k.color('line');pen.fillRect(535,478,140,30);if(now.base!==null){const high=up>=now.base?Math.min(up,now.top&&now.top>now.base?now.top:now.base+250):null;if(high!==null){pen.fillStyle=k.color('muted');const n=Math.max(1,Math.round((high-now.base)/420));for(let i=0;i<=n;i++){const y=Y((now.base+(high-now.base)*i/n)/1000),r=20+12*Math.sin(i*2.1)+(high>10000&&i===n?22:0);k.dot(pen,590+9*Math.sin(i*1.7),y,r,k.color('muted'));k.dot(pen,619+8*Math.cos(i),y+4,r*.8,k.color('muted'))}}k.line(pen,[[535,Y(now.base/1000)],[675,Y(now.base/1000)]],k.color('ink'),1.5,[4,4]);k.text(pen,'cloud base',605,Y(now.base/1000)+16,k.color('ink'),'center',13)}
  k.dot(pen,605,Y(up/1000),8,k.color('red'),k.color('paper'))
 })
 const warm=k.slider(panel,'Air near the ground (°C)',0,40,1,30,()=>show()),damp=k.slider(panel,'Dew point (°C)',-10,28,1,20,()=>show()),heat=k.slider(panel,'Parcel warmer than its surroundings (°C)',0,4,.5,1,()=>show(),v=>k.round(v,1)),lapse=k.slider(panel,'Cooling of the air around (°C per km)',4,9.5,.1,7,()=>show(),v=>k.round(v,1)),l=k.add(panel,'label','check'),lid=k.add(l,'input');lid.type='checkbox';l.append('Put a warm lid at 1 to 1.5 km');lid.onchange=()=>show()
 const row=k.row(panel),rise=k.player(row,dt=>{up=Math.min(13950,up+dt*2600);c.draw();if(up>=13950||now.top!==null&&up>now.top+100||now.free===null&&up>(now.base??2000)+500){tell();return false}},'Lift the parcel');rise.button.onclick=()=>{if(rise.on){rise.stop();return}up=0;if(k.still()){up=now.top??(now.base??2000)+300;c.draw();tell()}else rise.start()}
 const box=k.status(panel);k.note(panel,'The solid red line is the rising parcel and the dashed blue line is the air around it. Red shading shows where the parcel is warmer and rises alone.')
 function tell(){const n=now,km=v=>k.round(v/1000,1)+' km';box.innerHTML=(n.base===null?'No cloud forms below 14 km. ':'A cloud begins at <b>'+km(n.base)+'</b>. ')+(n.cape<50?'The parcel stays cooler than its surroundings and sinks back. The air is <b>stable</b>.':'From '+km(n.free)+' the parcel rises on its own, up to '+km(n.top)+'. The energy it gains is about <b>'+k.commas(Math.round(n.cape/50)*50)+' J/kg</b>. '+(n.cape<1000?'That allows showers.':n.cape<2500?'That can feed thunderstorms.':'That is fuel for severe storms.')+(n.cin>75?' But it must first push through a layer that holds it back. Without a strong lift, nothing happens.':''))}
 function show(){if(damp.value>warm.value){damp.value=warm.value}now=profile();if(!rise.on)up=0;tell();c.draw()}
 show();k.test={profile}
}
}

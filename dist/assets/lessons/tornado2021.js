'use strict';
;(function(){
 // A parcel from the ground meets a warm layer at 1.5 km. Temperatures in °C, heights in km.
 const base=1.5,roof=8,air=(z,lid)=>lid-7.8*(z-base)
 const soak=(T,p)=>{const e=6.112*Math.exp(17.67*T/(T+243.5));return .622*e/(p-e)}
 const wet=(T,p)=>{const K=T+273.15,r=soak(T,p),L=2.5e6;return 9.81*(1+L*r/(287*K))/(1005+L*L*r*.622/(287*K*K))*1000}
 function lift(T,Td,lid){
  const cloud=Math.min(base,.125*Math.max(0,T-Td)),dz=.02,path=[]
  let t=T-9.8*cloud,free=null,energy=0
  for(let i=0,z=cloud;z<=roof+1e-9;i++,z=cloud+i*dz){
   if(z>=base){
    const gap=t-air(z,lid)
    if(gap>0){if(free===null)free=z;energy+=9.81*gap/(air(z,lid)+273.15)*dz*1000}
    path.push([t,z])
   }
   t-=wet(t,1000*Math.exp(-z/8.2))*dz
  }
  return {cloud,path,free,energy,start:path[0][0]}
 }
 let day=[25.6,19,17.5]
 function lidDraw(T,d,lid){
  const Td=Math.min(T,d);day=[T,d,lid]
  const r=lift(T,Td,lid),gap=lid-r.start,line=[];for(let z=base;z<=roof;z+=.25)line.push([air(z,lid),z])
  plotChart('#torLid',[['Air',line,'neg'],['Parcel',r.path,'red']],[-50,30,1,9],'Temperature (°C)','Height (km)',r.free>base+.03?[[air(r.free,lid),r.free,'','ink']]:[])
  if(r.free>base+.03)$('#torLid').innerHTML+=svgTag(58+530*(air(r.free,lid)+50)/80,302-222*(r.free-1)/8,'Free from here','ink','end')
  $('#torLidRead').textContent=(d>T?'The dew point cannot exceed the temperature, so '+round(T,1)+' °C is used. ':'')+'Cloud forms at '+commas(r.cloud*1000)+' m. At the lid the parcel is '+round(Math.abs(gap),1)+' °C '+(gap>0?'colder':'warmer')+' than the air. '+(r.free===null?'It never becomes warmer than the air, so no storm forms.':r.free<=base+.03?'The lid is broken. The parcel rises by itself and gains '+commas(r.energy)+' J/kg below 8 km.':'It must be pushed up to '+commas(r.free*1000)+' m. Above that it would gain '+commas(r.energy)+' J/kg below 8 km.')
 }
 bank('#torLidPick',['Early afternoon','Evening','Ordinary December day'],i=>{day=[[25.6,19,17.5],[23,20,15.5],[8,2,5]][i];sliders('#torLidVars',[['Temperature at the ground (°C)',0,32,.2,day[0]],['Dew point at the ground (°C)',-5,24,.5,day[1]],['Temperature of the lid at 1.5 km (°C)',0,22,.5,day[2]]],lidDraw)})

 // Helicity of one straight layer. Directions are those from which a wind blows, in degrees.
 const wind=(s,from)=>[-s*Math.sin(from*Math.PI/180),-s*Math.cos(from*Math.PI/180)]
 const helicity=(low,high,c)=>(high[0]-c[0])*(low[1]-c[1])-(low[0]-c[0])*(high[1]-c[1])
 function hodo(speed,ground,from,pace){
  const low=wind(6,ground),high=wind(speed,200),c=wind(pace,from),h=helicity(low,high,c),X=u=>200+8.5*u,Y=v=>345-8.5*v
  let g=svgTag(20,24,'Wind toward the north (m/s)','muted')+svgTag(600,392,'Wind toward the east (m/s)','muted','end')
  for(const n of [10,20,30])g+='<circle cx="'+X(0)+'" cy="'+Y(0)+'" r="'+8.5*n+'" fill="none" stroke="var(--line)"/>'+svgTag(X(n)+3,Y(0)+17,n,'muted')
  g+=svgSeg(20,Y(0),600,Y(0),'line',1)+svgSeg(X(0),36,X(0),380,'line',1)
  g+='<path d="M'+[c,low,high].map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')+'Z" fill="var(--tint)" stroke="var(--muted)" stroke-dasharray="5 4"/>'
  g+=svgArrow(X(0),Y(0),X(low[0]),Y(low[1]),'neg',3)+svgArrow(X(0),Y(0),X(high[0]),Y(high[1]),'neg',3)+svgSeg(X(low[0]),Y(low[1]),X(high[0]),Y(high[1]),'red',4)
  g+=svgTag(X(low[0])-10,Y(low[1])-4,'Ground','neg','end')+svgTag(X(high[0])-12,Y(high[1])+4,'1 km','neg','end')+'<circle cx="'+X(c[0]).toFixed(1)+'" cy="'+Y(c[1]).toFixed(1)+'" r="7" fill="var(--ink)"/>'+svgTag(X(c[0])+13,Y(c[1])+5,'Storm')
  $('#torHodo').innerHTML=g
  const n=Math.round(h)
  $('#torHodoRead').textContent='Helicity in the lowest kilometer is '+(n===0?'0':commas(n))+' m²/s². '+(n>=100?'Values above about 100 favor tornadoes from supercells.':n>=20?'This is little turning for a tornado.':n>-20?'The storm feels almost no useful turning.':'The sign is negative, so the updraft would be turned clockwise.')
 }
 bank('#torHodoPick',['16:00','20:00','20:00, storm drifts with the wind'],i=>{const v=[[20.5,160,235,22],[31,160,235,22],[31,200,200,22]][i];sliders('#torHodoVars',[['Wind at 1 km (m/s)',5,40,.5,v[0]],['Ground wind blows from (degrees)',100,240,5,v[1]],['Storm comes from (degrees)',180,280,5,v[2]],['Speed of the storm (m/s)',5,35,1,v[3]]],hodo)})

 // Values near the storm, in hours after midnight on 10 December.
 const fuel=[[16,1146],[18.05,1900],[18.98,1400],[19.98,2000],[20.98,1200],[23.22,1800],[24,600]]
 const spin=[[16,169],[16.5,289],[18.05,351],[18.98,410],[19.98,381],[20.98,519],[23.22,477]]
 const at=(rows,t)=>{if(t<rows[0][0]||t>rows[rows.length-1][0]+1e-9)return null;const i=Math.max(1,rows.findIndex(r=>r[0]>=t-1e-9)),[a,p]=rows[i-1],[b,q]=rows[i];return p+(q-p)*(t-a)/(b-a)}
 const stages=[[13.9,'No storm yet. The lid still holds.'],[17.63,'A loose cluster of cells. The lid is giving way and none of the cells turns strongly.'],[19.11,'One cell has become a supercell. It makes its first, weaker tornadoes.'],[20.48,'The first violent tornado is on the ground, moving through Arkansas, Missouri and Tennessee.'],[20.6,'A new rotation forms ahead while the first violent tornado weakens.'],[20.82,'Between the two violent tornadoes. Only brief, weak ones touch down.'],[23.79,'The second violent tornado is on the ground. It moves from Tennessee through western Kentucky.'],[24.55,'The violent tornadoes are over. The fuel is falling.'],[25.28,'Other storms merge with this one and begin to cut off its warm air.'],[99,'The storm has faded.']]
 const clockText=t=>{const m=Math.round(t*60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
 function ride(t){
  const X=h=>70+530*(h-14)/11.5,panel=(rows,top,max,color,name)=>{
   const Y=v=>top+120-120*v/max
   let g=svgTag(20,top-12,name,color)
   for(const k of [0,.5,1])g+=svgSeg(70,Y(k*max),600,Y(k*max),'line',1)+svgTag(62,Y(k*max)+5,commas(k*max),'muted','end')
   g+='<path d="M'+rows.map(([h,v])=>X(h).toFixed(1)+' '+Y(v).toFixed(1)).join('L')+'" fill="none" stroke="var(--'+color+')" stroke-width="3"/>'
   return g+rows.map(([h,v])=>'<circle cx="'+X(h).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="5" fill="var(--'+color+')"/>').join('')
  }
  let g=''
  for(const [a,b,n] of [[19.12,20.6,'1st'],[20.82,23.79,'2nd']])g+='<rect x="'+X(a).toFixed(1)+'" y="38" width="'+(X(b)-X(a)).toFixed(1)+'" height="300" fill="var(--soft)" stroke="var(--line)"/>'+svgTag((X(a)+X(b))/2,356,n,'ink','middle')
  g+=panel(fuel,40,2400,'red','Fuel, CAPE (J/kg)')+panel(spin,216,600,'neg','Spin, helicity in the lowest kilometer (m²/s²)')
  for(const h of [14,16,18,20,22,24])g+=svgTag(X(h),380,clockText(h),'muted','middle')
  $('#torRide').innerHTML=g+svgSeg(X(t),34,X(t),340,'ink',2)
  const f=at(fuel,t),s=at(spin,t)
  $('#torRideRead').textContent=clockText(t)+'. '+stages.find(r=>t<r[0])[1]+' '+(f===null?'No value for the fuel':'Fuel about '+commas(Math.round(f/50)*50)+' J/kg')+(s===null?', no value for the spin.':', spin about '+commas(Math.round(s/10)*10)+' m²/s².')
 }
 range($('#torRideVars'),'torRideTime','Time',14,25.5,.05,16,ride,clockText);ride(16)

 // Damage as a witness of wind. Speeds in miles per hour.
 const town=[['House without anchors',121],['Water tower',130],['Top floor, brick-clad house',152],['Steel-framed factory',155],['Two-story brick shop',157],['Church',170]],strong=['Very well-built house',210]
 const grade=v=>v>200?5:v>=166?4:v>=136?3:v>=111?2:v>=86?1:0
 let extra=0,gust=190
 function rate(v){
  gust=v
  const all=extra?[...town,strong]:town,X=s=>330+275*(s-70)/170
  let g=svgTag(20,22,'Filled: failed. Open: still stands. Number: wind at which it fails.','muted')
  all.forEach(([name,limit],i)=>{
   const y=52+i*34,down=v>=limit
   g+=svgTag(318,y+5,name+', '+limit,down?'ink':'muted','end')+svgSeg(330,y,605,y,'line',1)+'<circle cx="'+X(limit)+'" cy="'+y+'" r="7" fill="var(--'+(down?'red':'paper')+')" stroke="var(--'+(down?'red':'muted')+')" stroke-width="2"/>'
  })
  const end=52+34*(all.length-1)+14
  g+=svgSeg(X(v),36,X(v),end,'ink',2)+svgTag(X(v),end+20,'True wind '+v,'ink',v>200?'end':v<90?'start':'middle')
  $('#torRate').innerHTML=g
  const failed=all.filter(b=>v>=b[1]).map(b=>b[1]),standing=all.filter(b=>v<b[1]).map(b=>b[1])
  const seen=failed.length?Math.max(...failed):0
  $('#torRateRead').textContent=!seen?'Everything stands. The ruins say only that the wind stayed below about '+Math.min(...standing)+' miles per hour here.':'The strongest thing that failed shows a wind of at least '+seen+' miles per hour, EF'+grade(seen)+'. The true wind is '+v+', EF'+grade(v)+'. '+(standing.length?'The next stronger building still stands, so the wind was probably below '+Math.min(...standing)+'.':'Nothing stronger was there to test it, so the ruins give no upper limit.')
 }
 bank('#torRatePick',['The buildings of the town','Add one very well-built house'],i=>{extra=i;sliders('#torRateVars',[['True wind (miles per hour)',80,230,1,gust]],rate)})
})();

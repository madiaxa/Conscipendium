'use strict';
;(function(){
// BEGIN CORE
const rad=Math.PI/180
// Angle of an hour line from the noon line, for h hours from noon. It passes 90° beyond six hours.
const lineAngle=(lat,h)=>Math.atan2(Math.sin(lat*rad)*Math.sin(15*h*rad),Math.cos(15*h*rad))/rad
// Sundial minus even clock, in minutes, for a day of the year. A common approximation, good to about a minute.
function equation(day){const b=360/365*(day-81)*rad;return 9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b)}
// Minutes to add to the sundial. East is positive.
const correction=(lon,zone,day)=>4*(15*zone-lon)-equation(day)
const clock=m=>{const t=((Math.round(m)%1440)+1440)%1440;return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
// END CORE
const months=['January','February','March','April','May','June','July','August','September','October','November','December'],lengths=[31,28,31,30,31,30,31,31,30,31,30,31]
function date(day){let m=0;while(day>lengths[m])day-=lengths[m++];return day+' '+months[m]}
const hours=[-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7]
const label=h=>h===0?12:(h+11)%12+1
let lat=40,south=false
// Lines from the center (x, y) to a frame that is half wide on each side, up above and down below the center.
function plate(x,y,half,up,down,size,ink,accent){
 let g='<rect x="'+(x-half)+'" y="'+(y-up)+'" width="'+2*half+'" height="'+(up+down)+'" fill="none" stroke="'+ink+'" stroke-width="'+size/14+'"/>'
 for(const h of hours){
  // Seen from above, morning lies on the left in the north and on the right in the south.
  const a=lineAngle(lat,h)*rad*(south?-1:1),dx=Math.sin(a),dy=-Math.cos(a)
  // The number stands one letter inside the frame, and the line stops short of it.
  const r=Math.min(Math.abs(dx)>1e-9?(half-size)/Math.abs(dx):1e9,dy<0?(up-size)/-dy:dy>1e-9?(down-size)/dy:1e9)
  const s=r-size
  g+='<path d="M'+x+' '+y+'L'+(x+dx*s).toFixed(2)+' '+(y+dy*s).toFixed(2)+'" stroke="'+(h?ink:accent)+'" stroke-width="'+size/(h?14:7)+'" fill="none"/>'
  g+='<text x="'+(x+dx*r).toFixed(2)+'" y="'+(y+dy*r+size*.35).toFixed(2)+'" font-size="'+size+'" font-family="sans-serif" text-anchor="middle" fill="'+(h?ink:accent)+'">'+label(h)+'</text>'
 }
 return g
}
function show(){
 $('#sdPlot').innerHTML=plate(310,320,280,290,80,20,'var(--ink)','var(--red)')+'<circle cx="310" cy="320" r="5" fill="var(--red)"/>'+svgTag(310,362,'center','red','middle')
 $('#sdRead').innerHTML='<b>The style rises at '+lat+'°.</b> The 1 o’clock line lies '+round(lineAngle(lat,1),1)+'° from the noon line, and the 12 points '+(south?'south':'north')+'.'+(lat<20?' So near the equator the lines crowd around noon and the gnomon is low. Draw them with care.':'')
 $('#sdTable').innerHTML=[1,2,3,4,5,6,7].map(h=>'<tr><td>'+h+'</td><td>'+round(lineAngle(lat,h),1)+'°</td></tr>').join('')
}
sliders('#sdLat',[['Latitude (°)',10,65,.5,40]],v=>{lat=v;show()})
bank('#sdHalf',['Northern hemisphere','Southern hemisphere'],i=>{south=i===1;show()})
// One page with the plate above and the gnomon below. One unit is one millimeter.
function sheet(){
 const w=190,rise=Math.tan(lat*rad),base=Math.min(80,75/rise),tall=base*rise,x0=20,y0=250
 let g='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="262mm" viewBox="0 0 '+w+' 262"><rect width="100%" height="100%" fill="white"/>'
 g+=plate(95,125,85,105,30,7,'black','black')
 g+='<text x="95" y="10" font-size="5" font-family="sans-serif" text-anchor="middle">Sundial for latitude '+lat+'° '+(south?'south':'north')+'. The 12 points '+(south?'south':'north')+'.</text>'
 // The gnomon, with a flap on each half of its base.
 g+='<path d="M'+x0+' '+(y0-10)+'h'+base.toFixed(2)+'v'+(-tall).toFixed(2)+'z" fill="none" stroke="black" stroke-width=".4"/>'
 const half=base/2
 g+='<path d="M'+(x0+4)+' '+(y0-10)+'l3 9h'+(half-10).toFixed(2)+'l3 -9M'+(x0+half).toFixed(2)+' '+(y0-10)+'l3 9h'+(half-10).toFixed(2)+'l3 -9" fill="none" stroke="black" stroke-width=".4"/>'
 g+='<path d="M'+x0+' '+(y0-10)+'h'+base.toFixed(2)+'" stroke="black" stroke-width=".4" stroke-dasharray="2 2"/>'
 g+='<g font-size="4" font-family="sans-serif"><text x="110" y="196">Gnomon. The sharp corner at the left</text><text x="110" y="202">goes to the center of the lines.</text><text x="110" y="208">Cut the solid lines. Fold the dashed</text><text x="110" y="214">line, one flap to each side.</text><path d="M110 226h50M110 223v6M160 223v6" stroke="black" stroke-width=".4"/><text x="110" y="236">This line is 5 cm long.</text></g></svg>'
 return g
}
$('#sdSave').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([sheet()],{type:'image/svg+xml'}))
 a.href=url;a.download='sundial-'+lat+(south?'-south':'-north')+'.svg';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
 $('#sdSaid').textContent='Saved '+a.download+'. Print it at 100%.'
}
sliders('#sdClock',[['Longitude (°, west is negative)',-180,180,.1,-74],['Time zone, hours from UTC',-12,14,.25,-5],['Day of the year',1,365,1,305]],(lon,zone,day)=>{
 const c=correction(lon,zone,day),pts=[];for(let d=1;d<=365;d+=2)pts.push([d,correction(lon,zone,d)])
 const mid=4*(15*zone-lon),lo=Math.floor((mid-17)/20)*20,hi=lo+40>=mid+17?lo+40:lo+80
 plotChart('#sdClockPlot',[['minutes to add to the sundial',pts,'neg']],[1,365,lo,hi],'day of the year','minutes',[[day,c,date(day),'red']])
 const n=Math.round(Math.abs(c))
 $('#sdClockRead').innerHTML=date(day)+'. <b>The Sun is highest at '+clock(720+c)+'.</b> To turn sundial time into clock time, '+(c>=0?'add ':'subtract ')+n+(n===1?' minute.':' minutes.')+(Math.abs(c)>150?' That is a large difference. Check the sign of your longitude and the time zone.':'')
})
})();

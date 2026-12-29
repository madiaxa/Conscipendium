'use strict';
;(function(){
// BEGIN CORE
// Kilometers, hours. x points east and y north. Directions are degrees clockwise from north.
const way=deg=>[Math.sin(deg*Math.PI/180),Math.cos(deg*Math.PI/180)]
function nearest(x,y,deg){
 const [u,v]=way(deg),along=x*u+y*v
 return along<=0?{gap:Math.hypot(x,y),along:0}:{gap:Math.abs(x*v-y*u),along}
}
// The smallest gap for any turn of up to 30 degrees to either side.
function worst(x,y,deg){
 let best={gap:Infinity}
 for(let turn=-30;turn<=30;turn++){const n=nearest(x,y,deg+turn);if(n.gap<best.gap)best={...n,turn}}
 return best
}
const least=(p,n)=>1-(1-p)**n
const leave=(away,speed,pack,road,aside=5)=>({have:60*away/speed,need:pack+60*aside/road})
// END CORE
const safe=5

sliders('#chaseOddsVars',[['Trips',1,40,1,8],['One tornado in this many trips',4,15,1,8]],(n,k)=>{
 const p=least(1/k,n)
 $('#chaseOdds').innerHTML='<b>'+round(100*p,0)+'% chance of at least one tornado</b> in '+n+(n===1?' trip':' trips')+'. In '+round(100*(1-p),0)+' of 100 such series you would see none at all.'
})

let east=7,south=0,toward=45,speed=50
function map(){
 const k=24,X=x=>250+x*k,Y=y=>215-y*k,straight=nearest(east,-south,toward),bad=worst(east,-south,toward),r=22
 const at=(deg,d)=>{const [u,v]=way(deg);return [X(u*d),Y(v*d)]}
 let fan='M'+X(0)+' '+Y(0);for(let a=-30;a<=30;a+=5)fan+='L'+at(toward+a,r).map(v=>v.toFixed(1)).join(' ')
 let g='<clipPath id="chaseClip"><rect x="0" y="0" width="620" height="420"/></clipPath><g clip-path="url(#chaseClip)"><path d="'+fan+'Z" fill="var(--tint)"/>'
 g+='<circle cx="'+X(east)+'" cy="'+Y(-south)+'" r="'+safe*k+'" fill="none" stroke="var(--neg)" stroke-width="2" stroke-dasharray="7 6"/>'
 g+=svgArrow(X(0),Y(0),...at(toward,7.5),'red',5)+'<path d="M'+(X(0)-13)+' '+(Y(0)-13)+'h26l-13 28Z" fill="var(--red)"/><circle cx="'+X(east)+'" cy="'+Y(-south)+'" r="8" fill="var(--ink)"/></g>'
 g+=svgTag(X(0)-18,Y(0)+5,'tornado','red','end')+svgTag(X(east),Y(-south)+30,'you','ink','middle')
 g+=svgArrow(40,62,40,22,'muted',3)+svgTag(40,84,'N','muted','middle')+svgSeg(20,400,20+5*k,400,'ink',3)+svgTag(20+2.5*k,388,'5 km','ink','middle')
 $('#chasePos').innerHTML=g
 const behind=bad.along===0,minutes=60*bad.along/speed
 const line=straight.along===0?'On a straight line it moves away from you.':'On a straight line it passes you at '+round(straight.gap,1)+' km, in '+round(60*straight.along/speed,0)+' minutes.'
 $('#chasePosRead').innerHTML=line+' '+(behind?'<b>No turn of up to 30° brings it closer.</b>':'<b>After a turn it could come within '+round(bad.gap,1)+' km</b>, in about '+round(minutes,0)+' minutes.')+' '+(Math.min(bad.gap,Math.hypot(east,south))<safe?'That is too close. Move farther to the side of its path.':'You keep more than '+safe+' km, as long as you go on watching.')
}
const box=$('#chasePosVars')
range(box,'chaseEast','You are east of it (km)',-8,12,1,7,v=>{east=v;map()},v=>round(v,0))
range(box,'chaseSouth','You are south of it (km)',-7,7,1,0,v=>{south=v;map()},v=>round(v,0))
const compass=v=>({0:'north',45:'northeast',90:'east',135:'southeast'})[v]||v+'°'
range(box,'chaseToward','It moves toward',0,135,15,45,v=>{toward=v;map()},compass)
range(box,'chaseSpeed','Its speed (km/h)',10,100,5,50,v=>{speed=v;map()})
map()

sliders('#chaseLeaveVars',[['Speed of the tornado (km/h)',10,110,5,40],['Its distance from you (km)',2,20,1,10],['Minutes until you drive off',0,8,1,2],['Your speed on the road (km/h)',30,90,5,60]],(v,d,pack,road)=>{
 const t=leave(d,v,pack,road),margin=t.have-t.need
 $('#chaseLeave').innerHTML='It could reach your place in '+round(t.have,1)+' minutes. You need '+round(t.need,1)+' minutes to get 5 km to the side. '+(margin<0?'<b>You are too late by '+round(-margin,1)+' minutes.</b> You should have left long before.':'<b>Your margin is '+round(margin,1)+' minutes.</b> '+(margin<10?'One closed road or one slow truck can use that up. Leave now.':'Keep it that way as the storm comes closer.'))
})

askSeries('chaseGo',[
 ['The tornado is 9 km away and seems to stand still, but it is getting larger.',2,'A tornado that grows without moving sideways is probably coming toward you. Drive away at a right angle to its path.',['Take photographs while it stands still','Wait until it moves','Leave to the side now']],
 ['The best view is on the far side of a curtain of heavy rain, five minutes away.',1,'Inside the rain you would be blind, with large hail and perhaps the tornado behind it. Go around at a distance or do without the view.',['Drive through with the lights on','Do not cross it','Cross it if others do']],
 ['The storm is still far off, the sky above you is blue, and you hear thunder.',0,'Lightning can strike far from the rain. If you hear thunder, you are within reach.',['Get into the car','Stay outside until it rains','Stand under a tree']],
 ['It is 20 minutes after sunset. The radar shows strong rotation 15 km ahead.',2,'In the dark you see neither the cloud nor water on the road. The day is over, however good the radar looks.',['Go on slowly','Use the lightning to see','Stop for the night']],
 ['You reach a farmhouse with its roof gone. The storm goes on without you.',1,'You may be the first help to arrive. Call, stay clear of wires and gas, and give first aid if it is safe.',['Report it and drive on','Stop, call for help and assist','Film it for the news']],
 ['Your phone suggests a dirt road that is 6 km shorter. It has rained here.',0,'Wet dirt can stop a car within meters. Then you have no way out at all.',['Stay on the paved road','Take it quickly','Take it with one wheel on the grass']]
],[],'Choose an answer.')
})();

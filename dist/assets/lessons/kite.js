'use strict';
;(function(){
// BEGIN CORE
// The kite on this page. SI units. Helmbold's formula gives the lift slope of a short wing.
const area=.5*.9*.8,weight=.05*9.81,shape=.8*.8/area,tilt=20*Math.PI/180
const lifting=2*Math.PI*shape/(2+Math.sqrt(shape*shape+4))*tilt,dragging=.1+lifting*lifting/(Math.PI*shape*.8)
function pull(kmh){
 const q=.5*1.225*(kmh/3.6)**2*area,up=q*lifting-weight,back=q*dragging
 return {up,back,force:Math.hypot(Math.max(0,up),back),angle:Math.atan2(up,back)*180/Math.PI}
}
const height=(line,angle)=>1.5+line*Math.sin(angle*Math.PI/180)
// END CORE

sliders('#kiteHighVars',[['Line let out (m)',10,150,5,50],['Angle of the line above the ground (°)',10,80,5,50]],(line,angle)=>{
 const h=height(line,angle),along=line*Math.cos(angle*Math.PI/180),k=270/160,x0=300,y0=290
 const x=x0+along*k,y=y0-h*k
 let g=svgSeg(20,y0,600,y0,'ink',2)+svgSeg(x0-line*k,y0+9,x0+line*k,y0+9,'red',5)+svgTag(x0,326,'keep clear, '+line+' m on every side','red','middle')
 const top=y0-60*k
 g+=svgSeg(20,top,600,top,'neg',2,'8 6')+svgTag(20,top-8,'60 m','neg')
 g+=svgSeg(x0,y0-3,x,y,'ink',2)+'<circle cx="'+x0+'" cy="'+(y0-10)+'" r="5" fill="var(--ink)"/><path d="M'+x.toFixed(1)+' '+(y-14).toFixed(1)+'l12 12l-12 20l-12 -20Z" fill="var(--red)"/>'
 g+=svgTag(20,24,'seen from the side','muted')+svgTag(x>470?x-18:x+18,Math.max(48,y),round(h,0)+' m',"ink",x>470?'end':'start')
 $('#kiteHigh').innerHTML=g
 $('#kiteHighRead').innerHTML='<b>The kite is about '+round(h,0)+' m above the ground.</b> You need '+line+' m without power lines, roads, trees or people in every direction. '+(h>60?'This is above the limit of 60 m in the United Kingdom.':'This is below the limit of 60 m in the United Kingdom.')
})

const forces=[[1,'Calm','Smoke rises straight up.'],[6,'Force 1, light air','Only smoke shows the direction.'],[12,'Force 2, light breeze','You feel wind on your face, and leaves rustle.'],[20,'Force 3, gentle breeze','Leaves and small twigs move all the time.'],[29,'Force 4, moderate breeze','Small branches move, and dust rises.'],[39,'Force 5, fresh breeze','Small trees begin to sway.'],[50,'Force 6, strong breeze','Large branches move, and wires whistle.']]
sliders('#kiteWindVars',[['Wind (km/h)',0,48,1,12]],v=>{
 const p=pull(v),name=forces.find(f=>v<f[0])||forces[6]
 plotChart('#kiteWind',[['pull',Array.from({length:49},(_,i)=>[i,pull(i).up<0?0:pull(i).force/9.81]),'red']],[0,48,0,4],'Wind (km/h)','Pull (weight of so many kilograms)',[[v,p.up<0?0:p.force/9.81,'','ink']])
 const advice=p.up<=0?'Too weak. The sail cannot carry the kite.':v<10?'Weak. You need a helper and a long launch.':v<=22?'Good for this kite.':v<=29?'Lively. Wear gloves, lengthen the tail, and do not let a child hold the line alone.':'Too strong for this kite. The sticks may break, and a crash can hurt somebody.'
 $('#kiteWindRead').innerHTML='<b>'+name[1]+'.</b> '+name[2]+' '+(p.up<=0?'':'The line pulls like a weight of '+commas(Math.round(p.force/9.81*100)*10)+' g. ')+advice
})

askSeries('kiteTune',[
 ['The kite swings wildly from side to side.',0,'More tail pulls the bottom downwind and calms the swing. Less tail would make it worse.',['Lengthen the tail','Shorten the tail','Slide the ring toward the tail']],
 ['The wind has grown strong. The kite pulls hard and the cross stick bends.',1,'With the ring nearer the nose, the sail lies flatter and catches less wind. If that is not enough, stop flying.',['Slide the ring toward the tail','Slide the ring toward the nose','Let out more line']],
 ['The wind is weak. The kite rises a little and then sinks back, tail first.',2,'A tail first descent means the sail is tilted so far that the air breaks away from it. The ring has to go toward the nose, although the wind is weak.',['Add more tail','Slide the ring toward the tail','Slide the ring toward the nose']],
 ['The kite dives toward the ground on the left.',1,'Without tension it cannot fly into the ground. Pulling makes it faster in the direction in which its nose points.',['Pull hard','Let the line run and step toward it','Run to the right']],
 ['A road lies 40 m downwind, and you have 60 m of line out.',0,'A kite can land anywhere within the length of its line. Move before something happens, not after.',['Bring it in and move','Fly it higher','Ask a friend to watch the cars']],
 ['The kite flies well. You hear thunder far away.',2,'If you can hear thunder, lightning can reach you. Stop at once and go into a building or a closed car.',['Shorten the line to 20 m','Fly until the rain begins','Stop and take shelter']]
],[],'Choose an answer.')
})();

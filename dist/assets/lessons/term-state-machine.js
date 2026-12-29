'use strict';
;(function(){
 let s=1,msg='The door is closed.';const N=['open','closed','locked'],X=[90,310,530]
 const M={push:[0,0,2],pull:[1,1,2],lock:[0,2,2],unlock:[1,1,1]};M.unlock=[0,1,1]
 const act=(e,l)=>()=>{const t=M[e][s];msg=t===s?l+' has no effect while the door is '+N[s]+'.':l+': the door goes from '+N[s]+' to '+N[t]+'.';s=t;draw()}
 const draw=()=>{let g='';N.forEach((n,i)=>{g+=svgDot(X[i],100,46,i===s?'red':'soft',i===s?'red':'ink')+'<text x="'+X[i]+'" y="106" text-anchor="middle" fill="var(--'+(i===s?'paper':'ink')+')">'+n+'</text>'})
  g+=svgArrow(258,80,142,80,'neg',3)+svgTag(200,68,'push','neg','middle')+svgArrow(142,122,258,122,'neg',3)+svgTag(200,148,'pull shut','neg','middle')+svgArrow(362,80,478,80,'neg',3)+svgTag(420,68,'lock','neg','middle')+svgArrow(478,122,362,122,'neg',3)+svgTag(420,148,'unlock','neg','middle')
  termShow(164,'Three states of a door joined by arrows for the allowed changes',g);termSay(msg)}
 termButtons([['Push',act('push','Push')],['Pull shut',act('pull','Pull')],['Lock',act('lock','Lock')],['Unlock',act('unlock','Unlock')]]);draw()
})()

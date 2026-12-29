'use strict';
;(function(){
 termSliders([['Volume left at the top (cm³)',20,150,1,50]],v=>{
  const r=(500+v)/v,e=1-r**-.4,h=v*.3
  let g=''
  ;[[150,'piston at the bottom',150+h],[420,'piston at the top',h]].forEach(([x,t,H])=>{g+=svgBox(x-60,24,120,H,'tint')+svgBox(x-60,24+H,120,34,'ink')+svgPath('M'+(x-62)+' 235V22H'+(x+62)+'V235','muted',4)+svgTag(x,262,t,'ink','middle')})
  g+=svgTag(222,100,commas(500+v)+' cm³','red')+svgTag(492,44,v+' cm³','red')
  termShow(274,'A cylinder with the piston at the bottom and at the top',g)
  return 'The ratio is (500 + '+v+') / '+v+' = '+round(r,1)+'. An ideal engine of this kind would turn '+Math.round(e*100)+'% of the heat into work. '+(r>14?'Ordinary gasoline would knock here. Diesel engines work in this range, because they compress air alone.':r<8?'Early cars ran at such low ratios.':'This is the range of modern gasoline engines.')
 })
})()

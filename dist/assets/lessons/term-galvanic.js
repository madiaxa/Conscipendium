'use strict';
;(function(){
 termSliders([['Area of the copper (cm²)',1,500,1,400],['Area of the steel (cm²)',1,500,1,5]],(c,s)=>{
  const q=c/s,sz=v=>Math.sqrt(v)*7;let g=svgBox(150-sz(c)/2,95-sz(c)/2,sz(c),sz(c),'soft','ink')+svgTag(150,200,'copper','ink','middle')+svgBox(470-sz(s)/2,95-sz(s)/2,sz(s),sz(s),'red')+svgTag(470,200,'steel','red','middle')
  termShow(214,'Two squares whose areas show the wet areas of copper and steel',g)
  return 'Each square centimeter of steel has to supply electrons for '+round(q,q<10?2:0)+' cm² of copper. '+(q>20?'The attack is concentrated on little steel, which will be eaten quickly.':q>2?'The steel suffers clearly more than it would alone.':'The damage is spread thinly over the steel.')
 })
})()

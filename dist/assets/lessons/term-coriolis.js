'use strict';
;(function(){
 termSliders([['Turns while the ball rolls to the edge',-.5,.5,.05,.25]],w=>{
  let g='';const R=105
  ;[[155,'seen from outside'],[465,'seen on the disk']].forEach(([cx,t],k)=>{
   g+=svgDot(cx,125,R,'soft','muted');const p=steps(0,1,60).map(s=>{const a=k?-2*Math.PI*w*s:0;return [cx+R*s*Math.sin(-a),125-R*s*Math.cos(a)]})
   g+=svgLine(p,'red',4)+svgDot(...p.at(-1),8,'red')+svgDot(cx,125,5)+svgTag(cx,262,t,'ink','middle')
   if(!k){const a=2*Math.PI*w;g+=svgSeg(cx,125,cx-R*Math.sin(a),125-R*Math.cos(a),'neg',2,'6 5')}else g+=svgSeg(cx,125,cx,20,'neg',2,'6 5')
  })
  termShow(274,'The path of a rolling ball seen from outside and by somebody who turns with the disk',g)
  return w===0?'The disk stands still, and both views agree.':'From outside the ball goes straight, and the dashed mark on the disk turns away to the '+(w>0?'left':'right')+'. On the disk the mark stands still, and the ball bends to the '+(w>0?'right, as in the northern half of Earth.':'left, as in the southern half.')
 })
})()

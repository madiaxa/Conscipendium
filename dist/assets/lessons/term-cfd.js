'use strict';
;(function(){
 termSliders([['Boxes from the wall to the free flow',2,40,1,4]],n=>{
  const u=y=>1-Math.exp(-y/.08),X=y=>50+y*540,Y=s=>230-s*180
  let g=svgSeg(50,230,590,230,'ink',3),err=0
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,m=steps(a,b,20).reduce((s,y)=>s+u(y),0)/21;err=Math.max(err,...steps(a,b,20).map(y=>Math.abs(u(y)-m)));g+=svgBox(X(a),Y(m),X(b)-X(a),230-Y(m),'tint','muted')}
  g+=svgLine(steps(0,1,200).map(y=>[X(y),Y(u(y))]),'red',4)+svgTag(50,256,'wall','ink')+svgTag(590,256,'free flow','muted','end')+svgTag(50,28,'speed','red')
  termShow(268,'The true speed as a curve and the value stored in each box as a step',g)
  return n+' boxes across. The largest error is '+Math.round(err*100)+'% of the free speed. '+(n<6?'The whole layer hides inside the first box.':n<20?'The layer begins to show.':'The layer is visible.')+' In three dimensions and time, this grid costs about '+commas((n/2)**4)+' times as much as one with 2 boxes.'
 })
})()

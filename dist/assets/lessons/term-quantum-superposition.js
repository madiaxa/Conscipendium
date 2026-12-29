'use strict';
;(function(){
 termChoice(['Diagonal photons','Shuffled: up–down or left–right'],(pick,angle)=>{
  const share=pick?.5:Math.cos((angle-45)*Math.PI/180)**2,r=angle*Math.PI/180,c=Math.cos(r),s=Math.sin(r),n=Math.round(1000*share)
  // Angles are counted from the horizontal.
  let g=svgTag(105,26,'photons','muted','middle')+(pick?svgSeg(50,115,160,115,'ink',4)+svgSeg(105,60,105,170,'ink',4):svgSeg(66,154,144,76,'ink',4))
  g+=svgTag(300,26,'filter','muted','middle')+svgDot(300,115,64,'soft','muted')+svgSeg(300-62*c,115+62*s,300+62*c,115-62*s,'red',5)
  g+=svgTag(505,26,'passed','muted','middle')+svgBox(420,90,170,50,'soft','muted')+svgBox(420,90,170*share,50,'red')+svgTag(505,176,commas(n)+' of 1,000','ink','middle')
  termShow(200,'The direction of the photons, the direction of the filter and the share that passes',g)
  return 'With the filter at '+angle+'° to the horizontal, about '+commas(n)+' of 1,000 photons pass. '+(pick?'The shuffled group gives this at every angle.':angle===45?'All of them pass, which no shuffle can do.':angle===135?'None passes, which no shuffle can do.':angle%90===0?'Here the two groups behave alike.':'The number depends on the angle.')
 },[['Angle of the filter (°)',0,180,5,90]])
})()

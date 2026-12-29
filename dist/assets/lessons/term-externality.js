'use strict';
;(function(){
 termSliders([['Night hours',0,8,1,6],['Charge for each night hour',0,30,1,0]],(h,t)=>{
  const gain=k=>30-4*(k-1),harm=k=>6+3*(k-1);let own=0,all=0;for(let k=1;k<=8;k++){if(gain(k)-t>0)own=k;if(gain(k)-harm(k)>0)all=k}
  let g=svgSeg(40,180,600,180,'muted'),B=0,N=0
  for(let k=1;k<=8;k++){const x=50+(k-1)*68,on=k<=h;if(on){B+=gain(k);N+=harm(k)}g+=svgBox(x,180-gain(k)*4.4,26,gain(k)*4.4,on?'neg':'line')+svgBox(x+28,180-harm(k)*4.4,26,harm(k)*4.4,on?'red':'line')+svgTag(x+27,206,k,'muted','middle')}
  g+=svgTag(600,22,'left: saving, right: harm','muted','end')
  termShow(216,'Pairs of bars for the saving and the harm of each night hour',g)
  return h+' hours save the bakery '+B+' and cost the neighbors '+N+', so together the gain is '+String(B-N).replace('-','−')+'. With this charge the bakery would choose '+own+'. For everybody together '+all+' would be best.'+(own===all?' The charge has brought the two in line.':'')
 })
})()

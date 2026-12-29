'use strict';
;(function(){
 const V=x=>(2*x-1)*Math.log(x/(1-x)),S=(p)=>{const w=.003,f=.00711,F=(p-w)/(f-w);return [(V(p)+(F-1)*V(w)-F*V(f))/F,F]}
 termSliders([['Share of uranium-235 reached (%)',.8,90,.1,5]],p=>{
  const T=S(.9)[0],X=steps(.75,90,200),[s,F]=S(p/100);termPlot('Work for each kilogram of natural uranium, compared with the way to 90%',[['',X.map(x=>[x,100*S(x/100)[0]/T]),'red']],[0,90,0,100],'Uranium-235 (%)','Work done (%)',[[p,100*s/T,'','ink']])
  return 'At '+round(p,1)+'%, '+Math.round(100*s/T)+'% of the work on the way to 90% is done. One kilogram of product takes '+round(F,1)+' kg of natural uranium.'
 })
})()

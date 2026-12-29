'use strict';
;(function(){
 termSliders([['Speed (m/s)',20,80,1,40],['Wingspan (m)',7,20,.5,11]],(v,b)=>{
  const i=x=>2*9000**2/(Math.PI*1.2*x*x*b*b*.8),p=x=>.5*1.2*x*x*16*.03,X=steps(20,80,120),best=(2*9000**2/(Math.PI*1.2*b*b*.8)/(.6*16*.03))**.25
  termPlot('Two kinds of drag against speed',[['induced',X.map(x=>[x,i(x)]),'red'],['other',X.map(x=>[x,p(x)]),'neg'],['sum',X.map(x=>[x,i(x)+p(x)]),'ink']],[20,80,0,2400],'Speed (m/s)','Drag (N)',[[v,i(v)+p(v),'','ink']])
  return 'At '+v+' m/s the induced drag is '+commas(i(v))+' N and the other drag '+commas(p(v))+' N. The sum is smallest near '+Math.round(best)+' m/s, where the two are equal. A longer span lowers the induced part.'
 })
})()

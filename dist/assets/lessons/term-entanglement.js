'use strict';
;(function(){
 const kinds=[['Entangled pair',1,1,'They agree in both directions, although each single result is random.'],['Mixture of 00 and 11',1,.5,'They agree in the first direction only. In the second they agree by chance.'],['Two separate random qubits',.5,.5,'They agree only by chance.']]
 termChoice(kinds.map(k=>k[0]),i=>{
  const [,a,b,why]=kinds[i];let g=''
  ;[['First direction',a],['Second direction',b]].forEach(([name,v],j)=>{const y=50+80*j;g+=svgTag(20,y,name,'ink')+svgBox(20,y+12,460,30,'soft','muted')+svgBox(20,y+12,460*v,30,'red')+svgTag(500,y+35,100*v+'%','ink')})
  termShow(190,'Share of pairs with equal results in two directions',g);return why
 })
})()

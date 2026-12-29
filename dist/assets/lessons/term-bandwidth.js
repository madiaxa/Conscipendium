'use strict';
;(function(){
 termSliders([['Server (Mb/s)',20,1000,20,400],['Home line (Mb/s)',20,1000,20,80],['Wi-Fi (Mb/s)',20,1000,20,300]],(...v)=>{
  const low=Math.min(...v),names=['server','home line','Wi-Fi'];let g=''
  v.forEach((b,i)=>{const h=10+b*.13;g+=svgBox(20+i*195,100-h/2,190,h,b===low?'tint':'soft',b===low?'red':'muted')+svgTag(115+i*195,204,names[i],b===low?'red':'ink','middle')+svgTag(115+i*195,228,b+' Mb/s','muted','middle')})
  const h=(10+low*.13)*.5;g+=svgArrow(24,100,600,100,'neg',Math.max(4,h*.5))
  termShow(240,'Three pipes in a row whose heights show their capacity, with the flow limited by the narrowest',g)
  return 'At most '+low+' megabits, or '+round(low/8,1)+' megabytes, arrive each second. The file needs at least '+commas(600*8/low)+' seconds. The limit is the '+names.filter((_,i)=>v[i]===low).join(' and the ')+'.'
 })
})()

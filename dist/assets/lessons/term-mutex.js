'use strict';
;(function(){
 const W=[[['A reads 5',5,5,'–'],['B reads 5',5,5,5],['A adds 1 and writes 6',6,6,5],['B adds 1 and writes 6',6,6,6]],[['A locks and reads 5',5,5,'–'],['B finds the lock closed and waits',5,5,'–'],['A writes 6 and unlocks',6,6,'–'],['B locks, reads 6, writes 7, unlocks',7,6,7]]]
 termChoice(['Without a mutex','With a mutex'],(k,n)=>{
  const s=n?W[k][n-1]:['Nothing has happened yet',5,'–','–'];let g=''
  ;[['thread A',30,s[2],'neg'],['counter',230,s[1],'red'],['thread B',430,s[3],'neg']].forEach(([t,x,v,c])=>{g+=svgBox(x,40,160,76,'soft',c,6)+svgTag(x+80,28,t,c,'middle')+svgTag(x+80,86,v,'ink','middle')})
  termShow(130,'The counter and the private copies of two threads',g)
  return s[0]+'. '+(n===4?(k?'The counter shows 7, as it should.':'The counter shows 6 although two were added. One addition is lost.'):'')
 },[['Step',0,4,1,0]])
})()

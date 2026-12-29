'use strict';
;(function(){
 termSliders([['Number of items n (power of ten)',1,7,1,2]],k=>{
  const n=10**k,rows=[['log₂ n',Math.log2(n)],['n',n],['n log₂ n',n*Math.log2(n)],['n²',n*n]]
  const time=s=>{const t=s/1e9;return t<1e-6?'under a millionth of a second':t<1?t.toPrecision(2)*1+' s':t<120?round(t,0)+' s':t<172800?round(t/3600,1)+' hours':commas(t/86400)+' days'}
  const word=s=>s<1e6?commas(s):s<1e9?round(s/1e6,0)+' million':s<1e12?round(s/1e9,0)+' billion':round(s/1e12,0)+' trillion'
  let g=''
  rows.forEach(([name,s],i)=>{const y=36+i*52;g+=svgTag(110,y+6,name,'ink','end')+svgBox(124,y-14,Math.max(3,Math.log10(s)*27),28,i===3?'red':'neg')+svgTag(136+Math.max(3,Math.log10(s)*27),y+6,word(s),'muted')})
  termShow(214,'Steps needed by four methods, drawn so that each equal length means ten times as many',g)
  return 'For n = '+commas(n)+', the n² method takes '+time(n*n)+' and the n log n method takes '+(n*Math.log2(n)/1e9<1e-6?'under a millionth of a second':time(n*Math.log2(n)))+'. The bars are on a scale where each equal step means ten times more.'
 })
})()

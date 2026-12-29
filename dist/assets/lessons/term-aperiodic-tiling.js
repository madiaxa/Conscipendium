'use strict';
;(function(){
 let row='L';for(let i=0;i<9;i++)row=[...row].map(c=>c==='L'?'LS':'L').join('')
 termSliders([['Shift (letters)',1,34,1,5]],s=>{
  const n=40;let good=0,g=svgTag(10,28,'row','muted')+svgTag(10,118,'the same row, shifted','muted')
  for(let i=0;i<n;i++){const a=row[i],b=row[i+s],ok=a===b;good+=ok;g+=svgBox(10+i*15,40,13,40,a==='L'?'red':'line')+svgBox(10+i*15,130,13,40,b==='L'?'red':'line');if(!ok)g+=svgTag(16+i*15,200,'×','ink','middle')}
  termShow(212,'Two rows of long and short pieces, the second shifted, with a cross where they differ',g)
  return 'With a shift of '+s+', '+good+' of 40 places agree. '+([5,8,13,21,34].includes(s)?'This is one of the best shifts, and some places still disagree somewhere along the row.':'Try 5, 8, 13, 21 and 34. They come closer and closer without ever fitting the whole endless row.')
 })
})()

'use strict';
;(function(){
 termChoice(['By time','By frequency'],(k,n)=>{
  const c=['red','neg','ink','muted','pos','line','body','tint'];let g=svgBox(60,20,540,180,'soft','ink')
  if(k){for(let i=0;i<n;i++)g+=svgBox(62,22+i*176/n,536,176/n-2,c[i])}else for(let i=0;i<24;i++)g+=svgBox(62+i*22.33,22,21,176,c[i%n])
  g+=svgTag(600,228,'time','ink','end')+'<text x="40" y="190" transform="rotate(-90 40 190)" fill="var(--ink)">frequency</text>'
  termShow(238,'The line divided among callers, one color for each',g)
  return (n===1?'One caller has':n+' callers share')+' the line. '+(k?'Each has '+(n===1?'the whole band':'1/'+n+' of the band')+' all the time.':'Each has the whole band '+(n===1?'all the time.':'for 1/'+n+' of the time.'))+' Either way, each can send '+round(100/n,1)+'% of what the line can carry.'
 },[['Callers',1,8,1,3]])
})()

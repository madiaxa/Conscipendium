'use strict';
;(function(){
 termChoice(['Shifts only','+ one mirror','+ two mirrors','+ diagonal mirrors'],i=>{
  const s=80,part=[1,2,4,8][i],shape=['M0 0H80V80H0Z','M0 0H40V80H0Z','M0 0H40V40H0Z','M0 0L40 40H0Z'][i],mark='M8 14L22 20L12 30Z'
  const M=[[1,0,0,1,0,0],[-1,0,0,1,80,0],[1,0,0,-1,0,80],[-1,0,0,-1,80,80],[0,1,1,0,0,0],[0,1,-1,0,80,0],[0,-1,1,0,0,80],[0,-1,-1,0,80,80]].slice(0,part)
  const pt=i===3?'M5 14L14 32L5 34Z':mark
  let g='';for(let r=0;r<3;r++)for(let c=0;c<6;c++)for(const m of M)g+='<g transform="translate('+(70+c*s)+' '+(10+r*s)+') matrix('+m.join(' ')+')"><path d="'+pt+'" fill="var(--ink)"/></g>'
  for(let r=0;r<=3;r++)g+=svgSeg(70,10+r*s,550,10+r*s,'line',1);for(let c=0;c<=6;c++)g+=svgSeg(70+c*s,10,70+c*s,250,'line',1)
  g+='<g transform="translate('+(70+2*s)+' '+(10+s)+')"><path d="'+shape+'" fill="var(--red)" fill-opacity=".22" stroke="var(--red)" stroke-width="3"/></g>'
  termShow(260,'A repeating pattern of small triangles with one fundamental domain marked',g)
  return part===1?'With shifts alone, you need the whole square.':'The mirrors make '+part+' copies inside each square, so 1/'+part+' of it is enough. The marked piece holds exactly one triangle.'
 })
})()

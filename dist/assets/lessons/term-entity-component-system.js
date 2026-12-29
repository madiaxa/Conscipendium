'use strict';
;(function(){
 const C=['place','picture','health','speed'],S=[['drawing',['place','picture']],['battle',['health']],['movement',['place','speed']]];let has=['place','picture']
 $('#termControls').innerHTML='<div class="row">'+C.map((c,i)=>'<label style="display:inline-flex;gap:8px;align-items:center;min-height:38px;margin-right:14px"><input type="checkbox" id="termHas'+i+'"'+(has.includes(c)?' checked':'')+'> '+c+'</label>').join('')+'</div>'
 const draw=()=>{const hit=S.filter(s=>s[1].every(c=>has.includes(c)));let g=svgBox(20,70,120,56,'soft','ink',6)+svgTag(80,104,'jar','ink','middle')
  S.forEach(([n,need],i)=>{const on=hit.some(h=>h[0]===n),y=20+i*62;g+=svgBox(330,y,130,46,on?'tint':'soft',on?'red':'line',6)+svgTag(395,y+29,n,on?'red':'muted','middle')+svgTag(470,y+29,need.length>1?'needs 2':'needs 1','muted')+(on?svgArrow(326,y+23,146,98,'red',3):'')})
  termShow(212,'The jar and the three systems, with arrows from those that act on it',g)
  termSay('The jar has '+(has.join(', ')||'no components')+'. '+(hit.length?'These systems act on it: '+hit.map(h=>h[0]).join(', ')+'.':'No system acts on it. It exists as a number and nothing happens to it.')+(has.includes('speed')&&!has.includes('place')?' Speed without a place is not enough to move.':''))}
 C.forEach((c,i)=>{$('#termHas'+i).onchange=e=>{has=C.filter((_,k)=>$('#termHas'+k).checked);draw()}});draw()
})()

'use strict';
;(function(){
 const mot=[['Quarter turn','rotate(90)'],['Half turn','rotate(180)'],['Mirror','scale(-1,1)']];let k=0,m=-1
 const cell=(x,y)=>{const s=k?'<path d="M0 0L20 -4L14 -18Z" fill="var(--neg)"/>':'<path d="M4 0L20 -9L20 9Z" fill="var(--neg)"/>';let r='';for(let i=0;i<4;i++)r+='<g transform="translate('+x+' '+y+') rotate('+i*90+')">'+s+'</g>';return r}
 const pat=()=>{let g='';for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)g+=cell(i*52,j*52);return g}
 const draw=()=>{const ok=m<0||m<2||k===0;termShow(260,'A repeating pattern, with its moved copy as outlines','<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="260"/></clipPath></defs><g clip-path="url(#termClip)"><g transform="translate(310 130)">'+pat()+(m<0?'':'<g transform="'+mot[m][1]+'">'+pat().replace(/fill="var\(--neg\)"/g,'fill="none" stroke="var(--red)" stroke-width="2.5"')+'</g>')+'</g></g>')
  termSay(m<0?(k?'Pinwheels: each has four slanted blades.':'Bow ties: each has four straight wings.')+' Try a motion.':mot[m][0]+': '+(ok?'the red outlines lie exactly on the pattern. This motion belongs to the group.':'the blades now lean the other way. This motion does not belong to the group.'))}
 termButtons([...mot.map((x,i)=>[x[0],()=>{m=i;draw()}]),['Other pattern',()=>{k^=1;m=-1;draw()}]]);draw()
})()

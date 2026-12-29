'use strict';
;(function(){
 const D=[['Ana','Dale',34],['Ben','Hull',19],['Cleo','Dale',52],['Dov','York',41],['Eve','Hull',63]]
 const Q=[['All of Dale',"SELECT name FROM members WHERE town = 'Dale'",r=>r[1]==='Dale'],['Older than 40','SELECT name FROM members WHERE age > 40',r=>r[2]>40],['Both conditions',"… WHERE town = 'Dale' AND age > 40",r=>r[1]==='Dale'&&r[2]>40],['Either one',"… WHERE town = 'Dale' OR age > 40",r=>r[1]==='Dale'||r[2]>40]]
 termButtons(Q.map(([l,s,f])=>[l,()=>show(s,f)]))
 const show=(s,f)=>{let g=svgTag(20,24,s,'red')+['name','town','age'].map((t,i)=>svgTag(36+i*200,62,t,'muted')).join('')+svgSeg(20,72,600,72,'muted');D.forEach((r,i)=>{const on=f(r);if(on)g+=svgBox(20,78+i*34,580,32,'tint','red',3);g+=r.map((v,j)=>svgTag(36+j*200,100+i*34,v,on?'ink':'muted')).join('')});termShow(256,'The table of members with the matching rows marked',g);const n=D.filter(f);termSay('Result: '+(n.map(r=>r[0]).join(', ')||'no rows')+'. '+(n.length===1?'1 row.':n.length+' rows.'))}
 show(Q[0][1],Q[0][2])
})()

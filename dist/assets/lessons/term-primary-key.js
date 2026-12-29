'use strict';
;(function(){
 const R=[[1,'Ana Ruiz','ana@a.org'],[58,'Ana Ruiz','ruiz@b.net']],N=[['Add 60, Ben Okoro',[60,'Ben Okoro','ben@c.org']],['Add 58, Lin Wei',[58,'Lin Wei','lin@d.org']],['Add a row without an id',[null,'Kai Berg','kai@e.org']]];let T=[...R],msg='The column id is the primary key.'
 const draw=()=>{let g=svgBox(20,8,580,34,'tint','red')+['id','name','email'].map((t,i)=>svgTag([36,130,350][i],31,t,i?'ink':'red')).join('');T.forEach((r,i)=>{g+=svgSeg(20,84+i*40,600,84+i*40,'line')+r.map((t,j)=>svgTag([36,130,350][j],70+i*40,t,j?'ink':'red')).join('')});termShow(170,'A table of members with the columns id, name and email',g);termSay(msg)}
 termButtons([...N.map(([l,r])=>[l,()=>{if(r[0]===null)msg='Refused. The primary key may not be missing.';else if(T.some(t=>t[0]===r[0]))msg='Refused. A row with the id '+r[0]+' exists already.';else{T.push(r);msg='Accepted. The id '+r[0]+' was free.'}draw()}]),['Start again',()=>{T=[...R];msg='The column id is the primary key.';draw()}]]);draw()
})()

'use strict';
;(function(){
 const V=['Smith','O’Brien with a straight quote: O\'Brien',"' OR '1'='1"],R=['Smith',"O'Brien","' OR '1'='1"]
 let safe=false,k=0
 const draw=()=>{const v=R[k],bad=v.includes("'")&&!safe;let g=svgTag(20,24,'typed: '+v,'neg')+svgTag(20,66,'what the database receives','muted')+svgBox(20,78,580,safe?92:50,'soft',bad?'red':'ink',4)
  g+=safe?svgTag(34,110,'command: … WHERE name = ?')+svgTag(34,150,'value: '+v,'neg'):svgTag(34,110,"… WHERE name = '"+v+"'",bad?'red':'ink')
  termShow(182,'The typed text and the command that results',g)
  termSay(safe?'The value travels separately. It is compared as a name, whatever it contains. '+(k===2?'Nobody has this name, so nothing is found.':''):k===0?'The text stays between the quotation marks. All is well.':k===1?'The quotation mark in the name ends the text too early. The command is broken, although nobody meant any harm.':'The condition now says: the name is empty OR 1 equals 1. The second part is true for every row, so everything is returned.')}
 termButtons([['An ordinary name',()=>{k=0;draw()}],['A name with an apostrophe',()=>{k=1;draw()}],['An attack',()=>{k=2;draw()}],['Switch the protection',()=>{safe=!safe;draw()}]]);draw()
})()

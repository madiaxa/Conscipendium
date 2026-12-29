'use strict';
;(function(){
 // The model behind "Choose the next source". Minutes are invented. A source is faster when an earlier one has closed what it depends on.
 const points=['Terms of art','Text of the rule','Version on the client’s date','How courts read it','Later history of the case','Best authority against us']
 const sources=[
  ['Court self-help guide',()=>[10,[0],'It gives the words “security deposit” and the number of the statute.']],
  ['Ask a chatbot',()=>[2,[0],'It gives useful words and three cases. One of them cannot be found anywhere. A lead counts only when you have opened it.']],
  ['The statute',has=>has(0)?[12,[1,2],'You know the section, so you can read all of it and its history line.']:[35,[1,2],'Without the terms of art you try four wrong codes first.']],
  ['Case database',has=>has(1)?[25,[3],'The section number and “good faith” bring the leading decision.']:[70,[3],'Without the section number you read through hundreds of results about deposits.']],
  ['Citator',has=>has(3)?[15,[4],'You read the later cases that cite the decision.']:[5,[],'There is no case to check yet. Come back later.']],
  ['Practice guide in a law library',()=>[30,[0,5],'It explains the terms and discusses the landlord’s best arguments.']]
 ]
 let used=[],closed=new Set(),minutes=0
 function draw(text){
  $('#lrTable').innerHTML=points.map((p,i)=>'<tr><td>'+p+'</td><td>'+(closed.has(i)?'<strong>Closed</strong>':'Open')+'</td></tr>').join('')
  $('#lrRead').textContent=text+' Total: '+minutes+' minutes, '+closed.size+' of '+points.length+' points closed.'+(closed.size===points.length?minutes<=82?' No order that closes everything is faster.':' Everything is closed. A better order needs 82 minutes.':'')
  $$('#lrPick button').forEach((b,i)=>b.setAttribute('aria-pressed',String(used.includes(i))))
 }
 function choose(i){
  if(used.includes(i))return draw('You have already used this source.')
  const [cost,gain,why]=sources[i][1](k=>closed.has(k))
  minutes+=cost;gain.forEach(k=>closed.add(k));if(gain.length)used.push(i)
  draw(sources[i][0]+', '+cost+' minutes. '+why)
 }
 function reset(){used=[];closed=new Set();minutes=0;bank('#lrPick',sources.map(s=>s[0]),choose,-1);draw('Nothing opened yet.')}
 $('#lrAgain').onclick=reset
 reset()
})();

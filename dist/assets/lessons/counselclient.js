'use strict';
;(function(){
 // The model behind "Choose the next question". Each question opens some of six facts.
 const facts=[['Her goal','She wants to go on baking and to be able to eat at the same table as her sister.'],['The promise','Eleven e-mails from the sister promise her half of everything.'],['The deadline','The sister sells the ovens on Friday.'],['A signed paper','There is none.'],['The money','Their mother lent the bakery $15,000.'],['The painful part','Bea took $2,000 from the cash register in May.']]
 const questions=[
  ['What brings you here today?',()=>['“My sister is closing our bakery. She is selling the ovens on Friday!”',[2]]],
  ['Did you sign a contract?',()=>['“No.”',[3]]],
  ['Your sister cheated you, didn’t she?',()=>['“Yes! She always does.” You learn how Bea feels and no fact.',[]]],
  ['How did the two of you run the bakery, from the beginning?',()=>['“Mom lent us $15,000. Lena wrote me that we would share everything. She must have written it ten times. I still have the e-mails.”',[1,4]]],
  ['If this ended well, what would next year look like?',()=>['“I would be baking. And we would have dinner at Mom’s again.”',[0]]],
  ['What have I not asked that I should know?',n=>n>=3?['She looks at the table. “In May I took $2,000 out of the register. I was going to put it back.”',[5]]:['“I don’t think so.” She does not know you well enough yet.',[]]]
 ]
 const limit=5
 let asked=[],known=new Set()
 function draw(text){
  const left=limit-asked.length
  $('#ccTable').innerHTML=facts.map(([name,what],i)=>'<tr><td>'+name+'</td><td>'+(known.has(i)?esc(what):left?'Not known yet':'<strong>Stayed hidden</strong>')+'</td></tr>').join('')
  $('#ccRead').textContent=text+' Facts found: '+known.size+' of '+facts.length+'. '+(left?'Questions left: '+left+'.':known.size===facts.length?'You heard everything that matters.':'The time is over. Begin again and change the order or the questions.')
 }
 function choose(i){
  if(asked.length>=limit)return draw('You have used your five questions.')
  const [answer,gain]=questions[i][1](asked.length)
  asked.push(i);gain.forEach(k=>known.add(k));draw(answer)
 }
 function reset(){asked=[];known=new Set();bank('#ccPick',questions.map(q=>q[0]),choose,-1);draw('Bea is waiting.')}
 $('#ccAgain').onclick=reset
 reset()
})();

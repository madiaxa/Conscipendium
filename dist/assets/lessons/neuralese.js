'use strict';
;(function(){
 // An invented listener. The two numbers pull its belief toward north or south and toward east or west.
 const roads=['North','East','South','West'],pull=[[0,1],[1,0],[0,-1],[-1,0]]
 const phrases=[['It comes from the north',[.91,.03,.03,.03]],['It comes from the east',[.03,.91,.03,.03]],['North or east',[.47,.47,.03,.03]],['Anywhere but the south',[.32,.32,.04,.32]],['I do not know',[.25,.25,.25,.25]]]
 let message=[1.2,1.1],guess=-1
 function belief(m){const w=pull.map(d=>Math.exp(2*(d[0]*m[0]+d[1]*m[1]))),all=w.reduce((a,b)=>a+b,0);return w.map(x=>x/all)}
 function apart(p,q){return p.reduce((s,x,i)=>s+x*Math.log2(x/q[i]),0)}
 function translate(){
  const p=belief(message),d=phrases.map(f=>apart(p,f[1])),best=d.indexOf(Math.min(...d)),open=guess>=0
  const cells=b=>b.map(x=>'<td>'+Math.round(100*x)+'%</td>').join('')
  $('#nzTable').innerHTML='<table><thead><tr><th>Message</th>'+roads.map(r=>'<th>'+r+'</th>').join('')+'<th>Distance (bits)</th></tr></thead><tbody><tr><td><strong>'+message.map(x=>round(x,1)).join(', ').replaceAll('-','−')+'</strong></td>'+cells(p)+'<td></td></tr>'+phrases.map((f,i)=>'<tr><td>'+f[0]+'</td>'+cells(f[1])+'<td>'+(open?d[i].toFixed(2):'?')+'</td></tr>').join('')+'</tbody></table>'
  $('#nzRead').textContent=!open?'Choose the phrase that would leave a person with the most similar belief.':(guess===best?'Yes. ':'Another phrase is closer. ')+'The best translation on this list is “'+phrases[best][0]+'” at '+d[best].toFixed(2)+' bits.'+(d[best]>.5?' Even so, it fits badly. The list has no phrase for this message.':'')
 }
 sliders('#nzMessage',[['First number',-1.5,1.5,.1,1.2],['Second number',-1.5,1.5,.1,1.1]],(a,b)=>{message=[a,b];translate()})
 bank('#nzGuess',phrases.map(f=>f[0]),i=>{guess=i;translate()},-1)

 // Averages from table 1 of the Coconut paper (arXiv 2412.06769): correct answers in percent, then tokens.
 const tasks=[['Arithmetic word problems','GSM8k',[42.9,25],[16.5,2.2],[34.1,8.2]],['Short logic problems','ProntoQA',[98.8,92.5],[93.8,3],[99.8,9]],['Logic with many paths','ProsQA',[77.5,49.4],[76.7,8.2],[97,14.2]]]
 bank('#nzTask',tasks.map(t=>t[0]),i=>{
  const [name,set,full,none,hidden]=tasks[i],row=(n,v)=>'<tr><td>'+n+'</td><td>'+v[1].toFixed(1)+'</td><td>'+v[0].toFixed(1)+'%</td></tr>',gain=hidden[0]-full[0]
  $('#nzResults').innerHTML='<table><thead><tr><th>Way of reasoning</th><th>Tokens</th><th>Correct</th></tr></thead><tbody>'+row('Written steps',full)+row('No steps',none)+row('Hidden steps',hidden)+'</tbody></table>'
  $('#nzTrade').textContent=name+' (the set '+set+'). Hidden steps use '+Math.round(100*(1-hidden[1]/full[1]))+'% fewer tokens than written ones, and the share of correct answers is '+Math.abs(gain).toFixed(1)+' percentage points '+(gain>0?'higher.':'lower.')
 })

 // Token counts made with o200k_base on 24 December 2026.
 const styles=[['Full sentences','First I move the king of clubs to the second column, which is empty. Then I put the two of clubs in a free cell. Now I can place the seven of clubs on the eight of hearts.',42],['Short sentences','King of clubs to column 2. Two of clubs to a cell. Seven of clubs on eight of hearts.',23],['Abbreviations','KC to t2, 2C to cell, 7C on 8H',18],['Hyphens','K-C-to-t2,-2-C-to-cell,-7-C-on-8-H',17],['Card symbols','[K♣→t2]-[2♣→cell]-[7♣→8♥]',22],['Capitals without spaces','KINGOFCLUBSTOCOLUMN2.TWOOFCLUBSTOACELL.SEVENOFCLUBSONEIGHTOFHEARTS.',32]],seen=new Set()
 function count(i){
  if(i>=0)seen.add(i)
  $('#nzCount').textContent=i<0?'Make your guess, then choose a style.':'“'+styles[i][1]+'” has '+[...styles[i][1]].length+' characters and '+styles[i][2]+' tokens.'+(seen.size===styles.length?' You have seen all six. Hyphens cost the fewest tokens, and full sentences the most.':'')
  $('#nzSeen').innerHTML=seen.size?'<table><thead><tr><th>Style</th><th>Characters</th><th>Tokens</th></tr></thead><tbody>'+styles.map((s,k)=>seen.has(k)?'<tr><td>'+s[0]+'</td><td>'+[...s[1]].length+'</td><td>'+s[2]+'</td></tr>':'').join('')+'</tbody></table>':''
 }
 bank('#nzStyle',styles.map(s=>s[0]),count,-1);count(-1)
})();

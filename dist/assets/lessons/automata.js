'use strict';
;(function(){
const transitions={A:'AB',B:'CB',C:'AD',D:'CB'}
function scan(){
 const bits=$('#dfaBits').value
 if(/[^01]/.test(bits)||bits.length>24){
  $('#dfaResult').textContent='Enter up to 24 zeros and ones. Clear the field for the empty word.'
  $('#dfaRun').innerHTML=''
  return
 }
 let state='A'
 const run=[state],hits=[]
 for(const bit of bits){
  state=transitions[state][Number(bit)]
  if(state==='D')hits.push(run.length)
  run.push(state)
 }
 $('#dfaResult').textContent=(state==='D'?'Accept. Lamp on.':'Reject. Lamp off.')+
  (hits.length?' Match endings at '+hits.join(', ')+'.':' No matches.')
 // Keep each bit aligned with the state reached after reading it.
 const memory={A:'ε',B:'1',C:'10',D:'101'}
 const rows=[['Bit',(_,i)=>i?bits[i-1]:'Start'],['State',q=>q],['Kept',q=>memory[q]],['Lamp',q=>q==='D'?'On':'Off']]
 const cells=rows.map(([label,value])=>'<tr><th scope="row">'+label+'</th>'+run.map((q,i)=>
  '<td'+(q==='D'?' style="background:var(--tint);color:var(--red);font-weight:bold"':'')+'>'+value(q,i)+'</td>').join('')+'</tr>')
 $('#dfaRun').innerHTML='<div class="scrollx" tabindex="0" role="region" aria-label="Detector trace"><table><thead><tr><th scope="col">Step</th>'+
  run.map((_,i)=>'<th scope="col">'+i+'</th>').join('')+'</tr></thead><tbody>'+cells.join('')+'</tbody></table></div>'
}
$('#dfaBits').oninput=scan
scan()
})();

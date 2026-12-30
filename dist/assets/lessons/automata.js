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

// A machine with one stack for n zeros followed by n ones.
function match(bits){
 const steps=[]
 let height=0,phase='zeros'
 for(const bit of bits){
  if(bit==='0'&&phase==='ones')return {steps,fault:'Reject at symbol '+(steps.length+1)+'. A zero came after a one.'}
  if(bit==='1'&&height===0)return {steps,fault:'Reject at symbol '+(steps.length+1)+'. This one has no zero left to match.'}
  if(bit==='1')phase='ones'
  height+=bit==='0'?1:-1
  steps.push([bit,bit==='0'?'push':'pop',height])
 }
 return {steps,height}
}
function show(){
 const bits=$('#pdaBits').value
 if(/[^01]/.test(bits)||bits.length>16){
  $('#pdaRun').innerHTML=''
  $('#pdaResult').textContent='Enter up to 16 zeros and ones. Clear the field for the empty word.'
  return
 }
 const {steps,fault,height}=match(bits)
 const row=(name,value)=>'<tr><th scope="row">'+name+'</th>'+steps.map(step=>'<td>'+value(step)+'</td>').join('')+'</tr>'
 $('#pdaRun').innerHTML=steps.length?'<div class="scrollx" tabindex="0" role="region" aria-label="Stack after each symbol"><table><tbody>'+
  row('Symbol',step=>step[0])+row('Move',step=>step[1])+row('Markers',step=>step[2])+'</tbody></table></div>':'<p>No symbol was read.</p>'
 const tallest=Math.max(0,...steps.map(step=>step[2]))
 $('#pdaResult').textContent=fault||(height?'Reject at the end. Markers left on the stack: '+height+'.':'Accept. The tallest stack held '+tallest+' markers and the last one is gone.')
}
$('#pdaBits').oninput=show
show()
})();

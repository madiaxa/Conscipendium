;(function(){
const transitions={A:'AB',B:'CB',C:'AD',D:'CB'}
function scan(){
 const bits=$('#dfaBits').value
 if(/[^01]/.test(bits)||bits.length>24){
  $('#dfaResult').textContent='Enter up to 24 zeros and ones. Clear the field for the empty word.'
  $('#dfaRun').textContent=''
  return
 }
 let state='A'
 const run=[state],hits=[]
 for(const bit of bits){
  state=transitions[state][Number(bit)]
  if(state==='D')hits.push(run.length)
  run.push(state)
 }
 $('#dfaResult').textContent=(state==='D'?'Accept. Lamp on.':'Reject. Lamp off.')+' Matches end at positions '+(hits.join(', ')||'none')+'.'
 $('#dfaRun').textContent=run.join(' → ')
}
$('#dfaBits').oninput=scan
scan()
})();

'use strict';
;(function(){
 bank('#ppClaim',['SVG loads faster','SVG was smaller in ten pairs','All diagrams need SVG'],i=>{
  $('#ppWhy').textContent=['The experiment measured bytes. A timing study would need a device, software and a repeatable start and stop rule.','Supported. The comparison uses the measured outcome and keeps the two exceptions visible.','Two drawings already contradict this claim. Other kinds of images were never tested.'][i]
 })
 const fields=['A','FactA','B','FactB'].map(k=>$('#pp'+k))
 function compare(){
  const [a,x,b,y]=fields.map(f=>f.value.trim())
  $('#ppNotes').textContent=[(a||'First journal')+' · '+(x||'Check scope and fees'),(b||'Second journal')+' · '+(y||'Check scope and fees')].join(' / ')
 }
 fields.forEach(f=>f.oninput=compare)
 compare()
 const pairs=[[8,52],[10,30],[14,58],[15,50],[16,55],[17,53],[19,42],[20,62],[23,64],[26,61],[88,49],[96,71]]
 function median(col){
  const values=col.slice().sort((a,b)=>a-b)
  return (values[5]+values[6])/2
 }
 bank('#ppUnits',['File sizes','SVG minus PNG'],i=>{
  const headers=i?['Drawing','Difference (kB)']:['Drawing','SVG (kB)','PNG (kB)']
  $('#ppPairs').innerHTML='<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+pairs.map(([a,b],n)=>'<tr><th scope="row">'+(n+1)+'</th><td>'+(i?a-b:a+'</td><td>'+b)+'</td></tr>').join('')+'</tbody></table>'
  $('#ppSummary').textContent=(i?'Median paired difference '+median(pairs.map(([a,b])=>a-b))+' kB.':'Medians · SVG '+median(pairs.map(p=>p[0]))+' kB and PNG '+median(pairs.map(p=>p[1]))+' kB.')+' SVG smaller in '+pairs.filter(([a,b])=>a<b).length+' of 12 pairs.'
 })
 bank('#ppChoice',['Out of scope','Major revision','Deadline too close','Accepted'],i=>{
  $('#ppAction').textContent=['Confirm the rejection is final. Review any useful feedback, check the backup journal and adapt the manuscript and letter before resubmitting.','List every request, assign each to an author and schedule a fresh check of the results. Keep this submission active.','Contact the editor before the deadline with the manuscript ID, reason and a realistic new date. Wait for confirmation.','Review the agreement, plan the deposit and designate a person to check the typeset proof.'][i]
 })
})();

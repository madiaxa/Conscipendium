'use strict';
// Show the papers with one standing. Without this script the whole list is visible.
const standings=[['All',''],['Tested','tested'],['Did not hold up','no'],['Proofs to verify','proof']]
const papers=$$('.relItem'),groups=$$('.relGroup')
function show(i){
 const kind=standings[i][1]
 papers.forEach(el=>{el.hidden=!!kind&&el.dataset.standing!==kind})
 groups.forEach(el=>{el.hidden=!el.querySelector('.relItem:not([hidden])')})
 const n=papers.filter(el=>!el.hidden).length
 $('#relCount').textContent=n+(n===1?' entry':' entries')
}
bank('#relPick',standings.map(s=>s[0]),show)
$('#relFilter').hidden=false

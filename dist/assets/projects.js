// Keep self-review independent of lesson completion and assessment results.
;for(const group of document.querySelectorAll('.projectBrief fieldset')){
 const id=group.closest('section').id,key='project-'+id,boxes=[...group.querySelectorAll('input')]
 const bits=pref(key)||''
 function show(save){
  const mask=boxes.map(b=>Number(b.checked)).join('')
  if(save)pref(key,mask)
  const score=boxes.filter(b=>b.checked).length+' of '+boxes.length+' criteria met'
  let stored=false
  try{stored=localStorage.getItem('cp-'+key)===mask}catch{}
  group.querySelector('output').textContent=score+(save?' · '+(stored?'Saved in this browser':'This visit only'):'')
  $('[data-score="'+id+'"]').textContent=score
 }
 boxes.forEach((b,i)=>{b.checked=bits[i]==='1';b.onchange=()=>show(true)})
 group.hidden=false
 show(false)
}

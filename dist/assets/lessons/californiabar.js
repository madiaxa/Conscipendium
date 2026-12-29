'use strict';
;(function(){
 // Dates and rules here repeat the article. Change both together, and src/series/californiabar.json.
 const exams=[
  ['gbx','February 2027 to February 2028','the General Bar Examination','Five essays, one performance test and 200 multiple-choice questions over two days. Thirteen subjects can appear, community property and wills among them.'],
  ['uniform','Before July 2028, in a Uniform Bar state','the Uniform Bar Examination, if your state has not moved to the NextGen exam','Six essays, two performance tests and 200 multiple-choice questions over two days. The multiple-choice day is the same as in California.'],
  ['nextgen','July 2028 or February 2029','the NextGen Uniform Bar Examination','Nine hours over a day and a half, with multiple choice, sets of linked questions and three performance tasks. Family law joins the list. Community property, remedies, trusts and wills are no longer subjects of their own.'],
  ['component','July 2029 or later','the NextGen Uniform Bar Examination and, if it is approved, a California paper','The California paper would cover civil procedure, community property, employment law, evidence, family law, professional responsibility and wills. Its form is not settled, so check again before you study for it.']
 ]
 const rows=[...document.querySelectorAll('#barSyllabus details[data-exams]')]
 bank('#barWhen',exams.map(e=>e[1]),i=>{
  const [id,,name,text]=exams[i]
  $('#barForm').textContent='You would sit '+name+'. '+text
  let n=0
  rows.forEach(r=>{const fits=r.dataset.exams.split(' ').includes(id);r.hidden=!fits;n+=fits})
  $('#barShown').textContent='Showing '+n+' of '+rows.length+' lessons, for this choice: '+exams[i][1]+'.'
 })
 sliders('#barWritten',[...[1,2,3,4,5].map(k=>['Essay '+k,40,100,5,60]),['Performance test',40,100,5,60]],(...m)=>{
  const essays=m.slice(0,5).reduce((a,b)=>a+b,0),test=2*m[5]
  $('#barRaw').textContent='Essays '+essays+' + performance test 2 × '+m[5]+' = '+(essays+test)+' of 700 points.'
 })
 sliders('#barHalves',[['Multiple-choice score (MBE)',1000,1780,10,1300],['Written score after conversion',1000,1780,10,1390]],(mbe,written)=>{
  const total=(mbe+written)/2,need=2780-mbe
  const says=total>=1390?'This passes.':total>=1350?'This is close enough for a second reading of the written answers.':'This does not pass, and there is no second reading.'
  $('#barTotal').textContent='('+mbe+' + '+written+') ÷ 2 = '+total+'. '+says+' With this MBE score, a pass needs a written score of '+need+'.'
  plotChart('#barChart',[['',[[1000,1780],[1780,1000]],'neg']],[1000,1800,1000,1800],'Multiple-choice score (MBE)','Written score',[[mbe,written,String(total),'red']])
 })
})();

'use strict';
;(function(){
 const issues=['Strict liability','Negligence','Priya’s own fault','Both claims against Owen','No issue in the call']
 askSeries('esFact',[
  ['“Last spring Biscuit bit a house guest who reached for his food bowl, and Owen paid the guest’s doctor.”',0,'It shows what Owen had reason to know, which strict liability needs. It also makes a bite easier to foresee, so mention it briefly under negligence too.'],
  ['“Owen has kept Biscuit behind a front gate four feet high.”',1,'Whether the gate was high enough is a question about reasonable care. Strict liability does not ask how careful Owen was.'],
  ['“A neighbor has told Owen twice that Biscuit can jump it.”',1,'It makes the danger of this gate foreseeable, and it makes doing nothing hard to defend.'],
  ['“A sign on the gate read, ‘Dog. Ring the bell and wait.’”',2,'Owen will use it to show his care, and also to show that Priya was careless. A fact with two uses deserves a “B” in the margin.',['Only Owen’s care','Only Priya’s fault','Owen’s care and Priya’s fault']],
  ['“She was in a hurry and did not ring.”',2,'It gives the reason why she ignored the sign, and a hurry is a weak excuse.'],
  ['“Biscuit jumped the gate and bit her arm.”',3,'Both claims require that Biscuit caused the harm.'],
  ['“Owen had bought Biscuit as a puppy for $900.”',4,'No rule in this problem uses the price of the dog.']
 ],issues,'Choose the main issue.')
 bank('#esCut',['Remove 2 (the earlier bite)','Remove 4 (the neighbor)','Remove 6 (the sign)','Remove 11 (the price)'],i=>{
  $('#esCutRead').textContent=[
   'Strict liability nearly disappears. Nothing else shows that Owen knew of a tendency to bite. Negligence survives, because a large dog that can jump the gate may foreseeably hurt a visitor.',
   'Negligence weakens but survives. Priya would have to argue that Owen should have seen for himself that a large dog could jump four feet.',
   'Owen loses his best evidence of care and most of his defense. Leaning over a gate without any warning looks much less careless.',
   'Nothing changes. A sentence whose loss changes nothing needs no place in the answer.'][i]
 },-1)
 askSeries('esApp',[
  ['“A person is negligent when he fails to use reasonable care.”',0,'It states law and mentions nobody in the story.'],
  ['“Owen was clearly negligent.”',2,'The word “clearly” does not supply a reason.'],
  ['“The gate was four feet high, and there was a sign.”',1,'Two facts and no word about what they show.'],
  ['“A four-foot gate was not enough, because Owen had been told twice that Biscuit could jump it.”',3,'It joins the element of care to a fact and gives the reason.'],
  ['“Because Owen was negligent, he failed to use reasonable care.”',2,'The word “because” is there, but both halves say the same thing. Application needs a fact.'],
  ['“The sign does not excuse Owen, since a visitor who read it would not learn that the dog could get over the gate.”',3,'It uses “since” in place of “because.” The join between fact and rule is what counts.']
 ],['Rule only','Facts only','Conclusion only','Application'],'Choose what the sentence does.')
 sliders('#esTime',[['Length of the essay (minutes)',30,60,30,30],['Reading (minutes)',2,20,1,6],['Outlining (minutes)',0,15,1,4],['Number of issues',1,6,1,3],['Writing speed (words per minute)',10,50,5,25]],(total,read,plan,n,speed)=>{
  const check=total===30?2:3,write=Math.max(0,total-read-plan-check),words=write*speed,each=Math.round(words/n/5)*5
  let x=10,g=''
  ;[['Read',read,'--muted'],['Outline',plan,'--neg'],['Write',write,'--red'],['Check',check,'--ink']].forEach(([name,m,c])=>{
   const w=600*m/total
   g+='<rect x="'+x+'" y="14" width="'+w+'" height="34" fill="var('+c+')" stroke="var(--paper)" stroke-width="2"/>'
   if(w>46)g+='<text x="'+(x+w/2)+'" y="74" text-anchor="middle" font-size="16" fill="var(--ink)">'+name+' '+m+'</text>'
   x+=w
  })
  $('#esBar').innerHTML=g
  $('#esTimeRead').textContent=write+' minutes of writing give about '+words+' words, or '+each+' for each issue. '+(each<90?'That is a rule and a sentence or two. Decide which issue deserves more.':each<200?'That is a rule and one solid paragraph of application.':'That is room for a rule, application and the other side’s argument.')+(plan<2?' With so little planning, expect to discover an issue late.':'')
 })
 const pts=[['Strict liability: a usable rule',0],['The earlier bite joined to “reason to know”',0],['“Same tendency?” argued for both sides',0],['A conclusion on strict liability',0],['Negligence: a usable rule',1],['The neighbor’s warnings joined to “foreseeable”',1],['The low gate judged as a lack of care',1],['Owen’s sign raised and answered',1],['A conclusion on negligence',1],['Priya’s fault: the rule that it reduces recovery',0],['Her hurry and the sign joined to that rule',0],['Her answer: she did not know that he could jump',0]]
 $('#esGrade').innerHTML=pts.map(([t],i)=>'<label style="display:block;margin:.35em 0"><input type="checkbox" data-i="'+i+'"> '+esc(t)+'</label>').join('')
 const marks=()=>$$('#esGrade input').map(b=>b.checked)
 const count=()=>{$('#esGradeRead').textContent='You gave '+marks().filter(Boolean).length+' of 12 points.'}
 $$('#esGrade input').forEach(b=>b.onchange=count)
 $('#esGradeShow').onclick=()=>{
  const m=marks(),bad=pts.filter((p,i)=>m[i]!==!!p[1]).map(p=>p[0])
  $('#esGradeRead').textContent='We give 5 of 12: everything on negligence and nothing else. '+(bad.length?'Look again at these: '+bad.join('. ')+'.':'Your marks agree with ours.')+' The rule on fault is worth no point here, because the paragraph discusses the sign only as part of Owen’s care.'
 }
 count()
})();

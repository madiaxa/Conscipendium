'use strict';
;(function(){
 // Original questions. The first choice listed here is right; the page moves it.
 const items=[
  ['Of which crime is Lee, the driver, guilty?','Kim tells Lee that she will steal a watch and asks him to drive her to the shop. Lee says, “I hope you get a good one,” and waits outside. Kim takes a watch without force and walks out.',['Larceny, as an accomplice','Robbery, because two people took part','No crime, because he took nothing','Larceny, but only if he shares the watch'],'Lee helped and wanted the theft to succeed. Kim used no force, so the crime is larceny and not robbery.'],
  ['If the court dismisses the suit, what is the best reason?','Omar reads that a distant city will cut down a row of old trees. He has never been there and does not plan to go. He sues in federal court, because the city skipped a step that a federal law requires.',['He has no concrete personal injury','The city followed the law','A city can never be sued','Trees have no owner'],'The call gives you the result. The story says that the city broke a rule, so the reason must be about Omar.'],
  ['Which added fact would most help the driver to exclude the drugs?','An officer lawfully stops a car for a broken light and writes a ticket. A trained dog walks around the car and alerts. The officer opens the trunk and finds drugs.',['The dog arrived ten minutes after the ticket was finished','The officer had hoped to find drugs','The driver was polite','The dog stayed outside the car'],'A stop may not be prolonged for a dog without reasonable suspicion. The officer’s hope does not matter if the violation was real.'],
  ['Which argument is the weakest one for the city?','A city bans loudspeakers in all parks after 9 p.m. A group that gives concerts sues for a violation of free speech.',['The city owns the parks, so the First Amendment does not apply','The rule ignores what is said','The rule protects the sleep of neighbors','The group may play until 9 p.m.'],'The call asks for the weakest argument. The other three are good points for a rule on time, place and manner.'],
  ['Under the statute, is Mia guilty of burglary?','A statute says, “Burglary is entering any building with intent to steal.” At noon Mia walks through the open door of a shop. She means to steal a pen. Inside she changes her mind and leaves.',['Yes, because she had the intent when she entered','No, because the door was open','No, because it was day','No, because she took nothing'],'The statute replaces the common law rule. It asks for an entry and an intent at that moment, and for nothing else.'],
  ['What is the most serious crime of which Noah is guilty at common law?','Noah wants to hurt nobody. He races at 150 kilometers an hour through a crowded school street. A passenger shouts that children are crossing. Noah laughs and drives faster. A child is killed.',['Murder','Involuntary manslaughter','Battery','No crime, because he meant no harm'],'He knew of an extreme risk to life and ignored it, which is a form of malice. Involuntary manslaughter also seems to fit, but the call asks for the most serious crime.']
 ]
 const spots=[2,0,3,1,0,1]
 const orders=['Call first','Facts first'],right=[0,0],seen=[0,0]
 let mode=0,at=0,step=0
 const tally=()=>orders.map((s,i)=>s+': '+right[i]+' of '+seen[i]+' right').join('. ')+'.'
 const show=()=>{
  const [call,facts,choices,why]=items[at]
  const parts=[['The call',call],['The facts',facts]];if(mode)parts.reverse()
  $('#barchoiceTitle').textContent='Question '+(at+1)+' of '+items.length
  $('#barchoiceParts').innerHTML=parts.slice(0,step+1).map(([a,b])=>'<p><strong>'+a+'.</strong> '+esc(b)+'</p>').join('')
  $('#barchoiceMore').hidden=step>1
  if(step<2){$('#barchoicePick').innerHTML='';$('#barchoiceRead').textContent=step?'Say your own answer before you open the choices.':'Say what this part tells you, then open the next.';return}
  const mixed=choices.slice(1);mixed.splice(spots[at],0,choices[0])
  let first=true
  $('#barchoiceRead').textContent='Choose one.'
  bank('#barchoicePick',mixed,i=>{
   const good=i===spots[at]
   if(first){first=false;seen[mode]++;if(good)right[mode]++}
   $('#barchoiceRead').textContent=(good?'Yes. ':'Not quite. ')+why+' First answers so far. '+tally()
  },-1)
 }
 $('#barchoiceMore').onclick=()=>{step++;show()}
 $('#barchoiceNext').onclick=()=>{at=(at+1)%items.length;step=0;show()}
 bank('#barchoiceOrder',orders,i=>{mode=i;step=0;show()})
 askSeries('barchoiceFlaw',[
  ['Facts: a man takes a coat that he honestly believes is his. Choice: “Guilty, because larceny requires no mental state.”',0,'Larceny requires intent to deprive another person of property.'],
  ['Facts: a woman breaks a neighbor’s window by accident. Choice: “Guilty, because she wanted to frighten him.”',1,'The story says that it was an accident. The choice invents a purpose.'],
  ['Facts: a tenant pays the rent one day late. Choice: “The landlord may evict at once, because a tenant always loses every right after a late payment.”',2,'“Always” and “every” are warnings. Leases and statutes usually give time or notice, and other rights remain.'],
  ['Facts: police question a man on the street, and he is free to leave. The call asks whether Miranda warnings were required. Choice: “No, because a confession must be voluntary.”',3,'The sentence about confessions is good law, but the question turns on custody.'],
  ['Facts: a citizen with no injury challenges a federal law that is probably unconstitutional. The call asks whether the court may hear the case. Choice: “Yes, because courts may set aside unconstitutional laws.”',3,'That power exists. It does not answer whether this person may bring the case.'],
  ['Facts: an officer has a warrant to search a house. Choice: “The search is invalid, because the officer had no warrant.”',1,'The story says that there was a warrant.']
 ],['Wrong rule','Wrong fact','Too broad','True, but beside the point'],'Name the flaw.')
 sliders('#barchoicePlan',[['Seconds for each of the first questions',60,180,5,130],['How many questions at that speed',10,90,5,50]],(seconds,n)=>{
  const left=180*60-seconds*n,rest=100-n
  $('#barchoicePlanRead').textContent=left<=0?'The three hours are gone before the other '+rest+' questions begin.':'Used: '+round(seconds*n/60,1)+' minutes. Left: '+round(left/60,1)+' minutes for '+rest+' questions, or '+Math.round(left/rest)+' seconds each. The even pace is 108.'
 })
 // Known answers, expected right guesses and expected misses among 200 questions
 sliders('#barchoiceGuess',[['Questions you are sure of',0,200,5,120],['Choices left on each of the others',2,4,1,3]],(sure,left)=>{
  const open=200-sure,luck=open/left,W=580,x1=20+W*sure/200,x2=x1+W*luck/200
  const box=(x,w,fill)=>'<rect x="'+x.toFixed(1)+'" y="40" width="'+Math.max(0,w).toFixed(1)+'" height="52" style="fill:'+fill+'"/>'
  $('#barchoiceGuessPlot').innerHTML=box(20,x1-20,'var(--red)')+box(x1,x2-x1,'var(--muted)')+box(x2,600-x2,'var(--node)')+'<rect x="20" y="40" width="580" height="52" fill="none" stroke="var(--ink)" stroke-width="2"/>'+svgTag(20,26,'Sure, then guessed right, then missed')+svgTag(20,122,'0')+svgTag(568,122,'200')
  $('#barchoiceGuessRead').innerHTML='<b>'+round(sure+luck,1)+' right answers expected.</b> You are sure of '+sure+'. The other '+open+' bring '+round(luck,1)+' on average, give or take about '+round(Math.sqrt(open/left*(1-1/left)),1)+'.'
 })
})();

'use strict';
;(function(){
 const tidy=v=>String(+round(v,1)).replace('-','−')
 const list=(box,rows)=>box.innerHTML=rows.map(([a,b])=>'<p>'+(a?'<strong>'+esc(a)+'</strong> ':'')+esc(b)+'</p>').join('')

 const messages=[
  ['Storm warning on a phone',['Yes. A weather service plans and sends it.','Yes, it wants you to seek shelter.','Hardly. It names its source, gives a time and a place, and can be checked.'],'This is public information. It has a goal, but it leaves your judgment intact.'],
  ['Poster of a party: “The future is ours”',['Yes. A campaign prints thousands.','Yes, it wants your vote.','Yes. It offers a fine word and no reason.'],'All three marks fit. It is propaganda of the open kind. In most democracies it is legal and ordinary.'],
  ['A friend recommends a film',['No. Nobody planned it.','Barely. Your friend enjoyed it.','No. You can ask why and disagree.'],'This is a conversation. It would be different if the studio had paid your friend and your friend did not say so.'],
  ['Soldiers honored at a match, paid for by the army',['Yes. It is agreed in a contract.','Yes, it serves recruiting and goodwill.','Yes. The crowd takes it for a gift of the club.'],'All three marks fit, and the source is unclear. Respect for the soldiers may be deserved and sincere all the same.'],
  ['A schoolbook gives a lost war one sentence',['Perhaps. Books are planned, but space is short.','Unknown. The page does not tell you.','Perhaps. Leaving something out shapes the picture.'],'You cannot decide from the page. Look for instructions to the authors, earlier drafts and books from other countries.'],
  ['A signed article for a higher tax, with figures and the best counterargument',['Partly. A newspaper chose to print it.','Yes, it wants to win you over.','No. The case and the reply lie in front of you.'],'This is open persuasion. You may still find it wrong.']]
 bank('#pgMarkPick',messages.map(m=>m[0]),i=>{const m=messages[i];list($('#pgMarkRead'),[['Organized?',m[1][0]],['Serves a goal of its maker?',m[1][1]],['Manages impressions?',m[1][2]],['Result.',m[2]]])},-1)
 $('#pgMarkRead').textContent='Choose a message.'

 askSeries('pgSrc',[
  ['In the 1950s Radio Free Europe broadcast to Eastern Europe and asked Americans for donations. It did not say that most of its money came through the CIA. That was made public later, and the link ended in 1971.',1,'The station used its real name but left its main sponsor unclear.'],
  ['A British station of 1941 pretends to be run by an angry German officer inside Germany.',2,'The source is falsely named, and as somebody on the enemy’s own side.'],
  ['The poster “Keep Calm and Carry On” has the crown at the top and was made by the British government for British people.',0,'The crown tells the public who is speaking.'],
  ['The Soviet secret service writes a letter to an Indian newspaper and signs it as “a well-known American scientist.”',2,'The letter names a false author from the country it accuses.'],
  ['A leaflet praises a new mine. At the bottom stands “Citizens for Progress.” The mining company paid for it, and the leaflet does not say so.',1,'The payer is hidden behind a vague name. If the company had invented a list of citizens who do not exist, it would be black.'],
  ['A government signs a statement with its own name. The statement contains a lie.',0,'White describes the source only. A signed lie is white propaganda and still a lie.'],
  ['Accounts with invented names and photographs pose as young people from Manila and are run by a foreign army.',2,'The accounts claim an identity that does not exist, so the source is false.']
 ],['White','Gray','Black'],'Choose a color.')

 const devices=['Name calling','Glittering generality','Transfer','Testimonial','Plain folks','Card stacking','Bandwagon']
 askSeries('pgDev',[
  ['“The street is full of yes signs. Do not be the last house without one.”',6,'It gives other people’s choice as the reason for yours.'],
  ['“Freedom. Dignity. The ferry.”',1,'Nobody is against freedom and dignity, and nothing says how a ferry provides them.'],
  ['“I grew up on this river and I still mend my own nets,” says the owner of the shipping company.',4,'The owner appears as an ordinary neighbor. Who profits is left aside.'],
  ['A leaflet for the bridge lists eleven advantages and does not mention the toll.',5,'Each advantage may be true. The selection misleads.'],
  ['“Ask the ferry fossils when they last had a new idea.”',0,'The label replaces an answer to their arguments.'],
  ['A leaflet for the ferry shows the boat in front of the old church, with light falling on both.',2,'The respect people feel for the church is meant to pass to the boat.'],
  ['“Our Olympic champion crosses the river every day, and she is voting for the bridge.”',3,'An admired person speaks. Her medal does not make her an expert on bridges.']
 ],devices,'Choose the device that does most of the work.')

 const days=[14,22,17,11,19,25,16,12,18,23,13,9,15,21,27,19,12,16,20,24],year0=2005
 sliders('#pgNumVars',[['First year',2005,2022,1,2005],['Last year',2007,2024,1,2024],['Axis begins at (days)',0,8,1,0]],(a,b,base)=>{
  const last=Math.max(b,a+2),vals=days.slice(a-year0,last-year0+1),top=30,w=530/vals.length,Y=v=>280-235*(v-base)/(top-base)
  let g=svgTag(12,22,'Days without service','muted')
  for(const v of [base,(base+top)/2,top])g+=svgSeg(60,Y(v),600,Y(v),'line',1)+svgTag(52,Y(v)+5,tidy(v),'muted','end')
  vals.forEach((v,i)=>{const x=66+w*i;g+='<rect x="'+(x+w*.12).toFixed(1)+'" y="'+Y(v).toFixed(1)+'" width="'+(w*.76).toFixed(1)+'" height="'+(280-Y(v)).toFixed(1)+'" fill="var(--red)"/>'})
  g+=svgTag(66+w/2,310,a,'ink',vals.length>5?'start':'middle')+svgTag(66+w*(vals.length-.5),310,last,'ink',vals.length>5?'end':'middle')
  $('#pgNum').innerHTML=g
  const p=vals[0],q=vals[vals.length-1],change=Math.round(100*(q-p)/p),looks=(q-base)/(p-base)
  $('#pgNumRead').textContent=(last!==b?'At least three years are shown. ':'')+'From '+a+' to '+last+' the days without service '+(q===p?'stayed at '+p+'.':(q>p?'rose':'fell')+' from '+p+' to '+q+', '+(change>0?'up ':'down ')+Math.abs(change)+'%.')+(base?' The axis begins at '+base+', so the last bar is '+tidy(looks)+' times as tall as the first, while the number is '+tidy(q/p)+' times as large.':' The axis begins at 0, so the bars have the right proportions.')+(a===2005&&last===2024?' The first ten years average 17.7 days and the last ten 17.6.':'')
 })

 // Twenty-four people stand close together near the middle of a large square.
 const crowd=Array.from({length:24},(_,i)=>[222+(i%8)*22+(Math.floor(i/8)%2)*10+(i*7%5),150+Math.floor(i/8)*27+(i*5%7)])
 const scene=(()=>{
  let g='<rect width="600" height="340" fill="var(--soft)"/>'
  for(let x=0;x<=600;x+=60)g+=svgSeg(x,60,x,340,'line',1)
  for(let y=60;y<=340;y+=56)g+=svgSeg(0,y,600,y,'line',1)
  for(let i=0;i<6;i++)g+='<rect x="'+(i*100+6)+'" y="'+(12+i%3*8)+'" width="88" height="'+(48-i%3*8)+'" fill="var(--line)" stroke="var(--muted)"/>'
  crowd.forEach(([x,y],i)=>g+='<circle cx="'+x+'" cy="'+(y-9)+'" r="6" fill="var(--'+(i%3?'ink':'red')+')"/><path d="M'+(x-8)+' '+(y+14)+'q0 -17 8 -17q8 0 8 17z" fill="var(--'+(i%3?'ink':'red')+')"/>')
  return g
 })()
 sliders('#pgCropVars',[['Width of the frame (% of the square)',20,100,5,100]],p=>{
  const w=6*p,h=3.4*p,x=Math.max(0,Math.min(600-w,310-w/2)),y=Math.max(0,Math.min(340-h,178-h/2)),n=crowd.filter(([a,b])=>a>x&&a<x+w&&b>y&&b<y+h).length
  $('#pgCropAll').innerHTML=scene+'<rect x="'+(x+2)+'" y="'+(y+2)+'" width="'+(w-4)+'" height="'+(h-4)+'" fill="none" stroke="var(--red)" stroke-width="5"/>'
  $('#pgCropOut').innerHTML='<svg x="0" y="0" width="600" height="340" viewBox="'+[x,y,w,h].map(v=>v.toFixed(1)).join(' ')+'">'+scene+'</svg>'
  $('#pgCropRead').textContent='The picture shows '+n+' of the 24 people and '+round(p*p/100,0)+'% of the square. '+(p<=30?'The people reach both sides of the picture. A caption could say “The square was full,” and the picture would seem to prove it.':p<=60?'Some empty ground is visible. A careful reader can still see where the crowd ends.':'The empty square is visible. An opponent would choose this picture and write “Hardly anyone came.” That caption would also be a choice.')
 })

 const asks=['Maker','Audience','Goal','Claim','Method','Gap']
 const cases=[
  ['Kadesh, Egypt, after 1274 BC',['King Ramesses II, on the walls of state temples. The source is open.','Priests, officials and visitors to the temples, later generations and the gods. Few people could read the texts, so the pictures mattered.','Accept that the king is a hero whom the gods protect.','That the king broke the enemy almost alone. The battle was real. Most historians call the result a draw, and the Hittites kept Kadesh.','One giant figure of the king above tiny enemies, and transfer from the gods. The two main texts were repeated in many copies.','The surprise attack appears as a stage for the king’s courage. The lost city goes without notice. About fifteen years later both sides made a treaty. A letter shows that a Hittite king complained about the boasting.']],
  ['“Destroy This Mad Brute,” United States, about 1917',['A poster by Harry Hopps for army recruiting, with an open source.','Men of fighting age and those who could urge them, in public places.','Enlist.','That Germany is a beast about to land on American shores. An invasion was not at hand. German troops had killed civilians in Belgium.','Name calling in a picture. An ape in a German helmet carries off a woman. It stirs fear and disgust and turns a people into an animal.','Reasons for and against entering the war. Hostility toward Americans of German origin grew during the war. How much this single poster added is unknown.']],
  ['People’s radio, Germany, from 1933',['The propaganda ministry, with radio manufacturers. The set cost 76 marks, when better sets cost 200 to 400.','Every household. The share with a radio rose from 25% in 1933 to 65% in 1941.','Bring one voice into every home and make the regime part of daily life.','The programs mixed music with news under state control. Many claims, above all about Jews, were false and murderous.','Repetition, entertainment and the absence of any answer. The device was the monopoly.','Rival voices, which had been banned. Studies find that the radio strengthened hatred mostly where it already had a long history. It was not all-powerful.']],
  ['Stakhanov, Soviet Union, 1935',['The Communist Party and its newspapers, openly.','Workers across the country, and admirers abroad.','Work harder and accept higher quotas.','That one miner cut 102 tons in a shift, fourteen times his quota. The coal was real. Later Soviet reports said that helpers did the supporting work and the party had prepared the event.','A plain worker as hero, which joins plain folks and testimonial, followed by bandwagon.','The helpers and the preparation. Quotas were raised in 1936. Many workers resented the record breakers, and some attacked them.']],
  ['“A Frank Statement,” United States, 1954',['Tobacco companies, advised by the public relations firm Hill & Knowlton. The companies signed it.','Smokers and the press, through more than 400 newspapers.','Keep smoking, and trust the industry to look into the matter.','That the companies put health first and would support honest research. Internal documents later showed that they withheld results, and that many of their scientists knew smoking was unsafe.','The calm voice of a responsible citizen, and transfer from science.','What the industry knew. Its public statements still called the harm unproven in the 1990s. Regular messages of doubt can work without a single slogan.']],
  ['RTLM radio, Rwanda, 1993 to 1994',['A private station founded by Hutu extremists close to those in power.','Ordinary listeners, reached by popular music, jokes and phone calls in their own language.','First fear and despise Tutsi, then take part in killing them.','That Tutsi neighbors were agents of an enemy army. This was false. Hundreds of thousands were murdered.','Name calling, above all the word “cockroaches,” scapegoating, and the friendly tone of a neighbor.','One study attributes about 10% of the participation to the station. Officials, militias and pressure in the villages drove the rest. An international court convicted people behind it.']]]
 let which=0,ask=0
 const showCase=()=>list($('#pgCaseRead'),[[cases[which][0]+' · '+asks[ask]+'.',cases[which][1][ask]]])
 bank('#pgCasePick',cases.map(c=>c[0]),i=>{which=i;showCase()})
 bank('#pgCaseAsk',asks,i=>{ask=i;showCase()})

 sliders('#pgRateVars',[['Support without the broadcast (%)',0,90,1,40],['Support with the broadcast (%)',0,100,1,43],['Share who listened (%)',5,100,5,50]],(c,t,e)=>{
  const gap=t-c,f=100*(gap/e)/(1-c/100)
  $('#pgRateRead').textContent='Support differs by '+String(gap).replace('-','−')+(Math.abs(gap)===1?' point. ':' points. ')+(gap===0?'The persuasion rate is 0%. Nothing suggests that the broadcast changed the result.':gap<0?'Support is lower where the broadcast was heard. It may have backfired, and the rate has no simple meaning here.':f>100.0001?'The formula gives '+round(f,0)+'%, which is impossible. The listeners alone cannot explain the difference. They may have persuaded others, or the towns were different from the start.':'The persuasion rate is ('+round(gap/100,2)+' / '+round(e/100,2)+') / '+round(1-c/100,2)+' = '+tidy(f)+'%. Of the listeners who were not already convinced, '+tidy(f)+' in 100 changed their minds.')
 })

 askSeries('pgLeaf',[
  ['Bridge leaflet: “In 2019 the ferry stood still on 27 days.”',0,'The official table can confirm it. It is true. It is also the worst year of the twenty, so ask for the others.'],
  ['Bridge leaflet: “Only people who hate progress could vote no.”',1,'It attaches a motive to everybody who disagrees and gives no reason.'],
  ['Bridge leaflet: “The bridge will cost 40 million.”',2,'The number may be right, but the source, the period and the yearly upkeep are missing. You also do not learn who pays.'],
  ['Ferry leaflet: “In 2021 the ferry stood still on 12 days, fewer than half as many as in 2019.”',0,'It is true and can be checked. The writer has chosen the worst year as the starting point.'],
  ['Ferry leaflet: “First the bridge, then the high-rises, then goodbye to our Ossel.”',1,'It arouses fear by predicting a chain of events without evidence for any step.'],
  ['Ferry leaflet: “Experts warn of damage to the river.”',2,'Damage is possible and matters. But which experts, what damage and in which report? Without that you cannot test it.']
 ],['A fact I can check','A device in place of a reason','A claim with something missing'],'Choose the best description.')

 practice('#pgDrill',[
  ['A headline says that cases of a disease have doubled. They rose from 3 to 6 in 100,000 people. By how many cases in 100,000 did they rise?','cases',3,.001,'Subtract the old number from the new one.','6 − 3 = 3 more in 100,000. “Doubled” is also true.'],
  ['Support is 30% in towns without a broadcast and 37% in towns where half of the people heard it. What is the persuasion rate?','percent',20,.2,'Divide the difference by the share who listened, then by the share not already convinced.','0.07 / 0.5 = 0.14, and 0.14 / 0.7 = 0.20, which is 20%.'],
  ['Of 1,000 users, 10 received 7,000 of the 10,000 messages of a campaign. How many messages did each of the others receive on average?','messages',3.03,.04,'Find out how many messages and how many users are left.','3,000 messages among 990 users is about 3 each. The overall average of 10 describes almost nobody.']])
})()

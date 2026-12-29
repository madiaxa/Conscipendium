'use strict';
;(function(){
const roles=['Choose a role','Conclusion','Reason','Background']
const letter=[
 ['The library on Mill Street was built in 1962.',3,'It gives the setting. The library could be older or newer, and nothing would change.'],
 ['I have loved it since I was a child.',3,'This tells you about the writer. It sounds important and does no work.'],
 ['The library should open on Sundays.',1,'This is what the writer wants you to accept. The word should gives it away.'],
 ['Many people in town work from Monday to Saturday.',2,'It is part of the cause for opening on Sundays.'],
 ['The library closes before they finish work.',2,'Together with the sentence before it, it shows why these people cannot come.'],
 ['On Sundays, students would also find a quiet place to study.',2,'The word also announces a second cause, independent of the first.']
]
$('#argSort').innerHTML=letter.map(([t],i)=>'<li><label class="pick" for="argRole'+i+'"><span>'+esc(t)+'</span><select id="argRole'+i+'">'+roles.map((r,k)=>'<option value="'+k+'">'+r+'</option>').join('')+'</select></label></li>').join('')
const say=t=>$('#argSortRead').innerHTML=t,fresh='The reasons appear here after you check.'
say(fresh)
$('#argCheck').onclick=()=>{
 const picks=letter.map((_,i)=>+$('#argRole'+i).value||0),open=picks.filter(v=>!v).length
 if(open){say('Choose a role for every sentence. '+open+(open===1?' is':' are')+' still open.');return}
 const right=letter.filter((l,i)=>l[1]===picks[i]).length
 say('<b>'+right+' of 6 agree.</b><br>'+letter.map((l,i)=>(i+1)+'. '+(picks[i]===l[1]?'Yes, ':'Not quite. This is ')+(['','the conclusion','a reason','background'][l[1]])+'. '+l[2]).join('<br>'))
}
$('#argClear').onclick=()=>{letter.forEach((_,i)=>$('#argRole'+i).value='0');say(fresh)}

askSeries('argGap',[
 ['“This phone is the most expensive one. So it is the best.”',1,'Only somebody who believes that price follows quality can take this step. Said aloud, it is easy to doubt.',['Expensive phones exist','A higher price means better quality','The speaker can pay for it']],
 ['“The bridge has stood for 90 years, so it will hold tomorrow.”',0,'The step assumes that nothing important has changed. Rust and heavier trucks are exactly what may have changed.',['Its condition and its load are much the same as before','Old bridges are beautiful','Bridges are inspected every day']],
 ['“You should not eat that. It is full of chemicals.”',2,'All food is made of chemicals. The step needs the claim that these ones are harmful, and that is the thing to check.',['Chemicals are expensive','You are hungry','The chemicals in it are harmful']],
 ['“Nobody has complained about the new timetable. So everybody likes it.”',1,'People may be unhappy and silent, or not know where to complain.',['The timetable is new','Everybody who dislikes it would complain','The buses are punctual']]
],[],'Choose an answer.')

// BEGIN CORE
const parts=[['A','Many people in town work from Monday to Saturday.'],['B','The library closes before they finish work.'],['H','Hidden: the town should offer its library to people who cannot come now.'],['C','On Sundays, students would find a quiet place to study.'],['O','Objection: Sunday hours cost money and would shorten the hours on weekdays.']]
const standing=on=>({joint:on[0]&&on[1]&&on[2],single:on[3],against:on[4]})
// END CORE
const start=[true,true,true,true,false]
$('#argParts').innerHTML=parts.map(([k,t],i)=>'<p style="margin:7px 0"><label class="stepDone"><input type="checkbox" id="argOn'+i+'"'+(start[i]?' checked':'')+'><span><b>'+k+'.</b> '+t+'</span></label></p>').join('')
function map(){
 const on=start.map((v,i)=>{const c=$('#argOn'+i).checked;return c===undefined?v:c}),s=standing(on)
 const box=(x,y,w,t,live,kind)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="54" rx="8" fill="var(--'+(live?kind==='red'?'node':'soft':'paper')+')" stroke="var(--'+(live?'ink':'muted')+')" stroke-width="'+(live?3:2)+'"'+(live?'':' stroke-dasharray="6 6"')+'/>'+svgTag(x+w/2,y+35,t,live?'ink':'muted','middle')
 const tie=(d,live,c)=>'<path d="'+d+'" fill="none" stroke="var(--'+(live?c:'muted')+')" stroke-width="'+(live?5:2)+'"'+(live?'':' stroke-dasharray="6 6"')+'/>'
 let g=box(150,20,320,'Open on Sundays',s.joint||s.single,'red')
 ;[['A',20],['B',110],['H',200]].forEach(([k,x],i)=>{g+=box(x,230,74,k,on[i])+tie('M'+(x+37)+' 230V185H147',s.joint,'red')})
 g+=tie('M147 185V130H230V78',s.joint,'red')+box(330,230,74,'C',on[3])+tie('M367 230V78',s.single,'red')
 g+=box(500,230,74,'O',on[4])+(on[4]?tie('M537 230V48H474',true,'neg'):'')
 g+=svgTag(147,314,'needed together','muted','middle')+svgTag(367,314,'alone','muted','middle')+svgTag(537,314,'against','muted','middle')
 $('#argMap').innerHTML=g
 const gone=[0,1,2].filter(i=>!on[i]).map(i=>parts[i][0])
 $('#argMapRead').innerHTML='<b>'+(s.joint&&s.single?'Both lines hold.':s.joint?'Only the line from A, B and H holds.':s.single?'Only the line from C holds.':'Nothing supports the conclusion any longer.')+'</b> '+(gone.length?'Without '+gone.join(' and ')+', the first group no longer leads to the conclusion. ':'')+(s.joint||s.single?'':'It may still be true. You would need another reason. ')+(s.against?'The objection leaves the reasons in place and weighs against them. You have to compare.':'')
}
parts.forEach((_,i)=>$('#argOn'+i).onchange=map);map()

askSeries('argFail',[
 ['“You should vote for her. She has two dogs.”',1,'It may well be true, and you could check it. But it does not make her a better or worse choice.',null],
 ['“Two of my friends got ill after the soup, so the restaurant is dangerous.”',2,'The report is acceptable and relevant. Two cases are too few to carry so strong a word as dangerous.',null],
 ['“The Moon is made of iron, so we could mine iron there.”',0,'If it were true, it would matter a great deal. It is the fact that fails. The Moon has only a small core rich in iron.',null],
 ['“The mayor is rude, so his figures about the budget are wrong.”',1,'Rudeness does not change numbers. Check the figures themselves.',null],
 ['“Every train I took this year was late, so all trains in the country are late.”',2,'One traveler sees a small part of the trains. The conclusion says all.',null]
],['It is not acceptable','It is not relevant','It is not sufficient'],'Choose the first question at which the reason fails.')
})();

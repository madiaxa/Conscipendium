'use strict';
;(function(){
// BEGIN CORE
const start={
 task:'Write an email that asks our volunteers to sign up for the next repair café.',
 reader:'The readers are 40 people who have volunteered before. They read email on their phones. They should reply with one time slot by Friday 15 January 2027.',
 facts:'Date: Saturday 23 January 2027, 10:00 to 15:00\nPlace: Elm Street Library, back entrance\nTime slots: 10:00 to 12:30, or 12:30 to 15:00\nWe still need two people who can sew and one who can test lamps.\nThere is soup at noon.',
 missing:'mark',
 limits:'At most 120 words. Use plain words. Put the reply date in the first two sentences, because many people read no further.',
 shape:'A subject line, then the email. Show the two time slots as a list. Give no comments before or after it.',
 example:'Hello everyone, last month we saved 31 things from the bin, and one of them was a talking bear. Thank you.',
 check:'The date, the place, both time slots and the reply date all appear and match the notes.'
}
const gaps={mark:'Use only these facts. If something you need is missing, write [MISSING: what it is] in its place.',ask:'Use only these facts. If something important is missing, ask me up to three questions before you write.',free:'Start from these facts. You may suggest what is missing. List every suggestion at the end, under the word Suggestions.'}
// Join the parts that have something in them. Empty parts leave no heading behind.
function compose(o){
 const v=k=>(o[k]||'').trim(),part=(title,text)=>text?title+'\n'+text:''
 const facts=v('facts')?'<notes>\n'+v('facts')+'\n</notes>\n'+gaps[o.missing]:''
 const example=v('example')?'Match the tone of this example. Do not reuse its content.\n<example>\n'+v('example')+'\n</example>':''
 return [part('TASK',v('task')),part('READER',v('reader')),part('FACTS',facts),part('LIMITS',v('limits')),part('SHAPE OF THE ANSWER',v('shape')),part('TONE',example),part('BEFORE YOU FINISH, CHECK THIS',v('check'))].filter(Boolean).join('\n\n')
}
const fuzzy=['short','brief','long','soon','nice','good','better','professional','some','a few','several','as usual','the usual','etc','appropriate','engaging','detailed']
function remarks(o){
 const v=k=>(o[k]||'').trim(),out=[]
 if(!v('task'))return ['Begin with the first box. Without it the rest has no purpose.']
 if(/\?\s*$/.test(v('task')))out.push('The task is a question. If you want the work done, begin with a verb.')
 if(!v('reader'))out.push('Nobody is named as the reader. The model will write for an average person.')
 if(!v('facts'))out.push('There are no facts. That suits a request for ideas. For anything else, expect guesses.')
 if(!v('limits'))out.push('There are no limits. The length will be the model’s choice.')
 if(!v('shape'))out.push('The shape is open. You may get comments mixed with the result.')
 if(!v('check'))out.push('Add one test that you would apply yourself.')
 const words=(v('task')+' '+v('limits')+' '+v('shape')).toLowerCase(),found=fuzzy.filter(w=>new RegExp('\\b'+w+'\\b').test(words))
 if(found.length)out.push('Two people could read '+found.map(w=>'“'+w+'”').join(' and ')+' differently. Give a number or an example.')
 return out
}
const cases=[
 ['Make this notice shorter. [the notice is attached]',['How short it should be, and what must stay','The name of the font','Whether the model likes the notice'],0,'“Shorter” could mean 90% or 10% of the length. The larger risk is losing the one line that people need. Say “at most 60 words, and keep the date, the price and the phone number.”'],
 ['Write a speech for my sister’s wedding. Three minutes, warm, not too many jokes.',['A stricter tone of voice','Facts about your sister that only you know','The size of the paper'],1,'The length and the tone are there. Without a single true story the model can only write the speech that everybody has heard. Give it two memories and one thing she always says.'],
 ['Sort these 80 customer messages into Complaint, Question and Praise.',['A friendlier greeting','What to do with a message that fits two groups or none','The names of the customers'],1,'The first message that says “I love it, but it arrived broken” has no home. Add a rule or a fourth group called Unclear, and show an example of each.'],
 ['Our boiler shows error E9. How do I repair it?',['The make and model, and what may safely be done at home','A request for a longer answer','A description of the kitchen'],0,'The same code means different things on different boilers, so a confident answer may fit the wrong machine. Give the maker and the model, and look for the code in the manual. A gas appliance needs a qualified person.'],
 ['Read these five reports and tell me what matters.',['The date on which the reports were printed','The order of the files','What you have to decide, since that defines what matters'],2,'“What matters” depends on a decision that the model cannot see. Try “I have to choose one of the three suppliers. Which facts in these reports speak for or against each? Give the page.”'],
 ['Clean up my downloads folder.',['The color of the folder','What may be deleted, and what needs approval first','How many files it contains'],1,'An assistant that can act may understand “clean up” as “delete.” Say that it should only propose a list, and that nothing is removed until you approve.']
]
// END CORE
const ids={task:'prTask',reader:'prReader',facts:'prFacts',missing:'prMissing',limits:'prLimits',shape:'prShape',example:'prExample',check:'prCheck'}
const values=()=>Object.fromEntries(Object.entries(ids).map(([k,id])=>[k,$('#'+id).value]))
function draw(){
 const o=values(),notes=remarks(o),text=compose(o),count=text.split(/\s+/).filter(Boolean).length
 fill('prompt',text||'Your prompt will appear here.')
 $('#prRead').innerHTML=notes.length?'<b>Consider this before you send it.</b><ul>'+notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':'No gap that this page can detect. The prompt has '+count+' words. Now read it as a stranger would.'
}
function put(o){for(const k in ids)$('#'+ids[k]).value=o[k]??'';draw()}
for(const k in ids)$('#'+ids[k]).oninput=draw
$('#prEmpty').onclick=()=>{put({missing:'mark'});$('#prTask').focus()}
$('#prReset').onclick=()=>put(start)
put(start)
let at=0
function ask(i){
 at=i
 const [text,options,right,why]=cases[i]
 $('#prAsk').textContent=text
 $('#prGapRead').textContent='Request '+(i+1)+' of '+cases.length+'. What does the model most need to know?'
 bank('#prPick',options,k=>{$('#prGapRead').textContent=(k===right?'Yes. ':'Something else matters more here. ')+(k===right?why:'Which guess could spoil the result?')},-1)
}
$('#prNext').onclick=()=>ask((at+1)%cases.length)
ask(0)
})();

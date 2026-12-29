'use strict';
;(function(){
// BEGIN CORE
const words={river:'tavo',boat:'keli',fish:'suna',person:'raso',child:'niro',water:'eva',fire:'hosa',house:'lomen',star:'itul',bird:'pilo'}
const doing={see:['tami','saw','sees'],eat:['noka','ate','eats'],carry:['hane','carried','carries'],give:['pesa','gave','gives']}
const letters=s=>s.toLowerCase().split(/[\s,]+/).filter(Boolean)
// A pattern such as (C)V(N) becomes a list of slots, some of them optional.
function slots(pattern){
 const out=[]
 let open=false
 for(const c of pattern.replace(/\s/g,'')){
  if(c==='('||c===')'){if(open===(c==='('))throw Error('Close each bracket before you open another.');open=c==='(';continue}
  out.push([c,open])
 }
 if(open)throw Error('One bracket is never closed.')
 if(!out.some(([c,o])=>c==='V'&&!o))throw Error('Give the pattern one V outside the brackets, so that every syllable has a vowel.')
 return out
}
function makeWord(set,r){
 const plan=slots(set.pattern),n=set.min+Math.floor(r()*(set.max-set.min+1)),bag={C:set.consonants,V:set.vowels,N:set.finals}
 let word=''
 for(let i=0;i<n;i++)for(const [c,optional] of plan){
  if(optional&&r()<.5)continue
  const from=bag[c]
  if(!from)word+=c.toLowerCase()
  else if(from.length)word+=from[Math.floor(r()*from.length)]
 }
 return word
}
function makeWords(set,count,r=Math.random){
 const found=new Set()
 for(let tries=0;tries<4000&&found.size<count;tries++){
  const w=makeWord(set,r)
  if(w&&!set.banned.some(b=>w.includes(b)))found.add(w)
 }
 return [...found]
}
const isVowel=c=>'aeiouáéíóúàèìòùäëïöüâêîôûāēīōūæøåyɨəɛɔ'.includes(c)
// Add an ending. The letter e keeps two consonants apart where they would meet.
function join(word,ending){
 if(!ending)return word
 return word+(!isVowel(word.at(-1))&&!isVowel(ending[0])?'e':'')+ending
}
function sentence(o){
 const S={say:o.subjectMany?join(words[o.subject],o.many):words[o.subject],gloss:o.subject+(o.subjectMany?'-many':'')}
 let obj=words[o.object],og=o.object
 if(o.objectMany){obj=join(obj,o.many);og+='-many'}
 const O={say:join(obj,o.mark),gloss:og+(o.mark?'-object':'')}
 const ending={past:o.past,present:'',future:o.future}[o.time]
 const V={say:(o.not&&o.no?o.no+' ':'')+join(doing[o.verb][0],ending),gloss:(o.not&&o.no?'not ':'')+o.verb+(ending?'-'+o.time:'')}
 const line=[...o.order].map(k=>({S,O,V})[k])
 const plural=n=>({person:'people',child:'children',fish:'fish'})[n]||n+'s'
 const who='the '+(o.subjectMany?plural(o.subject):o.subject),what='the '+(o.objectMany?plural(o.object):o.object)
 const [,past,now]=doing[o.verb],helper=o.subjectMany?'do not ':'does not '
 const act=o.time==='past'?(o.not?'did not '+o.verb:past):o.time==='future'?(o.not?'will not ':'will ')+o.verb:o.not?helper+o.verb:o.subjectMany?o.verb:now
 const cap=t=>t[0].toUpperCase()+t.slice(1)
 return {say:cap(line.map(x=>x.say).join(' '))+'.',gloss:line.map(x=>x.gloss).join(' '),english:cap(who+' '+act+' '+what)+'.'}
}
// END CORE
const slot='conlang-words',field=id=>$('#'+id).value
for(const [id,value] of Object.entries({clOrder:'SOV',clSubject:'child',clVerb:'eat',clObject:'fish',clTime:'past'}))$('#'+id).value=value
let kept=[]
try{kept=JSON.parse(pref(slot)||'[]')}catch{}
const read=$('#clRead')
function settings(){
 return {consonants:letters(field('clC')),vowels:letters(field('clV')),finals:letters(field('clN')),pattern:field('clP'),banned:letters(field('clB')),min:Math.min(+field('clMin'),+field('clMax')),max:Math.max(+field('clMin'),+field('clMax'))}
}
function batch(){
 $('#clWords').innerHTML=''
 try{
  const set=settings()
  if(!set.vowels.length)throw Error('Enter at least one vowel.')
  const list=makeWords(set,24)
  if(!list.length)throw Error('Every word was ruled out. Allow more letters or remove a banned group.')
  $('#clWords').innerHTML=list.map((w,i)=>'<button type="button" id="clWord'+i+'">'+esc(w)+'</button>').join('')
  $$('#clWords button').forEach((b,i)=>b.onclick=()=>add(list[i]))
  read.textContent=list.length<24?'Only '+list.length+' different words are possible or were found with these rules. A real vocabulary needs more room.':'Say each word aloud. Choose the ones you like to put them in the dictionary.'
 }catch(e){read.textContent=e.message}
}
function add(w){
 if(kept.some(k=>k.word===w)){read.textContent=w+' is already in the dictionary.';return}
 const near=kept.find(k=>k.word.length===w.length&&[...w].filter((c,i)=>c!==k.word[i]).length===1)
 kept.push({word:w,meaning:'',kind:''});store();show()
 read.textContent='Added '+w+'.'+(near?' It differs from '+near.word+' by one letter. That is fine for a few pairs and confusing for many.':'')
}
const store=()=>pref(slot,JSON.stringify(kept))
function show(){
 $('#clDict').innerHTML=kept.length?'<table><tr><th>Word</th><th>Meaning</th><th>Kind</th><th></th></tr>'+kept.map((k,i)=>'<tr><td>'+esc(k.word)+'</td><td><input class="crWide" id="clMean'+i+'" aria-label="Meaning of '+esc(k.word)+'" maxlength="90"></td><td><input class="crWide" id="clKind'+i+'" aria-label="Kind of word for '+esc(k.word)+'" maxlength="30"></td><td><button type="button" id="clDrop'+i+'" aria-label="Remove '+esc(k.word)+'">Remove</button></td></tr>').join('')+'</table>':'<p>The dictionary is empty.</p>'
 kept.forEach((k,i)=>{
  const m=$('#clMean'+i),g=$('#clKind'+i)
  m.value=k.meaning;g.value=k.kind
  m.oninput=()=>{k.meaning=m.value;store()}
  g.oninput=()=>{k.kind=g.value;store()}
  $('#clDrop'+i).onclick=()=>{kept.splice(i,1);store();show()}
 })
 $('#clSave').disabled=!kept.length
}
$('#clMake').onclick=batch
$('#clSave').onclick=()=>{
 const cell=t=>'"'+String(t).replaceAll('"','""')+'"',a=document.createElement('a')
 a.download='dictionary.csv';a.href=URL.createObjectURL(new Blob(['\ufeffword,meaning,kind\n'+kept.map(k=>[k.word,k.meaning,k.kind].map(cell).join(',')).join('\n')+'\n'],{type:'text/csv;charset=utf-8'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
const ids=['clOrder','clSubject','clVerb','clObject','clTime','clSubMany','clObjMany','clNot','clMany','clMark','clPast','clFuture','clNo']
function speak(){
 const s=sentence({order:field('clOrder'),subject:field('clSubject'),verb:field('clVerb'),object:field('clObject'),time:field('clTime'),subjectMany:$('#clSubMany').checked,objectMany:$('#clObjMany').checked,not:$('#clNot').checked,many:field('clMany').trim(),mark:field('clMark').trim(),past:field('clPast').trim(),future:field('clFuture').trim(),no:field('clNo').trim()})
 $('#clSentence').innerHTML='<b>'+esc(s.say)+'</b><br>'+esc(s.gloss)+'<br>“'+esc(s.english)+'”'
 $('#clWarn').textContent=!field('clMark').trim()&&['SOV','OSV'].includes(field('clOrder'))?'Both nouns now stand before the verb with nothing to tell them apart except their order. Many languages accept this. Decide whether yours does.':$('#clNot').checked&&!field('clNo').trim()?'There is no word for not, so this sentence says the opposite of what you meant.':''
}
ids.forEach(id=>{const el=$('#'+id);el.oninput=el.onchange=speak})
batch();show();speak()
})();

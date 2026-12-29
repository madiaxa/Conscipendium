'use strict';
;(function(){
// BEGIN CORE
const states=[['open','Still open'],['kept','Kept'],['moved','Moved with notice'],['late','Late, no warning'],['dropped','Dropped, and I said so']]
function clean(text){
 try{return JSON.parse(text).filter(r=>r&&['what','whom','by'].every(k=>typeof r[k]==='string')&&r.what&&states.some(s=>s[0]===r.state)).slice(0,200)}catch{return []}
}
function summary(rows){
 const n=k=>rows.filter(r=>r.state===k).length
 return {open:n('open'),kept:n('kept'),moved:n('moved'),late:n('late'),dropped:n('dropped'),closed:rows.length-n('open')}
}
function verdict(rows){
 const s=summary(rows)
 if(!rows.length)return 'No promises yet. Add the next one you make.'
 const start=s.open?s.open+(s.open===1?' promise is':' promises are')+' open. ':'Nothing is open. '
 if(!s.closed)return start+'Mark each one when it is settled.'
 const text=start+'Of '+s.closed+' settled, you kept '+s.kept+', moved '+s.moved+' with notice, dropped '+s.dropped+' openly and surprised somebody with '+s.late+'.'
 if(s.late*4>=s.closed)return text+' Work on the surprises first. Promise less, or give notice sooner.'
 if(s.moved*2>s.closed)return text+' People are warned, but most dates move. Make your estimates longer.'
 return text+(s.late?' Look at what the late ones have in common.':' Nobody was left guessing.')
}
function pairs(text){
 return text.split('\n').map(l=>(l.match(/\d+(\.\d+)?/g)||[]).map(Number)).filter(p=>p.length>=2&&p[0]>0&&p[1]>0).map(p=>[p[0],p[1]])
}
function correction(list){
 const r=list.map(([g,a])=>a/g).sort((a,b)=>a-b),m=r.length>>1
 return r.length?{middle:r.length%2?r[m]:(r[m-1]+r[m])/2,most:r.at(-1),n:r.length}:null
}
const five=n=>Math.ceil(n/5-1e-9)*5
function advice(list,guess){
 const c=correction(list)
 if(!c)return 'Enter at least one line with two numbers.'
 const times=n=>round(n,1).replace(/[.]0$/,'')
 const text='In the middle of your list, a job took '+times(c.middle)+' times your guess. The worst took '+times(c.most)+' times. '
 const plan=five(guess*Math.max(1,c.middle)),safe=five(guess*Math.max(1,c.most))
 return text+'For a job you guess at '+guess+' minutes, plan '+plan+'.'+(safe>plan?' If somebody will be waiting, promise '+safe+'.':'')+(c.n<5?' With so few jobs this is a rough figure. Keep adding.':'')
}
const tidy=(text,other)=>text.trim().replace(/[.\s]+$/,'')||other
const cap=t=>t[0].toUpperCase()+t.slice(1)
// END CORE
const slot='workethic-promises'
let rows=clean(pref(slot))
function draw(){
 $('#weRows').innerHTML=rows.map((r,i)=>'<div class="weRow"><div><strong>'+esc(r.what)+'</strong><small>'+esc([r.whom&&'for '+r.whom,r.by&&'by '+r.by].filter(Boolean).join(', '))+'</small></div><select id="weState'+i+'" aria-label="How it went">'+states.map(([k,n])=>'<option value="'+k+'"'+(k===r.state?' selected':'')+'>'+n+'</option>').join('')+'</select></div>').join('')
 rows.forEach((r,i)=>$('#weState'+i).onchange=()=>{r.state=$('#weState'+i).value;keep()})
 $('#weRead').textContent=verdict(rows)
}
function keep(){pref(slot,JSON.stringify(rows));$('#weRead').textContent=verdict(rows)}
$('#weAdd').onclick=()=>{
 const what=$('#weWhat').value.trim()
 if(!what){$('#weRead').textContent='Write down what you promised first.';return}
 rows.push({what,whom:$('#weWhom').value.trim(),by:$('#weBy').value.trim(),state:'open'})
 for(const id of ['#weWhat','#weWhom','#weBy'])$(id).value=''
 keep();draw()
}
$('#weClear').onclick=()=>{rows=rows.filter(r=>r.state==='open');keep();draw()}
draw()

let guess=60
const compute=()=>$('#weGuessRead').textContent=advice(pairs($('#wePairs').value||''),guess)
$('#wePairs').oninput=compute
sliders('#weNew',[['Your guess for a new job (minutes)',5,240,5,60]],n=>{guess=n;compute()})

const start={"who":"Nadia","job":"the brake repair on the blue bike","date":"Friday at noon","snag":"the new cable has not arrived","plan":"I can finish it by Monday at ten","help":"I can lend the customer a bike until then","did":"I fitted the wrong brake pads to the blue bike","harm":"the customer had to come back","fix":"I have fitted the right pads and tested both wheels","next":"From now on I will read the label aloud before I open the packet"}
const inputs={who:'wfWho',job:'wfJob',date:'wfDate',snag:'wfSnag',plan:'wfPlan',help:'wfHelp',did:'wfDid',harm:'wfHarm',fix:'wfFix',next:'wfNext'},opening=['who','plan','help','did','fix','next']
for(const k in inputs){
 const box=$('#'+inputs[k])
 box.value=start[k]
 box.oninput=()=>{const t=tidy(box.value,start[k]);fill(k,opening.includes(k)?cap(t):t)}
}
})();

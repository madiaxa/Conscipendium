'use strict'
// Conscipendium itself
window.simulations.project={
'question-workshop'(k){
 const {view,panel}=k.split(),lessons=k.library.filter(p=>p.kind==='lesson').sort((a,b)=>a.name.localeCompare(b.name))
 const ask=k.area(view,'Question','A stone falls from rest for 2 seconds. Air resistance is negligible and g is 9.8 m/s². How far does it fall?',()=>show(),3)
 const right=k.field(view,'Right answer','19.6 m',()=>show()),wrong=['39.2 m','9.8 m','4.9 m'].map((v,i)=>k.field(view,'Wrong answer '+(i+1),v,()=>show())),why=k.area(view,'Explanation','The distance is half of g times the time squared: 0.5 × 9.8 × 4 = 19.6 m.',()=>show(),2)
 const les=k.select(panel,'Lesson',lessons.map(p=>p.name),()=>{parts();show()},Math.max(0,lessons.findIndex(p=>p.id==='algebra'))),sec=k.select(panel,'Section',[],()=>show()),checks=k.status(panel);k.add(panel,'span','simLabel','Try it as a reader');const trial=k.add(panel,'div','question'),out=k.add(panel,'pre');out.style.whiteSpace='pre-wrap';const row=k.row(panel),copy=k.button(row,'Copy the line',async()=>{try{await navigator.clipboard.writeText(out.textContent);copy.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(out);getSelection().removeAllRanges();getSelection().addRange(r);copy.textContent='Selected. Use your copy shortcut.'}k.after(1800,()=>copy.textContent='Copy the line')},true)
 const parts=()=>{sec.el.innerHTML=lessons[les.value].parts.map(([,t],i)=>'<option value="'+i+'">'+k.esc(t)+'</option>').join('')}
 const same=s=>s.toLowerCase().replace(/[\s.]+/g,' ').trim()
 function show(){
  const q=ask.value.trim(),a=[right.value,...wrong.map(w=>w.value)].map(s=>s.trim()),e=why.value.trim(),todo=[],n=a.map(s=>s.length)
  if(!q)todo.push('Write a question.');if(a.some(s=>!s))todo.push('Fill in all four answers.');if(!e)todo.push('Explain why the right answer is right.')
  if(new Set(a.map(same)).size<4&&a.every(Boolean))todo.push('Two answers are the same.');if([q,e,...a].some(s=>s.includes('|')))todo.push('Remove the vertical bar. The file uses it to separate the parts.')
  if(/\b(this|the|our|your) (lesson|tutorial|section|simulator|experiment|drawing|page)\b|\bas we saw\b|conscipendium|\b(above|below|earlier)\b/i.test(q+' '+e))todo.push('The question leans on a page. An expert who never saw the lesson must be able to answer it.')
  if(/\b(all|none|both) of (these|them|the above)\b/i.test(a.join(' ')))todo.push('Replace “none of these” with an answer that tempts.')
  if(/\bnot\b/.test(q)&&!/\bNOT\b/.test(q))todo.push('The question contains “not”. A reader in a hurry will miss it. Can you ask it the other way around?')
  if(n[0]>1.6*Math.max(...n.slice(1))&&n[0]>25)todo.push('The right answer is much longer than the others, and that gives it away.')
  if(q&&!/[?.:]$/.test(q))todo.push('End the question with a question mark or a full stop.');if(/—/.test(q+e))todo.push('Replace the em dash with a full stop or a comma.')
  checks.innerHTML=todo.length?'<b>'+todo.length+(todo.length===1?' thing':' things')+' to look at.</b><ul style="margin:6px 0 0;padding-left:1.2em">'+todo.map(t=>'<li>'+t+'</li>').join('')+'</ul>':'<b>The checks found nothing.</b> Now ask a person to answer it.'
  const p=lessons[les.value];out.textContent=[p.id+'#'+(p.parts[sec.value]||p.parts[0])[0],q,...a,e].map(s=>s.replace(/\s*\n\s*/g,' ')).join('|')
  trial.innerHTML='<strong>'+(k.esc(q)||'…')+'</strong>';const say=document.createElement('p');a.map((t,i)=>({t,i,r:(t.length*7+i*13)%17})).sort((x,y)=>x.r-y.r).forEach(({t,i})=>{const b=document.createElement('button');b.type='button';b.textContent=t||'…';b.onclick=()=>{b.className=i?'wrong':'correct';say.textContent=(i?'Not this one. ':'Yes. ')+(i?'Try again.':e)};trial.append(b)});say.setAttribute('role','status');trial.append(say)
 }
 parts();show()
},

'style-checker'(k){
 const {view,panel}=k.split(),samples=['Obviously, a lever is just a stick — but it’s a really powerful one. It can be seen that force and distance are traded; the further the hand is from the pivot, the less force is needed, which means that even a small child who pushes at the end of a long plank could in principle lift a car if the plank did not break and the pivot was placed close enough to the load.','A lever trades force for distance. Push the end of a long plank, and your hand moves far while the load moves a little. Why does the load feel lighter? Your push does the same work over a longer path, so it needs less force.']
 const text=k.area(view,'Your paragraph',samples[0],()=>show(),11),row=k.row(view);k.button(row,'A paragraph with faults',()=>{text.value=samples[0];show()});k.button(row,'A repaired one',()=>{text.value=samples[1];show()});const list=k.add(view,'div'),box=k.status(panel),chart=k.canvas(panel,320,190,'The number of words in each sentence.',pen=>{const n=lens(),m=Math.max(30,...n),w=Math.min(26,300/Math.max(1,n.length));k.line(pen,[[8,170-25/m*150],[312,170-25/m*150]],k.color('neg'),1.5,[5,5]);k.text(pen,'25 words',312,164-25/m*150,k.color('neg'),'right',12);n.forEach((v,i)=>{pen.fillStyle=k.color(v>25?'red':'muted');pen.fillRect(10+i*w,170-v/m*150,w-3,v/m*150)});k.text(pen,'Words in each sentence',10,186,k.color('muted'),'left',12)})
 k.note(panel,'The marks point to habits, not to crimes. If a rule makes a passage harder to understand, keep the passage.')
 const sentences=()=>text.value.replace(/\s+/g,' ').match(/[^.!?]+(?:[.!?](?=\d)[^.!?]+)*[.!?]*[”’")]*\s*/g)?.map(s=>s.trim()).filter(Boolean)||[],count=s=>(s.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[]).length,lens=()=>sentences().map(count)
 const rules=[[/\b(obviously|of course|it is easy to see|clearly|needless to say)\b/gi,'A reader who is stuck reads this as blame. Leave it out.'],[/\b(simply|just)\b/gi,'Keep this word only when it carries meaning.'],[/—/g,'Use a full stop, a comma or a joining word in place of an em dash.'],[/;/g,'Two sentences are easier to read than a semicolon.'],[/\b\p{L}+(?:n[’']t|[’'](?:ll|re|ve|d|m))\b|\b(?:it|that|there|what|let|he|she)[’']s\b/giu,'Write the full form, such as “do not”.'],[/\b(?:is|are|was|were|be|been|being)\s+(?:\w+ly\s+)?(?:\w+ed|seen|given|taken|made|done|known|found|shown|held|kept|told|written|built|chosen)\b/gi,'Who does this? Name the actor if you can.'],[/\b(very|really|quite|rather|extremely|incredibly|fascinating|amazing)\b/gi,'Let the example show it.'],[/\b(click|see|read more) here\b/gi,'Say where the link goes.'],[/\b(colour|centre|metre|behaviour|favourite|organise|analyse)\w*\b/gi,'Use American spelling.'],[/"/g,'Use curly quotation marks in prose.'],[/\d(?:cm|km|kg|mm|ms|m|s)\b/g,'Put a space between a number and its unit.']]
 function show(){
  const s=sentences(),n=lens(),total=n.reduce((a,b)=>a+b,0);let found=[]
  for(const [r,t] of rules){const m=text.value.match(r);if(m)found.push([t,[...new Set(m.map(x=>x.trim()))].slice(0,4)])}
  s.forEach((x,i)=>{if(n[i]>25)found.push(['This sentence has '+n[i]+' words. Can you break it up?',[x.slice(0,60)+(x.length>60?' …':'')]])})
  for(let i=0;i+3<n.length;i++)if(n.slice(i,i+4).every(v=>v<8)){found.push(['Four short sentences in a row tire the reader too. Join two of them.',[s[i]]]);break}
  if(s.length>7)found.push(['The paragraph has '+s.length+' sentences. Most need two to five.',[]])
  box.innerHTML=total?'<b>'+total+' words</b> in '+s.length+(s.length===1?' sentence':' sentences')+', '+k.round(total/s.length,1)+' words each on average. '+(found.length?'<b>'+found.length+(found.length===1?' point':' points')+'</b> to consider.':'<b>Nothing stands out.</b> Read it aloud once.'):'Write or paste a paragraph.'
  list.innerHTML=found.length?'<ul>'+found.map(([t,w])=>'<li>'+(w.length?'<b>'+w.map(k.esc).join(', ')+'</b><br>':'')+t+'</li>').join('')+'</ul>':'';chart.draw()
 }
 show();k.test={rules}
},

'study-planner'(k){
 const {view,panel}=k.split(),all=k.library.filter(p=>['lesson','tutorial','case'].includes(p.kind)),cats=[...new Map(k.library.filter(p=>p.kind==='lesson').map(p=>[p.cats[0],p.category]))].sort((a,b)=>a[1].localeCompare(b[1])),days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];let seed=1
 const cat=k.select(panel,'Subject',['Any subject',...cats.map(c=>c[1])],()=>show()),mins=k.slider(panel,'Minutes a day',10,120,5,40,()=>show()),count=k.slider(panel,'Days',1,7,1,5,()=>show()),mix=k.choice(panel,'Include',['Only lessons','Tutorials and case studies too'],()=>show()),row=k.row(panel);k.button(row,'Another plan',()=>{seed++;show()},true);const box=k.status(panel),out=k.add(view,'div')
 function show(){
  const r=k.random(seed*97+cat.value),c=cat.value?cats[cat.value-1][0]:null,pool=all.filter(p=>(!c||p.cats.includes(c))&&(mix.value||p.kind==='lesson')).map(p=>({p,r:r()})).sort((a,b)=>a.r-b.r).map(x=>x.p);let rows=[],read=0,done=0,left=null
  for(let d=0;d<count.value;d++){let t=mins.value,items=[];while(t>=5){if(!left){let i=pool.findIndex(p=>p.minutes<=t);if(i<0)i=0;const p=pool.splice(i,1)[0];if(!p)break;left={p,m:p.minutes,part:1}}const use=Math.min(t,left.m),whole=use===left.p.minutes;items.push([left.p,use,whole?'':left.m===use?', the last part':', part '+left.part]);t-=use;left.m-=use;left.part++;read+=use;if(!left.m){done++;left=null}}rows.push([days[d],items])}
  out.innerHTML=rows.map(([d,i])=>'<h4>'+d+'</h4>'+(i.length?'<ul>'+i.map(([p,m,t])=>'<li><a href="'+p.url+'">'+k.esc(p.name)+'</a> <small>'+m+' min'+t+'</small></li>').join('')+'</ul>':'<p>Nothing is left in this subject. Rest, or repeat a test.</p>')).join('')
  box.innerHTML='You finish <b>'+done+(done===1?' page':' pages')+'</b> and read for '+(read>=60?Math.floor(read/60)+' hr ':'')+(read%60?read%60+' min':'')+'. '+(left?'The last one continues after this week. ':'')+'The <a href="paths.html">Lesson Paths</a> show an order in which each lesson prepares the next.'
 }
 show()
}
}

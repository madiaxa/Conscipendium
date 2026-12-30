'use strict';
;(() => {
 let n=2, constraint=0
 function census(){
  let eligible=0, success=0, example
  for(let bits=0;bits<2**(n*n);bits++){
   const ids=Array.from({length:n},(_,i)=>i)
   const reaches=(i,j)=>!!(bits & (1<<(n*i+j)))
   if(!ids.every(i=>ids.some(j=>reaches(i,j))))continue
   if(constraint && !ids.every(i=>reaches(i,i)===(constraint===1)))continue
   eligible++
   if(ids.some(j=>ids.every(i=>reaches(i,j))))success++
   else if(!example)example=reaches
  }
  let g=svgTag(70,24,'Callers','muted','middle')+svgTag(538,24,'Recipients','muted','middle')
  if(example){
   const y=i=>135+55*(i-(n-1)/2)
   for(let i=0;i<n;i++){
    g+=svgTag(70,y(i)+6,String(i+1),'ink','middle')+svgTag(538,y(i)+6,String(i+1),'ink','middle')
    for(let j=0;j<n;j++)if(example(i,j))g+=svgArrow(100,y(i),505,y(j),'red',3)
   }
  }else g+=svgTag(310,125,'No countermodel at this size','ink','middle')
  $('#lfMap').innerHTML=g
  const links=[]
  if(example)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(example(i,j))links.push((i+1)+' → '+(j+1))
  $('#lfCount').textContent=eligible+(eligible===1?' eligible map, ':' eligible maps, ')+success+' with a common recipient, '+(eligible-success)+' countermodels.'+(example?' One failure has links '+links.join(', ')+'.':'')
 }
 bank('#lfSize',['One station','Two stations','Three stations'],i=>{n=i+1;census()},1)
 bank('#lfRule',['Allow self links','Require self links','Forbid self links'],i=>{constraint=i;census()})
 let repeat=false, initial=3
 function trace(){
  let a=initial,b=0,pc='A',g=''
  const log=[]
  for(;;){
   const state=pc+'('+a+', '+b+')'
   const seen=log.includes(state)
   log.push(state)
   if(seen||pc==='H')break
   if(pc==='A'){
    if(a===0)pc=repeat?'A':'H'
    else{a--;pc='B'}
   }else{b++;pc='A'}
  }
  log.forEach((state,i)=>{
   const x=60+(i%5)*125,y=55+65*Math.floor(i/5)
   g+=svgTag(x,y-21,'Step '+i,'muted','middle')+svgTag(x,y,state,i===log.length-1?'red':'ink','middle')
  })
  $('#lfTrace').innerHTML=g
  $('#lfResult').textContent=(log.length-1)+(log.length===2?' transition. ':' transitions. ')+(repeat?'Repeated configuration. The run loops.':'H reached. The run stops.')+' '+log.join(' → ')
 }
 bank('#lfZero',['Halt on zero','Return to A'],i=>{repeat=!!i;trace()})
 sliders('#lfStart',[['Initial first counter',0,6,1,3]],v=>{initial=v;trace()})
})();

;(function(){
const ids=['a','b','c'],pairs=ids.flatMap(a=>ids.map(b=>'H('+a+','+b+')'))
let facts=[],omit=-1
const missing=$('#missingFact')
missing.innerHTML='<option value="-1">Keep the entire diagram</option>'+pairs.map((p,i)=>'<option value="'+i+'">'+p+'</option>').join('')
function decide(a){
 const rows=ids.map((_,i)=>ids.some((_,j)=>a[3*i+j]))
 const cols=ids.filter((_,j)=>ids.every((_,i)=>a[3*i+j]))
 return {everyone:rows.every(Boolean),same:!!cols.length,cols}
}
function refresh(){
 const d=decide(facts)
 $('#helpResult').textContent='∀x ∃y H(x,y) · '+d.everyone+'   /   ∃y ∀x H(x,y) · '+d.same+(d.same?' · Common recipient(s) '+d.cols.join(', '):' · No shared recipient.')
 const literals=pairs.map((p,i)=>i===omit?'':(facts[i]?'':'¬')+p).filter(Boolean)
 const axioms=['a ≠ b','a ≠ c','b ≠ c','∀x(x=a ∨ x=b ∨ x=c)',...literals]
 $('#diagramList').textContent=axioms.join('  •  ')
 const alternate=facts.slice()
 if(omit!==-1)alternate[omit]=!facts[omit]
 const q=decide(alternate)
 $('#diagramStatus').textContent=omit<0?'Every ground fact is decided. All models are isomorphic to this table.':'Two named tables satisfy the remaining axioms and disagree on '+pairs[omit]+'. '+(q.everyone!==d.everyone||q.same!==d.same?'This changes at least one displayed quantified sentence.':'The displayed quantified sentences happen to agree in both models.')
 $('#theorySave').onclick=()=>{
 const a=document.createElement('a')
 a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(['First-order logic with equality','Constants a, b, c. Binary predicate H.','Axioms',...axioms,'', $('#diagramStatus').textContent].join('\n'));a.download='help-theory.txt';a.click()
 }
}
function world(k){
 facts=pairs.map((_,i)=>k===0?i%4===0:k===1?i%3===0:false)
 $('#helpWorld').innerHTML='<table><tr><th>Helps →</th>'+ids.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+ids.map((x,i)=>'<tr><th>'+x+'</th>'+ids.map((y,j)=>'<td><input type="checkbox" id="help'+(3*i+j)+'" aria-label="'+x+' helps '+y+'"></td>').join('')+'</tr>').join('')+'</table>'
 facts.forEach((f,i)=>{const cell=$('#help'+i);cell.checked=f;cell.onchange=()=>{facts[i]=cell.checked;refresh()}})
 refresh()
}
bank('#helpPresets',['Each helps self','Everyone helps a','Clear table'],world)
missing.onchange=()=>{omit=+missing.value;refresh()}
sliders('#orderVars',[['Lower a',-4,4,1,0],['Lower b',-4,4,1,2],['Upper c',-4,5,1,3]],(a,b,c)=>{
 const m=Math.max(a,b)
 $('#orderOut').textContent='Lower maximum '+m+' · Dense order '+(m<c?'true. In ℚ one witness is '+(m+c)/2:'false')+' · Integers '+(m+1<c?'true with witness '+(m+1):'false')+'.'
})
const steps=[
 ['Take an arbitrary fresh c','Choose c that already satisfies P','The goal is universal. A special object would restrict the conclusion.'],
 ['Temporarily assume P(c)','Infer P(c) from the implication','Start a subproof to establish ¬P(c). The antecedent is not given.'],
 ['Infer P(c) → Q(c) by ∀ elimination','Replace ∀ by ∃ and infer Q(c)','Instantiate the universal at the same c.'],
 ['Apply modus ponens to get Q(c)','Generalize Q(c) to ∀x Q(x)','The temporary assumption still mentions c.'],
 ['Infer ∃x Q(x) with witness c','Infer ∀x Q(x) because c was fresh','Existential introduction needs only this witness.'],
 ['Derive ⊥ from ∃x Q(x) and ¬∃x Q(x)','Discard the second premise','A contradiction is what lets us discharge the temporary premise.'],
 ['Discharge P(c) and infer ¬P(c)','Infer P(c) outside its scope','Negation introduction closes the subproof.'],
 ['Generalize to ∀x ¬P(x)','Generalize to ∀x P(x)','No undischarged premise mentions c. The negation remains in the conclusion.']
]
let step=0
function proof(){
 $('#scopeLines').innerHTML=['∀x(P(x) → Q(x))','¬∃x Q(x)',...steps.slice(0,step).map(s=>s[0])].map((t,i)=>'<li'+(i>=3&&i<=7?' style="border-left:2px solid var(--neg);padding-left:12px"':'')+'>'+t+'</li>').join('')
 if(step===steps.length){$('#scopeChoices').innerHTML='';$('#scopeReason').textContent='Proved. The temporary assumption is closed and c does not occur in either premise.';return}
 const row=steps[step],key=[1,0,0,1,0,1,1,0][step]
 bank('#scopeChoices',[row[key],row[1-key]],i=>{
 $('#scopeReason').textContent=(i===key?'Valid. ':'Try again. ')+row[2]
 if(i===key){step++;proof()}
 },-1)
}
$('#scopeReset').onclick=()=>{step=0;$('#scopeReason').textContent='What should you do first?';proof()};$('#scopeReset').onclick()
})();
;(()=>{
const cases=[
 [['(λx.λy.x) y','Rename the inner y so the argument can stay free.'],['(λx.λz.x) y','The new binder z cannot capture y. Substitute for x.'],['λz.y','The result returns the free y for any input.']],
 [['(λx.a) ((λu.u u) (λu.u u))','Use the outer application first. The body ignores its argument.'],['a','A normal form. Evaluating the argument first would loop.']],
 [['(λu.u u) (λu.u u)','Replace both occurrences of u with the entire argument.']]
]
let i=0,n=0
function draw(){
 const seq=cases[i],pair=seq[Math.min(n,seq.length-1)]
 $('#lambdaState').textContent=pair[0]
 $('#lambdaNote').textContent=i===2&&n?'Step '+n+' returns to the identical term. Its only redex repeats.':pair[1]
 $('#lambdaStep').textContent=i!==2&&n===seq.length-1?'Restart':'Next step'
}
bank('#lambdaCases',['Rename','Outermost','Loop'],v=>{i=v;n=0;draw()})
$('#lambdaStep').onclick=()=>{n=i===2?n+1:(n+1)%cases[i].length;draw()}
})();

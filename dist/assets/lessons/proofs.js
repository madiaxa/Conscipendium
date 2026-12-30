'use strict';
;(() => {
 sliders('#apBelt',[['Buttons delivered',0,100,1,84],['Proposed pairs',0,50,1,40]],(b,p)=>{
  const row=(y,label,value,max,ok)=>{
   const w=5
   return svgTag(40,y,label,'ink')+svgTag(575,y,ok?'Pass':'Fail',ok?'ink':'red','end')+
    '<rect x="40" y="'+(y+13)+'" width="'+(w*value)+'" height="20" fill="var(--'+(ok?'ink':'red')+')"/>'+
    '<path d="M'+(40+w*max)+' '+(y+6)+'v34" stroke="var(--muted)" stroke-width="4"/>'
  }
  $('#apBeltView').innerHTML=row(40,'Buttons · '+2*p+' of '+b,p*2,b,2*p===b)+row(131,'Pairs · '+p+' of 40',2*p,80,p<=40)
  $('#apBeltResult').textContent=(2*p===b?'All buttons accounted for.':2*p<b?(b-2*p)+' left over.':(2*p-b)+(2*p-b===1?' extra button needed.':' extra buttons needed.'))+' '+(p<=40?(40-p)+(p===39?' free place.':' free places.'):(p-40)+(p===41?' extra place needed.':' extra places needed.'))+' '+(p<=40&&2*p===b?'Certificate accepted.':'Certificate rejected.')
 })
})();

;(function(){
sliders('#bagSize',[['Buttons in the bag',0,16,1,8]],n=>{
 let drawing=''
 const counts=[]
 for(const size of [4,2]){
  const y=size===4?44:130
  drawing+='<text font-size="18" fill="var(--ink)" x="6" y="'+(y+6)+'">'+(size===4?'Fours':'Pairs')+'</text>'
  for(let j=0;j<n;j+=size){
   const x=74+j*29,full=j+size<=n
   drawing+='<rect x="'+x+'" y="'+(y-24)+'" width="'+(29*size-5)+'" height="48" rx="9" fill="var(--soft)" stroke="var(--muted)" '+(full?'':'stroke-dasharray="4 4"')+'/>'
   for(let k=0;k<Math.min(size,n-j);k++){
    const cx=x+12+29*k
    drawing+='<circle cx="'+cx+'" cy="'+y+'" r="10" fill="var(--'+(full?'neg':'red')+')"/>'
    for(const d of [-3,3])drawing+='<circle cx="'+(cx+d)+'" cy="'+y+'" r="1.7" fill="var(--paper)"/>'
   }
  }
  counts.push(Math.floor(n/size)+' complete '+(size===4?(Math.floor(n/size)===1?'group of four':'groups of four'):(Math.floor(n/size)===1?'pair':'pairs'))+' and '+n%size+' left over')
 }
 $('#bagView').innerHTML=drawing
 const comment=!n?'Zero is divisible by four and even. An empty bag leaves nothing over.':n%2?'This bag fails the starting condition in both directions.':n%4?'The buttons form pairs but leave an incomplete group of four. This breaks the reverse claim.':'Both arrangements work. This bag alone cannot tell us whether the reverse claim always holds.'
 $('#bagRead').textContent=counts.join('. ')+'. '+comment
})
const imp=(a,b)=>!a||b
let kind=0,broken=false
function formula(a,b,c){
 if(!kind)return imp(a,imp(b,broken?c:a))
 if(kind===1)return imp(imp(a,imp(b,c)),imp(imp(a,b),broken?imp(c,a):imp(a,c)))
 return imp(imp(!a,!b),broken?imp(a,b):imp(b,a))
}
function truth(){
 const [a,b,c]=['A','B','C'].map(x=>$('#truth'+x).checked)
 const form=(broken?['A → (B → C)','(A → (B → C)) → ((A → B) → (C → A))','(¬A → ¬B) → (A → B)']:['A → (B → A)','(A → (B → C)) → ((A → B) → (A → C))','(¬A → ¬B) → (B → A)'])[kind]
 const yesNo=x=>x?'true':'false'
 const l=kind===0?a:kind===1?imp(a,imp(b,c)):imp(!a,!b)
 const r=kind===0?imp(b,broken?c:a):kind===1?imp(imp(a,b),broken?imp(c,a):imp(a,c)):broken?imp(a,b):imp(b,a)
 $('#schemaResult').textContent=form+' is '+yesNo(formula(a,b,c))+'. The condition before the main arrow is '+yesNo(l)+' and the part after it is '+yesNo(r)+'. '+(!l?'A false condition cannot break the promise.':r?'The condition holds and the promised result follows.':'The condition holds but the promised result fails.')
 const rows=Array.from({length:8},(_,n)=>[!!(n&4),!!(n&2),!!(n&1)]),bad=rows.filter(r=>!formula(...r))
 $('#schemaCheck').textContent=bad.length?'A row where the changed rule fails · '+bad[0].map((x,i)=>'ABC'[i]+' = '+x).join(', '):'True on all eight rows. Try changing the rule to see a failure.'
 $('#schemaBreak').textContent=broken?'Restore original rule':'Change the rule'
}
bank('#schemaBank',['K','S','C'],i=>{kind=i;broken=false;truth()})
$('#truthInputs').onchange=truth;$('#schemaBreak').onclick=()=>{broken=!broken;truth()}
const arrow=(a,b)=>'('+a+' → '+b+')',neg=a=>'¬'+a
function parse(str){
 const s=str.replace(/\s+/g,'').replaceAll('->','→').replaceAll('!','¬')
 if(s.length>120)throw Error('Limit each entry to 120 symbols.')
 let i=0
 function atom(){
 const c=s[i++]
 if(c==='¬')return neg(atom())
 if(c==='('){const x=expr();if(s[i++]!==')')throw Error('Expected a closing parenthesis.');return x}
 if(c&&/^[A-Z]$/.test(c))return c
 throw Error('Enter a letter A–Z, a negation or a parenthesized formula.')
 }
 function expr(){const x=atom();if(s[i]==='→'){i++;return arrow(x,expr())}return x}
 const x=expr();if(i!==s.length)throw Error('Extra symbols. Use -> between formulas.');return x
}
let method=0,lines=[]
const reasons=['K keeps P available even if we also assume P → P.','K supplies the other formula that S will need.','S joins the first two formulas into a route to P → P.','Line 1 matches the entire condition on line 3. Keep what follows the main arrow.','Line 2 now matches the condition on line 4. The remaining formula is the goal.']
const names=['K','S','C','MP'],guide=[[0,'P','P -> P'],[0,'P','P'],[1,'P','P -> P','P'],[3,'1','3'],[3,'2','4']]
function fields(i,values){
 method=i
 const labels=i===3?['Line number giving the condition','Line number containing the matching arrow']:i===1?['A','B','C']:['A','B']
 $('#proofFields').innerHTML=labels.map((n,j)=>'<label class="pick">'+n+'<input id="form'+j+'" maxlength="120" value="'+(values?.[j]??(i===3?'':('PQR'[j])))+'"></label>').join('')
 $$('#proofMethods button').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
}
function instantiate(i,[a,b,c]){
 return i===0?arrow(a,arrow(b,a)):i===1?arrow(arrow(a,arrow(b,c)),arrow(arrow(a,b),arrow(a,c))):arrow(arrow(neg(a),neg(b)),arrow(b,a))
}
function infer(a,b){
 if(!a||!b)throw Error('Enter two earlier line numbers. Give the condition first and the implication second.')
 const left='('+a+' → '
 if(!b.startsWith(left))throw Error('Look to the left of the main arrow in the second line you chose. That entire condition must match the first line you chose.')
 return b.slice(left.length,-1)
}
function show(msg=''){
 $('#proofLines').innerHTML=lines.map(l=>'<li class="mathrow">'+l[0]+' · '+l[1]+'</li>').join('')
 let goal
 try{goal=parse($('#proofGoal').value)}catch(e){msg='Goal · '+e.message}
 $('#proofStatus').textContent=msg||(lines.some(l=>l[0]===goal)?'Proved. Line '+(1+lines.findIndex(l=>l[0]===goal))+' matches your goal.':lines.length?'Valid so far. The goal has not appeared yet.':'Begin with Fill next guided step, or choose a template yourself.')
}
bank('#proofMethods',names,i=>fields(i))
$('#proofAdd').onclick=()=>{
 try{
 const vals=Array.from({length:method===1?3:2},(_,j)=>$('#form'+j).value)
 const x=method===3?infer(...vals.map(n=>/^[1-9]\d*$/.test(n)?lines[Number(n)-1]?.[0]:null)):instantiate(method,vals.map(parse))
 lines.push([x,names[method]+(method===3?' '+vals.join(', '):'')]);show()
 }catch(e){show(e.message)}
}
$('#proofGoal').oninput=()=>show()
$('#proofHint').onclick=()=>{
 const expected=[]
 for(const [i,...v] of guide){
 const x=i===3?infer(...v.map(n=>expected[n-1])):instantiate(i,v.map(parse))
 expected.push(x)
 }
 if(lines.some((l,i)=>l[0]!==expected[i])||parseSafe()!==arrow('P','P'))return show('The guided route starts at P → P. Reset to use it or continue your own proof.')
 if(lines.length>=guide.length)return show()
 const [i,...v]=guide[lines.length];fields(i,v);show('Step '+(lines.length+1)+' of 5. '+reasons[lines.length]+' Select Add line.')
}
function parseSafe(){try{return parse($('#proofGoal').value)}catch{return ''}}
$('#proofUndo').onclick=()=>{lines.pop();show()}
$('#proofReset').onclick=()=>{lines=[];$('#proofGoal').value='P -> P';fields(0);show()};show()
let ax=0,x=2,y=1
function instance(){
 $('#arithResult').textContent=[
 x+' = '+x+' by reflexivity.',
 x+' = '+x+' + 0 by symmetry of A0. Substitution gives S('+x+') = S('+x+' + 0).',
 'S('+x+') = '+(x+1)+' ≠ 0. The next number is different from zero.',
 'S('+x+') = S('+y+') → '+x+' = '+y+'. '+(x===y?'The premise is true, so the conclusion follows.':'The premise is false. We cannot infer equality.'),
 x+' + 0 = '+x,
 x+' + S('+y+') = S('+x+' + '+y+') = '+(x+y+1),
 x+' · 0 = 0',
 x+' · S('+y+') = '+x+' · '+y+' + '+x+' = '+x*(y+1),
 'If 0 + '+x+' = '+x+', then 0 + S('+x+') = S(0 + '+x+') = S('+x+'). What supplies the base? A0 at zero.'
 ][ax]
}
bank('#arithBank',['Reflexivity','Substitution','Z','I','A0','AS','M0','MS','Ind'],i=>{ax=i;instance()})
sliders('#arithVars',[['x',0,9,1,2],['y',0,9,1,1]],(a,b)=>{x=a;y=b;instance()})
let stage=0
function one(msg){
 $('#oneTerm').textContent=['1 + 1','S(0) + S(0)','S(S(0) + 0)','S(S(0))','2'][stage]
 $('#oneReason').textContent=msg
}
bank('#oneRules',['A0 inside S','Expand 1','Name 2','AS'],i=>{
 if(stage===4)return
 if([1,3,0,2][stage]===i){stage++;one(['','The second number is now S(0). Which addition rule handles a next number?','The sum inside S ends in + 0. Which rule removes that zero?','Two steps from zero. What short name did we give S(S(0))?','Proved by the chain of equalities.'][stage])}
 else one(['Start by writing each 1 as the next number after zero.','Look for the rule with a successor on the right of +.','Look inside the outer S. The sum ends in + 0.','All the addition is done. Give the result its numeral.'][stage])
},-1)
$('#oneRestart').onclick=()=>{stage=0;one('Which button replaces each 1 with its longer name?')};$('#oneRestart').onclick()
;(function(){
 const out=(id,s)=>$('#lp'+id).textContent=s
 let j=0
 const moves=['intro p','apply g','apply f','exact p']
 function render(hint){
  const ctx='f : P → Q, g : Q → R'+(j?', p : P':'')
  out('State',j===4?'Complete · fun p => g (f p)':ctx+' ⊢ '+['P → R','R','Q','P'][j])
  out('Hint',hint)
 }
 bank('#lpMoves',[...moves,'exact g'],i=>{
  if(j===4)return
  if(i===j){render(['Input introduced. Work backward from R.','Supply g with an argument of type Q.','Now supply f with an argument of type P.','All four steps fit.'][j++]);return}
  render(i===4?'The term g has type Q → R. It still needs a Q.':!j?'Introduce the promised input first.':i===0?'The current target has no visible input.':i===3?'The term p proves P. Compare that with the target.':'That rule produces '+(i===1?'R':'Q')+'. Match its output to the current goal.')
 },-1)
 $('#lpAgain').onclick=()=>{j=0;for(const b of $$('#lpMoves button'))b.setAttribute('aria-pressed','false');render('Choose the first step.')}
 $('#lpAgain').onclick()
 let args=[2,2,3],choice=0
 function goal(){
  const [m,n,k]=args,w=[k,n+k,n*k,m*k][choice],b=m*n*k
  out('Goal','Witness '+w+' · '+b+' = '+m+' × '+w+' · '+(b===m*w?choice===2?'This works for every input by associativity.':m===0?'Every witness works when m is zero.':'Works here. Try m = 2, n = 3, k = 4.':'Fails. The proposed grouping accounts for '+m*w+' buttons.'))
 }
 sliders('#lpGroups',[['m',0,8,1,2],['n',0,8,1,2],['k',0,8,1,3]],(...v)=>{args=v;goal()})
 bank('#lpChoice',['k','n + k','n × k','m × k'],i=>{choice=i;goal()})
 let size=0,start=0,steps=0
 function trace(){
  out('Trace','Remaining '+(size-steps)+' + counter '+(start+steps)+' = '+(size+start)+(steps===size?' · empty list, return '+(start+steps):''))
  $('#lpStep').disabled=steps===size
 }
 sliders('#lpCount',[['List length',0,12,1,5],['Start counter',0,30,1,3]],(a,b)=>{size=a;start=b;steps=0;trace()})
 $('#lpStep').onclick=()=>{if(steps<size)steps++;trace()}
 $('#lpRestart').onclick=()=>{steps=0;trace()}
})();

})();

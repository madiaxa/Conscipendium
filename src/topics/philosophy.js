'use strict'
// Philosophy and logic
window.simulations.philosophy={
'argument-tester'(k){
 const {view,panel}=k.split()
 const known=[['Affirming the consequent','rain -> wet\nwet','rain'],['Modus tollens','rain -> wet\nnot wet','not rain'],['Either, or','butler or gardener\nnot butler','gardener'],['A chain','study -> pass\npass -> party','study -> party'],['Dilemma','stay or go\nstay -> trouble\ngo -> trouble','trouble'],['Contradiction','p\nnot p','moon_is_cheese'],['Denying the antecedent','bird -> flies\nnot bird','not flies']]
 k.select(view,'Example',known.map(x=>x[0]),i=>{pre.value=known[i][1];end.value=known[i][2];show()});const pre=k.area(view,'Premises, one on each line',known[0][1],()=>show(),4),end=k.field(view,'Conclusion',known[0][2],()=>show()),table=k.add(view,'div','tableView'),box=k.status(panel);table.tabIndex=0;table.setAttribute('role','region');table.setAttribute('aria-label','Truth table')
 k.note(panel,'Use any words as names of statements. Join them with <b>not</b>, <b>and</b>, <b>or</b>, <b>-></b> (if … then) and <b><-></b> (if and only if). Brackets group. The word <b>or</b> allows both.')
 k.note(panel,'An argument is valid when no case makes every premise true and the conclusion false. Such a case is called a counterexample.')
 function read(src){
  const ts=src.replaceAll('¬',' not ').replaceAll('∧',' and ').replaceAll('∨',' or ').replaceAll('↔',' <-> ').replaceAll('→',' -> ').replaceAll('&',' and ').replaceAll('~',' not ').replaceAll('!',' not ').match(/<->|->|[()]|[\p{L}_][\p{L}\p{N}_]*|\S/gu)||[];let i=0
  const is=w=>ts[i]?.toLowerCase()===w,eat=w=>is(w)&&++i,fail=t=>{throw Error(t)}
  const iff=()=>{let a=imp();while(eat('<->')){const b=imp(),l=a;a={f:v=>l.f(v)===b.f(v)}}return a},imp=()=>{const a=or();if(eat('->')){const b=imp();return {f:v=>!a.f(v)||b.f(v)}}return a},or=()=>{let a=and();while(eat('or')){const b=and(),l=a;a={f:v=>l.f(v)||b.f(v)}}return a},and=()=>{let a=not();while(eat('and')){const b=not(),l=a;a={f:v=>l.f(v)&&b.f(v)}}return a},not=()=>{if(eat('not')){const a=not();return {f:v=>!a.f(v)}}return atom()}
  const atom=()=>{if(eat('(')){const a=iff();if(!eat(')'))fail('a closing bracket is missing');return a}const w=ts[i];if(!w)fail('it stops too early');if(!/^[\p{L}_]/u.test(w)||['and','or'].includes(w.toLowerCase()))fail('“'+w+'” is out of place');i++;const n=w.toLowerCase();names.add(n);return {f:v=>v[n]}}
  const r=iff();if(i<ts.length)fail('“'+ts[i]+'” is out of place. Join the statements with and, or, -> or <->');return r
 }
 let names
 function show(){
  names=new Set();const lines=pre.value.split('\n').map(s=>s.trim()).filter(Boolean),ps=[];let goal
  for(const [i,l] of lines.entries())try{ps.push(read(l))}catch(e){box.innerHTML='<b class="simBad">Premise '+(i+1)+':</b> '+k.esc(e.message)+'.';table.innerHTML='';return}
  try{goal=read(end.value)}catch(e){box.innerHTML='<b class="simBad">Conclusion:</b> '+k.esc(e.message)+'.';table.innerHTML='';return}
  const n=[...names];if(n.length>8){box.textContent='Use at most 8 different statements. That already makes 256 cases.';table.innerHTML='';return}
  const rows=Array.from({length:2**n.length},(_,i)=>{const v={};n.forEach((x,j)=>v[x]=!(i>>(n.length-1-j)&1));const p=ps.map(q=>q.f(v)),c=goal.f(v);return {v,p,c,bad:p.every(Boolean)&&!c,all:p.every(Boolean)}}),bad=rows.find(r=>r.bad),sound=rows.some(r=>r.all)
  box.innerHTML=bad?'<b class="simBad">Not valid.</b> Here is a case that breaks it: '+n.map(x=>'<b>'+k.esc(x)+'</b> is '+(bad.v[x]?'true':'false')).join(', ')+'. Every premise is true and the conclusion is false.':'<b>Valid.</b> In all '+rows.length+' cases, true premises bring a true conclusion.'+(sound?'':' But the premises can never be true together. From a contradiction, anything follows.')
  const T=b=>b?'T':'<span style="color:var(--muted)">F</span>',few=rows.length>32?rows.filter(r=>r.all).slice(0,32):rows
  table.innerHTML='<table><thead><tr>'+n.map(x=>'<th>'+k.esc(x)+'</th>').join('')+ps.map((_,i)=>'<th>Premise '+(i+1)+'</th>').join('')+'<th>Conclusion</th></tr></thead><tbody>'+few.map(r=>'<tr'+(r.bad?' style="background:var(--tint)"':'')+'>'+n.map(x=>'<td>'+T(r.v[x])+'</td>').join('')+r.p.map(b=>'<td>'+T(b)+'</td>').join('')+'<td>'+(r.bad?'<b class="simBad">F ← here</b>':T(r.c))+'</td></tr>').join('')+'</tbody></table>'+(few.length<rows.length?'<p class="note">Only the cases with true premises are shown, up to 32.</p>':'')
 }
 show();k.test={pre,end,box}
},

'hidden-rule'(k){
 const {view,panel}=k.split()
 const rules=[['any three numbers that grow',(a,b,c)=>a<b&&b<c,/grow|rise|ris|increas|ascend|bigger|larger|order|climb/i],['three even numbers in any order',(a,b,c)=>[a,b,c].every(x=>x%2===0),/even/i],['the last number is the largest',(a,b,c)=>c>a&&c>b,/last/i],['the sum is a multiple of 3',(a,b,c)=>(a+b+c)%3===0,/sum|multiple|divis/i],['all three are below 50',(a,b,c)=>[a,b,c].every(x=>x<50),/below|under|small|less/i],['the first number plus the second is the third',(a,b,c)=>a+b===c,/plus|sum|add/i]]
 let rule,log,solved,at=0
 const row=k.add(view,'div','grid2');row.style.gridTemplateColumns='repeat(3,1fr)';const f=['First','Second','Third'].map((n,i)=>k.field(row,n,[4,6,8][i],null,'number'));f.forEach(x=>{x.style.fontSize='1.35rem';x.onkeydown=e=>{if(e.key==='Enter')test()}})
 const row2=k.row(view);k.button(row2,'Test these numbers',()=>test(),true);const table=k.add(view,'div'),box=k.status(panel),opt=k.add(panel,'div')
 k.button(opt,'I know the rule',()=>{list.hidden=!list.hidden}).setAttribute('aria-controls','ruleList');const list=k.add(panel,'div','simPalette');list.id='ruleList';list.hidden=true;list.style.marginTop='12px'
 const row3=k.row(panel);k.button(row3,'Another rule',()=>{at=(at+1)%rules.length;fresh()})
 const choices=['each number is 2 more than the one before','even numbers that grow',...rules.map(r=>r[0]),'the middle number is the average'].map(t=>[t,(t.length*7)%11]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);for(const t of choices){const b=k.button(list,t,()=>guess(t));b.className=''}
 function test(){const n=f.map(x=>x.value.trim()===''?NaN:+x.value);if(!n.every(Number.isFinite)){box.textContent='Enter three numbers.';return}const yes=rule[1](...n),id=n.join(', ');if(log.some(l=>l[0]===id)){box.textContent='You have tested '+id+' already.';return}log.push([id,yes]);const y=log.filter(l=>l[1]).length,no=log.length-y;box.innerHTML='<b>'+id.replaceAll('-','−')+(yes?' fits':' does not fit')+' the rule.</b> '+(log.length>=5&&no===0?'Every test so far said yes. What triple would prove your idea wrong?':no&&y>1?'Tests that fail teach you where the rule ends.':'');draw()}
 function guess(t){if(solved)return;const ok=t===rule[0],mine=log.filter(l=>!l[1]).length;if(ok){solved=true;box.innerHTML='<b>Yes.</b> The rule was: '+rule[0]+'. You needed '+(log.length-1)+(log.length===2?' test':' tests')+', and '+mine+' of them said no.'+(mine?'':' You had no test that could have proved you wrong, so you were lucky.')}else{box.innerHTML='<b>No, that is not the rule.</b> '+(log.length<4?'You have tested little so far.':'Which triple would separate your idea from a wider one?')}}
 const draw=()=>table.innerHTML='<table><thead><tr><th>Numbers</th><th>Fits the rule?</th></tr></thead><tbody>'+log.slice().reverse().map(([a,b])=>'<tr><td>'+a.replaceAll('-','−')+'</td><td>'+(b?'<b>Yes</b>':'No')+'</td></tr>').join('')+'</tbody></table>'
 function fresh(){rule=rules[at];log=[[[2,4,6].join(', '),true]];solved=false;list.hidden=true;box.innerHTML='A hidden rule allows <b>2, 4, 6</b>. Test other triples before you name it.';draw()}
 fresh();k.test={rules,choices}
},

'fair-shares'(k){
 const {view,panel}=k.split(),worlds=[['North',[20,40,60,80,100]],['East',[38,42,46,50,54]],['South',[10,30,60,120,240]],['West',[45,45,45,45,45]]],own=[30,40,50,70,90]
 const sum=a=>a.reduce((x,y)=>x+y,0),sorted=a=>a.slice().sort((x,y)=>x-y),gini=a=>{const s=sorted(a);return s.reduce((t,v,i)=>t+(2*i-s.length+1)*v,0)/s.length/sum(s)}
 const tests=[['Greatest total',a=>sum(a),'adds up all incomes, as a simple utilitarian would'],['Best for the poorest',a=>Math.min(...a),'looks only at the worst place, as John Rawls argued for some basic goods'],['Greatest wellbeing',a=>a.reduce((s,v)=>s+Math.log(v),0),'counts a dollar for the poor more than a dollar for the rich'],['Most equal',a=>-gini(a),'looks at the gaps and at nothing else'],['Best middle',a=>sorted(a)[2],'looks at the person in the middle']]
 let picked=-1;const c=k.canvas(view,680,400,'Incomes of five people in five societies.',pen=>{const all=worlds.concat([['Yours',own]]),top=Math.max(100,...all.flatMap(w=>w[1]));all.forEach(([n,a],i)=>{const x0=14+i*133;if(i===picked){pen.fillStyle=k.color('tint');pen.fillRect(x0-8,8,130,386)}sorted(a).forEach((v,j)=>{const h=v/top*300;pen.fillStyle=k.color(j?'neg':'red');pen.fillRect(x0+j*23,350-h,19,h);k.text(pen,v,x0+j*23+9.5,344-h,k.color('muted'),'center',11)});k.text(pen,n,x0+56,376,k.color('ink'),'center',16,'600')})})
 k.choice(view,'Choose a society',[...worlds.map(w=>w[0]),'Yours'],i=>{picked=i;show()},-1);const row=k.row(view);k.button(row,'Lift the veil',()=>{if(picked<0){box.textContent='Choose a society first.';return}const a=sorted(picked<4?worlds[picked][1]:own),i=Math.random()*5|0;box.innerHTML='You are born in place '+(i+1)+' of 5, with an income of <b>$'+a[i]+',000</b>. '+(i===0?'You have the hardest life here. Was the choice still right?':i===4?'You are the richest. Would you defend this society to the poorest?':'Would you have chosen another society?')},true)
 k.add(panel,'span','simLabel','Build a society of your own (thousands of dollars a year)');own.forEach((v,i)=>k.slider(panel,'Person '+(i+1),1,250,1,v,x=>{own[i]=x;show()}));const box=k.status(panel,'You do not know which of the five you will be. Which society do you choose?'),table=k.add(view,'div')
 function show(){const all=worlds.concat([['Yours',own]]);table.innerHTML='<table><thead><tr><th>Principle</th><th>It chooses</th></tr></thead><tbody>'+tests.map(([n,f,t])=>{const s=all.map(w=>f(w[1])),m=Math.max(...s),w=all.filter((_,i)=>Math.abs(s[i]-m)<1e-9).map(x=>x[0]);return '<tr><td><b>'+n+'</b><br><small>It '+t+'.</small></td><td>'+w.join(', ')+'</td></tr>'}).join('')+'</tbody></table>';if(picked>=0){const a=picked<4?worlds[picked][1]:own,agree=tests.filter(([,f])=>{const s=all.map(w=>f(w[1]));return Math.abs(s[picked]-Math.max(...s))<1e-9}).map(t=>t[0].toLowerCase());box.innerHTML='In <b>'+all[picked][0]+'</b> the average income is $'+Math.round(sum(a)/5)+',000, and the poorest person has <b>$'+Math.min(...a)+',000</b>. '+(agree.length?'You agree with this principle: '+agree.join(', ')+'.':'No principle in the table makes this choice. What matters to you that they leave out?')}c.draw()}
 show();k.test={tests,worlds}
}
}

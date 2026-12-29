'use strict';
;(function(){
// Naive Bayes in the form of odds. Shares of messages that contain the word are invented.
const clue=[['broken',.2,.02],['where',.02,.25],['not',.16,.04],['open',.16,.08],['the',.6,.6]],chosen=[true,false,false,false,false]
let faults=.5
$('#ifNbWords').innerHTML=clue.map((c,i)=>'<label class="pick"><input type="checkbox" id="ifNbWord'+i+'"'+(chosen[i]?' checked':'')+'> '+c[0]+'</label>').join('')
function weigh(on,p){let o=p/(1-p);clue.forEach((c,i)=>{if(on[i])o*=c[1]/c[2]});return o/(1+o)}
function drawNb(){
 $('#ifNbRows').innerHTML='<table><tr><th>Word</th><th>In fault reports</th><th>In questions</th><th>Factor for a fault</th></tr>'+clue.map((c,i)=>'<tr><td>'+(chosen[i]?'<strong>'+c[0]+'</strong>':c[0])+'</td><td>'+round(100*c[1],0)+'%</td><td>'+round(100*c[2],0)+'%</td><td>'+round(c[1]/c[2],2)+'</td></tr>').join('')+'</table>'
 const p=weigh(chosen,faults),n=chosen.filter(Boolean).length
 $('#ifNbRead').textContent=(n?'With '+n+(n===1?' word':' words')+' chosen, the message is a fault report with ':'With no word chosen, only the start counts. A fault has ')+round(100*p,1)+'%.'
}
clue.forEach((_,i)=>{const box=$('#ifNbWord'+i);box.onchange=()=>{chosen[i]=box.checked;drawNb()}})
sliders('#ifNbVars',[['Fault reports among all messages',.05,.95,.05,.5]],v=>{faults=v;drawNb()})
// Cross-entropy of a yes or no event.
const cost=(p,q)=>-p*Math.log2(q)-(1-p)*Math.log2(1-q)
sliders('#ifKlVars',[['True probability P',.05,.95,.05,.5],['Believed probability Q',.02,.98,.01,.75]],(p,q)=>{
 const pts=[...Array(97).keys()].map(i=>[(i+2)/100,cost(p,(i+2)/100)]),h=cost(p,p),c=cost(p,q)
 plotChart('#ifKl',[['Average surprise (bits)',pts,'red']],[0,1,0,4],'Believed probability','Bits',[[p,h,'truth','neg'],[q,c,'you','ink']])
 $('#ifKlRead').textContent='Entropy '+round(h,3)+' bits. Average surprise with your belief '+round(c,3)+' bits'+(c>4?', above the edge of the drawing':'')+'. The excess is '+round(c-h,3)+' bits.'
})
// Zipf's pattern with 10,000 types and 100,000 tokens.
sliders('#ifZipfVars',[['Exponent s',.6,1.6,.05,1]],s=>{
 let H=0,ten=0,hundred=0
 for(let r=1;r<=10000;r++){H+=r**-s;if(r===10)ten=H;if(r===100)hundred=H}
 const C=100000/H,pts=[...Array(41).keys()].map(i=>[i/10,Math.log10(C)-s*i/10]),once=C<1.5?1:Math.min(10000,Math.floor((C/1.5)**(1/s))+1)
 plotChart('#ifZipf',[['Expected frequency',pts,'red']],[0,4,-2,5],'Rank (powers of ten)','Frequency (powers of ten)',[[0,Math.log10(C),'rank 1','ink'],[2,Math.log10(C)-2*s,'rank 100','ink']])
 $('#ifZipfRead').textContent='The first word occurs about '+commas(C)+' times. The ten most frequent words cover '+round(100*ten/H,0)+'% of the text and the first hundred '+round(100*hundred/H,0)+'%. From rank '+commas(once)+' on, a word is expected fewer than 1.5 times.'
})
// IBM Model 1 without an empty word.
const pairs=[[['das','Haus'],['the','house']],[['das','Buch'],['the','book']],[['ein','Buch'],['a','book']]]
const de=['das','Haus','Buch','ein'],en=['the','house','book','a']
let table,rounds
function emRound(t){
 const c=Object.fromEntries(de.map(f=>[f,Object.fromEntries(en.map(e=>[e,0]))]))
 for(const [F,E] of pairs)for(const e of E){const sum=F.reduce((a,f)=>a+t[f][e],0);for(const f of F)c[f][e]+=t[f][e]/sum}
 for(const f of de){const n=en.reduce((a,e)=>a+c[f][e],0);for(const e of en)c[f][e]/=n}
 return c
}
function drawEm(){
 $('#ifEmRows').innerHTML='<table><tr><th>German</th>'+en.map(e=>'<th>'+e+'</th>').join('')+'</tr>'+de.map(f=>'<tr><td>'+f+'</td>'+en.map(e=>'<td>'+(table[f][e]===Math.max(...en.map(x=>table[f][x]))&&table[f][e]>.5?'<strong>'+round(table[f][e],2)+'</strong>':round(table[f][e],2))+'</td>').join('')+'</tr>').join('')+'</table>'
 $('#ifEmRead').textContent=rounds?'After '+rounds+(rounds===1?' round':' rounds')+', “das” means “the” with '+round(100*table.das.the,0)+'% and “Haus” means “house” with '+round(100*table.Haus.house,0)+'%.':'Before the first round, all English words are equally likely for each German word.'
}
const restart=()=>{table=Object.fromEntries(de.map(f=>[f,Object.fromEntries(en.map(e=>[e,.25]))]));rounds=0;drawEm()}
$('#ifEmStep').onclick=()=>{table=emRound(table);rounds++;drawEm()};$('#ifEmTen').onclick=()=>{for(let i=0;i<10;i++)table=emRound(table);rounds+=10;drawEm()};$('#ifEmAgain').onclick=restart;restart()
// A repeatable source of chance, so that a setting always shows the same result.
function chanceFrom(seed){let a=seed;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// Transitional probabilities between syllables.
const lexicon=[['tu','pi','ro'],['go','la','bu'],['bi','da','ku'],['pa','do','ti']],stream=[],starts=new Set()
{const r=chanceFrom(8);let last=-1;for(let n=0;n<180;n++){let k;do k=Math.floor(r()*4);while(k===last);starts.add(stream.length);stream.push(...lexicon[k]);last=k}}
const seen={},follow={}
stream.slice(0,-1).forEach((s,i)=>{seen[s]=(seen[s]||0)+1;const k=s+' '+stream[i+1];follow[k]=(follow[k]||0)+1})
const next=(a,b)=>(follow[a+' '+b]||0)/seen[a]
function cutAt(limit){const out=[[stream[0]]];for(let i=1;i<stream.length;i++){if(next(stream[i-1],stream[i])<limit)out.push([]);out.at(-1).push(stream[i])}return out.map(w=>w.join(''))}
sliders('#ifSylVars',[['Cut where the transitional probability is below',0,1,.05,.1]],v=>{
 const w=cutAt(v),kinds=new Set(w),edge=[...starts].filter(i=>i).map(i=>next(stream[i-1],stream[i]))
 $('#ifSylOut').textContent=w.join(' · ').slice(0,120)+' …'
 $('#ifSylRead').textContent='Inside words every value is 1. Across borders the values lie between '+round(Math.min(...edge),2)+' and '+round(Math.max(...edge),2)+'. This threshold gives '+(w.length===1?'one uncut stream.':w.length+' pieces of '+kinds.size+' different kinds'+(kinds.size===4?', which are the four words.':'.'))
})
// Words by their neighbors. Invented counts.
const near=['read','fold','city','drink','weather','the'],counts={map:[20,15,12,0,1,90],atlas:[12,4,9,0,1,40],novel:[30,1,4,0,0,80],tea:[0,0,1,40,1,60],hot:[0,0,3,18,20,70],cold:[0,0,3,14,26,75]},wordsOf=Object.keys(counts)
const grand=wordsOf.flatMap(w=>counts[w]).reduce((a,b)=>a+b),column=near.map((_,j)=>wordsOf.reduce((s,w)=>s+counts[w][j],0))
const ppmi=w=>{const n=counts[w].reduce((a,b)=>a+b);return counts[w].map((v,j)=>v?Math.max(0,Math.log2(v*grand/(n*column[j]))):0)}
const cosine=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)/(Math.hypot(...a)*Math.hypot(...b))
let target=4,fixed=0
function drawVec(){
 const vec=w=>fixed?ppmi(w):counts[w],me=wordsOf[target],rank=wordsOf.filter(w=>w!==me).map(w=>[w,cosine(vec(me),vec(w))]).sort((a,b)=>b[1]-a[1])
 $('#ifVecRows').innerHTML='<table><tr><th>Word</th>'+near.map(n=>'<th>'+n+'</th>').join('')+'<th>Cosine with '+me+'</th></tr>'+wordsOf.map(w=>'<tr><td>'+(w===me?'<strong>'+w+'</strong>':w)+'</td>'+vec(w).map(v=>'<td>'+(fixed?round(v,2):v)+'</td>').join('')+'<td>'+round(cosine(vec(me),vec(w)),2)+'</td></tr>').join('')+'</table>'
 $('#ifVecRead').textContent='Nearest to “'+me+'” is “'+rank[0][0]+'” with '+round(rank[0][1],2)+'. Farthest is “'+rank.at(-1)[0]+'” with '+round(rank.at(-1)[1],2)+'.'
}
bank('#ifVecPick',wordsOf,i=>{target=i;drawVec()},4)
bank('#ifVecHow',['Raw counts','Corrected for luck (PMI, no values below 0)'],i=>{fixed=i;drawVec()})
// Temperature and top-p.
const goal=[['closed',3],['open',2.4],['old',1.6],['empty',1.2],['quiet',.8],['purple',-1.5]]
let heat=1,keep=1
function soften(T,p){
 const w=goal.map(g=>Math.exp((g[1]-goal[0][1])/T)),t=w.reduce((a,b)=>a+b),share=w.map(v=>v/t)
 let sum=0;const kept=share.map(v=>{const in_=sum<p-1e-9;sum+=v;return in_?v:0}),k=kept.reduce((a,b)=>a+b)
 return {share,kept:kept.map(v=>v/k)}
}
function drawTemp(extra){
 const r=soften(heat,keep),n=r.kept.filter(Boolean).length
 $('#ifTempRows').innerHTML='<table><tr><th>Next word</th><th>Score</th><th>Share at this temperature</th><th>Share after top-p</th></tr>'+goal.map((g,i)=>'<tr><td>'+g[0]+'</td><td>'+round(g[1],1)+'</td><td>'+round(100*r.share[i],1)+'%</td><td>'+(r.kept[i]?round(100*r.kept[i],1)+'%':'removed')+'</td></tr>').join('')+'</table>'
 $('#ifTempRead').textContent=extra||(n===1?'Only one word is left, so every draw gives the same result.':n+' words can still be drawn.')
}
sliders('#ifTempVars',[['Temperature',.2,2.5,.1,1],['Top-p',.3,1,.05,1]],(t,p)=>{heat=t;keep=p;drawTemp()})
$('#ifTempDraw').onclick=()=>{
 const k=soften(heat,keep).kept
 drawTemp('Drawn: '+Array.from({length:10},()=>{let r=Math.random();for(let i=0;i<k.length;i++){r-=k[i];if(r<0)return goal[i][0]}return goal[0][0]}).join(', ')+'.')
}
// Repetition against noise.
const pick=(n,k)=>{let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);return c}
const majority=(e,n)=>{let s=0;for(let k=(n+1)/2;k<=n;k++)s+=pick(n,k)*e**k*(1-e)**(n-k);return s}
sliders('#ifNoiseVars',[['Digits that arrive wrong (%)',1,50,1,10],['Copies of each digit',1,9,2,3]],(e,n)=>{
 const f=majority(e/100,n)
 $('#ifNoiseRead').textContent='With '+n+(n===1?' copy':' copies')+', '+round(100*f,3)+'% of the digits are still wrong after the vote. The message is '+(n===1?'not longer.':n+' times as long.')+(e===50?' At 50% a received digit says nothing about the one that was sent, so repetition cannot help.':'')
})
// The bootstrap for paired results.
function redraw(both,better,worse,times){
 const n=40*times,b=better*times,w=worse*times,r=chanceFrom(5),out=[]
 for(let k=0;k<2000;k++){let d=0;for(let i=0;i<n;i++){const x=r()*n;d+=x<b?1:x<b+w?-1:0}out.push(100*d/n)}
 return out.sort((x,y)=>x-y)
}
sliders('#ifBootVars',[['Only the new program is right (of 40)',0,20,1,8],['Only the old program is right (of 40)',0,20,1,3],['Size of the test (× 40 requests)',1,10,1,1]],(b,w,m)=>{
 const d=redraw(0,b,w,m),lo=d[50],hi=d[1949],bins=[...Array(33).keys()].map(i=>-80+i*5),shareOf=bins.map(x=>[x,d.filter(v=>v>=x-2.5&&v<x+2.5).length/20])
 const top=Math.ceil(Math.max(...shareOf.map(p=>p[1]))/20)*20
 plotChart('#ifBoot',[['Share of new test sets (%)',shareOf,'red']],[-80,80,0,top],'Difference in points','Percent',[[Math.max(-80,lo),0,'','ink'],[Math.min(80,hi),0,'','ink']])
 $('#ifBootRead').textContent='Measured difference: '+round(100*(b-w)/40,1)+' points on '+40*m+' requests. The middle 95% of the redrawn sets lie between '+round(lo,1)+' and '+round(hi,1)+'. '+(lo<=0&&hi>=0?'The range includes zero, so chance could explain the difference.':'The range does not include zero.')
})
practice('#ifDrill',[
 ['Two people agree on 85% of the labels, and luck alone would give 70%. What is kappa?','decimal form',.5,.001,'Divide the gain over luck by the largest possible gain.','0.15 / 0.30 = 0.50.'],
 ['The odds for a fault are 1 to 4. A word with the factor 6 appears. What is the probability of a fault now?','percent',60,.05,'New odds are 6 to 4.','6 / (6 + 4) = 60%.'],
 ['Zipf’s pattern holds with s = 1, and the second word occurs 3,000 times. How often does the word of rank 12 occur?','times',500,.01,'Find the first word before you divide.','The first occurs 6,000 times, and 6,000 / 12 = 500.'],
 ['A label sequence of 12 words has 5 possible labels for each word. How many comparisons between an old and a new label does the Viterbi algorithm make?','comparisons',275,.01,'There are 11 steps between words.','11 × 5 × 5 = 275.'],
 ['Luck predicts a pair of words in 0.5% of cases. It occurs in 4%. What is its pointwise mutual information?','bits',3,.001,'How many doublings lead from 0.5 to 4?','4 / 0.5 = 8, which is 3 doublings.'],
 ['Acting now fails with probability 0.15, and a failure costs 12 minutes. What is the average cost?','minutes',1.8,.001,'Multiply the probability by the cost.','0.15 × 12 = 1.8 minutes. A question that takes one minute is cheaper.']
])
})();
;(function(){
const examples=[['find','maps'],['read','maps'],['read','find','notes']]
let req=0,alpha=0
function grams(){
 const counts={START:{find:4,read:4},find:{maps:3,notes:1},read:{maps:1,notes:3},maps:{STOP:4},notes:{STOP:4}}
 const a=['START',...examples[req],'STOP']
 let ll=0
 $('#bigramRows').innerHTML='<table style="min-width:27rem"><tr><th>History</th><th>Next</th><th>Count / total</th><th>Probability</th><th>Bits</th></tr>'+a.slice(1).map((w,i)=>{
 const c=counts[a[i]],n=c[w]||0,N=Object.values(c).reduce((x,y)=>x+y,0),p=(n+alpha)/(N+5*alpha)
 ll-=Math.log2(p)
 return '<tr><td>'+a[i]+'</td><td>'+w+'</td><td>'+n+' / '+N+'</td><td>'+round(p,4)+'</td><td>'+(p?round(-Math.log2(p)):'∞')+'</td></tr>'
 }).join('')+'</table>'
 const h=ll/(a.length-1)
 $('#bigramResult').textContent=Number.isFinite(h)?'Probability '+round(2**(-ll),6)+' · Bits per token '+round(h)+' · Perplexity '+round(2**h):'A zero-probability pair makes loss and perplexity infinite. Increase α.'
}
bank('#requestPick',examples.map(a=>a.join(' ')),i=>{req=i;grams()})
sliders('#smoothVars',[['Additive smoothing α',0,2,.05,0]],x=>{alpha=x;grams()})
let initial=.7,change=.7,seq=['maps','change']
const emit={maps:[.6,.1],change:[.3,.3],read:[.1,.6]}
function decode(words,start,sw){
 const tr=[[1-sw,sw],[.8,.2]]
 const rows=words.map(()=>({}))
 words.forEach((word,i)=>{
 const E=emit[word],r=rows[i],last=rows[i-1]
 r.prev=[];r.v=[];r.f=[]
 for(let j=0;j<2;j++){
 if(!i){r.f[j]=r.v[j]=E[j]*(j?1-start:start);continue}
 const a=last.v[0]*tr[0][j],b=last.v[1]*tr[1][j]
 r.prev[j]=a>=b?0:1;r.v[j]=E[j]*Math.max(a,b)
 r.f[j]=E[j]*(last.f[0]*tr[0][j]+last.f[1]*tr[1][j])
 }
 })
 const last=rows.at(-1),best=Math.max(...last.v),total=last.f[0]+last.f[1]
 let j=last.v[0]>=last.v[1]?0:1,labels=[]
 for(let i=rows.length-1;i>=0;i--){labels.unshift(j?'V':'N');j=rows[i].prev[j]}
 return {labels,rows,best,total}
}
function hmm(){
 const {labels,rows,best,total}=decode(seq,initial,change)
 $('#hmmChart').innerHTML='<table><tr><th>Word</th><th>Best N</th><th>Best V</th><th>Sum N</th><th>Sum V</th></tr>'+rows.map((r,i)=>'<tr><td>'+seq[i]+'</td>'+[...r.v,...r.f].map(n=>'<td>'+round(n,5)+'</td>').join('')+'</tr>').join('')+'</table>'
 $('#hmmResult').textContent='The best path is '+labels.join(' → ')+' with '+round(best,6)+'. All paths together have '+round(total,6)+', so the best one has a share of '+round(100*best/total,1)+'%.'
}
bank('#hmmPhrases',['maps change','read maps','maps change maps'],i=>{seq=[['maps','change'],['read','maps'],['maps','change','maps']][i];hmm()})
sliders('#hmmKnobs',[['Initial N probability',.05,.95,.05,.7],['Switch N to V',.05,.95,.05,.7]],(p,q)=>{initial=p;change=q;hmm()})
const names=['Map','Notes','Case','Index']
function codes(a){
 let queue=a.map((n,i)=>({n,i})),id=4
 while(queue.length>1){
 queue.sort((x,y)=>x.n-y.n||x.i-y.i)
 const [left,right]=queue.splice(0,2)
 queue.push({n:left.n+right.n,i:id++,left,right})
 }
 const out=[]
 function walk(t,s){if(t.left){walk(t.left,s+'0');walk(t.right,s+'1')}else out[t.i]=s}
 walk(queue[0],'');return out
}
sliders('#codeWeights',names.map((n,i)=>[n,1,100,1,[40,20,10,10][i]]),(...a)=>{
 const c=codes(a),N=a.reduce((s,v)=>s+v,0)
 let L=0,H=0
 $('#codeTable').innerHTML='<table><tr><th>Message</th><th>Frequency</th><th>Code</th><th>Bits</th></tr>'+c.map((s,i)=>{
 const p=a[i]/N;L+=p*s.length;H-=p*Math.log2(p)
 return '<tr><td>'+names[i]+'</td><td>'+round(100*p,1)+'%</td><td><code>'+s+'</code></td><td>'+s.length+'</td></tr>'
 }).join('')+'</table>'
 $('#codingRead').textContent='Mean '+round(L)+' bits · Entropy '+round(H)+' bits · Longest '+Math.max(...c.map(t=>t.length))+' bits · Fixed-length mean 2 bits.'
})
function align(a,b){
 const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i+j))
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]))
 let i=a.length,j=b.length,r=[]
 while(i||j){
 if(i&&j&&d[i][j]===d[i-1][j-1]+(a[i-1]!==b[j-1])){
 const same=a[i-1]===b[j-1];r.unshift([a[--i],b[--j],same?'Match':'Replace'])
 }else if(i&&d[i][j]===d[i-1][j]+1)r.unshift([a[--i],'—','Delete'])
 else r.unshift(['—',b[--j],'Insert'])
 }
 return {r,cost:d[a.length][b.length]}
}
function errors(){
 const words=s=>s.trim().split(/\s+/).filter(Boolean)
 const a=words($('#refText').value),b=words($('#hypText').value),{r,cost}=align(a,b)
 $('#editRows').innerHTML='<table style="min-width:'+(6+4.5*r.length)+'rem">'+['Reference','Hypothesis','Operation'].map((label,i)=>'<tr><th>'+label+'</th>'+r.map(t=>'<td>'+esc(t[i])+'</td>').join('')+'</tr>').join('')+'</table>'
 $('#editRate').textContent=a.length?cost+' changes / '+a.length+' words said = a word error rate of '+round(100*cost/a.length,1)+'%':'A nonempty reference is needed to define the rate.'
}
$('#refText').oninput=$('#hypText').oninput=errors;errors()
practice('#inferPractice',[
 ['A word is assigned probability 1/16. Find its surprise.','bits',4,.001,'Use the negative base-two logarithm.','Four binary decisions distinguish sixteen equally likely possibilities.'],
 ['A test text of 20 tokens has a total surprisal of 60 bits. What is the perplexity?','perplexity',8,.001,'Average before exponentiating.','2³ = 8.'],
 ['A transcript of 60 spoken words has 8 replaced, 2 missing and 5 inserted words. What is the word error rate?','percent',25,.01,'Divide all edits by reference length.','15/60 = 0.25.']
])
})();

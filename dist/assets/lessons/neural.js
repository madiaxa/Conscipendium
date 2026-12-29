'use strict';
const net=$('#net'),read=$('#netRead'),play=$('#play');
let inputs=[.8,.4,.6],stage=0,selected=null,playing=false,timer;
const weights=[null,[[.8,-.55,.65,.3],[-.46,.93,.42,-.75],[.34,.57,-.85,.91]],[[.85,.36,-.64,.25],[-.6,.87,.47,-.5],[.45,-.65,.91,.4],[-.32,.58,-.45,.9]],[[.91,-.45],[.57,.8],[-.65,.5],[.45,-.81]]];
const biases=[[],[-.2,.1,-.05,-.15],[.15,-.2,.05,.1],[-.1,.25]];
const names=['Input layer','Hidden layer 1','Hidden layer 2','Output layer'];
let vals,raw;
function compute(){
 vals=[inputs];raw=[inputs];
 for(let l=1;l<4;l++){
  raw[l]=biases[l].map((b,j)=>b+vals[l-1].reduce((s,x,i)=>s+x*weights[l][i][j],0));
  vals[l]=raw[l].map(x=>Math.tanh(x));
 }
 let e=raw[3].map(x=>Math.exp(x-Math.max(...raw[3])));vals[3]=e.map(x=>x/(e[0]+e[1]));
}
const label=(l,i)=>l===0?'x'+sub(i+1):l===3?'ŷ'+sub(i+1):'h'+(l===1?'¹':'²')+sub(i+1);
function drawNet(){
 compute();
 const W=net.clientWidth,H=net.clientHeight;if(!W)return;
 const small=W<570,top=small?46:32,rad=Math.min(W*.039,H*.062,30),y0=top+rad+Math.min(35,H*.085),gap=(H-y0-rad-26)/3;
 const x=l=>W*(.138+.724*l/3), y=(l,i)=>y0+gap*(i+(4-vals[l].length)/2);
 let html='<defs><radialGradient id="shade" cx=".32" cy=".25" r=".85"><stop stop-color="var(--white)"/><stop offset="1" stop-color="var(--node)"/></radialGradient></defs>';
 const text=(xx,yy,t,size,style='')=>'<text x="'+xx+'" y="'+yy+'" text-anchor="middle" dominant-baseline="central" fill="var(--body)" font-size="'+size+'" '+style+'>'+t+'</text>';
 vals.forEach((a,l)=>{
 html+=text(x(l),top,small?['Input','Hidden 1','Hidden 2','Output'][l]:names[l],small?12:15,'font-weight="500"');
 if(!l)return;
 vals[l-1].forEach((_,i)=>a.forEach((_,j)=>{
 let weight=weights[l][i][j],color=weight>0?'var(--pos)':'var(--neg)',on=selected?(selected[0]===l&&selected[1]===j||selected[0]===l-1&&selected[1]===i):!stage||stage>=l;
 let d='M'+x(l-1)+' '+y(l-1,i)+' L'+x(l)+' '+y(l,j);
 html+='<path d="'+d+'" stroke="'+color+'" opacity="'+(on?(.41+.48*Math.abs(weight)):.12)+'" stroke-width="'+((small?.6:.7)+Math.abs(weight)*(small?1.1:1.75))+'"/>';
 if(stage===l&&!selected&&!matchMedia('(prefers-reduced-motion: reduce)').matches)html+='<circle r="4" fill="'+color+'"><animateMotion path="'+d+'" dur=".72s" repeatCount="1" fill="freeze"/></circle>';
 }))
 });
 vals.forEach((a,l)=>a.forEach((v,i)=>{
 const is=selected&&selected[0]===l&&selected[1]===i;
 let accent=l===0?'var(--neg)':'var(--red)',r=rad;
 html+='<g class="node '+(is?'selected':'')+'" transform="translate('+x(l)+' '+y(l,i)+')" tabindex="0" role="button" aria-label="Inspect '+names[l]+' neuron '+(i+1)+'" data-l="'+l+'" data-i="'+i+'"><title>'+label(l,i)+' = '+round(v)+'</title><circle class="halo" r="'+(r+6)+'" opacity="0" fill="'+accent+'"/><circle class="shell" r="'+r+'" stroke="'+accent+'" stroke-width="1.75" fill="'+(l?'url(#shade)':'var(--soft)')+'"/>';
 if((stage&&stage>=l)||is)html+=text(0,0,v.toFixed(small?1:2),small?Math.min(10,r*.74):Math.min(12,r*.64),'font-weight="600"');
 else html+='<circle r="'+(r*.38)+'" fill="'+accent+'"/>';
 if(l===0||l===3)html+=text((r+(small?14:26))*(l===0?-1:1),0,label(l,i),small?15:21,'font-family="Georgia,serif" font-style="italic"');
 html+='</g>'
 }));
 net.innerHTML=html
}
if(window.ResizeObserver)new ResizeObserver(drawNet).observe(net);else addEventListener("resize",drawNet);drawNet();
function showNet(){
 drawNet();
 read.hidden=!stage&&!selected;
 if(selected){
 const [l,i]=selected;
 if(!l){read.innerHTML='<strong>Input values</strong> · Adjust a feature to change the prediction.<br>'+inputs.map((v,j)=>'<label>'+label(0,j)+' = <output>'+v.toFixed(1)+'</output><input type="range" min="-1" max="1" step="0.1" value="'+v+'"></label>').join('')+'<div id="predict"></div>';
 const update=()=>$('#predict').textContent='Output probabilities   '+vals[3].map(v=>round(v)).join('  /  ');update();
 $$('#netRead input').forEach((a,j)=>a.oninput=()=>{inputs[j]=+a.value;a.previousElementSibling.textContent=inputs[j].toFixed(1);drawNet();update()});return}
 read.innerHTML='<strong>'+names[l]+' · Neuron '+(i+1)+'</strong><br>Score = '+vals[l-1].map((v,k)=>'('+round(v,2)+' × '+round(weights[l][k][i],2)+')').join(' + ')+' + ('+round(biases[l][i],2)+') ≈ '+round(raw[l][i])+'<br>'+(l==3?'Softmax over both scores':'tanh of score')+' ≈ <b>'+round(vals[l][i])+'</b> (rounded)';
 }else if(stage)read.innerHTML='<strong>'+names[stage]+'</strong> · '+(stage===3?'Softmax converts the two scores into probabilities. Class '+(vals[3][0]>vals[3][1]?1:2)+' has the higher probability.':'Multiply by the weights, add each bias, then apply tanh.')+'<br>'+vals[stage].map((v,i)=>label(stage,i)+' = '+round(v)).join(' &nbsp; · &nbsp; ');
}
function runState(yes){playing=yes;clearTimeout(timer);play.innerHTML=icon(yes?'pause':'play')+(yes?'Pause':stage===3?'Replay pass':stage?'Continue':'Run forward pass')}
function advance(){selected=null;stage=stage%3+1;showNet();if(stage===3)runState(false);else if(playing)timer=setTimeout(advance,1700)}
play.onclick=()=>{if(playing)runState(false);else{runState(true);advance()}};
$('#step').onclick=()=>{runState(false);advance();runState(false)};
$('#reset').onclick=()=>{inputs=[.8,.4,.6];stage=0;selected=null;runState(false);showNet()};
net.onclick=e=>{let t=e.target.closest('.node');if(!t)return;let a=[+t.dataset.l,+t.dataset.i];selected=String(selected)===String(a)?null:a;runState(false);showNet()};
net.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();let el=e.target.closest('.node');if(!el)return;net.onclick(e);net.querySelector('[data-l="'+el.dataset.l+'"][data-i="'+el.dataset.i+'"]').focus()}};

const svgLine=(a,b,c,d,color='var(--line)',width=1)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-width="'+width+'"/>';
const svgText=(x,y,t,sz=14)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="currentColor" font-size="'+sz+'">'+t+'</text>';
const samples=[[0,0],[0,1],[1,0],[1,1]],targets=[[0,0,0,1],[0,1,1,1],[0,1,1,0]];
let gate=0,w=[1,1,-1.5];
const gateInputs=w.map((v,i)=>range($('#params'),'par'+i,['Weight w₁','Weight w₂','Bias b'][i],-5,5,.1,v,n=>{w[i]=n;gateDraw()},n=>round(n,1)));
function gateDraw(msg=''){
 const score=(x,y)=>w[0]*x+w[1]*y+w[2],isOn=(x,y)=>score(x,y)>=-1e-10,px=x=>58+x*184,py=y=>211-y*184;
 let plot='<rect x="21" y="0" width="258" height="238" fill="var(--soft)" rx="7"/>',points=[];
 const corners=[[-.2,-.14],[1.2,-.14],[1.2,1.14],[-.2,1.14]],ints=[];
 corners.forEach((a,i)=>{
  let b=corners[(i+1)%4],sa=score(...a),sb=score(...b);
  if(sa>=0)points.push(a);
  if((sa>=0)!=(sb>=0)){let c=a.map((v,k)=>v+(b[k]-v)*sa/(sa-sb));ints.push(c);points.push(c)}
 });
 plot+='<polygon points="'+points.map(([x,y])=>px(x)+','+py(y)).join(' ')+'" fill="var(--tint)"/>';
 if(ints.length===2)plot+=svgLine(...ints.flatMap(([x,y])=>[px(x),py(y)]),'var(--red)',2);
 plot+=svgLine(58,211,260,211,'var(--muted)')+svgLine(58,211,58,14,'var(--muted)')+svgText(260,233,'x₁')+svgText(31,22,'x₂');
 let misses=[];
 samples.forEach(([x,y],i)=>{
 const ok=+isOn(x,y)===targets[gate][i],c=isOn(x,y)?'var(--red)':'var(--neg)';
 if(!ok)misses.push(i);
 plot+='<circle cx="'+px(x)+'" cy="'+py(y)+'" r="16" fill="'+c+'"/><text x="'+px(x)+'" y="'+(py(y)+5)+'" fill="white" text-anchor="middle">'+targets[gate][i]+'</text>';
 if(!ok)plot+=svgText(px(x)+24,py(y)-10,'×',20)
 });
 $('#plane').innerHTML=plot;$('#learn').disabled=!misses.length;
 $('#gateScore').textContent=(4-misses.length)+' / 4 correct · × marks a mistake';
 $('#gateNote').textContent=msg||'Numbers are targets. Red predicts 1 and blue predicts 0.';
 return misses
}
function refreshGate(m){w.forEach((v,i)=>{gateInputs[i].value=v;$('#par'+i+'Value').textContent=round(v,1)});gateDraw(m)}
$('#learn').onclick=()=>{
 let i=gateDraw()[0];if(i==null)return;
 const e=targets[gate][i]?1:-1,example=[...samples[i],1];
 w=w.map((v,k)=>Math.round((v+.5*e*example[k])*10)/10);
 gateInputs.forEach((r,i)=>{r.min=Math.min(+r.min,w[i]);r.max=Math.max(+r.max,w[i])});
 refreshGate('Input ('+samples[i].join(', ')+'), error '+e+'. Added ('+example.map(t=>round(t*e*.5,1)).join(', ')+') to (w₁, w₂, b).')
};
$('#gateReset').onclick=()=>{w=[1,1,-1.5];refreshGate()};
group('#gates',i=>{gate=i;gateDraw()});gateDraw();
const widths=[3,4,4,2];
function countWeights(){let t=widths.slice(1).map((v,i)=>(widths[i]+1)*v);$('#count').innerHTML=t.join(' + ')+' = <strong>'+t.reduce((a,b)=>a+b)+' trainable parameters</strong>'}
widths.forEach((v,i)=>range($('#widths'),'size'+i,names[i],1,32,1,v,n=>{widths[i]=n;countWeights()}));countWeights();
const sigmoid=x=>1/(1+Math.exp(-x));
const fn=[x=>+(x>=0),sigmoid,Math.tanh,x=>Math.max(x,0),x=>.5*x*(1+Math.tanh(Math.sqrt(2/Math.PI)*(x+.044715*x*x*x)))];
let kind=2,zAct=1;
function plotCurve(){
 let tall=kind>=3,base=tall?166:114,scaleY=tall?28:70, f=fn[kind],px=x=>300+x*54,py=y=>base-y*scaleY,d=kind===0?(zAct===0?NaN:0):kind===3?+(zAct>0):(f(zAct+.00001)-f(zAct-.00001))/.00002;
 let s='';
 for(let i=-5;i<=5;i++)s+=svgLine(px(i),10,px(i),210,i?'var(--line)':'var(--muted)')+svgText(px(i),base+20,i,16);
 for(let i=-1;i<=(tall?5:1);i++)s+=svgLine(30,py(i),570,py(i),i?'var(--line)':'var(--muted)')+(i?svgText(12,py(i)+5,i,16):'');
 let p=[];
 for(let k=-200;k<=200;k++){if(!kind&&!k)p.push('300,'+base);p.push(px(k/40)+','+py(f(k/40)))}
 let v=f(zAct);
 s+='<polyline fill="none" stroke="var(--red)" stroke-width="3.5" points="'+p.join(' ')+'"/>';
 if(isFinite(d))s+=svgLine(px(zAct-1.3),py(v-1.3*d),px(zAct+1.3),py(v+1.3*d),'var(--neg)',2.5);
 s+='<circle cx="'+px(zAct)+'" cy="'+py(v)+'" r="6" fill="var(--red)"/>';
 $('#curve').innerHTML=s;
 $('#actRead').textContent='Output '+round(v)+'   ·   Slope '+(isFinite(d)?round(d):'undefined')+(kind===3&&zAct===0?' (chosen at the kink)':'')
}
range($('#actRange'),'act','Input z',-5,5,.1,zAct,x=>{zAct=x;plotCurve()});
group('#acts',i=>{kind=i;plotCurve()});plotCurve();
const softmax=a=>{let m=Math.max(...a),v=a.map(x=>Math.exp(x-m)),sum=v.reduce((a,b)=>a+b);return v.map(x=>x/sum)};
const bar=(t,p)=>'<div class="prob"><span>'+t+'</span><div><b style="width:'+100*p+'%"></b></div><span>'+round(p*100,1)+'%</span></div>';
let scores=[2,1,-1,1];
function showScores(){
 let p=softmax(scores.slice(0,3).map(x=>x/scores[3]));
 $('#probs').innerHTML=p.map((v,i)=>bar('ABC'[i],v)).join('');
 $('#ce').textContent='Cross-entropy if the answer is A   ·   '+round(-Math.log(p[0]),5)+' nats'
}
scores.forEach((v,i)=>range($('#scores'),'logit'+i,['Score A','Score B','Score C','Temperature T'][i],i===3?.2:-5,i===3?4:5,.1,v,n=>{scores[i]=n;showScores()}));showScores();
function checkGrad(n){
 const eps=10**n,f=x=>Math.log1p(Math.exp(-Math.tanh(x)-Math.tanh(.5))),a=(sigmoid(2*Math.tanh(.5))-1)*(1-Math.tanh(.5)**2),b=(f(.5+eps)-f(.5-eps))/(2*eps);
 $('#gcRead').innerHTML='Analytic '+round(a,9)+' &nbsp; · &nbsp; Numerical '+round(b,9)+'<br>Absolute error <b>'+Math.abs(a-b).toExponential(3)+'</b>'
}
range($('#epsilon'),'eps','Perturbation ε',-15,0,1,-5,checkGrad,n=>'10^'+n);checkGrad(-5);
function initModel(seed){return Array.from({length:17},(_,i)=>i<8||i>=12&&i<16?.9*Math.sin((i+1)*17+seed):0)}
function predict(t,x,y){
 let h=[],z=t[16];
 for(let j=0;j<4;j++){h[j]=Math.tanh(x*t[j]+y*t[j+4]+t[8+j]);z+=h[j]*t[12+j]}
 return [h,z,sigmoid(z)]
}
function batch(t){
 let g=Array(17).fill(0),loss=0,correct=0,ps=[];
 samples.forEach(([x,y],i)=>{
 let [h,z,p]=predict(t,x,y),truth=targets[2][i],delta=(p-truth)/4;
 loss+=(Math.max(z,0)-truth*z+Math.log1p(Math.exp(-Math.abs(z))))/4;
 correct+=+(+(p>=.5)===truth);ps.push(p);g[16]+=delta;
 for(let j=0;j<4;j++){
 let dh=delta*t[12+j]*(1-h[j]**2);g[12+j]+=delta*h[j];g[8+j]+=dh;g[j]+=x*dh;g[j+4]+=y*dh
 }
 });
 return {g,loss,correct,ps}
}
let theta,seed=1,rate=.5,iter,trail,state,frame,until;
function field(){
 const c=$('#field'),ctx=c.getContext('2d'),u=420/70;
 const x=i=>i*300+60,y=i=>360-i*300;
 for(let j=0;j<70;j++)for(let i=0;i<70;i++){
 let p=predict(theta,((i+.5)*u-60)/300,(360-(j+.5)*u)/300)[2];
 let v=Math.abs(p-.5)*2,b=p<.5?[64,100,147]:[182,54,39];
 ctx.fillStyle='rgb('+b.map(d=>Math.round(248*(1-v)+d*v)).join(',')+')';ctx.fillRect(i*u,j*u,u,u)
 }
 ctx.strokeStyle='#28283866';ctx.lineWidth=1.6;ctx.strokeRect(60,60,300,300);ctx.font='bold 21px Arial';ctx.textAlign='center';
 samples.forEach(([a,b],i)=>{ctx.beginPath();ctx.arc(x(a),y(b),19,0,2*Math.PI);ctx.fillStyle=targets[2][i]?'#a42d20':'#39608f';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='white';ctx.fillText(targets[2][i],x(a),y(b)+7)})
}
function displayTraining(){
 $('#stats').innerHTML=[['Steps',iter],['Loss',round(state.loss,6)],['Correct',state.correct+' / 4']].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
 $('#predictions').innerHTML=state.ps.map((p,i)=>'<tr><td>'+samples[i].join(', ')+'</td><td>'+targets[2][i]+'</td><td>'+round(p,4)+'</td><td>'+Number(p>=.5)+'</td></tr>').join('');
 $('#parameters').innerHTML=theta.map((v,i)=>'<tr><td>'+(i<8?'W₁ ['+(i>>2)+', '+i%4+']':i<12?'b₁ ['+(i-8)+']':i<16?'W₂ ['+(i-12)+']':'b₂')+'</td><td>'+round(v,6)+'</td><td>'+round(state.g[i],6)+'</td></tr>').join('');
 let high=Math.max(...trail.map(k=>k[1]),.1),points=trail.map(([i,l])=>(48+265*i/(iter||1))+','+(152-l/high*132));
 let s='';
 for(let i=0;i<=4;i++)s+=svgLine(48,152-33*i,313,152-33*i)+svgText(22,157-33*i,round(high*i/4,2));
 s+=svgText(48,176,0)+(iter?svgText(302,176,iter):'')+'<polyline points="'+points.join(' ')+'" fill="none" stroke="var(--red)" stroke-width="2.5"/><circle cx="'+(iter?313:48)+'" cy="'+(152-state.loss/high*132)+'" r="4" fill="var(--red)"/>';
 $('#history').innerHTML=s;field()
}
function halt(){cancelAnimationFrame(frame);frame=null;$('#train').textContent='Train 1,000 steps';$('#once').disabled=$('#hundred').disabled=false}
function startOver(){halt();theta=initModel(seed);state=batch(theta);iter=0;trail=[[0,state.loss]];displayTraining()}
function steps(n){
 for(let i=0;i<n;i++){
 theta=theta.map((v,k)=>v-rate*state.g[k]);state=batch(theta);iter++;
 if(trail.length>2000)trail=trail.filter((_,j)=>!(j%2));trail.push([iter,state.loss])
 }
 displayTraining()
}
range($('#lr'),'rate','Learning rate η',.01,3,.01,rate,v=>rate=v,n=>round(n,2));
range($('#startSeed'),'seed','Seed',1,16,1,seed,v=>{seed=v;startOver()});
$('#restart').onclick=startOver;$('#once').onclick=()=>steps(1);$('#hundred').onclick=()=>steps(100);
$('#train').onclick=()=>{
 if(frame){halt();return}
 until=iter+1000;$('#train').textContent='Pause';$('#once').disabled=$('#hundred').disabled=true;
 function loop(){steps(Math.min(8,until-iter));if(iter<until)frame=requestAnimationFrame(loop);else halt()}loop()
};
startOver();
function attention(i){
 let q=[[1,0],[.5,1],[1,1]],k=[[1,1],[0,1],[1,-1]],v=[2,1,4],words=['rain','fills','rivers'];
 let scores=k.map(([a,b],j)=>$('#mask').checked&&j>i?-Infinity:(q[i][0]*a+q[i][1]*b)/Math.SQRT2);
 let ps=softmax(scores),sum=ps.reduce((a,b,j)=>a+b*v[j],0);
 $('#attn').innerHTML='<p>Query for “'+words[i]+'” = ('+q[i].join(', ')+')</p><table><thead><tr><th>Token</th><th>Key</th><th>Score</th><th>Value</th></tr></thead><tbody>'+words.map((t,j)=>'<tr><td>'+t+'</td><td>('+k[j].join(', ')+')</td><td>'+(isFinite(scores[j])?round(scores[j]):'−∞')+'</td><td>'+v[j]+'</td></tr>').join('')+'</tbody></table>'+ps.map((p,j)=>bar(words[j],p)).join('')+'<div class="result">'+ps.map((p,j)=>round(p)+' × '+v[j]).join(' + ')+' ≈ <strong>'+round(sum)+'</strong></div>'
}
let query=1;group('#tokens',i=>attention(query=i));$('#mask').onchange=()=>attention(query);attention(query);
const glossary=[
['Activation','A neuron’s output after its response function is applied to its score.','activations'],
['Architecture','The arrangement of operations, connections and parameter sharing that defines a model family.','architectures'],
['Attention','A weighted mixture of values whose weights are computed from queries and keys.','attention'],
['Backpropagation','A reverse traversal of a computation that accumulates loss derivatives by the chain rule.','backprop'],
['Batch','Examples processed together to estimate a gradient or evaluate a model.','optimization'],
['Bias','An additive parameter that moves a neuron’s threshold independently of the input.','perceptron'],
['Blank','A symbol in connectionist temporal classification for a frame that adds no new letter.','speech-to-text'],
['Checkpoint','A model saved during training, often together with the state of the optimizer.','model-files'],
['Codec','A pair of transformations that compresses sound and rebuilds it. A neural codec learns both.','text-to-speech'],
['Cross-entropy','The average negative log probability of outcomes under a target distribution.','loss'],
['Embedding','A vector representing an item, often retrieved from a trainable table by its index.','attention'],
['Epoch','One pass through the training data.','optimization'],
['Feature','A numerical input coordinate or a property encoded by an intermediate computation.','layers'],
['Generalization','Performance on previously unseen examples drawn from the distribution of interest.','generalization'],
['Gradient','A collection of partial derivatives of a scalar quantity with respect to its inputs.','backprop'],
['Hyperparameter','A setting such as layer width or learning rate chosen outside the ordinary weight update.','optimization'],
['Inference','Evaluation of a trained model to generate predictions.','forward'],
['Jacobian','The matrix of first derivatives of a vector-valued function.','backprop'],
['KV cache','Stored keys and values of earlier tokens, kept so that each new token needs only one new position.','loading'],
['Logit','A raw score before sigmoid or softmax normalization.','forward'],
['Loss','A numerical cost used to measure prediction error.','loss'],
['Mel spectrogram','Energy of a sound over time in frequency bands spaced roughly as people hear them.','speech-numbers'],
['Memory bandwidth','The amount of data that memory can deliver each second.','loading'],
['Neuron','A computation that typically combines a weighted sum and bias with an activation function.','perceptron'],
['Optimizer','An algorithm that chooses parameter updates using gradients or other information.','optimization'],
['Overfitting','Adapting too closely to the training sample at the expense of unseen data.','generalization'],
['Parameter','A value such as a weight or bias learned during training.','layers'],
['Phoneme','A unit of sound that tells words apart in a language.','text-to-speech'],
['Prefill','The pass that processes all the tokens of the prompt together.','loading'],
['Quantization','Storing weights as small whole numbers that share a scale.','quantization'],
['Regularization','A technique intended to improve generalization by constraining or modifying learning.','generalization'],
['Softmax','A transformation from a vector of scores to positive probabilities summing to one.','forward'],
['Tensor','A multidimensional array of numbers. Its shape lists the length of each axis.','papers'],
['Tokenizer','The list and rules that turn text into token numbers and back.','model-files'],
['Vocoder','A model that turns a spectrogram into sound samples.','text-to-speech'],
['Weight','A learned coefficient controlling how one input contributes to a score.','perceptron']];
$('#terms').innerHTML=glossary.map(([t,d,l])=>'<dt><a href="#'+l+'">'+t+'</a></dt><dd>'+d+'</dd>').join('');
const quiz=[
['Why can a single perceptron never learn XOR?',['The learning rate is too low.','The positive and negative corners cannot be separated by a line.','The target must be a real number.'],1,'The sum of the two positive scores equals the sum of the two negative scores. They cannot have strictly different signs as required.'],
['How many trainable scalars are in a dense 2–4–1 network with biases?',['12','16','17'],2,'The first layer uses 2 × 4 + 4. The second uses 4 × 1 + 1.'],
['A sigmoid predicts 0.8 for target 1. What is the binary cross-entropy derivative with respect to the logit?',['−0.2','0.2','−1.25'],0,'The derivative p − y equals −0.2. The value −1.25 is the derivative with respect to p.'],
['X is 32 × 7 and D is 32 × 5. What is the weight gradient?',['DXᵀ','XᵀD','XD'],1,'Transposing X gives 7 × 32. Multiplication by D yields the required 7 × 5.'],
['A hidden activation feeds two branches. Their incoming derivatives are 3 and −2. What reaches the activation?',['−6','3','1'],2,'Parallel paths add their derivatives. Successive operations along a path multiply them.'],
['Which split should you use to choose when to stop training?',['Validation','Test','Whichever gives the highest accuracy'],0,'Selection uses validation data. Reserve the test set for the final evaluation.'],
['What does a causal mask do at token i?',['Sets all value vectors to zero.','Excludes tokens after i from its attention distribution.','Freezes earlier gradients.'],1,'Masked logits become negative infinity before softmax. Earlier positions and the current token remain available.'],
['A paper doubles sequence length at fixed head width. What happens to the number of entries in its full attention score matrix?',['It stays constant.','It doubles.','It quadruples.'],2,'Each of the T queries scores T keys. Doubling both axes gives four times as many entries.'],
['A model file grows from 4.5 GB to 16 GB when you choose a 16-bit version. What happens to the highest writing speed on the same computer?',['It rises.','It falls to less than a third.','It stays the same.'],1,'All the weights must arrive from memory for every token. The same bandwidth divided by a size 3.6 times as large gives a ceiling 3.6 times lower.'],
['A CTC model outputs the row l – l l – – o. What text does it give?',['lo','llo','lllo'],1,'The run of two becomes one l. The first blank keeps it apart from the earlier l. Then the blanks disappear.'],
['Why does a speech model trained with plain squared error tend to sound flat?',['It predicts the average of several good ways to say the sentence.','Its frames are too short.','It cannot read abbreviations.'],0,'The average of a rising and a falling melody is a level one that no speaker used.']];
function makeQuiz(){
 let answers=[];
 const grade=()=>$('#grade').textContent=answers.filter((a,j)=>a===quiz[j][2]).length+' / '+quiz.length+' correct';
 $('#questions').innerHTML=quiz.map(([q,opts],i)=>'<div class="question"><strong>'+(i+1)+'. '+q+'</strong>'+opts.map(t=>'<button>'+t+'</button>').join('')+'<p aria-live="polite"></p></div>').join('');
 $$('.question').forEach((q,i)=>q.querySelectorAll('button').forEach((btn,j,ar)=>btn.onclick=()=>{
 answers[i]=j;let ok=j===quiz[i][2];ar.forEach(b=>b.className='');btn.className=ok?'correct':'wrong';q.querySelector('p').textContent=(ok?'Correct. ':'Try again. ')+quiz[i][3];grade()
 }));grade()
}
makeQuiz();$('#retry').onclick=()=>{makeQuiz();location.hash='quiz';$('#quiz').scrollIntoView()};
$('#copyCode').onclick=async()=>toast(await copy($('#python').textContent,$('#python'))?'Python copied':'Code selected. Use your copy shortcut.');
$('#download').href='data:text/plain;charset=utf-8,'+encodeURIComponent($('#python').textContent);
;(function(){
 const shapes=[],N=30
 for(let kind=1;kind<=2;kind++)for(let dy=-2;dy<=2;dy+=2)for(let dx=-2;dx<=2;dx+=2){
 const u=Array.from({length:576},(_,i)=>{
 const x=Math.abs(i%24-11.5-dx),y=Math.abs(Math.floor(i/24)-11.5-dy)
 return Math.abs((kind===1?Math.hypot(x,y):x+y)-(kind===1?6:8))<=1.28?.85:-.85
 })
 shapes.push({kind,u})
 }
 let seed=34,prompt=0,frames=[],idx=4
 const signal=i=>Math.sin(.004+(Math.PI/2-.004)*i/N)
 function solve(){
 let z=seed,rand=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)+.5)/4294967296
 let x=Array.from({length:576},()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand()))
 const possible=shapes.filter(s=>!prompt||s.kind===prompt)
 frames=[]
 for(let i=0;i<N;i++){
 const a=signal(i),b=signal(i+1),v=1-a*a
 const scores=possible.map(({u})=>-u.reduce((s,w,j)=>s+(x[j]-a*w)**2,0)/(2*v))
 const max=Math.max(...scores),r=scores.map(t=>Math.exp(t-max)),tot=r.reduce((s,w)=>s+w,0),p=r.map(t=>t/tot)
 const mean=x.map((_,j)=>possible.reduce((s,k,l)=>s+p[l]*k.u[j],0))
 frames.push({x,mean,a,prob:1/tot})
 x=x.map((w,j)=>b*mean[j]+Math.sqrt((1-b*b)/v)*(w-a*mean[j]))
 }
 frames.push({x,mean:x,a:1,prob:frames[N-1].prob});draw()
 }
 const input=range($('#diffSlider'),'diffIndex','Denoising step',0,N,1,idx,v=>{idx=v;draw()},x=>x+' / '+N)
 function draw(){
 const f=frames[idx]
 ;[f.x,f.mean].forEach((array,k)=>{
 const ctx=$(k?'#estimate':'#noisy').getContext('2d')
 array.forEach((x,i)=>{const c=Math.max(0,Math.min(255,Math.round(127.5*(1+x))));ctx.fillStyle='rgb('+[c,c,c].join(',')+')';ctx.fillRect(i%24,Math.floor(i/24),1,1)})
 })
 $('#noiseLabel').textContent='Seed '+seed
 input.value=idx;$('#diffIndexValue').textContent=idx+' / '+N
 $('#diffResult').textContent='Signal coefficient '+f.a.toFixed(3)+' · '+(idx===N?'Final sample':'Largest candidate weight '+(100*f.prob).toFixed(1)+'%')
 $('#diffBack').disabled=!idx;$('#diffStep').disabled=idx===N
 }
 group('#diffPrompt',i=>{prompt=i;solve()})
 $('#diffSeed').onclick=()=>{seed++;solve()};$('#diffStep').onclick=()=>{idx=Math.min(N,idx+1);draw()};$('#diffBack').onclick=()=>{idx=Math.max(0,idx-1);draw()}
 $('#diffReset').onclick=()=>{prompt=0;idx=4;seed=34;$$('#diffPrompt button').forEach((b,i)=>b.classList.toggle('active',!i));solve()};solve()
})();

$('#download').href=URL.createObjectURL(new Blob([$('#python').textContent],{type:'text/plain'}));

// Model files, loading and speech.
;(function(){
 // The same byte layout as model_file.py. The header is padded with spaces to a multiple of eight.
 const layout=[['W1',[2,4],0,8],['b1',[4],8,4],['W2',[4],12,4],['b2',[1],16,1]]
 function buildFile(params){
  const header={},data=new DataView(new ArrayBuffer(4*params.length))
  layout.forEach(([name,shape,start,n])=>{
   header[name]={dtype:'F32',shape,data_offsets:[4*start,4*(start+n)]}
   for(let k=start;k<start+n;k++)data.setFloat32(4*k,params[k],true)
  })
  let text=JSON.stringify(header)
  text=text.padEnd(Math.ceil(text.length/8)*8)
  const file=new Uint8Array(8+text.length+data.byteLength)
  new DataView(file.buffer).setBigUint64(0,BigInt(text.length),true)
  for(let i=0;i<text.length;i++)file[8+i]=text.charCodeAt(i)
  file.set(new Uint8Array(data.buffer),8+text.length)
  return {file,start:8+text.length,header}
 }
 let trained=initModel(1)
 for(let i=0;i<1000;i++){const g=batch(trained).g;trained=trained.map((v,k)=>v-.5*g[k])}
 const reference=trained
 let stored=buildFile(trained),part=1,source='The network was trained here for 1,000 steps with seed 1.'
 const partNames=['Header length','Header','W₁','b₁','W₂','b₂']
 const span=()=>part===0?[0,8]:part===1?[8,stored.start]:(([,,start,n])=>[stored.start+4*start,stored.start+4*(start+n)])(layout[part-2])
 function dump(){
  const {file,start,header}=stored,[from,to]=span()
  let rows=''
  for(let r=0;r<file.length;r+=16){
   let left='',right=''
   for(let i=r;i<Math.min(r+16,file.length);i++){
    const on=i>=from&&i<to,b=file[i],printable=b>=32&&b<127
    left+=(i>r?(i%8?' ':'  '):'')+(on?'<b>':'')+b.toString(16).padStart(2,'0')+(on?'</b>':'')
    right+=(on?'<b>':'')+(printable?esc(String.fromCharCode(b)):'·')+(on?'</b>':'')
   }
   const gap=file.length-r<16?' '.repeat(3*(16-(file.length-r))+(file.length-r<=8?1:0)):''
   rows+='<i>'+String(r).padStart(4,' ')+'</i>  '+left+gap+'  '+right+'\n'
  }
  $('#mfDump').innerHTML='<pre>'+rows+'</pre>'
  let s='<b>'+partNames[part]+'</b> · '+(to-from)+' bytes, positions '+from+' to '+(to-1)+'<br>'
  if(part===0)s+='Read from the smallest part upward, these bytes give '+(start-8)+'. The header ends just before position '+start+'.'
  else if(part===1)s+='Readable text that describes '+layout.length+' arrays. For W₁ it says '+esc(JSON.stringify(header.W1))+'.'
  else{
   const [,shape,at,n]=layout[part-2],view=new DataView(file.buffer)
   s+='Shape '+shape.join(' × ')+', '+n+(n===1?' number':' numbers')+' of 4 bytes. '+Array.from({length:n},(_,k)=>round(view.getFloat32(from+4*k,true),4)).join(', ')
  }
  $('#mfRead').innerHTML=s+'<br>Whole file '+file.length+' bytes. '+source
 }
 bank('#mfTensor',partNames,i=>{part=i;dump()},2)
 $('#mfOwn').onclick=()=>{trained=theta.slice();stored=buildFile(trained);source='These are the weights from the training lab after '+commas(iter)+(iter===1?' step':' steps')+' with seed '+seed+'.';dump()}
 $('#mfSave').onclick=()=>{
  const a=document.createElement('a')
  a.download='xor.safetensors';a.href=URL.createObjectURL(new Blob([stored.file],{type:'application/octet-stream'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 $('#mfCopy').onclick=async()=>toast(await copy($('#mfPython').textContent,$('#mfPython'))?'Python copied':'Code selected. Use your copy shortcut.')

 // Quantization. Each group of parameters shares one scale.
 const groups=[layout.map(([,,start,n])=>[start,start+n]),[[0,17]]]
 let shared=0,bits=4
 function quantize(params,b,sets){
  const marks=[],back=[],top=2**(b-1)-1
  sets.forEach(([from,to])=>{
   const scale=Math.max(...params.slice(from,to).map(Math.abs))/top||1
   for(let k=from;k<to;k++){marks[k]=Math.round(params[k]/scale);back[k]=marks[k]*scale}
  })
  return {marks,back}
 }
 const title=k=>k<8?'W₁':k<12?'b₁':k<16?'W₂':'b₂'
 function squeeze(){
  const {back}=quantize(reference,bits,groups[shared]),X=k=>58+32.5*k,Y=v=>140-20*v
  let g=''
  for(const v of [-6,-3,0,3,6])g+=svgSeg(40,Y(v),600,Y(v),v?'line':'muted',1)+svgTag(34,Y(v)+5,v<0?'−'+-v:v,'muted','end')
  for(const [k,s] of [[3.5,'W₁'],[9.5,'b₁'],[13.5,'W₂'],[16,'b₂']])g+=svgTag(X(k),290,s,'ink','middle')
  for(const k of [7.5,11.5,15.5])g+=svgSeg(X(k),14,X(k),266,'line',1,'4 5')
  reference.forEach((v,k)=>{g+=svgSeg(X(k),Y(v),X(k),Y(back[k]),'red',2)+'<circle cx="'+X(k)+'" cy="'+Y(back[k]).toFixed(1)+'" r="5" fill="var(--red)"/><circle cx="'+X(k)+'" cy="'+Y(v).toFixed(1)+'" r="8" fill="none" stroke="var(--neg)" stroke-width="2"/>'})
  $('#qzPlot').innerHTML=g
  const before=batch(reference),after=batch(back)
  $('#qzTable').innerHTML='<table><thead><tr><th>Input</th><th>Target</th><th>32 bits</th><th>'+bits+' bits</th></tr></thead><tbody>'+after.ps.map((p,i)=>'<tr><td>'+samples[i].join(', ')+'</td><td>'+targets[2][i]+'</td><td>'+round(before.ps[i],3)+'</td><td>'+round(p,3)+((p>=.5)===!!targets[2][i]?'':' · wrong')+'</td></tr>').join('')+'</tbody></table>'
  const worst=reference.reduce((m,v,k)=>Math.abs(v-back[k])>Math.abs(reference[m]-back[m])?k:m,0),rulers=groups[shared].length
  $('#qzRead').innerHTML='<b>'+after.correct+' of 4 correct</b> · loss '+round(after.loss,4)+' instead of '+round(before.loss,4)+'<br>Largest change '+round(Math.abs(reference[worst]-back[worst]),3)+', in '+title(worst)+', where '+round(reference[worst],3)+' became '+round(back[worst],3)+'<br>Size '+Math.ceil(17*bits/8+4*rulers)+' bytes instead of 68'
 }
 range($('#qzBits'),'qzB','Bits for each weight',2,8,1,bits,v=>{bits=v;squeeze()})
 bank('#qzGroup',['One ruler for each array','One ruler for all 17'],i=>{shared=i;squeeze()})

 // Memory and writing speed.
 const models=[['1B',1.24,16,8,64],['8B',8.03,32,8,128],['70B',70.6,80,8,128]],formats=[16,8.5,4.5]
 let model=1,format=0,setup=[8,24,100]
 const gb=v=>v>=99.95?commas(v):round(v,v<1?2:1)
 function plan(){
  if(!$('#ldPlot'))return
  const [,count,layers,heads,wide]=models[model],[context,memory,speed]=setup
  const weights=count*formats[format]/8,perToken=2*layers*heads*wide*2,cache=perToken*context*1000/1e9,total=weights+cache
  const most=Math.max(total,memory)*1.08,W=v=>560*v/most,fits=total<=memory
  $('#ldPlot').innerHTML=svgTag(30,30,'Weights '+gb(weights)+' GB','red')+svgTag(590,30,'Cache '+gb(cache)+' GB','neg','end')
   +'<rect x="30" y="50" width="'+W(weights).toFixed(1)+'" height="46" fill="var(--red)"/><rect x="'+(30+W(weights)).toFixed(1)+'" y="50" width="'+W(cache).toFixed(1)+'" height="46" fill="var(--neg)"/>'
   +'<rect x="30" y="112" width="'+W(memory).toFixed(1)+'" height="24" fill="var(--soft)" stroke="var(--muted)"/>'+svgSeg(30+W(memory),42,30+W(memory),144,'ink',2,'5 4')
   +svgTag(30,170,'Memory available '+memory+' GB','muted')
  $('#ldRead').innerHTML='<b>'+(fits?'Fits, with '+gb(memory-total)+' GB to spare':'Does not fit. '+gb(total-memory)+' GB too much')+'</b><br>Weights and cache need '+gb(total)+' GB. The cache takes '+commas(perToken/1024)+' KiB for each token, where 1 KiB is 1,024 bytes.<br>'
   +(fits?'Ceiling while writing: '+commas(speed)+' / '+gb(weights)+' ≈ '+round(speed/weights,1)+' tokens per second.':'Choose a smaller format, a shorter conversation or more memory before asking about speed.')+'<br>Reading the file at 4 GB per second takes about '+(weights<4?round(weights/4,1):commas(weights/4))+' seconds.'
 }
 bank('#ldModel',models.map(m=>m[0]),i=>{model=i;plan()},1)
 bank('#ldBits',['16 bits','8.5 bits, 8-bit blocks','4.5 bits, 4-bit blocks'],i=>{format=i;plan()})
 sliders('#ldSet',[['Conversation length (thousand tokens)',1,128,1,8],['Memory available (GB)',4,192,4,24],['Memory bandwidth (GB per second)',25,1000,25,100]],(...v)=>{setup=v;plan()})

 // A spectrogram computed directly from the definition, for frequencies from 0 to 1,000 Hz.
 const speed=8000,sound=Array.from({length:2400},(_,n)=>.5*Math.sin(2*Math.PI*400*n/speed)+.5*Math.sin(2*Math.PI*600*n/speed)+(n===1080||n===1320?22:0))
 const clean=t=>t.replace(/[^\p{L}\p{N}'’ ]+/gu,' ')
 function frames(ms,cols=60,rows=34){
  const size=Math.round(speed*ms/1000),shade=[]
  const win=Array.from({length:size},(_,i)=>.5-.5*Math.cos(2*Math.PI*(i+.5)/size)),sum=win.reduce((a,b)=>a+b)
  for(let r=0;r<rows;r++){
   const f=1000*(r+.5)/rows,cos=[],sin=[]
   for(let i=0;i<size;i++){cos[i]=win[i]*Math.cos(2*Math.PI*f*i/speed);sin[i]=win[i]*Math.sin(2*Math.PI*f*i/speed)}
   shade.push(Array.from({length:cols},(_,c)=>{
    const from=Math.round(2400*(c+.5)/cols-size/2)
    let a=0,b=0
    for(let i=0;i<size;i++){const v=sound[from+i]||0;a+=v*cos[i];b+=v*sin[i]}
    return Math.hypot(a,b)/sum
   }))
  }
  return shade
 }
 function drawFrames(ms){
  const shade=frames(ms),rows=shade.length,cols=shade[0].length,w=520/cols,h=250/rows
  let g='<rect x="70" y="20" width="520" height="250" fill="var(--soft)"/>'
  shade.forEach((line,r)=>line.forEach((v,c)=>{
   const dark=Math.min(1,Math.max(0,1+Math.log10(v/.27+1e-9)/1.1))
   if(dark>.02)g+='<rect x="'+(70+c*w).toFixed(1)+'" y="'+(270-(r+1)*h).toFixed(1)+'" width="'+(w+.1).toFixed(1)+'" height="'+(h+.1).toFixed(1)+'" shape-rendering="crispEdges" fill="var(--ink)" opacity="'+dark.toFixed(2)+'"/>'
  }))
  for(const f of [0,400,600,1000])g+=svgTag(62,276-f/4,commas(f),'muted','end')
  for(const t of [0,100,200,300])g+=svgTag(70+520*t/300,292,t,'muted','middle')
  $('#spPlot').innerHTML=g+svgTag(590,318,'Time (ms)','muted','end')+svgTag(70,14,'Frequency (Hz)','muted')
  $('#spRead').innerHTML='A frame of <b>'+ms+' ms</b> holds '+commas(16*ms)+' samples at 16,000 per second. It separates tones that are at least about '+commas(1000/ms)+' Hz apart, and it blurs events closer together than its own length.'
 }
 range($('#spLen'),'spMs','Frame length (ms)',5,100,5,25,drawFrames);drawFrames(25)

 // Connectionist temporal classification with three symbols and five frames.
 const signs='–to',grid=[[.1,.8,.1],[.1,.3,.6],[.6,.1,.3],[.2,.1,.7],[.8,.1,.1]]
 let row=[1,2,0,2,0]
 const collapse=r=>r.filter((s,i)=>s!==r[i-1]).filter(s=>s).map(s=>signs[s]).join('')
 const chance=r=>r.reduce((p,s,i)=>p*grid[i][s],1)
 const totals={}
 for(let n=0;n<243;n++){
  const r=grid.map((_,i)=>Math.floor(n/3**i)%3),text=collapse(r)
  totals[text]=totals[text]||[0,0];totals[text][0]+=chance(r);totals[text][1]++
 }
 function spell(){
  $('#ctFrames').innerHTML=row.map((s,i)=>'<button type="button" id="ctF'+i+'" aria-label="Frame '+(i+1)+', '+(s?signs[s]:'blank')+'. Change symbol"><small>Frame '+(i+1)+'</small><b>'+signs[s]+'</b><span>'+signs.split('').map((c,k)=>c+' '+round(grid[i][k],1)).join('<br>')+'</span></button>').join('')
  row.forEach((_,i)=>$('#ctF'+i).onclick=()=>{row[i]=(row[i]+1)%3;spell();$('#ctF'+i).focus?.()})
  const text=collapse(row),[sum,ways]=totals[text],name=t=>t?'“'+t+'”':'empty text'
  $('#ctRead').innerHTML='The row '+row.map(s=>signs[s]).join(' ')+' gives <b>'+name(text)+'</b>.<br>This row has probability '+row.map((s,i)=>round(grid[i][s],1)).join(' × ')+' ≈ '+round(chance(row),4)+'.<br>'+(ways===1?'It is the only row that gives':'Together, '+ways+' rows give')+' '+name(text)+', with total probability '+round(sum,3)+'.'
  $('#ctTable').innerHTML='<table><thead><tr><th>Text</th><th>Rows</th><th>Total probability</th></tr></thead><tbody>'+Object.entries(totals).sort((a,b)=>b[1][0]-a[1][0]).slice(0,4).map(([t,[p,n]])=>'<tr><td>'+name(t)+'</td><td>'+n+'</td><td>'+round(p,3)+'</td></tr>').join('')+'</tbody></table>'
 }
 spell()

 // Word error rate. The table keeps the cheapest way to turn the reference into the transcript.
 function align(ref,hyp){
  const cost=Array.from({length:ref.length+1},(_,i)=>Array.from({length:hyp.length+1},(_,j)=>i&&j?0:i+j))
  for(let i=1;i<=ref.length;i++)for(let j=1;j<=hyp.length;j++)cost[i][j]=Math.min(cost[i-1][j-1]+(ref[i-1]===hyp[j-1]?0:1),cost[i-1][j]+1,cost[i][j-1]+1)
  const steps=[]
  let i=ref.length,j=hyp.length
  while(i||j){
   if(i&&j&&cost[i][j]===cost[i-1][j-1]+(ref[i-1]===hyp[j-1]?0:1)){i--;j--;steps.unshift([ref[i],hyp[j],ref[i]===hyp[j]?'':'substituted'])}
   else if(i&&cost[i][j]===cost[i-1][j]+1){i--;steps.unshift([ref[i],'','deleted'])}
   else{j--;steps.unshift(['',hyp[j],'inserted'])}
  }
  return steps
 }
 function score(){
  const words=id=>{let t=$(id).value;if($('#weNorm').checked)t=clean(t.toLowerCase());return t.split(/\s+/).filter(Boolean).slice(0,60)}
  const ref=words('#weRef'),hyp=words('#weHyp')
  if(!ref.length){$('#weTable').innerHTML='';$('#weRead').textContent='Enter at least one word in the reference. The rate divides by its length.';return}
  const steps=align(ref,hyp),n=k=>steps.filter(s=>s[2]===k).length,s=n('substituted'),d=n('deleted'),i=n('inserted')
  $('#weTable').innerHTML='<div class="scrollx" tabindex="0" role="region" aria-label="Words side by side"><table><tbody>'+[['Reference',0],['Transcript',1],['Error',2]].map(([name,k])=>'<tr><th>'+name+'</th>'+steps.map(t=>'<td'+(t[2]?' class="wrongWord"':'')+'>'+(esc(t[k])||(k===2?'':'·'))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  $('#weRead').innerHTML='Word error rate = ('+s+' + '+d+' + '+i+') / '+ref.length+' = <b>'+round(100*(s+d+i)/ref.length,1)+'%</b><br>Substituted '+s+', deleted '+d+', inserted '+i+', out of '+ref.length+(ref.length===1?' word':' words')+' in the reference.'
 }
 $('#weRef').oninput=$('#weHyp').oninput=$('#weNorm').onchange=score;score()

 // Duration and pitch for one written sentence with two meanings.
 let tense=0,tune=0,rate=1
 function speak(){
  if(!$('#tsPlot')||!$('#tsRate'))return
  const sounds=[['aɪ',150],['r',70],...(tense?[['ɛ',100]]:[['iː',130]]),['d',55],['ɪ',75],['t',80]],plan=sounds.map(([s,ms])=>[s,Math.max(1,Math.round(ms/rate*22050/256000))])
  const total=plan.reduce((n,p)=>n+p[1],0),W=540/total,melody=tune?[165,170,175,175,220,250]:[165,185,180,165,140,120],Y=v=>190-(v-100)*.95
  let x=50,g='',line=[]
  plan.forEach(([s,n],i)=>{
   const w=n*W
   g+='<rect x="'+x.toFixed(1)+'" y="205" width="'+w.toFixed(1)+'" height="38" fill="'+(i===2?'var(--tint)':'var(--soft)')+'" stroke="var(--muted)"/>'+svgTag(x+w/2,230,s,i===2?'red':'ink','middle')+svgTag(x+w/2,264,n,'muted','middle')
   if(!['d','t'].includes(s))line.push([x+w/2,Y(melody[i])]);x+=w
  })
  for(const v of [100,150,200,250])g+=svgSeg(50,Y(v),590,Y(v),'line',1)+svgTag(44,Y(v)+5,v,'muted','end')
  g+='<polyline points="'+line.map(p=>p.map(v=>v.toFixed(1)).join()).join(' ')+'" fill="none" stroke="var(--red)" stroke-width="3"/>'+line.map(([a,b])=>'<circle cx="'+a.toFixed(1)+'" cy="'+b.toFixed(1)+'" r="5" fill="var(--red)"/>').join('')
  $('#tsPlot').innerHTML=g+svgTag(50,24,'Pitch (Hz)','muted')+svgTag(590,292,'Frames for each sound','muted','end')
  $('#tsRead').innerHTML='<b>'+plan.map(p=>p[0]).join(' ')+'</b><br>'+total+' frames × 11.6 ms ≈ '+round(total*256/22050,2)+' seconds<br>The network draws '+total+' × 80 = '+commas(80*total)+' mel values. The vocoder turns them into '+total+' × 256 = '+commas(256*total)+' samples.'
 }
 range($('#tsRate'),'tsR','Speaking speed (1 is normal)',.6,1.8,.1,1,v=>{rate=v;speak()},n=>round(n,1))
 bank('#tsTense',['I read it every day','I read it yesterday'],i=>{tense=i;speak()})
 bank('#tsTune',['Statement','Question'],i=>{tune=i;speak()})

 practice('#vgTasks',[
  ['How large is the language model at 4.5 bits per weight?','GB',1.6875,.02,'Multiply 3 billion weights by 4.5 bits, then divide by 8 to get bytes.','3 × 4.5 / 8 ≈ 1.69 GB.'],
  ['With only that change, how much memory do the three models and the 1 GB of working memory need?','GB',5.8875,.05,'Add 3.0, your last answer, 0.2 and 1.','3.0 + 1.69 + 0.2 + 1 = 5.89 GB, just under the 6 GB available.'],
  ['What is the highest writing speed of the smaller language model?','tokens per second',29.63,.8,'Divide the bandwidth of 50 GB per second by the size of the weights.','50 / 1.69 ≈ 30 tokens per second. The voice needs about 3.3.']
 ])
})()

;(function(){
 sliders('#nnConv',[['First filter width and height',1,7,2,3],['First stride',1,4,1,2]],(k,s)=>{
   const side=Math.floor((34-k)/s)+1
   const area=k*k*3*16
   $('#nnConvRead').textContent='First layer '+side+' × '+side+' × 16. '+(area+16)+' parameters and '+(area*side*side)+' multiplications. An interior output of the second layer can see '+(k+2*s)+' × '+(k+2*s)+' original pixels.'
 })
 sliders('#nnRoute',[['A strength',.1,5,.1,3],['B strength',.1,5,.1,1],['C strength',.1,5,.1,.4],['Winners',1,3,1,2]],(a,b,c,k)=>{
   const strengths=[a,b,c],out=[2,8,-4],names=['A','B','C']
   const winners=[0,1,2].sort((i,j)=>strengths[j]-strengths[i]||i-j).slice(0,k)
   const sum=winners.reduce((t,i)=>t+strengths[i],0)
   const g=strengths.map((v,i)=>winners.includes(i)?v/sum:0)
   const m=g.reduce((t,v,i)=>t+out[i]*v,0)
   const deriv=g.map((v,i)=>v===0||k===1?'0':((m-6)*v*(out[i]-m)).toFixed(4))
   $('#nnRouteBars').innerHTML=bars(names.map((n,i)=>n+' returns '+out[i]),g.map(v=>100*v))
   $('#nnRouteRead').textContent='Mixture '+m.toFixed(3)+'. With residual 5, output '+(m+5).toFixed(3)+'. Loss derivatives for scores A, B, C with these winners fixed: '+deriv.join(', ')+'.'
 })
 sliders('#nnLoad',[['Tokens sent to A',0,12,1,7],['Capacity factor',1,4,.25,1.25]],(a,f)=>{
   const cap=Math.ceil(3*f), loads=[a,...[0,1,2].map(i=>Math.floor((12-a+2-i)/3))]
   const excess=loads.reduce((sum,n)=>sum+Math.max(0,n-cap),0)
   $('#nnLoadRead').textContent='Loads ['+loads.join(', ')+']. Capacity per expert '+cap+'. Above capacity '+excess+'. Unused places '+(cap*4-12+excess)+'. Without a cap the busiest worker takes '+Math.max(...loads)+' turns.'
 })
})();

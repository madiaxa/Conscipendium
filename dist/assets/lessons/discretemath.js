'use strict';
;(function(){
// Partitions into odd parts and their partners with different parts
const split=(n,max,step,again)=>{if(!n)return [[]];const out=[];for(let k=Math.min(n,max);k>0;k--)if(step===1||k%2)for(const rest of split(n-k,again?k:k-1,step,again))out.push([k,...rest]);return out}
const partner=p=>{const times={},out=[];for(const k of p)times[k]=(times[k]||0)+1;for(const k in times)for(let b=1;b<=times[k];b*=2)if(times[k]&b)out.push(k*b);return out.sort((a,b)=>b-a)}
sliders('#dmPart',[['Whole number',1,14,1,5]],n=>{
 const odd=split(n,n,2,true),different=split(n,n,1,false),rows=odd.map(p=>[p.join(' + '),partner(p).join(' + ')])
 $('#dmPartTable').innerHTML='<table><thead><tr><th>Only odd parts</th><th>Only different parts</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</tbody></table>'
 const partners=new Set(rows.map(r=>r[1])),all=different.every(p=>partners.has(p.join(' + ')))&&partners.size===different.length
 $('#dmPartRead').innerHTML='<b>'+n+' has '+odd.length+' partition'+(odd.length===1?'':'s')+' into odd parts and '+different.length+' into different parts.</b> '+(all?'Every partner appears once, and none is missing.':'')
})
// Petri net for two robots who share two tools
const seat={idleA:[70,60],holdA:[70,180],workA:[70,300],hammer:[310,90],saw:[310,270],idleB:[550,60],holdB:[550,180],workB:[550,300]}
const step={A1:[190,90],A2:[190,215],A3:[190,325],B1:[430,90],B2:[430,215],B3:[430,325]}
const nets=[['hammer','saw'],['hammer','hammer']]
let rule=0,state
const other=t=>t==='hammer'?'saw':'hammer'
const arrows=()=>{const a=nets[rule][0],b=nets[rule][1];return {A1:[['idleA',a],['holdA']],A2:[['holdA',other(a)],['workA']],A3:[['workA'],['idleA','hammer','saw']],B1:[['idleB',b],['holdB']],B2:[['holdB',other(b)],['workB']],B3:[['workB'],['idleB','hammer','saw']]}}
const names=()=>{const a=nets[rule][0],b=nets[rule][1];return {A1:'A takes the '+a,A2:'A takes the '+other(a),A3:'A finishes',B1:'B takes the '+b,B2:'B takes the '+other(b),B3:'B finishes'}}
const first=()=>({idleA:1,holdA:0,workA:0,hammer:1,saw:1,idleB:1,holdB:0,workB:0})
const ready=(s,t)=>arrows()[t][0].every(p=>s[p]>0)
const fire=(s,t)=>{const n={...s};arrows()[t][0].forEach(p=>n[p]--);arrows()[t][1].forEach(p=>n[p]++);return n}
function explore(){const seen=new Map([[JSON.stringify(first()),first()]]);let dead=0;for(const s of seen.values()){const can=Object.keys(step).filter(t=>ready(s,t));if(!can.length)dead++;for(const t of can){const n=fire(s,t);seen.set(JSON.stringify(n),n)}}return [seen.size,dead]}
function drawNet(){
 const link=(p,q,r1,r2)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),u=(q[0]-p[0])/d,v=(q[1]-p[1])/d;return svgArrow(p[0]+u*r1,p[1]+v*r1,q[0]-u*r2,q[1]-v*r2,'muted',2)}
 let g=''
 for(const [t,[inn,out]] of Object.entries(arrows())){inn.forEach(p=>g+=link(seat[p],step[t],28,16));out.forEach(p=>g+=link(step[t],seat[p],16,30))}
 for(const [t,[x,y]] of Object.entries(step))g+='<rect x="'+(x-7)+'" y="'+(y-17)+'" width="14" height="34" fill="var(--'+(ready(state,t)?'red':'muted')+')"/>'+svgTag(x,y>300?y+34:y-24,t,ready(state,t)?'red':'muted','middle')
 const word={idleA:'A waits',holdA:'A holds one',workA:'A works',hammer:'hammer',saw:'saw',idleB:'B waits',holdB:'B holds one',workB:'B works'}
 for(const [p,[x,y]] of Object.entries(seat))g+='<circle cx="'+x+'" cy="'+y+'" r="24" fill="var(--node)" stroke="var(--ink)" stroke-width="3"/>'+(state[p]?'<circle cx="'+x+'" cy="'+y+'" r="10" fill="var(--neg)"/>':'')+svgTag(x,y<100?y-33:y+44,word[p],'ink','middle')
 $('#dmNet').innerHTML=g
 const n=names(),can=Object.keys(step).filter(t=>ready(state,t)),[size,dead]=explore()
 $('#dmFire').innerHTML=Object.keys(step).map(t=>'<button type="button"'+(ready(state,t)?'':' disabled')+'>'+t+': '+n[t]+'</button>').join('')+'<button type="button">Start again</button>'
 $$('#dmFire button').forEach((b,i)=>b.onclick=()=>{state=i===6?first():fire(state,Object.keys(step)[i]);drawNet();const next=$$('#dmFire button'),f=[...next].slice(i).find(x=>!x.disabled);if(f)f.focus()})
 $('#dmNetRead').innerHTML='<b>'+(can.length?can.length+' transition'+(can.length===1?'':'s')+' can fire.':'Deadlock. Each robot waits for the tool that the other one holds.')+'</b> Under this rule the net has '+size+' states that can be reached, and '+(dead?dead+' of them is a deadlock.':'none of them is a deadlock.')
}
bank('#dmRule',['A begins with the hammer, B with the saw','Both begin with the hammer'],i=>{rule=i;state=first();drawNet()},0)
// A message modulo 7 as a parabola
const lost=new Set()
let msg=[2,5,1]
const value=(m,x)=>(m[0]+m[1]*x+m[2]*x*x)%7
function drawCode(){
 const kept=[0,1,2,3,4,5].filter(x=>!lost.has(x)),X=x=>80+x*92,Y=y=>290-y*42
 let g='';for(let y=0;y<7;y++)g+=svgSeg(50,Y(y),570,Y(y),'line',1)+svgTag(30,Y(y)+6,y,'muted','middle')
 for(let x=0;x<6;x++)g+=svgTag(X(x),322,'x = '+x,'muted','middle')+(lost.has(x)?svgTag(X(x),Y(3)+6,'?','red','middle'):'<circle cx="'+X(x)+'" cy="'+Y(value(msg,x))+'" r="10" fill="var(--neg)"/>'+svgTag(X(x)+18,Y(value(msg,x))-8,value(msg,x),'ink'))
 $('#dmCode').innerHTML=g
 let fit=0;for(let a=0;a<7;a++)for(let b=0;b<7;b++)for(let c=0;c<7;c++)if(kept.every(x=>value([a,b,c],x)===value(msg,x)))fit++
 $('#dmCodeRead').innerHTML='<b>'+(fit===1?'The message '+msg.join(', ')+' is certain.':fit+' different messages fit what is left.')+'</b> '+kept.length+' of 6 values arrived. '+(fit===1?'Exactly one parabola modulo 7 goes through them.':'Each value less than three multiplies the possibilities by 7.')
}
$('#dmLose').innerHTML=[0,1,2,3,4,5].map(x=>'<button type="button" aria-pressed="false">Lose x = '+x+'</button>').join('')
$$('#dmLose button').forEach((b,x)=>b.onclick=()=>{lost.has(x)?lost.delete(x):lost.add(x);b.setAttribute('aria-pressed',String(lost.has(x)));drawCode()})
sliders('#dmMsg',[['a',0,6,1,2],['b',0,6,1,5],['c',0,6,1,1]],(a,b,c)=>{msg=[a,b,c];drawCode()})
// Averages of N choices among three points
sliders('#dmMany',[['Number of households',1,16,1,1]],n=>{
 const A=[110,300],B=[510,300],C=[210,30],dots=[]
 for(let i=0;i<=n;i++)for(let j=0;i+j<=n;j++){const k=n-i-j;dots.push([0,1].map(t=>(A[t]*i+B[t]*j+C[t]*k)/n))}
 $('#dmManyPlot').innerHTML=svgSeg(...A,...B,'line',3)+svgSeg(...B,...C,'line',3)+svgSeg(...C,...A,'line',3)+dots.map(([x,y])=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(n<8?8:6)+'" fill="var(--neg)"/>').join('')+[A,B,C].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="13" fill="none" stroke="var(--red)" stroke-width="3"/>').join('')
 $('#dmManyRead').innerHTML='<b>'+(n===1?'One household has 3 possible points.':n+' households have '+dots.length+' possible averages.')+'</b> '+(n===1?'The rest of the triangle is out of reach.':'Neighboring averages are '+'1/'+n+' as far apart as the three plans themselves.')
})
})();

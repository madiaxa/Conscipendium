'use strict';
;(function(){
const P=[[1,2],[3,4],[1,3],[2,4],[1,4],[2,3]],at=(x,y,d)=>[[x,y],[x+d,y],[x+d,y+d],[x,y+d]]
const dot=(x,y,r,f='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+f+')"/>'
const perms=[];(function go(a,rest){if(!rest.length)perms.push(a);rest.forEach((v,i)=>go([...a,v],rest.filter((_,k)=>k!==i)))})([],[1,2,3,4])
const key=E=>E.map(([a,b])=>a<b?a+''+b:b+''+a).sort().join()
const shapes=[['No edge',[]],['One edge',[[1,2]]],['Two that meet',[[1,2],[2,3]]],['Two apart',[[1,2],[3,4]]],['Triangle',[[1,2],[2,3],[1,3]]],['Star',[[1,2],[1,3],[1,4]]],['Path',[[1,2],[2,3],[3,4]]],['Cycle',[[1,2],[2,3],[3,4],[1,4]]],['Triangle with a tail',[[1,2],[2,3],[1,3],[3,4]]],['Cycle with a diagonal',[[1,2],[2,3],[3,4],[1,4],[1,3]]],['All six',P]]
const art=(E,x,y,d,r,w)=>{const q=at(x,y,d);return E.map(([a,b])=>svgSeg(...q[a-1],...q[b-1],'ink',w)).join('')+q.map(p=>dot(p[0],p[1],r)).join('')}
bank('#geShape',shapes.map(s=>s[0]),i=>{
 const [name,E]=shapes[i],k=key(E),aut=perms.filter(p=>key(E.map(([a,b])=>[p[a-1],p[b-1]]))===k).length
 $('#geShapePlot').innerHTML=art(E,245,20,130,9,4)+shapes.map(([,e],j)=>(j===i?'<rect x="'+(13+j*55)+'" y="194" width="45" height="50" rx="6" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/>':'')+art(e,23+j*55,206,25,3.5,2)).join('')
 $('#geShapeRead').innerHTML='<b>'+name+'.</b> '+'It has '+aut+' automorphisms'+', so there are 24/'+aut+' = <b>'+24/aut+(aut===24?' labeled version':' labeled versions')+'</b>.'+([4,5,6].includes(i)?' The three shapes with three edges have 4, 4 and 12.':'')
},4)
const big=[1n,1n],two=n=>1n<<BigInt(n*(n-1)/2)
const choose=(n,k)=>{let r=1n;for(let i=1n;i<=k;i++)r=r*(BigInt(n)-i+1n)/i;return r}
for(let n=2;n<=20;n++){let s=two(n);for(let k=1;k<n;k++)s-=choose(n-1,k-1)*big[k]*two(n-k);big[n]=s}
const share=n=>Number(big[n]*1000000n/two(n))/1e6,long=b=>{const s=b.toString();return s.length>22?'about '+s[0]+'.'+s.slice(1,3)+' × 10<sup>'+(s.length-1)+'</sup>':s.replace(/\B(?=(\d{3})+$)/g,',')}
sliders('#geConn',[['Vertices',2,20,1,4]],n=>{
 let g=svgTag(40,22,'connected graphs, in percent','muted')+[0,.5,1].map(v=>svgSeg(60,250-200*v,605,250-200*v,'line',1)+svgTag(52,256-200*v,v*100,'muted','end')).join('')
 for(let i=2;i<=20;i++){const x=68+(i-2)*28.4,h=200*share(i);g+='<rect x="'+x.toFixed(1)+'" y="'+(250-h).toFixed(1)+'" width="20" height="'+h.toFixed(1)+'" fill="var(--'+(i===n?'red':'node')+')" stroke="var(--red)" stroke-width="1"/>';if(i%4===0||i===2)g+=svgTag(x+10,276,i,'muted','middle')}
 $('#geConnPlot').innerHTML=g
 const c=100*share(n);$('#geConnRead').innerHTML='On '+n+' vertices there are '+long(two(n))+' labeled graphs, and '+long(big[n])+' of them are connected. That is <b>'+(c>99.99?'more than 99.99':round(c,2))+'%</b>.'
})
const turns=[['Nothing',[1,2,3,4],'1 renaming is of this kind'],['One exchange',[2,1,3,4],'6 renamings are of this kind'],['Two exchanges',[2,1,4,3],'3 renamings are of this kind'],['Three in a circle',[2,3,1,4],'8 renamings are of this kind'],['Four in a circle',[2,3,4,1],'6 renamings are of this kind']]
bank('#geTurn',turns.map(t=>t[0]),i=>{
 const [name,p,many]=turns[i],mark={};let c=0
 for(const e of P){let k=key([e]);if(k in mark)continue;let x=e;while(!(key([x]) in mark)){mark[key([x])]=c;x=x.map(v=>p[v-1])}c++}
 const q=[[185,40],[435,40],[435,260],[185,260]],col=['red','neg','ink','pos','muted','red'],dash=['','10 6','','3 6','14 5 3 5','2 4']
 $('#geTurnPlot').innerHTML=P.map(([a,b])=>{const u=q[a-1],v=q[b-1],m=mark[key([[a,b]])],f=a+b===4||a===2&&b===4?.27:.5,x=u[0]+(v[0]-u[0])*f,y=u[1]+(v[1]-u[1])*f;return svgSeg(...u,...v,col[m],4,dash[m])+'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="17" fill="var(--paper)" stroke="var(--'+col[m]+')" stroke-width="2"/>'+svgTag(x,y+7,'ABCDEF'[m],'ink','middle')}).join('')+q.map((u,k)=>'<circle cx="'+u[0]+'" cy="'+u[1]+'" r="19" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgTag(u[0],u[1]+7,k+1,'ink','middle')).join('')
 $('#geTurnRead').innerHTML='<b>'+name+(i?'':' moves')+'.</b> The vertices 1, 2, 3, 4 become '+p.join(', ')+'. The six pairs form '+c+' cycles, so 2<sup>'+c+'</sup> = <b>'+2**c+' graphs stay unchanged</b>. '+many+'.'
},1)
const word=[...'FSFSF'],box=$('#geWord')
function draw(){
 const feet=[1];for(const l of word)if(l==='F')feet[feet.length-1]++;else feet.push(0)
 feet[feet.length-1]++
 const k=feet.length,gap=k>1?Math.min(130,440/(k-1)):0,x0=310-gap*(k-1)/2,x=i=>x0+gap*i
 let g=k>1?svgSeg(x(0),120,x(k-1),120,'red',5):''
 feet.forEach((f,i)=>{const up=Math.ceil(f/2);for(let j=0;j<f;j++){const top=j<up,m=top?up:f-up,s=top?j:j-up,w=k===1?70:Math.min(34,gap*.34),u=x(i)+(s-(m-1)/2)*w,v=top?40:200;g+=svgSeg(x(i),120,u,v,'ink',3)+dot(u.toFixed(1),v,7,'ink')}})
 feet.forEach((f,i)=>{g+=dot(x(i).toFixed(1),120,10)})
 $('#geWordPlot').innerHTML=g+svgTag(310,255,'spine of '+k+(k>1?' vertices':' vertex')+', '+(8-k)+' feet','muted','middle')
 const w=word.join(''),b=[...word].reverse().join('')
 $('#geWordRead').innerHTML='The word is <b>'+w+'</b> and its reverse is '+b+'. '+(w===b?'It reads the same both ways, so only one word belongs to this tree. There are 2<sup>3</sup> = 8 such words, fixed by the first three letters.':'The two words belong to the same tree, seen from its two ends.')
}
box.innerHTML=word.map((l,i)=>'<button type="button" id="geLetter'+i+'">'+l+'</button>').join('')
word.forEach((_,i)=>{const b=$('#geLetter'+i),name=()=>{b.textContent=word[i];b.setAttribute('aria-label','Letter '+(i+1)+': '+(word[i]==='F'?'foot, change to step':'step, change to foot'))};name();b.onclick=()=>{word[i]=word[i]==='F'?'S':'F';name();draw()}})
draw()
})();

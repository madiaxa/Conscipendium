'use strict';
;(function(){
const tidy=(x,d)=>String(Number(x.toFixed(d))).replace('-','−')
const choose=(n,k)=>{let c=1;for(let i=1;i<=k;i++)c=c*(n-k+i)/i;return Math.round(c)}
const dot=(x,y,s,on)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="17" fill="var(--node)" stroke="var(--'+(on?'red':'muted')+')" stroke-width="2.5"/>'+svgTag(x,y+6,s,'ink','middle')
// Shortest routes on a grid
sliders('#dcGrid',[['Blocks to the right',1,8,1,4],['Blocks up',1,5,1,3]],(a,b)=>{
 const X=i=>40+i*64,Y=j=>310-j*56;let g=''
 for(let i=0;i<=a;i++)g+=svgSeg(X(i),Y(0),X(i),Y(b),'muted',2)
 for(let j=0;j<=b;j++)g+=svgSeg(X(0),Y(j),X(a),Y(j),'muted',2)
 for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){const end=i===a&&j===b;g+='<circle cx="'+X(i)+'" cy="'+Y(j)+'" r="'+(end?8:4)+'" fill="var(--'+(end?'red':'ink')+')"/>'+svgTag(X(i)+8,Y(j)-9,choose(i+j,j),end?'red':'ink')}
 $('#dcGridPlot').innerHTML=g
 $('#dcGridRead').innerHTML='<b>'+commas(choose(a+b,b))+' shortest routes.</b> This is C('+(a+b)+', '+b+'). '+commas(choose(a+b-1,b))+' of them come from the left and '+commas(choose(a+b-1,b-1))+' from below.'
})
// Derangements
sliders('#dcMix',[['Letters',1,12,1,3]],n=>{
 const d=[1,0];for(let i=2;i<=12;i++)d.push((i-1)*(d[i-1]+d[i-2]))
 let f=1;const pts=d.slice(1).map((v,i)=>[i+1,v/(f*=i+1)]);let all=1;for(let i=2;i<=n;i++)all*=i
 plotChart('#dcMixPlot',[['Probability',pts,'red'],['1/e',[[1,1/Math.E],[12,1/Math.E]],'muted']],[1,13,0,.6],'Letters','Probability',[[n,d[n]/all,tidy(d[n]/all,4),'red']])
 $('#dcMixRead').innerHTML='<b>'+commas(d[n])+' of '+commas(all)+(all===1?' arrangement leaves':' arrangements leave')+' no letter in its place.</b> The probability is '+tidy(d[n]/all,7)+', and 1/e is 0.3678794.'
})
// Ratio of neighboring terms
sliders('#dcRec',[['p',-2,3,.5,1],['q',-2,2,.5,1]],(p,q)=>{
 const a=[0,1];for(let i=2;i<=30;i++)a.push(p*a[i-1]+q*a[i-2])
 const pts=[];for(let i=2;i<=30;i++)pts.push([i,Math.abs(a[i-1])>1e-12?a[i]/a[i-1]:NaN])
 const D=p*p+4*q,real=D>=0,r=(p+Math.sqrt(Math.max(D,0)))/2,s=(p-Math.sqrt(Math.max(D,0)))/2,win=Math.abs(r)>=Math.abs(s)?r:s,settles=real&&p!==0
 plotChart('#dcRecPlot',[['Ratio',pts,'red']].concat(settles?[['Root',[[2,win],[30,win]],'muted']]:[]),[2,30,-4,4],'n','Ratio')
 const show=a.slice(0,8).map(x=>tidy(x,2)).join(', ')
 $('#dcRecRead').innerHTML='<b>'+(p===0&&q===0?'Every later term is 0.':!real?'The equation has no real root. The ratio never settles.':p===0?'The roots '+tidy(r,3)+' and '+tidy(s,3)+' have equal absolute value. The ratio never settles.':D===0?'The ratio settles at the double root '+tidy(win,3)+', but slowly.':'The ratio settles at '+tidy(win,3)+'.')+'</b> '+(real&&D>0&&p!==0?'The other root is '+tidy(win===r?s:r,3)+'. ':'')+'The terms begin '+show+'.'
})
// Königsberg
const land={N:[250,45],S:[250,285],I:[250,165],E:[500,165]},seven=[['N','I',-35],['N','I',35],['S','I',-35],['S','I',35],['I','E',0],['N','E',0],['S','E',0]]
const extra=[[],[['N','S',-190]],[['N','S',-190],['I','E',50]],[['I','E',50]]]
bank('#dcBridge',['The seven bridges','Add N to S','Add N to S and I to E','Add I to E'],k=>{
 const all=seven.concat(extra[k]),deg={N:0,S:0,I:0,E:0};let g=''
 all.forEach(([a,b,bend],i)=>{deg[a]++;deg[b]++
  const [x,y]=land[a],[u,v]=land[b],mx=(x+u)/2,my=(y+v)/2,flat=y===v,cx=mx+(flat?0:2*bend),cy=my+(flat?2*bend:0)
  g+='<path d="M'+x+' '+y+'Q'+cx+' '+cy+' '+u+' '+v+'" fill="none" stroke="var(--'+(i>6?'red':'muted')+')" stroke-width="4"'+(i>6?' stroke-dasharray="9 5"':'')+'/>'})
 for(const n in land){const [x,y]=land[n];g+=dot(x,y,n,deg[n]%2);g+=svgTag(x+(n==='E'?26:24),y+(n==='N'?-8:n==='S'?22:-12),deg[n],deg[n]%2?'red':'muted')}
 $('#dcBridgePlot').innerHTML=g
 const odd=Object.keys(deg).filter(n=>deg[n]%2)
 let route=''
 if(odd.length<3){ // Follow unused bridges and insert detours
  const left=all.map(e=>e.slice(0,2)),stack=[odd[0]||'N'],path=[]
  while(stack.length){const at=stack[stack.length-1],i=left.findIndex(e=>e.includes(at));if(i<0)path.push(stack.pop());else{const [a,b]=left.splice(i,1)[0];stack.push(a===at?b:a)}}
  route=path.join(' → ')
 }
 $('#dcBridgeRead').innerHTML=odd.length>2?'<b>No walk is possible.</b> All four places have an odd number of bridges.':odd.length?'<b>A walk is possible, but no round trip.</b> It must begin and end at '+odd.join(' and ')+'. One route is '+route+'.':'<b>A round trip is possible from any place.</b> Every number is even. One route is '+route+'.'
},0)
// Prüfer lists
sliders('#dcTree',[1,2,3,4].map(i=>['Number '+i+' of the list',1,6,1,[2,2,5,5][i-1]]),(...code)=>{
 const rest=code.slice(),alive=[1,2,3,4,5,6],edges=[]
 while(rest.length){const v=alive.find(n=>!rest.includes(n)),w=rest.shift();edges.push([v,w]);alive.splice(alive.indexOf(v),1)}
 edges.push(alive)
 const at=n=>{const a=Math.PI*(n-1)/3-Math.PI/2;return [310+210*Math.sin(a+Math.PI/2),165-130*Math.cos(a+Math.PI/2)]}
 $('#dcTreePlot').innerHTML=edges.map(([a,b])=>svgSeg(...at(a),...at(b),'red',3)).join('')+[1,2,3,4,5,6].map(n=>dot(...at(n),n,!code.includes(n))).join('')
 const leaves=[1,2,3,4,5,6].filter(n=>!code.includes(n)),deg=n=>1+code.filter(c=>c===n).length
 $('#dcTreeRead').innerHTML='<b>'+(leaves.length===5?'A star with '+code[0]+' in the middle.':leaves.length===2?'A path from '+leaves[0]+' to '+leaves[1]+'.':leaves.length+' leaves: '+leaves.join(', ')+'.')+'</b> '+[1,2,3,4,5,6].filter(n=>code.includes(n)).map(n=>'Vertex '+n+' has degree '+deg(n)+'.').join(' ')+' There are 6 × 6 × 6 × 6 = 1,296 lists.'
})
// The simple coloring method on a bipartite graph
let order=0,size=4
function crown(){
 const list=[],color={};for(let i=0;i<size;i++)list.push(['a',i])
 if(order)for(let i=0;i<size;i++)list.push(['b',i])
 else{list.length=0;for(let i=0;i<size;i++)list.push(['a',i],['b',i])}
 for(const [side,i] of list){const used=[];for(let j=0;j<size;j++)if(j!==i)used.push(color[(side==='a'?'b':'a')+j]);let c=1;while(used.includes(c))c++;color[side+i]=c}
 const X=i=>310+(i-(size-1)/2)*92;let g=''
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(i!==j)g+=svgSeg(X(i),45,X(j),205,'muted',1.5)
 for(let i=0;i<size;i++)g+=dot(X(i),45,color['a'+i],1)+dot(X(i),205,color['b'+i],0)
 $('#dcCrownPlot').innerHTML=g
 const most=Math.max(...Object.values(color))
 $('#dcCrownRead').innerHTML='<b>The simple method uses '+most+' colors.</b> '+(order?'The whole top row gets 1, and the whole lower row gets 2.':'Partners are not joined, so each pair shares a color, and every new pair needs '+(size>2?'one more.':'another one.'))
}
bank('#dcOrder',['Partner to partner','Top row first'],i=>{order=i;crown()},0)
sliders('#dcCrown',[['Vertices in each row',2,6,1,4]],n=>{size=n;crown()})
})();

'use strict';
;(function(){
// BEGIN CORE
// One line for each kind, such as "daisy: 2 3 6". Returns the kinds and the lines that could not be read.
function records(text,m){
 const kinds=[],bad=[],names=new Set()
 for(const raw of text.split('\n')){
  const line=raw.trim();if(!line)continue
  const cut=line.lastIndexOf(':'),name=line.slice(0,cut).trim(),nums=line.slice(cut+1).split(/[\s,;]+/).filter(Boolean).map(Number)
  if(cut<1||!nums.length||nums.some(n=>!Number.isInteger(n)||n<1||n>m)||names.has(name.toLowerCase())){bad.push(line);continue}
  names.add(name.toLowerCase());kinds.push([name,[...new Set(nums)]])
 }
 return {kinds,bad}
}
const perSquare=(kinds,m)=>Array.from({length:m},(_,i)=>kinds.filter(k=>k[1].includes(i+1)).length)
const mean=v=>v.reduce((a,b)=>a+b,0)/v.length
// Kinds expected in t squares drawn from m. A kind present in q squares is missed with probability C(m-q,t)/C(m,t).
function expected(kinds,m,t){
 let sum=0
 for(const [,at] of kinds){let miss=1;for(let i=0;i<t;i++)miss*=Math.max(0,m-at.length-i)/(m-i);sum+=1-miss}
 return sum
}
// Chao's lower bound for the number of kinds, from presence in m squares.
function chao(kinds,m){
 const q=n=>kinds.filter(k=>k[1].length===n).length,a=q(1),b=q(2)
 return kinds.length+(m-1)/m*(b?a*a/2/b:a*(a-1)/2)
}
// Share of shuffles with a difference in means at least as large as the one observed.
function shuffled(a,b,times,chance=Math.random){
 const all=[...a,...b],seen=Math.abs(mean(a)-mean(b));let hit=0
 for(let r=0;r<times;r++){
  for(let i=all.length-1;i>0;i--){const j=Math.floor(chance()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
  if(Math.abs(mean(all.slice(0,a.length))-mean(all.slice(a.length)))>=seen-1e-9)hit++
 }
 return (hit+1)/(times+1)
}
// END CORE
let site=[40,25],points=[]
function draw(){
 points=[]
 while(points.length<10){
  const p=site.map(n=>Math.floor(Math.random()*(n+1)))
  if(!points.some(q=>q[0]===p[0]&&q[1]===p[1]))points.push(p)
 }
 map()
}
function map(){
 const k=Math.min(540/site[0],250/site[1]),w=site[0]*k,h=site[1]*k,x0=50,y0=285
 let g='<rect x="'+x0+'" y="'+(y0-h).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><circle cx="'+x0+'" cy="'+y0+'" r="6" fill="var(--ink)"/>'
 points.forEach(([a,b],i)=>{const x=x0+a*k,y=y0-b*k;g+='<rect x="'+(x-5).toFixed(1)+'" y="'+(y-5).toFixed(1)+'" width="10" height="10" fill="var(--red)"/>'+svgTag((x+(x>540?-9:9)).toFixed(1),(y-7).toFixed(1),i+1,'red',x>540?'end':'start')})
 $('#suMap').innerHTML=g+svgTag(x0,315,'start here, '+site[0]+' steps along this edge →','muted')
 $('#suPoints').innerHTML='Steps along the edge, then steps in. '+points.map((p,i)=>'<b>'+(i+1)+'.</b> '+p[0]+', '+p[1]).join(' · ')
}
sliders('#suSite',[['Along the edge (steps)',8,120,1,40],['Into the site (steps)',8,120,1,25]],(...v)=>{site=v;draw()})
$('#suDraw').onclick=draw
let m=10
function compare(){
 const all=['#suA','#suB'].map(id=>records($(id).value,m)),names=['First site','Second site']
 const bad=all.flatMap((r,i)=>r.bad.map(b=>names[i]+': “'+b+'”'))
 const warn=bad.length?' <b>Not read:</b> '+esc(bad.join(', '))+'. Use each name once, then a colon and square numbers from 1 to '+m+'.':''
 if(all.some(r=>!r.kinds.length)){$('#suRead').innerHTML='Enter at least one kind for each site.'+warn;$('#suCurve').innerHTML='';$('#suTable').innerHTML='';return}
 const top=Math.ceil((Math.max(...all.map(r=>r.kinds.length))+1)/4)*4
 const line=r=>Array.from({length:m+1},(_,t)=>[t,expected(r.kinds,m,t)])
 plotChart('#suCurve',[['first site',line(all[0]),'neg'],['second site',line(all[1]),'red']],[0,m,0,top],'squares searched','kinds found')
 const per=all.map(r=>perSquare(r.kinds,m)),avg=per.map(mean),p=shuffled(per[0],per[1],4000)
 $('#suRead').innerHTML=all.map((r,i)=>'<b>'+names[i]+':</b> '+r.kinds.length+' kinds, '+round(avg[i],1)+' in a square on average, estimated total at least '+round(chao(r.kinds,m),1)+'.').join(' ')+' <b>Shuffled labels</b> give a difference this large in '+(p<.001?'fewer than 0.1':'about '+round(100*p,1))+'% of cases.'+warn
 const every=[...new Map(all.flatMap(r=>r.kinds.map(k=>[k[0].toLowerCase(),k[0]]))).entries()]
 const share=(r,key)=>{const k=r.kinds.find(k=>k[0].toLowerCase()===key);return k?round(100*k[1].length/m,0)+'%':'not found'}
 $('#suTable').innerHTML='<div class="tableView" tabindex="0" role="region" aria-label="Share of squares in which each kind was present"><table><thead><tr><th>Kind</th><th>First site</th><th>Second site</th></tr></thead><tbody>'+every.map(([key,name])=>'<tr><th>'+esc(name)+'</th><td>'+share(all[0],key)+'</td><td>'+share(all[1],key)+'</td></tr>').join('')+'</tbody></table></div>'
}
$('#suA').oninput=$('#suB').oninput=compare
sliders('#suSquares',[['Squares at each site',4,30,1,10]],v=>{m=v;compare()})
})();

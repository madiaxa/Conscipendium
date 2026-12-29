'use strict';
;(function(){
 // Families of pairs on seven points. A sunflower is three pairs with the same common part.
 const pairs=[]
 for(let a=1;a<=7;a++)for(let b=a+1;b<=7;b++)pairs.push([a,b])
 const shared=(p,q)=>p.filter(x=>q.includes(x)).join()
 function sunflowerIn(list){
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)for(let k=j+1;k<list.length;k++){
   const core=shared(list[i],list[j])
   if(core===shared(list[i],list[k])&&core===shared(list[j],list[k]))return [i,j,k]
  }
  return null
 }
 let on=new Set()
 const best=[[1,2],[1,3],[2,3],[4,5],[4,6],[5,6]]
 function game(){
  const list=pairs.filter((_,i)=>on.has(i)),found=sunflowerIn(list)
  const at=n=>{const a=(n-1)*2*Math.PI/7-Math.PI/2;return [310+150*Math.cos(a),190+150*Math.sin(a)]}
  let g=''
  list.forEach((p,i)=>{const petal=found&&found.includes(i);g+=svgSeg(...at(p[0]),...at(p[1]),petal?'red':'neg',petal?7:3,petal?'14 7':'')})
  for(let n=1;n<=7;n++){const [x,y]=at(n);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="18" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>'+svgTag(x,y+6,n,'ink','middle')}
  $('#sfGame').innerHTML=g
  $$('#sfPairs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(on.has(i))))
  const n=list.length
  $('#sfRead').textContent=found?n+' pairs. A sunflower: '+found.map(i=>list[i].join('–')).join(', ')+'. '+(shared(list[found[0]],list[found[1]])?'The core is '+shared(list[found[0]],list[found[1]])+'.':'The core is empty.')+' The dashed lines show it.':n+(n===1?' pair':' pairs')+', and no sunflower. '+(n===6?'This is the largest possible number.':n<6?'You can reach 6.':'')
 }
 $('#sfPairs').innerHTML=pairs.map(p=>'<button type="button" aria-pressed="false" aria-label="'+p.join(' and ')+'">'+p.join('–')+'</button>').join('')
 $$('#sfPairs button').forEach((b,i)=>b.onclick=()=>{if(on.has(i))on.delete(i);else on.add(i);game()})
 $('#sfClear').onclick=()=>{on=new Set();game()}
 $('#sfShow').onclick=()=>{on=new Set(best.map(p=>pairs.findIndex(q=>q.join()===p.join())));game()}
 game()

 // Bounds for three petals as powers of ten.
 const factorial=k=>{let s=k*Math.log10(2);for(let i=2;i<=k;i++)s+=Math.log10(i);return s}
 const large=e=>e<6?commas(10**e):'about 10 to the power '+round(e,1)
 const passed=base=>{for(let k=1;k<400;k++)if(factorial(k)>k*Math.log10(base))return k;return null}
 sliders('#sfGapVars',[['Elements in each set, k',1,40,1,3],['Base C of your power',4,40,1,10]],(k,base)=>{
  const end=Math.max(8,k),top=Math.max(factorial(end),end*Math.log10(base))*1.08,X=n=>70+500*(n-1)/(end-1),Y=e=>290-215*e/top
  let g=svgTag(12,20,'Number of sets, as a power of ten','muted')+svgTag(570,342,'Elements in each set, k','muted','end')
  for(const q of [0,.25,.5,.75,1])g+=svgSeg(70,Y(q*top),570,Y(q*top),'line',1)+svgTag(62,Y(q*top)+5,round(q*top,top<20?1:0),'muted','end')
  for(const n of [1,Math.round((end+1)/2),end])g+=svgTag(X(n),314,n,'muted','middle')
  const curve=(f,color,dash='')=>{let d='';for(let n=1;n<=end;n++)d+=(n===1?'M':'L')+X(n).toFixed(1)+' '+Y(f(n)).toFixed(1);return '<path d="'+d+'" fill="none" stroke="var(--'+color+')" stroke-width="3"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'}
  g+=curve(factorial,'red')+curve(n=>n*Math.log10(base),'ink','9 6')+curve(n=>n/2,'neg','3 5')+svgSeg(X(k),70,X(k),290,'muted',1)
  g+=svgSeg(20,50,52,50,'red',3)+svgTag(58,56,'Old bound','red')+svgSeg(200,50,232,50,'ink',3,'9 6')+svgTag(238,56,'Your power','ink')+svgSeg(390,50,422,50,'neg',3,'3 5')+svgTag(428,56,'Known families','neg')
  $('#sfGap').innerHTML=g
  $('#sfGapRead').textContent='For k = '+k+', the old bound is '+large(factorial(k))+' sets. Your power gives '+large(k*Math.log10(base))+'. The known families grow roughly like 10 to the power k/2, here '+large(k/2)+'. The old bound passes your power at k = '+passed(base)+' and stays above it.'
 })
})();

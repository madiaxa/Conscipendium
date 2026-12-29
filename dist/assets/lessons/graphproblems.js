'use strict';
;(function(){
const dot=(x,y,s,c='ink',r=18,fill='node')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+fill+')" stroke="var(--'+c+')" stroke-width="3"/>'+svgTag(x,y+6,s,'ink','middle')
// Dijkstra's method in a town whose street from B to C can be changed
const spot={A:[60,165],B:[180,65],C:[180,265],D:[370,65],E:[370,265],F:[540,165]}
const label={AB:[104,98],AC:[104,240],BC:[202,170],BD:[275,52],CD:[262,150],CE:[275,290],DE:[392,170],DF:[472,98],EF:[472,240]}
function run(bc){
 const w={AB:4,AC:2,BC:bc,BD:5,CD:8,CE:10,DE:2,DF:6,EF:3},far={A:0,B:Infinity,C:Infinity,D:Infinity,E:Infinity,F:Infinity},from={},done=[],states=[{far:{...far},from:{},done:[]}]
 while(done.length<6){
  const u=Object.keys(far).filter(v=>!done.includes(v)).sort((a,b)=>far[a]-far[b])[0];done.push(u)
  for(const k in w){const v=k[0]===u?k[1]:k[1]===u?k[0]:'';if(v&&!done.includes(v)&&far[u]+w[k]<far[v]){far[v]=far[u]+w[k];from[v]=u}}
  states.push({far:{...far},from:{...from},done:[...done]})
 }
 return {w,states}
}
sliders('#gpShort',[['Vertices made final',0,6,1,1],['Length of the street from B to C',1,6,1,1]],(step,bc)=>{
 const {w,states}=run(bc),s=states[step],tree=Object.entries(s.from).map(([v,u])=>[u,v].sort().join(''))
 $('#gpShortPlot').innerHTML=Object.keys(w).map(k=>svgSeg(...spot[k[0]],...spot[k[1]],tree.includes(k)?'neg':'muted',tree.includes(k)?6:2)+svgTag(...label[k],w[k],tree.includes(k)?'neg':'muted','middle')).join('')
  +Object.entries(spot).map(([v,[x,y]])=>dot(x,y,v,s.done.includes(v)?'red':'ink')+svgTag(x+(v==='A'?-14:v==='F'?14:0),y+(y<100?-28:y>200?42:-28),s.far[v]===Infinity?'∞':s.far[v],s.done.includes(v)?'red':'ink','middle')).join('')
 const u=s.done[step-1]
 $('#gpShortRead').innerHTML='<b>'+(step?u+' becomes final with the distance '+s.far[u]+'.':'Only the start has a finite number.')+'</b> '+(step===6?'Order: '+s.done.join(', ')+'. The thick streets form a tree of shortest paths from A.':step?'The numbers of its neighbors have been compared. A red ring means final.':'Move the first slider.')
})
// Two junctions for four towns
sliders('#gpStein',[['Distance of each junction from its side (km)',0,50,1,0]],x=>{
 const s=2.4,L=190,T=40,p=(a,b)=>[L+a*s,T+b*s],J=p(x,50),K=p(100-x,50),corner=[p(0,0),p(0,100),p(100,0),p(100,100)]
 const total=4*Math.hypot(x,50)+100-2*x,angle=2*Math.atan2(50,x)*180/Math.PI
 $('#gpSteinPlot').innerHTML=corner.map((c,i)=>svgSeg(...c,...(i<2?J:K),'neg',5)).join('')+svgSeg(...J,...K,'neg',5)+corner.map((c,i)=>dot(...c,'PQRS'[i])).join('')+[J,K].map(c=>'<circle cx="'+c[0]+'" cy="'+c[1]+'" r="8" fill="var(--red)"/>').join('')
 $('#gpSteinRead').innerHTML='<b>The roads are '+total.toFixed(1)+' km long.</b> The two roads from the towns on one side meet at '+angle.toFixed(0)+'°. '+(x===50?'Both junctions are in the center.':x===0?'The junctions lie on the sides, so this is no better than three sides.':x===29?'You are at the best position, within a meter.':'')
})
// Toggles that keep their state in a set
function toggles(id,items,set,word,draw){
 $(id).innerHTML=items.map(s=>'<button type="button" aria-pressed="false" aria-label="'+word+' '+s+'">'+s+'</button>').join('')
 $$(id+' button').forEach((b,i)=>b.onclick=()=>{const s=items[i];set.has(s)?set.delete(s):set.add(s);b.setAttribute('aria-pressed',String(set.has(s)));draw()})
}
// A flow of 11 and every cut
const cap={sa:8,sb:7,ac:5,ad:3,bd:6,cb:3,dc:1,ct:9,dt:5},flow={sa:6,sb:5,ac:5,ad:1,bd:5,cb:0,dc:1,ct:6,dt:5}
const at={s:[50,165],a:[200,60],b:[200,270],c:[420,60],d:[420,270],t:[570,165]},tag={sa:[100,95],sb:[100,245],ac:[310,45],ad:[300,122],bd:[310,295],cb:[300,222],dc:[452,170],ct:[520,95],dt:[520,245]}
const side=new Set(['s'])
function drawFlow(){
 const over=Object.keys(cap).filter(k=>side.has(k[0])&&!side.has(k[1])),sum=over.reduce((n,k)=>n+cap[k],0)
 $('#gpFlowPlot').innerHTML=Object.keys(cap).map(k=>{const [x,y]=at[k[0]],[u,v]=at[k[1]],p=24/Math.hypot(u-x,v-y),c=over.includes(k)?'red':'muted';return svgArrow(x+(u-x)*p,y+(v-y)*p,u-(u-x)*p,v-(v-y)*p,c,over.includes(k)?6:3)+svgTag(...tag[k],flow[k]+' of '+cap[k],c,'middle')}).join('')
  +Object.entries(at).map(([v,[x,y]])=>dot(x,y,v,side.has(v)?'red':'neg')).join('')
 $('#gpFlowRead').innerHTML='<b>The cut has the capacity '+over.map(k=>cap[k]).join(' + ')+' = '+sum+'.</b> '+(sum===11?'It equals the flow of 11. So no flow is larger and no cut is smaller.':'No flow can be larger than '+sum+'. This does not yet rule out 12.')+' Pipes from the harbor side back to the source side do not count.'
}
toggles('#gpSide',['a','b','c','d'],side,'Source side:',drawFlow)
drawFlow()
// Cover, domination and independence in one graph
const where={1:[70,60],2:[70,270],3:[180,165],4:[290,165],5:[400,60],6:[400,270],7:[550,60],8:[550,270]},edges='12 23 13 34 45 56 46 57 78 68'.split(' '),names=Object.keys(where),picked=new Set()
function drawPick(){
 const on=v=>picked.has(v),free=edges.filter(e=>!on(e[0])&&!on(e[1])),clash=edges.filter(e=>on(e[0])&&on(e[1])),lost=names.filter(v=>!on(v)&&!edges.some(e=>e[0]===v&&on(e[1])||e[1]===v&&on(e[0])))
 $('#gpPickPlot').innerHTML=edges.map(e=>svgSeg(...where[e[0]],...where[e[1]],free.includes(e)?'red':'muted',free.includes(e)?5:3,free.includes(e)?'8 6':'')).join('')+names.map(v=>dot(...where[v],v,on(v)?'neg':'ink',on(v)?24:17)).join('')
 const n=picked.size,line=(ok,name,no,best)=>'<br>'+(ok?'✓ ':'✗ ')+name+(ok?best:'. '+no)
 $('#gpPickRead').innerHTML='<b>'+n+' of 8 vertices are selected.</b>'
  +line(!free.length,'Vertex cover','Edges without a guard: '+free.map(e=>e[0]+'–'+e[1]).join(', '),n===5?', and none is smaller':', but a smaller one exists')
  +line(!lost.length,'Dominating set','Without a selected neighbor: '+lost.join(', '),n===3?', and none is smaller':', but a smaller one exists')
  +line(!clash.length,'Independent set','Adjacent pairs: '+clash.map(e=>e[0]+'–'+e[1]).join(', '),n===3?', and none is larger':', but a larger one exists')
}
toggles('#gpPick',names,picked,'Select vertex',drawPick)
drawPick()
})();

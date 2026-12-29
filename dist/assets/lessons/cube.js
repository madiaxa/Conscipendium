'use strict';
;(function(){
// BEGIN CORE
// The cube is 54 places. A place is a position (x, y, z) and the direction in which its sticker faces. x points right, y up, z toward you.
const dirs={U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1],R:[1,0,0],L:[-1,0,0]},order=['U','D','F','B','R','L']
const places=[]
for(const f of order)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){
 const n=dirs[f],k=n.findIndex(v=>v),p=[0,0,0]
 p[k]=n[k];p[(k+1)%3]=a;p[(k+2)%3]=b
 places.push({f,n,p})
}
const spot=(n,p)=>places.findIndex(q=>q.n.every((v,i)=>v===n[i])&&q.p.every((v,i)=>v===p[i]))
// A clockwise quarter turn, seen from outside the face that the axis points to.
const quarter=([x,y,z],[a,b,c])=>{const d=a*x+b*y+c*z;return [a*d+(y*c-z*b),b*d+(z*a-x*c),c*d+(x*b-y*a)].map(v=>v||0)}
function shuffle(axis,whole){return places.map(q=>whole||q.p.reduce((s,v,i)=>s+v*axis[i],0)===1?spot(quarter(q.n,axis),quarter(q.p,axis)):-1)}
const once={}
for(const f of order)once[f]=shuffle(dirs[f])
once.y=shuffle(dirs.U,true)
const solved=()=>places.map(q=>q.f)
function turn(s,move){
 const map=once[move[0]];let out=s
 for(let k=move[1]==='2'?2:move[1]==="'"?3:1;k;k--){const old=out;out=old.slice();map.forEach((to,from)=>{if(to>=0)out[to]=old[from]})}
 return out
}
const words=text=>text.trim().split(/\s+/).filter(Boolean)
const run=(s,text)=>words(text).reduce(turn,s)
const at=(s,face,...p)=>s[spot(dirs[face],p)]
const mid=(s,f)=>at(s,f,...dirs[f])
const sides=['F','R','B','L']
// The sticker of the edge between the top (or bottom) and one side, seen from above and from the side.
const edge=(s,f,h=1)=>{const p=[dirs[f][0],h,dirs[f][2]];return [at(s,h>0?'U':'D',...p),at(s,f,...p)]}
const corner=(s,x,h,z)=>[at(s,h>0?'U':'D',x,h,z),at(s,z>0?'F':'B',x,h,z),at(s,x>0?'R':'L',x,h,z)]
const same=(a,b)=>[...a].sort().join('')===[...b].sort().join('')
const petals=s=>sides.filter(f=>edge(s,f)[0]==='D').length
const crossed=s=>sides.filter(f=>{const e=edge(s,f,-1);return e[0]==='D'&&e[1]===mid(s,f)}).length
const cornerDone=(s,x,z)=>{const c=corner(s,x,-1,z);return c[0]==='D'&&c[1]===mid(s,z>0?'F':'B')&&c[2]===mid(s,x>0?'R':'L')}
const firstCorners=s=>[[1,1],[1,-1],[-1,-1],[-1,1]].filter(([x,z])=>cornerDone(s,x,z)).length
const middleDone=(s,x,z)=>at(s,z>0?'F':'B',x,0,z)===mid(s,z>0?'F':'B')&&at(s,x>0?'R':'L',x,0,z)===mid(s,x>0?'R':'L')
const middles=s=>[[1,1],[1,-1],[-1,-1],[-1,1]].filter(([x,z])=>middleDone(s,x,z)).length
const yellowEdges=s=>sides.filter(f=>edge(s,f)[0]==='U')
const topMatches=s=>sides.filter(f=>edge(s,f)[1]===mid(s,f))
const homeCorner=(s,x,z)=>same(corner(s,x,1,z),['U',mid(s,z>0?'F':'B'),mid(s,x>0?'R':'L')])
const homes=s=>[[1,1],[1,-1],[-1,-1],[-1,1]].filter(([x,z])=>homeCorner(s,x,z))
const isSolved=s=>places.every((q,i)=>s[i]===mid(s,q.f))
// Fewest turns that bring one more white edge to the top.
function nextPetal(s){
 const want=petals(s)+1,moves=[];for(const f of ['U','F','R','B','L','D'])moves.push(f,f+"'",f+'2')
 let layer=[[s,[]]];const seen=new Set([s.join('')])
 for(let depth=0;depth<6;depth++){
  const next=[]
  for(const [state,path] of layer)for(const m of moves){
   if(path.length&&path.at(-1)[0]===m[0])continue
   const t=turn(state,m)
   if(petals(t)>=want)return [...path,m]
   const key=sides.map(f=>edge(t,f).join('')+edge(t,f,-1).join('')).join('')+[[1,1],[1,-1],[-1,-1],[-1,1]].map(([x,z])=>at(t,z>0?'F':'B',x,0,z)+at(t,x>0?'R':'L',x,0,z)).join('')
   if(!seen.has(key)){seen.add(key);next.push([t,[...path,m]])}
  }
  layer=next
 }
}
const sexy="R U R' U'"
// The next piece of the method on this page: the stage, what to look for and the turns.
function advise(s){
 const ups=['','U','U2',"U'"],spins=['','y','y2',"y'"]
 const first=(list,test)=>list.find(m=>test(run(s,m)))
 const twists=homes(s).length===4&&topMatches(s).length===4
 if(isSolved(s))return {stage:8,why:'Every face has one color.',moves:''}
 const cross=crossed(s)
 if(cross<4){
  // Petals that already went down count as made.
  if(petals(s)+cross<4)return {stage:0,why:'Bring one more white edge to the top, beside the yellow center.',moves:nextPetal(s).join(' ')}
  for(const spin of spins)for(const up of ups){
   const t=run(s,spin+' '+up),e=edge(t,'F')
   if(e[0]==='D'&&e[1]===mid(t,'F'))return {stage:1,why:'The front sticker of a petal matches the front center. Send the petal down.',moves:spin+' '+up+' F2'}
  }
 }
 if(firstCorners(s)<4){
  for(const spin of spins)for(const up of ups){
   const t=run(s,spin+' '+up)
   if(same(corner(t,1,1,1),['D',mid(t,'F'),mid(t,'R')])){let n=1;while(!cornerDone(run(t,Array(n).fill(sexy).join(' ')),1,1))n++;return {stage:2,why:'The corner stands above its place. Repeat the four turns until it sits right.',moves:spin+' '+up+' '+Array(n).fill(sexy).join(' ')}}
  }
  const spin=first(spins,t=>!cornerDone(t,1,1)&&corner(t,1,-1,1).includes('D'))
  return {stage:2,why:'No white corner is left on top. Lift a wrong one out of the bottom.',moves:spin+' '+sexy}
 }
 if(middles(s)<4){
  for(const spin of spins)for(const up of ups){
   const t=run(s,spin+' '+up),e=edge(t,'F')
   if(e[1]===mid(t,'F')&&e[0]===mid(t,'R'))return {stage:3,why:'The edge belongs on the right.',moves:spin+' '+up+" U R U' R' U' F' U F"}
   if(e[1]===mid(t,'F')&&e[0]===mid(t,'L'))return {stage:3,why:'The edge belongs on the left.',moves:spin+' '+up+" U' L' U L U F U' F'"}
  }
  const spin=first(spins,t=>!middleDone(t,1,1))
  return {stage:3,why:'Every edge on top has yellow. Lift a wrong one out of the middle.',moves:spin+" U R U' R' U' F' U F"}
 }
 const bright=yellowEdges(s).length
 if(bright<4){
  const line="F R U R' U' F'"
  if(!bright)return {stage:4,why:'Only the yellow center is on top. Any side may be in front.',moves:line}
  const spin=first(ups,t=>{const y=yellowEdges(t).join('');return y==='BL'||y==='RL'})
  return {stage:4,why:yellowEdges(run(s,spin)).join('')==='BL'?'Yellow makes a corner. Its arms point back and left.':'Yellow makes a line. It lies from left to right.',moves:spin+' '+line}
 }
 if(!twists){
  const sune="R U R' U R U2 R' U"
  if(homes(s).length<4||topMatches(s).length<4){
   const best=first(ups,t=>topMatches(t).length===4)
   if(best===undefined){
    const near=first(ups,t=>topMatches(t).length>=2),t=run(s,near),good=topMatches(t).join('')
    const spin=spins.find(m=>topMatches(run(t,m)).join('')==='RB')
    return {stage:5,why:spin===undefined?'Two opposite sides match. One round makes two neighbors match.':'Two neighbors match. Hold them at the back and on the right.',moves:near+' '+(spin||'')+' '+sune,good}
   }
   if(best)return {stage:5,why:'All four edges match after a turn of the top.',moves:best}
   const spin=spins.find(m=>homeCorner(run(s,m),1,1))
   return {stage:6,why:spin===undefined?'No corner is in its place yet. Any side may be in front.':'One corner is in its place. Hold it at the front right.',moves:(spin||'')+" U R U' L' U R' U' L"}
  }
 }
 // Every corner is home. Twist one after another at the front right, and turn only the top between them.
 let t=s;const out=[]
 for(let k=0;k<4;k++){while(corner(t,1,1,1)[0]!=='U'){out.push("R' D' R D");t=run(t,"R' D' R D")}out.push('U');t=turn(t,'U')}
 return {stage:7,why:'Every corner is in its place, but some are twisted. Keep the same side in front.',moves:out.join(' ')}
}
// END CORE
globalThis.CUBE={places,spot,dirs,solved,run,turn,advise,isSolved,words,at,mid,corner,edge,petals}
})();
;(function(){
const {places,dirs,solved,run,turn,advise,isSolved,words}=globalThis.CUBE
const paint={U:['#f5d33c','Y'],D:['#ffffff','W'],F:['#3a9b58','G'],B:['#3f73c4','B'],R:['#ee8a35','O'],L:['#cf4437','R']}
const names={U:'top',D:'bottom',F:'front',B:'back',R:'right side',L:'left side'}
function face(q,s,x0,y0,back){
 const k=46,axis=q.n.findIndex(v=>v),spots=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
  const p=q.p.map((v,i)=>v+q.n[i]*.5);p[(axis+1)%3]+=a*.46;p[(axis+2)%3]+=b*.46
  const [x,y,z]=p,m=back?-1:1
  return [x0+k*.866*m*(x-z),y0+k*(.5*(x+z)-y)]
 }),c=[0,1].map(i=>spots.reduce((t,p)=>t+p[i],0)/4),[fill,letter]=paint[s]
 return '<path d="M'+spots.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z" fill="'+fill+'" stroke="#26282b" stroke-width="2.5" stroke-linejoin="round"/><text x="'+c[0].toFixed(1)+'" y="'+(c[1]+7).toFixed(1)+'" font-size="19" font-weight="600" text-anchor="middle" style="fill:'+(/[FBL]/.test(s)?'#fff':'#1d1f22')+'">'+letter+'</text>'
}
function show(id,s){
 let g=''
 places.forEach((q,i)=>{if('UFR'.includes(q.f))g+=face(q,s[i],155,180);else g+=face(q,s[i],465,180,true)})
 g+=svgTag(155,24,'top','muted','middle')+svgTag(40,300,'front','muted','middle')+svgTag(270,300,'right','muted','middle')
 g+=svgTag(465,344,'bottom','muted','middle')+svgTag(590,56,'left','muted','middle')+svgTag(345,56,'back','muted','middle')
 $(id).innerHTML=g
}
const said=m=>m[0]==='y'?'The whole cube turned in your hands.':'The '+names[m[0]]+' made a '+(m[1]==='2'?'half turn':'quarter turn '+(m[1]==="'"?'counterclockwise':'clockwise'))+', as seen when you look straight at it.'
const timers=new Set()
// Play turns one after another. With less motion they are done at once.
function play(moves,step,end){
 if(reduceMotion()){moves.forEach(step);end();return}
 let i=0;const go=()=>{if(i>=moves.length){end();return}step(moves[i++]);later=setTimeout(()=>{timers.delete(later);go()},moves.length>12?170:300);timers.add(later)}
 let later;go()
}
const halt=()=>{timers.forEach(clearTimeout);timers.clear()}
addEventListener('pagehide',halt)

// Letters
let learn=solved(),rounds=0,busy=false
const keys=['U',"U'",'R',"R'",'F',"F'",'L',"L'",'D',"D'",'B',"B'"]
const learnSay=t=>$('#cubeLearnRead').textContent=t
$('#cubeKeys').innerHTML=keys.map(m=>'<button type="button">'+m+'</button>').join('')
$$('#cubeKeys button').forEach((b,i)=>b.onclick=()=>{if(busy)return;learn=turn(learn,keys[i]);rounds=0;show('#cubeLearn',learn);learnSay(keys[i]+'. '+said(keys[i])+(isSolved(learn)?' Every side has one color.':''))})
$('#cubeRound').onclick=()=>{
 if(busy)return
 busy=true;rounds++
 play(words("R U R' U'"),m=>{learn=turn(learn,m);show('#cubeLearn',learn)},()=>{busy=false;learnSay('Round '+rounds+'. '+(isSolved(learn)?'The cube is solved again.':'The cube is mixed. '+places.filter((q,i)=>learn[i]===q.f).length+' of 54 stickers are where they were on the solved cube.'))})
}
$('#cubeReset').onclick=()=>{halt();busy=false;learn=solved();rounds=0;show('#cubeLearn',learn);learnSay('A solved cube with yellow on top and green in front.')}
$('#cubeReset').onclick()

// Practice
const stages=['Make a flower','Send the petals down','Bring in the white corners','Put in the four edges','Make a yellow cross','Match the cross with the sides','Carry the corners home','Twist the corners','Solved']
let cube,count=0,active=false
const tell=t=>$('#cubeRead').innerHTML=t
const idle=on=>{active=on;$('#cubeNext').disabled=on;$('#cubeStop').hidden=!on}
function mix(){
 halt();idle(false);cube=solved();count=0
 for(let k=0,last='';k<25;k++){let f;do f='UDFBRL'[Math.floor(Math.random()*6)];while(f===last);last=f;cube=turn(cube,f+['',"'",'2'][Math.floor(Math.random()*3)])}
 show('#cubePractice',cube);tell('<b>Mixed with 25 random turns.</b> Look for the white edges. Then press Place the next piece.')
}
$('#cubeMix').onclick=mix
$('#cubeStop').onclick=()=>{halt();idle(false);tell('<b>Stopped in the middle of a string.</b> The cube is mixed at this place. Press Place the next piece, and the page looks at it afresh.')}
$('#cubeNext').onclick=()=>{
 if(active)return
 const a=advise(cube)
 if(a.stage===8){tell('<b>Solved with '+count+' turns.</b> Mix the cube to begin again.');return}
 const list=words(a.moves),text='<b>'+stages[a.stage]+'.</b> '+esc(a.why)+' <code>'+esc(list.join(' '))+'</code>'
 idle(true);tell(text)
 play(list,m=>{cube=turn(cube,m);if(m[0]!=='y')count++;show('#cubePractice',cube)},()=>{idle(false);tell(text+' <br>'+(isSolved(cube)?'<b>The cube is solved</b> after '+count+' turns.':count+' turns so far. What comes next?'))})
}
mix()
askSeries('cubeCase',[
 ['The bottom is white, and the lowest row of each side matches its center. In the top layer you see a green and orange edge.',1,'An edge without yellow belongs in the middle layer. Match its front sticker with a center and send it left or right.',['Make the yellow cross','Put the edge into the middle layer','Twist the corners']],
 ['Two layers are finished. On top, yellow edges make a line from the front to the back.',2,'The string for the cross expects a line from left to right. Turn the top by a quarter turn, or turn the cube.',["Do F R U R' U' F' at once",'Go on to the corners','Turn the line so that it lies from left to right']],
 ['All four top edges match the sides. No corner is between its three centers.',0,'With no corner at home, do the string once from any side. After that, one corner is home and you can hold it at the front right.',["Do U R U' L' U R' U' L from any side",'Take the cube apart','Go back to the white corners']],
 ['You are twisting corners. The first shows yellow on top, and the lower layers are mixed.',1,'The mixed layers are part of the plan. Bring the next twisted corner to the front right with turns of the top only.',['Repair the lower layers first','Turn only the top to bring the next corner','Turn the whole cube to the next corner']],
 ['Everything is solved except one corner, which is twisted in its place.',2,'Turns always twist corners in combinations that cancel out. A single twisted corner means that a piece was turned by hand.',["Repeat R' D' R D until it fits",'Begin again','Take the corner out and set it right']]
],[],'Choose an answer.')
})();

// Welcome adds the cannon, suggestions, carousel controls and a map picker.
// Kilometers, seconds. The tower is invented, 640 km high, and there is no air.
const earthPull=398600,earthRadius=6371,towerTop=7011
function shotPath(speed){
 const step=10,points=[[0,towerTop]]
 let x=0,y=towerTop,u=speed,v=0,time=0,swept=0,direction=Math.PI/2
 const pull=()=>{const r=Math.hypot(x,y),k=-earthPull/r**3*step/2;u+=k*x;v+=k*y}
 const energy=speed*speed/2-earthPull/towerTop,axis=-earthPull/(2*energy)
 while(points.length<3000){
  pull();x+=u*step;y+=v*step;pull();time+=step
  const now=Math.atan2(y,x);swept+=(direction-now+3*Math.PI)%(2*Math.PI)-Math.PI;direction=now
  points.push([x,y])
  const r=Math.hypot(x,y)
  if(r<earthRadius)return {kind:'lands',points,km:swept*earthRadius,minutes:time/60}
  if(swept>=2*Math.PI||r>60000)break
 }
 return energy>=0?{kind:'escapes',points}:{kind:'orbits',points,minutes:2*Math.PI*Math.sqrt(axis**3/earthPull)/60,far:Math.max(towerTop,2*axis-towerTop)-earthRadius}
}
function shotText(shot){
 const hours=shot.minutes/60
 if(shot.kind==='lands')return '<b>It lands '+commas(shot.km)+' km away</b> after '+Math.round(shot.minutes)+' minutes. The round Earth curves away beneath the ball, but the ball falls faster than that.'
 if(shot.kind==='orbits')return '<b>It misses the ground and comes back after '+(hours<3?Math.round(shot.minutes)+' minutes':round(hours,1)+' hours')+'.</b> The ball falls the whole time, and the Earth curves away just as fast. That is an orbit.'
 return '<b>It never comes back.</b> The Earth still pulls on the ball and slows it, but can no longer turn it around.'
}
const shotLine=points=>points.map(([x,y])=>(320+x/62).toFixed(1)+','+(170-y/62).toFixed(1)).join(' ')
let shotSpeed=5,shotFrame=0,oldShots=[]
function fireShot(){
 if(shotFrame)cancelAnimationFrame(shotFrame)
 const shot=shotPath(shotSpeed),n=shot.points.length,length=shot.kind==='lands'?1500:3000
 $('#tryTrails').innerHTML=oldShots.map(line=>'<polyline points="'+line+'"/>').join('')
 oldShots=[...oldShots,shotLine(shot.points)].slice(-6)
 const show=k=>{
  const [x,y]=shot.points[k]
  $('#tryPath').setAttribute('points',shotLine(shot.points.slice(0,k+1)))
  $('#tryBall').setAttribute('transform','translate('+(320+x/62).toFixed(1)+' '+(170-y/62).toFixed(1)+')')
 }
 const finish=()=>{shotFrame=0;show(n-1);$('#tryRead').innerHTML=shotText(shot)}
 if(reduceMotion())return finish()
 $('#tryRead').textContent='The ball is falling …'
 let start
 const move=now=>{
  start??=now
  const t=(now-start)/length
  if(t>=1)return finish()
  show(Math.floor(t*(n-1)));shotFrame=requestAnimationFrame(move)
 }
 shotFrame=requestAnimationFrame(move)
}
sliders('#tryVars',[['Speed of the ball (km/s)',3,12,.1,5]],v=>{shotSpeed=v})
$('#tryFire').onclick=fireShot
$('#tryClear').onclick=()=>{
 if(shotFrame)cancelAnimationFrame(shotFrame)
 shotFrame=0;oldShots=[]
 $('#tryTrails').innerHTML='';$('#tryPath').setAttribute('points','');$('#tryBall').setAttribute('transform','translate(320 56.9)')
 $('#tryRead').textContent='The sky is clear again. Choose a speed and fire.'
}
$('#tryLab').hidden=false

// Suggestions. Pages the reader opened lately and the last three suggestions wait their turn.
const blurbs=__BLURBS__
const wishes=[['Understand something','lesson'],['Make something','tutorial'],['Follow a true story','case'],['Anything','']]
const spans=[['Any length',0,1e9],['Up to 30 minutes',0,30],['Up to an hour',0,60],['An afternoon',60,240]]
// Case studies are all short, and a tutorial says how long the work takes, so the time counts only for lessons and for anything.
let wish=0,span=0,lastShown=[]
const suits=p=>(!wishes[wish][1]||p.kind===wishes[wish][1])&&(wish===1||wish===2||!span||p.kind!=='tutorial'&&p.minutes>spans[span][1]&&p.minutes<=spans[span][2])
function suggest(){
 const all=destinations.filter(suits),seen=new Set([...lastShown,...recentPages().map(p=>p.id)])
 const fresh=all.filter(p=>!seen.has(p.id)),pool=fresh.length>2?fresh:all.slice()
 const three=[]
 while(three.length<3&&pool.length)three.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 lastShown=three.map(p=>p.id)
 $('#pickList').innerHTML=three.map((p,i)=>'<li style="--turn:'+i*90+'ms"><a href="'+esc(p.url)+'"><b>'+esc(p.category)+'</b><strong>'+esc(p.name)+'</strong><span>'+esc(blurbs[p.id]||p.topic)+'</span><small>'+esc((p.time||p.length).split(' · ')[0])+'</small></a></li>').join('')
 $('#pickSaid').textContent=three.length+(three.length===1?' suggestion':' suggestions')+' from '+all.length+' that fit'
 return three
}
bank('#pickWish',wishes.map(w=>w[0]),i=>{wish=i;$('#pickTime').hidden=i===1||i===2;suggest()})
bank('#pickSpan',spans.map(s=>s[0]),i=>{span=i;suggest()})
$('#pickMore').onclick=suggest
$('#pickBox').hidden=false
if($('#pickJump'))$('#pickJump').hidden=false

// Newly updated. The row scrolls with a finger, a wheel or the arrow keys. The buttons turn it by as many cards as fit.
if($('#freshRow')?.addEventListener){
 const row=$('#freshRow'),cards=$$('#freshRow .titleCard'),cells=$$('#freshRow .freshCell')
 const step=()=>cells.length>1?cells[1].offsetLeft-cells[0].offsetLeft:row.clientWidth
 const fits=()=>Math.max(1,cells.filter(cell=>cell.offsetLeft-cells[0].offsetLeft+cell.offsetWidth<=row.clientWidth+1).length)
 const last=()=>row.scrollWidth-row.clientWidth
 const place=()=>{
  const n=Math.min(fits(),cards.length),end=row.scrollLeft>=last()-4,at=end?cards.length-n:Math.min(cards.length-n,Math.round(row.scrollLeft/step()))
  const text=(n>1?at+1+'–'+(at+n):at+1)+' of '+cards.length
  if($('#freshPlace').textContent!==text)$('#freshPlace').textContent=text
  $('#freshBack').disabled=row.scrollLeft<4;$('#freshNext').disabled=end
  $('#freshRail').style.setProperty('--seen',((at+n)/cards.length).toFixed(3))
 }
 const turn=left=>row.scrollTo({left,behavior:reduceMotion()?'auto':'smooth'})
 const move=way=>turn((Math.round(row.scrollLeft/step())+way*fits())*step())
 $('#freshBack').onclick=()=>move(-1);$('#freshNext').onclick=()=>move(1)
 row.addEventListener('scroll',place,{passive:true})
 row.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return
  e.preventDefault()
  if(e.target===row)return turn(e.key==='Home'?0:e.key==='End'?last():(Math.round(row.scrollLeft/step())+(e.key==='ArrowRight'?1:-1))*step())
  const at=cards.indexOf(e.target),to=e.key==='Home'?0:e.key==='End'?cards.length-1:Math.max(0,Math.min(cards.length-1,at+(e.key==='ArrowRight'?1:-1)))
  cards[to].focus({preventScroll:true});turn(to*step())
 })
 addEventListener('resize',place)
 $('#freshTurn').hidden=false
 place()
}
// One way through each map. The first map appears first, and its line is drawn when it comes into view.
if($('#routes')?.addEventListener){
 const all=$$('.route')
 const show=k=>all.forEach((el,i)=>{el.hidden=i!==k;el.classList.toggle('drawn',i===k)})
 bank('#routePick',all.map(el=>el.dataset.name),show)
 $('#routePick').hidden=false
 all.forEach((el,i)=>{el.hidden=i!==0;el.classList.remove('drawn')})
 if(typeof IntersectionObserver==='function'){
  const seen=new IntersectionObserver(list=>{if(list.some(e=>e.isIntersecting)){seen.disconnect();all.find(el=>!el.hidden).classList.add('drawn')}},{threshold:.3})
  seen.observe($('#routeList'))
 }
}

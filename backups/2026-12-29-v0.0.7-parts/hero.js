// The opening. One lens travels through the seven pictures of the story, from the Moon to a molecule, and rests at each.
// Its drawings have ids of their own, so their gradients stay apart from the story and the print gallery.
// The middle and half the width of the view on each picture.
const heroViews=[[0,85,480],[-61,35,415],[0,0,405],[0,0,405],[0,0,405],[0,0,405],[0,0,405]]
const heroGlows=['#5b5fae','#2f7fc4','#2a9bb0','#3aa79a','#2c8be8','#4fa66a','#3a62c8']
const heroRest=6200,heroSmooth=t=>t*t*(3-2*t)
function heroView(at){
 const i=Math.min(heroViews.length-2,Math.floor(at)),t=heroSmooth(at-i)
 return heroViews[i].map((v,k)=>v+(heroViews[i+1][k]-v)*t)
}
// Milliseconds from one stop to another. The way back from the molecule passes every picture, slowly enough not to flicker.
const heroTime=way=>1500+800*Math.abs(way)
// Where the Moon or the drop is on the tilted orbit. depth is above zero on the near side.
function heroOrbit(turn){
 const x=318*Math.cos(turn),y=104*Math.sin(turn),tilt=-24*Math.PI/180
 return {x:x*Math.cos(tilt)-y*Math.sin(tilt),y:x*Math.sin(tilt)+y*Math.cos(tilt),depth:Math.sin(turn)}
}
function bindPreview(steps){
 const dial=$('#atlasRange'),lens=$('#atlasLens'),jump=$('#atlasLink'),play=$('#atlasPlay'),hero=$('#atlas'),ring=$('#atlasRing'),wait=$('#atlasWait'),canvas=$('#atlasStars')
 const last=steps.length-1,asks=$$('#atlasAsk .atAsk'),sizes=$$('#atlasRing .atSize')
 const still=()=>reduceMotion()||typeof requestAnimationFrame!=='function'
 lens.innerHTML='<g id="atlasCamera">'+steps.map((_,i)=>'<clipPath id="atlasClip'+i+'"><circle r="'+zoomReach+'"/></clipPath><g class="atScene"><g clip-path="url(#atlasClip'+i+')">'+zoomScene(i,'atlas'+i)+'</g>'+(i?'<circle r="'+zoomReach+'" class="zmRim"/>':'')+'</g>').join('')+'</g>'
 const camera=$('#atlasCamera'),layers=$$('#atlasLens .atScene').map(el=>({el,movers:Array.from(el.querySelectorAll('[data-move]'),m=>[m,...m.dataset.move.split(',').map(Number)])}))
 const moon=$('#atlasMoon'),drop=$('#atlasDrop'),near=$('#atlasBefore'),far=$('#atlasBehind')
 let at=0,stop=0,dive=null,playing=true,tour=true,rested=2600,clock=0,then=0,frame=0,inView=true,held=false,speed=0,lean=[0,0],aim=[0,0],size=[0,0,0,0]
 // Stars lie on rays from the middle of the lens. A journey inward carries them outward.
 const stars=Array.from({length:190},(_,i)=>({turn:2*Math.PI*zoomChance(i+5),far:zoomChance(i+305),bright:.3+.7*zoomChance(i+605),r:.6+1.3*zoomChance(i+905)**3}))
 const measure=()=>{
  if(!hero.offsetWidth)return
  const dpr=Math.min(1.5,window.devicePixelRatio||1),box=hero.getBoundingClientRect(),eye=lens.getBoundingClientRect()
  size=[box.width,box.height,eye.left-box.left+eye.width/2,eye.top-box.top+eye.height/2]
  canvas.width=box.width*dpr;canvas.height=box.height*dpr
  canvas.getContext('2d').setTransform(dpr,0,0,dpr,0,0)
 }
 const sky=()=>{
  const [w,h,x,y]=size
  if(!w)return
  const pen=canvas.getContext('2d'),reach=Math.hypot(Math.max(x,w-x),Math.max(y,h-y)),low=Math.log(90),span=Math.log(reach)-low
  pen.clearRect(0,0,w,h);pen.lineCap='round';pen.strokeStyle='#fff6dc'
  for(const s of stars){
   const u=(((s.far+at*.42+clock*.0000045)%1)+1)%1,r=Math.exp(low+span*u),tail=Math.max(.5,Math.min(70,r*Math.abs(speed)*130))
   const c=Math.cos(s.turn),d=Math.sin(s.turn),px=x+c*r+lean[0]*u*14,py=y+d*r+lean[1]*u*14
   pen.globalAlpha=s.bright*Math.min(1,u*5,(1-u)*7)*(.8+.2*Math.sin(clock*.0012+s.turn*9))
   pen.lineWidth=s.r*(.7+u);pen.beginPath();pen.moveTo(px,py);pen.lineTo(px+c*tail,py+d*tail);pen.stroke()
  }
  pen.globalAlpha=1
 }
 const paint=()=>{
  const [cx,cy,half]=heroView(at),sway=still()?0:.22*Math.sin(clock*.00055)
  camera.setAttribute('transform','scale('+(400/half).toFixed(4)+') translate('+(-cx).toFixed(2)+' '+(-cy).toFixed(2)+')')
  layers.forEach(({el,movers},i)=>{
   const scale=zoomSize(at,i)
   el.style.display=scale?'':'none'
   if(!scale)return
   el.setAttribute('transform','scale('+scale.toFixed(5)+')')
   for(const [m,x,y,turn] of movers){const k=at-i+sway;m.setAttribute('transform','translate('+(x*k).toFixed(2)+' '+(y*k).toFixed(2)+') rotate('+(turn*k).toFixed(2)+')')}
  })
  ring.setAttribute('transform','rotate('+(40*at).toFixed(2)+')')
  sizes.forEach((el,i)=>{el.style.opacity=Math.max(0,1-Math.abs(at-i)*.42).toFixed(2);el.classList.toggle('on',Math.abs(at-i)<.5)})
  for(const [el,start,grow] of [[moon,3.5,1],[drop,.36,1.5]]){
   const p=heroOrbit(start+clock*.00017+at*.5),home=p.depth>0?near:far
   if(el.parentNode!==home&&home.append)home.append(el)
   el.setAttribute('transform','translate('+(p.x+lean[0]*9).toFixed(1)+' '+(p.y+lean[1]*9).toFixed(1)+') scale('+(grow*(1+.24*p.depth)).toFixed(3)+')')
  }
  wait.style.setProperty('--wait',tour&&playing&&!still()&&!dive?Math.min(1,rested/heroRest).toFixed(3):'0')
  sky()
 }
 const wake=()=>{if(!frame&&inView&&!still()){then=0;frame=requestAnimationFrame(tick)}}
 function tick(now){
  frame=0
  const step=then?Math.min(50,now-then):16,was=at
  then=now
  if(dive){
   dive.spent+=step
   const t=Math.min(1,dive.spent/dive.time)
   at=dive.from+(dive.to-dive.from)*heroSmooth(t)
   if(t===1)dive=null
  }
  speed=(at-was)/step
  if(playing){
   clock+=step
   lean=lean.map((v,k)=>v+(aim[k]-v)*.06)
   if(tour&&!dive&&!held){rested+=step;if(rested>heroRest)show(stop<last?stop+1:0)}
  }
  paint()
  if(inView&&!still()&&(playing||dive))frame=requestAnimationFrame(tick)
 }
 const show=i=>{
  stop=i;rested=0;dial.value=String(i)
  const step=steps[i],title=step.querySelector('h3').textContent,far=step.querySelector('.zmSize').textContent
  dial.setAttribute('aria-valuetext',title+', '+far)
  jump.textContent=title+' ↘'
  jump.setAttribute('aria-label','Start at '+title+', '+far)
  jump.href='#'+step.id
  asks.forEach((el,k)=>el.classList.toggle('on',k===i))
  $('#atlasGlow').style.color=heroGlows[i]
  $('#atlasPrev').disabled=i===0
  $('#atlasNext').disabled=i===last
  if(still()){at=i;dive=null;speed=0;paint()}
  else if(at!==i){dive={from:at,to:i,spent:0,time:heroTime(i-at)};wake()}
 }
 // A reader who chooses a stop keeps it. The play button starts the tour again.
 const choose=i=>{tour=false;jump.setAttribute('aria-live','polite');show(Math.max(0,Math.min(last,i)))}
 dial.oninput=()=>choose(Number(dial.value))
 $('#atlasPrev').onclick=()=>choose(stop-1)
 $('#atlasNext').onclick=()=>choose(stop+1)
 lens.onclick=()=>choose(stop<last?stop+1:0)
 play.onclick=()=>{
  playing=!playing
  if(playing){tour=true;rested=heroRest*.7;jump.setAttribute('aria-live','off')}
  play.setAttribute('aria-label',playing?'Pause the animation':'Play the animation')
  hero.classList.toggle('atStopped',!playing)
  paint();wake()
 }
 for(const el of [$('#atlasAsk'),jump]){
  el.onpointerenter=()=>{held=true}
  el.onpointerleave=()=>{held=false}
  if(el.addEventListener){el.addEventListener('focusin',()=>{held=true});el.addEventListener('focusout',()=>{held=false})}
 }
 hero.onpointermove=e=>{if(e.pointerType==='mouse')aim=[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1]}
 const settle=()=>{play.hidden=still();if(still()){at=stop;dive=null;speed=0}measure();paint();wake()}
 show(0)
 $('.atlasDial').hidden=false
 settle()
 addEventListener('resize',settle)
 if(typeof MutationObserver==='function')new MutationObserver(settle).observe(body,{attributes:true,attributeFilter:['class']})
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>{measure();sky()}).observe(hero)
 if(typeof IntersectionObserver==='function')new IntersectionObserver(all=>{inView=all[all.length-1].isIntersecting;wake()}).observe(hero)
}
if(zmSteps.length&&$('#atlasRange'))bindPreview(zmSteps.filter(el=>el.id))

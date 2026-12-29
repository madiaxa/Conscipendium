'use strict';
;(function(){
let timers=[]
function later(fn,ms){timers.push(setTimeout(fn,ms))}
function halt(){timers.forEach(clearTimeout);timers=[]}
let frame=0,due=0,watcher
function leave(){halt();if(frame)cancelAnimationFrame(frame);if(due)cancelAnimationFrame(due);frame=due=0;watcher?.disconnect()}
addEventListener('pagehide',leave)

// The logo. Every ring has two ends, and every end is a petal.
const petals=(rings,width)=>width>=23?0:2*rings
function drawRings(rings,width,show){
 let s=''
 for(let i=0;i<rings;i++)s+='<g transform="rotate('+round(180*i/rings,3).replace('−','-')+')"><ellipse rx="'+width+'" ry="23" pathLength="1" style="animation-delay:'+Math.round(700*i/rings)+'ms"/></g>'
 if(show&&petals(rings,width))for(let i=0;i<2*rings;i++){
  const a=Math.PI*i/rings
  s+='<circle cx="'+(26*Math.sin(a)).toFixed(2)+'" cy="'+(-26*Math.cos(a)).toFixed(2)+'" r="1.1" style="animation-delay:'+Math.round(900+1100*i/(2*rings))+'ms"/>'
 }
 const svg=$('#abRings')
 svg.setAttribute('class',show==='still'?'':'abDraw')
 svg.setAttribute('stroke-width',String(Math.max(.5,Math.min(2.1,14/rings))))
 svg.setAttribute('aria-label',rings+(rings===1?' ring':' rings')+' around one center, '+petals(rings,width)+' petals')
 svg.innerHTML=s
}
function describe(rings,width){
 const n=petals(rings,width)
 return n?rings+(rings===1?' ring':' rings')+', '+n+' petals.'+(rings===1?' Even one ring has two ends.':''):'No petals at all. The rings are now circles, and turning a circle changes nothing.'
}
function play(){
 $('#abAsk').innerHTML='Now it is yours. Move the sliders and see what survives.'
 sliders('#abPlay',[['Rings',1,24,1,9],['Width of a ring',2,23,1,9]],(rings,width)=>{
  if(rings===9&&width===9&&!touched)return
  touched=true;drawRings(rings,width,'still');$('#abSay').textContent=describe(rings,width)
 })
}
let touched=false
const guesses=[9,12,18,27]
function guess(i){
 if(touched){touched=false}
 drawRings(9,9,true)
 $('#abSay').innerHTML='<b>'+(guesses[i]===18?'Yes, 18.':'It is 18.')+'</b> '+(guesses[i]===9?'You counted one petal for each ring, but a ring has two ends.':guesses[i]===12?'That is the logo with six rings. Three more rings add six more petals.':guesses[i]===27?'That would be three petals a ring, and a ring has only two ends.':'A ring has two ends, and each end makes a petal.')+' Count the dots to check.'
 play()
}
drawRings(6,9,false)
bank('#abGuess',guesses.map(String),guess,-1)

// The petals behind the opening lines open once. After that they turn a little with the pointer and the scroll.
$('#abRose').innerHTML='<g>'+[['outer',196],['inner',140],['line',92]].map(([name,size])=>'<g class="'+name+'">'+Array.from({length:6},(_,i)=>'<g transform="rotate('+30*i+')"><ellipse rx="'+(size*.39).toFixed(1)+'" ry="'+size+'" style="--i:'+i+'"/></g>').join('')+'</g>').join('')+'<circle r="17"/></g>'
let lean=0
const turnRose=()=>{
 const still=reduceMotion(),far=Math.min(scrollY,900)
 $('#abRose').style.rotate=still?'':(lean+far*.14).toFixed(1)+'deg'
 $('#abRose').style.scale=still?'':(1+far/1500).toFixed(3)
}
addEventListener('pointermove',e=>{if(scrollY<700){lean=(e.clientX/innerWidth-.5)*50;turnRose()}},{passive:true})
addEventListener('scroll',turnRose,{passive:true})

// The library, one dot for each lesson.
const lessons=library.filter(p=>p.kind==='lesson'),limits=[0,30,45,60]
let limit=0,chosen=-1
const fits=i=>!limit||lessons[i].minutes<=limit
const dots=()=>$$('#abDots button')
// The newest lessons wear a ring. The builder names them.
const fresh=new Set(($('#abDots').dataset?.fresh||'').split(' '))
$('#abDots').innerHTML=lessons.map((p,i)=>'<button type="button" tabindex="'+(i?-1:0)+'" aria-label="'+esc(p.name).replaceAll('"','&quot;')+(fresh.has(p.id)?', new':'')+'"'+(fresh.has(p.id)?' class="fresh"':'')+' style="--turn:'+i%40*9+'ms"></button>').join('')
function pick(i,final=true){
 chosen=i
 dots().forEach((b,k)=>{b.classList.toggle('on',k===i);b.classList.toggle('land',final&&k===i);b.tabIndex=k===i?0:-1})
 const p=lessons[i],box=$('#abName')
 box.setAttribute('aria-busy',String(!final))
 box.innerHTML='<b>'+(final?'<a href="'+p.url+'">'+esc(p.name)+'</a>':esc(p.name))+'</b><small>'+esc(p.category)+' · '+esc(p.length.split(' · ')[0])+'</small>'
}
function luck(){
 halt()
 const pool=lessons.map((_,i)=>i).filter(i=>fits(i)&&i!==chosen)
 const any=()=>pool[Math.floor(Math.random()*pool.length)]
 if(reduceMotion()){pick(any());return}
 let wait=0
 for(let k=0;k<16;k++){later(()=>pick(any(),k===15),wait);wait+=35+k*k*1.1}
}
$('#abLuck').onclick=luck
dots().forEach((b,i)=>{
 b.onclick=()=>{halt();pick(i)}
 b.onkeydown=e=>{
  const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
  if(!step)return
  e.preventDefault();halt()
  let k=i
  do k=(k+step+lessons.length)%lessons.length;while(!fits(k))
  pick(k);dots()[k].focus()
 }
})
bank('#abTime',['Any length','30 minutes','45 minutes','An hour'],i=>{
 halt();limit=limits[i]
 dots().forEach((b,k)=>{b.disabled=!fits(k);b.tabIndex=-1})
 if(chosen<0||!fits(chosen)){chosen=-1;const n=lessons.filter((_,k)=>fits(k)).length;$('#abName').textContent=limit?n+' lessons fit. Touch a dot, or try your luck.':'Touch a dot to see its name.';dots().forEach(b=>b.classList.remove('on','land'))}
 const first=chosen>=0?chosen:lessons.findIndex((_,k)=>fits(k)),el=dots()[first]
 if(el)el.tabIndex=0
})

// The dots move to new places when the reader sorts them. Each arrangement is a list of [label, lesson numbers].
const every=lessons.map((_,i)=>i)
const arrangements=[
 ['Mixed',()=>[['',every]]],
 ['By subject',()=>Object.entries(subjects).sort((a,b)=>a[1].localeCompare(b[1])).map(([key,name])=>[name,every.filter(i=>lessons[i].cats[0]===key)])],
 ['By length',()=>[['Up to 30 minutes',0,30],['Up to an hour',30,60],['Up to 2 hours',60,120],['Longer',120,1e6]].map(([name,a,b])=>[name,every.filter(i=>lessons[i].minutes>a&&lessons[i].minutes<=b)])]
]
let sorting=0
function arrange(){
 const box=$('#abDots'),width=box.clientWidth||600,cell=33,groups=arrangements[sorting][1]().filter(g=>g[1].length)
 const cols=sorting===0?1:width>680?3:width>430?2:1,gap=26,wide=(width-gap*(cols-1))/cols,across=Math.max(1,Math.floor(wide/cell)),tops=Array(cols).fill(0),list=dots()
 let names=''
 for(const [name,members] of groups){
  const c=tops.indexOf(Math.min(...tops)),x=c*(wide+gap)
  if(name)names+='<span style="translate:'+x.toFixed(0)+'px '+tops[c]+'px;max-width:'+wide.toFixed(0)+'px">'+esc(name)+' <b>'+members.length+'</b></span>'
  const y=tops[c]+(name?27:0)
  members.forEach((i,k)=>{list[i].style.translate=(x+k%across*cell).toFixed(1)+'px '+(y+Math.floor(k/across)*cell)+'px'})
  tops[c]=y+Math.ceil(members.length/across)*cell+(name?18:0)
 }
 $('#abDotNames').innerHTML=names
 box.style.height=Math.max(...tops)+'px'
}
bank('#abSort',arrangements.map(a=>a[0]),i=>{sorting=i;arrange()})
addEventListener('resize',arrange)

// Cards that turn over. Without this script both sides are visible.
$('#abCards').classList.add('abLive')
$$('#abCards button').forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))})

// The story of one drop. scene(p) draws a whole picture for a position p, from 0 at the first step to 7 at the last, so the reader can scroll both ways.
const clampTo=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const mix=(a,b,t)=>a+(b-a)*t
const during=(p,a,b)=>{const t=clampTo((p-a)/(b-a));return t*t*(3-2*t)}
// Follow a list of [position, value, value, ...] rows and blend between neighbors.
function track(rows,p){
 let i=0
 while(i<rows.length-2&&p>rows[i+1][0])i++
 const a=rows[i],b=rows[i+1],t=during(p,a[0],b[0])
 return a.slice(1).map((v,k)=>mix(v,b[k+1],t))
}
const tone=(rows,p)=>'rgb('+track(rows.map(([at,hex])=>[at,...[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16))]),p).map(Math.round)+')'
const n1=x=>(+x).toFixed(1)
// Numbers between 0 and 1 that look random but are the same on every visit.
const chance=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)}
const skyTop=[[0,'#e8735a'],[1,'#3f9cc4'],[2,'#5b86a0'],[3,'#4aa3cc'],[4,'#e0643f'],[5,'#27305c'],[6,'#111735'],[7,'#0b1026']]
const skyLow=[[0,'#ffdc9c'],[1,'#c9ecea'],[2,'#b9cdd3'],[3,'#d3f0e4'],[4,'#ffd488'],[5,'#a5647a'],[6,'#33315f'],[7,'#141b3c']]
// The path of the drop through the world: sea, air, cloud, ridge, river, wheel, town and rocket.
const dropPath=[[0,330,452],[.45,340,440],[1.15,430,150],[2,1430,150],[2.45,1500,268],[3,1400,398],[3.6,1290,444],[4,1168,470],[4.5,1060,470],[5,866,392],[5.6,1040,405],[6,1040,150],[6.6,1040,-900]]
// The camera: center x, center y and magnification.
const camera=[[0,360,300,1],[1,470,270,1],[2,1440,270,1.02],[3,1385,345,1.5],[4,1165,400,2],[5,868,385,2.5],[6,1040,210,1.05],[7,1040,-1000,.8]]
const homes=[[690,60,52],[744,46,78],[784,64,58],[842,54,112],[902,60,66],[956,42,44]]
const range1=n=>Array.from({length:n},(_,i)=>i)

function scene(p,id,w=900,h=560){
 const night=during(p,4.2,5.4),space=during(p,6.15,6.85),focus=w>700?.68:.5
 const [cx,cy,zoom]=track(camera,p)
 const rect=(x,y,a,b,fill,more='')=>'<rect x="'+n1(x)+'" y="'+n1(y)+'" width="'+n1(a)+'" height="'+n1(b)+'" fill="'+fill+'"'+more+'/>'
 const dot=(x,y,r,fill,o=1)=>'<circle cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+n1(r)+'" fill="'+fill+'" opacity="'+o.toFixed(2)+'"/>'
 const shape=(d,fill,more='')=>'<path d="'+d+'" fill="'+fill+'"'+more+'/>'
 let s='<defs><linearGradient id="'+id+'Sky" x2="0" y2="1"><stop stop-color="'+tone(skyTop,p)+'"/><stop offset=".85" stop-color="'+tone(skyLow,p)+'"/></linearGradient><linearGradient id="'+id+'Sea" x2="0" y2="1"><stop stop-color="#3f8fa8"/><stop offset="1" stop-color="#173f5c"/></linearGradient><linearGradient id="'+id+'Rock" x2="0" y2="1"><stop stop-color="#7d7a80"/><stop offset="1" stop-color="#5a6f5c"/></linearGradient><radialGradient id="'+id+'Glow"><stop stop-color="#fff0b8" stop-opacity=".85"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></radialGradient></defs>'
 s+=rect(0,0,w,h,'url(#'+id+'Sky)')
 if(night>0)s+='<g opacity="'+n1(night)+'">'+range1(90).map(i=>dot(chance(i)*w,chance(i+200)*h*(.7+.3*space),.7+1.5*chance(i+400),'#fff6dc',.35+.65*chance(i+600))).join('')+'</g>'
 // The sun crosses the sky once and the Moon follows it.
 const day=p/5,sunX=mix(w*.12,w*.96,day),sunY=h*(.62-1.75*day*(1-day))+night*220
 if(p<5.4)s+=dot(sunX,sunY,120,'url(#'+id+'Glow)')+dot(sunX,sunY,34,tone([[0,'#ffd98f'],[2,'#fff3cb'],[4,'#ff9d5c'],[5,'#f0644a']],p))
 if(night>0)s+=dot(w*.84,h*(.5-.3*night),26,'#f6ecd2',night*(1-space))+dot(w*.84-10,h*(.5-.3*night)-6,22,tone(skyTop,p),night*(1-space))
 const world=(depth,body)=>'<g transform="translate('+n1(w*focus)+' '+n1(h*(w>500?.54:.44))+') scale('+mix(1,zoom,depth).toFixed(3)+') translate('+n1(-mix(900,cx,depth))+' '+n1(-mix(300,cy,depth))+')">'+body+'</g>'
 if(space<1){
  const dark=(day,late)=>tone([[0,day],[4,day],[5.2,late]],p)
  const wave=(y,size,shift)=>{let d='M-900 '+y;for(let x=-900;x<620;x+=40)d+='q20 '+((x/40+shift)%2?size:-size)+' 40 0';return d}
  let far=shape('M-600 470 0 360 200 300 340 380 520 270 700 390 860 310 1050 400 1240 260 1420 350 1600 250 1800 380 2000 300 2500 470V900H-600Z',tone([[0,'#c9828a'],[1,'#8fb9cb'],[3,'#8fbccb'],[4,'#d98a72'],[5.2,'#3a3c66']],p))
  far+=shape('M-600 480Q-420 380-260 424T60 372 330 432 620 366 900 420 1180 352 1500 410 1800 356 2100 420 2500 380V900H-600Z',tone([[0,'#8d5f7c'],[1,'#5f97a6'],[3,'#639c9f'],[4,'#a45f66'],[5.2,'#2c2f58']],p))
  // Birds cross in the morning, and long clouds slide past more slowly than the land.
  if(p<4.6)far+='<g opacity="'+(1-during(p,3.9,4.6)).toFixed(2)+'"><g fill="#fffaf0" opacity=".8">'+[[120,120,1],[620,70,.7],[1010,150,1.1],[1480,60,.8]].map(([x,y,k])=>'<path transform="translate('+n1(x+p*46)+' '+y+') scale('+k+')" d="M0 26Q6 6 34 10 52-14 84 0 116-10 128 12 158 8 160 26Z"/>').join('')+'</g><g fill="none" stroke="#33304f" stroke-width="3" stroke-linecap="round">'+[[470,190],[510,170],[540,206],[590,184]].map(([x,y],i)=>'<path d="M'+n1(x+p*150)+' '+n1(y-p*18+5*Math.sin(p*9+i))+'q8-'+n1(9+4*Math.sin(p*26+i))+' 15 0 8-'+n1(9+4*Math.sin(p*26+i))+' 15 0"/>').join('')+'</g></g>'
  let g=''
  // Mountain, with layers of rock that show once the river begins to cut.
  g+=shape('M1230 446 1330 330 1400 296 1470 205 1530 170 1585 92 1650 150 1700 214 1790 300 1880 388 2010 446Z',dark('#7c7f8c','#35345a'))
  g+=shape('M1230 446 1330 330 1400 296 1470 205 1530 170 1585 92 1580 210 1530 300 1560 380 1520 446Z',dark('#6c9460','#2c4250'))
  g+=shape('M1548 146 1585 92 1650 150 1628 176 1606 158 1588 184 1568 156Z','#f7f4ec')
  if(p>2.3&&p<4.6){
   const o=during(p,2.3,2.9)*(1-during(p,3.9,4.5))
   g+='<g opacity="'+o.toFixed(2)+'" fill="none" stroke="#e9c79a" stroke-width="7" stroke-linecap="round">'+[0,1,2,3].map(i=>'<path opacity="'+(.9-.16*i)+'" d="M'+(1300+i*14)+' '+(420-i*30)+'q90 '+(-34+i*3)+' 150 '+(-8+i*2)+'"/>').join('')+'</g>'
  }
  // Rain falls on the side that faces the wind.
  const rain=during(p,1.6,2)*(1-during(p,2.55,3))
  if(rain>0)g+='<g stroke="#e4f3fa" stroke-width="2.4" stroke-linecap="round" opacity="'+rain.toFixed(2)+'">'+range1(46).map(i=>{const x=1330+190*chance(i+31),fall=(chance(i+77)+p*3.1)%1,y=172+fall*170;return '<path d="M'+n1(x)+' '+n1(y)+'l-5 15"/>'}).join('')+'</g>'
  // Sea, land and river.
  g+=shape(wave(452,5,Math.floor(p*2)%2)+'V1100H-900Z','url(#'+id+'Sea)')+'<path d="'+wave(478,4,1)+'M-900 506'+wave(506,4,0).slice(wave(506,4,0).indexOf('q'))+'" fill="none" stroke="#bfe2e2" stroke-width="2" opacity="'+(.55-.35*night).toFixed(2)+'"/>'
  if(p<2)g+='<g stroke="#fff1c4" stroke-width="3" stroke-linecap="round" opacity="'+(.8*(1-during(p,1,2))).toFixed(2)+'">'+range1(16).map(i=>'<path d="M'+n1(90+i*13+30*chance(i))+' '+(462+7*(i%8))+'h'+n1(12+22*chance(i+9))+'"/>').join('')+'</g>'
  g+=shape('M540 474 640 436 1240 436 1300 420 1520 440 2010 440 2900 440V1100H420L470 560Z',dark('#7fa36b','#2e4a4b'))
  g+=shape('M546 466 640 436 716 440 600 520 480 640 420 1000 380 1000 460 580Z',dark('#ecd9a8','#6d6680'))
  g+='<path d="M1545 212C1500 262 1500 300 1460 332S1420 392 1370 408 1290 448 1220 470 760 474 560 480" fill="none" stroke="'+dark('#57a9c9','#4f74b4')+'" stroke-width="'+n1(7+7*during(p,2.4,3.4))+'" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(1-during(p,2.1,3.3)).toFixed(3)+'"/>'
  // Trees on the wet side of the mountain and along the river.
  g+=range1(34).map(i=>{const x=i<22?960+17*i+9*chance(i+2):640+26*(i-22),k=.55+.5*chance(i+8),y=i<22?442+12*chance(i+14):500+22*chance(i+14);return Math.abs(x-1040)<46||Math.abs(x-1186)<66?'':'<g transform="translate('+n1(x)+' '+n1(y)+') scale('+k.toFixed(2)+')"><path d="M0 0V-14" stroke="'+dark('#6b4a3a','#2a2a45')+'" stroke-width="5"/><path d="M0-58 17-30H9L22-10H-22L-9-30H-17Z" fill="'+dark(i%3?'#3f7a55':'#5b9560','#223d45')+'"/></g>'}).join('')
  // The power station. The wheel turns as the reader scrolls.
  const turn=p*560
  g+=rect(1150,386,86,56,dark('#d9cdb8','#7d7390'))+shape('M1142 388 1193 352 1244 388Z','#a9493b')+rect(1206,404,16,16,night>.3?'#ffd98a':'#6e94a6')
  g+='<g transform="translate(1160 452) rotate('+n1(-turn)+')"><circle r="30" fill="none" stroke="#5b4238" stroke-width="6"/>'+range1(8).map(i=>'<path transform="rotate('+i*45+')" d="M0 0V-37M-8-36H8" stroke="#5b4238" stroke-width="5" stroke-linecap="round"/>').join('')+'<circle r="6" fill="#e9b04a"/></g>'
  // The wire. Its dashes move while power flows.
  const wire='M1150 396 Q1115 410 1090 372 Q1040 408 1010 372 Q975 404 942 372'
  g+='<g fill="none" stroke="'+dark('#544c58','#a49cc0')+'" stroke-width="3">'+[1090,1010].map(x=>'<path d="M'+x+' 440V360M'+(x-12)+' 372h24"/>').join('')+'<path stroke-width="1.8" d="'+wire+'"/></g>'
  if(p>3.7&&p<5.6)g+='<path d="'+wire+'" fill="none" stroke="#ffcf5c" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 13" stroke-dashoffset="'+n1(-p*160)+'" opacity="'+during(p,3.8,4.2).toFixed(2)+'"/>'
  // The town. Windows light one after another.
  let count=0
  homes.forEach(([x,a,b],i)=>{
   const top=440-b
   g+=rect(x,top,a,b,dark(['#e8d6b9','#cf8d6d','#ddc7a2','#c5b9a8','#e3c0a0','#d4a487'][i],['#4d4a72','#5b4668','#514d78','#403f69','#564a70','#4b4470'][i]))
   g+=i===3?rect(x-4,top-6,a+8,8,'#54516e'):shape('M'+(x-6)+' '+top+'L'+(x+a/2)+' '+(top-26)+'L'+(x+a+6)+' '+top+'Z',dark('#9b4a3d','#6d3b4e'))
   for(let y=top+12;y<424;y+=22)for(let u=x+9;u<x+a-12;u+=18){
    const lit=during(p,4.3+.05*(count%14),4.45+.05*(count%14));count++
    g+=rect(u,y,9,12,'#58708a')+(lit?rect(u,y,9,12,'#ffd77d',' opacity="'+lit.toFixed(2)+'"'):'')
   }
  })
  // Inside one window, a chip with a grid of switches.
  const chip=during(p,4.55,4.95)*(1-during(p,5.35,5.75))
  if(chip>0)g+='<g opacity="'+chip.toFixed(2)+'" transform="translate(868 306) scale('+n1(.4+.6*chip)+')"><path d="M0 22V46" stroke="#ffd77d" stroke-width="2" stroke-dasharray="2 4"/><rect x="-27" y="-27" width="54" height="54" rx="6" fill="#1b2146" stroke="#ffd77d" stroke-width="2.5"/><path d="'+[-18,-6,6,18].map(k=>'M'+k+' -27v-8M'+k+' 27v8M-27 '+k+'h-8M27 '+k+'h8').join('')+'" stroke="#ffd77d" stroke-width="2.5"/>'+range1(16).map(i=>rect(-20+10.6*(i%4),-20+10.6*Math.floor(i/4),8,8,chance(i+Math.floor(p*22))>.5?'#ffd77d':'#4a55a0',' rx="1.5"')).join('')+'</g>'
  // The rocket waits by the sea wall and leaves after dark.
  const lift=track(dropPath,Math.max(p,5.6))[1],flying=p>5.62
  g+='<path d="M1064 440V372M1056 440h30M1056 384h16" stroke="'+dark('#5c5664','#8f88ad')+'" stroke-width="4" fill="none"/>'
  if(flying)g+='<path d="M1034 '+n1(lift+30)+'L1022 442H1058L1046 '+n1(lift+30)+'Z" fill="#fff0d2" opacity="'+(.34*(1-during(p,6.2,6.7))).toFixed(2)+'"/>'+range1(9).map(i=>dot(1040+(i-4)*15*during(p,5.6,6.2),438-9*chance(i),8+13*during(p,5.6,6.2)*(.5+chance(i+3)),'#e9e0ea',.8*(1-during(p,6.2,6.8)))).join('')
  if(p>4.6)g+='<g transform="translate(1040 '+n1(lift)+')" opacity="'+during(p,4.6,5.2).toFixed(2)+'">'+(flying?shape('M-7 28h14L0 '+n1(58+12*chance(Math.floor(p*60)))+'Z','#ffb347')+shape('M-3.5 28h7L0 44Z','#fff3c8'):'')+shape('M-9 28V-14Q-8-34 0-44 8-34 9-14V28Z','#f3ede0')+shape('M-9 8-18 32H-9ZM9 8 18 32H9Z','#c8452f')+shape('M-7.4-22Q-5-36 0-44 5-36 7.4-22Z','#c8452f')+'<circle cy="-9" r="4.4" fill="#5b9cc0" stroke="#33405c" stroke-width="1.6"/></g>'
  // Vapor, and the cloud it becomes.
  if(p>.2&&p<1.6)g+=range1(18).map(i=>{const t=clampTo((p-.3-.45*chance(i))/.7);return t<=0||t>=1?'':dot(250+190*chance(i+5)+60*t+9*Math.sin(t*9+i),448-300*t,3+3*t,'#eaf6fb',.75*Math.sin(Math.PI*t))}).join('')
  const puff=during(p,.75,1.25)*(1-during(p,2.75,3.4)),cloudX=track([[0,430],[1.15,430],[2,1420],[3.4,1450],[7,1450]],p)[0]
  if(puff>0)g+='<g opacity="'+puff.toFixed(2)+'" transform="translate('+n1(cloudX)+' 140) scale('+n1(.55+.55*during(p,.75,2))+')">'+[[-78,12,34],[-40,-8,44],[8,-22,52],[56,-4,42],[92,14,30],[8,16,44]].map(([x,y,r])=>dot(x,y,r,tone([[0,'#ffffff'],[1.2,'#fbfdfd'],[2,'#a7b6c2'],[3,'#c9d4da']],p))).join('')+rect(-104,12,216,32,tone([[0,'#ffffff'],[1.2,'#eef4f6'],[2,'#94a5b3'],[3,'#c9d4da']],p),' rx="16"')+'</g>'
  // The drop itself.
  if(p<5.75){const [x,y]=track(dropPath,p),r=8/Math.sqrt(zoom)+1,q=1-during(p,5.45,5.75);g+=dot(x,y,r*2.5,'#ffffff',.3*q)+'<path transform="translate('+n1(x)+' '+n1(y)+') scale('+(r/8).toFixed(2)+')" d="M0-13C6-4 9 0 9 5A9 9 0 0 1-9 5C-9 0-6-4 0-13Z" fill="var(--water)" stroke="#fff" stroke-width="2.4" opacity="'+q.toFixed(2)+'"/>'}
  s+='<g opacity="'+(1-space).toFixed(2)+'">'+world(.35,far)+world(1,g)+'</g>'
 }
 if(space>0){
  // Every lesson becomes a point on the logo.
  const total=lessons.length,gather=during(p,6.3,6.95),R=h*(w>700?.37:.3),mx=w*(w>700?.66:.5),my=h*(w>700?.5:.36)
  s+='<g opacity="'+space.toFixed(2)+'">'+dot(mx,my,R*1.35,'url(#'+id+'Glow)',.22)
  s+='<g fill="none" stroke="#ff9b83" stroke-width="1.6" opacity="'+(.75*during(p,6.75,7)).toFixed(2)+'">'+range1(6).map(i=>'<ellipse cx="'+n1(mx)+'" cy="'+n1(my)+'" rx="'+n1(R*.39)+'" ry="'+n1(R)+'" transform="rotate('+i*30+' '+n1(mx)+' '+n1(my)+')"/>').join('')+'</g>'
  s+=lessons.map((_,i)=>{
   const ring=i%6,a=2*Math.PI*Math.floor(i/6)/Math.ceil(total/6)+ring*.35,b=ring*Math.PI/6+(1-gather)*2.2,u=R*.39*Math.cos(a),v=R*Math.sin(a)
   const x=mix(chance(i+900)*w,mx+u*Math.cos(b)-v*Math.sin(b),gather),y=mix(chance(i+1300)*h,my+u*Math.sin(b)+v*Math.cos(b),gather)
   return dot(x,y,2+3*gather,i%5===0?'#ffffff':'#ffc9a8',.6+.4*gather)
  }).join('')+'</g>'
 }
 return s
}

// What to draw again when the reader changes the motion setting.
const retell=[turnRose]
const steps=$$('.abStep'),stage=$('#abStage')
const picker=$('#abPick'),gallery=$('#abGallery'),story=$('#abStory')
let compact=false
let shownAt=-1,pair=''
// With less motion the camera stands still and one scene fades into the next.
function fade(p,w,h){
 const i=Math.min(steps.length-2,Math.floor(p)),key=[i,w,h].join()
 if(key!==pair){stage.innerHTML='<g>'+scene(i,'sa',w,h)+'</g><g id="abNext">'+scene(i+1,'sb',w,h)+'</g>';pair=key}
 $('#abNext').style.opacity=during(p-i,.25,.75).toFixed(3)
}
function paint(p){
 const box=stage.getBoundingClientRect(),h=560,w=Math.round(h*clampTo(box.width/Math.max(1,box.height),.5,2.6))
 stage.setAttribute('viewBox','0 0 '+w+' '+h)
 shownAt=p
 if(reduceMotion()){fade(p,w,h);return}
 pair=''
 stage.innerHTML=scene(p,'st',w,h)
}
// The place in a list of steps at one line across the window, measured between the centers of neighboring steps.
function between(els,line){
 const mids=els.map(el=>{const r=el.getBoundingClientRect();return r.top+r.height/2})
 if(line<=mids[0])return 0
 for(let i=0;i<mids.length-1;i++)if(line<mids[i+1])return i+(line-mids[i])/(mids[i+1]-mids[i])
 return mids.length-1
}
const storyAt=()=>between(steps,innerHeight*.55)
// How clearly a caption shows, from its distance to the place being read.
const seen=(els,at,least)=>els.forEach((el,i)=>el.style.setProperty('--seen',clampTo(1.5-1.9*Math.abs(at-i),least).toFixed(3)))
function follow(){
 frame=0
 if(compact)return
 const target=storyAt(),gap=target-shownAt
 if(reduceMotion()){if(gap)paint(target);return}
 if(Math.abs(gap)<.004){if(gap)paint(target);return}
 paint(shownAt+gap*.18)
 frame=requestAnimationFrame(follow)
}
if(steps.length&&steps[0].getBoundingClientRect().height!==undefined){
 // Each step also carries a still picture for print and for the gallery.
 steps.forEach((el,i)=>el.querySelector('.abStill').innerHTML='<svg viewBox="0 0 640 400" aria-hidden="true">'+scene(i,'sl'+i,640,400)+'</svg>')
 const titles=steps.map(el=>el.querySelector('h3'))
 picker.innerHTML='<option value="">Choose a scene</option>'+titles.map((el,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(el.textContent)+'</option>').join('')
 picker.onchange=()=>{
  if(!picker.value)return
  const i=Number(picker.value)
  picker.value=''
  titles[i].focus({preventScroll:true})
  steps[i].scrollIntoView({block:'center',behavior:reduceMotion()?'auto':'smooth'})
 }
 story.classList.add('ready')
 $('#abChoose').hidden=false
 const bars=$$('#abRail i')
 const move=()=>{
  if(compact)return
  const at=storyAt(),near=Math.round(at)
  seen(steps,at,0)
  steps.forEach((el,i)=>el.classList.toggle('near',i===near))
  bars.forEach((el,i)=>el.style.transform='scaleX('+clampTo(at-i+1)+')')
  if(!frame&&shownAt!==at)frame=requestAnimationFrame(follow)
 }
 gallery.onclick=()=>{
  compact=!compact
  gallery.setAttribute('aria-pressed',String(compact))
  story.classList.toggle('ready',!compact)
  story.classList.toggle('abGallery',compact)
  if(!compact)paint(storyAt())
  move()
 }
 paint(storyAt());move()
 retell.push(()=>{if(!compact)paint(storyAt());move()})
 addEventListener('scroll',move,{passive:true})
 addEventListener('resize',()=>{if(!compact)paint(storyAt());move()})
}

// One seed for every lesson, oldest in the middle. The golden angle leaves no gaps, however many arrive.
const golden=Math.PI*(3-Math.sqrt(5)),stops=$$('#abGrowth li'),arrivals=lessons.map(p=>p.created).sort()
const stopDays=stops.slice(0,-1).map(el=>el.querySelector('time').dateTime)
const reached=[...stopDays.map(day=>arrivals.filter(d=>d<=day).length),lessons.length]
const seedSize=100/Math.sqrt(lessons.length)
const seedRadius=i=>seedSize*(.42+.24*i/lessons.length)
function seedPlace(i){const r=seedSize*Math.sqrt(i+.5),a=i*golden;return [r*Math.cos(a),r*Math.sin(a)]}
$('#abSeeds').innerHTML=lessons.map((_,i)=>{const [x,y]=seedPlace(i);return '<circle class="s'+reached.findIndex(n=>i<n)+'" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+seedRadius(i).toFixed(2)+'"/>'}).join('')
if(stops.length&&stops[0].getBoundingClientRect){
 const seeds=$$('#abSeeds circle')
 let planted=lessons.length
 const plant=()=>{
  let n
  {
   const line=innerHeight*(innerWidth>760?.6:.72),mids=stops.map(el=>{const r=el.getBoundingClientRect();return r.top+r.height/2})
   const at=clampTo(mids.findIndex(y=>y>line)<0?mids.length-1:mids.findIndex(y=>y>line)-1,0,mids.length-1)
   n=at===mids.length-1?reached[at]:line<=mids[0]?reached[0]*clampTo(1-(mids[0]-line)/(innerHeight*.45)):mix(reached[at],reached[at+1],clampTo(((line-mids[at])/(mids[at+1]-mids[at])-.3)/.6))
   n=Math.round(n)
   let near=0
   mids.forEach((y,i)=>{if(Math.abs(y-line)<Math.abs(mids[near]-line))near=i})
   stops.forEach((el,i)=>el.classList.toggle('near',i===near))
  }
  if(n===planted)return
  planted=n
  seeds.forEach((el,i)=>el.style.r=i<n?'':'0px')
  $('#abSeedCount').textContent=n+(n===1?' lesson':' lessons')
 }
 $('#abGrow').classList.add('live')
 plant()
 addEventListener('scroll',plant,{passive:true});addEventListener('resize',plant)
 addEventListener('beforeprint',()=>{seeds.forEach(el=>el.style.r='');$('#abSeedCount').textContent=lessons.length+' lessons';planted=lessons.length})
 retell.push(plant)
}

// The rest of the page also follows the scroll. Each part below has a function that draws it for the present place on the page.
const parts=[],nums=n=>(+n).toFixed(2)
const tick=()=>{due=0;const calm=reduceMotion();parts.forEach(part=>part(calm))}
const ask=()=>{if(!due&&parts.length)due=requestAnimationFrame(tick)}

// Four ways in. The cards stack while the reader scrolls, and each draws its own picture.
const spot=(x,y,r,o=1,more='')=>o<=0?'':'<circle cx="'+nums(x)+'" cy="'+nums(y)+'" r="'+nums(r)+'" opacity="'+nums(o)+'"'+more+'/>'
const arts=[
 // A question becomes a throw, and the throw finds its answer.
 (t,calm)=>{
  const X=u=>50+400*u,Y=u=>330-1040*u*(1-u),u=calm?1:clampTo(t/.85)
  return '<path class="thin" d="M20 344H500"/><text x="250" y="250" opacity="'+nums(1-during(t,.05,.4))+'">?</text>'
   +range1(24).map(k=>spot(X(k/23),Y(k/23),4,during(t,.85*k/23,.85*k/23+.06))).join('')
   +'<g opacity="'+nums(during(t,.82,.95))+'"><path class="thick" d="M450 338V262"/><path class="sun" d="M450 262l-54 19 54 19Z"/></g>'
   +'<g class="sun">'+spot(X(u),Y(u),15,calm?during(t,.8,.9):1)+'</g>'
 },
 // A house goes up piece by piece, with one mark for each piece in place.
 (t,calm)=>{
  const pieces=[['M130 330H400V350H130Z',0,60],['M150 210H240V330H150Z',-150,0],['M290 210H380V330H290Z',150,0],['M240 210H290V250H240Z',0,-120],['M120 212 265 110 410 212Z',0,-140],['M325 128H355V172L325 150Z',90,-120,'sun'],['M176 240H214V282H176Z',-120,60,'sun']]
  return '<path class="thin" d="M20 351H500"/>'+pieces.map(([d,x,y,c],i)=>{
   const u=during(t,.12*i,.12*i+.2),far=calm?0:1-u
   return '<path class="'+(c||'')+'" opacity="'+nums(u)+'" transform="translate('+nums(x*far)+' '+nums(y*far)+') rotate('+nums(16*far)+' 265 230)" d="'+d+'"/>'+spot(148+39*i,48,11,.25)+'<g class="sun">'+spot(148+39*i,48,11,during(t,.12*i+.16,.12*i+.22))+'</g>'
  }).join('')
 },
 // A route crosses a map from one event to the next.
 (t,calm)=>{
  const at=u=>[50+410*u,230+86*Math.sin(5.4*u+.3)-40*u],stops=[0,.36,.68,1],[x,y]=at(clampTo(t/.92))
  return '<path class="thin" d="M20 120Q120 40 230 92T420 70 500 110M20 372Q130 300 236 352T410 330 500 372M96 96Q170 70 226 118M300 372Q350 350 420 362"/>'
   +range1(42).map(k=>{const u=k/41,[a,b]=at(u);return spot(a,b,3.4,during(t,.92*u,.92*u+.03))}).join('')
   +stops.map(u=>{const [a,b]=at(u),o=during(t,.92*u-.03,.92*u+.07),up=calm?0:-34*(1-o);return '<g class="sun" opacity="'+nums(o)+'" transform="translate('+nums(a)+' '+nums(b+up)+')"><path d="M0 0C-9-17-19-25-19-38A19 19 0 0 1 19-38C19-25 9-17 0 0Z"/><circle class="hole" cy="-38" r="7"/></g>'}).join('')
   +(calm?'':'<path transform="translate('+nums(x)+' '+nums(y)+')" d="M0-10 9 7H-9Z"/>')
 },
 // Four answers are marked in turn. The one that missed gets an explanation.
 t=>range1(4).map(i=>{
  const y=84+76*i,o=during(t,.06+.2*i,.2+.2*i),miss=i===2
  return '<g><rect class="soft" x="60" y="'+(y-26)+'" width="380" height="52" rx="26"/><path class="thick" d="M128 '+y+'H'+(290+34*((i*7)%4))+'"/><g class="'+(miss?'':'sun')+'">'+spot(90,y,18,o)+'</g><path class="mark" pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+nums(1-o)+'" opacity="'+nums(o)+'" d="'+(miss?'M83 '+(y-7)+'l14 14m0-14-14 14':'M81 '+y+'l7 7 12-14')+'"/></g>'
 }).join('')+'<path class="thick" opacity="'+nums(during(t,.62,.8))+'" d="M128 254H372" stroke-dasharray="1 11" stroke-linecap="round"/>'
]
const goals=$$('.abGoal'),deck=$('.abGoals')
if(goals.length&&goals[0].getBoundingClientRect){
 deck.classList.add('stack')
 goals.forEach(el=>el.insertAdjacentHTML('beforeend','<svg class="abArt" viewBox="0 0 520 400" aria-hidden="true"></svg>'))
 const pictures=goals.map(el=>el.querySelector('.abArt'))
 // A stacked card keeps its place in the page, which the browser no longer reports, so it is worked out from the pile.
 const pile=()=>{
  const look=getComputedStyle(goals[0]),stuck=look.position==='sticky',size=goals[0].offsetHeight,gap=parseFloat(look.marginBottom)||0,top=deck.getBoundingClientRect().top
  return {stuck,size,gap,home:i=>stuck?top+i*(size+gap):goals[i].getBoundingClientRect().top,rest:i=>parseFloat(getComputedStyle(goals[i]).top)||0}
 }
 parts.push(calm=>{
  const box=deck.getBoundingClientRect()
  if(box.bottom<-200||box.top>innerHeight+200)return
  const p=pile()
  goals.forEach((el,i)=>{
   const from=innerHeight*.72,to=p.stuck?p.rest(i)-p.gap*.7:innerHeight*.3,t=clampTo((from-p.home(i))/(from-to))
   pictures[i].innerHTML=arts[i](t,calm)
   const under=p.stuck&&i<goals.length-1?clampTo((p.rest(i)+p.size-p.home(i+1))/p.size):0
   el.style.scale=calm||!under?'':(1-.05*under).toFixed(4)
  })
 })
 goals.forEach((el,i)=>el.addEventListener('focus',()=>{
  const p=pile()
  if(p.stuck&&el.matches(':focus-visible'))scrollTo({top:scrollY+p.home(i)-p.rest(i)+2,behavior:'instant'})
 }))
}

// A picture that stays in view while its captions pass.
function tell(id,draw){
 const box=$(id),beats=$$(id+' li')
 if(!beats.length||!beats[0].getBoundingClientRect)return
 box.classList.add('live')
 parts.push(calm=>{
  const r=box.getBoundingClientRect()
  if(r.bottom<-200||r.top>innerHeight+200)return
  const at=between(beats,innerHeight*(innerWidth>760?.56:.72))
  seen(beats,at,.12)
  draw(at,calm,clampTo((innerHeight-r.top)/innerHeight))
 })
 addEventListener('beforeprint',()=>draw(beats.length-1,true,1))
}

// One ring, then two, then the six of the logo. A dot marks each tip.
function ringScene(at,calm){
 return range1(6).map(k=>{
  const u=k<2?during(at,.25,.8):during(at,1.15,1.85),turn=calm?30*k:k===0?0:k===1?30*u:30+30*(k-1)*u
  const o=k===0?1:calm?(k===1?u:during(at,1.1+.11*k,1.3+.11*k)):k===1?during(at,.2,.3):during(at,1.1,1.2)
  return '<g opacity="'+nums(o)+'" transform="rotate('+nums(turn)+')"><ellipse rx="9" ry="23"/><circle cy="-23" r="1.15"/><circle cy="23" r="1.15"/></g>'
 }).join('')
}
tell('#abRingTell',(at,calm)=>{$('#abRingStage').innerHTML=ringScene(at,calm)})

// Every lesson falls into view, finds its subject and, if it is new, wears a ring.
const crowds=Object.entries(subjects).map(([key,name])=>[name,every.filter(i=>lessons[i].cats[0]===key)]).filter(g=>g[1].length).sort((a,b)=>b[1].length-a[1].length)
const homesOf=(()=>{
 const across=4,down=Math.ceil(crowds.length/across),wide=600/across,high=600/down,step=Math.min(12,Math.min(wide/2-6,high/2-27)/Math.sqrt(crowds[0]?.[1].length||1))
 const places=[],labels=[]
 crowds.forEach(([name,members],g)=>{
  const cx=wide*(g%across+.5),cy=high*(Math.floor(g/across)+.5)-15
  members.forEach((i,k)=>{const r=step*Math.sqrt(k+.35),a=k*golden;places[i]=[cx+r*Math.cos(a),cy+r*Math.sin(a)]})
  // A long name takes two lines.
  const words=name.split(' '),lines=['','']
  words.forEach(word=>{const n=lines[1]||(lines[0]+' '+word).length>19&&lines[0]?1:0;lines[n]+=(lines[n]?' ':'')+word})
  lines.filter(Boolean).forEach((line,n)=>labels.push([cx,cy+high/2-9+13*n,line]))
 })
 return {places,labels,size:step*.76}
})()
function dotScene(at,calm,into){
 const gathered=during(at,1.55,1.9)
 return lessons.map((p,i)=>{
  const wait=.3*chance(i+2500),fall=during(into,.25+.45*chance(i+2700),.55+.45*chance(i+2700)),u=during(at,.2+wait,.55+wait)
  const from=[14+572*chance(i+2100),14+572*chance(i+2300)],to=homesOf.places[i]||from,isNew=fresh.has(p.id)
  const [x,y]=calm?(u<.5?from:to):[mix(from[0],to[0],u),mix(from[1],to[1],u)-(1-fall)*420],o=calm?fall*Math.abs(1-2*u):fall
  return spot(x,y,homesOf.size,o*(isNew?1:1-.62*gathered),isNew?' class="new"':'')+(isNew&&gathered?'<circle class="halo" cx="'+nums(x)+'" cy="'+nums(y)+'" r="'+nums(homesOf.size+(calm?3.5:14-10.5*gathered))+'" opacity="'+nums(gathered)+'"/>':'')
 }).join('')+'<g class="names" opacity="'+nums(during(at,.7,.95))+'">'+homesOf.labels.map(([x,y,line])=>'<text x="'+nums(x)+'" y="'+nums(y)+'">'+esc(line)+'</text>').join('')+'</g>'
}
tell('#abDotTell',(at,calm,into)=>{$('#abDotStage').innerHTML=dotScene(at,calm,into)})

// The last scene. The drop falls back into the sea and its ripples rise into the logo.
function endScene(t,calm){
 const drop=calm?1-during(t,.2,.4):t<.3?1:0,y=calm?210:mix(-20,372,clampTo(t/.3)**2),rise=during(t,.55,.95)
 const sea=[0,1,2].map(k=>'<path class="thin" opacity="'+nums(.75-.2*k)+'" d="M'+(60+50*k)+' '+(380+26*k)+'H'+(840-50*k)+'"/>').join('')
 const ring=(k,u,o)=>{
  const spread=during(t,.28+.03*k,.62+.02*k)
  return '<ellipse opacity="'+nums(o)+'" cx="450" cy="'+nums(mix(380,250,u))+'" rx="'+nums(mix((40+58*k)*(calm?1:spread),78,u))+'" ry="'+nums(mix((8+11*k)*(calm?1:spread),200,u))+'" transform="rotate('+nums(30*k*u)+' 450 250)"/>'
 }
 return '<g opacity="'+nums(1-rise)+'">'+sea+'</g>'+range1(6).map(k=>calm?ring(k,0,during(t,.3+.04*k,.45+.04*k)*(1-rise))+ring(k,1,rise):ring(k,rise,t>.28?1:0)).join('')
  +(drop>0?'<path class="drop" opacity="'+nums(drop)+'" transform="translate(450 '+nums(y)+') scale(1.7)" d="M0-13C6-4 9 0 9 5A9 9 0 0 1-9 5C-9 0-6-4 0-13Z"/>':'')
}
const end=$('#abEnd')
if(goals.length&&end.getBoundingClientRect){
 end.classList.add('live')
 parts.push(calm=>{
  const r=end.getBoundingClientRect()
  if(r.top>innerHeight+200)return
  $('#abReturn').innerHTML=endScene(clampTo((innerHeight*.2-r.top)/Math.max(1,r.height-innerHeight*.9)),calm)
 })
 addEventListener('beforeprint',()=>$('#abReturn').innerHTML=endScene(1,true))
}

// Smaller blocks rise as they enter. --t goes from 0 at the foot of the window to 1 a little above it.
const risers=$$('.abCard,#visitors details,.abTry button,#abDotLab,#abLogoLab')
if(risers.length&&risers[0].getBoundingClientRect){
 risers.forEach(el=>el.classList.add('abRiser'))
 parts.push(()=>{
  const left=document.documentElement.scrollHeight-innerHeight-scrollY
  // Read every place first and write afterward, so the browser lays the page out once.
  const tops=risers.map(el=>el.getBoundingClientRect().top-(parseFloat(el.style.getPropertyValue('--off'))||0))
  risers.forEach((el,i)=>{
   if(tops[i]<-1500||tops[i]>innerHeight+600)return
   const t=left<60?1:clampTo((innerHeight*.98-tops[i])/(innerHeight*.34))
   el.style.setProperty('--t',t.toFixed(3));el.style.setProperty('--off',reduceMotion()?0:((1-t)*70).toFixed(1))
  })
 })
 // A drop runs down the edge of the page and shows how far the reader has come.
 parts.push(()=>$('#abThread').style.setProperty('--p',clampTo(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)).toFixed(4)))
}

// Readers whose device asks for less motion see fades, and can ask this site for more.
function offerMotion(){
 const calm=reduceMotion()
 $('#abMotion').hidden=!calm&&!stillOS.matches
 $('#abMotionSay').textContent=calm?(stillOS.matches?'Your device asks for less motion, so this page uses fades.':'You asked for less motion, so this page uses fades.'):'Full motion is on for this site.'
 $('#abMotionSet').textContent=calm?'Play with full motion':'Use less motion'
}
$('#abMotionSet').onclick=()=>allowMotion(reduceMotion())
retell.push(offerMotion,ask)
offerMotion();ask()
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('pageshow',ask)
if(typeof MutationObserver==='function'){
 let calm=reduceMotion()
 new MutationObserver(()=>{if(calm===reduceMotion()){ask();return}calm=!calm;retell.forEach(fn=>fn())}).observe(body,{attributes:true,attributeFilter:['class']})
}

// Counters run up once, and blocks rise into place the first time they come into view.
function countUp(el){
 const end=+el.dataset.to
 for(let k=0;k<=20;k++)later(()=>el.textContent=commas(end*(1-(1-k/20)**3)),k*38)
}
if(typeof IntersectionObserver==='function'){
 watcher=new IntersectionObserver(seen=>seen.forEach(e=>{
  if(!e.isIntersecting)return
  watcher.unobserve(e.target);e.target.classList.add('arrived')
  if(e.target.id==='abCounts'&&!reduceMotion())$$('#abCounts b').forEach(countUp)
 }),{threshold:.18})
 $$('#abCounts,#abDots,#abLogoLab').forEach(el=>watcher.observe(el))
}
})();

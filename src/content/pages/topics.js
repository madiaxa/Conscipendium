// The Laboratory. The page lists every simulation as a plain link. This script opens one at a time in the workspace.
// A simulation is a function in src/content/topics/<subject>.js. It receives the kit k and draws into k.box.
;(function(){
 const store=window.simulations??={}
 const hub=$('#topicHub'),stage=$('#simStage'),tabs=$('#simTabs'),place=$('#simBox')
 const byId=Object.fromEntries(topicData.flatMap(t=>t.sims.map(s=>[s.id,{...s,topic:t}])))
 let leave=null,shown=''

 function kit(box,sim){
  const ends=[],still=()=>reduceMotion()
  let serial=0,grow=1
  const k={
   box,still,esc,round,commas,chess:typeof studyChess==='undefined'?null:studyChess,library,
   ends:f=>ends.push(f),
   close(){ends.splice(0).forEach(f=>f())},
   // Record a value in this browser, under the name of the simulation.
   keep:(name,v)=>pref('sim-'+sim.id+'-'+name,v),
   listen(el,type,fn,opt){el.addEventListener(type,fn,opt);ends.push(()=>el.removeEventListener(type,fn,opt))},
   add(host,tag,cls='',html=''){const el=document.createElement(tag);if(cls)el.className=cls;if(html)el.innerHTML=html;(host||box).append(el);return el},
   // The usual shape: the picture on the left, the controls and the answer on the right.
   split(wide=false){const g=k.add(box,'div','simGrid'+(wide?' simWide':''));const view=k.add(g,'div','simView'),panel=k.add(g,'div','simPanel');return {view,panel}},
   status(host,first=''){const el=k.add(host,'div','valueBox');el.setAttribute('role','status');el.innerHTML=first;return el},
   note:(host,html)=>k.add(host,'p','note',html),
   row:host=>k.add(host,'div','simRow'),
   button(host,label,fn,primary=false){const b=k.add(host,'button',primary?'primary':'secondary');b.type='button';b.textContent=label;b.onclick=()=>fn(b);return b},
   slider(host,label,min,max,step,value,fn,format=v=>String(v).replace('-','−')){
    const id='sim'+(++serial),el=range(k.add(host,'div'),id,esc(label),min,max,step,value,v=>fn&&fn(v),format)
    return {el,get value(){return +el.value},set value(v){el.value=v;document.getElementById(id+'Value').textContent=format(+el.value)}}
   },
   // Buttons that act as one choice. Returns an object whose value is the number of the pressed button.
   choice(host,label,names,fn,first=0){
    const g=k.add(host,'div','simChoice');g.setAttribute('role','group');g.setAttribute('aria-label',label)
    k.add(g,'span','simLabel',esc(label));let at=first
    const bs=names.map((n,i)=>{const b=k.add(g,'button');b.type='button';b.textContent=n;b.onclick=()=>{set(i);fn&&fn(i)};return b})
    const set=i=>{at=i;bs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))};set(first)
    return {get value(){return at},set value(i){set(i)},buttons:bs}
   },
   select(host,label,names,fn,first=0){
    const l=k.add(host,'label','simField','<span>'+esc(label)+'</span>'),s=k.add(l,'select')
    s.innerHTML=names.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('');s.value=first;s.onchange=()=>fn&&fn(+s.value)
    return {el:s,get value(){return +s.value},set value(i){s.value=i}}
   },
   field(host,label,value,fn,type='text'){const l=k.add(host,'label','simField','<span>'+esc(label)+'</span>'),i=k.add(l,'input');i.type=type;i.value=value;i.autocomplete='off';i.spellcheck=false;if(fn)i.oninput=()=>fn(i.value);return i},
   area(host,label,value,fn,rows=4){const l=k.add(host,'label','simField','<span>'+esc(label)+'</span>'),i=k.add(l,'textarea');i.rows=rows;i.value=value;i.spellcheck=false;if(fn)i.oninput=()=>fn(i.value);return i},
   color:name=>getComputedStyle(document.body).getPropertyValue('--'+name).trim(),
   // A canvas with its own units, sharp on every screen. draw(pen, canvas) runs again when the size or the theme changes.
   canvas(host,w,h,label,draw){
    const el=k.add(host,'canvas','simCanvas');el.setAttribute('role','img');el.setAttribute('aria-label',label);el.style.aspectRatio=w+'/'+h
    const pen=el.getContext('2d')
    const c={el,pen,w,h,draw(){
     const scale=Math.max(.2,(el.clientWidth||w)/w*Math.min(2,devicePixelRatio||1)),W=Math.round(w*scale),H=Math.round(h*scale)
     if(el.width!==W||el.height!==H){el.width=W;el.height=H}
     // On a phone the picture shrinks. Its words shrink less, so that they stay readable.
     grow=Math.max(1,Math.min(1.6,.8*w/(el.clientWidth||w)))
     pen.setTransform(scale,0,0,scale,0,0);pen.clearRect(0,0,w,h);pen.lineJoin=pen.lineCap='round';pen.font='15px '+k.color('sans');draw(pen,c)
    },at(e){const r=el.getBoundingClientRect();return [(e.clientX-r.left)/r.width*w,(e.clientY-r.top)/r.height*h]}}
    const sized=new ResizeObserver(()=>c.draw());sized.observe(el)
    const themed=new MutationObserver(()=>c.draw());themed.observe(document.body,{attributes:true,attributeFilter:['class','data-palette']})
    ends.push(()=>{sized.disconnect();themed.disconnect()});return c
   },
   line(pen,pts,color,width=2,dash=[]){pen.beginPath();pts.forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));pen.strokeStyle=color;pen.lineWidth=width;pen.setLineDash(dash);pen.stroke();pen.setLineDash([])},
   dot(pen,x,y,r,color,edge){pen.beginPath();pen.arc(x,y,r,0,7);pen.fillStyle=color;pen.fill();if(edge){pen.strokeStyle=edge;pen.lineWidth=2;pen.stroke()}},
   text(pen,s,x,y,color,align='left',size=15,weight=''){pen.font=(weight?weight+' ':'')+size*grow+'px '+k.color('sans');pen.fillStyle=color;pen.textAlign=align;pen.fillText(s,x,y);pen.textAlign='left'},
   // Handles that move with a pointer or with the keyboard. points() returns [{x,y,name}], move(i,x,y) takes canvas units.
   handles(c,points,move,{step=8,reach=34,empty,say}={}){
    let held=-1,active=0;const el=c.el
    el.tabIndex=0;el.setAttribute('role','application');el.style.touchAction='none'
    const live=k.add(el.parentElement,'span','simQuiet');live.setAttribute('aria-live','polite')
    const near=([x,y])=>{let best=-1,d=reach;points().forEach((p,i)=>{const r=Math.hypot(p.x-x,p.y-y);if(r<d){d=r;best=i}});return best}
    el.onpointerdown=e=>{const at=c.at(e);held=near(at);if(held<0){empty&&empty(...at);return}active=held;el.setPointerCapture(e.pointerId);e.preventDefault();el.focus({preventScroll:true})}
    el.onpointermove=e=>{if(held<0){el.style.cursor=near(c.at(e))<0?(empty?'crosshair':'default'):'grab';return}const [x,y]=c.at(e);move(held,Math.max(0,Math.min(c.w,x)),Math.max(0,Math.min(c.h,y)))}
    el.onpointerup=el.onpointercancel=()=>held=-1
    el.onkeydown=e=>{
     const ps=points(),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
     if(!ps.length)return
     active=Math.min(active,ps.length-1)
     if(e.key==='Enter'||e.key===' '){e.preventDefault();active=(active+1)%ps.length;live.textContent=(ps[active].name||'Point '+(active+1))+' chosen';c.draw();return}
     if(d){e.preventDefault();const s=e.shiftKey?step/4:step,p=ps[active];move(active,Math.max(0,Math.min(c.w,p.x+d[0]*s)),Math.max(0,Math.min(c.h,p.y+d[1]*s)));if(say)live.textContent=say(active)}
    }
    el.onfocus=el.onblur=()=>c.draw()
    return {get active(){return document.activeElement===el&&el.matches(':focus-visible')?active:-1}}
   },
   // A clock that runs only after the reader starts it. step(seconds) may return false to stop.
   clock(step,changed){
    let on=false,frame=0,last=0
    const go=now=>{if(!on)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(step(dt)===false){stop();return}frame=requestAnimationFrame(go)}
    const start=()=>{if(on)return;on=true;last=performance.now();changed&&changed(true);frame=requestAnimationFrame(go)}
    const stop=()=>{if(!on)return;on=false;cancelAnimationFrame(frame);changed&&changed(false)}
    ends.push(stop);k.listen(document,'visibilitychange',()=>{if(document.hidden)stop()})
    return {start,stop,toggle:()=>on?stop():start(),get on(){return on}}
   },
   // A clock with its own Start and Pause button.
   player(host,step,label='Start'){const c=k.clock(step,on=>b.textContent=on?'Pause':label);const b=k.button(host,label,()=>c.toggle(),true);c.button=b;return c},
   after(ms,fn){const t=setTimeout(fn,ms);ends.push(()=>clearTimeout(t));return t},
   random(seed){let s=seed>>>0||1;return ()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}},
   sound(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;const a=new A();ends.push(()=>a.close());return a},
   // Axes for a plot. Returns the two functions that place a value on the canvas.
   axes(pen,{x0,x1,y0,y1,left=58,right=14,top=16,bottom=42,w,h,xname='',yname='',digits=1,ticks=4,plain=false}){
    const X=x=>left+(w-left-right)*(x-x0)/(x1-x0),Y=y=>h-bottom-(h-top-bottom)*(y-y0)/(y1-y0),muted=k.color('muted'),line=k.color('line')
    // Grid lines stand at round numbers: 1, 2, 2.5 or 5 times a power of ten.
    const marks=(a,b)=>{const raw=(b-a)/ticks,ten=10**Math.floor(Math.log10(raw)),s=ten*[1,2,2.5,5,10].find(m=>m*ten>=raw*.8),out=[];for(let i=Math.ceil(a/s-1e-9);i*s<=b+1e-9*s;i++)out.push(+(i*s).toPrecision(12));return out}
    const f=v=>plain&&Number.isInteger(v)?String(v):Math.abs(v)>=1000?commas(v):round(v,Math.max(digits,Number.isInteger(v)?0:Number.isInteger(+(v*10).toFixed(6))?1:2)).replace(/\.0+$/,'')
    marks(x0,x1).forEach(x=>{k.line(pen,[[X(x),top],[X(x),h-bottom]],line,1);k.text(pen,f(x),X(x),h-bottom+18,muted,X(x)>w-right-8?'right':'center',13)})
    marks(y0,y1).forEach(y=>{k.line(pen,[[left,Y(y)],[w-right,Y(y)]],line,1);k.text(pen,f(y),left-7,Y(y)+4,muted,'right',13)})
    k.text(pen,xname,w-right,h-5,muted,'right',13);k.text(pen,yname,left+5,top+13,muted,'left',13);return [X,Y]
   }
  }
  return k
 }
 // Each subject has one script. It loads when the reader opens its first simulation.
 const loads={}
 function load(topic){
  if(store[topic])return Promise.resolve()
  return loads[topic]??=new Promise((yes,no)=>{const s=document.createElement('script');s.src='assets/topics/'+topic+'.js';s.onload=yes;s.onerror=()=>{delete loads[topic];s.remove();no()};document.head.append(s)})
 }
 function modes(sim){
  const buttons=[...$('#simModes').querySelectorAll('button')],panel=$('#simPlan')
  function show(i){
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   panel.hidden=i===0
   panel.replaceChildren()
   if(!i)return
   const key='notebook-'+sim.id+'-'+i
   panel.innerHTML='<p>'+esc(sim.plan[i-1])+'</p><label>'+(i===1?'Prediction, settings and observations':'Your method and evidence')+'<textarea rows="3" maxlength="4000"></textarea></label><small role="status">Notes stay in this browser when storage is available.</small>'+
    (i===1?'<p>What changed? Name one other possible explanation and a trial that could separate the two.</p>':'<details><summary>Check your result</summary><p>'+esc(sim.plan[2])+'</p></details>')
   const notes=panel.querySelector('textarea')
   notes.value=pref(key)||''
   notes.oninput=()=>{
    pref(key,notes.value)
    let stored=false
    try{stored=localStorage.getItem('cscp-'+key)===notes.value}catch{}
    panel.querySelector('small').textContent=stored?'Saved in this browser':'Storage unavailable. Copy your notes before leaving.'
   }
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i))
  show(0)
 }
 async function open(sim,focus){
  if(shown===sim.id)return
  leave?.();leave=null;shown=sim.id
  const t=sim.topic
  hub.hidden=true;stage.hidden=false;$('#topicIntro').hidden=true
  document.title=sim.name+' · Conscipendium'
  $('#simTopic').textContent=t.name;$('#simTopic').href='lessons.html#'+t.id
  tabs.innerHTML=t.sims.map(s=>'<a href="#'+s.id+'"'+(s.id===sim.id?' aria-current="page"':'')+'>'+esc(s.name)+'</a>').join('')
  $('#simName').textContent=sim.name;$('#simAsk').innerHTML=sim.ask
  $('#simKnow').innerHTML=sim.know
  modes(sim)
  $('#simLinks').innerHTML=sim.lessons.map(l=>'<a href="'+l.url+'">'+esc(l.name)+' · '+esc(l.label)+'</a>').join('')+sim.projects.map(([id,name])=>'<a href="projects.html#'+id+'">Project · '+esc(name)+'</a>').join('')
  const at=topicData.indexOf(t),turn=d=>topicData[(at+d+topicData.length)%topicData.length]
  $('#simNear').innerHTML='<a href="#'+turn(-1).id+'"><small>Previous topic</small>'+esc(turn(-1).name)+'</a><a href="#'+turn(1).id+'"><small>Next topic</small>'+esc(turn(1).name)+'</a>'
  place.innerHTML='<p class="note">Loading…</p>';place.dataset.sim=sim.id
  if(focus){scrollTo(0,0);$('#simName').focus({preventScroll:true})}
  try{await load(t.id)}catch{if(shown===sim.id)place.innerHTML='<p>This simulation could not load. Check that the folder <code>assets</code> is complete, then reload the page.</p>';return}
  if(shown!==sim.id)return
  place.innerHTML='';const k=kit(place,sim)
  leave=()=>{k.close();place.innerHTML=''}
  store[t.id][sim.id](k)
 }
 function close(target){
  leave?.();leave=null;shown='';stage.hidden=true;hub.hidden=false;$('#topicIntro').hidden=false
  document.title='Laboratory · Conscipendium'
  if(target)document.getElementById(target)?.scrollIntoView({block:'center'})
 }
 let first=true
 function route(){
  const id=(location.hash||'').slice(1),t=topicData.find(t=>t.id===id),sim=byId[id]||t?.sims[0],from=shown
  if(sim)open(sim,!first||scrollY>0);else close(id==='bench'?'bench':from)
  first=false
 }
 addEventListener('hashchange',route);addEventListener('pagehide',()=>leave?.())
 // Coming back with the browser's Back button restores the page as it was left, so start the simulation again.
 addEventListener('pageshow',e=>{if(e.persisted){shown='';route()}})
 // The filter looks at names and questions.
 const bench=$('#benchFind')
 bench.parentElement.hidden=false
 bench.oninput=()=>{
  const words=normalized(bench.value).split(' ').filter(Boolean)
  let total=0
  for(const group of $$('#bench details')){
   let count=0
   for(const li of group.querySelectorAll('li')){
    li.hidden=!words.every(w=>li.dataset.find.includes(w))
    if(!li.hidden)count++
   }
   group.hidden=!count
   group.open=!!words.length&&count>0&&count<=12
   group.querySelector('summary span').textContent=count
   total+=count
  }
  $('#benchCount').textContent=total+(total===1?' experiment':' experiments')
 }
 const find=$('#topicFind'),cards=$$('.topicCard')
 find.oninput=()=>{
  const words=normalized(find.value).split(' ').filter(Boolean);let n=0
  cards.forEach(c=>{
   const topic=words.every(w=>c.dataset.find.includes(w));let any=false
   c.querySelectorAll('li').forEach(li=>{const yes=topic||words.every(w=>(li.dataset.find+' '+c.dataset.find).includes(w));li.hidden=!yes;if(yes){any=true;n++}})
   c.hidden=!any
  })
  $('#topicCount').textContent=n+(n===1?' simulation':' simulations');$('#noTopics').hidden=n>0
 }
 $('#topicFilter').hidden=false
 $('#topicRandom').onclick=()=>{const all=Object.keys(byId);location.hash=all[Math.floor(Math.random()*all.length)]}
 route()
})();

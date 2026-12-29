'use strict';
;(function(){
// BEGIN CORE
// Height of the ball after step i of a bounce with n steps down and n steps up.
const even=(i,n)=>{const k=i%(2*n);return Math.abs(1-k/n)}
const real=(i,n)=>{const k=i%(2*n);return 1-((k<=n?k:2*n-k)/n)**2}
// END CORE
const timers=new Set(),halt=()=>{timers.forEach(clearInterval);timers.clear()}
addEventListener('pagehide',halt)
const ground=(y,x0=20,x1=600)=>svgSeg(x0,y,x1,y,'ink',4)
const ball=(x,y,r,live=true)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="'+(live?'var(--red)':'none')+'" stroke="var(--'+(live?'ink':'muted')+')" stroke-width="'+(live?3:2)+'"/>'
// A player calls show(page) for every page, and ends by itself.
function player(button,label,pages,rate,show,end){
 let id=0
 const stop=()=>{if(id){clearInterval(id);timers.delete(id);id=0;$(button).textContent=label;end()}}
 $(button).onclick=()=>{
  if(id){stop();return}
  if(reduceMotion()){end(true);return}
  let i=0;show(0);$(button).textContent='Stop'
  id=setInterval(()=>{if(++i>=pages()){stop();return}show(i)},1000/rate());timers.add(id)
 }
 return stop
}

let speed=3,page=0
const view=i=>{page=i;$('#flipView').innerHTML='<rect x="190" y="12" width="240" height="296" rx="6" fill="var(--paper)" stroke="var(--line)" stroke-width="3"/>'+ground(270,200,420)+ball(310,248-196*real(i,8),20)+svgTag(420,298,'page '+(i%32+1),'muted','end')}
const all=()=>{$('#flipView').innerHTML=ground(290)+Array.from({length:17},(_,i)=>ball(44+i*33,270-220*real(i,8),17,i%8===0)).join('')+svgTag(600,318,'pages 1 to 17, side by side','muted','end')}
const about=()=>$('#flipRateRead').innerHTML='<b>'+speed+' pages in a second.</b> The 32 pages last '+round(32/speed,1)+' seconds, and each stays in view for '+round(1000/speed,0)+' thousandths of a second. '+(speed<8?'You probably see one picture after another.':speed<14?'The jumps begin to join.':'Most people now see one moving ball.')
const stopRate=player('#flipPlay','Flip the pages',()=>speed<6?33:97,()=>speed,view,still=>{if(still)all();else view(0)})
sliders('#flipRateVars',[['Pages in a second',2,24,1,3]],v=>{stopRate();speed=v;about()})
$('#flipStep').onclick=()=>{stopRate();view((page+1)%32)}
view(0)

let mode=0,steps=8,drop=60
const at=i=>(mode?real:even)(i,steps)
const strip=()=>{
 const w=Math.min(62,540/steps)
 $('#flipSpaceView').innerHTML=ground(330)+Array.from({length:steps+1},(_,i)=>ball(40+i*w,312-270*at(i),14,true)+(steps<=10||i%2===0?svgTag(40+i*w,355,i+1,'muted','middle'):'')).join('')
}
const moving=i=>{$('#flipSpaceView').innerHTML=ground(330)+ball(310,304-262*at(i),24)}
function space(){
 stopSpace();strip()
 $('#flipTable').innerHTML=Array.from({length:steps+1},(_,i)=>'<tr><td>'+(i+1)+'</td><td>'+round(drop*at(i),1)+'</td></tr>').join('')
 const first=drop*(1-at(1)),last=drop*at(steps-1),t=steps/16
 $('#flipSpaceRead').innerHTML='<b>The first step is '+round(first,1)+' mm and the last is '+round(last,1)+' mm.</b> '+(mode?'The ball gains speed on the whole way down. At 16 pages in a second this fall lasts '+round(t,2)+' s, like a real fall from '+round(9.81*t*t/2,1)+' m.':'Every step is the same, so the ball neither gains speed nor slows down.')
}
const stopSpace=player('#flipSpacePlay','Play the bounce',()=>steps*2*3+1,()=>16,moving,strip)
bank('#flipSpace',['Even steps','A real fall'],i=>{mode=i;space()},-1)
$$('#flipSpace button')[0]?.setAttribute('aria-pressed','true')
sliders('#flipSpaceVars',[['Steps from the top to the ground',4,16,1,8],['Height of the fall on the sheet (mm)',20,100,5,60]],(n,h)=>{steps=n;drop=h;space()})

askSeries('flipCase',[
 ['A pendulum swings, but it looks like a windshield wiper.',1,'A pendulum slows down before it turns. Draw the pictures closer together at both ends.',['Draw fewer pages','Crowd the drawings near both ends of the swing','Make the pendulum longer']],
 ['A fish swims past, and the seaweed behind it shivers.',0,'Things at rest have to stand in the same place on every page. Trace them from the sheet below.',['Trace the seaweed from the sheet below each time','Draw the fish darker','Flip more slowly']],
 ['A ball bounces and seems to grow each time it hits the ground.',2,'A squashed ball gets wider and lower at once. If only the width changes, there is suddenly more ball.',['Leave out the ground','Add pages at the top','Make it lower when you make it wider']],
 ['A flower opens in half a second. It should take two.',1,'At 16 pages in a second, two seconds need 32 pages. Half a second has only 8, so 24 are missing.',['Flip it backward','Add about 24 pages','Draw a larger flower']]
],[],'Choose an answer.')
})();

;(function(){
const LABELS=['circle','square','triangle'],N=16,slot='dataset-drawings'
// BEGIN CORE
// Ink depends on the distance from the center of each square to the nearest stroke.
function rasterize(strokes,width=.75){
 let out='x'
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let near=99
  for(const s of strokes)for(let i=0;i<s.length;i++){
   const [ax,ay]=s[Math.max(0,i-1)],[bx,by]=s[i],dx=bx-ax,dy=by-ay,len=dx*dx+dy*dy
   const t=len?Math.max(0,Math.min(1,((x+.5-ax)*dx+(y+.5-ay)*dy)/len)):0
   near=Math.min(near,Math.hypot(x+.5-ax-t*dx,y+.5-ay-t*dy))
  }
  out+=Math.round(9*Math.max(0,Math.min(1,width+.5-near)))
 }
 return out
}
function toCsv(rows){return 'id,label,person,session,check,pixels\n'+rows.map(r=>[r.id,r.label,r.person,r.session,r.check||'',r.pixels].join(',')+'\n').join('')}
// A repeatable source of chance, so every reader receives the same practice file.
function chance(seed){return ()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function practiceSet(more=false){
 const r=chance(more?1223:20261222),between=(a,b)=>a+(b-a)*r(),rows=[]
 for(let p=more?11:1;p<=(more?30:10);p++){
  const person='S'+String(p).padStart(2,'0')
  const size=between(3.3,6.2),wobble=between(.15,.75),slant=between(-.4,.4),soft=between(0,.4),pen=between(.5,1),off=[between(-1.2,1.2),between(-1.2,1.2)],gap=between(-.25,.45)
  for(let session=1;session<=2;session++)for(const label of LABELS)for(let k=1;k<=8;k++){
   const rad=size*between(.8,1.15),stretch=between(.8,1.2),turn=slant+between(-.2,.2),cx=8+off[0]+between(-.7,.7),cy=8+off[1]+between(-.7,.7)
   const corners=label==='triangle'?[-90,30,150]:label==='square'?[-135,-45,45,135]:null,pts=[]
   const total=Math.PI*2-gap*between(.2,1)
   for(let i=0;i<=40;i++){
    const a=i/40*total
    let u,v
    if(corners){
     const f=a/(Math.PI*2)*corners.length,c=Math.min(corners.length-1,Math.floor(f)),q=f-c
     const [m,n]=[corners[c],corners[(c+1)%corners.length]].map(d=>d*Math.PI/180)
     u=Math.cos(m)*(1-q)+Math.cos(n)*q;v=Math.sin(m)*(1-q)+Math.sin(n)*q
     const round=soft*between(.7,1),far=Math.hypot(u,v)||1
     u=u*(1-round)+u/far*.82*round;v=v*(1-round)+v/far*.82*round
    }else{u=Math.cos(a-1.57);v=Math.sin(a-1.57)}
    u*=stretch
    const s=Math.sin(turn),o=Math.cos(turn)
    pts.push([cx+rad*(u*o-v*s)+between(-wobble,wobble)*.6,cy+rad*(u*s+v*o)+between(-wobble,wobble)*.6])
   }
   rows.push({id:person+'-'+session+'-'+label.slice(0,2)+k,label,person,session,check:'',pixels:rasterize([pts],pen)})
  }
 }
 if(more)return rows
 // Faults planted for the audit to find, and two wrong labels that only a person can see.
 rows[17].label+='s';rows[90].label=rows[90].label[0].toUpperCase()+rows[90].label.slice(1)
 rows[140].pixels='x'+'0'.repeat(256);rows[301].pixels='x'+'0'.repeat(250)+'000321'
 rows.splice(200,0,{...rows[199]});rows.splice(333,0,{...rows[330],id:rows[330].id+'b'})
 rows.push({...rows[60],id:'S10-2-again',label:rows[60].label==='square'?'triangle':'square'})
 for(const id of ['S03-1-tr4','S07-2-sq2']){const w=rows.find(x=>x.id===id);w.label='circle';w.check='different'}
 return rows
}
// END CORE
let rows=[]
try{rows=JSON.parse(pref(slot)||'[]')}catch{}
let strokes=[],label=0,testing=null,reviewed=null
const pad=$('#dsPad'),read=$('#dsRead')
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const code=()=>$('#dsPerson').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)
const picture=(pixels,side)=>'<svg viewBox="0 0 16 16" width="'+side+'" height="'+side+'" aria-hidden="true" shape-rendering="crispEdges"><rect width="16" height="16" fill="var(--soft)"/>'+[...pixels.slice(1)].map((v,i)=>+v?'<rect x="'+i%16+'" y="'+Math.floor(i/16)+'" width="1" height="1" fill="var(--ink)" opacity="'+(v/9).toFixed(2)+'"/>':'').join('')+'</svg>'
const keep=()=>pref(slot,JSON.stringify(rows))
function ink(){
 pad.innerHTML='<rect width="320" height="320" fill="var(--soft)"/><path d="M160 0V320M0 160H320" stroke="var(--line)"/>'+strokes.map(s=>'<polyline points="'+s.map(([x,y])=>x*20+','+y*20).join(' ')+'" fill="none" stroke="var(--ink)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>').join('')
 $('#dsSmall').innerHTML=picture(rasterize(strokes),112)
}
function summary(){
 const people=[...new Set(rows.map(r=>r.person))].sort()
 $('#dsTable').innerHTML=people.length?'<table><tr><th>Person</th>'+LABELS.map(l=>'<th>'+l+'</th>').join('')+'</tr>'+people.map(p=>'<tr><td>'+esc(p)+'</td>'+LABELS.map(l=>'<td>'+rows.filter(r=>r.person===p&&r.label===l).length+'</td>').join('')+'</tr>').join('')+'</table>':'<p>No drawings yet.</p>'
 $('#dsRecent').innerHTML=rows.slice(-8).map(r=>picture(r.pixels,44)).join('')
 for(const id of ['#dsSave','#dsUndo'])$(id).disabled=!rows.length
}
bank('#dsLabels',LABELS,i=>{label=i;read.textContent='Draw one '+LABELS[i]+', then keep it.'})
let drawing=false
const spot=e=>{const b=pad.getBoundingClientRect();return [16*(e.clientX-b.left)/b.width,16*(e.clientY-b.top)/b.height]}
pad.onpointerdown=e=>{e.preventDefault();drawing=true;pad.setPointerCapture?.(e.pointerId);strokes.push([spot(e)]);ink()}
pad.onpointermove=e=>{if(!drawing)return;strokes.at(-1).push(spot(e));ink()}
pad.onpointerup=pad.onpointercancel=()=>{drawing=false}
$('#dsClear').onclick=()=>{strokes=[];ink()}
$('#dsKeep').onclick=()=>{
 const person=code()
 if(!person){read.textContent='Enter a person code such as P1 first.';return}
 if(!strokes.length){read.textContent='The paper is blank. Draw a '+LABELS[label]+' first.';return}
 const session=today(),n=rows.reduce((m,r)=>r.person===person&&r.session===session?Math.max(m,+r.id.split('-').at(-1)):m,0)+1
 rows.push({id:person+'-'+session.replaceAll('-','')+'-'+String(n).padStart(3,'0'),label:LABELS[label],person,session,check:'',pixels:rasterize(strokes)})
 strokes=[];keep();ink();summary()
 // Move to the next shape so that no label is drawn in one long run.
 $$('#dsLabels button')[(label+1)%3].onclick()
 read.textContent='Kept. '+rows.length+' in total. Now draw one '+LABELS[label]+'.'
}
$('#dsUndo').onclick=()=>{const r=rows.pop();keep();summary();read.textContent='Removed '+r.id+'.'}
function save(name,text){const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('#dsSave').onclick=()=>save('raw.csv',toCsv(rows))
$('#dsPractice').onclick=()=>save('raw.csv',toCsv(practiceSet()))
$('#dsMore').onclick=()=>save('raw-more.csv',toCsv(practiceSet(true)))
let armed=false
$('#dsEmpty').onclick=()=>{
 if(!rows.length){read.textContent='There is nothing to delete.';return}
 if(!armed){armed=true;$('#dsEmpty').textContent='Delete all '+rows.length+' drawings?';return}
 armed=false;rows=[];keep();summary();$('#dsEmpty').textContent='Delete everything';read.textContent='All drawings deleted from this browser.'
}
// Blind check. The second person never sees the label or the id.
function nextCheck(){
 const left=rows.filter(r=>!r.check),done=rows.filter(r=>r.check),same=done.filter(r=>r.check==='same').length
 testing=left.length?left[Math.floor(Math.random()*left.length)]:null
 $('#dsBlind').innerHTML=testing?picture(testing.pixels,176):''
 $('#dsBlindRead').textContent=(testing?left.length+' left to check. ':rows.length?'Every drawing is checked. ':'Keep some drawings first. ')+(done.length?'The second person agreed on '+same+' of '+done.length+' ('+Math.round(100*same/done.length)+'%).':'')
}
bank('#dsAnswer',[...LABELS,'I cannot tell'],i=>{
 if(testing){testing.check=i===3?'unclear':LABELS[i]===testing.label?'same':'different';keep()}
 $$('#dsAnswer button').forEach(b=>b.setAttribute('aria-pressed','false'))
 nextCheck()
},-1)
$('#dsStart').onclick=nextCheck
// Look up any drawing in a downloaded file. The file is read here and goes nowhere else.
let shelf=new Map()
function find(){
 const wanted=$('#dsIds').value.replace(/\([^)]*\)/g,' ').split(/[\s,]+/).filter(Boolean).slice(0,60)
 if(!shelf.size){$('#dsLookRead').textContent='Choose a raw.csv file first.';return}
 const hits=wanted.filter(id=>shelf.has(id))
 $('#dsFound').innerHTML=hits.map(id=>'<figure>'+picture(shelf.get(id)[1],96)+'<figcaption>'+esc(id)+'<br>labeled '+esc(shelf.get(id)[0])+'</figcaption></figure>').join('')
 $('#dsLookRead').textContent=hits.length+' of '+wanted.length+' ids found among '+shelf.size+' drawings.'
}
$('#dsFile').onchange=async e=>{
 shelf=new Map()
 for(const f of e.target.files)for(const line of (await f.text()).split(/\r?\n/).slice(1)){
  const v=line.split(',')
  if(v.length===6&&/^x\d{256}$/.test(v[5])&&!shelf.has(v[0]))shelf.set(v[0],[v[1],v[5]])
 }
 find()
}
$('#dsFind').onclick=find
// The choice shows the commands of one system and hides the other.
const systems=['unix','windows']
bank('#dsSystem',['macOS or Linux','Windows'],i=>when('os',systems[i]),/Windows/.test(globalThis.navigator?.userAgent||'')?1:0)
ink();summary()
})();

'use strict';
;(function(){
function nextRow(row,rule,ring){
 const n=row.length
 return row.map((c,i)=>{
  const l=i?row[i-1]:ring?row[n-1]:0,r=i<n-1?row[i+1]:ring?row[0]:0
  return (rule>>(4*l+2*c+r))&1
 })
}
sliders('#caSet',[['Rule',0,255,1,90],['Ticks',0,32,1,8],['Seed position',-15,15,1,0],['Ring (1 = yes)',0,1,1,0]],(rule,t,seed,ring)=>{
 let row=Array.from({length:31},(_,i)=>+(i===seed+15)),path=''
 const h=Math.min(20,320/(t+1))
 for(let j=0;j<=t;j++){
  row.forEach((c,i)=>{if(c)path+='M'+(20*i+1)+' '+(j*h+1)+'h18v'+(h-1)+'h-18Z'})
  if(j<t)row=nextRow(row,rule,ring)
 }
 const end=h*(t+1)+4
 $('#caPlot').setAttribute('viewBox','0 0 620 '+(end+5))
 $('#caPlot').innerHTML='<rect width="620" height="'+(end-4)+'" fill="var(--soft)"/>'+(path?'<path fill="var(--ink)" d="'+path+'"/>':'')+'<path stroke="var(--red)" stroke-width="3" d="M0 '+end+'h620"/>'
 const positions=row.flatMap((x,i)=>x?[i-15]:[])
 $('#caRead').textContent=(ring?'Ring':'White exterior')+'. At tick '+t+', '+positions.length+' marked. Positions '+(positions.join(', ')||'none')+'.'
 $('#caRule').textContent=Array.from({length:8},(_,i)=>(7-i).toString(2).padStart(3,'0')+' → '+((rule>>(7-i))&1)).join('  ·  ')
})

// The Game of Life on an unbounded plane. A live cell is stored as the text "x,y".
const patterns=[
 ['Row of three',['###']],
 ['Glider',['.#.','..#','###']],
 ['R-pentomino',['.##','##.','.#.']],
 ['Row of ten',['##########']]
]
function start(rows){
 const live=new Set(),left=Math.floor(rows[0].length/2),top=Math.floor(rows.length/2)
 rows.forEach((row,y)=>[...row].forEach((mark,x)=>{if(mark==='#')live.add((x-left)+','+(y-top))}))
 return live
}
function nextGeneration(live){
 const neighbors=new Map()
 for(const cell of live){
  const [x,y]=cell.split(',').map(Number)
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   if(!dx&&!dy)continue
   const key=(x+dx)+','+(y+dy)
   neighbors.set(key,(neighbors.get(key)||0)+1)
  }
 }
 const born=new Set()
 for(const [cell,count] of neighbors)if(count===3||(count===2&&live.has(cell)))born.add(cell)
 return born
}
let chosen=1,generation=0
function draw(){
 let live=start(patterns[chosen][1])
 for(let i=0;i<generation;i++)live=nextGeneration(live)
 let path='',outside=0
 for(const cell of live){
  const [x,y]=cell.split(',').map(Number)
  if(Math.abs(x)>30||Math.abs(y)>30){outside++;continue}
  path+='M'+(10*x+306)+' '+(10*y+306)+'h9v9h-9z'
 }
 $('#lifePlot').innerHTML='<rect width="620" height="620" fill="var(--soft)"/><path d="'+path+'" fill="var(--ink)"/>'
 $('#lifeRead').textContent=patterns[chosen][0]+', generation '+generation+'. Live cells: '+live.size+(outside?', of which '+outside+' lie outside the window.':'.')
}
bank('#lifeSet',patterns.map(pattern=>pattern[0]),choice=>{chosen=choice;draw()},1)
range($('#lifeTime'),'lifeAge','Generation',0,300,1,0,value=>{generation=value;draw()})
})();

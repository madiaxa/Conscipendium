'use strict'
// Practice a position locally. Squares run from a1 = 0 through h8 = 63.
// A state stores placement, side to move, castling rights and the en passant target.
const studyChess=(()=>{
 const files='abcdefgh',squares=Array.from({length:64},(_,i)=>i)
 const file=s=>s%8,rank=s=>Math.floor(s/8),name=s=>files[file(s)]+(rank(s)+1)
 const at=s=>s==='-'?-1:files.indexOf(s[0])+8*(+s[1]-1)
 const white=p=>p===p.toUpperCase()
 const names={k:'king',q:'queen',b:'bishop',r:'rook',n:'knight',p:'pawn'}
 const side=w=>w?'White':'Black'
 const describe=p=>p?side(white(p))+' '+names[p.toLowerCase()]:'empty'
 function read(fen){
  const [rows,who,rights,ep,,number]=fen.split(' ')
  return {b:rows.split('/').reverse().join('').replace(/[1-8]/g,n=>'.'.repeat(+n)).split('').map(v=>v==='.'?'':v),w:who==='w',rights,ep:at(ep),number:+number||1}
 }
 function attacks(b,s,t){
  if(s===t||!b[s])return false
  const dx=file(t)-file(s),dy=rank(t)-rank(s),x=Math.abs(dx),y=Math.abs(dy)
  switch(b[s].toLowerCase()){
   case 'p':return x===1&&dy===(white(b[s])?1:-1)
   case 'n':return x*y===2
   case 'k':return Math.max(x,y)===1
   case 'r':if(x&&y)return false;break
   case 'b':if(x!==y)return false;break
   case 'q':if(x&&y&&x!==y)return false
  }
  const stride=Math.sign(dx)+8*Math.sign(dy)
  for(let j=s+stride;j!==t;j+=stride)if(b[j])return false
  return true
 }
 const attacked=(b,t,by)=>squares.some(s=>b[s]&&white(b[s])===by&&attacks(b,s,t))
 const check=(b,w)=>attacked(b,b.indexOf(w?'K':'k'),!w)
 function play(state,m){
  const {w,ep}=state,b=state.b.slice(),i=at(m),j=at(m.slice(2)),p=b[i]
  if(p.toLowerCase()==='p'&&j===ep)b[j+(w?-8:8)]=''
  if(p.toLowerCase()==='k'&&Math.abs(i-j)===2){
   const h=j>i?i+3:i-4
   b[(i+j)/2]=b[h];b[h]=''
  }
  b[j]=m[4]?(w?m[4].toUpperCase():m[4]):p;b[i]=''
  const rights=state.rights.replace(/[KQkq]/g,r=>{
   const corner={K:7,Q:0,k:63,q:56}[r]
   return i===corner||j===corner||i===(white(r)?4:60)?'':r
  })
  return {b,w:!w,rights,number:state.number+(w?0:1),ep:p.toLowerCase()==='p'&&Math.abs(i-j)===16?(i+j)/2:-1}
 }
 function legal(state){
  const {b,w,rights,ep}=state,out=[]
  function tryMove(i,j,suffix=''){
   const m=name(i)+name(j)+suffix
   if(!check(play(state,m).b,w))out.push(m)
  }
  for(const i of squares){
   if(!b[i]||white(b[i])!==w)continue
   const kind=b[i].toLowerCase()
   for(const j of squares){
    if(b[j]&&white(b[j])===w)continue
    if(kind==='p'){
     const d=w?8:-8
     if(b[j]||j===ep){if(!attacks(b,i,j))continue}
     else if(j!==i+d&&!(rank(i)===(w?1:6)&&j===i+2*d&&!b[i+d]))continue
     if(rank(j)===0||rank(j)===7){for(const p of 'qrbn')tryMove(i,j,p);continue}
    }else if(!attacks(b,i,j))continue
    tryMove(i,j)
   }
   if(kind==='k'&&!check(b,w)){
    for(const dir of [1,-1]){
     const r=dir===1?'K':'Q',corner=i+(dir===1?3:-4)
     if(!rights.includes(w?r:r.toLowerCase())||b[corner]!== (w?'R':'r'))continue
     if(b[i+dir]||b[i+2*dir]||(dir<0&&b[i-3]))continue
     if(!check(play(state,name(i)+name(i+dir)).b,w))tryMove(i,i+2*dir)
    }
   }
  }
  return out
 }
 function notation(state,m,moves,next,answers){
  const i=at(m),j=at(m.slice(2)),piece=state.b[i].toUpperCase(),capture=state.b[j]||piece==='P'&&j===state.ep
  let start=piece
  if(piece==='P')start=capture?m[0]:''
  else{
   const rivals=moves.filter(v=>v!==m&&v.slice(2)===m.slice(2)&&state.b[at(v)]===state.b[i])
   if(rivals.length)start+=!rivals.some(v=>v[0]===m[0])?m[0]:!rivals.some(v=>v[1]===m[1])?m[1]:name(i)
  }
  const move=piece==='K'&&Math.abs(i-j)===2?(j>i?'O-O':'O-O-O'):start+(capture?'x':'')+name(j)+(m[4]?'='+m[4].toUpperCase():'')
  return move+(check(next.b,next.w)?(answers.length?'+':'#'):'')
 }
 function mount(id,choices){
  const box=document.getElementById(id)
  box.insertAdjacentHTML('beforeend','<div class="cbLesson"><div class="cbGrid" data-cb="grid" role="group" aria-label="Chessboard. Use arrow keys and Enter."></div><div class="cbTools"><label>Starting position<select data-cb="pick"></select></label><div class="valueBox" data-cb="report" role="status"></div><div class="run"><button type="button" data-cb="next" class="primary">Next example move</button><button type="button" data-cb="undo">Undo</button><button type="button" data-cb="reset">Reset</button></div><div class="run"><button type="button" data-cb="inspect">Inspect a square</button><button type="button" data-cb="flip">Flip board</button><button type="button" data-cb="mask">Hide pieces</button></div><label>Promote to<select data-cb="promo"><option value="q">Queen</option><option value="r">Rook</option><option value="b">Bishop</option><option value="n">Knight</option></select></label><p data-cb="score" class="note"></p></div></div>')
  const get=k=>box.querySelector('[data-cb="'+k+'"]')
  const grid=get('grid'),report=get('report'),pick=get('pick'),promo=get('promo')
  pick.innerHTML=choices.map(([label],i)=>'<option value="'+i+'">'+esc(label)+'</option>').join('')
  pick.parentElement.hidden=choices.length===1
  let pos,moves,line,hist,selected,flipped=false,inspect=false,hide=false,focus=4
  const cells=squares.map(()=>document.createElement('button'))
  const square=i=>flipped?63-i:i
  const index=k=>square((7-rank(k))*8+file(k))
  function reset(){
   const [,fen,route]=choices[+pick.value]
   line=route?route.split(' '):[]
   pos=read(fen);hist=[];selected=-1;hide=false;inspect=false;moves=legal(pos)
   draw()
  }
  function take(m){
   const next=play(pos,m),answers=legal(next)
   hist.push({pos,m,words:notation(pos,m,moves,next,answers)})
   pos=next;moves=answers;selected=-1;hide=false;draw()
  }
  function use(s){
   if(hide)return
   if(inspect){selected=s;draw();return}
   const move=moves.find(m=>at(m)===selected&&at(m.slice(2))===s&&(!m[4]||m[4]===promo.value))
   if(move){take(move);return}
   selected=selected===s?-1:s;draw()
  }
  function draw(){
   const b=pos.b,last=hist.at(-1)?.m,targets=moves.filter(m=>at(m)===selected)
   const watchers=inspect&&selected>=0?squares.filter(s=>attacks(b,s,selected)):[]
   const threat=check(b,pos.w),guide=line.length>hist.length&&hist.every((entry,i)=>entry.m===line[i])
   const status=moves.length?side(pos.w)+' to move'+(threat?' in check':''):threat?'Checkmate. '+side(!pos.w)+' wins.':'Stalemate. Draw.'
   let note=''
   if(selected>=0){
    note=describe(b[selected])+' on '+name(selected)+'. '
    if(inspect)note+=watchers.length?'Attacked or defended by '+watchers.map(i=>describe(b[i])+' on '+name(i)).join(', ')+'.':'No piece bears on this square.'
    else if(targets.length)note+='Legal destinations · '+[...new Set(targets.map(m=>m.slice(2,4)))].join(', ')
    else note+=!b[selected]||white(b[selected])!==pos.w?'Select a '+side(pos.w)+' piece.':'No legal move for this piece.'
   }
   cells.forEach((el,k)=>{
    const s=index(k),piece=b[s],mark=targets.some(m=>at(m.slice(2))===s),watched=watchers.includes(s)
    const moved=last&&(at(last)===s||at(last.slice(2))===s)
    el.className='cbCell'+((file(s)+rank(s))%2?'':' cbDark')+(s===selected?' cbChosen':'')+(mark?' cbTarget':'')+(watched?' cbWatch':'')+(moved&&!hide?' cbLast':'')
    const glyph=piece&&!hide?String.fromCodePoint(9818+'kqrbnp'.indexOf(piece.toLowerCase()))+'\uFE0E':''
    el.innerHTML='<span class="'+(piece&&white(piece)?'cbLight':'cbBlack')+'">'+glyph+'</span>'+(file(k)===0?'<small>'+name(s)[1]+'</small>':'')+(k>=56?'<small class="cbFile">'+name(s)[0]+'</small>':'')
    el.setAttribute('aria-label',name(s)+(hide?'':', '+describe(piece)+(mark?', legal destination':'')+(watched?', bears on selection':'')+(s===selected?', selected':'')))
    el.tabIndex=s===focus?0:-1
   })
   report.textContent=hide?'Recall the position, then show the pieces to check.':status+' '+note
   get('score').textContent=hide?'':hist.map((h,k)=>(h.pos.w?h.pos.number+'. ':k?'':h.pos.number+'... ')+h.words).join(' ')
   get('undo').disabled=!hist.length
   get('next').hidden=!line.length;get('next').disabled=!guide||hide
   get('inspect').setAttribute('aria-pressed',String(inspect));get('inspect').textContent=inspect?'Return to moves':'Inspect a square'
   get('mask').textContent=hide?'Show pieces':'Hide pieces'
  }
  cells.forEach((el,k)=>{
   el.type='button'
   el.onclick=()=>{focus=index(k);use(focus)}
   el.onkeydown=e=>{
    const d={ArrowRight:1,ArrowLeft:-1,ArrowUp:-8,ArrowDown:8}[e.key]
    if(!d)return
    e.preventDefault()
    if(!cells[k+d]||Math.abs(file(k+d)-file(k))>1)return
    focus=index(k+d);el.tabIndex=-1;cells[k+d].tabIndex=0;cells[k+d].focus()
   }
   grid.appendChild(el)
  })
  pick.onchange=reset;get('reset').onclick=reset
  get('undo').onclick=()=>{if(hist.length){pos=hist.pop().pos;moves=legal(pos);selected=-1;hide=false;draw()}}
  get('flip').onclick=()=>{flipped=!flipped;draw()}
  get('inspect').onclick=()=>{inspect=!inspect;selected=-1;hide=false;draw()}
  get('mask').onclick=()=>{hide=!hide;selected=-1;draw()}
  get('next').onclick=()=>{if(!get('next').disabled)take(line[hist.length])}
  reset()
 }
 return {mount,read,legal,play,notation,attacks}
})();

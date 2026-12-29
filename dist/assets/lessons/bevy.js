'use strict';
;(function(){
 // The map, the words and the pictures below are copied from the tested Rust project when this file is made.
 const MAP=["########################","#~~~~~~#######,,..######","#~~~~~~##s...m..h..#####","#..L...##.######...,####","#.=O=..##.#######.######","#.=...,##.####....######","#.=RRR.##.m..,.######,##","#.=RRR.#####.######..,.#","#.=WWW.#####.#####.,...#","#.==@=======.##,,..D...#","#.,...,##..=.##m##.,...#","##..h.###..=....###..,.#","#########..===..####.###","###########....,########","########################"]
 const PAGES={"Hello":["Mind the step. It is dark with the harbor lantern out.",[["Why is it out?","Lantern"],["Good night.",null]]],"Lantern":["A dusk moth as big as a door took the ember. It sits in the clearing, east past the woods.",[["I will get it back.","Promise"],["Are there other moths?","Moths"],["That is not my problem.",null]]],"Moths":["Small ones. Fight those first and you will learn. I left my staff up north when I ran.",[["I will get the ember.","Promise"],["Good night.",null]]],"Promise":["Take this honey. When the big one spreads its wings, guard yourself. Do not swing.",[["Thank you.",null]]],"Waiting":["No light yet. Look for my staff in the north, and eat if you are hurt.",[["I am going.",null]]],"Return":["You are glowing. Is that the ember?",[["Here. Light the lantern.","Lit"],["Not yet.",null]]],"Lit":["There. Now the boats can find us. Thank you.",[["Good night, Oda.",null]]],"After":["Listen. Oars. They saw the light.",[["Good night, Oda.",null]]]}
 const PALETTE={"k":"#1d1f2b","g":"#6a9c4f","G":"#5a8a47","l":"#82b05c","p":"#cfae78","P":"#b8945f","w":"#3f78a8","W":"#6aa5cc","b":"#8a5a38","B":"#553521","t":"#2b5638","T":"#3f7a46","s":"#9a9eae","S":"#6d7186","r":"#b04a3f","R":"#85342f","y":"#f4c95d","Y":"#e07b39","f":"#ebbd95","c":"#4a6bb0","C":"#33497d","h":"#e3e3e8","m":"#a795c4","M":"#5f4f80","x":"#f7f5f2"}
 const NAMES=["Grass","Path","Water","Tree","Wall","Roof","Flowers","Lantern, dark","You","Oda","Moth","Dusk moth","Honey","Staff","Ember","Lantern, lit"]
 const TILES=["gggggggggggggggggggggggggggggggggGgggggggllgllggggggggGGgggggggggllggggggGGggggggggllgggggggggggggGGllgggggggggggggggggGGgggggggggggggggggggggggggGGgggggggggggggGllgggggggggggggggggggggggGGgggggggggggggggggggggggggggggggggggggggggggglgggggggggggggggggggggg","ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppPPppppppppppPPppppppppppppppppPppppPPppppppppppPppppppppppppppppppppppppPPppppppppppppppPPpPppPppppppppppppppppppppppppppPpppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp","wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwWWWWwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwWWWWwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwWWWwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwWWWwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwWWWWwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww","gggggggggggggggggggggkkkkkkggggggGgkkTTTTTTkklggggkTTTllTTTTTkggglkTTllTTTTTtkgggkTTTlTTTTTTttkggkTTTTTTTTTtttkggkTTTTTlTTTtttkggkTTTTTTTTttttkgggkTTTTTTttttkgggGkttTTTtttttkgggggkkttttttkkggggggggkkBbkkgggggggggggkBbkgggggggggggGkBbkGgggggggggggGkkGgggggg","sssSsssssssSsssssssSsssssssSsssssssSsssssssSssssSSSSSSSSSSSSSSSSsssssssSsssssssSsssssssSsssssssSsssssssSsssssssSSSSSSSSSSSSSSSSSsssSsssssssSsssssssSsssssssSsssssssSsssssssSssssSSSSSSSSSSSSSSSSsssssssSsssssssSsssssssSsssssssSsssssssSsssssssSSSSSSSSSSSSSSSSS","rrrrrrrrrrrrrrrrrrRrrrRrrrRrrrRrrrRrrrRrrrRrrrRrRRRRRRRRRRRRRRRRrrrrrrrrrrrrrrrrRrrrRrrrRrrrRrrrRrrrRrrrRrrrRrrrRRRRRRRRRRRRRRRRrrrrrrrrrrrrrrrrrrRrrrRrrrRrrrRrrrRrrrRrrrRrrrRrRRRRRRRRRRRRRRRRrrrrrrrrrrrrrrrrRrrrRrrrRrrrRrrrRrrrRrrrRrrrRrrrRRRRRRRRRRRRRRRR","gggggggggggggggggggxgggggggggggggGxyxggggllgYlgggggxggGGgggYyYgggllGgggggGGgYggggggllggxggggGgggggGGllxyxggggggggggggggxGggggggggggggggGggggxgggggYGgggggggxyxgggYyYggggggggxgggggYggggggggGGgggggGgggYggggggggggggggYyYggggggggggggggYgglggggggggggggGggggggggg","......kkkk...........kSSSSk.........kSSSSSSk........kkkkkkkk........kCCkkCCk........kCCkkCCk........kCCkkCCk........kkkkkkkk.........kSSSSk...........kSSk............kSSk............kSSk............kSSk............kSSk...........kSSSSk..........kkkkkk.....",".....................kkkkkk.........kbbbbbbk.......kbbbbbbbbk......kbffffffbk......kbfkffkfbk.......kffffffk........kkffffkk.......kcyyyyyyck.....kccccccccCCk....kckccccccCkk....kfkccccccCkfk....kkccccccCkk......kBBBBBBk........kBBkkBBk.........kk..kk.....",".....kkkkkk.........khhhhhhk.......khhhhhhhhk......khffffffhk......khfkffkfhk......khffffffhk......khhfRRfhhk......kkhhhhhhkk.....krrkhhhhkrrk....krrrkhhkrrRk....krkrrkkrrRkrk...kfkrrrrrrRkfk....kkrrrrrRRkk.....krrrrrrrRRk.....krrrrrrRRRk.....kkkkkkkkkkk..",".....................................k....k...........k..k........kkk.kkkk.kkk...kmmmkMMMMkmmmk..kmymmkyykmmymk..kmmmmkMMkmmmmk...kmmmkMMkmmmk.....kkmkMMkmkk......kmmkMMkmmk......kmmkMMkmmk.......kk.kk.kk....................................................","..k..........k.....k........k...kkkkk.kkkk.kkkkkkMMMMkMMMMkMMMMkkMRRMMkYYkMMRRMkkMRyRMkMMkMRyRMkkMMRMMkMMkMMRMMkkMMMMMkMMkMMMMMk.kMmMMkMMkMMmMk...kMMMkMMkMMMk....kkMMkMMkMMkk...kMMMMkMMkMMMMk..kMRMMkMMkMMRMk..kMMMk.kk.kMMMk...kkk......kkk..................","....................................................kkkkkkkk........kbbbbbbk........kkkkkkkk.......kyyyyyyyyk......kyxyyyyyYk......kyxyyyyyYk......kxxxxxxxxk......kxxYYYYxxk......kxxxxxxxxk......kyyyyyyYYk.......kYYYYYYk.........kkkkkk.....................","...........................kkk............kbbbk..........kbkkbk..........kbk.kk.........kbbk...........kbbk...........kbbk...........kbbk............kbk............kbbk...........kbbk...........kbbk............kbk..............k............................",".......................k..............kYk.............kYYk...........kYYYk...........kYyYYk.........kYYyyYYk.......kYYyyyyYk.......kYyyxyyYYk......kYyxxxyyYk......kYyxxxyyYk......kYYyxxyYYk.......kYYyyYYk.........kYYYYk...........kkkk......................","......kkkk...........kSSSSk.........kSSSSSSk........kkkkkkkk........kyykkyyk........kyYkkYyk........kyykkyyk........kkkkkkkk.........kSSSSk...........kSSk............kSSk............kSSk............kSSk............kSSk...........kSSSSk..........kkkkkk....."]
 const INK_NAMES={"k":"Outline","g":"Grass green","G":"Dark grass","l":"Light grass","p":"Sand","P":"Dark sand","w":"Water blue","W":"Light water","b":"Brown","B":"Dark brown","t":"Dark leaf","T":"Leaf","s":"Stone","S":"Dark stone","r":"Red","R":"Dark red","y":"Yellow","Y":"Orange","f":"Skin","c":"Blue","C":"Dark blue","h":"Light gray","m":"Lilac","M":"Purple","x":"White"}
 let art=TILES.slice()
 const say=(el,text)=>{$(el).textContent=text}

 // BEGIN CORE
 const FOES={m:{name:'Moth',tile:10,hp:12,attack:4,defense:1,xp:4},D:{name:'Dusk moth',tile:11,hp:36,attack:5,defense:2,xp:20}}
 const ITEMS={h:['Honey',12,'Eat it to restore 10 health.'],s:['Walking staff',13,'Hold it to hit 2 points harder.'],e:['Ember',14,'Warm, and brighter than it should be. It belongs in a lantern.']}
 const CHOICES=['Strike','Guard','Eat honey','Run']
 const STEP={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}
 const letter=(c,r)=>(MAP[r]||'')[c]||'#'
 const damage=(attack,defense,roll)=>Math.max(1,attack-defense+roll)
 const guarded=hit=>Math.ceil(hit/3)
 function newGame(random=Math.random){
  const roll=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1)),things=[]
  let start=[0,0]
  MAP.forEach((line,r)=>[...line].forEach((k,c)=>{if(k==='@')start=[c,r];else if('OLhsmD'.includes(k))things.push({k,c,r})}))
  const g={screen:'explore',at:start.slice(),face:[0,1],flip:false,things,bag:[],cursor:0,note:'',promised:false,lit:false,page:'Hello',battle:null,hero:{hp:20,max:20,attack:5,defense:1,level:1,xp:0,staff:false}}
  const count=k=>g.bag.find(s=>s[0]===k)?.[1]||0
  const add=k=>{const s=g.bag.find(s=>s[0]===k);if(s)s[1]++;else g.bag.push([k,1])}
  const take=k=>{const i=g.bag.findIndex(s=>s[0]===k);if(i<0)return false;if(!--g.bag[i][1])g.bag.splice(i,1);return true}
  const heal=n=>g.hero.hp=Math.min(g.hero.max,g.hero.hp+n)
  const move=(key,n)=>{if(n&&key==='down')g.cursor=(g.cursor+1)%n;if(n&&key==='up')g.cursor=(g.cursor+n-1)%n}
  const open=(c,r)=>!'#~RW'.includes(letter(c,r))&&!things.some(t=>t.c===c&&t.r===r&&'OLmD'.includes(t.k))
  function explore(key){
   if(STEP[key]){
    g.face=STEP[key];if(g.face[0])g.flip=g.face[0]<0
    const c=g.at[0]+g.face[0],r=g.at[1]+g.face[1];g.note=''
    if(open(c,r))g.at=[c,r]
    const i=things.findIndex(t=>t.c===g.at[0]&&t.r===g.at[1])
    if(i>=0){add(things[i].k);g.note='You pick up: '+ITEMS[things[i].k][0]+'.';things.splice(i,1)}
   }else if(key==='bag'){g.screen='bag';g.cursor=0;g.note=''}
   else if(key==='ok'){
    const t=things.find(t=>t.c===g.at[0]+g.face[0]&&t.r===g.at[1]+g.face[1])
    if(t?.k==='O'){g.screen='talk';g.cursor=0;g.note='';g.page=g.lit?'After':count('e')?'Return':g.promised?'Waiting':'Hello'}
    if(t&&FOES[t.k]){g.screen='battle';g.cursor=0;g.note='';g.battle={t,foe:FOES[t.k],hp:FOES[t.k].hp,phase:'choose',turn:0,guard:false,report:FOES[t.k].name+' turns toward you.'}}
   }
  }
  function bag(key){
   if(key==='bag'){g.screen='explore';g.note='';return}
   move(key,g.bag.length)
   if(key!=='ok'||!g.bag[g.cursor])return
   const k=g.bag[g.cursor][0]
   if(k==='h'){if(g.hero.hp===g.hero.max)g.note='You are not hurt.';else{take('h');heal(10);g.note='Sweet. You feel better.'}}
   if(k==='s'){g.hero.staff=!g.hero.staff;g.note=g.hero.staff?'You hold the staff.':'You put the staff away.'}
   if(k==='e')g.note='You cannot use it yourself.'
   g.cursor=Math.max(0,Math.min(g.cursor,g.bag.length-1))
  }
  function talk(key){
   const answers=PAGES[g.page][1];move(key,answers.length)
   if(key!=='ok')return
   const to=answers[g.cursor][1]
   if(!to){g.screen='explore';return}
   g.page=to;g.cursor=0
   if(to==='Promise'){g.promised=true;add('h')}
   if(to==='Lit'){take('e');g.lit=true}
  }
  function battle(key){
   const b=g.battle,h=g.hero
   if(b.phase==='choose')move(key,4)
   if(key!=='ok')return
   if(b.phase==='choose'){
    b.guard=false;b.phase='foe'
    if(g.cursor===0){const hit=damage(h.attack+(h.staff?2:0),b.foe.defense,roll(-1,1));b.hp-=hit;b.report='You strike for '+hit+'.';if(b.hp<=0)b.phase='won'}
    if(g.cursor===1){b.guard=true;b.report='You raise your arms.'}
    if(g.cursor===2){if(take('h')){heal(10);b.report='You eat the honey and feel better.'}else{b.phase='choose';b.report='You have no honey.'}}
    if(g.cursor===3){if(roll(1,2)===1){b.phase='done';b.report='You get away.'}else b.report='You run, but it is faster.'}
   }else if(b.phase==='foe'){
    b.phase='choose';b.turn++
    const beat=b.t.k==='D'?b.turn%3:1
    if(beat===2){b.report=b.foe.name+' spreads its wings wide.';return}
    let hit=damage(b.foe.attack,h.defense,roll(-1,1))*(beat?1:3)
    if(b.guard)hit=guarded(hit)
    h.hp=Math.max(0,h.hp-hit);b.report=b.foe.name+' hits you for '+hit+'.';if(!h.hp)b.phase='lost'
   }else if(b.phase==='won'){
    things.splice(things.indexOf(b.t),1);if(b.t.k==='D')add('e')
    b.phase='done';b.report='It is over. You gain '+b.foe.xp+' experience.';h.xp+=b.foe.xp
    if(h.xp>=h.level*8){h.xp-=h.level*8;h.level++;h.max+=5;h.attack++;h.hp=h.max;b.report+=' You reach level '+h.level+'!'}
   }else if(b.phase==='lost'){g.at=start.slice();h.hp=h.max;b.phase='done';b.report='Everything goes dark. You wake up by the harbor.'}
   else{g.screen='explore';g.battle=null}
  }
  const list=lines=>lines.map((s,i)=>(i===g.cursor?'> ':'  ')+s).join('\n')
  g.press=key=>({explore,bag,talk,battle})[g.screen](key)
  g.text=()=>{
   const top='HP '+g.hero.hp+'/'+g.hero.max+'   Level '+g.hero.level+'\n'
   if(g.screen==='bag')return top+'BAG   Space: use   B: close\n'+list(g.bag.map(([k,n])=>ITEMS[k][0]+' x'+n))+'\n'+(g.bag[g.cursor]?ITEMS[g.bag[g.cursor][0]][2]:'Your bag is empty.')+(g.note?'\n'+g.note:'')
   if(g.screen==='talk')return top+'ODA\n'+PAGES[g.page][0]+'\n'+list(PAGES[g.page][1].map(a=>a[0]))
   if(g.screen==='battle')return top+g.battle.foe.name+'   HP '+Math.max(0,g.battle.hp)+'/'+g.battle.foe.hp+'\n'+g.battle.report+'\n'+(g.battle.phase==='choose'?list(CHOICES):'Space: go on')
   return top+(g.note||'Space: talk, fight   B: bag')
  }
  return g
 }

 const colorOf=ch=>ch==='.'?null:PALETTE[ch]
 function sheetPixels(tiles){
  const data=new Uint8Array(128*32*4)
  tiles.forEach((t,n)=>{for(let i=0;i<256;i++){
   const color=colorOf(t[i]);if(!color)continue
   const at=4*(((n>>3)*16+(i>>4))*128+(n%8)*16+(i&15))
   for(let k=0;k<3;k++)data[at+k]=parseInt(color.slice(1+2*k,3+2*k),16)
   data[at+3]=255
  }})
  return data
 }
 const crcTable=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?n>>>1^0xedb88320:n>>>1;return n>>>0})
 const crc=bytes=>{let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^c>>>8;return (c^0xffffffff)>>>0}
 const big=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255],little=(n,k)=>Array.from({length:k},(_,i)=>n>>>8*i&255)
 const letters=s=>[...new TextEncoder().encode(s)]
 // A PNG file with the pixels stored as they are.
 function png(pixels,w,h){
  const raw=[];for(let y=0;y<h;y++)raw.push(0,...pixels.subarray(y*w*4,(y+1)*w*4))
  let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521}
  const chunk=(name,body)=>{const all=[...letters(name),...body];return [...big(body.length),...all,...big(crc(all))]}
  return new Uint8Array([137,80,78,71,13,10,26,10,...chunk('IHDR',[...big(w),...big(h),8,6,0,0,0]),...chunk('IDAT',[0x78,1,1,...little(raw.length,2),...little(raw.length^0xffff,2),...raw,...big((b<<16|a)>>>0)]),...chunk('IEND',[])])
 }
 // A ZIP archive without compression. Files are [name, bytes].
 function zip(files){
  const out=[],index=[]
  for(const [name,bytes] of files){
   const n=letters(name),info=[20,0,0,8,0,0,0,0,33,0,...little(crc(bytes),4),...little(bytes.length,4),...little(bytes.length,4),...little(n.length,2),0,0]
   index.push([80,75,1,2,20,0,...info,0,0,0,0,0,0,0,0,0,0,...little(out.length,4),...n])
   out.push(80,75,3,4,...info,...n);for(const b of bytes)out.push(b)
  }
  const start=out.length,list=index.flat()
  return new Uint8Array([...out,...list,80,75,5,6,0,0,0,0,...little(files.length,2),...little(files.length,2),...little(list.length,4),...little(start,4),0,0])
 }
 const code=id=>$('#'+id+' code').textContent.replace(/\n+$/,'')
 const parts=(...ids)=>ids.map(code).join('\n\n')+'\n'
 function project(){
  let main=code('bvMain2')+'\n'
  for(const k of ['battle','items','rules','talk','ui'])main=main.replace('mod map;\n','mod map;\nmod '+k+';\n').replace('            map::plugin,\n','            map::plugin,\n            '+k+'::plugin,\n')
  const text={'Cargo.toml':parts('bvCargo'),'src/main.rs':main,'src/map.rs':parts('bvMap1','bvMap2','bvMap3'),'src/player.rs':parts('bvPlayer1','bvPlayer2'),'src/rules.rs':parts('bvRules1','bvRules2'),'src/ui.rs':parts('bvUi'),'src/items.rs':parts('bvItems1','bvItems2','bvItems3'),'src/talk.rs':parts('bvTalk1','bvTalk2','bvTalk3'),'src/battle.rs':parts('bvBattle1','bvBattle2','bvBattle3','bvBattle4')}
  return [...Object.entries(text).map(([k,v])=>['low-lantern/'+k,new Uint8Array(letters(v))]),['low-lantern/assets/tiles.png',png(sheetPixels(art),128,32)]]
 }
 // END CORE

 function save(bytes,name,type){
  const url=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a')
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL?.(url),4000)
 }
 const paint=(ctx,n,x,y,size,flip)=>{const t=art[n];for(let i=0;i<256;i++){const c=colorOf(t[i]);if(!c)continue;const u=flip?15-(i&15):i&15;ctx.fillStyle=c;ctx.fillRect(x+u*size,y+(i>>4)*size,size,size)}}

 // The game in the page.
 let g=newGame()
 const canvas=$('#bvCanvas'),ctx=canvas.getContext('2d')
 const ground=k=>({'=':1,'@':1,O:1,'~':2,'#':3,W:4,R:5,',':6})[k]??0
 function draw(){
  if(g.screen==='battle'){ctx.fillStyle='#2b334d';ctx.fillRect(0,0,240,160);paint(ctx,g.battle.foe.tile,56,14,8,false)}
  else{
   const left=g.at[0]-7,top=g.at[1]-5
   ctx.fillStyle='#1d1f2b';ctx.fillRect(0,0,240,160)
   for(let r=0;r<11;r++)for(let c=0;c<15;c++)if(MAP[top+r]?.[left+c])paint(ctx,ground(MAP[top+r][left+c]),c*16,r*16,1,false)
   for(const t of g.things)paint(ctx,t.k==='O'?9:t.k==='L'?(g.lit?15:7):(FOES[t.k]?.tile||ITEMS[t.k][1]),(t.c-left)*16,(t.r-top)*16,1,false)
   paint(ctx,8,112,80,1,g.flip)
  }
  say('#bvSay',g.text())
 }
 const press=key=>{g.press(key);draw()}
 const keyNames={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'ok',Enter:'ok',b:'bag'}
 canvas.onkeydown=e=>{
  const key=keyNames[e.key]||keyNames[e.key.toLowerCase()]
  if(!key||e.ctrlKey||e.metaKey||e.altKey)return
  e.preventDefault();if(!(e.repeat&&(key==='ok'||key==='bag')))press(key)
 }
 canvas.onclick=()=>canvas.focus()
 $$('.bvPad [data-key]').forEach(b=>b.onclick=()=>press(b.dataset.key))
 $('#bvRestart').onclick=()=>{g=newGame();draw()}

 // The tile painter.
 let tile=8,ink='k',spot=[7,7],down=false
 const edit=$('#bvEdit'),ectx=edit.getContext('2d'),sheet=$('#bvSheet'),sctx=sheet.getContext('2d')
 function drawTile(){
  ectx.fillStyle='#cfcfcf';ectx.fillRect(0,0,256,256);paint(ectx,tile,0,0,16,false)
  ectx.strokeStyle='#0003';ectx.lineWidth=1
  for(let i=1;i<16;i++){ectx.beginPath();ectx.moveTo(i*16+.5,0);ectx.lineTo(i*16+.5,256);ectx.moveTo(0,i*16+.5);ectx.lineTo(256,i*16+.5);ectx.stroke()}
  ectx.strokeStyle='#ad3225';ectx.lineWidth=3;ectx.strokeRect(spot[0]*16+1,spot[1]*16+1,14,14)
  sctx.fillStyle='#cfcfcf';sctx.fillRect(0,0,128,32);art.forEach((_,n)=>paint(sctx,n,n%8*16,(n>>3)*16,1,false))
 }
 function dab(x,y){
  spot=[Math.max(0,Math.min(15,x)),Math.max(0,Math.min(15,y))]
  const at=spot[1]*16+spot[0];art[tile]=art[tile].slice(0,at)+ink+art[tile].slice(at+1);drawTile();draw()
 }
 const cell=e=>{const b=edit.getBoundingClientRect();return [Math.floor((e.clientX-b.left)/b.width*16),Math.floor((e.clientY-b.top)/b.height*16)]}
 edit.tabIndex=0
 edit.onpointerdown=e=>{down=true;edit.setPointerCapture?.(e.pointerId);dab(...cell(e))}
 edit.onpointermove=e=>{if(down)dab(...cell(e))}
 edit.onpointerup=edit.onpointercancel=()=>{down=false}
 edit.onkeydown=e=>{
  const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(step){e.preventDefault();spot=spot.map((v,i)=>Math.max(0,Math.min(15,v+step[i])));drawTile();say('#bvPixel','Column '+(spot[0]+1)+', row '+(spot[1]+1)+'.')}
  if(e.key===' '||e.key==='Enter'){e.preventDefault();dab(...spot)}
 }
 bank('#bvTile',NAMES.map((n,i)=>i+' '+n),i=>{tile=i;drawTile()},8)
 const inks=[['.','Transparent'],...Object.keys(PALETTE).map(k=>[k,INK_NAMES[k]])]
 $('#bvColors').innerHTML=inks.map(([k,name])=>'<button type="button" aria-label="'+name+'" title="'+name+'" aria-pressed="'+(k===ink)+'" style="background:'+(colorOf(k)||'repeating-conic-gradient(#fff 0 25%,#bbb 0 50%) 0 0/12px 12px')+'"></button>').join('')
 $$('#bvColors button').forEach((b,i,all)=>b.onclick=()=>{ink=inks[i][0];all.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));say('#bvPixel','Painting with '+inks[i][1].toLowerCase()+'.')})
 $('#bvUndo').onclick=()=>{art[tile]=TILES[tile];drawTile();draw()}
 $('#bvSave').onclick=()=>save(png(sheetPixels(art),128,32),'tiles.png','image/png')
 $('#bvZip').onclick=()=>{const bytes=zip(project());save(bytes,'low-lantern.zip','application/zip');say('#bvZipRead','low-lantern.zip has '+commas(bytes.length/1000)+' kilobytes. Unpack it, open a terminal in the folder and run cargo run.')}

 const systems=['mac','windows','linux'],guess=globalThis.navigator?.userAgent||''
 bank('#bvOs',['macOS','Windows','Linux'],i=>when('os',systems[i]),/Windows/.test(guess)?1:/Mac/.test(guess)?0:/Linux|X11/.test(guess)?2:0)
 draw()
})();

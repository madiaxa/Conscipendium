'use strict';
;(function(){
 const say=(el,text)=>{$(el).textContent=text}

 // BEGIN CORE
 // The same rules as in the Rust program on this page.
 const start=()=>({items:[{id:0,label:'Water the fern',done:true},{id:1,label:'Return the ladder',done:false},{id:2,label:'Buy stamps',done:false}],draft:'',show:'All'})
 function update(state,[kind,a,b]){
  const s={...state,items:state.items.map(i=>({...i}))}
  if(kind==='Typed')s.draft=a
  if(kind==='Add'){const label=s.draft.trim();if(label){s.items.push({id:s.items.length?Math.max(...s.items.map(i=>i.id))+1:0,label,done:false});s.draft=''}}
  if(kind==='Toggle'){const item=s.items.find(i=>i.id===a);if(item)item.done=b}
  if(kind==='Remove')s.items=s.items.filter(i=>i.id!==a)
  if(kind==='ClearDone')s.items=s.items.filter(i=>!i.done)
  if(kind==='Show')s.show=a
  return s
 }
 const seen=s=>s.items.filter(i=>s.show==='All'||(s.show==='Done')===i.done)
 const quote=t=>'"'+t.replace(/[\\"]/g,'\\$&')+'"'
 const written=([kind,...parts])=>kind+(parts.length?'('+parts.map(p=>kind==='Typed'?quote(p):String(p)).join(', ')+')':'')
 const shownState=s=>'items:\n'+(s.items.map(i=>'  '+i.id+'  '+(i.done?'done  ':'open  ')+quote(i.label)).join('\n')||'  none')+'\ndraft: '+quote(s.draft)+'\nshow:  '+s.show

 // Puts the program together from the blocks on the page, in the order in which a reader does it.
 const code=id=>$('#'+id+' code').textContent.replace(/\n+$/,'')
 const clean=text=>text.replace(/\n+$/,'')
 // Lines from the one that begins with "from" to the first later line that is exactly "to".
 function swap(text,from,to,put){
  const lines=text.split('\n'),a=lines.findIndex(l=>l.startsWith(from)),b=to===null?a:lines.findIndex((l,i)=>i>=a&&l===to)
  if(a<0||b<0)throw Error('Not found: '+from)
  lines.splice(a,b-a+1,...put.split('\n'));return lines.join('\n')
 }
 const above=(text,line,put)=>{
  const lines=text.split('\n'),a=lines.findIndex(l=>l.startsWith(line))
  if(a<0)throw Error('Not found: '+line)
  lines.splice(a,0,...put.split('\n'));return lines.join('\n')
 }
 const part=(from,id)=>t=>swap(t,from,'}',code(id)),line=(from,id)=>t=>swap(t,from,null,code(id))
 const arm='        Message::Toggle(id, done) => {'
 const STAGES=[
  ['An empty window',()=>code('icHello')],
  ['A list you can tick',()=>[code('icData'),code('icUpdate'),code('icView')].join('\n\n')],
  ['New tasks',t=>swap(t,'use iced::Element;','use iced::widget::{checkbox, column};',code('icUse2')),part('struct Checklist','icState2'),part('enum Message','icMessage2'),part('fn start','icStart2'),part('fn update','icUpdate2'),part('fn view(','icView2')],
  ['Removing and counting',line('use iced::widget::','icUse3'),line('use iced::{Element','icUse3b'),part('enum Message','icMessage3'),t=>above(t,arm,code('icArms3')),part('fn view(','icView3'),part('fn view_item','icItem3')],
  ['Showing part of the list',t=>above(t,'/// Everything that can happen.',code('icShowType')+'\n'),part('struct Checklist','icState4'),part('enum Message','icMessage4'),t=>above(t,arm,code('icArms4')),line('    let rows','icRowsLine'),line('    column![entry, column(rows)','icColumn4')],
  ['Rules tested',t=>t+'\n\n'+code('icTests')],
  ['Easy to read',line('use iced::widget::','icUse6'),line('use iced::{Center','icUse6b'),t=>swap(t,'    column![entry, choices','}',code('icColumn6')),part('fn view_item','icItem6')],
  ['The list survives',t=>above(t,'const NEW_TASK',code('icUse7')+'\n'),t=>{const at=t.indexOf('/// One line of the list.');return t.slice(0,at)+swap(t.slice(at),'#[derive','#[derive(Debug, Clone, PartialEq)]',code('icDerive7'))},part('struct Checklist','icState7'),t=>above(t,'fn update(',code('icFiles')+'\n'),line('    iced::application','icMain7'),part('fn start','icStart7'),line('        text("Checklist").size(32)','icPage7')],
  ['The finished program',t=>code('icWindows')+'\n'+t]
 ]
 // Code after stage n, counted from 0.
 const stage=n=>clean(STAGES.slice(0,n+1).reduce((text,[,...steps])=>steps.reduce((t,f)=>f(t),text),''))+'\n'
 const cargo=n=>n<7?code('icCargo')+'\n':swap(code('icCargo'),'[dependencies]','iced = "0.14.0"',code('icDeps'))+'\n'

 // The first line in which two programs differ. Indentation and empty lines do not count.
 function compare(mine,ours){
  const list=t=>t.replace(/\r/g,'').split('\n').map((l,i)=>[l.trim().replace(/\s+/g,' '),i+1]).filter(l=>l[0])
  const a=list(mine),b=list(ours);let i=0
  while(i<a.length&&i<b.length&&a[i][0]===b[i][0])i++
  return i===a.length&&i===b.length?null:{line:a[i]?.[1],mine:a[i]?.[0],ours:b[i]?.[0]}
 }

 // Widths in one row of the layout experiment. All lengths are in logical pixels.
 const LABELS=['Buy stamps','Return the ladder','Water the fern'],TEXT=[88,142,116],BUTTON=76,WINDOW=480
 const layout=(fill,spacing,padding)=>TEXT.map(w=>{const box=fill?WINDOW-2*padding-spacing-BUTTON:24+w;return {box,button:padding+box+spacing}})

 const crcTable=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?n>>>1^0xedb88320:n>>>1;return n>>>0})
 const crc=bytes=>{let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^c>>>8;return (c^0xffffffff)>>>0}
 const little=(n,k)=>Array.from({length:k},(_,i)=>n>>>8*i&255),letters=s=>[...new TextEncoder().encode(s)]
 // A ZIP archive without compression. Files are [name, text].
 function zip(files){
  const out=[],index=[]
  for(const [name,text] of files){
   const n=letters(name),bytes=letters(text),info=[20,0,0,8,0,0,0,0,33,0,...little(crc(bytes),4),...little(bytes.length,4),...little(bytes.length,4),...little(n.length,2),0,0]
   index.push([80,75,1,2,20,0,...info,0,0,0,0,0,0,0,0,0,0,...little(out.length,4),...n])
   out.push(80,75,3,4,...info,...n);for(const b of bytes)out.push(b)
  }
  const at=out.length,list=index.flat()
  return new Uint8Array([...out,...list,80,75,5,6,0,0,0,0,...little(files.length,2),...little(files.length,2),...little(list.length,4),...little(at,4),0,0])
 }
 // END CORE

 // The app in the page.
 let state=start()
 const views=['All','Open','Done']
 function send(message,focus){
  state=update(state,message);say('#icMessage',written(message));draw()
  if(focus)$(focus)?.focus()
 }
 function draw(){
  const rows=seen(state)
  $('#icText').value=state.draft
  $('#icList').innerHTML=rows.map(i=>'<li><label><input type="checkbox" id="icTick'+i.id+'" data-id="'+i.id+'"'+(i.done?' checked':'')+'><span'+(i.done?' class="icDone"':'')+'>'+esc(i.label)+'</span></label><button type="button" data-id="'+i.id+'" aria-label="Remove '+esc(i.label).replace(/"/g,'&quot;')+'">Remove</button></li>').join('')||'<li class="icNone">Nothing to show</li>'
  $$('#icShow button').forEach((b,i)=>b.setAttribute('aria-pressed',String(views[i]===state.show)))
  say('#icLeft',state.items.filter(i=>!i.done).length+' left')
  $('#icClear').disabled=!state.items.some(i=>i.done)
  say('#icState',shownState(state))
 }
 bank('#icShow',views,i=>{state=update(state,['Show',views[i]]);say('#icMessage',written(['Show',views[i]]));draw()})
 $('#icText').oninput=e=>send(['Typed',e.target.value])
 $('#icForm').onsubmit=e=>{e.preventDefault();send(['Add'],'#icText')}
 $('#icList').onchange=e=>{const id=+e.target.dataset.id;send(['Toggle',id,e.target.checked],'#icTick'+id)}
 $('#icList').onclick=e=>{const b=e.target.closest('button');if(b)send(['Remove',+b.dataset.id],'#icText')}
 $('#icClear').onclick=()=>send(['ClearDone'],'#icText')
 say('#icMessage','none yet');draw()

 // The layout experiment.
 let fill=true,gap=12,edge=20
 function rows(){
  const k=600/WINDOW,x0=10,places=layout(fill,gap,edge),X=v=>x0+v*k
  let s='<rect x="'+x0+'" y="8" width="600" height="194" rx="8" fill="var(--soft)" stroke="var(--line)" stroke-width="2"/>'
  s+='<rect x="'+X(edge)+'" y="'+(8+edge*k/2)+'" width="'+(WINDOW-2*edge)*k+'" height="'+(194-edge*k)+'" fill="none" stroke="var(--muted)" stroke-dasharray="4 5"/>'
  places.forEach((p,i)=>{
   const y=48+i*48
   s+='<rect x="'+X(edge)+'" y="'+y+'" width="'+p.box*k+'" height="30" rx="4" fill="var(--paper)" stroke="var(--neg)" stroke-width="2"/><rect x="'+(X(edge)+7)+'" y="'+(y+7)+'" width="16" height="16" rx="3" fill="none" stroke="var(--ink)" stroke-width="2"/>'
   s+=svgTag(X(edge)+31,y+21,LABELS[i])
   s+='<rect x="'+X(p.button)+'" y="'+y+'" width="'+BUTTON*k+'" height="30" rx="4" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/>'+svgTag(X(p.button)+BUTTON*k/2,y+21,'Remove','red','middle')
  })
  $('#icRows').innerHTML=s
  const boxes=places.map(p=>Math.round(p.box))
  say('#icRowsRead','.width('+(fill?'Fill':'Shrink')+'), .spacing('+gap+'), .padding('+edge+'). '+(fill?'Each checkbox gets '+boxes[0]+' units: 480 for the window, minus 2 × '+edge+' for the padding, '+gap+' for the gap and '+BUTTON+' for the button. The buttons line up.':'The checkboxes are '+boxes.join(', ')+' units wide, as wide as their labels. Each button follows its own label, so the buttons stand in a ragged line.'))
 }
 bank('#icWidth',['Checkbox width: Fill','Checkbox width: Shrink'],i=>{fill=i===0;rows()})
 sliders('#icLayout',[['Spacing',0,60,1,12],['Padding',0,60,1,20]],(a,b)=>{gap=a;edge=b;rows()})

 // The comparison.
 let chosen=STAGES.length-1
 const whole=()=>{if($('#icWholeBox').open)say('#icWhole',stage(chosen))}
 $('#icWholeBox').ontoggle=whole
 bank('#icStage',STAGES.map(s=>s[0]),i=>{chosen=i;whole();say('#icCompareRead','Stage: '+STAGES[i][0]+'. Paste your file and press Compare.')},chosen)
 $('#icCompare').onclick=()=>{
  const mine=$('#icPaste').value
  if(!mine.trim())return say('#icCompareRead','The box is empty. Paste your src/main.rs into it first.')
  const d=compare(mine,stage(chosen))
  if(!d)return say('#icCompareRead','No difference. Your file matches the page at this stage. If it still does not build, compare Cargo.toml as well.')
  say('#icCompareRead',d.mine===undefined?'Your file ends too early. The next line should be: '+d.ours:d.ours===undefined?'Your file has more than the page from line '+d.line+' on: '+d.mine:'Line '+d.line+' is the first that differs. You have: '+d.mine+' The page has: '+d.ours)
 }
 $('#icZip').onclick=()=>{
  const last=STAGES.length-1,bytes=zip([['checklist/Cargo.toml',cargo(last)],['checklist/src/main.rs',stage(last)]])
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/zip'})),a=document.createElement('a')
  a.href=url;a.download='checklist.zip';a.click();setTimeout(()=>URL.revokeObjectURL?.(url),4000)
  say('#icCompareRead','checklist.zip holds Cargo.toml and src/main.rs. Unpack it, open a terminal in the folder and run cargo run.')
 }

 const systems=['mac','windows','linux'],guess=globalThis.navigator?.userAgent||''
 bank('#icOs',['macOS','Windows','Linux'],i=>when('os',systems[i]),/Windows/.test(guess)?1:/Mac/.test(guess)?0:/Linux|X11/.test(guess)?2:0)
})();

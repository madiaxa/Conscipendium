'use strict';
;(function(){
 // Flags and signs keep their own colors in both themes, since these colors are what the lesson is about.
 const dye={white:'#ffffff',yellow:'#ffcd00',red:'#c8102e',blue:'#1d3f8f',green:'#1b7a43',black:'#1a1a1a',orange:'#e8731a','light blue':'#5ba4d9'}
 const herald={white:'argent',yellow:'or',red:'gules',blue:'azure',green:'vert',black:'sable',orange:'tenné','light blue':'bleu celeste'}
 const channel=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4
 function light(hex){const n=parseInt(hex.slice(1),16);return .2126*channel(n>>16)+.7152*channel(n>>8&255)+.0722*channel(n&255)}
 function apart(a,b){const [x,y]=[light(dye[a]),light(dye[b])].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
 const plainHue=c=>dye[c]
 function grayHue(c){const l=light(dye[c]),v=Math.round(255*(l<=.0031308?12.92*l:1.055*l**(1/2.4)-.055));return 'rgb('+v+','+v+','+v+')'}
 const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
 const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
 const area=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'

 // Each pattern gets three colors, an edge color or an empty string, and the size of the cloth.
 const weave={
  plain:(a,b,c,e,W,H)=>box(0,0,W,H,a),
  hbi:(a,b,c,e,W,H)=>box(0,0,W,H/2,a)+box(0,H/2,W,H/2,b)+(e?box(0,H*.47,W,H*.06,e):''),
  htri:(a,b,c,e,W,H)=>box(0,0,W,H/3,a)+box(0,H/3,W,H/3+.5,b)+box(0,H*2/3,W,H/3,c)+(e?box(0,H/3-H*.025,W,H*.05,e)+box(0,H*2/3-H*.025,W,H*.05,e):''),
  vtri:(a,b,c,e,W,H)=>box(0,0,W/3,H,a)+box(W/3,0,W/3+.5,H,b)+box(W*2/3,0,W/3,H,c)+(e?box(W/3-H*.025,0,H*.05,H,e)+box(W*2/3-H*.025,0,H*.05,H,e):''),
  nordic:(a,b,c,e,W,H)=>box(0,0,W,H,a)+(e?box(W*.36-H*.16,0,H*.32,H,e)+box(0,H*.34,W,H*.32,e):'')+box(W*.36-H*.1,0,H*.2,H,b)+box(0,H*.4,W,H*.2,b),
  cross:(a,b,c,e,W,H)=>box(0,0,W,H,a)+(e?box(W/2-H*.16,0,H*.32,H,e)+box(0,H*.34,W,H*.32,e):'')+box(W/2-H*.1,0,H*.2,H,b)+box(0,H*.4,W,H*.2,b),
  saltire:(a,b,c,e,W,H)=>{const d='M'+-W*.1+' '+-H*.1+'L'+W*1.1+' '+H*1.1+'M'+-W*.1+' '+H*1.1+'L'+W*1.1+' '+-H*.1;return box(0,0,W,H,a)+(e?line(d,e,H*.31):'')+line(d,b,H*.19)},
  canton:(a,b,c,e,W,H)=>box(0,0,W,H,a)+(e?box(0,0,W*.4+H*.05,H*.55,e):'')+box(0,0,W*.4,H/2,b),
  triangle:(a,b,c,e,W,H)=>box(0,0,W,H/2,a)+box(0,H/2,W,H/2,c)+(e?area('M0 '+-H*.09+'L'+(W*.4+H*.08)+' '+H/2+'L0 '+H*1.09+'Z',e):'')+area('M0 0L'+W*.4+' '+H/2+'L0 '+H+'Z',b),
  bend:(a,b,c,e,W,H)=>{const d='M'+-W*.1+' '+-H*.1+'L'+W*1.1+' '+H*1.1;return box(0,0,W,H,a)+(e?line(d,e,H*.36):'')+line(d,b,H*.24)},
  perbend:(a,b,c,e,W,H)=>box(0,0,W,H,a)+area('M0 0L'+W+' '+H+'H0Z',b),
  quarter:(a,b,c,e,W,H)=>box(0,0,W,H,a)+box(W/2,0,W/2,H/2,b)+box(0,H/2,W/2,H/2,b)+(e?box(W/2-H*.025,0,H*.05,H,e)+box(0,H*.475,W,H*.05,e):''),
  pall:(a,b,c,e,W,H)=>{const d='M'+-W*.09+' '+-H*.12+'L'+W*.4+' '+H/2+'H'+W*1.1+'M'+-W*.09+' '+H*1.12+'L'+W*.4+' '+H/2;return box(0,0,W,H,a)+area('M0 0L'+W*.4+' '+H/2+'L0 '+H+'Z',c)+(e?line(d,e,H*.34):'')+line(d,b,H*.2)},
  border:(a,b,c,e,W,H)=>box(0,0,W,H,b)+(e?box(H*.1,H*.1,W-H*.2,H*.8,e):'')+box(H*.14,H*.14,W-H*.28,H*.72,a),
  canpale:(a,b,c,e,W,H)=>box(0,0,W,H,a)+box(W/4,0,W/2,H,b),
  spanfess:(a,b,c,e,W,H)=>box(0,0,W,H,a)+box(0,H/4,W,H/2,b),
  lozenge:(a,b,c,e,W,H)=>box(0,0,W,H,a)+area('M'+W*.08+' '+H/2+'L'+W/2+' '+H*.1+'L'+W*.92+' '+H/2+'L'+W/2+' '+H*.9+'Z',b),
  serrated:(a,b,c,e,W,H)=>box(0,0,W,H,b)+area('M0 0H'+W*.3+[0,1,2,3,4].map(i=>'L'+W*.4+' '+H*(i+.5)/5+'L'+W*.3+' '+H*(i+1)/5).join('')+'H0Z',a)
 }
 function charge(kind,x,y,r,c,ground){
  if(kind==='disc')return '<circle cx="'+x+'" cy="'+y+'" r="'+r*.9+'" fill="'+c+'"/>'
  if(kind==='star'){let d='';for(let i=0;i<10;i++){const q=i%2?r*.382:r,a=-Math.PI/2+i*Math.PI/5;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return area(d+'Z',c)}
  if(kind==='sun'){let g='';for(let i=0;i<12;i++){const a=i*Math.PI/6,p=[[r*.6,a-.17],[r*1.08,a],[r*.6,a+.17]].map(([q,t])=>(x+q*Math.cos(t)).toFixed(1)+' '+(y+q*Math.sin(t)).toFixed(1));g+=area('M'+p.join('L')+'Z',c)}return g+'<circle cx="'+x+'" cy="'+y+'" r="'+r*.52+'" fill="'+c+'"/>'}
  if(kind==='tree')return area('M'+x+' '+(y-r)+'L'+(x+r*.62)+' '+(y-r*.05)+'H'+(x+r*.3)+'L'+(x+r*.8)+' '+(y+r*.62)+'H'+(x+r*.13)+'V'+(y+r)+'H'+(x-r*.13)+'V'+(y+r*.62)+'H'+(x-r*.8)+'L'+(x-r*.3)+' '+(y-r*.05)+'H'+(x-r*.62)+'Z',c)
  if(kind==='letters')return '<text x="'+x+'" y="'+(y+r*.32)+'" text-anchor="middle" textLength="'+r*2.7+'" lengthAdjust="spacingAndGlyphs" font-weight="700" style="font-size:'+r*.85+'px;fill:'+c+'">1803</text>'
  if(kind==='seal'){
   let g='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/><circle cx="'+x+'" cy="'+y+'" r="'+r*.72+'" fill="none" stroke="'+ground+'" stroke-width="'+r*.04+'"/>'
   for(let i=0;i<26;i++){const a=i*Math.PI/13;g+=line('M'+(x+r*.8*Math.cos(a)).toFixed(1)+' '+(y+r*.8*Math.sin(a)).toFixed(1)+'L'+(x+r*.92*Math.cos(a+.08)).toFixed(1)+' '+(y+r*.92*Math.sin(a+.08)).toFixed(1),ground,r*.05)}
   return g+line('M'+(x-r*.5)+' '+(y+r*.2)+'Q'+x+' '+(y-r*.35)+' '+(x+r*.5)+' '+(y+r*.2)+'M'+(x-r*.55)+' '+(y+r*.35)+'H'+(x+r*.55)+'M'+(x-r*.3)+' '+(y+r*.48)+'H'+(x+r*.3)+'M'+(x-r*.25)+' '+(y+r*.3)+'V'+(y-r*.45)+'M'+(x-r*.36)+' '+(y-r*.3)+'H'+(x-r*.14)+'M'+(x+r*.2)+' '+(y-r*.15)+'V'+(y-r*.5)+'M'+(x+r*.1)+' '+(y-r*.35)+'L'+(x+r*.2)+' '+(y-r*.5)+'L'+(x+r*.3)+' '+(y-r*.35),ground,r*.05)
  }
  return ''
 }
 const spots={center:[.5,.5],canton:[.19,.26],hoist:[.16,.5],fly:[.8,.5]}
 function spotOf(pattern,place){return place!=='canton'?spots[place]:pattern==='nordic'?[.15,.2]:pattern==='htri'?[.16,.167]:pattern==='vtri'?[.167,.26]:spots.canton}
 function sizeOf(pattern,place){return place==='canton'?(pattern==='nordic'?.15:pattern==='htri'?.13:.18):pattern==='htri'?.15:place==='hoist'?.17:pattern==='nordic'?.17:.23}
 // The figure in cloth units. hue turns the name of a color into something that can be painted.
 function cloth(f,hue=plainHue,W=300,H=180){
  const [a,b,c]=f.colors.map(hue),e=f.edge&&f.edge!=='none'?hue(f.edge):''
  let g=weave[f.pattern](a,b||a,c||a,e,W,H)
  if(f.charge&&f.charge!=='none'){const [u,v]=spotOf(f.pattern,f.place||'center');g+=charge(f.charge,u*W,v*H,sizeOf(f.pattern,f.place||'center')*H,hue(f.tint||'white'),hue(groundOf(f)[0]))}
  return g
 }
 function flagAt(f,x,y,w,hue,W=300,H=180,flip=false){
  const h=w*H/W
  return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+W+' '+H+'">'+(flip?'<g transform="matrix(-1 0 0 1 '+W+' 0)">':'<g>')+cloth(f,hue,W,H)+'</g></svg><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="var(--muted)" stroke-width="1"/>'
 }
 // Which colors lie under a charge, and which colors touch each other.
 function groundOf(f){
  const [a,b,c]=f.colors,p=f.place||'center',t=f.pattern
  if(t==='plain'||t==='border')return [a]
  if(t==='hbi'||t==='quarter')return p==='canton'?[a]:[a,b]
  if(t==='htri')return p==='canton'?[a]:[b]
  if(t==='vtri')return p==='center'?[b]:p==='fly'?[c]:[a]
  if(t==='canton')return p==='canton'?[b]:[a]
  if(t==='triangle')return p==='hoist'?[b]:p==='canton'?[a,b]:[a,c]
  if(t==='pall')return p==='hoist'?[c,b]:[b,a]
  if(t==='nordic')return p==='canton'?[a]:[b,a]
  if(t==='bend')return p==='hoist'||p==='fly'?[a,b]:[b,a]
  return [b,a]
 }
 function touching(f){
  const [a,b,c]=f.colors,t=f.pattern,e=f.edge!=='none'&&f.edge
  const pairs=t==='plain'?[]:t==='htri'||t==='vtri'||t==='pall'?[[a,b],[b,c]]:t==='triangle'?[[a,b],[c,b]]:[[a,b]]
  const all=e&&t!=='plain'?[...new Set(pairs.flat())].map(x=>[x,e]):pairs
  return t==='triangle'?[...all,[a,c]].filter(p=>p[0]!==p[1]||p[0]!==a||e):all
 }
 const third=['htri','vtri','triangle','pall']

 // One picture for each kind of sign.
 const sketch={
  smoke:'<path d="M180 180Q250 96 330 142T460 180Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/><path d="M320 140C290 118 344 104 316 84S340 56 318 28" fill="none" stroke="var(--muted)" stroke-width="16" stroke-linecap="round" opacity=".7"/>',
  cup:'<path d="M256 66H344V124Q344 152 316 152H284Q256 152 256 124Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="5"/><path d="M344 80H362Q376 80 376 98T358 118H344" fill="none" stroke="var(--ink)" stroke-width="5"/><path d="M280 50Q272 38 280 26M300 50Q292 38 300 26M320 50Q312 38 320 26" fill="none" stroke="var(--red)" stroke-width="4"/><path d="M240 166H362" stroke="var(--ink)" stroke-width="5"/>',
  seven:'<text x="310" y="150" text-anchor="middle" font-weight="700" style="font-size:150px;fill:var(--ink)">7</text>',
  steps:[[230,130],[280,84],[336,118],[388,70]].map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="22" ry="12" fill="var(--ink)" transform="rotate(-24 '+x+' '+y+')"/><circle cx="'+(x-32)+'" cy="'+(y+14)+'" r="9" fill="var(--ink)"/>').join(''),
  disk:'<path d="M250 40H352L370 58V160H250Z" fill="var(--neg)"/><rect x="274" y="40" width="66" height="42" fill="var(--paper)"/><rect x="318" y="46" width="14" height="30" fill="var(--neg)"/><rect x="268" y="100" width="84" height="60" fill="var(--paper)"/><path d="M280 116H340M280 130H340" stroke="var(--muted)" stroke-width="4"/>',
  vane:'<path d="M310 178V70" stroke="var(--ink)" stroke-width="6"/><path d="M226 70H376M376 70L352 54M376 70L352 86" fill="none" stroke="var(--red)" stroke-width="7"/><path d="M226 50L250 70 226 90Z" fill="var(--red)"/><path d="M274 120H346" stroke="var(--ink)" stroke-width="4"/>'+svgTag(258,126,'W','muted','middle')+svgTag(362,126,'E','muted','middle'),
  chart:'<path d="M200 120C190 70 250 40 300 52S400 40 420 90 390 160 330 150 220 170 200 120Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="4"/><path d="M300 56C290 90 330 100 316 150" fill="none" stroke="var(--neg)" stroke-width="5"/><path d="M240 110L256 84 272 110Z" fill="var(--muted)"/>',
  dove:'<path d="M250 30V180" stroke="var(--ink)" stroke-width="6"/><path d="M253 36C290 20 320 52 372 36V104C320 120 290 88 253 104Z" fill="#fff" stroke="var(--ink)" stroke-width="3"/>'
 }
 const seen=['smoke','cup','seven','steps','disk','vane','chart','dove']
 askSeries('flKind',[
  ['Smoke over a hill, taken as a sign of a fire.',1,'The fire causes the smoke. The connection is real, whether anybody looks or not.'],
  ['A cup on a sign beside the motorway.',0,'It looks like a cup. That a café is meant, and not a pottery, comes from the context.'],
  ['The figure 7.',2,'Nothing in its shape is seven. Even its sister, the Roman VII, still counts strokes only in part.'],
  ['Tracks in the snow.',1,'Somebody was here, and the foot made the mark. A tracker reads an index.'],
  ['A floppy disk on a save button, seen by someone who has never held one.',2,'For this person nothing is depicted. The picture means “save” because everybody uses it so. It began as an icon.'],
  ['A weathervane.',1,'The wind itself turns it. The letters W and E on it are symbols.'],
  ['A map of an island.',0,'Its outline resembles the outline of the island. The blue line and the gray triangle need a legend, and so they are partly symbols.'],
  ['A white flag on a battlefield.',2,'It is an agreement, and lives depend on both sides knowing it.']
 ],['Icon','Index','Symbol'],'Which connection is the strongest?',i=>{$('#flKind').innerHTML=sketch[seen[i]]})

 const pictures=['Flame','Cup','Running person','Goggles'],frames=['Red ring with slash','Blue disc','Yellow triangle','Green rectangle','Red square']
 const says=[
  ['No open flames.','No drinks here.','No running.','Goggles are forbidden. The sentence is correct, but it is hard to think of a place that needs it.'],
  ['You must make a fire. The grammar allows it, and no safety officer would.','You must drink. It would make sense beside a hot furnace.','You must run. Think of the panic that this would cause.','You must wear goggles. This one exists in every workshop.'],
  ['Warning, something here burns easily.','Warning, a cup. Of what should one be afraid? The danger has to be shown, such as steam or heat.','Warning, people may come running. Drivers need this near a school.','Warning, goggles. The sign names the protection and not the danger, so it fails.'],
  ['Here fire is safe. It could mark a place for a barbecue, although nobody has learned it.','Drinking water. A tap with a cup is used in this way.','This way to safety. With an open door beside the person, it is the exit sign.','Here you will find goggles. It is close to the sign for an eyewash.'],
  ['Fire equipment. The standard adds a flame to pictures of a hose or an extinguisher.','A cup for putting out fires. Correct in grammar and useless in life.','A person who is fire equipment. It says nothing.','Goggles for the fire brigade. It can be guessed, and it is not in the standard.']
 ]
 const draws=c=>[
  '<path d="M310 74C340 104 350 124 340 148 332 170 288 170 280 148 274 130 286 120 292 104 298 112 302 116 306 118 312 104 306 88 310 74Z" fill="'+c+'"/>',
  '<path d="M272 92H330V134Q330 152 314 152H288Q272 152 272 134ZM330 100H342Q354 100 354 114T340 128H330" fill="'+c+'" stroke="'+c+'" stroke-width="3"/>',
  '<circle cx="326" cy="82" r="10" fill="'+c+'"/><path d="M318 98L302 126 322 142 312 166M302 126L286 146 268 142M316 100L292 102 282 118M320 102L334 116 350 110" fill="none" stroke="'+c+'" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
  '<path d="M262 108H358V128Q358 144 340 144H328L310 128 292 144H280Q262 144 262 128Z" fill="none" stroke="'+c+'" stroke-width="10" stroke-linejoin="round"/>'
 ]
 let frame=0,pict=0
 const drawGram=()=>{
  const ground=[
   '<circle cx="310" cy="125" r="104" fill="#fff" stroke="#c8102e" stroke-width="20"/>',
   '<circle cx="310" cy="125" r="112" fill="#1d5fa8"/>',
   '<path d="M310 22L436 230H184Z" fill="#ffcd00" stroke="#1a1a1a" stroke-width="14" stroke-linejoin="round"/>',
   '<rect x="200" y="24" width="220" height="200" rx="6" fill="#1b7a43"/>',
   '<rect x="205" y="20" width="210" height="210" rx="6" fill="#c8102e"/>'
  ][frame],ink=['#1a1a1a','#ffffff','#1a1a1a','#ffffff','#ffffff'][frame]
  $('#flGram').innerHTML=ground+(frame===2?'<g transform="translate(62 42) scale(.8)">':'<g>')+draws(ink)[pict]+'</g>'+(frame===0?'<path d="M237 52L383 198" stroke="#c8102e" stroke-width="20"/>':'')
  $('#flGramRead').textContent=['Forbidden. ','Required. ','Danger. ','Safety. ','Fire equipment. '][frame]+says[frame][pict]
 }
 bank('#flGramFrame',frames,i=>{frame=i;drawGram()})
 bank('#flGramPict',pictures,i=>{pict=i;drawGram()})

 const pairs=[['black','white'],['white','blue'],['red','blue'],['yellow','white']]
 let pair=0,tall=6,away=120
 const drawSee=()=>{
  const [ink,ground]=pairs[pair],ratio=apart(ink,ground),reach=30*tall,stroke=3438*tall/5/(away*12),fuzz=Math.min(30,13*.8/stroke),w=Math.max(2.5,150*Math.min(1,tall*20/away))
  const face='<rect width="300" height="150" rx="10" fill="'+dye[ground]+'"/><text x="150" y="98" text-anchor="middle" textLength="220" lengthAdjust="spacingAndGlyphs" font-weight="700" style="font-size:64px;fill:'+dye[ink]+'">FERRY</text>'
  $('#flSee').innerHTML='<defs><filter id="flFuzz" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="'+fuzz.toFixed(2)+'"/></filter></defs><svg x="20" y="46" width="300" height="150" viewBox="0 0 300 150"><g filter="url(#flFuzz)">'+face+'</g></svg><rect x="20" y="46" width="300" height="150" fill="none" stroke="var(--line)" stroke-width="2"/><svg x="'+(480-w/2)+'" y="'+(121-w/4)+'" width="'+w+'" height="'+w/2+'" viewBox="0 0 300 150">'+face+'</svg>'+svgTag(170,28,'What the eye gets','muted','middle')+svgTag(480,28,'How large it looks','muted','middle')
  $('#flSeeRead').textContent='The contrast is '+round(ratio,1)+' to 1'+(ratio<2?', which is poor. ':ratio<4.5?'. ':', which is strong. ')+'By the rule for road signs, letters of '+tall+' inch'+(tall===1?'':'es')+' serve up to '+reach+' feet. '+(away<=reach?(ratio<2?'The size would be enough here, but these colors lose the word much sooner.':'At '+away+' feet the sign can be read.'):away<=1.5*reach?'At '+away+' feet, you can still guess the word if you expect it.':'At '+away+' feet, only the color and the outline of the board are left.')
 }
 sliders('#flSeeVars',[['Height of the letters (inches)',1,12,1,6],['Distance (feet)',10,800,10,120]],(h,d)=>{tall=h;away=d;drawSee()})
 bank('#flSeePair',['Black on white','White on blue','Red on blue','Yellow on white'],i=>{pair=i;drawSee()})

 // Four drafts for a bakery in a square of 120 units. paint decides what happens to each color.
 const flame='M60 14C84 40 96 60 88 82 80 104 40 104 32 82 26 64 40 54 44 38 52 44 54 50 56 56 64 44 58 28 60 14Z'
 const drafts=[
  p=>{let g='<circle cx="60" cy="60" r="55" fill="none" stroke="'+p('black')+'" stroke-width="1.5"/><circle cx="60" cy="60" r="46" fill="none" stroke="'+p('black')+'" stroke-width=".8"/>';for(let i=0;i<30;i++){const a=i*Math.PI/15;g+=line('M'+(60+48*Math.cos(a)).toFixed(1)+' '+(60+48*Math.sin(a)).toFixed(1)+'L'+(60+53*Math.cos(a+.06)).toFixed(1)+' '+(60+53*Math.sin(a+.06)).toFixed(1),p('black'),.9)}
   return g+'<path d="M26 72Q26 50 60 50T94 72V80H26Z" fill="'+p('orange')+'" stroke="'+p('black')+'" stroke-width="1"/>'+line('M40 54L36 66M50 51L46 66M60 50L57 66M70 51L68 66M80 54L79 66M30 86H90M34 90H86',p('black'),1)+'<path d="M60 20Q68 30 64 40T54 40 60 20Z" fill="'+p('yellow')+'" stroke="'+p('black')+'" stroke-width=".8"/><text x="60" y="101" text-anchor="middle" style="font-size:8px;fill:'+p('black')+'">EST. 1987</text>'},
  p=>'<circle cx="60" cy="60" r="54" fill="none" stroke="'+p('black')+'" stroke-width=".8"/><text x="60" y="68" text-anchor="middle" font-style="italic" style="font-family:Georgia,serif;font-size:30px;font-weight:300;fill:none;stroke:'+p('black')+';stroke-width:.7">Ember</text>'+line('M24 78C40 70 70 88 96 74',p('black'),.7),
  p=>'<circle cx="60" cy="60" r="54" fill="'+p('green')+'"/><path d="'+flame+'" fill="'+p('red')+'"/>',
  p=>'<path d="M8 66Q8 14 60 14T112 66V96Q112 106 102 106H18Q8 106 8 96Z" fill="'+p('orange')+'"/><path d="'+flame+'" transform="translate(18 32) scale(.7)" fill="'+p('white')+'"/>'
 ]
 const swoosh=p=>'<circle cx="60" cy="56" r="38" fill="'+p('light blue')+'"/>'+line('M22 56H98M60 18V94M34 28Q60 44 86 28M34 84Q60 68 86 84',p('white'),2.5)+'<path d="M6 92Q70 104 114 30Q86 118 6 92Z" fill="'+p('orange')+'"/>'
 const tests=[
  ['As drawn','Draft 1 tells the most, and 2 looks refined. 3 is the loudest, and 4 is the plainest. Now put them to work.'],
  ['Tiny','On a phone, 1 turns into a coin with dirt on it, and 2 disappears. Draft 4 still has a loaf and a flame.'],
  ['Gray','Without color the flame of 3 sinks into its disc, since the red and the green are almost equally dark. For some customers it always looks like this.'],
  ['Blurred','This is what a driver sees at a glance. 1 and 2 have no outline of their own beyond the circle.'],
  ['On a dark ground','The black lines of 1 and 2 are gone. They would need a second version. 4 needs none.'],
  ['One ink only','A stamp or an engraving has a single color. 3 is now a full disc. In 4 the white flame stays, because it is a hole and not a color.']
 ]
 bank('#flTestPick',tests.map(t=>t[0]),k=>{
  const dark=k===4,paint=k===2?grayHue:k===5?c=>c==='white'?'#ffffff':c==='black'||c==='red'||c==='green'||c==='orange'||c==='yellow'?'#1a1a1a':dye[c]:plainHue
  let g='<defs><filter id="flSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter></defs>'
  drafts.forEach((d,i)=>{const x=8+153*i,s=k===1?22:120;g+='<rect x="'+x+'" y="20" width="145" height="150" rx="8" fill="'+(dark?'#1a1a1a':'#ffffff')+'" stroke="var(--line)" stroke-width="2"/><svg x="'+(x+72.5-s/2)+'" y="'+(95-s/2)+'" width="'+s+'" height="'+s+'" viewBox="0 0 120 120"><g'+(k===3?' filter="url(#flSoft)"':'')+'>'+d(paint)+'</g></svg>'+svgTag(x+72,204,String(i+1),'muted','middle')})
  $('#flTest').innerHTML=g
  $('#flTestRead').textContent=tests[k][1]
 })

 const flaws=[drafts[0],drafts[2],swoosh,drafts[1]]
 askSeries('flCrit',[
  ['The bakery wants this on its bread bags and as a phone icon.',0,'Loaf, flame, year, ring and rays compete. Keep one, and the thin lines will go with the others.',['It has too many ideas','Its colors are wrong','It should be larger']],
  ['This one is for a sign over the door.',1,'Both colors are equally dark. A light flame on the same disc would solve it.',['A flame is a bad idea','The colors differ in hue and not in lightness','The disc should be a square']],
  ['An agency has proposed this for an internet company.',2,'Globe and swoosh were used by thousands of companies. Nothing is badly drawn, and nobody will remember whose it is.',['The lines are too thin','It needs the company’s motto','It looks like all the others']],
  ['This is for an engraved spoon and a delivery van.',0,'The line has hardly any width. An engraver may manage it, but nobody will read it on a moving van.',['Its lines are too thin','It should show a loaf','It lacks color']]
 ],[],'What would you change first?',i=>{$('#flCrit').innerHTML='<rect x="220" y="10" width="180" height="200" rx="8" fill="#ffffff" stroke="var(--line)" stroke-width="2"/><svg x="230" y="30" width="160" height="160" viewBox="0 0 120 120">'+flaws[i](plainHue)+'</svg>'})

 const parted=[
  ['Hoist','The edge at the pole, and also the half of the flag next to it. As a measurement, it means the height.'],
  ['Fly','The free edge, away from the pole, and the half next to it. As a measurement, it means the length.'],
  ['Canton','The upper quarter at the hoist, the place of honor. Any quarter can be called a canton, but alone the word means this one.'],
  ['Field','The ground of the flag, on which everything else is placed.'],
  ['Charge','A figure that is placed on the field, here a star.'],
  ['Heading','A strip of strong cloth along the hoist that takes the rope or the pole. It is also called the header.'],
  ['Halyard','The rope that raises and lowers the flag.'],
  ['Finial','The ornament at the top of the pole.']
 ]
 bank('#flPartPick',parted.map(p=>p[0]),k=>{
  const f={pattern:'canton',colors:['light blue','white'],charge:'star',tint:'red',place:'canton'},hot='fill="none" stroke="var(--red)" stroke-width="6"'
  $('#flPart').innerHTML='<path d="M120 34V326" stroke="var(--muted)" stroke-width="9"/><circle cx="120" cy="24" r="12" fill="var(--'+(k===7?'red':'muted')+')"/><path d="M106 40V318" stroke="var(--'+(k===6?'red':'ink')+')" stroke-width="'+(k===6?6:2)+'"/><rect x="126" y="50" width="14" height="216" fill="'+(k===5?'var(--red)':'var(--line)')+'"/>'+flagAt(f,140,50,360)+[
   '<path d="M140 50V266" '+hot+' stroke-linecap="round"/>','<path d="M500 50V266" '+hot+' stroke-linecap="round"/>','<rect x="140" y="50" width="144" height="108" '+hot+'/>','<path d="M284 50H500V266H140V158H284Z" '+hot+'/>','<circle cx="208" cy="106" r="46" '+hot+'/>','','',''
  ][k]+svgArrow(280,300,142,300,'muted',2)+svgArrow(362,300,498,300,'muted',2)+svgTag(320,306,'length','muted','middle')+svgTag(518,164,'height','muted')
  $('#flPartRead').textContent=parted[k][0]+'. '+parted[k][1]
 })

 const patterns=[
  ['Bicolor','hbi',['white','red'],'Two bands of equal size. This is the flag of Poland. In heraldry, a field divided in this way is “per fess.”'],
  ['Horizontal triband','htri',['red','white','red'],'Three bands. This is Austria’s flag. With three different colors, it is called a tricolor. The middle band is a fess.'],
  ['Vertical tricolor','vtri',['green','white','red'],'Three upright bands. This is Italy’s flag. The middle band is a pale.'],
  ['Nordic cross','nordic',['red','white'],'A cross whose upright is shifted toward the hoist. This is Denmark’s flag. Finland, Iceland, Norway and Sweden have one too.'],
  ['Symmetric cross','cross',['white','red'],'A cross with its center in the middle, as in the flag of England.'],
  ['Saltire','saltire',['blue','white'],'A diagonal cross, as in the flag of Scotland.'],
  ['Canton','canton',['red','blue'],'A field of its own in the upper hoist corner. The United States, Malaysia and Samoa use one.'],
  ['Hoist triangle','triangle',['white','blue','red'],'A triangle that grows from the hoist. This is the flag of the Czech Republic. It is sometimes called a chevron.'],
  ['Bend','bend',['red','black'],'A diagonal band from the upper hoist to the lower fly. With white edges, this is Trinidad and Tobago. A band in the other direction is a bend sinister.','white'],
  ['Quarterly','quarter',['white','red'],'Four quarters. The flag of Panama is divided in this way, with a different color at the lower hoist.'],
  ['Pall','pall',['red','green','black'],'A Y on its side. South Africa’s flag is built on it. It can suggest several roads that become one.','white'],
  ['Border','border',['red','yellow'],'A frame around the field, called a bordure in heraldry. Montenegro has one.'],
  ['Canadian pale','canpale',['red','white'],'A middle band as wide as both of the others together. It was made for the flag of Canada, so that the maple leaf has room.'],
  ['Spanish fess','spanfess',['red','yellow'],'A horizontal band as high as both of the others together, as in the flag of Spain.'],
  ['Lozenge','lozenge',['green','yellow'],'A diamond shape, as in the flag of Brazil.'],
  ['Serration','serrated',['white','red'],'A division with teeth, as in the flags of Bahrain and Qatar.']
 ]
 const patternFlag=i=>({pattern:patterns[i][1],colors:patterns[i][2],edge:patterns[i][4]||'none'})
 bank('#flPatPick',patterns.map(p=>p[0]),i=>{$('#flPat').innerHTML='<path d="M144 14V234" stroke="var(--muted)" stroke-width="7"/>'+flagAt(patternFlag(i),148,20,330);$('#flPatRead').textContent=patterns[i][0]+'. '+patterns[i][3]})
 const guess=[[3],[10],[13],[8],[5],[12]]
 askSeries('flName',[
  ['What is this pattern called?',1,'The upright is nearer to the hoist. In a symmetric cross it would be in the middle.',['Symmetric cross','Nordic cross','Saltire']],
  ['And this one?',0,'Two arms start from the corners at the hoist and meet in one band.',['Pall','Hoist triangle','Bend']],
  ['Look at the height of the middle band.',2,'It is as high as the other two together. In a normal triband all three are equal.',['Triband','Canadian pale','Spanish fess']],
  ['Name the figure and the thin lines beside it.',1,'It runs down from the upper hoist, so it is a bend. The narrow edges are fimbriation.',['Bend sinister, serrated','Bend, fimbriated','Saltire, counterchanged']],
  ['A diagonal cross.',2,'It is the cross of Saint Andrew on the flag of Scotland.',['Pall','Quarterly','Saltire']],
  ['The middle takes half of the length.',0,'It leaves room for a large charge.',['Canadian pale','Vertical tricolor','Spanish fess']]
 ],[],'Choose the term.',i=>{$('#flName').innerHTML=flagAt(patternFlag(guess[i][0]),160,18,300)})

 const words={plain:'Plain',hbi:'Horizontal bicolor',htri:'Three horizontal bands',vtri:'Three vertical bands',nordic:'Nordic cross',saltire:'Saltire',canton:'Canton',triangle:'Hoist triangle',bend:'Bend',quarter:'Quarterly',pall:'Pall',border:'Border'}
 const figures={none:'None',star:'Star',disc:'Disc',sun:'Sun',tree:'Tree',seal:'Detailed seal',letters:'Lettering'},places={center:'Center',canton:'Canton',hoist:'Hoist',fly:'Fly'}
 function blazon(f){
  const [a,b,c]=f.colors.map(x=>herald[x]),e=f.edge!=='none'&&f.pattern!=='plain'?' fimbriated '+herald[f.edge]:''
  const base={plain:a,hbi:'per fess '+a+' and '+b,htri:'tierced per fess '+a+', '+b+' and '+c,vtri:'tierced per pale '+a+', '+b+' and '+c,nordic:a+', a Nordic cross '+b,saltire:a+', a saltire '+b,canton:a+', a canton '+b,triangle:(a===c?a:'per fess '+a+' and '+c)+', a triangle at the hoist '+b,bend:a+', a bend '+b,quarter:'quarterly '+a+' and '+b,pall:a+', a pall '+b+', the hoist '+c,border:a+', a bordure '+b}[f.pattern]+e
  const mark={star:'a mullet',disc:'a roundel',sun:'a sun in splendor',tree:'a tree',seal:'a seal',letters:'the figures 1803'}[f.charge]
  const text=base+(mark?', '+{center:'in the center ',canton:'in the canton ',hoist:'at the hoist ',fly:'in the fly '}[f.place]+mark+' '+herald[f.tint]:'')
  return text[0].toUpperCase()+text.slice(1)+'.'
 }
 const known={'vtri blue white red':'France','vtri green white orange':'Ireland','vtri green white red':'Italy, and without its emblem Mexico','vtri black yellow red':'Belgium','vtri blue yellow red':'Romania and Chad','vtri green white green':'Nigeria','vtri red white red':'Peru','vtri green yellow red':'Mali','vtri orange white green':'Ivory Coast','htri red white blue':'the Netherlands and Luxembourg','htri white blue red':'Russia','htri black red yellow':'Germany','htri red white red':'Austria','htri yellow green red':'Lithuania','htri blue black white':'Estonia','htri white green red':'Bulgaria','htri red white green':'Hungary','htri yellow blue red':'Colombia and Ecuador','hbi white red':'Poland','hbi red white':'Indonesia and Monaco','hbi blue yellow':'Ukraine','nordic red white':'Denmark','nordic blue yellow':'Sweden','nordic white blue':'Finland','nordic red blue':'Norway','nordic blue red':'Iceland','saltire blue white':'Scotland','triangle white blue red':'the Czech Republic','pall red green black':'South Africa','bend red black':'Trinidad and Tobago','plain white red disc':'Japan','plain green red disc':'Bangladesh','plain red yellow star':'Vietnam'}
 function judge(f){
  const n=third.includes(f.pattern)?3:f.pattern==='plain'?1:2,used=[...new Set([...f.colors.slice(0,n),...(f.charge!=='none'?[f.tint]:[]),...(f.edge!=='none'&&n>1?[f.edge]:[])])]
  const list=[],same=f.pattern!=='plain'&&n===2&&f.colors[0]===f.colors[1]
  list.push([used.length>=2&&used.length<=3,used.length===1?'One color only. There is nothing to recognize.':used.length+' colors. '+(used.length<=3?'Easy to remember and to sew.':used.length===4?'One more than the principles advise. Is each one needed?':'Too many to remember.')])
  const joints=touching(f).filter(p=>p[0]!==p[1]).map(p=>[apart(...p),p]).sort((a,b)=>a[0]-b[0]),worst=joints[0]
  if(same)list.push([false,'Both colors are the same, so the pattern cannot be seen.'])
  else if(worst)list.push([worst[0]>=2,'The weakest border is '+worst[1].join(' on ')+', with a contrast of '+round(worst[0],1)+' to 1. '+(worst[0]>=2?'The parts stay apart.':f.edge==='none'?'They run together from afar. Try a fimbriation, or a lighter partner.':'Another edge color would separate them better.')])
  if(f.charge!=='none'){
   const under=groundOf(f),low=Math.min(...under.map(u=>apart(u,f.tint)))
   list.push([low>=2,low<1.01?'The charge vanishes, because it lies on its own color.':'The charge has a contrast of '+round(low,1)+' to 1 with '+(under.length>1?'one of the colors below it. ':'its ground. ')+(low>=2?'It is easy to see.':'It is hard to see.')])
   if(f.charge==='seal')list.push([false,'A seal has details that nobody sees at 100 feet and no child can draw.'])
   if(f.charge==='letters')list.push([false,'From behind, the date reads backward. Look at the last small picture.'])
  }
  const hang=f.pattern==='vtri'?[false,'In still air the bands fold into each other. The '+f.colors[0]+' one at the pole is the easiest to see.']:f.pattern==='plain'&&(f.charge==='none'||f.place==='center'||f.place==='fly')?[false,'In still air it looks like a plain '+f.colors[0]+' cloth.']:[true,'Something typical stays visible at the hoist in still air.']
  list.push(hang)
  const key=f.pattern+' '+f.colors.slice(0,n).join(' ')+(f.pattern==='plain'&&f.charge!=='none'&&f.place==='center'?' '+f.tint+' '+f.charge:''),twin=known[key]
  if(twin)list.push([false,(f.charge==='none'||f.pattern==='plain'?'This is, or nearly is, the flag of ':'Its ground is the flag of ')+twin+'.'])
  return list
 }
 const form={pattern:$('#flMakePat'),a:$('#flMakeA'),b:$('#flMakeB'),c:$('#flMakeC'),charge:$('#flMakeCharge'),tint:$('#flMakeD'),place:$('#flMakePlace'),edge:$('#flMakeEdge')}
 const fill=(el,map,value)=>{el.innerHTML=Object.entries(map).map(([k,v])=>'<option value="'+k+'"'+(k===value?' selected':'')+'>'+v+'</option>').join('');el.value=value}
 const hues=Object.fromEntries(Object.keys(dye).map(k=>[k,k[0].toUpperCase()+k.slice(1)]))
 fill(form.pattern,words,'nordic');fill(form.a,hues,'green');fill(form.b,hues,'white');fill(form.c,hues,'yellow')
 fill(form.charge,figures,'star');fill(form.tint,hues,'yellow');fill(form.place,places,'canton');fill(form.edge,{none:'None',white:'White',yellow:'Yellow',black:'Black'},'none')
 // A flag without wind is a row of narrow strips. Each one falls more steeply than the one before.
 function limp(f,x,y,w){
  const n=18,s=w/n;let g='',u=x,v=y
  for(let i=0;i<n;i++){
   const t=(44+26*i/n+(i%4<2?-9:7))*Math.PI/180,cos=Math.cos(t),sin=Math.sin(t)
   g+='<g transform="matrix('+cos.toFixed(3)+' '+sin.toFixed(3)+' 0 1 '+u.toFixed(2)+' '+v.toFixed(2)+')"><svg width="'+(s+.6).toFixed(2)+'" height="'+w*.6+'" viewBox="'+(300*i/n).toFixed(2)+' 0 '+(300/n).toFixed(2)+' 180" preserveAspectRatio="none">'+cloth(f)+'<rect width="300" height="180" fill="#000" opacity="'+(i%4<2?0:.16)+'"/></svg></g>'
   u+=s*cos;v+=s*sin
  }
  return g
 }
 const drawMake=()=>{
  const f={pattern:form.pattern.value,colors:[form.a.value,form.b.value,form.c.value],charge:form.charge.value,tint:form.tint.value,place:form.place.value,edge:form.edge.value}
  form.b.disabled=f.pattern==='plain';form.c.disabled=!third.includes(f.pattern);form.tint.disabled=form.place.disabled=f.charge==='none';form.edge.disabled=f.pattern==='plain'
  const pole=(x,y,h)=>'<path d="M'+x+' '+y+'V'+(y+h)+'" stroke="var(--muted)" stroke-width="5"/>'
  $('#flMake').innerHTML=pole(86,8,284)+flagAt(f,90,14,440)+flagAt(f,18,330,120,grayHue)+flagAt(f,216,356,32)+pole(362,312,150)+limp(f,365,316,100)+flagAt(f,480,330,120,plainHue,300,180,true)+pole(603,324,128)+['Without color','Far away','No wind','From behind'].map((s,i)=>svgTag(78+154*i,486,s,'muted','middle')).join('')
  $('#flMakeBlazon').textContent='Blazon: '+blazon(f)
  $('#flMakeList').innerHTML=judge(f).map(([ok,s])=>'<li>'+(ok?'✓ ':'✗ ')+esc(s)+'</li>').join('')
 }
 Object.values(form).forEach(el=>el.onchange=drawMake)
 $('#flMakeDraw').onclick=()=>{
  const one=a=>a[Math.floor(Math.random()*a.length)],c=Object.keys(dye)
  form.pattern.value=one(Object.keys(words));form.a.value=one(c)
  form.b.value=one(c.filter(x=>apart(x,form.a.value)>=2));form.c.value=one(c.filter(x=>apart(x,form.b.value)>=2))
  form.charge.value=one(['none','none','star','disc','sun','tree']);form.place.value=one(Object.keys(places));form.edge.value='none'
  const under=groundOf({pattern:form.pattern.value,colors:[form.a.value,form.b.value,form.c.value],place:form.place.value}),fit=c.filter(x=>under.every(u=>apart(u,x)>=2))
  if(fit.length)form.tint.value=one(fit);else form.charge.value='none'
  drawMake()
 }
 drawMake()

 const usesOf=['Civil flag','State flag','War flag','Civil ensign','State ensign','Naval ensign'],dots=[[0],[5],[1],[3],[0,1,2,3,4,5],[0,1,3]]
 askSeries('flGrid',[
  ['A family raises this flag in the garden.',0,'Upper row for land, left column for private use.',usesOf],
  ['A frigate shows this flag at its stern.',5,'Lower row for the water, right column for the armed forces.',usesOf],
  ['The version with the coat of arms may be flown only by ministries.',1,'Land, and public use.',usesOf],
  ['A container ship shows it at its stern.',3,'A merchant ship is private, and it is on the water.',usesOf],
  ['All six fields have a dot. What does that say?',2,'France, for example, nearly manages with a single design. Such a flag is simple to explain and hard to misuse.',['The flag is invalid','It is flown only at sea','One flag serves for every purpose']],
  ['Civil flag, state flag and civil ensign are marked. Who needs a different one?',0,'The right-hand column is empty, and so is the public field on the water.',['The armed forces and government ships','Citizens on land','Merchant ships']]
 ],[],'Read the position of the dots.',i=>{
  let g=svgTag(250,24,'Private','muted','middle')+svgTag(370,24,'Public','muted','middle')+svgTag(490,24,'Military','muted','middle')+svgTag(176,82,'Land','muted','end')+svgTag(176,162,'Water','muted','end')
  for(let k=0;k<6;k++){const x=190+120*(k%3),y=36+80*Math.floor(k/3);g+='<rect x="'+x+'" y="'+y+'" width="120" height="80" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>'+(dots[i].includes(k)?'<circle cx="'+(x+60)+'" cy="'+(y+40)+'" r="15" fill="var(--red)"/>':'')}
  $('#flGrid').innerHTML=g
 })

 const sick=[
  {pattern:'nordic',colors:['blue','red'],edge:'none'},
  {pattern:'plain',colors:['blue'],charge:'seal',tint:'yellow',place:'center'},
  {pattern:'htri',colors:['green','white','red'],charge:'letters',tint:'black',place:'center'},
  {pattern:'pall',colors:['orange','light blue','black'],charge:'tree',tint:'green',place:'fly',edge:'yellow'},
  {pattern:'vtri',colors:['blue','yellow','red'],edge:'none'}
 ]
 askSeries('flFix',[
  ['A red cross on blue.',1,'Both are dark. A white edge separates them, and the result is close to the flag of Iceland, so think about principle five as well.',['Add a third arm','Fimbriate the cross with white','Make the cross thinner']],
  ['A state seal on a blue field.',0,'Take one figure out of the seal and draw it large. From the road the present flag is a blue cloth with a spot.',['Replace the seal by one large figure','Make the seal twice as large','Write the name of the state below it']],
  ['A year on a tricolor.',2,'Take the lettering away. If the year matters, tell its story by a shape or a number of stars.',['Use a clearer typeface','Print the year on both halves','Remove the lettering']],
  ['Six colors, a pall and a tree.',1,'Two or three colors with clear differences would let either the pall or the tree speak. Both together quarrel.',['Add black lines between the parts','Leave out half of it','Turn the tree to the left']],
  ['A new town chooses these three bands.',2,'Romania and Chad already share this flag. If a relationship is meant, say so. If not, change the pattern or a color.',['The stripes are too wide','Three colors are too many','It is already in use, twice']]
 ],[],'What helps most?',i=>{$('#flFix').innerHTML=flagAt(sick[i],160,18,300)})

 const ratios=[['2:3',2,3,'The most common ratio, used by France and Japan among many others.'],['3:5',3,5,'Used by Germany and the United Kingdom.'],['1:2',1,2,'Long and slim. A flag of this kind needs more wind before it opens.'],['10:19',10,19,'The United States. Many flags sold in shops there are cut 3:5 instead, because it suits ordinary cloth and poles.'],['1:1',1,1,'Switzerland and the Vatican. Next to others of the same height, a square flag looks small.'],['28:37',28,37,'Denmark. The odd number comes from the widths of the cross and its fields.'],['11:28',11,28,'Qatar, the longest national flag in proportion.']]
 bank('#flRatioPick',ratios.map(r=>r[0]),i=>{
  const [,h,l,text]=ratios[i],H=190,W=H*l/h
  $('#flRatio').innerHTML=flagAt({pattern:'nordic',colors:['blue','white'],edge:'none',charge:'disc',tint:'yellow',place:'fly'},310-W/2,20,W,plainHue,180*l/h,180)+svgTag(310,240,'Height '+h+', length '+l,'muted','middle')
  $('#flRatioRead').textContent=text+' The arms of the cross keep their width here, and the space beyond them changes. A design has to be adjusted to its ratio and must never be stretched.'
 })

 practice('#flPractice',[
  ['A drawing 1 inch high is seen from 15 inches away. From how many feet does a flag 3 feet high look equally tall?','feet',45,.3,'Keep the ratio of height to distance the same.','3 feet are 36 inches, and 36 × 15 = 540 inches, or 45 feet. At 100 feet the real flag looks less than half as tall, so the popular rule is generous. Look at your sketch from about 33 inches for the same effect.'],
  ['A flag has the ratio 2:3 and is 4 feet high. How long is it?','feet',6,.05,'The first number is the height.','4 × 3 ÷ 2 = 6 feet.'],
  ['A sign must be readable from 240 feet. How high should its letters be by the rule of 30 feet per inch?','inches',8,.1,'Divide the distance by the reach of one inch.','240 ÷ 30 = 8 inches.'],
  ['Two colors have a lightness of 0.90 and 0.20. What is their contrast?','to 1',3.8,.05,'Add 0.05 to both, then divide the larger by the smaller.','0.95 ÷ 0.25 = 3.8. This is enough for a large mark and too little for small text.']
 ])
})();

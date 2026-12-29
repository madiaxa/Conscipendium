'use strict';
// The zoom on the welcome page. Each picture holds the next one inside a small round lens at its center.
// Scrolling enlarges the lens until it fills the window. The captions are plain HTML, so the page reads well without this script.
// A picture is drawn once around the point 0,0, where the lens opens. zoomPlace() then only moves and scales it.
const zoomStep=16,zoomReach=1500
const zoomChance=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)}
const zoomMany=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const zoomFix=v=>(+v).toFixed(1)
const zoomDot=(x,y,r,fill,more='')=>'<circle cx="'+zoomFix(x)+'" cy="'+zoomFix(y)+'" r="'+zoomFix(r)+'" fill="'+fill+'"'+more+'/>'
const zoomShape=(d,fill,more='')=>'<path d="'+d+'" fill="'+fill+'"'+more+'/>'
const zoomField=fill=>'<rect x="-1500" y="-1500" width="3000" height="3000" fill="'+fill+'"/>'
// data-move holds the shift in x, the shift in y and the turn, in degrees, for each step of the scroll.
const zoomMove=(x,y,turn,body)=>'<g data-move="'+[x,y,turn]+'">'+body+'</g>'
const zoomStars=(n,seed)=>zoomMany(n,i=>zoomDot(3000*zoomChance(i+seed)-1500,3000*zoomChance(i+seed+400)-1500,.8+2*zoomChance(i+seed+800)**3,'#fff3dc',' opacity="'+(.35+.6*zoomChance(i+seed+1200)).toFixed(2)+'"'))
// Halve every edge and push its middle sideways, again and again. This gives a coast that is rough at every size.
function zoomCoast(points,levels,rough,seed){
 let list=points
 for(let k=0;k<levels;k++)list=list.flatMap((a,i)=>{
  const b=list[i+1]
  if(!b)return [a]
  const push=(zoomChance(i+seed+97*k)-.5)*rough
  return [a,[(a[0]+b[0])/2-(b[1]-a[1])*push,(a[1]+b[1])/2+(b[0]-a[0])*push]]
 })
 return list
}
const zoomLine=points=>'M'+points.map(([x,y])=>zoomFix(x)+' '+zoomFix(y)).join('L')
// Rough outlines as pairs of longitude and latitude. They show the shapes of the coasts and are not for measuring.
const zoomLands=[
 [-17,15,-16,21,-10,30,-6,36,10,37,11,34,20,31,32,31,37,21,43,12,51,11.5,42,-1,40,-11,35,-20,33,-27,26,-34,18,-34,12,-17,13,-6,9,1,9,4,4,6,-8,4.5,-13,8,-17,15],
 [-78,8,-72,12,-61,10.5,-50,1,-44,-2.5,-35,-6,-39,-14,-41,-22,-48,-27,-53,-34,-58,-38,-65,-42,-68,-52,-73,-52,-74,-42,-71,-30,-70,-18,-76,-14,-81,-5,-79,1,-78,8],
 [-9,37,-9,43,-1,44,-4,48.5,4,52,9,54,11,57,18,55,24,58,30,60,40,62,45,50,38,46,30,45,27,40,22,37,19,41,13,45,17,40,15,38,9,44,3,42,-1,38,-5,36,-9,37],
 [-5,50,1,51,0,54,-3,58,-6,57,-3,54,-5,50],[5,59,12,56,17,60,22,65,28,70,20,70,12,66,5,59],[-24,65,-18,63.5,-14,65,-17,66.5,-24,65],
 [-55,52,-65,44,-70,42,-76,35,-81,30,-80,25,-84,30,-97,27,-97,20,-90,21,-87,16,-83,9,-79,9,-95,16,-105,20,-115,31,-124,42,-110,68,-85,68,-78,60,-65,59,-55,52],
 [-45,60,-30,68,-20,76,-30,83,-60,80,-55,70,-45,60],[32,31,36,36,45,50,40,62,60,60,60,25,48,30,56,25,59,22,52,16,43,13,37,22,32,31]
]
const zoomRidge=[-22,64,-30,60,-35,50,-30,40,-38,30,-45,20,-45,12,-30,1,-15,-5,-13,-20,-14,-35,-8,-48,0,-54]
function zoomGlobe(list,size){
 const out=[],turn=Math.PI/180,mid=8*turn
 for(let i=0;i<list.length;i+=2){
  const a=(list[i]+25)*turn,b=list[i+1]*turn
  let x=Math.cos(b)*Math.sin(a),y=Math.cos(mid)*Math.sin(b)-Math.sin(mid)*Math.cos(b)*Math.cos(a)
  if(Math.sin(mid)*Math.sin(b)+Math.cos(mid)*Math.cos(b)*Math.cos(a)<0){const r=Math.hypot(x,y);x/=r;y/=r}
  out.push([x*size,-y*size])
 }
 return out
}
const zoomCloud=(x,y,s,move)=>zoomMove(move,-move/3,0,[[34,46,'#0d3a4a',.2],[0,0,'#fffaf0',.95]].map(([dx,dy,fill,o])=>'<g transform="translate('+(x+dx)+' '+(y+dy)+') scale('+s+')" fill="'+fill+'" opacity="'+o+'"><circle cx="-62" cy="10" r="34"/><circle cx="-18" cy="-14" r="48"/><circle cx="38" cy="-4" r="42"/><circle cx="82" cy="14" r="28"/><rect x="-92" y="8" width="198" height="36" rx="18"/></g>').join(''))
const zoomPetals=(size,fill)=>zoomMany(6,i=>'<ellipse rx="'+zoomFix(size*.39)+'" ry="'+size+'" transform="rotate('+30*i+')" '+fill+'/>')
const zoomWater=(x,y,size,turn)=>'<g transform="translate('+zoomFix(x)+' '+zoomFix(y)+') rotate('+zoomFix(turn)+') scale('+size+')"><path d="M0 0L-58 45M0 0L58 45" stroke="#fff3dc" stroke-width="17"/><circle r="50" fill="#2188dc"/><path d="M-37-20A42 42 0 0 1-8-41" stroke="#9eeaff" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="-62" cy="48" r="28" fill="#fff3dc"/><circle cx="62" cy="48" r="28" fill="#fff3dc"/></g>'

const zoomScenes=[
 // The Earth above the horizon of the Moon.
 id=>zoomField('url(#'+id+'a)')+zoomStars(260,1)+zoomDot(0,0,210,'url(#'+id+'b)')
  +zoomMove(0,34,0,zoomShape('M-1500 330C-1100 214-800 262-560 236S-120 196 90 226 520 188 760 238 1200 210 1500 280V1500H-1500Z','#8f8a9c')
  +zoomShape('M-1500 330C-1100 214-800 262-560 236S-120 196 90 226 520 188 760 238 1200 210 1500 280V292C1200 222 1000 246 760 250S300 214 90 238-400 226-560 248-1100 226-1500 342Z','#ece4dc'))
  +zoomMove(0,70,0,zoomShape('M-1500 420C-1000 330-700 372-380 336S200 300 460 344 1100 306 1500 396V1500H-1500Z','#6b677f')
  +[[-250,440,120,24],[120,392,64,13],[300,520,170,36],[-420,600,210,48],[40,640,120,27],[-40,470,40,9],[640,430,90,18],[-760,470,130,26]].map(([x,y,a,b])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="#4a4866"/><path d="M'+(x-a)+' '+y+'A'+a+' '+b+' 0 0 0 '+(x+a)+' '+y+'A'+a+' '+b*.72+' 0 0 1 '+(x-a)+' '+y+'Z" fill="#b9b2bd"/>').join('')
  // A small lander with its shadow.
  +'<g transform="translate(228 322)"><path d="M-58 30H92L70 38H-40Z" fill="#3b3955"/><path d="M-22 2-46 30M22 2 46 30M-8 6-14 28M8 6 14 28" stroke="#f1e7d8" stroke-width="5" stroke-linecap="round"/><path d="M-30-14H30V6H-30Z" fill="#e0a63c"/><path d="M10-14H30V6H10Z" fill="#a8702a"/><path d="M-20-14V-34L-8-50H10L22-34V-14Z" fill="#f1e7d8"/><path d="M6-14V-50H10L22-34V-14Z" fill="#a9a3b4"/><path d="M-12-32H-2V-22H-12Z" fill="#26305a"/><path d="M0-50V-70M-9-70H9" stroke="#f1e7d8" stroke-width="3"/></g>'),
 // The Earth. The lens sits on the coast of West Africa.
 id=>{
  const size=400,[[hx,hy]]=zoomGlobe([-16,13],size)
  return zoomField('#0d1230')+zoomStars(240,31)+'<g transform="translate('+zoomFix(-hx)+' '+zoomFix(-hy)+')">'+zoomDot(0,0,560,'url(#'+id+'b)')+zoomDot(0,0,size,'url(#'+id+'a)')
   +'<clipPath id="'+id+'d"><circle r="'+size+'"/></clipPath><g clip-path="url(#'+id+'d)">'+zoomLands.map((list,k)=>zoomShape(zoomLine(zoomCoast(zoomGlobe(list,size),3,.42,k*50))+'Z',k===7?'#f4efe4':'#8fb573')).join('')
   +zoomShape('M-130 392A400 400 0 0 0 150 371Q10 340-130 392Z','#f4efe4')+'</g>'
   +'<path d="'+zoomLine(zoomCoast(zoomGlobe(zoomRidge,size),3,.4,900))+'" fill="none" stroke="#ff8f70" stroke-width="6" stroke-dasharray="15 9" stroke-linecap="round"/>'
   +zoomMove(26,0,0,'<g fill="none" stroke="#fffaf0" stroke-linecap="round" opacity=".82"><path stroke-width="16" d="M-270-190q70-40 140-14t120-22M-200-160q50-18 96-4M60 210q80-34 170-8M20 236q60-18 110-6M-300 120q60-26 130-4"/><path stroke-width="10" d="M-150-232q60-18 110-4M120 184q40-14 80-6M-310 150q46-14 80-2M90-60q60-22 116 0"/></g>')
   +zoomShape('M0-400A400 400 0 0 1 0 400A440 440 0 0 0 0-400Z','#0b1034',' opacity=".3" transform="rotate(24)"')+'</g>'
 },
 // An airplane above the coast, seen from above.
 id=>{
  const coast=zoomCoast([[-620,1600],[-150,560],[0,0],[210,-420],[560,-1600]],6,.72,5),edge=zoomLine(coast),land=edge+'L1700-1600V1600Z'
  return zoomField('url(#'+id+'a)')+'<g fill="none" stroke-linejoin="round"><path d="'+edge+'" stroke="#4fa6ac" stroke-width="230" opacity=".5"/><path d="'+edge+'" stroke="#86c9c0" stroke-width="110" opacity=".6"/><path d="'+edge+'" stroke="#fff3dc" stroke-width="34"/></g>'
   +'<clipPath id="'+id+'c"><path d="'+land+'"/></clipPath>'+zoomShape(land,'#6f9c62')+'<g clip-path="url(#'+id+'c)"><g transform="rotate(-24)">'
   +zoomMany(150,i=>{const x=-200+130*(i%15),y=-1300+260*Math.floor(i/15)+60*zoomChance(i+9);return '<rect x="'+x+'" y="'+zoomFix(y)+'" width="118" height="'+zoomFix(90+130*zoomChance(i+70))+'" fill="'+['#8db36a','#c9b765','#5f8f5c','#a8c07a','#dcc88a'][Math.floor(5*zoomChance(i+200))]+'" opacity=".85"/>'})
   +'<path d="M330-1500V1500M-300-90H1700" stroke="#f1e2c0" stroke-width="9"/></g><path d="'+edge+'" fill="none" stroke="#f0d9a4" stroke-width="46"/></g>'
   +zoomCloud(-430,250,1.25,80)+zoomCloud(330,330,1.05,60)+zoomCloud(-250,-330,.8,110)+zoomCloud(690,-90,1.3,70)
   +zoomMove(420,-300,0,'<g transform="translate(150 -170) rotate(54) scale(1.25)"><path id="'+id+'p" transform="translate(70 60)" fill="#0d3a4a" opacity=".25" d="M0-120C9-120 13-98 13-76V-34L122 34V52L13 20V74L44 98V110L0 98-44 110V98L-13 74V20L-122 52V34L-13-34V-76C-13-98-9-120 0-120Z"/><path fill="#fffaf0" d="M0-120C9-120 13-98 13-76V-34L122 34V52L13 20V74L44 98V110L0 98-44 110V98L-13 74V20L-122 52V34L-13-34V-76C-13-98-9-120 0-120Z"/><path fill="#d8cfc6" d="M0-120C9-120 13-98 13-76V-34L122 34V52L13 20V74L44 98V110L0 98Z"/><path fill="#d2452f" d="M-13 74-44 98V110L0 98 44 110V98L13 74V60H-13ZM-122 34-98 19V41L-122 52ZM122 34 98 19V41L122 52Z"/><path fill="#26305a" d="M-8-100Q0-110 8-100L6-92H-6Z"/><path fill="#8a8391" d="M-56-8h13v26h-13ZM43-8h13v26H43Z"/></g>')
 },
 // The shore, close enough to see one wave.
 id=>{
  const shore=zoomCoast([[-520,1600],[-330,900],[-120,420],[0,0],[60,-300],[330,-760],[420,-1600]],6,.3,71),edge=zoomLine(shore),land=edge+'L1700-1600V1600Z'
  const parasol=(x,y,c)=>'<ellipse cx="'+(x+22)+'" cy="'+(y+26)+'" rx="44" ry="40" fill="#a87c45" opacity=".45"/>'+zoomDot(x,y,42,c)+zoomMany(4,i=>zoomShape('M0 0L-16-39A42 42 0 0 1 16-39Z','#fff3dc',' transform="translate('+x+' '+y+') rotate('+90*i+')"'))+zoomDot(x,y,5,'#fff3dc')
  const rock=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-62 20-44-30-6-48 40-34 62 8 30 40-30 42Z" fill="#fff3dc" stroke="#fff3dc" stroke-width="22" stroke-linejoin="round"/><path d="M-62 20-44-30-6-48 40-34 62 8 30 40-30 42Z" fill="#6d6472"/><path d="M-44-30-6-48 40-34 6-14Z" fill="#a89ba0"/></g>'
  return zoomField('url(#'+id+'a)')+'<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+edge+'" stroke="#2f94a0" stroke-width="620" opacity=".55"/><path d="'+edge+'" stroke="#5fb9b4" stroke-width="360" opacity=".6"/><path d="'+edge+'" stroke="#a5dacb" stroke-width="170" opacity=".75"/>'
   +zoomMove(16,4,0,'<path d="'+edge+'" transform="translate(-210 -30)" stroke="#fff3dc" stroke-width="9" stroke-dasharray="210 70 90 50" opacity=".75"/><path d="'+edge+'" transform="translate(-118 -16)" stroke="#fff3dc" stroke-width="15" stroke-dasharray="330 46"/>')+'</g>'
   +zoomShape(land,'#efd49a')+'<path d="'+edge+'" fill="none" stroke="#cfa869" stroke-width="86"/><path d="'+edge+'" fill="none" stroke="#fffaf0" stroke-width="32" stroke-linejoin="round"/>'
   +zoomShape(zoomLine(zoomCoast([[-60,1600],[250,700],[430,200],[520,-160],[820,-700],[900,-1600]],6,.7,140))+'L1700-1600V1600Z','#7ba866')
   +zoomMany(46,i=>{const y=-700+1500*zoomChance(i+20),x=620+500*zoomChance(i+60)-y*.33;return zoomDot(x+9,y+11,34,'#4c7a50')+zoomDot(x,y,32,'#5f9159')+zoomDot(x-8,y-9,16,'#8dbb6d')})
   +parasol(215,250,'#d2452f')+parasol(330,-60,'#1f6f86')+parasol(235,-255,'#e0a63c')+rock(-150,150,1)+rock(-265,235,.7)+rock(-60,-235,.8)
   +zoomMove(-90,-70,0,'<g transform="translate(-330 -190) rotate(28)"><path d="M0 62Q-14 120-52 190M0 62Q14 120 52 190M0 84V150" stroke="#fffaf0" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/><path d="M0-80C32-40 34 30 24 66H-24C-34 30-32-40 0-80Z" fill="#a9493b"/><path d="M0-58C20-28 22 26 16 54H-16C-22 26-20-28 0-58Z" fill="#f0d9a4"/><path d="M0-40Q74-4 58 60L0 40Z" fill="#fffaf0"/><path d="M0-40V44" stroke="#26305a" stroke-width="6"/></g>')
 },
 // One drop. It turns the coast behind it upside down.
 id=>zoomField('url(#'+id+'a)')+[[-420,-230,120],[380,-300,90],[470,190,150],[-300,330,80],[160,390,60],[-560,120,70],[720,-60,110],[-120,-410,50]].map(([x,y,r],i)=>zoomMove(14*(i%3-1),-22-8*(i%4),0,zoomDot(x,y,r,['#ffe2a6','#fff3dc','#f7a37a'][i%3],' opacity=".3"'))).join('')
  +'<clipPath id="'+id+'c"><circle r="345"/></clipPath><ellipse cx="20" cy="30" rx="352" ry="352" fill="#0b2c40" opacity=".28"/><g clip-path="url(#'+id+'c)"><g transform="rotate(180)"><rect x="-400" y="-400" width="800" height="430" fill="url(#'+id+'s)"/>'+zoomDot(-120,-88,52,'#fff3cb')
  +'<path d="M-400 34V-20Q-300-74-210-40T-40-34 90-60 210-30 400-56V34Z" fill="#8a7a9a"/><rect x="-400" y="24" width="800" height="400" fill="url(#'+id+'w)"/><g stroke="#ffe2a6" stroke-width="8" stroke-linecap="round" opacity=".8"><path d="M-190 60H-60M-160 92H-90M-150 124H-60M-130 160H-100"/></g>'
  +'<path d="M70 60Q150 0 250 6L420-20V420H240Q180 160 70 60Z" fill="#35586a"/><path d="M196 10 206-120H242L252 10Z" fill="#fffaf0"/><path d="M200-42 203-82H245L248-42Z" fill="#d2452f"/><path d="M204-120H244V-150H204Z" fill="#26305a"/><path d="M196-150H252L224-180Z" fill="#d2452f"/><path d="M212-142H236V-126H212Z" fill="#ffcf5c"/></g><circle r="345" fill="url(#'+id+'b)"/></g>'
  +'<circle r="341" fill="none" stroke="#94eaff" stroke-width="7" opacity=".7"/><path d="M-270-150A310 310 0 0 1-120-284" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round" opacity=".9"/><circle cx="-292" cy="-94" r="14" fill="#fff" opacity=".9"/><path d="M130 282A310 310 0 0 0 268 156" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".5"/>',
 // A single-celled alga.
 id=>zoomField('url(#'+id+'a)')+zoomMany(90,i=>zoomMove(20*zoomChance(i)-10,-34*zoomChance(i+300),0,zoomDot(2400*zoomChance(i+40)-1200,1700*zoomChance(i+80)-850,3+13*zoomChance(i+120)**2,'#d9f3df',' opacity=".3"')))
  +zoomMove(0,0,5,'<path d="M330-262C400-350 390-420 470-450S600-560 700-520M352-240C450-280 480-350 560-330S700-400 800-360" fill="none" stroke="#e7f2c4" stroke-width="13" stroke-linecap="round"/><g transform="rotate(-38)"><ellipse rx="452" ry="302" fill="#c8e08d"/><ellipse rx="428" ry="278" fill="url(#'+id+'b)"/>'
  +[[-250,-150,24],[-70,-206,4],[130,-196,-6],[-300,60,-62],[-160,190,-16],[60,214,6],[262,150,-34]].map(([x,y,r],i)=>'<g transform="translate('+x+' '+y+') rotate('+r+')"><ellipse rx="86" ry="42" fill="#3c8a4b"/><ellipse rx="86" ry="42" cy="-5" fill="#59ab57"/><path d="M-54-14H54M-64 0H64M-52 14H52" stroke="#2f7743" stroke-width="7" stroke-linecap="round"/></g>').join('')
  +'<circle cx="214" cy="-34" r="112" fill="#8d4a78"/><circle cx="208" cy="-40" r="104" fill="#b0648f"/><circle cx="236" cy="-24" r="40" fill="#7a3a68"/><path d="M140-84q30-26 58-10M150 20q26 24 54 10M250-100q26 8 34 30" stroke="#e0a5c4" stroke-width="8" fill="none" stroke-linecap="round"/>'
  +[[-190,-54,20],[70,102,-24],[-30,-116,8]].map(([x,y,r])=>'<g transform="translate('+x+' '+y+') rotate('+r+')"><rect x="-56" y="-27" width="112" height="54" rx="27" fill="#d2653c"/><path d="M-40 6 -26-12-12 12 2-12 16 12 30-12 42 4" fill="none" stroke="#ffd0a6" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></g>').join('')
  +zoomMany(40,i=>zoomDot(620*zoomChance(i+500)-330,330*zoomChance(i+540)-165,5,'#5c7a2f',' opacity=".55"'))+'<circle r="116" fill="#8fd0d6" stroke="#e9f8ef" stroke-width="8"/><path d="M-78-42A90 90 0 0 1-30-82" stroke="#fff" stroke-width="11" stroke-linecap="round" fill="none"/></g>'),
 // Water molecules among the ions of dissolved salt.
 id=>zoomField('url(#'+id+'a)')+zoomMany(70,i=>{const x=310*(i%10)-1400+110*zoomChance(i+3),y=300*Math.floor(i/10)-900+110*zoomChance(i+33);return Math.hypot(x,y)<330?'':zoomMove(40*zoomChance(i)-20,40*zoomChance(i+9)-20,0,'<g opacity="'+(.35+.6*zoomChance(i+50)).toFixed(2)+'">'+(i%9===4?zoomDot(x,y,64,'#e0a63c')+'<path d="M'+zoomFix(x-20)+' '+zoomFix(y)+'h40m-20-20v40" stroke="#4d3207" stroke-width="9"/>':i%9===7?zoomDot(x,y,92,'#5fae8e')+'<path d="M'+zoomFix(x-24)+' '+zoomFix(y)+'h48" stroke="#0e3d2d" stroke-width="10"/>':zoomWater(x,y,.8+.5*zoomChance(i+70),360*zoomChance(i+90)))+'</g>')})
  +zoomMove(0,0,-14,'<g transform="rotate(16)"><path d="M0 0L-236 184M0 0L236 184" stroke="#fff3dc" stroke-width="58"/><circle r="206" fill="#095ba9"/><circle cx="-10" cy="-10" r="190" fill="#2188dc"/><path d="M-150-72A168 168 0 0 1-34-162" stroke="#9eeaff" stroke-width="26" fill="none" stroke-linecap="round"/><g><circle cx="-256" cy="200" r="112" fill="#d9c7a8"/><circle cx="-262" cy="193" r="102" fill="#fff3dc"/><circle cx="256" cy="200" r="112" fill="#d9c7a8"/><circle cx="250" cy="193" r="102" fill="#fff3dc"/></g></g>'),
 // The logo of the library.
 id=>'<rect class="zmBrand" x="-1500" y="-1500" width="3000" height="3000"/>'+zoomMove(0,0,40,zoomPetals(760,'fill="#fff3dc" fill-opacity=".07"'))+zoomMove(0,0,-60,zoomPetals(520,'fill="#ffcf5c" fill-opacity=".14"'))+zoomMove(0,0,60,zoomPetals(320,'fill="#fff3dc" fill-opacity=".2" stroke="#fff3dc" stroke-width="7"')+zoomMany(12,i=>zoomDot(362*Math.sin(i*Math.PI/6),-362*Math.cos(i*Math.PI/6),12,'#ffcf5c')))
]
// Each row names the gradients of one picture: letter, kind and stops.
const zoomInks=[
 [['a','l','#0b1030','#39407a'],['b','r','#8fd0ee66','#8fd0ee00']],[['a','l','#4d9cc6','#1c5488'],['b','r','#8fd0eeaa','#8fd0ee00']],[['a','l','#1c6f8c','#14506f']],[['a','l','#17697f','#0f4c66']],
 [['a','l','#8fdfff','#124fa5'],['b','r','#219eff16','#005abaac'],['s','l','#288cdf','#b7f2ff'],['w','l','#19abef','#074ba0']],[['a','l','#2c8a7d','#0f4a57'],['b','r','#eef5b9','#b9d77f']],[['a','l','#1b3f78','#0d1e46']],[]
]
const zoomDefs=(i,id)=>'<defs>'+zoomInks[i].map(([key,kind,...stops])=>{const tag=kind==='l'?'linearGradient':'radialGradient';return '<'+tag+' id="'+id+key+'"'+(kind==='l'?' x2="0" y2="1"':'')+'>'+stops.map((c,k)=>'<stop offset="'+k+'" stop-color="'+c.slice(0,7)+'"'+(c.length>7?' stop-opacity="'+(parseInt(c.slice(7),16)/255).toFixed(2)+'"':'')+'/>').join('')+'</'+tag+'>'}).join('')+'</defs>'
const zoomScene=(i,id)=>zoomDefs(i,id)+zoomScenes[i](id)
// One picture with the next one in its lens, for a page that stands still.
const zoomStill=(i,id)=>zoomScene(i,id)+(i<zoomScenes.length-1?'<clipPath id="'+id+'lens"><circle r="'+zoomReach+'"/></clipPath><g transform="scale('+1/zoomStep+')"><g clip-path="url(#'+id+'lens)">'+zoomScene(i+1,id+'n')+'</g><circle r="'+zoomReach+'" class="zmRim"/></g>':'')

// Where the camera is: it rests near each caption and moves between them.
function zoomCamera(p){
 const i=Math.min(zoomScenes.length-1,Math.floor(p)),f=p-i,t=Math.min(1,Math.max(0,(f-.2)/.66))
 return i+.05*f+.95*t*t*(3-2*t)
}
// How large picture i is for a camera position. Zero means that nothing of it can be seen.
const zoomSize=(at,i)=>at-i>=1||at-i<-1.9?0:zoomStep**(at-i)
// Powers of ten, in meters, for the ruler beside the picture.
const zoomPowers=[8.6,7.1,4,2,-2.5,-4.7,-9.5,-9.5]
function zoomPower(at){const i=Math.min(zoomPowers.length-2,Math.floor(at)),f=at-i;return zoomPowers[i]+(zoomPowers[i+1]-zoomPowers[i])*f}

const zmStory=$('#zmStory'),zmSteps=$$('.zmStep'),zmStage=$('#zmStage')
if(zmSteps.length&&zmSteps[0].getBoundingClientRect){
 zmStage.innerHTML='<g id="zmWorld">'+zoomScenes.map((_,i)=>'<clipPath id="zmClip'+i+'"><circle r="'+zoomReach+'"/></clipPath><g class="zmScene"><g clip-path="url(#zmClip'+i+')">'+zoomScene(i,'zm'+i)+'</g>'+(i?'<circle r="'+zoomReach+'" class="zmRim"/>':'')+'</g>').join('')+'</g>'
 const layers=$$('#zmStage .zmScene').map(el=>({el,movers:Array.from(el.querySelectorAll('[data-move]'),m=>[m,...m.dataset.move.split(',').map(Number)])}))
 const pin=$('#zmPin')
 $('#zmTicks').innerHTML=[8,6,4,2,0,-2,-4,-6,-8].map(n=>'<span style="top:'+zmMark(n)+'%">10<sup>'+String(n).replace('-','−')+'</sup> m</span>').join('')
 function zmMark(n){return ((9-n)/19*100).toFixed(1)}
 let shown=-1,moving=0
 const paint=p=>{
  const at=zoomCamera(p)
  layers.forEach(({el,movers},i)=>{
   const size=zoomSize(at,i)
   el.style.display=size?'':'none'
   if(!size)return
   el.setAttribute('transform','scale('+size.toFixed(5)+')')
   for(const [m,x,y,turn] of movers)m.setAttribute('transform','translate('+(x*(p-i)).toFixed(2)+' '+(y*(p-i)).toFixed(2)+') rotate('+(turn*(p-i)).toFixed(2)+')')
  })
  pin.style.top=zmMark(zoomPower(at))+'%'
  shown=p
 }
 const fit=()=>{
  const box=zmStage.getBoundingClientRect()
  if(!box.height)return
  const wide=box.width>=box.height*.95,h=wide?900:640*box.height/box.width,w=h*box.width/box.height
  zmStage.setAttribute('viewBox',(wide?-w*(w>1150?.66:.72):-w/2).toFixed(0)+' '+(-h*(wide?.5:.32)).toFixed(0)+' '+w.toFixed(0)+' '+h.toFixed(0))
 }
 const place=()=>{
  const line=innerHeight*.55,mids=zmSteps.map(el=>{const r=el.getBoundingClientRect();return r.top+r.height/2})
  if(line<=mids[0])return 0
  for(let i=0;i<mids.length-1;i++)if(line<mids[i+1])return i+(line-mids[i])/(mids[i+1]-mids[i])
  return mids.length-1
 }
 const follow=()=>{
  moving=0
  if(reduceMotion())return
  const target=place(),gap=target-shown
  if(Math.abs(gap)<.002){if(gap)paint(target);return}
  paint(shown+gap*.2);moving=requestAnimationFrame(follow)
 }
 const scrolled=()=>{
  if(reduceMotion())return
  const near=Math.round(place())
  zmSteps.forEach((el,i)=>el.classList.toggle('near',i===near))
  if(!moving)moving=requestAnimationFrame(follow)
 }
 // Still pictures for print and for readers who ask for less motion. They are drawn when they are first needed.
 const stills=()=>zmSteps.forEach((el,i)=>{const box=el.querySelector('.zmStill');if(!box.innerHTML)box.innerHTML='<svg viewBox="-520 '+(i?-325:-210)+' 1040 650" aria-hidden="true">'+zoomStill(i,'zs'+i)+'</svg>'})
 const settle=()=>{if(reduceMotion())stills();else{fit();paint(place());scrolled()}}
 zmStory.classList.add('zmLive')
 settle()
 addEventListener('scroll',scrolled,{passive:true})
 addEventListener('resize',settle)
 addEventListener('beforeprint',stills)
 new MutationObserver(settle).observe(body,{attributes:true,attributeFilter:['class']})
 // Blocks arrive one after another the first time they come into view.
 if(typeof IntersectionObserver==='function'){
  const seen=new IntersectionObserver(all=>all.forEach(e=>{if(e.isIntersecting){seen.unobserve(e.target);e.target.classList.add('arrived')}}),{threshold:.12})
  $$('.cascade').forEach(el=>seen.observe(el))
 }
}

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

'use strict';
;(function(){
 const clip=x=>Math.max(0,Math.min(1,x)),enc=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055,lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
 const css=a=>'rgb('+a.map(v=>Math.round(255*enc(clip(v)))).join(',')+')'
 // Reflection of a thin soap film seen straight on, as a share of its largest value.
 const film=(d,w)=>Math.sin(2*Math.PI*1.33*d/w)**2
 sliders('#cxFilmVars',[['Film thickness (nm)',5,600,5,100]],d=>{
  plotChart('#cxFilm',[['Reflection',Array.from({length:81},(_,i)=>[380+i*4,film(d,380+i*4)]),'red']],[380,700,0,1],'Wavelength (nm)','Share of the strongest reflection')
  const c=[610,545,460].map(w=>film(d,w)),top=Math.max(...c),seen=[1,3,5,7].map(k=>4*1.33*d/k).filter(w=>w>=380&&w<=700)
  $('#cxFilmSwatch').innerHTML='<div><div style="background:'+css(c.map(v=>v/Math.max(top,.25)))+'"></div><b>Film</b><small>'+d+' nm</small></div>'
  $('#cxFilmRead').textContent=seen.length?'Strongest visible reflection at '+seen.map(w=>round(w,0)+' nm').join(' and ')+'.':top<.15?'All visible wavelengths nearly cancel. The film looks black.':'No visible wavelength is at its strongest, so the film looks pale or dim.'
 })
 const ks=r=>(1-r)**2/(2*r),back=q=>1+q-Math.sqrt(q*q+2*q)
 sliders('#cxPaintVars',[['Light paint reflects (%)',30,95,1,50],['Dark paint reflects (%)',2,30,1,10],['Share of dark paint (%)',0,100,1,50]],(a,b,s)=>{
  const mix=x=>100*back(ks(a/100)*(1-x/100)+ks(b/100)*x/100),avg=x=>a+(b-a)*x/100
  plotChart('#cxPaint',[['Paint',Array.from({length:101},(_,i)=>[i,mix(i)]),'red'],['Simple average',[[0,avg(0)],[100,avg(100)]],'neg']],[0,100,0,100],'Dark paint in the mixture (%)','Light reflected (%)',[[s,mix(s),'','red']])
  $('#cxPaintRead').textContent='The mixture reflects '+round(mix(s),1)+'%. A simple average would give '+round(avg(s),1)+'%.'
 })
 const after=[['Red','#e8352b','a blue-green'],['Green','#19a34a','a pink'],['Blue','#2456d6','a yellow'],['Yellow','#f2d11b','a blue-violet']]
 let pick=0,gone=false
 function drawAfter(){
  $('#cxAfter').innerHTML='<rect width="620" height="230" fill="#ffffff"/>'+(gone?'':'<circle cx="310" cy="115" r="95" fill="'+after[pick][1]+'"/>')+'<circle cx="310" cy="115" r="5" fill="#000000"/>'
  $('#cxAfterGo').textContent=gone?'Bring the color back':'Take the color away'
  $('#cxAfterRead').textContent=gone?'Most people now see '+after[pick][2]+' disk that fades within seconds. The page shows plain white.':'Keep your eyes on the black dot and count slowly to 20.'
 }
 $('#cxAfterGo').onclick=()=>{gone=!gone;drawAfter()}
 bank('#cxAfterPick',after.map(a=>a[0]),i=>{pick=i;gone=false;drawAfter()})
 const eyes=[['All three cone classes',null],['No L cones',[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]]],['No M cones',[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]]],['No S cones',[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]]]
 const sets=[['Red, green, brown, orange',['#c0392b','#4d8a2f','#8a5a2b','#d9822b']],['Blue, orange, gray, black',['#2166ac','#f0a030','#a8a8a8','#202020']]],names=['Ash','Birch','Cedar','Elm'],sizes=[120,150,90,135]
 let eye=0,set=0
 const see=code=>{const c=code.slice(1).match(/../g).map(v=>lin(parseInt(v,16)/255)),m=eyes[eye][1];return m?m.map(r=>clip(r.reduce((s,v,i)=>s+v*c[i],0))):c}
 const apart=(a,b)=>{const L=c=>{const [r,g,b]=c,q=[.4122214708*r+.5363325363*g+.0514459929*b,.2119034982*r+.6806995451*g+.1073969566*b,.0883024619*r+.2817188376*g+.6299787005*b].map(Math.cbrt);return [.2104542553*q[0]+.793617785*q[1]-.0040720468*q[2],1.9779984951*q[0]-2.428592205*q[1]+.4505937099*q[2],.0259040371*q[0]+.7827717662*q[1]-.808675766*q[2]]};const u=L(a),v=L(b);return Math.hypot(...u.map((x,i)=>x-v[i]))}
 function drawCvd(){
  const c=sets[set][1].map(see)
  $('#cxCvd').innerHTML=c.map((v,i)=>'<rect x="'+(60+i*135)+'" y="'+(195-sizes[i])+'" width="95" height="'+sizes[i]+'" fill="'+css(v)+'"/>'+svgTag(107+i*135,222,names[i],'ink','middle')).join('')+svgSeg(40,195,580,195,'ink',2)
  let best=[9]
  c.forEach((a,i)=>c.forEach((b,j)=>{if(j>i&&apart(a,b)<best[0])best=[apart(a,b),i,j]}))
  $('#cxCvdRead').textContent='The two closest colors are '+names[best[1]]+' and '+names[best[2]]+', '+round(best[0],2)+' apart in OKLab. '+(best[0]<.1?'Below about 0.1 they are hard to tell apart in a legend.':'They stay clearly separate.')
 }
 bank('#cxCvdPick',eyes.map(e=>e[0]),i=>{eye=i;drawCvd()});bank('#cxCvdSet',sets.map(s=>s[0]),i=>{set=i;drawCvd()})
 let levels=8,dither=false
 function drawBits(){
  const g=$('#cxBit').getContext('2d')
  let seed=7
  const noise=()=>(seed=(seed*16807)%2147483647)/2147483647-.5
  for(let y=0;y<150;y+=2)for(let x=0;x<640;x+=2){
   const v=(x/638)*(levels-1)+(dither?noise():0),q=Math.round(Math.max(0,Math.min(levels-1,v)))/(levels-1),k=Math.round(40+150*q)
   g.fillStyle='rgb('+k+','+k+','+k+')';g.fillRect(x,y,2,2)
  }
  $('#cxDither').setAttribute('aria-pressed',String(dither));$('#cxDither').textContent=dither?'Remove dither':'Add dither'
  $('#cxBitRead').textContent=levels+' levels across the strip, so each band would be '+round(640/levels,0)+' of 640 pixels wide. '+(dither?'The noise breaks up the edges, and the number of levels has not changed.':'Look for the edges between the bands.')
 }
 $('#cxDither').onclick=()=>{dither=!dither;drawBits()}
 sliders('#cxBitVars',[['Levels available',2,64,1,8]],n=>{levels=n;drawBits()})
 let gap=14,bare=false
 function drawBez(){
  let s='<rect width="620" height="230" fill="#c8402f"/>'
  if(!bare)for(let i=0,y=0;y<230;y+=gap*3,i++)s+='<rect x="0" y="'+y+'" width="310" height="'+gap+'" fill="#000"/><rect x="310" y="'+y+'" width="310" height="'+gap+'" fill="#fff"/>'
  $('#cxBez').innerHTML=s
  $('#cxBezShow').textContent=bare?'Put the stripes back':'Remove the stripes';$('#cxBezShow').setAttribute('aria-pressed',String(bare))
  $('#cxBezRead').textContent=bare?'One red, #C8402F, fills the whole field.':'The red between the black stripes usually looks darker, and the red between the white stripes lighter. The effect grows as the stripes get thinner or as you step back.'
 }
 $('#cxBezShow').onclick=()=>{bare=!bare;drawBez()}
 sliders('#cxBezVars',[['Stripe height (units)',3,26,1,14]],g=>{gap=g;drawBez()})
 const planck=(w,T)=>1/(w**5*(Math.exp(14387769/(w*T))-1))
 sliders('#cxHeatVars',[['Temperature (K)',1500,10000,100,2700]],T=>{
  const p=Array.from({length:81},(_,i)=>[380+4*i,planck(380+4*i,T)]),top=Math.max(...p.map(v=>v[1])),peak=2898000/T
  plotChart('#cxHeat',[['Radiation',p.map(([x,y])=>[x,y/top]),'red']],[380,700,0,1],'Wavelength (nm)','Relative radiation')
  $('#cxHeatRead').textContent='Peak at about '+commas(peak)+' nm, '+(peak>700?'beyond red in the infrared':peak<380?'beyond violet in the ultraviolet':'inside the visible range')+'. At 450 nm the body sends out '+round(planck(450,T)/planck(650,T),2)+' times as much as at 650 nm. '+commas(1e6/T)+' mired.'
 })
 practice('#cxPractice',[
  ['A soap film with n = 1.33 is 120 nm thick. At which wavelength is its reflection strongest?','nm',638.4,1,'Use 4nd.','4 × 1.33 × 120 = 638 nm, an orange-red.'],
  ['A lamp has a color temperature of 4,000 K. What is its value in mired?','mired',250,.5,'Divide one million by the temperature.','1,000,000 / 4,000 = 250.'],
  ['A filter passes 60% of the light at one wavelength. You stack three of them. What percentage passes?','percent',21.6,.1,'Filters multiply.','0.6 × 0.6 × 0.6 = 0.216, or 21.6%.'],
  ['Each channel has 6 bits. How many colors can three channels encode?','colors',262144,.5,'Find the levels in one channel first.','2⁶ = 64 levels, and 64³ = 262,144.'],
  ['Text has relative luminance 0.05 and its background 0.60. What is the contrast ratio?','to 1',6.5,.01,'Add 0.05 to both and put the lighter one on top.','0.65 / 0.10 = 6.5, which passes 4.5 to 1.'],
  ['A color has a* = 6 and b* = 8 in CIELAB. What is its chroma?','units',10,.01,'Use the length of the vector.','√(36 + 64) = 10.']
 ])
})();
;(function(){
const clamp=x=>Math.max(0,Math.min(1,x)),rgb=s=>s.slice(1).match(/../g).map(v=>parseInt(v,16)/255),
hex=a=>'#'+a.map(c=>Math.round(255*clamp(c)).toString(16).padStart(2,'0')).join('').toUpperCase(),
lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,
enc=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055,
lum=([r,g,b])=>.2126*r+.7152*g+.0722*b,linear=s=>rgb(s).map(lin),display=a=>hex(a.map(enc)),
lab=([r,g,b])=>{
 const [l,m,s]=[.4122214708*r+.5363325363*g+.0514459929*b,.2119034982*r+.6806995451*g+.1073969566*b,.0883024619*r+.2817188376*g+.6299787005*b].map(Math.cbrt)
 return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]
},inv=([L,a,b])=>{
 const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3
 return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]
}
function mapped(L,C,h){
 const f=c=>inv([L,c*Math.cos(h),c*Math.sin(h)]),ok=a=>a.every(x=>x>=-1e-7&&x<=1.0000001)
 let low=0,high=C
 if(!ok(f(C))){for(let i=0;i<18;i++){const mid=(low+high)/2;if(ok(f(mid)))low=mid;else high=mid}C=low}
 return {code:display(f(C)),C}
}
const surround=$('#surround'),gray=v=>hex(Array(3).fill(v/255))
function resetSur(){
 $('#surControls').innerHTML=''
 ;[36,226].forEach((v,i)=>{
 const set=x=>surround.style.setProperty('--side'+i,gray(x))
 range($('#surControls'),'side'+i,i?'Right ground':'Left ground',0,255,1,v,set);set(v)
 })
 join(false)
}
function join(b){surround.classList.toggle('joined',b);$('#joinPatches').setAttribute('aria-pressed',b);$('#joinPatches').textContent=b?'Separate the squares':'Join the squares';$('#surLabel').textContent=b?'Both centers are #888888.':''}
$('#joinPatches').onclick=()=>join(!surround.classList.contains('joined'));$('#surReset').onclick=resetSur;resetSur()
const bands={Yellow:[1,1,0],Cyan:[0,1,1],Magenta:[1,0,1],Red:[1,0,0],Green:[0,1,0],Blue:[0,0,1],White:[1,1,1],Smoke:[.5,.5,.5]}
function chip(c,t,v){return '<div><div style="background:'+c+'"></div><b>'+t+'</b><small>'+v+'</small></div>'}
function mixBands(){
 const a=bands[$('#filter0').value],b=bands[$('#filter1').value]
 $('#mixBands').innerHTML=[a,b,a.map((v,i)=>(v+b[i])/2),a.map((v,i)=>v*b[i])].map((v,i)=>chip(display(v),['A','B','Lights','Filters'][i],v.join(' · '))).join('')
}
;['#bandA','#bandB'].forEach((id,i)=>{
 $(id).innerHTML='<label class="field">Band '+(i?'B':'A')+' <select id="filter'+i+'">'+Object.keys(bands).map(n=>'<option>'+n+'</option>').join('')+'</select></label>'
 $('#filter'+i).value=Object.keys(bands)[i];$('#filter'+i).onchange=mixBands
});mixBands()
let t=.5
function gradients(){
 const a=rgb($('#mixStart').value),b=rgb($('#mixEnd').value)
 $('#gradCompare').innerHTML=['sRGB','Linear light','OKLab'].map((name,i)=>{
 const cv=x=>i===0?x:i===1?x.map(lin):lab(x.map(lin)),u=cv(a),v=cv(b)
 const sample=p=>{const x=u.map((c,j)=>c+(v[j]-c)*p);return i===0?hex(x):i===1?display(x):mapped(x[0],Math.hypot(x[1],x[2]),Math.atan2(x[2],x[1])).code}
 return '<div class="gradline"><span>'+name+'</span><div style="background:linear-gradient(90deg,'+Array.from({length:65},(_,j)=>sample(j/64)).join(',')+')"><i style="left:'+100*t+'%"></i></div><b>'+sample(t)+'</b></div>'
 }).join('')
}
range($('#mixSlider'),'mixFrac','Fraction of second color',0,100,1,50,x=>{t=x/100;gradients()},x=>x+'%')
$('#mixStart').oninput=$('#mixEnd').oninput=gradients;$('#mixExample').onclick=()=>{$('#mixStart').value='#ff0000';$('#mixEnd').value='#00ffff';gradients()};gradients()
let mode=3,state=[],codes,mono=false
const rad=h=>h*Math.PI/180,pt=(h,r)=>[160+Math.sin(rad(h))*r,160-Math.cos(rad(h))*r].join(' ')
const disk=Array.from({length:120},(_,i)=>'<path d="M160 160L'+pt(i*3,133)+'L'+pt(i*3+3.3,133)+'Z" fill="'+mapped(.72,.16,rad(i*3)).code+'"/>').join('')+'<circle cx="160" cy="160" r="88" fill="var(--paper)"/>'
function palette(){
 const [h,c,l,d,size]=state,ang=[[0,0,0],[-30,0,30],[0,180],[0,150,210],[0,120,240],[0,60,180,240]][mode].map(n=>(n+h+360)%360)
 let n=0,spokes=''
 codes=ang.map((a,i)=>{
 const L=l+[1,-1,0,.5][i]*d,m=mapped(L,c,rad(a));if(m.C<c-.00001)n++
 const r=mode===0?46+33*i:110
 spokes+='<path d="M160 160L'+pt(a,r)+'" stroke="var(--ink)" stroke-width="2"/><g transform="translate('+pt(a,r)+')"><circle r="13" fill="var(--paper)" stroke="var(--ink)"/><text text-anchor="middle" y="5" fill="var(--ink)" font-size="14">'+(i+1)+'</text></g>'
 const [actual,u,v]=lab(linear(m.code))
 return {code:m.code,L:actual,C:Math.hypot(u,v),a}
 })
 $('#wheel').innerHTML=disk+spokes
 $('#chips').innerHTML=codes.map((m,i)=>chip(m.code,(i+1)+' · '+m.code,m.a+'° · L '+m.L.toFixed(3)+'<br>C '+m.C.toFixed(3))).join('')
 const [sky,land,sun,front]=codes.map(m=>mono?display(Array(3).fill(lum(linear(m.code)))):m.code)
 $('#poster').innerHTML='<svg viewBox="0 0 640 262" role="img" aria-label="Landscape composition with a sun and two overlapping ridges"><rect width="640" height="262" fill="'+sky+'"/><circle cx="445" cy="106" r="'+size+'" fill="'+(sun||land)+'"/><path d="M0 178 132 65 390 262H0Z" fill="'+land+'"/><path d="M0 255Q310 213 640 122V262H0Z" fill="'+(front||land)+'"/><path d="M0 209Q189 150 369 262H0Z" fill="'+(sun||sky)+'"/></svg>'
 $('#gamutReport').textContent=n+' of '+codes.length+' colors required chroma reduction. Angles show intended hues. L and C are measured from the exported 8-bit colors. Rounding can shift them slightly. The wheel uses reference colors and numbers matching the swatches.'
 $('#monoView').textContent=mono?'Restore color':'View in grayscale';$('#monoView').setAttribute('aria-pressed',mono)
}
function resetPalette(){
 mode=3;mono=false;$('#paletteRanges').innerHTML='';$$('#harmony button').forEach((b,i)=>b.classList.toggle('active',i===mode))
 ;[['Hue',0,359,1,225],['Chroma',0,.36,.005,.145],['Lightness',.32,.72,.01,.61],['Lightness spacing',0,.26,.01,.22],['Sun radius',10,100,1,66]].forEach(([label,min,max,step,v],i)=>{
 state[i]=v;range($('#paletteRanges'),'pal'+i,label,min,max,step,v,x=>{state[i]=x;palette()},x=>x+(i===0?'°':''))
 });palette()
}
group('#harmony',i=>{mode=i;palette()});$('#colorReset').onclick=resetPalette;$('#monoView').onclick=()=>{mono=!mono;palette()};resetPalette()
$('#saveColors').onclick=()=>{const a=document.createElement('a');a.href='data:text/css;charset=utf-8,'+encodeURIComponent(':root {\n'+codes.map((m,i)=>'  --color-'+(i+1)+': '+m.code+';').join('\n')+'\n}\n');a.download='palette.css';a.click()}
const fore=$('#fore'),back=$('#back')
function contrast(){
 const a=lum(linear(fore.value)),b=lum(linear(back.value)),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
 $('#typeSample').style.background=back.value;$('#typeSample').style.color=fore.value
 $('#pairRead').textContent=r.toFixed(3)+' : 1 · WCAG AA · '+(r>=4.5?'Passes normal and large text':r>=3?'Passes large text only':'Fails both text sizes')
}
fore.oninput=back.oninput=contrast;$('#swapPair').onclick=()=>{[fore.value,back.value]=[back.value,fore.value];contrast()};$('#strongPair').onclick=()=>{fore.value=lum(linear(back.value))+.05>=Math.sqrt(.0525)?'#000000':'#ffffff';contrast()};contrast()
})();

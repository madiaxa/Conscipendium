'use strict';
;(function(){
// BEGIN CORE
// The large circle has radius 200 and its center in the middle of a sheet of 512. Down is positive, as on screen.
const C=256,R=200,sample={inner:320,offset:80,width:14,cuts:4}
// Four cuts stand 36 degrees apart. Other numbers keep the same total spread.
function angles(n){return n<1?[]:n===1?[0]:Array.from({length:n},(_,i)=>54-i*108/(n-1))}
const num=n=>String(+n.toFixed(2))
// Follow one edge of a cut until it meets a circle whose center lies at the height cy.
function meet(angle,side,radius,cy){
 const a=angle*Math.PI/180,ux=Math.sin(a),uy=Math.cos(a),px=side*uy,py=-side*ux,b=px*ux+(py-cy)*uy,c=px*px+(py-cy)**2-radius*radius,root=b*b-c
 if(root<0)return null
 const t=-b+Math.sqrt(root)
 return [px+t*ux,py+t*uy]
}
// Return one closed path for each piece, going round from the right-hand point to the left-hand point.
function pieces({inner,offset,width,cuts}){
 const q=inner/2,tip=(q*q-R*R-offset*offset)/(2*offset),half=Math.sqrt(Math.max(0,R*R-tip*tip)),edge=[[[half,tip],[half,tip]]]
 for(const a of angles(cuts)){
  edge.push([meet(a,width/2,R,0),meet(a,width/2,q,-offset)],[meet(a,-width/2,R,0),meet(a,-width/2,q,-offset)])
 }
 edge.push([[-half,tip],[-half,tip]])
 if(edge.some(e=>!e[0]||!e[1]))return []
 const at=([x,y])=>num(C+x)+' '+num(C+y),out=[],turn=(p,cy)=>Math.atan2(p[0],p[1]-cy)
 for(let i=0;i<edge.length;i+=2){
  const [a,b]=edge[i],[c,d]=edge[i+1]
  if(turn(a,0)<=turn(c,0))return []
  const big=(p,s,cy)=>turn(p,cy)-turn(s,cy)>Math.PI?1:0
  out.push('M'+at(a)+'A'+R+' '+R+' 0 '+big(a,c,0)+' 1 '+at(c)+'L'+at(d)+'A'+num(q)+' '+num(q)+' 0 '+big(b,d,-offset)+' 0 '+at(b)+'Z')
 }
 return out
}
const drawing=(o,color)=>'<path fill="'+color+'" d="'+pieces(o).join('')+'"/>'
const file=(o,color)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'+drawing(o,color)+'</svg>'
const valid=o=>o.offset>Math.abs(R-o.inner/2)&&o.inner/2-o.offset<R&&(!o.cuts||pieces(o).length===o.cuts+1)
function verdict(o){
 const thick=R-(o.inner/2-o.offset),px=s=>o.width*s/512
 let text='The crescent is '+Math.round(thick)+' units thick at the bottom.'
 if(!o.cuts)return text+' Without cuts it reads as a moon at every size.'
 text+=' Each cut is '+px(32).toFixed(1)+' pixels wide at 32 pixels and '+px(16).toFixed(1)+' at 16.'
 return text+(px(16)>=1?' It can be seen even in the smallest icon.':px(32)>=1?' It holds at 32 pixels and fades at 16.':' It will turn gray in both icons, so draw a simpler version for them.')
}
const parts=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const light=h=>{const [r,g,b]=parts(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
const contrast=(a,b)=>{const [x,y]=[light(a),light(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)}
const gray=h=>{const l=light(h),v=Math.round(255*(l<=.0031308?12.92*l:1.055*l**(1/2.4)-.055)).toString(16).padStart(2,'0');return '#'+v+v+v}
// END CORE
let now={...sample},look=0
const looks=[['Black on white','#000000','#ffffff'],['White on black','#ffffff','#000000'],['Crust on cream','#8a3b12','#fff6e9'],['Cream on night','#fff6e9','#1d2433']]
const picture=(o,ink,paper,size)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 512 512" aria-hidden="true" style="background:'+paper+'">'+drawing(o,ink)+'</svg>'
function draw(){
 const [,ink,paper]=looks[look],ok=valid(now)
 $('#lgMain').style.background=paper
 $('#lgSave').disabled=!ok
 if(!ok){
  $('#lgMain').innerHTML='';$('#lgSmall').innerHTML=''
  $('#lgRead').textContent='These settings do not leave a crescent with clean cuts. Change the offset or the inner circle, or use narrower cuts.'
  return
 }
 $('#lgMain').innerHTML=drawing(now,ink)
 $('#lgSmall').innerHTML=[96,48,32,16].map(s=>'<figure>'+picture(now,ink,paper,s)+'<figcaption>'+s+' px</figcaption></figure>').join('')
 $('#lgRead').textContent=verdict(now)
}
function controls(){
 sliders('#lgVars',[['Inner circle (width)',260,380,4,now.inner],['Offset upward',40,120,2,now.offset],['Width of a cut',4,48,2,now.width],['Number of cuts',0,6,1,now.cuts]],(inner,offset,width,cuts)=>{now={inner,offset,width,cuts};draw();if(!own)bench()})
}
const box=$('#lgTests')
let own=''
function bench(){
 const src=own||'data:image/svg+xml,'+encodeURIComponent(file(valid(now)?now:sample,'#000000'))
 const cell=(name,size,style,back)=>'<figure><div style="background:'+back+'"><img alt="" src="'+src+'" style="height:'+size+'px;max-width:100%;'+style+'"></div><figcaption>'+name+'</figcaption></figure>'
 box.innerHTML=cell('Large',120,'','#ffffff')+cell('48 px',48,'','#ffffff')+cell('32 px',32,'','#ffffff')+cell('16 px',16,'','#ffffff')+cell('Blurred',90,'filter:blur(5px)','#ffffff')+cell('Gray',90,'filter:grayscale(1)','#ffffff')+cell('On a dark background',90,'','#1d2433')+cell('Upside down',90,'transform:rotate(180deg)','#ffffff')
}
$('#lgFile').onchange=e=>{
 const f=e.target.files[0]
 if(!f)return
 const url=URL.createObjectURL(f),img=new Image()
 img.onload=()=>{if(own)URL.revokeObjectURL(own);own=url;bench();$('#lgBenchRead').textContent='This is '+f.name+'. Look at the smallest copy first.'}
 img.onerror=()=>{URL.revokeObjectURL(url);$('#lgBenchRead').textContent='The browser could not open that file. Export it again as SVG or PNG.'}
 img.src=url
}
controls()
bank('#lgLook',looks.map(l=>l[0]),i=>{look=i;draw()})
$('#lgReset').onclick=()=>{now={...sample};controls()}
$('#lgSave').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([file(now,looks[look][1])],{type:'image/svg+xml'}))
 a.href=url;a.download='crescent.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
bench();$('#lgBenchRead').textContent='This is the mark from the first laboratory. It is black, so it vanishes on the dark background.'
function colors(){
 const ink=$('#lgInk').value,paper=$('#lgPaper').value,c=contrast(ink,paper)
 $('#lgPair').innerHTML=picture(sample,ink,paper,150)+picture(sample,gray(ink),gray(paper),150)
 $('#lgContrast').textContent='The contrast ratio is '+c.toFixed(1)+' to 1. '+(c>=4.5?'That is enough for the mark and for small letters.':c>=3?'That is enough for the mark, but not for small letters.':'That is too low. Make one color darker or the other lighter.')
}
$('#lgInk').value='#8a3b12';$('#lgPaper').value='#fff6e9'
$('#lgInk').oninput=$('#lgPaper').oninput=colors
colors()
})();

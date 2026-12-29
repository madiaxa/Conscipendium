'use strict';
;(function(){
 askSeries('rxFair',[
  ['A film critic shows eight seconds of a film to explain how a cut works.',0,'The purpose is commentary, and the amount fits it. Nobody watches the clip in place of the film.',['Purpose favors the critic','Market harm defeats the critic','Facts cannot be protected']],
  ['A site posts a complete current textbook so that students need not buy it.',2,'The copy replaces a purchase in the main market of the book, and it takes everything. An educational aim does not repair that.',['Purpose favors the site','The nature of the work favors the site','Market harm weighs against the site']],
  ['A biographer quotes the most moving page of an unpublished diary.',1,'The diary is creative and unpublished, and the page may be its heart. A small number of words can still be the most important part.',['The amount is small, so it is fair','The nature of the work and the heart of it weigh against the use','Facts about a life are protected']],
  ['A weather app copies the temperatures in a printed table.',0,'Temperatures are facts. The question of fair use does not even arise for them. A creative selection or drawing around them could be protected.',['Facts are outside copyright','It needs a license because the table took work','It is fair because the app is free']]
 ],[],'Choose the point that matters most.')
 const cc=['BY','BY-SA','BY-NC','BY-NC-SA','BY-ND','BY-NC-ND'],has=(a,b)=>cc[a].includes(b)
 let a=1,b=3
 function blend(){
  let t
  if(has(a,'ND')||has(b,'ND'))t='No. An ND license does not let you share an adaptation. You may still place both unchanged works in a collection.'
  else{
   const sa=[a,b].filter(i=>has(i,'SA')).map(i=>cc[i]),nc=has(a,'NC')||has(b,'NC')
   if(sa.length===2&&sa[0]!==sa[1])t='No. Each share-alike license demands its own terms for the whole, and the two differ. BY-SA must allow commercial use, and BY-NC-SA must forbid it.'
   else if(sa.length&&nc&&!sa[0].includes('NC'))t='No. BY-SA requires that the result may be used commercially, and the NC work does not permit that.'
   else if(sa.length)t='Yes. Publish the result under CC '+sa[0]+' and credit both authors.'
   else if(nc)t='Yes, for noncommercial use. Credit both authors. BY-NC is a suitable license for your own contribution.'
   else t='Yes. Credit both authors. You may choose the license for your own contribution, and commercial use is allowed.'
  }
  $('#rxCcRead').textContent='CC '+cc[a]+' with CC '+cc[b]+': '+t
 }
 bank('#rxCcA',cc,i=>{a=i;blend()},1);bank('#rxCcB',cc,i=>{b=i;blend()},3)
 sliders('#rxMapVars',[['Year of publication',1932,1977,1,1935],['Years the author lived after that',0,60,1,35]],(p,l)=>{
  const d=p+l,ends=[['Life + 50',d+50],['Life + 70',d+70],['United States',p+95]],X=y=>40+(y-1930)*550/200
  let g=''
  ends.forEach(([n,e],i)=>{const y=32+i*62;g+=svgTag(40,y-6,n,'ink')+'<rect x="'+X(p).toFixed(1)+'" y="'+y+'" width="'+(X(e+1)-X(p)).toFixed(1)+'" height="24" fill="var(--'+(i===2?'red':'neg')+')" opacity=".75"/>'+svgTag(X(e+1)+6,y+18,e+1,i===2?'red':'neg')})
  g+=svgSeg(40,214,590,214,'line',2)+[1950,2000,2050,2100].map(y=>svgTag(X(y),236,y,'muted','middle')).join('')
  $('#rxMap').innerHTML=g
  $('#rxMapRead').textContent='The author died in '+d+'. The novel becomes free on 1 January '+ends.map(([n,e])=>(e+1)+' ('+n.replace('Life + ','life plus ')+')').join(', ')+'.'
 })
 practice('#rxPractice',[
  ['A U.S. author wrote a poem in 1985 and died in 2010. In which year does it enter the public domain?','year',2081,.01,'Add 70 to the year of death and go to the next January.','2010 + 70 = 2080, so 1 January 2081.'],
  ['A company published a film made for hire in 1990, the year it was made. In which year does it become free?','year',2086,.01,'Compare 95 years from publication with 120 from creation.','1990 + 95 = 2085, so 1 January 2086.'],
  ['A U.S. novel was first published in 1940 and its copyright was renewed. In which year does it become free?','year',2036,.01,'Use 95 years from publication.','1940 + 95 = 2035, so 1 January 2036.'],
  ['A U.S. recording was first published in 1938. Under the special schedule, in which year does it become free?','year',2039,.01,'Recordings of 1923 to 1946 get 100 years.','1938 + 100 = 2038, so 1 January 2039.'],
  ['You need permission for 12 pictures, and each search succeeds with probability 0.9. What is the chance of clearing all of them?','percent',28.2,.2,'Multiply the chances.','0.9¹² ≈ 0.282.'],
  ['An owner registered in time and proves that three separate works were copied. What is the smallest total of statutory damages in the ordinary range?','dollars',2250,.5,'The range applies to each work.','3 × $750 = $2,250.']
 ])
})();
;(function(){
const layers=[
'<b>Melody and lyrics</b><br>With a full ordinary U.S. publication term, the 1930 original entered the U.S. public domain on January 1, 2026. A translator can work from that version. Check later arrangements and added verses separately.',
'<b>Specific performance captured in 2026</b><br>A new recording can have its own protection. Verify performer and producer agreements before copying the track. You can instead record your own performance of the original song.',
'<b>Cover illustration</b><br>A new original drawing can have independent protection. Check the illustrator’s agreement for permission to print, crop and distribute. Buying a copy of the app does not settle those rights.',
'<b>Program and dependencies</b><br>Inventory the code, libraries and media separately. An open-source code license does not automatically include a recording or illustration bundled with the app.'
]
group('#layersRights',i=>$('#layerRead').innerHTML=layers[i]);$('#layerRead').innerHTML=layers[0]
const fields=[
 [['Year of death of last surviving author',1978,2020]],
 [['Year created',1978,1990],['Year first published',1978,2019]],
 [['First publication',1930,1930,1977]],
 [['First publication',1923,1925,1946]],
 [['Relevant nonprovisional filing year',1995,2014]],
 [['Grant year',2015,2019]]
]
let type=0
function term(){
 const list=fields[type],v=list.map((a,i)=>+$('#termInput'+i).value),[x,y]=v,out=$('#termAnswer')
 const err=list.findIndex(([,lo,,hi=9999],i)=>!Number.isInteger(v[i])||v[i]<lo||v[i]>hi)
 if(err>=0){out.textContent='Use a whole year from '+list[err][1]+' to '+(list[err][3]||9999)+'.';return}
 if(type===1&&y<x){out.textContent='Publication cannot precede creation.';return}
 if(type>=4){
 out.innerHTML='<b>Baseline anniversary in '+(x+(type===4?20:15))+'</b><br>'+x+(type===4?' + 20 years from the relevant filing. Assumes the modern rules for applications filed on or after June 8, 1995. Check the filing chain, adjustments, disclaimers and status.':' + 15 years from grant. Assumes a design application filed on or after May 13, 2015. Confirm the application date before using this rule.');return
 }
 const year=[x+70,Math.min(x+120,y+95),x+95,x+100][type]
 const explain=[x+' + 70. Assumes identified natural authors and a qualifying modern work.', 'Earlier of '+(x+120)+' (creation + 120) and '+(y+95)+' (publication + 95).',x+' + 95. Assumes a qualifying U.S. book protected for the full term.',x+' + 100 under the domestic recording example. Check the composition separately.'][type]
 out.innerHTML='<b>January 1, '+(year+1)+' · first day after this term</b><br>'+explain+' Protection runs through December 31, '+year+'.'
}
function renderTerm(){
 type=$('#termType').selectedIndex
 $('#termFields').innerHTML=fields[type].map(([label,min,val,max=9999],i)=>'<label class="field">'+label+' <input type="number" id="termInput'+i+'" min="'+min+'" max="'+max+'" value="'+val+'"></label>').join('')
 fields[type].forEach((f,i)=>{const el=$('#termInput'+i);el.value=f[2];el.oninput=term});term()
}
$('#termType').onchange=renderTerm;renderTerm()
const ship=[
 'Include the copyright and permission notice with copies or substantial portions. Keep the full license. No general source handover.',
 'Reproduce the copyright, conditions and disclaimer in documentation or accompanying materials. Avoid endorsement claims. No general source handover.',
 'Provide the license, mark modified files and include relevant NOTICE attributions when applicable. Check retained notices and patent conditions. No general source handover.',
 'Make the covered files’ source, including modifications, available under MPL 2.0. Tell recipients how to obtain it. Keep required notices. Check boundaries with separate files.',
 'Supply required notices, license texts and covered library source under the applicable distribution rules. For combined works, enable replacement or relinking and check reverse engineering and installation rights.',
 'License the modified covered work under GPLv3. Preserve notices, mark changes with dates and use an allowed corresponding-source route. Check installation information for User Products.',
 'Follow AGPLv3 conveyance and corresponding-source terms. Preserve notices and mark changes. A version supporting remote network interaction must also offer source under section 13.'
]
let use=1
function check(){
 const i=$('#licenseType').selectedIndex
 let s=ship[i]
 if(use===0)s='With no transfer or remote users, this edit generally creates no duty to publish source. Preserve provenance and existing notices. Check again before sharing.'
 if(use===2)s=i===6?'Prominently offer all remote users of your modified program access to its corresponding source at no charge through a standard network method under section 13.':'Hosting alone under these assumptions generally creates no source-delivery obligation. Check whether any files, including browser scripts, actually reach users.'
 $('#licenseRead').innerHTML='<b>'+['Private modification','Outside recipient','Remote interaction'][use]+'</b><br>'+s
}
group('#useType',i=>{use=i;check()});$('#licenseType').onchange=check;check()
})();

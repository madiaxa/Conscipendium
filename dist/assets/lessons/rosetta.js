'use strict';
;(function(){
 // Simplified signs in a box of 56 by 56, drawn with thick lines.
 const art={
  square:'<rect x="12" y="12" width="32" height="32"/>',
  half:'<path d="M8 40A20 20 0 0 1 48 40Z"/>',
  loop:'<path d="M22 44C6 36 8 10 28 10S50 36 34 44M20 48L38 38M36 48L18 38"/>',
  lion:'<path d="M6 44H50M8 44V32Q8 26 16 26H34M34 26Q30 12 40 10Q52 10 50 22Q48 28 42 30V44M8 34Q0 28 6 20M40 18H42"/>',
  bar:'<path d="M4 34H52L46 24H4Z"/>',
  reeds:'<path d="M18 48V24Q10 18 18 6Q26 16 18 24M38 48V24Q30 18 38 6Q46 16 38 24"/>',
  reed:'<path d="M28 48V24Q20 18 28 6Q36 16 28 24"/>',
  cloth:'<path d="M20 48V14Q20 6 28 6T36 14V32"/>',
  hill:'<path d="M8 44V16Q34 18 48 44Z"/>',
  bird:'<path d="M12 14Q20 6 28 14Q30 24 44 34L50 42L34 38Q18 38 18 20L12 18ZM26 38V48M32 38V48M22 48H38"/>',
  hand:'<path d="M4 34H34Q46 34 52 28M4 24H30M30 24Q38 24 40 14M34 34Q46 38 52 34M4 24V34"/>',
  mouth:'<path d="M6 28Q28 10 50 28Q28 46 6 28Z"/>',
  egg:'<path d="M8 26A10 10 0 0 1 28 26ZM42 28A8 12 0 1 1 42 52A8 12 0 1 1 42 28Z"/>',
  basket:'<path d="M6 24H46Q44 44 26 44T6 24ZM46 26Q56 28 48 36"/>',
  bolt:'<path d="M4 28H52M20 20V36M36 20V36"/>',
  water:'<path d="M4 30L10 22L16 34L22 22L28 34L34 22L40 34L46 22L52 30"/>'
 }
 // Each name lists its signs with the sound that each one has. Two signs mark a woman's name and have no sound here.
 const names=[
  ['Ptolemy',[['square','P'],['half','T'],['loop','O'],['lion','L'],['bar','M'],['reeds','E'],['cloth','S']]],
  ['Cleopatra',[['hill','K'],['lion','L'],['reed','E'],['loop','O'],['square','P'],['bird','A'],['hand','T'],['mouth','R'],['bird','A'],['egg','']]],
  ['Alexander',[['bird','A'],['lion','L'],['basket','K'],['bolt','S'],['reed','E'],['water','N'],['hand','T'],['mouth','R'],['bolt','S']]]
 ]
 const words={square:'square',half:'half-circle',loop:'loop',lion:'lion',bar:'bar',reeds:'reeds',reed:'reed',cloth:'cloth',hill:'slope',bird:'vulture',hand:'hand',mouth:'mouth',egg:'half-circle and egg',basket:'basket',bolt:'bolt',water:'water'}
 // A double reed and a single one count as the same sound, as Champollion took them.
 const from=k=>new Set(names.slice(0,k).flatMap(n=>n[1].map(s=>s[0])).concat(k?['reed']:[]))
 let name=1,known=0
 const spelled=()=>{const set=from(known);return names[name][1].map(([s,v])=>v===''?'':set.has(s)?v:'?').join('')}
 function draw(){
  const signs=names[name][1],set=from(known)
  let g='<rect x="14" y="14" width="582" height="302" rx="60" fill="none" stroke="var(--ink)" stroke-width="4"/>'+svgSeg(606,40,606,290,'ink',5)
  signs.forEach(([s,v],i)=>{
   const x=54+(i%5)*106,y=26+Math.floor(i/5)*142,sure=set.has(s)&&v
   g+='<g transform="translate('+(x+12)+' '+y+') scale(1.2)" fill="none" stroke="var(--'+(sure?'red':'ink')+')" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+art[s]+'</g>'
   g+='<text x="'+(x+46)+'" y="'+(y+100)+'" text-anchor="middle" font-size="27" font-weight="600" fill="var(--'+(sure?'red':'muted')+')">'+(v===''?'–':sure?v:'?')+'</text>'
  })
  $('#rsRing').innerHTML=g
  $('#rsRing').setAttribute('aria-label','The ring of '+names[name][0]+'. '+signs.map(([s,v])=>words[s]+' '+(v===''?'marks a woman':set.has(s)?v:'unknown')).join(', '))
  const all=signs.filter(s=>s[1]!==''),have=all.filter(s=>set.has(s[0])).length,left=[...new Set(all.filter(s=>!set.has(s[0])).map(s=>words[s[0]]))]
  $('#rsRead').textContent='You read '+[...spelled()].join(' ')+'. '+(have?'Known sounds fill '+have+' of '+all.length+' places.':'No sound is known yet.')+(left.length?' Still unknown: '+left.join(', ')+'.':' Every sound sign is known.')+(name===1?' The last pair, a half-circle and an egg, marks the name of a woman.':'')
 }
 bank('#rsName',names.map(n=>n[0]),i=>{name=i;draw()},1)
 bank('#rsKnown',['None','Signs from Ptolemy','Signs from Ptolemy and Cleopatra'],i=>{known=i;draw()})
})();
;(function(){
 // A word is its consonants, a picture that is not spoken, and the reading that the two leave.
 const pics=[
  ['No picture',''],
  ['An animal','<path d="M8 40V26Q8 20 16 20H36L42 10L50 18L44 26V40M16 40V30M36 40V30M8 26L2 18"/>'],
  ['A boat','<path d="M4 34Q28 52 52 34ZM28 36V8L44 28H28"/>'],
  ['A foot','<path d="M20 6V36H12V46H46Q46 36 32 34V6"/>'],
  ['Walking legs','<path d="M28 6L14 46H4M28 6L40 28L36 46H50"/>'],
  ['A short stroke','<path d="M28 10V46"/>']
 ]
 const house='<path d="M24 46H6V10H50V46H34"/>'
 const words=[
  ['B and T in English',['It could be bat, boat, boot, beat, bite or bit. The letters alone do not decide.','The picture leaves one common word, bat.','The picture leaves one common word, boat.','The picture leaves one common word, boot.','No common word with B and T is about walking. Either the letters or the picture was misread.','A stroke says nothing in this English example.']],
  ['The house sign in Egyptian',['The sign gives the sounds P and R. It could be the word for house or a part of another word.','No reading in this example. The picture does not fit.','No reading in this example. The picture does not fit.','No reading in this example. The picture does not fit.','It is the word for going out. The house gives only the sounds P and R, and the legs give the kind of meaning.','It is the word for house. The stroke says that the sign means what it shows.']]
 ]
 let word=0,pic=0
 function draw(){
  const at=(x,art)=>'<g transform="translate('+x+' 40) scale(2.1)" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+art+'</g>'
  const big=(x,s)=>'<text x="'+x+'" y="142" text-anchor="middle" font-size="110" font-weight="600" fill="var(--ink)">'+s+'</text>'
  $('#rsSpell').innerHTML=(word?at(150,house):big(130,'B')+big(240,'T'))+(pic?at(400,pics[pic][1]):'')
  $('#rsSpell').setAttribute('aria-label',(word?'The plan of a house':'The letters B and T')+(pic?', followed by a picture: '+pics[pic][0].toLowerCase():', with no picture'))
  $('#rsMeans').textContent=words[word][1][pic]
 }
 bank('#rsWord',words.map(w=>w[0]),i=>{word=i;draw()})
 bank('#rsPic',pics.map(p=>p[0]),i=>{pic=i;draw()})
})();

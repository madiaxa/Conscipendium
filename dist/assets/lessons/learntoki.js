'use strict';
;(function(){
// The words and short meanings, in the order in which Toki Pona 101 teaches them.
const deck=[["mi","I, we"],["sina","you"],["ona","they, it"],["li","(starts the predicate)"],["jan","person"],["soweli","land animal"],["moku","eat, food"],["toki","speak, language"],["lape","sleep"],["pali","work, make"],["pona","good"],["ike","bad"],["suli","big"],["lili","small"],["e","(starts an object)"],["lukin","see, look"],["kute","hear, listen"],["jo","have"],["pana","give"],["olin","love"],["telo","water, liquid"],["kili","fruit, vegetable"],["pan","grain, bread"],["kasi","plant"],["waso","bird"],["kala","fish"],["akesi","reptile"],["pipi","insect"],["seli","hot, fire"],["lete","cold"],["musi","fun, play"],["pakala","break"],["moli","dead, die"],["weka","away"],["ala","not, no"],["seme","what?"],["anu","or"],["ijo","thing"],["ni","this, that"],["sona","know, knowledge"],["suwi","sweet, cute"],["jaki","dirty"],["mama","parent"],["meli","woman"],["mije","man"],["tonsi","nonbinary, trans"],["sijelo","body"],["lawa","head, lead"],["luka","hand, arm"],["uta","mouth"],["tomo","building, room"],["ma","land"],["ilo","tool"],["lipu","document"],["len","cloth, hidden"],["poki","container"],["kule","color"],["loje","red"],["jelo","yellow"],["laso","blue, green"],["walo","white"],["pimeja","black, dark"],["wawa","strong"],["nasa","strange"],["sin","new"],["ante","different"],["mute","many, very"],["ale","all"],["pi","(groups words)"],["nasin","way, road"],["sitelen","picture, writing"],["kalama","sound"],["nimi","word, name"],["kulupu","group"],["utala","fight, contest"],["mani","money"],["esun","trade, shop"],["unpa","sex"],["lon","at, exist"],["tawa","to, go"],["tan","from, because of"],["kepeken","using"],["sama","same, like"],["sewi","above, high"],["anpa","below, low"],["insa","inside"],["sinpin","front, wall"],["monsi","back, behind"],["poka","side, near"],["noka","foot, leg"],["supa","flat surface"],["lupa","hole, door"],["nena","bump, hill"],["wile","want, need"],["ken","can, may"],["kama","come, become"],["awen","stay, keep"],["alasa","hunt, search"],["open","begin, open"],["pini","finish, past"],["la","(ends the setting)"],["tenpo","time"],["suno","sun, light"],["mun","moon, star"],["pilin","feel, heart"],["kon","air, spirit"],["monsuta","fear, monster"],["taso","but, only"],["kin","also"],["en","and"],["a","ah!"],["o","(command, address)"],["n","hm"],["mu","moo, meow"],["wan","one"],["tu","two"],["nanpa","number"],["ko","paste, powder"],["kiwen","hard thing"],["linja","string"],["palisa","stick"],["sike","circle, ball"],["leko","block, square"],["selo","skin, outside"],["kipisi","cut"],["namako","spice, extra"],["soko","mushroom"],["misikeke","medicine"],["kijetesantakalu","raccoon"]]
// BEGIN CORE
// A card is [box, day it is due, misses today]. The box says how long the next gap is.
const gaps=[0,1,2,4,8,16]
const fresh=()=>({cards:{}})
function clean(text){
 try{
  const s=JSON.parse(text),out=fresh()
  for(const [k,c] of Object.entries(s.cards))if(deck[k]&&Array.isArray(c)&&c.length===3&&c.every(Number.isInteger)&&gaps[c[0]]!==undefined)out.cards[k]=c
  return out
 }catch{return fresh()}
}
function addWords(state,count,today){
 for(let i=0;i<deck.length&&count>0;i++)if(!state.cards[i]){state.cards[i]=[0,today,0];count--}
 return state
}
const waiting=(state,today)=>Object.keys(state.cards).map(Number).filter(i=>state.cards[i][1]<=today).sort((a,b)=>state.cards[a][2]-state.cards[b][2]||a-b)
function answer(state,i,knew,today){
 const [box,,misses]=state.cards[i],next=knew?Math.min(box+1,gaps.length-1):0
 state.cards[i]=knew?[next,today+gaps[next],0]:[0,today,misses+1]
 return state
}
function report(state,today){
 const n=Object.keys(state.cards).length,left=waiting(state,today).length,firm=Object.values(state.cards).filter(c=>c[0]>=4).length
 if(!n)return 'No words yet. Add your first five.'
 return (left?left+(left===1?' card is':' cards are')+' waiting today. ':'Nothing is waiting today. ')+'You have started '+n+' of '+deck.length+' words, and '+firm+(firm===1?' is':' are')+' well known.'
}
// The same sound rules as in the lesson, written as one pattern.
const fits=name=>/^[jklmnpstw]?[aeiou](n(?![aeioumn]))?([jklmnpstw][aeiou](n(?![aeioumn]))?)*$/.test(name.toLowerCase())&&!/ji|ti|wo|wu/.test(name.toLowerCase())
const tidy=(text,other)=>{const t=text.replace(/[^\p{L}\p{M}' -]/gu,'').trim();return t?t[0].toUpperCase()+t.slice(1):other}
// END CORE
const slot='learntoki-cards',today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000)}
let state=clean(pref(slot)),way=0,open=false
const keep=()=>pref(slot,JSON.stringify(state))
function show(){
 const list=waiting(state,today()),i=list[0]
 $('#ltShow').hidden=i===undefined||open
 $('#ltYes').hidden=$('#ltNo').hidden=i===undefined||!open
 $('#ltMore').hidden=Object.keys(state.cards).length===deck.length
 $('#ltRead').textContent=report(state,today())
 if(i===undefined){$('#ltCard').innerHTML='<p>'+(Object.keys(state.cards).length?'Done for today.':'Your cards will appear here.')+'</p>';return}
 const [w,m]=deck[i],a='<strong lang="tok">'+w+'</strong>',b='<span>'+esc(m)+'</span>'
 $('#ltCard').innerHTML=(way?b:a)+(open?'<hr>'+(way?a:b):'')
}
bank('#ltWay',['Toki Pona to English','English to Toki Pona'],k=>{way=k;open=false;show()})
$('#ltShow').onclick=()=>{open=true;show();$('#ltYes').focus?.()}
const mark=knew=>{const i=waiting(state,today())[0];if(i===undefined)return;answer(state,i,knew,today());open=false;keep();show();if(!$('#ltShow').hidden)$('#ltShow').focus?.()}
$('#ltYes').onclick=()=>mark(true)
$('#ltNo').onclick=()=>mark(false)
$('#ltMore').onclick=()=>{addWords(state,5,today());keep();show()}
let sure=false
$('#ltReset').onclick=()=>{
 if(!sure){sure=true;$('#ltReset').textContent='Press again to forget all cards';return}
 sure=false;$('#ltReset').textContent='Start over';state=fresh();open=false;keep();show()
}
show()

$('#ltName').value='Mina';$('#ltPlace').value='Kanata'
function introduce(){
 const name=tidy($('#ltName').value,'Mina'),place=tidy($('#ltPlace').value,'Kanata')
 fill('nimi',name);fill('ma',place)
 const odd=[name,place].filter(n=>!fits(n))
 $('#ltFit').textContent=odd.length?odd.join(' and ')+(odd.length===1?' does':' do')+' not follow the sound rules. You can keep the spelling, or adapt it with the steps in the lesson.':'Both names fit the sounds of Toki Pona.'
}
$('#ltName').oninput=$('#ltPlace').oninput=introduce;introduce()
const likes=[['music','kalama musi'],['books','lipu'],['animals','soweli'],['good food','moku pona'],['games','musi'],['plants','kasi'],['drawing','sitelen']]
bank('#ltLike',likes.map(l=>l[0]),i=>fill('ijo',likes[i][1]))
})();

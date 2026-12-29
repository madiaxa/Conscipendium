'use strict';
;(function(){
 // The grants and their classification repeat the article. Each row: button, first holder, next holder, how the change happens, explanation.
 const grants=[
  ['To Ana','Ana, fee simple absolute','','','Ana owns the farm without limit. Rosa kept nothing and nobody else has a future interest.'],
  ['To the town so long as it is a school','Town, fee simple determinable','Rosa, possibility of reverter','closes','When the school closes, the town’s estate ends by itself and Rosa owns the land at once. In California this grant is read like the next one, so Rosa has to act.'],
  ['To the town, but if it is not a school, Rosa may re-enter','Town, fee on condition subsequent','Rosa, right of entry','Rosa acts','When the school closes, the town still owns the land. It changes hands only when Rosa uses her right of entry.'],
  ['To the town, but if it is not a school, to Mia','Town, fee with executory limitation','Mia: void at common law','','Mia’s shifting executory interest might vest centuries from now, so the common-law rule against perpetuities strikes it out. With “but if” removed, the town has a fee simple absolute. Under a 90-year statute the interest is good if the school closes in time. A gift from one charity to another would be exempt.'],
  ['To Ana for life, then to Dan','Ana, life estate','Dan, vested remainder','Ana dies','Dan is named and no condition stands in his way. If he dies first, his remainder passes through his estate.'],
  ['To Ana for life, then to Dan if he survives her','Ana, life estate','Dan, contingent remainder','Ana dies','Surviving Ana is part of the gift itself, so the remainder is contingent. Rosa keeps a reversion in case Dan dies first.'],
  ['To Ana for life, then to Dan, but if he dies before her, to Eva','Ana, life estate','Dan, vested, can be divested','Ana dies','Dan’s gift comes first and complete, so it is vested. The later clause can take it away. Eva has a shifting executory interest. It is valid, because we will know the answer when Ana dies.']
 ]
 bank('#ownlandTry',grants.map(g=>g[0]),i=>{
  const [,now,later,when,text]=grants[i]
  const T=(x,y,s,c,a)=>svgTag(x,y,s,c,a).replace('font-size="16"','font-size="25"')
  let g=svgSeg(20,95,590,95,'ink',4)+'<circle cx="20" cy="95" r="8" fill="var(--ink)"/>'+T(12,135,'Grant','muted')+T(12,55,now)
  if(when)g+='<circle cx="330" cy="95" r="8" fill="var(--red)"/>'+T(330,135,({closes:'School closes','Rosa acts':'Rosa re-enters'})[when]||when,'red','middle')
  if(later)g+=T(608,178,later,when?'red':'muted','end')
  $('#ownlandLine').innerHTML=g+svgArrow(560,95,606,95,'ink',4)
  $('#ownlandRead').textContent='Present estate: '+now+'. '+(later?'Next: '+later+'. ':'')+text
 })
 let costs=[10000,6000]
 const money=n=>'$'+commas(Math.round(n))
 const account=()=>{
  const [rent,tax]=costs,use=rent/2,share=tax/2,out=$('#ownlandOust').checked,diff=share-use
  $('#ownlandAccount').textContent='Carla’s half of the tax is '+money(share)+'. Her half of the fair rent is '+money(use)+'. '+(
   diff>0?'Ben’s use does not cover the whole bill, so he can collect '+money(diff)+' from Carla.':
   diff===0?'The two cancel, so nobody pays.':
   out?'Because of the ouster Ben owes rent. After credit for the tax he pays Carla '+money(-diff)+'.':
   'Ben’s own use cancels his claim, so he collects nothing. Without an ouster he owes Carla no rent either.')
 }
 $('#ownlandOust').onchange=account
 sliders('#ownlandCosts',[['Fair yearly rent of the house ($)',0,20000,1000,10000],['Property tax paid by Ben ($)',0,20000,1000,6000]],(...v)=>{costs=v;account()})
 const names=['a signed writing','intent to bind successors','a promise that touches and concerns the land','horizontal privity','vertical privity','notice']
 const box=names.map((_,i)=>$('#ownlandC'+i))
 const bind=()=>{
  const lack=need=>need.filter(i=>!box[i].checked).map(i=>names[i])
  const law=lack([0,1,2,3,4,5]),equity=lack([0,1,2,5])
  const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]
  $('#ownlandBind').textContent='Damages under a real covenant: '+(law.length?'not available, because the claim lacks '+list(law)+'.':'available.')+' Injunction under an equitable servitude: '+(equity.length?'not available, because the claim lacks '+list(equity)+'.':'available.')
 }
 box.forEach(b=>b.onchange=bind);bind()
})();

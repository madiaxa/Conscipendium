'use strict';
;(function(){
 sliders('#ngFault',[['Noor’s share of the fault (%)',0,100,1,30]],s=>{
  const part=200*(100-s)/100,rows=[['Contributory',s>0?0:200],['Modified, limit 50%',s<50?part:0],['Modified, limit 51%',s<=50?part:0],['Pure',part]]
  $('#ngFaultBar').innerHTML=rows.map(([n,v],i)=>'<text x="190" y="'+(34+i*46)+'" text-anchor="end" font-size="16" fill="var(--ink)">'+n+'</text><rect x="200" y="'+(14+i*46)+'" width="'+Math.max(2,v*1.6)+'" height="30" fill="var(--'+(v?'red':'muted')+')"/><text x="'+(210+Math.max(2,v*1.6))+'" y="'+(34+i*46)+'" font-size="16" fill="var(--ink)">$'+(v?round(v,0)+',000':0)+'</text>').join('')
  $('#ngFaultRead').textContent=s===0?'Without any fault of her own, she recovers everything under every system.':s<50?'One percent of fault is enough to end the claim under the old rule. The other systems subtract her '+s+' percent.':s===50?'At exactly 50 percent the two modified versions give opposite answers. One pays half, and the other pays nothing.':s<100?'Only the pure system pays her now, and it pays for the '+(100-s)+' percent that others caused.':'All of the fault is hers, so no system pays.'
 })
 askSeries('ngDuty',[
  ['A swimmer watches a stranger struggle in a lake and does nothing.',1,'There is no general duty to rescue a stranger.'],
  ['A bus driver sees a passenger choking and drives on for ten minutes.',0,'A carrier has a special relationship with its passengers and must give reasonable help.'],
  ['A dinner guest trips on a loose stair. The host did not know that it was loose.',1,'The guest is a licensee. The host must warn of hidden dangers that he knows and need not inspect.'],
  ['A customer slips in a shop on oil that had been on the floor for two hours.',0,'A customer is an invitee. A reasonable inspection would have found the oil.'],
  ['A burglar at night falls into a pit that the owner did not mark.',1,'An unknown trespasser is owed no care, only the absence of intentional or reckless harm.'],
  ['A man carelessly sets fire to his kitchen, and a neighbor is burned while pulling him out.',0,'Rescuers are foreseeable. The neighbor can sue the man who caused the danger.']
 ],['Duty exists and was broken','No broken duty'],'Name the relationship first, then choose.')
 sliders('#ngHand',[['Chance of an accident in a year (%)',0,20,1,2],['Loss if it happens ($)',0,200000,10000,50000],['Yearly cost of the railing ($)',0,5000,100,800]],(p,l,b)=>{
  const e=p*l/100,m=x=>'$'+Math.round(x).toLocaleString('en-US')
  $('#ngHandRead').textContent='Expected loss without the railing: '+p+'% × '+m(l)+' = '+m(e)+' a year. The railing costs '+m(b)+'. '+(b<e?'The precaution costs less than the harm it prevents, so leaving it out looks careless.':b===e?'The two are equal. The formula gives no answer.':'The precaution costs more than the harm it prevents. The formula finds no carelessness.')+' A real railing would not prevent every accident, and a jury may weigh things that have no price.'
 })
 askSeries('ngCause',[
  ['A shop forgets to salt its steps. A customer walks up them safely and is struck by lightning at the door.',0,'With or without salt, the lightning would have hit. But-for cause is missing.'],
  ['A careless driver knocks a man down. While he lies in the road, a second car runs over him.',2,'Another car is exactly the danger to a person lying in a road.'],
  ['A guard leaves a loaded gun on a bench. A child picks it up, drops it on a friend’s foot and breaks a toe.',1,'The danger that made it careless was a shot. A heavy object falling on a toe is a different kind of harm.'],
  ['A careless driver scratches a woman’s arm. She has a rare blood disease and dies of the bleeding.',2,'Some bodily injury was foreseeable. The victim is taken as she is, so the size of the harm does not matter.'],
  ['A landlord ignores a broken lock at the front door in a street with many burglaries. A burglar enters and attacks a tenant.',2,'The crime was the danger that the lock was for, so it does not break the chain.']
 ],['Fails: no cause in fact','Fails: outside the risk','The claim passes both tests'],'Test but-for cause first, then the kind of harm.')
})();

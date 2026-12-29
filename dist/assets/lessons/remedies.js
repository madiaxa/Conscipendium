'use strict';
;(function(){
 const own=5000,stolen=10000,start=own+stolen,money=n=>commas(n)+' dollars'
 sliders('#remediesTrace',[['Spent after the theft (dollars)',0,15000,500,11000],['Salary paid in later (dollars)',0,10000,500,6000]],(spent,salary)=>{
  const low=start-spent,end=low+salary,traced=Math.min(stolen,low)
  const Y=v=>190-140*v/25000,bar=(x,v,name)=>'<rect x="'+x+'" y="'+Y(v)+'" width="84" height="'+(190-Y(v))+'" fill="var(--tint)" stroke="var(--ink)" stroke-width="2"/><text x="'+(x+42)+'" y="'+(Y(v)-8)+'" text-anchor="middle" font-size="19" fill="var(--ink)">'+commas(v)+'</text><text x="'+(x+42)+'" y="214" text-anchor="middle" font-size="18" fill="var(--muted)">'+name+'</text>'
  $('#remediesPlot').innerHTML='<path d="M10 190H390" stroke="var(--line)" stroke-width="2"/>'+bar(34,start,'Theft')+bar(158,low,'Lowest')+bar(282,end,'Now')+'<path d="M20 '+Y(traced)+'H380" stroke="var(--red)" stroke-width="4" stroke-dasharray="10 6"/>'
  $('#remediesTraced').textContent='You can trace '+money(traced)+' of the '+money(end)+' now in the account. The balance never fell below '+money(low)+(low>=stolen?', so all of your money is still there.':', and later deposits do not refill your share.')+(traced<stolen?' For the other '+money(stolen-traced)+' you are an ordinary creditor.':'')
 })
 let thing=0,delay=0,holder=0
 const show=()=>{
  let says
  if(holder===1)says='No order for the thing itself. An honest buyer who paid and knew nothing is protected, so the first buyer gets money from the seller.'
  else if(thing===2)says='Money. A thousand identical chairs are for sale, so the buyer can purchase another and claim any extra cost. How long the buyer waited or who has the chair hardly matters.'
  else{
   const name=thing===1?'the house':'the violin',why=thing===1?'Land is treated as unique.':'There is only one, so money cannot replace it.'
   says=delay===2?'Probably money only. '+why+' But the buyer waited without a reason, and the seller spent a large sum in the meantime. That is laches: delay and harm together.'
    :delay===1?'An order for '+name+' is still likely. '+why+' The delay was long, but it harmed nobody, so laches is weak.'
    :'An order for '+name+' is likely. '+why+' The buyer acted at once.'
   if(holder===2)says+=' The order can reach the nephew, because someone who receives a gift has paid nothing for it.'
  }
  $('#remediesOrder').textContent=says
 }
 bank('#remediesThing',['An heirloom violin','A house','One of 1,000 equal chairs'],i=>{thing=i;show()})
 bank('#remediesDelay',['Sued at once','Waited two years, nobody harmed','Waited while the seller paid for repairs'],i=>{delay=i;show()})
 bank('#remediesHolder',['The seller','An honest buyer','The seller’s nephew, as a gift'],i=>{holder=i;show()})
})();

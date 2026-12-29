'use strict';
;(function(){
 // Who can be reached: the business itself, Nadia, Theo. In the limited partnership Nadia is the general partner.
 const forms=[
  ['General partnership','In a general partnership both partners answer for its debts, although a creditor must normally use up the partnership’s assets first.',1,1],
  ['Limited partnership','A general partner answers for the debts of a limited partnership. A limited partner risks only what they put in.',1,0],
  ['LLC','A company with limited liability pays its own debts. Being a member does not make anyone pay them.',0,0],
  ['Corporation','A corporation pays its own debts. Owning shares does not make anyone pay them.',0,0]
 ]
 const events=[
  ['Theo signs for the business',0,0,'The debt comes from an authorized contract of the business.'],
  ['Theo injures a cyclist at work',0,1,'Theo is always liable for his own careless act.'],
  ['Nadia also signs a guarantee',1,0,'Nadia is always liable for her own promise to the bank.']
 ]
 let form=0,event=1
 const box=(x,name,hit)=>'<rect x="'+x+'" y="52" width="116" height="92" rx="8" fill="var(--'+(hit?'tint':'paper')+')" stroke="var(--'+(hit?'red':'line')+')" stroke-width="'+(hit?5:3)+'"/><text x="'+(x+58)+'" y="92" text-anchor="middle" font-size="22" fill="var(--ink)">'+name+'</text><text x="'+(x+58)+'" y="124" text-anchor="middle" font-size="20" fill="var(--'+(hit?'red':'muted')+')">'+(hit?'At risk':'Safe')+'</text>'
 const show=()=>{
  const f=forms[form],e=events[event],nadia=f[2]||e[1],theo=f[3]||e[2]
  $('#runbusinessPlot').innerHTML='<text x="200" y="30" text-anchor="middle" font-size="22" fill="var(--ink)">Whose assets can be reached?</text>'+box(12,'Business',1)+box(142,'Nadia',nadia)+box(272,'Theo',theo)+'<text x="200" y="184" text-anchor="middle" font-size="20" fill="var(--muted)">'+f[0]+'</text>'
  const who=['the business',...(nadia?['Nadia']:[]),...(theo?['Theo']:[])]
  $('#runbusinessRead').textContent='At risk: '+(who.length>1?who.slice(0,-1).join(', ')+' and '+who[who.length-1]:'only the business')+'. '+e[3]+' '+f[1]
 }
 bank('#runbusinessForm',forms.map(f=>f[0]),i=>{form=i;show()})
 bank('#runbusinessEvent',events.map(e=>e[0]),i=>{event=i;show()},1)
})();

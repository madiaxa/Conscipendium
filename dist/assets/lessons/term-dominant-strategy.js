'use strict';
;(function(){
 termSliders([['Armor of the enemy',0,8,.5,0],['Damage of the axe',6,14,1,8]],(a,d)=>{
  const s=q=>Math.max(0,5-q),x=q=>.5*Math.max(0,d-q)
  termPlot('Average damage of sword and axe against enemies with more and more armor',[['sword',steps(0,8,80).map(q=>[q,s(q)]),'red'],['axe',steps(0,8,80).map(q=>[q,x(q)]),'neg']],[0,8,0,8],'Armor','Average damage',[[a,s(a),'','ink'],[a,x(a),'','ink']])
  const c=10-d
  return 'Against armor '+a+' the sword averages '+round(s(a),2)+' and the axe '+round(x(a),2)+'. '+(c<=0?'The axe is now at least as good against every enemy, so it dominates.':'The axe is better above armor '+c+'. Neither weapon dominates, as long as such enemies appear.')
 })
})()

'use strict';
;(function(){
 const lab=(id,rows,calc)=>sliders('#eco'+id,rows,(...x)=>$('#eco'+id+'Read').textContent=calc(...x))
 lab('Niche',[['Competitor down to (m)',0,8,1,3],['Predator up to (m)',0,8,1,6]],(a,b)=>{
  const low=Math.max(a,1),high=Math.min(b,7)
  return high>low?'Depth '+low+' to '+high+' m · '+(high-low)+' m wide.':'No band of positive width remains.'
 })
 lab('Fish',[['Initial stock (fish)',50,1000,10,150],['Quota (fish per year)',0,150,5,80]],(start,q)=>{
  function stock(fixed){
   let n=start,pts=[[0,n]]
   for(let i=1;i<=400;i++){
    n=Math.max(0,n+(.4*n*(1-n/1000)-(fixed?q:q*n/500))/20)
    if(i%4===0)pts.push([i/20,n])
   }
   return pts
  }
  const a=stock(true),b=stock(false)
  graph('#ecoCurve',[['Quota',a,'red'],['Effort',b,'neg']],[0,20,0,1000],'Years','Fish')
  return 'At year 20 · quota '+round(a.at(-1)[1],1)+' fish · effort '+round(b.at(-1)[1],1)+' fish. Model averages can be fractional.'
 })
 lab('Comp',[['Effect of 2 on 1 (α)',0,2,.1,.5],['Effect of 1 on 2 (β)',0,2,.1,.5]],(a,b)=>
  a===1||b===1?'Boundary case. At least one rare growth rate is zero in the limit.':
  a<1&&b<1?'Both invade. Expect coexistence.':a>1&&b>1?'Neither invades. Starting numbers matter.':'Only species '+(a<1?1:2)+' invades. Both capacities are equal.')
 lab('Hunt',[['Initial hares',40,160,5,130],['Initial lynx',5,35,1,12]],(n,p)=>{
  const a=[],b=[],x=n,y=p
  // Alternating updates in log counts preserve positivity.
  for(let i=0;i<=3000;i++){
   if(i%5===0){a.push([i/100,100*n/x]);b.push([i/100,100*p/y])}
   n*=Math.exp((.8-.04*p)/100)
   p*=Math.exp((.006*n-.6)/100)
  }
  const high=Math.max(...a.concat(b).map(t=>t[1]))
  graph('#ecoCycles',[['Hares',a,'red'],['Lynx',b,'neg']],[0,30,0,Math.ceil(high/50)*50],'Years','Index')
  return 'Hares rise below 20 lynx. Lynx rise above 100 hares. Model rates r = 0.8, a = 0.04, e = 0.15 and m = 0.6, using years and animal counts.'
 })
 bank('#ecoWeb',['Eat small fish','Eat grazers','No stocking'],i=>{
  $('#ecoWebRead').textContent=['Small fish fall → grazers rise → algae fall.','Grazers fall → algae rise.','Baseline. Keep nutrient supply constant to isolate the food web.'][i]
 })
 lab('Energy',[['Transfer per level (%)',5,25,1,10]],p=>'Production per square meter per year · '+[0,1,2,3].map(i=>round(1200*(p/100)**i,2)).join(' → ')+' energy units.')
 let green=false
 function reset(){
  green=false
  lab('Lake',[['External load (model units)',0,100,1,50]],v=>{
   if(v>70)green=true
   if(v<30)green=false
   return (green?'Cloudy. Lower the load below 30 to recover.':'Clear. Raise the load above 70 to switch.')+' Between the thresholds, history matters.'
  })
 }
 $('#ecoReset').onclick=reset;reset()
 lab('Patch',[['Colonization rate per year',0,1,.05,.5],['Local loss rate per year',0,1,.05,.2]],(c,e)=>!c&&!e?'Nothing changes.':c>e?'Equilibrium from a positive start · '+round(100*(1-e/c),1)+'% occupied.':'Occupancy tends toward zero.')
 lab('Count',[['Marked first',20,100,5,50],['Seen second',20,100,5,40],['Recaptured',0,20,1,10]],(M,n,m)=>m?'Estimate · '+M+' × '+n+' / '+m+' ≈ '+Math.round(M*n/m)+' animals.':'No overlap. The ratio cannot estimate abundance.')
})();

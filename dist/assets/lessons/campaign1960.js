'use strict';
;(function(){
 // Certified votes of 1960: state, electors at stake, Kennedy, Nixon, others. The 15 electors for Byrd are left out.
 const states='Alabama,5,324050,237981,8194;Alaska,3,29809,30953,0;Arizona,4,176781,221241,469;Arkansas,8,215049,184508,28952;California,32,3224099,3259722,22757;Colorado,6,330629,402242,3365;Connecticut,8,657055,565813,15;Delaware,3,99590,96373,720;Florida,10,748700,795476,0;Georgia,12,458638,274472,239;Hawaii,3,92410,92295,0;Idaho,4,138853,161597,0;Illinois,27,2377846,2368988,10575;Indiana,13,952358,1175120,7882;Iowa,10,550565,722381,864;Kansas,8,363213,561474,4138;Kentucky,10,521855,602607,0;Louisiana,10,407339,230980,169572;Maine,5,181159,240608,0;Maryland,9,565808,489538,3;Massachusetts,16,1487174,976750,5556;Michigan,20,1687269,1620428,10400;Minnesota,11,779933,757915,4039;Mississippi,0,108362,73561,116248;Missouri,13,972201,962221,0;Montana,4,134891,141841,847;Nebraska,6,232542,380553,0;Nevada,3,54880,52387,0;New Hampshire,4,137772,157989,0;New Jersey,16,1385415,1363324,24372;New Mexico,4,156027,153733,1347;New York,45,3830085,3446419,14575;North Carolina,14,713136,655420,0;North Dakota,4,123963,154310,158;Ohio,25,1944248,2217611,0;Oklahoma,7,370111,533039,0;Oregon,6,367402,408060,959;Pennsylvania,32,2556282,2439956,10303;Rhode Island,4,258032,147502,1;South Carolina,8,198129,188558,1;South Dakota,4,128070,178417,0;Tennessee,11,481453,556577,13762;Texas,24,1167567,1121310,22207;Utah,4,169248,205361,100;Vermont,3,69186,98131,7;Virginia,12,362327,404521,4601;Washington,9,599298,629273,13001;West Virginia,8,441786,395995,0;Wisconsin,12,830805,895175,3102;Wyoming,3,63331,77451,0'.split(';').map(r=>{const [name,...v]=r.split(',');return [name,...v.map(Number)]})
 const need=269,byrd=15
 // A swing of x points moves x percent of all votes from Kennedy to Nixon in each state.
 function count(x){
  let kennedy=0,nixon=0,lead=0;const moved=[]
  for(const [name,ev,k,n,o] of states){
   const now=k-n-2*x/100*(k+n+o)
   lead+=now
   if(now>0)kennedy+=ev;else nixon+=ev
   if(ev&&(now>0)!==(k>n))moved.push(name)
  }
  return {kennedy,nixon,lead,moved}
 }
 const outcome=(k,n)=>k>=need?'Kennedy has a majority.':n>=need?'Nixon has a majority.':'Nobody has 269, so the House of Representatives chooses.'
 // One bar for all 537 electors, with the majority marked from either end.
 function electors(y,k,n){
  const X=v=>20+580*v/537
  return '<rect x="'+X(0)+'" y="'+y+'" width="'+(X(k)-X(0)).toFixed(1)+'" height="30" fill="var(--neg)"/><rect x="'+X(k).toFixed(1)+'" y="'+y+'" width="'+(X(k+byrd)-X(k)).toFixed(1)+'" height="30" fill="var(--muted)"/><rect x="'+X(k+byrd).toFixed(1)+'" y="'+(y+1.5)+'" width="'+(X(537)-X(k+byrd)-1.5).toFixed(1)+'" height="27" fill="var(--paper)" stroke="var(--red)" stroke-width="3"/>'+svgSeg(X(268.5),y-9,X(268.5),y+39,'ink',3)+svgTag(20,y-13,'Kennedy '+k,'neg')+svgTag(600,y-13,'Nixon '+n,'red','end')+svgTag(X(268.5),y+59,'half of 537','muted','middle')
 }
 function swing(x){
  const r=count(x),X=p=>310+280*p/13,placed=[]
  let g=svgTag(20,20,'Nixon leads','red')+svgTag(600,20,'Kennedy leads','neg','end')+svgSeg(310,8,310,208,'ink',2)
  for(const [name,ev,k,n,o] of states.slice().sort((a,b)=>b[1]-a[1])){
   const p=100*(k-n)/(k+n+o)-2*x,rad=2.7*Math.sqrt(ev)
   if(!ev||Math.abs(p)>13)continue
   let y=112
   for(let i=0;i<120;i++){y=112+(i%2?-1:1)*Math.ceil(i/2)*2;if(placed.every(([u,v,q])=>Math.hypot(u-X(p),v-y)>q+rad+1.5))break}
   placed.push([X(p),y,rad])
   g+='<circle cx="'+X(p).toFixed(1)+'" cy="'+y+'" r="'+rad.toFixed(1)+'" fill="var(--'+(p>0?'neg':'paper')+')" stroke="var(--'+(p>0?'neg':'red')+')" stroke-width="2"/>'
  }
  for(const p of [-10,-5,0,5,10])g+=svgTag(X(p),230,Math.abs(p)+(p?'':' points'),'muted','middle')
  $('#c60Swing').innerHTML=g+electors(276,r.kennedy,r.nixon)
  const ahead=r.lead>0?'Kennedy':'Nixon'
  $('#c60SwingRead').textContent=(x===0?'The real result. ':round(Math.abs(x),1)+' in every hundred voters move to '+(x>0?'Nixon':'Kennedy')+'. ')+ahead+' leads the country by '+commas(Math.abs(r.lead))+' votes. Electors: Kennedy '+r.kennedy+', Nixon '+r.nixon+', Byrd 15. '+outcome(r.kennedy,r.nixon)+(r.moved.length?' Changed: '+r.moved.join(', ')+'.':'')
 }
 sliders('#c60SwingVars',[['Voters who change sides, in points (right: from Kennedy to Nixon)',-3,3,.1,0]],x=>swing(+x.toFixed(1)))

 const close=['Hawaii','Illinois','Missouri','New Mexico','Nevada','New Jersey','Texas'].map(n=>states.find(s=>s[0]===n))
 const voters=([,,k,n])=>Math.floor((k-n)/2)+1
 function tip(){
  let k=303,n=219,cost=0,picked=0
  close.forEach((s,i)=>{if($('#c60Close'+i).checked){k-=s[1];n+=s[1];cost+=voters(s);picked++}})
  $('#c60Close').innerHTML=electors(70,k,n)+svgTag(20,24,picked?commas(cost)+' voters change sides':'Nobody changes sides yet','ink')
  $('#c60CloseRead').textContent=picked?commas(cost)+' voters in '+picked+(picked===1?' state':' states')+' change sides. Kennedy has '+k+' electors and Nixon '+n+'. '+outcome(k,n):'Kennedy has 303 electors and Nixon 219. Choose a state.'
 }
 close.forEach((s,i)=>$('#c60Close'+i).onchange=tip);tip()

 const total=[34226731,34108157],democrats=324050
 const lead=part=>Math.round(total[0]-democrats*(1-part)-total[1])
 bank('#c60AlaPick',['All Democratic votes','Five parts in eleven','None'],i=>{
  const d=lead([1,5/11,0][i]),X=v=>310+280*v/220000,who=d>0?'Kennedy':'Nixon'
  $('#c60Ala').innerHTML=svgTag(20,24,'Nixon leads','red')+svgTag(600,24,'Kennedy leads','neg','end')+svgSeg(310,36,310,134,'ink',2)+'<rect x="'+Math.min(310,X(d)).toFixed(1)+'" y="60" width="'+Math.abs(X(d)-310).toFixed(1)+'" height="46" fill="var(--'+(d>0?'neg':'paper')+')" stroke="var(--'+(d>0?'neg':'red')+')" stroke-width="3"/>'+svgTag(310,158,commas(Math.abs(d))+' votes','ink','middle')
  $('#c60AlaRead').textContent=['Kennedy is credited with all 324,050 Democratic votes in Alabama. ','Kennedy is credited with 147,295 votes in Alabama, and 176,755 go to the electors who promised nothing. ','All Democratic votes in Alabama go to the electors who promised nothing, which is hard to defend, since five of the eleven were loyal to Kennedy. '][i]+who+' leads the country by '+commas(Math.abs(d))+' votes.'
 })

 // What each party bought from the NBC television network: half hours, quarter hours, five-minute pieces, dollars.
 const bought=[['Democrats',3,2,36,513313],['Republicans',5,1,12,491142]],lengths=[30,15,5]
 const pieces=([,...n])=>n[0]+n[1]+n[2],minutes=([,...n])=>lengths.reduce((t,m,i)=>t+m*n[i],0)
 bank('#c60BuyPick',['Broadcasts','Minutes','Dollars'],mode=>{
  const top=[45,320,560000][mode],styles=['fill="var(--ink)"','fill="var(--muted)"','fill="var(--paper)" stroke="var(--ink)" stroke-width="3"']
  let g=''
  if(mode<2)['30 minutes','15 minutes','5 minutes'].forEach((name,i)=>{g+='<rect x="'+(20+195*i)+'" y="10" width="18" height="18" '+styles[i]+'/>'+svgTag(46+195*i,25,name,'ink')})
  bought.forEach((row,j)=>{
   const y=88+82*j,total=[pieces(row),minutes(row),row[4]][mode];let x=20
   g+=svgTag(20,y-10,row[0]+' '+(mode===2?'$':'')+commas(total),'ink')
   if(mode===2)g+='<rect x="20" y="'+y+'" width="'+(580*total/top).toFixed(1)+'" height="34" fill="var(--ink)"/>'
   else lengths.forEach((m,i)=>{const w=580*row[i+1]*(mode?m:1)/top;g+='<rect x="'+(x+(i===2?1.5:0)).toFixed(1)+'" y="'+(y+(i===2?1.5:0))+'" width="'+(w-(i===2?3:0)).toFixed(1)+'" height="'+(i===2?31:34)+'" '+styles[i]+'/>';x+=w})
  })
  $('#c60Buy').innerHTML=g
  const [d,r]=bought
  $('#c60BuyRead').textContent=['The Democrats bought '+pieces(d)+' broadcasts, '+d[3]+' of them five minutes long. The Republicans bought '+pieces(r)+', '+r[3]+' of them five minutes long.','The Democrats bought '+minutes(d)+' minutes and the Republicans '+minutes(r)+'. Half hours fill '+round(9000/minutes(d),0)+'% of the Democratic time and '+round(15000/minutes(r),0)+'% of the Republican time.','The Democrats paid about $'+commas(Math.round(d[4]/pieces(d)))+' for each broadcast and the Republicans about $'+commas(Math.round(r[4]/pieces(r)))+'. For each minute, the prices were about $'+commas(Math.round(d[4]/minutes(d)))+' and $'+commas(Math.round(r[4]/minutes(r)))+'.'][mode]
 })

 // Share of homes met at least once by n broadcasts. Each has the audience a, and the part r of it returns every time.
 function reached(n,a,r){
  const fixed=a*r,fresh=fixed<1?a*(1-r)/(1-fixed):0
  return fixed+(1-fixed)*(1-(1-fresh)**n)
 }
 sliders('#c60ReachVars',[['Number of broadcasts',1,60,1,18],['Homes watching each one (%)',1,20,1,5],['Viewers who are regulars (%)',0,100,5,0]],(n,a,r)=>{
  const R=100*reached(n,a/100,r/100)
  plotChart('#c60Reach',[['',Array.from({length:61},(_,i)=>[i,i?100*reached(i,a/100,r/100):0]),'red']],[0,60,0,100],'Broadcasts','Homes reached at least once (%)',[[n,R,'','ink']])
  $('#c60ReachRead').textContent='After '+n+(n===1?' broadcast':' broadcasts')+', '+round(R,0)+'% of homes have seen at least one. Those homes have seen '+round(n*a/R,1)+' on average.'
 })
})();

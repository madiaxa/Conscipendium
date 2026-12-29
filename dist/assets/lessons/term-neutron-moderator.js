'use strict';
;(function(){
 const N=[['Hydrogen',1,1],['Deuterium',2,.725],['Carbon',12,.158],['Uranium',238,.0084]]
 termChoice(N.map(n=>n[0]),(k,c)=>{
  const x=N[k][2],L=Math.log(2e6/.025),need=Math.ceil(L/x),E=2e6*Math.exp(-x*c),e=Math.max(.025,E),X=[0,Math.min(need*1.25,2400)]
  const f=v=>v>=1e6?round(v/1e6,2)+' MeV':v>=1000?round(v/1000,1)+' keV':round(v,2)+' eV'
  termPlot('Energy of a neutron after a number of collisions',[['',[[0,6.3],[Math.min(120,(6.3+1.6)/(x/Math.LN10)),Math.max(-1.6,6.3-120*x/Math.LN10)],[120,Math.max(-1.6,6.3-120*x/Math.LN10)]],'red']],[0,120,-2,7],'Collisions','Energy, as a power of ten (eV)',[[c,Math.log10(e),'','ink']])
  return 'After '+c+' collisions with '+N[k][0].toLowerCase()+' the typical energy is '+f(e)+'. It takes about '+commas(need)+' collisions to reach the energy of warm matter, 0.025 eV.'
 },[['Collisions',0,120,1,10]])
})()

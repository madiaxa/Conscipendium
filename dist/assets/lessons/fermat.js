'use strict';
;(function(){
 function reduce(n){
  const divisors=[]
  for(let d=2;d<=n;d++)if(n%d===0)divisors.push(d)
  const useful=divisors.find(d=>d%2===1)||4
  bank('#ftDivisors',divisors.map(d=>'Exponent '+d),i=>{
   const d=divisors[i],q=n/d
   const rule=d===2?'Squares do have solutions, so this choice gives no contradiction on its own.':
    d===4?'The descent proof applies.':d===3?'The classical cubic case applies.':
    divisors.some(k=>k<d&&d%k===0)?'This exponent is composite. Look for four or an odd prime among its divisors.':
    'This odd prime is one of the cases covered by the modular argument.'
   $('#ftPower').textContent='For n = '+n+', take A = a^'+q+', B = b^'+q+' and C = c^'+q+'. Then A^'+d+' + B^'+d+' = C^'+d+'. '+rule
  },divisors.indexOf(useful))
 }
 sliders('#ftExponent',[['Original exponent',3,120,1,32]],reduce)
 const mods=[4,5,8,12,16,20]
 bank('#ftMods',mods.map(m=>'Modulo '+m),i=>{
  const m=mods[i],squares=new Set(),odd=new Set(),sums=new Set()
  // Two periods include an odd representative for every residue it can attain.
  for(let n=0;n<2*m;n++){
   squares.add(n*n%m)
   if(n%2)odd.add(n**4%m)
  }
  for(const a of odd)for(const b of odd)sums.add((a+b)%m)
  const shared=[...sums].filter(s=>squares.has(s))
  const list=set=>[...set].sort((a,b)=>a-b).join(', ')
  $('#ftResidues').textContent='Squares · '+list(squares)+'. Sums of two odd fourth powers · '+list(sums)+'. '+(shared.length?'Both lists contain '+list(shared)+'. This test alone leaves the odd case open.':'No overlap. Two odd bases cannot work.')
 })
 bank('#ftLinks',['All results','Without the curve','Without modularity','Without level lowering','Without the dimension result'],i=>{
  $('#ftChain').textContent=[
   'The alleged solution gives a semistable curve. Modularity and level lowering require a normalized cusp form at level two. Its space has dimension zero. The alleged solution is impossible.',
   'A hypothetical solution remains an equation in integers. A theorem about semistable curves has no specified object to act on.',
   'The curve exists under the assumption of a solution. Level lowering and the zero dimension would rule out its modularity. A nonmodular curve has yet to be excluded.',
   'The curve must be modular, but the form may live at its original level. The empty space at level two gives no contradiction here.',
   'A normalized weight-two cusp form at level two would be required. Until we prove its space is zero, that requirement has not led to a contradiction.'
  ][i]
 })
})();

'use strict';
;(function(){
const s=v=>String(v).replace('-','−'),gcd=(a,b)=>b?gcd(b,a%b):a
// Products in the category of divisibility.
sliders('#cgDiv',[['a',1,60,1,24],['b',1,60,1,36],['Candidate P',1,60,1,6]],(a,b,p)=>{
 const div=n=>Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0),A=div(a),B=div(b),all=[...new Set([...A,...B])].sort((x,y)=>x-y),both=all.filter(d=>a%d===0&&b%d===0)
 const col=[A.filter(d=>b%d),both,B.filter(d=>a%d)],xs=[120,310,500];let g=''
 ;['Only a','Both','Only b'].forEach((t,i)=>{g+=svgTag(xs[i],24,t,'muted','middle')})
 col.forEach((c,i)=>{const row=Math.min(38,300/Math.max(1,c.length));c.forEach((d,j)=>{const y=58+j*row,ok=i===1&&p%d===0
  g+=svgTag(xs[i],y+6,d,i===1?(d===p?'red':'ink'):'muted','middle')
  if(i===1&&d!==p)g+=svgTag(xs[i]+34,y+6,ok?'divides P':'does not divide P',ok?'muted':'neg')
  if(d===p&&i===1)g+=svgTag(xs[i]+34,y+6,'this is P','red')})})
 $('#cgDivPlot').innerHTML=g
 const one=a%p===0&&b%p===0,miss=both.filter(d=>p%d)
 $('#cgDivRead').innerHTML='First test, P has arrows to a and to b: <b>'+(one?'passed':'failed')+'</b>. Second test, everything with arrows to both has an arrow to P: <b>'+(miss.length?'failed, for example for '+miss.at(-1):'passed')+'</b>. '+(one&&!miss.length?'<b>So '+p+' is the product of '+a+' and '+b+'.</b> The coproduct, with all arrows reversed, is '+a*b/gcd(a,b)+'.':'')
})
// Multiplication by m on the residues modulo n.
sliders('#cgExt',[['m',1,12,1,4],['n',2,12,1,6]],(m,n)=>{
 const Y=i=>28+i*(290/(n-1||1)),hit=new Set();let g=''
 for(let x=0;x<n;x++){const y=m*x%n;hit.add(y);g+=svgArrow(168,Y(x),448,Y(y),y===0?'red':'muted',y===0?3:2)}
 for(let x=0;x<n;x++){g+='<circle cx="150" cy="'+Y(x)+'" r="12" fill="var(--'+(m*x%n===0?'red':'paper')+')" stroke="var(--ink)" stroke-width="2"/>'+svgTag(112,Y(x)+6,x,'ink','middle')
  g+='<circle cx="470" cy="'+Y(x)+'" r="12" fill="var(--'+(hit.has(x)?'node':'paper')+')" stroke="var(--ink)" stroke-width="2"'+(hit.has(x)?'':' stroke-dasharray="4 4"')+'/>'+svgTag(508,Y(x)+6,x,'ink','middle')}
 $('#cgExtPlot').innerHTML=g
 const ker=Array.from({length:n},(_,x)=>x).filter(x=>m*x%n===0)
 $('#cgExtRead').innerHTML='The kernel is {'+ker.join(', ')+'}, with '+ker.length+(ker.length===1?' element':' elements')+'. It is Hom(ℤ/'+m+', ℤ/'+n+') and also Tor₁. The image has '+hit.size+(hit.size===1?' element':' elements')+', so the cokernel has '+n/hit.size+'. It is Ext¹ and also the tensor product. <b>Each of the four groups has gcd('+m+', '+n+') = '+gcd(m,n)+(gcd(m,n)===1?' element':' elements')+'.</b>'
})
// Carries in base 5 for a choice of digits.
sliders('#cgCarry',[1,2,3,4].map(d=>['Shift of the digit '+d+', in fives',-1,1,1,0]),(...k)=>{
 const m=5,h=[0,...k],dig=h.map((v,d)=>d+m*v),f=(a,b)=>(dig[a]+dig[b]-dig[(a+b)%m])/m
 $('#cgCarryHead').innerHTML='<tr><th>+</th>'+dig.map(d=>'<th>'+s(d)+'</th>').join('')+'</tr>'
 let n=0;$('#cgCarryRows').innerHTML=dig.map((d,a)=>'<tr><th>'+s(d)+'</th>'+dig.map((_,b)=>{const c=f(a,b);if(c)n++;return '<td>'+(c?'<b>'+s(c)+'</b>':'0')+'</td>'}).join('')+'</tr>').join('')
 const row=dig.map((_,b)=>f(1,b)),sum=row.reduce((x,y)=>x+y,0)
 $('#cgCarryRead').innerHTML='The digits are '+dig.map(s).join(', ')+'. <b>'+n+' of the 25 sums need a carry.</b> The row of the digit '+s(dig[1])+' has the carries '+row.map(s).join(', ')+', and their sum is '+s(sum)+'. That is the digit itself.'
})
practice('#cgPractice',[
 ['How many elements has Ext¹(ℤ/8, ℤ/12)?','elements',4,.01,'The greatest common divisor.','gcd(8, 12) = 4.'],
 ['How many elements has H²(ℤ/6, ℤ) for the trivial action?','elements',6,.01,'Invariants modulo norms. The norm multiplies by 6.','ℤ/6ℤ has 6 elements.'],
 ['How many homomorphisms are there from ℤ/9 to ℤ/15?','homomorphisms',3,.01,'Elements of ℤ/15 killed by 9.','gcd(9, 15) = 3.'],
 ['In the category of divisibility, what is the coproduct of 12 and 18?','whole numbers',36,.01,'Both must have an arrow to it.','The least common multiple is 36.']
])
})();

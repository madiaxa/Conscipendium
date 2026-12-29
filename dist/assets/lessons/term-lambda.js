'use strict';
;(function(){
 const S=[[['(λx.λy.x) a b','(λy.a) b','a'],['A function applied to a, and the result applied to b.','The body was λy.x. Every x has become a.','The body was a. It has no y, so b disappears. The function returns its first input.']],[['(λx.λy.y) a b','(λy.y) b','b'],['The body does not use x.','No x stood in the body, so a disappears.','Every y has become b. The function returns its second input.']],[['(λf.λx.f (f x)) g a','(λx.g (g x)) a','g (g a)'],['A function that uses f twice.','Every f has become g.','Every x has become a. This pattern, “do it twice,” is how the calculus writes the number 2.']],[['(λx.x x) (λx.x x)','(λx.x x) (λx.x x)','(λx.x x) (λx.x x)'],['A function that applies its input to itself.','After one reduction the same expression has come back.','And again. The computation never ends.']]]
 termChoice(['First','Second','Twice','Endless'],(k,n)=>{
  let g='';for(let i=0;i<=n;i++)g+=svgBox(90,12+i*70,440,42,i===n?'tint':'soft',i===n?'red':'ink',6)+svgTag(310,39+i*70,S[k][0][i],i===n?'red':'ink','middle')+(i<n?svgArrow(310,56+i*70,310,80+i*70,'neg',3):'')
  termShow(206,'The expression and its reductions, one below the other',g);return S[k][1][n]
 },[['Reductions done',0,2,1,0]])
})()

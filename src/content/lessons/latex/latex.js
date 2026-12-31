;(function(){
 const el=id=>document.getElementById(id)
 function mode(){
  const v=el('ltxMode').value
  const samples={inline:['The area is \\(A=\\pi r^2\\).','The area is A = πr².'],display:['\\[\nA=\\pi r^2\n\\]','A = πr²  (centered, unnumbered display)'],numbered:['\\begin{equation}\nA=\\pi r^2\n\\label{eq:area}\n\\end{equation}','A = πr²  (1), with stable label eq:area.']}
  el('ltxCode').textContent=samples[v][0];el('ltxPreview').textContent=samples[v][1]
 }
 function group(){
  const s=el('ltxExponent').value,brace=el('ltxBraces').checked
  el('ltxGroupCode').textContent='x^'+(brace?'{'+s+'}':s)
  el('ltxGroupRead').replaceChildren(document.createTextNode('x'))
  const sup=document.createElement('sup');sup.textContent=brace?s:s[0];el('ltxGroupRead').append(sup)
  if(!brace)el('ltxGroupRead').append(document.createTextNode(s.slice(1)))
  el('ltxGroupRead').append(document.createTextNode(brace?' — all selected tokens form one exponent.':' — only the first token is treated as the script; remaining tokens follow.'))
 }
 el('ltxMode').addEventListener('change',mode);el('ltxExponent').addEventListener('change',group);el('ltxBraces').addEventListener('change',group);mode();group()
})();

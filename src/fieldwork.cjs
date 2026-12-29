// Run from the package root after build.py. Test the actual generated controls with small DOM fixtures.
const fs=require('fs'),assert=require('node:assert/strict')
const asset=name=>fs.readFileSync('dist/assets/'+name+'.js','utf8')
const orbit=asset('orbit'),window={simulations:{}}
new Function('window',orbit+'\n'+asset('topics/mathematics'))(window)
const labs=window.simulations.mathematics
function controls(id){
 const elements={},fields=[]
 const box={
  set innerHTML(s){
   for(const [,type,attrs] of s.matchAll(/<(input|select)([^>]*>(?:<option [^>]*>)?)/g)){
    fields.push({tagName:type.toUpperCase(),value:attrs.match(/value="([^"]+)"/)?.[1]??'0',validity:{valid:true}})
   }
  },
  querySelectorAll(){return fields},
  querySelector(q){return elements[q]??={replaceChildren(){this.innerHTML=""}}},
 }
 labs[id]({box})
 function read(...values){
  values.forEach((value,i)=>fields[i].value=String(value))
  fields[0].oninput()
  assert.doesNotMatch(elements['.orbitGraph'].innerHTML,/NaN|Infinity/)
  return elements.output.textContent
 }
 return {read,fields,reset:elements.button.onclick}
}
const clock=controls('orbit-clock')
assert.match(clock.read(144,1,11),/step 5\./)
assert.match(clock.read(60,.95,12),/0.5403601.*No return/)
clock.reset()
assert.match(clock.read(),/step 6\./)
const branch=controls('branch-tracer')
assert.match(branch.read(2,-1),/No equilibria/)
assert.match(branch.read(2,0),/inspect nonlinear/)
assert.match(branch.read(1,-.3),/repelling/)
assert.match(branch.read(0,.25),/repelling.*x = -0\.5 .*attracting.*attracting/)
const diagram=controls('period-window')
for(const [r,period] of [[2.8,1],[3.2,2],[3.5,4],[3.55,8],[3.83,3]]){
 for(const seed of [.213,.317])assert.match(diagram.read(r,seed,1000,.03),new RegExp('pairs is '+period+'[.]'))
}
assert.match(diagram.read(4,.5,100,.001),/pairs is 1\./)
assert.match(diagram.read(4,.213,500,1),/No repeat/)
assert.match(diagram.read(0,0,0,4),/−∞/)
assert.match(diagram.read(''),/allowed range/)
const gap=controls('forecast-gap')
assert.match(gap.read(3.2,.213,.000001),/below/)
assert.match(gap.read(4,.213,.000001),/step 17\./)
assert.match(gap.read(4,.213,1e-9),/step 27\./)

// The same model remains mounted while the mode and the notebook change.
const entries=new Map(),pref=(key,v)=>v===undefined?entries.get(key):entries.set(key,v)
const tabs=Array.from({length:3},()=>({setAttribute(k,v){this[k]=v}}))
const notes={},status={},panel={replaceChildren(){},querySelector(q){return q==='textarea'?notes:status}}
const $=q=>q==='#simModes'?{querySelectorAll:()=>tabs}:panel
const source=asset('topics')
const modes=new Function('$','esc','pref',source.slice(source.indexOf(' function modes('),source.indexOf(' async function open('))+';return modes')($,String,pref)
const sims=JSON.parse(source.split('const topicData=')[1].split(';\n')[0]).flatMap(t=>t.sims)
for(const sim of sims){
 modes(sim)
 assert.equal(panel.hidden,true)
 tabs[1].onclick()
 assert(panel.innerHTML.includes('Prediction'))
 assert.equal(notes.value,'')
 notes.value=sim.id
 notes.oninput()
 tabs[2].onclick()
 assert(panel.innerHTML.includes('Check your result'))
 assert.equal(notes.value,'')
 tabs[1].onclick()
 assert.equal(notes.value,sim.id)
 assert.equal(tabs.filter(t=>t['aria-pressed']==='true').length,1)
}
const mount=new Function('document','$','pref',asset('projects'))
function review(id){
 const checks=[{},{},{}],output={}
 const fieldset={querySelectorAll:()=>checks,querySelector:()=>output,closest:()=>({id})}
 mount({querySelectorAll:()=>[fieldset]},()=>({}),pref)
 return {checks,output}
}
let a=review('three-seasons')
a.checks[1].checked=true
a.checks[1].onchange()
assert.equal(review('three-seasons').checks[1].checked,true)
assert.equal(review('paper-gauge').checks[1].checked,false)
assert.match(a.output.textContent,/1 of 3/)
console.log('Laboratory modes, shared models and project reviews passed')

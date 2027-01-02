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
const mount = new Function('document', 'pref', asset('projects'));

function control(value = '') {
    const events = new Map();
    return {
        value,
        focus() {},
        addEventListener(type, listener) {
            events.set(type, listener);
        },
        fire(type) {
            events.get(type)();
        }
    };
}

function review(id) {
    const checks = Array.from({ length: 3 }, () => control());
    const output = {};
    const meter = {};
    const card = {
        dataset: {},
        textContent: 'Three seasons or an illusion?',
        querySelector: () => meter
    };
    const fieldset = {
        querySelectorAll: () => checks,
        querySelector: () => output,
        closest: () => ({ id })
    };
    const search = control();
    const status = control('all');
    const reset = control();
    const controls = {
        '#briefSearch': search,
        '#briefStatus': status,
        '#clearBriefs': reset,
        '#briefCount': {},
        '.briefTools': {},
        [`[data-score="${id}"]`]: { closest: () => card }
    };
    const document = {
        querySelector: selector => controls[selector],
        querySelectorAll: selector => selector === 'nav.briefGrid a' ? [card] : [fieldset]
    };
    mount(document, pref);
    return { checks, output, card, search, status, reset, meter };
}

const project = review('three-seasons');
project.checks[1].checked = true;
project.checks[1].fire('change');
assert.equal(review('three-seasons').checks[1].checked, true);
assert.equal(review('paper-gauge').checks[1].checked, false);
assert.match(project.output.textContent, /1 of 3/);
assert.equal(project.meter.value, 1);
project.status.value = 'complete';
project.status.fire('change');
assert.equal(project.card.hidden, true);
for (const index of [0, 2]) {
    project.checks[index].checked = true;
    project.checks[index].fire('change');
}
assert.equal(project.card.hidden, false);
project.search.value = 'forecast';
project.search.fire('input');
assert.equal(project.card.hidden, true);
project.reset.fire('click');
assert.equal(project.card.hidden, false);
assert.equal(review('three-seasons').meter.value, 3);
console.log('Laboratory modes, shared models, project filters and saved reviews passed');

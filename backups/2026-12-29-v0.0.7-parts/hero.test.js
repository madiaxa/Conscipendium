// The dial links into the actual story, from the Moon through the molecule.
const scaleSteps=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/class="zmStep" id="(scale-[0-9]+)"/g),
 m=>({id:m[1],querySelector:q=>({textContent:q})}))
const dial=$('#atlasRange')
assert.equal(dial.max??String(scaleSteps.length-1),String(scaleSteps.length-1))
assert.equal(scaleSteps.length,zoomScenes.length-1)
assert.equal(heroViews.length,scaleSteps.length);assert.equal(heroGlows.length,scaleSteps.length)
assert.equal(fs.readFileSync('dist/index.html','utf8').split('class="atAsk').length-1,scaleSteps.length)
bindPreview(scaleSteps)
scaleSteps.forEach((_,i)=>assert($('#atlasLens').innerHTML.includes(zoomScene(i,'atlas'+i))))
for(let i=0;i<scaleSteps.length;i++){
 dial.value=String(i)
 dial.oninput()
 assert.equal($('#atlasLink').href,'#scale-'+i)
 assert.equal($('#atlasPrev').disabled,i===0)
 assert.equal($('#atlasNext').disabled,i===scaleSteps.length-1)
}
$('#atlasPrev').onclick()
assert.equal(dial.value,'5')
$('#atlasNext').onclick()
assert.equal(dial.value,'6')
$('#atlasLens').onclick()
assert.equal(dial.value,'0')
// The lens frames each stop as planned, and the journey back passes fewer than three pictures in a second at its fastest.
heroViews.forEach((v,i)=>heroView(i).forEach((x,k)=>assert(Math.abs(x-v[k])<1e-9)))
assert(1.5*6/(heroTime(6)/1000)<3)
for(let turn=0;turn<7;turn+=.1){const p=heroOrbit(turn);assert(Math.abs(p.x)<310&&Math.abs(p.y)<200)}

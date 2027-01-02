// Run from the repository root with Node 22+. No generated site is needed.
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const source = file => fs.readFileSync('src/content/' + file, 'utf8')

function element() {
    return {
        style: {},
        children: [],
        selectedIndex: 0,
        setAttribute(name, value) {
            this[name] = String(value)
        },
        removeAttribute(name) {
            delete this[name]
        },
        replaceChildren() {
            this.children = []
        }
    }
}

function lesson(id) {
    const elements = new Map()
    const markup = source('lessons/' + id + '/' + id + '.txt')
    for (const match of markup.matchAll(/ id="([^"]+)"/g)) {
        elements.set('#' + match[1], element())
    }
    const find = key => {
        assert.ok(elements.has(key), 'Missing control ' + key)
        return elements.get(key)
    }
    function range(host, key, label, min, max, step, value, draw) {
        const slider = {id: key, value, min, max, oninput: draw}
        elements.set('#' + key, slider)
        elements.set('#' + key + 'Value', element())
        return slider
    }
    new Function('$', 'range', source('lessons/' + id + '/' + id + '.js'))(find, range)
    return find
}

const type = lesson('typography')
assert.match(type('#typeResult').textContent, /10.4 and 22.4.*34.4 pixels/)
type('#typeTrack').value = 40
type('#typeTrack').oninput()
assert.match(type('#typeResult').textContent, /11.2 and 24.*36 pixels/)
for (const end of ['min', 'max']) {
    for (const id of ['#typeTrack', '#typeKern', '#typeSize']) type(id).value = type(id)[end]
    type('#typeSize').oninput()
    assert.doesNotMatch(type('#typeProof').innerHTML, /NaN|Infinity/)
    assert.match(type('#typeResult').textContent, end === 'min' ? /18.24 pixels/ : /67.84 pixels/)
}
type('#typeReset').onclick()
assert.match(type('#typeResult').textContent, /34.4 pixels/)
type('#motionKind').selectedIndex = 1
type('#motionKind').onchange()
assert.match(type('#motionRead').textContent, /174 units apart/)
type('#motionKind').selectedIndex = 2
for (const seconds of [0, 2]) {
    type('#motionTime').value = seconds
    type('#motionTime').oninput()
    assert.equal(+type('#motionLast')['stroke-width'], seconds * 1.5)
}
type('#motionReset').onclick()
assert.equal(type('#motionFirst').x, '72')
assert.equal(type('#motionLast').x, '186')

const writing = lesson('writing')
for (const [c, v, pattern] of [[1, 1, /alphabet needs 1 more/], [2, 2, /tie/], [30, 12, /360 signs/]]) {
    writing('#scriptC').value = c
    writing('#scriptV').value = v
    writing('#scriptC').oninput()
    assert.match(writing('#scriptResult').textContent, pattern)
}
writing('#scriptReset').onclick()
assert.match(writing('#scriptResult').textContent, /5 signs.*6 signs/)
for (const [i, word] of ['All five', 'BAT', 'BIT', 'BET'].entries()) {
    writing('#wordClue').selectedIndex = i
    writing('#wordClue').onchange()
    assert.ok(writing('#wordResult').textContent.includes(word))
}
writing('#wordTrace').selectedIndex = 1
writing('#wordTrace').onchange()
assert.match(writing('#wordResult').textContent, /No match/)
writing('#wordReset').onclick()
assert.match(writing('#wordResult').textContent, /All five/)

// Emulate the Laboratory kit and run the actual simulation through its controls.
const window = {simulations: {}}
new Function('window', source('topics/art.js'))(window)
const fields = {}
const groups = {}
const buttons = {}
const panels = []
const cleanup = []
const kit = {
    box: element(),
    add(host, tag, cls, html) {
        const node = element()
        if (tag === 'canvas') {
            node.getContext = () => ({
                createImageData: (width, height) => ({data: new Uint8ClampedArray(width * height * 4)}),
                putImageData(image) {
                    node.pixels = image.data
                }
            })
            node.getBoundingClientRect = () => ({left: 10, bottom: 120, width: 200, height: 100})
            node.setPointerCapture = id => node.pointer = id
            node.hasPointerCapture = id => node.pointer === id
        }
        node.innerHTML = html
        host.children.push(node)
        if (cls) groups[cls] = node
        if (cls === 'studioPairs') panels.push(node)
        return node
    },
    ends(fn) {
        cleanup.push(fn)
    },
    note() {},
    button(host, label, click) {
        const node = this.add(host, 'button')
        node.onclick = () => click(node)
        buttons[label] = node
        return node
    },
    field(host, label, value, input) {
        return fields[label] = {value, input, ...element()}
    },
    slider(host, label, min, max, step, value, input) {
        return this.field(host, label, value, input)
    },
    select(host, label, names, input, value = 0) {
        const field = this.field(host, label, value, input)
        field.el = {options: names.map(element)}
        return field
    },
    choice(...args) {
        return this.select(...args)
    }
}
window.simulations.art['palette-studio'](kit)
const {ratio, luminance, lightness, simulate, fromHsl, toHsl, relationship, verdict} = kit.test
const black = [0, 0, 0]
const white = [255, 255, 255]
const red = [255, 0, 0]
assert.equal(ratio(black, white), 21)
assert.equal(ratio(red, red), 1)
assert.equal(luminance(red), 0.2126)
assert.equal(lightness(0), 0)
assert.equal(lightness(1), 100)
assert.ok(Math.abs(lightness(luminance(red)) - 53.23) < 0.02)
assert.ok(Math.abs(ratio([119, 119, 119], white) - 4.478) < 0.001)
assert.match(verdict(4.49999), /large text only/)
assert.match(verdict(4.5), /AA normal/)
assert.deepEqual(fromHsl([240, 100, 50]), [0, 0, 255])
assert.deepEqual(fromHsl([360, 100, 50]), red)
assert.deepEqual(simulate(red, 4), [127, 127, 127])
assert.match(relationship(red, white), /undefined/)
assert.match(relationship(red, [0, 255, 255]), /180°/)
assert.match(relationship([255, 0, 10], [255, 10, 0]), /Near one hue/)
for (let r = 0; r <= 255; r += 17) {
    for (let g = 0; g <= 255; g += 17) {
        for (let b = 0; b <= 255; b += 17) {
            const rgb = [r, g, b]
            assert.deepEqual(fromHsl(toHsl(rgb)), rgb)
            assert.ok(Math.max(ratio(white, rgb), ratio(black, rgb)) >= 4.5)
        }
    }
}
const colors = () => groups.studioStrip.children.filter(node => !node.hidden).map(node => node.style.backgroundColor)
const defaults = colors()
assert.equal(defaults.length, 5)
const code = fields['Hex code']
function setCode(value) {
    code.value = value
    code.onchange()
}
setCode('xyz')
assert.equal(code['aria-invalid'], 'true')
assert.deepEqual(colors(), defaults)
setCode(defaults[1])
assert.match(groups.studioWarning.textContent, /already/)
assert.deepEqual(colors(), defaults)
setCode('ffffff')
assert.equal(colors()[0], '#ffffff')
fields.Hue.input(240)
fields.Saturation.input(100)
fields.Lightness.input(50)
assert.equal(colors()[0], '#0000ff')
const plane = groups.studioPlane.children[0]
const pixel = (x, y) => Array.from(plane.pixels.slice(4 * (301 * y + x), 4 * (301 * y + x + 1)))
assert.deepEqual(pixel(300, 75), [0, 0, 255, 255])
assert.deepEqual(pixel(0, 75), [128, 128, 128, 255])
assert.deepEqual(pixel(0, 0), [255, 255, 255, 255])
assert.deepEqual(pixel(300, 150), [0, 0, 0, 255])
plane.onpointerdown({button: 0, pointerId: 1, clientX: 110, clientY: 70})
assert.equal(colors()[0], '#4040bf')
plane.onpointermove({pointerId: 1, clientX: 245, clientY: 155})
assert.equal(colors()[0], '#000000')
plane.onpointermove({pointerId: 1, clientX: 210, clientY: 70})
assert.equal(colors()[0], '#0000ff')
fields.Red.input(255)
assert.equal(colors()[0], '#ff00ff')
for (const n of [4, 7, 5, 6]) {
    fields.Colors.input(n - 4)
    assert.equal(panels[0].children.length, n)
    assert.equal(panels[1].children.length, n * (n - 1) / 2)
    for (let i = 0; i < n; i++) {
        groups.studioStrip.children[i].onclick()
        const prior = colors()
        for (let rule = 0; rule < 6; rule++) {
            fields['Start from the selected color'].value = rule
            buttons['Replace other colors'].onclick()
            assert.equal(colors()[i], prior[i])
            assert.equal(new Set(colors()).size, n)
            buttons['Undo replacement'].onclick()
            assert.deepEqual(colors(), prior)
        }
    }
}
fields.Colors.input(0)
setCode(defaults[4])
fields.Colors.input(3)
assert.equal(new Set(colors()).size, 7)
const beforePreview = colors()
for (let mode = 0; mode < 5; mode++) {
    fields.Preview.value = mode
    fields.Preview.input()
    assert.deepEqual(colors(), beforePreview)
}
buttons['Surprise me'].onclick()
buttons['Undo replacement'].onclick()
assert.deepEqual(colors(), beforePreview)
buttons['Reset studio'].onclick()
assert.deepEqual(colors(), defaults)
cleanup.forEach(fn => fn())
console.log('Passed both lesson experiments per page, 4096 sRGB round trips, palette sizes, harmony rules, previews, validation and resets.')

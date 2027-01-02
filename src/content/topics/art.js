'use strict'
// Art and design
window.simulations.art={
'palette-studio'(k){
    const black = [0, 0, 0]
    const white = [255, 255, 255]
    const defaults = ['#165c70', '#ee873f', '#89c9b5', '#fff4da', '#172638', '#a44b60', '#715693']
    const hex = rgb => '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('')
    const parse = code => code.slice(1).match(/../g).map(pair => parseInt(pair, 16))
    const decimal = value => Number(value.toFixed(1))
    const degrees = value => (value + 360) % 360

    function hueWeights(h) {
        return [0, 8, 4].map(offset => {
            const sector = (offset + h / 30) % 12
            return Math.max(-1, Math.min(sector - 3, 9 - sector, 1))
        })
    }

    // HSL is defined on encoded sRGB. Round only when storing a display color.
    function fromHsl([h, s, l]) {
        const middle = l / 100
        const amplitude = s / 100 * Math.min(middle, 1 - middle)
        return hueWeights(h).map(wave => Math.max(0, Math.min(255, Math.round(255 * (middle - amplitude * wave)))))
    }

    function toHsl(rgb, lastHue = 0) {
        const [r, g, b] = rgb.map(v => v / 255)
        const high = Math.max(r, g, b)
        const low = Math.min(r, g, b)
        const l = (high + low) / 2
        const span = high - low
        if (!span) return [lastHue, 0, 100 * l]
        let sector = (g - b) / span
        if (high === g) sector = 2 + (b - r) / span
        else if (high === b) sector = 4 + (r - g) / span
        return [degrees(60 * sector), 100 * span / (1 - Math.abs(2 * l - 1)), 100 * l]
    }

    function linear(byte) {
        const v = byte / 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    }

    function encode(value) {
        const v = Math.max(0, Math.min(1, value))
        return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
    }

    function luminance(rgb) {
        const [r, g, b] = rgb.map(linear)
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }

    function lightness(y) {
        return y <= (6 / 29) ** 3 ? (29 / 3) ** 3 * y : 116 * Math.cbrt(y) - 16
    }

    function ratio(a, b) {
        const x = luminance(a)
        const y = luminance(b)
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
    }

    const ink = rgb => ratio(rgb, white) > ratio(rgb, black) ? white : black
    function verdict(value) {
        if (value >= 7) return 'AAA normal text'
        if (value >= 4.5) return 'AA normal text'
        if (value >= 3) return 'AA large text only'
        return 'Below AA for text'
    }

    // Machado, Oliveira and Fernandes (2009), severity 1.0, linear RGB.
    const matrices = [
        [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
        [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
        [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]]
    ]
    function simulate(rgb, mode) {
        if (!mode) return rgb
        if (mode === 4) return Array(3).fill(encode(luminance(rgb)))
        const channels = rgb.map(linear)
        return matrices[mode - 1].map(row => encode(row.reduce((sum, v, i) => sum + v * channels[i], 0)))
    }

    function relationship(a, b) {
        const [first, saturation] = toHsl(a)
        const [second, other] = toHsl(b)
        if (!saturation || !other) return 'Neutral · hue undefined'
        const difference = Math.abs(first - second)
        const gap = Math.min(difference, 360 - difference)
        let label = 'Separated'
        if (gap < 10) label = 'Near one hue'
        else if (gap <= 45) label = 'Neighbors'
        else if (gap >= 165) label = 'Near opposites'
        else if (Math.abs(gap - 120) <= 10) label = 'Near a triad step'
        return label + ' · ' + decimal(gap) + '°'
    }

    const root = k.add(k.box, 'div', 'colorStudio')
    const heading = (parent, label) => k.add(parent, 'h3', '', label)
    const title = k.add(root, 'div', 'studioTitle')
    heading(title, 'Palette')
    const size = k.choice(title, 'Colors', ['4', '5', '6', '7'], resize, 1)
    const strip = k.add(root, 'div', 'studioStrip')
    const chips = defaults.map((_, i) => k.button(strip, '', () => choose(i)))
    k.note(root, 'Select a swatch to edit it. Enter a six-digit hex code or change the sliders. Each swatch keeps its own color. Reducing the count hides the last swatches.')
    const names = defaults.map((_, i) => 'Color ' + (i + 1))
    let colors = defaults.map(parse)
    let active = 0
    let count = 5
    let coordinates = toHsl(colors[0])
    let beforeRule = null

    const work = k.add(root, 'div', 'studioGrid')
    const picker = k.add(work, 'div', 'simPanel')
    const pickTitle = heading(picker, 'Color picker')
    const fields = k.add(picker, 'div', 'studioFields')
    const native = k.field(fields, 'Pick a color', defaults[0], code => change(parse(code)), 'color')
    const code = k.field(fields, 'Hex code', defaults[0])
    code.maxLength = 7
    code.onchange = commit
    code.onkeydown = event => {
        if (event.key === 'Enter') commit()
        if (event.key === 'Escape') draw()
    }
    const warning = k.add(picker, 'div', 'studioWarning')
    warning.setAttribute('role', 'alert')
    const plane = k.add(picker, 'div', 'studioPlane')
    const surface = k.add(plane, 'canvas')
    surface.width = 301
    surface.height = 151
    surface.setAttribute('role', 'img')
    surface.setAttribute('aria-label', 'Saturation increases to the right and lightness increases upward. Use the sliders below for the same selection.')
    const marker = k.add(plane, 'span')
    marker.setAttribute('aria-hidden', 'true')
    k.note(picker, 'Move right for more saturation and up for more lightness. The sliders below control the same point.')
    const context = surface.getContext('2d')
    let drawnHue = null

    // Sample the actual HSL equations. A white-to-transparent overlay on a
    // black gradient would produce a different field based on HSV.
    function paintPlane(hue, saturation, level) {
        if (hue !== drawnHue) {
            const {width, height} = surface
            const image = context.createImageData(width, height)
            const weights = hueWeights(hue)
            for (let y = 0; y < height; y++) {
                const l = 1 - y / (height - 1)
                const radius = Math.min(l, 1 - l)
                for (let x = 0; x < width; x++) {
                    const spread = radius * x / (width - 1)
                    const offset = 4 * (y * width + x)
                    for (let channel = 0; channel < 3; channel++) {
                        image.data[offset + channel] = Math.round(255 * (l - spread * weights[channel]))
                    }
                    image.data[offset + 3] = 255
                }
            }
            context.putImageData(image, 0, 0)
            drawnHue = hue
        }
        marker.style.left = saturation + '%'
        marker.style.top = (100 - level) + '%'
    }

    function selectPoint(event) {
        const bounds = surface.getBoundingClientRect()
        if (!bounds.width || !bounds.height) return
        const percent = v => decimal(100 * Math.min(1, Math.max(0, v)))
        const s = percent((event.clientX - bounds.left) / bounds.width)
        const l = percent((bounds.bottom - event.clientY) / bounds.height)
        const next = [coordinates[0], s, l]
        change(fromHsl(next), next)
    }
    surface.onpointerdown = event => {
        if (event.button !== 0) return
        surface.setPointerCapture(event.pointerId)
        selectPoint(event)
    }
    surface.onpointermove = event => {
        if (surface.hasPointerCapture(event.pointerId)) selectPoint(event)
    }
    const sliders = ['Hue', 'Saturation', 'Lightness'].map((name, i) =>
        k.slider(picker, name, 0, i ? 100 : 360, 0.1, 0, v => {
            const next = coordinates.slice()
            next[i] = v
            change(fromHsl(next), next)
        }, v => decimal(v) + (i ? '%' : '°')))
    const channels = k.add(picker, 'details')
    k.add(channels, 'summary', '', 'Adjust red, green and blue')
    const rgbControls = ['Red', 'Green', 'Blue'].map((name, i) =>
        k.slider(channels, name, 0, 255, 1, 0, v => {
            const next = colors[active].slice()
            next[i] = v
            change(next)
        }))
    const report = k.add(work, 'div')
    heading(report, 'Light and contrast')
    const colorBand = k.add(report, 'div', 'studioBand')
    colorBand.setAttribute('aria-hidden', 'true')
    const stats = k.add(report, 'dl', 'studioStats')
    const insight = k.add(report, 'p', 'note')
    const live = k.add(root, 'div', 'simQuiet')
    live.setAttribute('role', 'status')
    let timer
    k.ends(() => clearTimeout(timer))

    const tools = k.add(root, 'div', 'studioTools')
    const rule = k.select(tools, 'Start from the selected color', [
        'Neighbors', 'Opposites', 'Triad', 'One hue', 'Split complement', 'Double complement'
    ], null, 1)
    k.button(tools, 'Replace other colors', generate, true)
    k.button(tools, 'Surprise me', () => {
        const previous = colors.map(rgb => rgb.slice())
        coordinates = [Math.floor(360 * Math.random()), 40 + Math.floor(60 * Math.random()), 30 + Math.floor(40 * Math.random())]
        colors[active] = fromHsl(coordinates)
        generate()
        beforeRule = previous
    })
    const undo = k.button(tools, 'Undo replacement', () => {
        if (!beforeRule) return
        colors = beforeRule
        beforeRule = null
        choose(active)
    })
    k.button(tools, 'Reset studio', reset)
    k.button(tools, 'Copy hex codes', async button => {
        const list = colors.slice(0, count).map(hex).join(' ')
        try {
            await navigator.clipboard.writeText(list)
            button.textContent = 'Copied'
            k.after(1400, () => button.textContent = 'Copy hex codes')
        } catch {
            manual.hidden = false
            manual.focus()
            manual.select()
        }
    })
    const manual = k.add(root, 'textarea')
    manual.hidden = true
    manual.readOnly = true
    manual.setAttribute('aria-label', 'Select and copy these hex codes')

    heading(root, 'Two colors in use')
    const choices = k.add(root, 'div', 'studioFields')
    const paper = k.select(choices, 'Background', names, () => draw(), 3)
    const view = k.select(choices, 'Preview', [
        'Original', 'Protanopia', 'Deuteranopia', 'Tritanopia', 'Grayscale'
    ], () => draw())
    const poster = k.add(root, 'div', 'studioPoster')
    const pair = k.add(root, 'p', 'valueBox')
    k.note(root, 'Select a swatch for the lettering. The sample can be hard to read. The text says “Night ferry · Gate 8”. Vision previews approximate differences and never change your original codes or the WCAG calculation.')
    heading(root, 'How the palette works')
    const roles = k.add(root, 'div', 'studioPairs')
    heading(root, 'Every pairing')
    const summary = k.add(root, 'p')
    const pairs = k.add(root, 'div', 'studioPairs')
    const key = k.add(root, 'details')
    k.add(key, 'summary', '', 'How to read the numbers')
    k.add(key, 'p', '', 'HSL lightness averages the largest and smallest encoded channels. Saturation measures their spread relative to the maximum possible at that lightness. At black or white, change lightness first. At gray, a hue setting takes effect when saturation rises.')
    k.add(key, 'p', '', 'Relative luminance Y weights linear red, green and blue by 0.2126, 0.7152 and 0.0722. CIE L* estimates perceived lightness relative to display white on a 0–100 scale. Neither measures how bright your screen looks in this room.')
    k.add(key, 'p', '', 'Divide the lighter Y plus 0.05 by the darker Y plus 0.05. WCAG 2.2 uses 4.5 to 1 for AA ordinary text and 3 to 1 for large text (18 pt or 14 pt bold). AAA uses 7 and 4.5. Decisions use unrounded ratios. Assume opaque sRGB on a flat field.')
    k.add(key, 'p', '', 'Angles use the shorter arc of the HSL wheel. Here less than 10° counts as near one hue, up to 45° as neighbors, 110–130° as a triad step and 165–180° as near opposites. These are design prompts. Hue can swing sharply near gray. Label shapes directly as well.')
    k.note(key, 'See <a href="color-theory.html#legibility">Color Theory</a> for contrast and <a href="typography.html#reading">Typography</a> for a reading test. Vision matrices follow Machado, Oliveira and Fernandes (2009) at full severity, clipped to sRGB.')

    function commit() {
        const value = code.value.trim()
        if (!/^#?[a-f0-9]{6}$/i.test(value)) {
            warning.textContent = 'Use six hexadecimal digits, for example #165c70. The swatch is unchanged.'
            code.setAttribute('aria-invalid', 'true')
            return
        }
        change(parse('#' + value.replace('#', '')))
    }

    function change(rgb, hsl = toHsl(rgb, coordinates[0])) {
        const conflict = colors.findIndex((other, i) => i < count && i !== active && hex(rgb) === hex(other))
        if (conflict !== -1) {
            draw()
            warning.textContent = names[conflict] + ' already uses that value. Choose a different shade.'
            return
        }
        beforeRule = null
        colors[active] = rgb
        coordinates = hsl
        draw()
    }

    function choose(i) {
        active = i
        coordinates = toHsl(colors[i])
        if (active === paper.value) paper.value = active === 3 ? 0 : 3
        draw()
    }

    function resize(index) {
        count = index + 4
        beforeRule = null
        // A hidden slot may have been reused while the palette was smaller.
        const used = new Set()
        colors.slice(0, count).forEach((rgb, i) => {
            if (used.has(hex(rgb))) colors[i] = parse(defaults.find(value => !used.has(value)))
            used.add(hex(colors[i]))
        })
        if (paper.value >= count) paper.value = 3
        choose(Math.min(active, count - 1))
    }

    function generate() {
        const turns = [[-30, 30, -15, 15, -45, 45], [180, 0], [120, 240, 0], [0], [150, 210, 0], [60, 180, 240, 0]][rule.value]
        beforeRule = colors.map(rgb => rgb.slice())
        const [h, s] = coordinates
        const used = new Set([hex(colors[active])])
        const levels = [48, 70, 92, 14, 36, 82]
        levels.slice(0, count - 1).forEach((level, j) => {
            const hue = degrees(h + turns[j % turns.length])
            const shade = l => fromHsl([hue, s, l])
            let rgb = shade(level)
            if (used.has(hex(rgb))) rgb = shade(level + 2)
            colors[(active + j + 1) % count] = rgb
            used.add(hex(rgb))
        })
        draw()
    }

    function reset() {
        colors = defaults.map(parse)
        size.value = 1
        rule.value = 1
        view.value = 0
        paper.value = 3
        active = 0
        channels.open = false
        manual.hidden = true
        resize(1)
    }

    function compare() {
        const rows = []
        for (let i = 0; i < count; i++) {
            for (let j = i + 1; j < count; j++) {
                const a = colors[i]
                const b = colors[j]
                const contrast = ratio(a, b)
                const preview = ratio(simulate(a, view.value), simulate(b, view.value))
                const delta = Math.abs(lightness(luminance(a)) - lightness(luminance(b)))
                rows.push({label: (i + 1) + ' + ' + (j + 1), a, b, contrast, preview, delta})
            }
        }
        rows.sort((a, b) => b.contrast - a.contrast)
        const passes = rows.filter(row => row.contrast >= 4.5).length
        const strongest = rows[0]
        const weakest = rows.at(-1)
        const order = colors.slice(0, count).map((rgb, i) => ({i, y: luminance(rgb)})).sort((a, b) => a.y - b.y)
        summary.textContent = passes + ' of ' + rows.length + ' pairs meet AA for ordinary text. ' +
            'Strongest contrast: ' + strongest.label + '. Weakest: ' + weakest.label +
            '. Dark to light by Y: ' + order.map(item => item.i + 1).join(' → ') + '.'
        roles.replaceChildren()
        colors.slice(0, count).forEach((rgb, i) => {
            const [h, s, l] = toHsl(rgb)
            const card = k.add(roles, 'div')
            const swatch = k.add(card, 'div', 'studioDuo')
            swatch.style.backgroundColor = hex(simulate(rgb, view.value))
            k.add(card, 'strong', '', names[i] + ' · ' + hex(rgb))
            k.add(card, 'div', '', (s ? decimal(h) + '° hue' : 'Neutral') + ' · ' +
                decimal(s) + '% saturation · ' + decimal(l) + '% lightness')
            k.add(card, 'div', '', 'Y ' + luminance(rgb).toFixed(4) + ' · L* ' + decimal(lightness(luminance(rgb))))
            const usable = colors.slice(0, count).flatMap((other, j) => ratio(rgb, other) >= 4.5 ? [j + 1] : [])
            const label = ink(rgb) === white ? 'White' : 'Black'
            const advice = usable.length ? 'AA text partners: ' + usable.join(', ') + '.' :
                'No AA text partner in this set. Use a separate label color.'
            k.add(card, 'p', '', advice + ' ' + label + ' on this color gives ' + ratio(ink(rgb), rgb).toFixed(2) + '∶1.')
        })
        pairs.replaceChildren()
        for (const row of rows) {
            const card = k.add(pairs, 'div')
            const band = k.add(card, 'div', 'studioDuo')
            for (const rgb of [row.a, row.b]) {
                k.add(band, 'span').style.backgroundColor = hex(simulate(rgb, view.value))
            }
            k.add(card, 'strong', '', row.label + ' · ' + row.contrast.toFixed(2) + '∶1')
            k.add(card, 'div', '', verdict(row.contrast))
            k.add(card, 'div', '', relationship(row.a, row.b))
            k.add(card, 'div', '', 'L* gap ' + decimal(row.delta) + (view.value ? ' · Preview ' + row.preview.toFixed(2) + '∶1' : ''))
        }
    }

    function draw() {
        const rgb = colors[active]
        const y = luminance(rgb)
        const [h, s, l] = coordinates
        const background = colors[paper.value]
        const contrast = ratio(rgb, background)
        const name = names[active]
        warning.textContent = ''
        code.removeAttribute('aria-invalid')
        code.value = hex(rgb)
        native.value = hex(rgb)
        undo.disabled = !beforeRule
        manual.value = colors.slice(0, count).map(hex).join(' ')
        chips.forEach((chip, i) => {
            chip.hidden = i >= count
            paper.el.options[i].hidden = i >= count
            paper.el.options[i].disabled = i >= count
            chip.setAttribute('aria-pressed', String(active === i))
            const swatch = colors[i]
            chip.style.backgroundColor = hex(swatch)
            chip.style.color = hex(ink(swatch))
            chip.innerHTML = '<strong>' + (active === i ? '✓ ' : '') + (i + 1) + '</strong>' + hex(swatch)
            chip.setAttribute('aria-label', names[i] + ' ' + hex(swatch))
        })
        pickTitle.textContent = 'Color picker · ' + (active + 1)
        paintPlane(h, s, l)
        sliders.forEach((slider, i) => slider.value = decimal(coordinates[i]))
        rgbControls.forEach((slider, i) => slider.value = rgb[i])
        const stops = [0, 25, 50, 75, 100].map(level => hex(fromHsl([h, s, level])))
        colorBand.style.background = 'linear-gradient(to right, ' + stops.join(',') + ')'
        colorBand.innerHTML = '<i style="left:' + l + '%"></i>'
        stats.replaceChildren()
        for (const [label, value] of [
            ['8-bit RGB', rgb.join(' · ')], ['Relative luminance Y', y.toFixed(4)],
            ['Perceptual lightness L*', lightness(y).toFixed(1)], ['Equivalent gray', hex(simulate(rgb, 4))],
            ['Black text', ratio(rgb, black).toFixed(2) + '∶1'], ['White text', ratio(rgb, white).toFixed(2) + '∶1']
        ]) {
            k.add(stats, 'dt', '', label)
            k.add(stats, 'dd', '', value)
        }
        const contributions = rgb.map((v, i) => linear(v) * [0.2126, 0.7152, 0.0722][i])
        const peak = Math.max(...contributions)
        const dominant = ['Red', 'Green', 'Blue'][contributions.indexOf(peak)]
        const gray = Math.max(...rgb) === Math.min(...rgb)
        insight.textContent = (gray ? 'Neutral. Hue has no visible effect here. ' :
            dominant + ' supplies ' + decimal(100 * peak / y) + '% of Y. ') +
            'The marker shows HSL lightness on a black-to-white ramp at this hue and saturation. ' +
            (ink(rgb) === white ? 'White' : 'Black') + ' gives the stronger label contrast.'
        poster.style.backgroundColor = hex(simulate(background, view.value))
        poster.style.color = hex(simulate(rgb, view.value))
        poster.textContent = 'Night ferry · Gate 8'
        const gap = lightness(y) - lightness(luminance(background))
        const action = contrast >= 4.5 ? 'Try reversing the roles. The ratio stays the same.' :
            'Try ' + (ink(background) === white ? 'white' : 'black') + ' lettering, or increase the luminance gap.'
        pair.textContent = name + ' on ' + names[paper.value] + ' · ' + contrast.toFixed(3) + '∶1 · ' +
            verdict(contrast) + '. ' + relationship(rgb, background) + '. ' +
            'Lettering minus background in L*: ' + decimal(gap) + '. ' + action
        compare()
        clearTimeout(timer)
        timer = setTimeout(() => {
            live.textContent = count + ' colors. ' + name + ' ' + hex(rgb) + '. Luminance ' + y.toFixed(4) +
                '. ' + pair.textContent + ' ' + summary.textContent
        }, 280)
    }

    draw()
    k.test = {ratio, luminance, lightness, toHsl, fromHsl, simulate, relationship, verdict}
},

'perspective-room'(k){
 const {view,panel}=k.split(),W=700,H=460;let boxes=[{x:-2.6,z:4,w:1.6,d:1.6,h:2.2},{x:1,z:5.5,w:2,d:2,h:1.1},{x:-.6,z:9,w:1.4,d:1.4,h:3.4}],chosen=0
 const c=k.canvas(view,W,H,'Boxes on a tiled floor with a horizon.',pen=>{
  const eye=high.value,turn=points.value?angle.value*Math.PI/180:0,F=lens.value*14,hy=H/2,cx=W/2,near=.35
  const cam=(x,y,z)=>{const u=x-side.value,w=z,s=Math.sin(turn),q=Math.cos(turn),pz=5;return [u*q-(w-pz)*s,y-eye,u*s+(w-pz)*q+pz]},flat=([x,y,z])=>[cx+F*x/z,hy-F*y/z]
  const path=(pts,fill,edge,width=2)=>{let p=pts.map(q=>cam(...q)),o=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length];if(a[2]>near)o.push(a);if((a[2]>near)!==(b[2]>near)){const t=(near-a[2])/(b[2]-a[2]);o.push(a.map((v,j)=>v+(b[j]-v)*t))}});if(o.length<2)return;pen.beginPath();o.map(flat).forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));if(fill){pen.closePath();pen.fillStyle=fill;pen.fill()}if(edge){pen.strokeStyle=edge;pen.lineWidth=width;pen.stroke()}}
  pen.fillStyle=k.color('paper');pen.fillRect(0,0,W,hy);pen.fillStyle=k.color('soft');pen.fillRect(0,hy,W,hy)
  for(let i=-14;i<=14;i++){path([[i,0,.4],[i,0,40]],null,k.color('line'),1.3);if(i>=0)path([[-14,0,i*1.5],[14,0,i*1.5]],null,k.color('line'),1.3)}
  const vp=[turn?cx-F*Math.tan(turn):cx,turn?cx+F/Math.tan(turn):null];k.line(pen,[[0,hy],[W,hy]],k.color('neg'),2,[10,7]);k.text(pen,'Horizon, '+k.round(eye,1)+' m high',10,hy-8,k.color('neg'),'left',14)
  const order=boxes.map((b,i)=>({b,i,z:cam(b.x+b.w/2,0,b.z+b.d/2)[2]})).sort((a,b)=>b.z-a.z)
  for(const {b,i} of order){
   const {x,z,w,d,h}=b,on=i===chosen,edge=on?k.color('red'):k.color('ink'),P=(i,j,y)=>[x+i*w,y,z+j*d]
   const faces=[[[P(0,0,0),P(1,0,0),P(1,0,h),P(0,0,h)],.10],[[P(0,1,0),P(1,1,0),P(1,1,h),P(0,1,h)],.2],[[P(0,0,0),P(0,1,0),P(0,1,h),P(0,0,h)],.3],[[P(1,0,0),P(1,1,0),P(1,1,h),P(1,0,h)],.3],[[P(0,0,h),P(1,0,h),P(1,1,h),P(0,1,h)],.02]]
   const mid=f=>{const m=[0,1,2].map(n=>f.reduce((s,p)=>s+p[n],0)/4);return Math.hypot(...cam(...m))}
   for(const [f,shade] of faces.sort((p,q)=>mid(q[0])-mid(p[0]))){path(f,k.color('paper'));pen.globalAlpha=shade+.04;path(f,edge);pen.globalAlpha=1;path(f.concat([f[0]]),null,edge,on?2.6:2)}
   if(on&&guide.checked){pen.globalAlpha=.75;for(const y of [0,h])for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]]){const q=cam(...P(i,j,y));if(q[2]>near){const a=flat(q);vp.forEach((v,n)=>{if(v!==null&&Math.abs(v)<9000&&(turn||!n))k.line(pen,[a,[v,hy]],k.color('red'),1,[4,6])})}}pen.globalAlpha=1}
  }
  vp.forEach(v=>{if(v!==null&&v>=0&&v<=W)k.dot(pen,v,hy,6,k.color('red'),k.color('paper'))})
  tell(vp)
 })
 const high=k.slider(panel,'Height of the eye (m)',0,6,.1,1.6,()=>c.draw(),v=>k.round(v,1)),side=k.slider(panel,'Step sideways (m)',-4,4,.1,0,()=>c.draw(),v=>k.round(v,1)),lens=k.slider(panel,'Focal length (mm)',18,85,1,35,()=>c.draw())
 const points=k.choice(panel,'Vanishing points',['One','Two'],()=>{angle.el.closest('.range').hidden=!points.value;c.draw()}),angle=k.slider(panel,'Turn the view (°)',10,80,1,35,()=>c.draw());angle.el.closest('.range').hidden=true
 const l=k.add(panel,'label','check'),guide=k.add(l,'input');guide.type='checkbox';guide.checked=true;l.append('Lines to the vanishing points');guide.onchange=()=>c.draw()
 const row=k.row(panel);k.button(row,'Next box',()=>{chosen=(chosen+1)%boxes.length;c.draw()});for(const [t,f] of [['Taller',b=>b.h=Math.min(6,b.h+.4)],['Lower',b=>b.h=Math.max(.2,b.h-.4)],['Farther',b=>b.z=Math.min(20,b.z+.7)],['Closer',b=>b.z=Math.max(1.5,b.z-.7)],['Left',b=>b.x-=.4],['Right',b=>b.x+=.4]])k.button(row,t,()=>{f(boxes[chosen]);c.draw()})
 const box=k.status(panel);function tell(vp){const b=boxes[chosen],e=high.value,t='The red box is '+k.round(b.h,1)+' m high. '+(e<.05?'Your eye lies on the floor, so the floor shrinks to a line.':b.h>e+.05?'It is taller than your eye, so it rises above the horizon and you cannot see its top.':b.h<e-.05?'It is lower than your eye, so it stays below the horizon and you see its top.':'It is as high as your eye, so its top lies on the horizon.')+(vp[1]!==null&&(vp[0]<0||vp[0]>W||vp[1]<0||vp[1]>W)?' At least one vanishing point lies outside the picture.':'');if(box.textContent!==t)box.textContent=t}
 c.draw()
},

'flipbook'(k){
 const {view,panel}=k.split(),W=640,H=420;let frames=[[]],at=0,line=null,redo=[]
 const ink=['ink','red','neg'],paint=(pen,f,alpha,scale=1,plain)=>{pen.globalAlpha=alpha;for(const s of f){pen.beginPath();s.p.forEach(([x,y],i)=>i?pen.lineTo(x*scale,y*scale):pen.moveTo(x*scale,y*scale));if(s.p.length===1)pen.lineTo(s.p[0][0]*scale+.1,s.p[0][1]*scale);pen.strokeStyle=plain?['#212122','#ad3225','#56708f'][s.c]:k.color(ink[s.c]);pen.lineWidth=s.w*scale;pen.lineCap=pen.lineJoin='round';pen.stroke()}pen.globalAlpha=1}
 const c=k.canvas(view,W,H,'Drawing area. Use a mouse, a finger or a pen.',pen=>{pen.fillStyle=k.color('paper');pen.fillRect(0,0,W,H);if(!run.on&&ghost.checked){if(frames[at-2])paint(pen,frames[at-2],.1);if(frames[at-1])paint(pen,frames[at-1],.24)}paint(pen,frames[at],1);pen.strokeStyle=k.color('line');pen.lineWidth=2;pen.strokeRect(1,1,W-2,H-2)})
 c.el.style.touchAction='none';c.el.style.cursor='crosshair'
 c.el.onpointerdown=e=>{run.stop();line={c:color.value,w:width.value,p:[c.at(e)]};frames[at].push(line);redo=[];c.el.setPointerCapture(e.pointerId);c.draw()};c.el.onpointermove=e=>{if(!line)return;const q=c.at(e),l=line.p.at(-1);if(Math.hypot(q[0]-l[0],q[1]-l[1])>2){line.p.push(q);c.draw()}};c.el.onpointerup=c.el.onpointercancel=()=>{line=null;show()}
 const strip=k.add(view,'div','simPalette');strip.style.marginTop='12px'
 const row=k.row(panel);let left=0;const run=k.player(row,dt=>{left-=dt;if(left<=0){left+=1/rate.value;at=(at+1)%frames.length;c.draw();mark()}},'Play');k.button(row,'Add a frame',()=>add([]));k.button(row,'Copy this frame',()=>add(frames[at].map(s=>({...s,p:s.p.slice()}))))
 const add=f=>{if(frames.length>=60){box.textContent='A flipbook holds 60 frames.';return}run.stop();frames.splice(at+1,0,f);at++;show()}
 const rate=k.slider(panel,'Frames each second',1,24,1,8),color=k.choice(panel,'Pen',['Black','Red','Blue'],null),width=k.slider(panel,'Pen width',2,24,1,6)
 const l=k.add(panel,'label','check'),ghost=k.add(l,'input');ghost.type='checkbox';ghost.checked=true;l.append('Show the last two frames faintly');ghost.onchange=()=>c.draw()
 const row2=k.row(panel);k.button(row2,'Undo a line',()=>{const s=frames[at].pop();if(s)redo.push(s);show()});k.button(row2,'Clear the frame',()=>{frames[at]=[];show()});k.button(row2,'Remove the frame',()=>{run.stop();frames.splice(at,1);if(!frames.length)frames=[[]];at=Math.max(0,at-1);show()});k.button(row2,'Save as a strip',()=>save())
 k.button(row2,'Bouncing ball',()=>{run.stop();frames=Array.from({length:16},(_,i)=>{const t=i/16,h=4*t*(1-t),y=350-h*280,squash=h<.12?1-h/.12*1:0,p=[];for(let a=0;a<=30;a++)p.push([90+i*29+34*(1+.35*squash)*Math.cos(a/30*Math.PI*2),y+squash*9+34*(1-.3*squash)*Math.sin(a/30*Math.PI*2)]);return [{c:1,w:7,p},{c:0,w:4,p:[[20,390],[620,390]]}]});at=0;show();run.start()})
 const box=k.status(panel),mark=()=>[...strip.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)))
 function show(){strip.innerHTML='';frames.forEach((f,i)=>{const b=k.add(strip,'button');b.type='button';b.setAttribute('aria-label','Frame '+(i+1));b.style.padding='3px';const t=k.add(b,'canvas');t.width=76;t.height=50;const p=t.getContext('2d');paint(p,f,1,76/W);b.onclick=()=>{run.stop();at=i;show()}});mark();[...strip.children].forEach((b,i)=>b.style.borderColor=i===at?'var(--red)':'');box.innerHTML='Frame <b>'+(at+1)+' of '+frames.length+'</b>. The whole book lasts '+k.round(frames.length/rate.value,1)+' seconds.';c.draw()}
 function save(){const n=frames.length,cols=Math.min(6,n),e=document.createElement('canvas');e.width=cols*320;e.height=Math.ceil(n/cols)*210;const p=e.getContext('2d');p.fillStyle='#fff';p.fillRect(0,0,e.width,e.height);frames.forEach((f,i)=>{p.save();p.translate(i%cols*320,(i/cols|0)*210);paint(p,f,1,.5,true);p.strokeStyle='#ccc';p.lineWidth=1;p.strokeRect(0,0,320,210);p.restore()});const a=document.createElement('a');a.download='flipbook.png';a.href=e.toDataURL('image/png');a.click()}
 show()
}
}

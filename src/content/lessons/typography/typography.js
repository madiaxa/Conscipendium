;(function () {
    const spacing = $('#typeRanges')
    const kern = range(spacing, 'typeKern', 'AV pair adjustment (units)', -160, 120, 10, -80, showSpacing)
    const track = range(spacing, 'typeTrack', 'Tracking per gap (units)', -60, 100, 10, 0, showSpacing)
    const size = range(spacing, 'typeSize', 'Pixels per em', 12, 32, 1, 20, showSpacing)
    const time = range($('#motionRange'), 'motionTime', 'Elapsed seconds', 0, 2, 0.05, 1, showFrame)
    const layout = $('#motionKind')

    function reset(slider, value) {
        slider.value = value
        $('#' + slider.id + 'Value').textContent = value
    }

    function showSpacing() {
        const gap = 600 + Number(track.value)
        const middle = gap + Number(kern.value)
        const origins = [0, middle, middle + gap, middle + gap + 600]
        const pixels = origins.map(x => Number((x * size.value / 1000).toFixed(3)))
        const shapes = ['M30 0L300 -625L570 0M150 -250H450', 'M30 -625L300 0L570 -625']
        const marks = origins.map((x, i) => {
            const shape = i === 3 ? '' : '<path stroke="var(--ink)" stroke-width="48" d="' + shapes[i % 2] + '"/>'
            return '<g transform="translate(' + x + ' 0)">' + shape +
                '<path stroke="var(--red)" stroke-width="16" d="M0 50V140"/></g>'
        })
        const scale = Number(size.value) * 0.004
        $('#typeProof').innerHTML = '<g transform="translate(14 93) scale(' + scale + ')" fill="none">' +
            marks.join('') + '</g>'
        $('#typeResult').textContent = 'Origins at 0, ' + pixels[1] + ' and ' + pixels[2] +
            ' pixels. Total advance ' + pixels[3] + ' pixels. The drawing is enlarged.'
    }

    function showFrame() {
        const seconds = Number(time.value)
        const mode = layout.selectedIndex
        const left = mode === 0 ? 60 * seconds : 0
        const right = mode === 2 ? 0 : 60 * seconds
        const thickness = mode === 2 ? 1.5 * seconds : 0
        $('#motionFirst').setAttribute('x', 12 + left)
        $('#motionLast').setAttribute('x', 126 + right)
        $('#motionLast').setAttribute('stroke', 'var(--ink)')
        $('#motionLast').setAttribute('stroke-width', thickness)
        $('#motionRead').textContent = 'NOW moves ' + left + ' units and GO moves ' + right +
            '. Origins are ' + (114 + right - left) + ' units apart. Extra stroke on GO: ' +
            Number(thickness.toFixed(3)) + ' units.'
    }

    $('#typeReset').onclick = () => {
        reset(kern, -80)
        reset(track, 0)
        reset(size, 20)
        showSpacing()
    }
    layout.onchange = showFrame
    $('#motionReset').onclick = () => {
        layout.selectedIndex = 0
        reset(time, 1)
        showFrame()
    }
    showSpacing()
    showFrame()
})()

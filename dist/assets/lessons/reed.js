'use strict';
;(function () {
    const findings = [
        'Start with the compiler diagnostic. A missing core library points to the selected target and toolchain.',
        'Check extraction. The executable is present, but does the flat image have the header at offset zero?',
        'Check the entry address, tables and stack, then the first serial write. File parsing cannot explain a missing banner.',
        'The guest reached the console. Look for the received byte, the editor response and the command separator.'
    ]
    bank('#reedTrace', ['Source only', 'ELF only', 'Image accepted', 'Banner printed'], i => {
        $('#reedTraceRead').textContent = findings[i]
    }, 0)

    sliders('#reedTurns', [['Visits', 0, 12, 1, 0]], visits => {
        const left = [2, 1, 3]
        for (let turn = 0; turn < visits; turn++) {
            const slot = turn % left.length
            if (left[slot]) left[slot]--
        }
        const next = visits % left.length
        $('#reedBars').innerHTML = left.map((n, i) => {
            const y = 40 + 63 * i
            return svgTag(16, y, (i === next ? '→ ' : '') + 'Slot ' + i, 'ink') +
                '<rect x="150" y="' + (y - 24) + '" width="' + (120 * n) + '" height="32" rx="4" fill="var(--neg)"/>' +
                svgTag(550, y, String(n), 'ink')
        }).join('')
        $('#reedTurnRead').textContent = 'Work left in slots 0, 1 and 2 is ' + left.join(', ') + '. Next visit goes to slot ' + next + '.'
    })

    sliders('#reedMap', [['Bytes from the two MiB boundary', -32, 32, 1, -1]], delta => {
        const address = 2 ** 21 + delta
        const hex = '0x' + address.toString(16)
        $('#reedMapRead').textContent = hex + (delta < 0
            ? ' uses directory entry 0. Physical address ' + hex + '.'
            : ' needs directory entry 1. No translation is present.')
    })
})();

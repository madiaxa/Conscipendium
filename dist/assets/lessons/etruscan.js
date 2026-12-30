'use strict';
(() => {
    const byId = id => document.getElementById(id);

    /** Show one reading for each button in a row, in the same order. */
    function explain(row, note, readings) {
        document.querySelectorAll('#' + row + ' button').forEach((button, index) => {
            button.addEventListener('click', () => {
                byId(note).textContent = readings[index];
            });
        });
    }

    explain('jarWords', 'jarNote', [
        'The pot speaks. Mini is the object form, “me,” so the pot is the thing given.',
        'The verb describes the presentation. Its ending -ce marks a past action.',
        'These two words name the giver. Piana Veleθnice gave me.'
    ]);
    explain('kinWords', 'kinNote', [
        'No genitive ending, so she is the subject of the epitaph: Larθi Spantui, the woman in the tomb.',
        'Both names end in -s, the first genitive, and seχ follows: “daughter of Larce Spantu.”',
        'Arnθal has the second genitive -al, partunus has the first, and puia follows: “wife of Arnθ Partunu.”'
    ]);

    // In the north the two letters have the opposite values.
    const place = byId('hissPlace');
    const letter = byId('hissLetter');
    function pronounce() {
        const south = place.value === 'south';
        const plain = south === (letter.value === 'sigma');
        byId('hissNote').textContent =
            `In the ${south ? 'south' : 'north'}, ${letter.value} stands for ` +
            (plain ? 's, as in English sip.' : 'the sound sh, as in English ship.');
    }
    place.addEventListener('change', pronounce);
    letter.addEventListener('change', pronounce);

    // Opposite faces on the two dice with words: θu and huθ, zal and maχ, ci and śa.
    const diceButtons = [...document.querySelectorAll('[data-huth]')];
    diceButtons.forEach(button => button.addEventListener('click', () => {
        diceButtons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
        byId('diceNote').textContent = button.dataset.huth === '6'
            ? 'The pairs are 1 with 6, 2 with 5 and 3 with 4. Every pair adds to 7, the layout used from the fifth century BCE.'
            : 'The pairs are 1 with 4, 2 with 5 and 3 with 6. They add to 5, 7 and 9, a layout that southern Etruscan dice do not have.';
    }));

    const units = ['', 'θu', 'zal', 'ci', 'śa', 'maχ', 'huθ'];
    const subtracted = { 1: 'θun-em', 2: 'esl-em', 3: 'ci-em' };
    const tens = { 20: 'zaθrum', 30: 'cialχ' };
    const slider = byId('numSlider');
    function build() {
        const value = Number(slider.value);
        const unit = value % 10;
        const lower = value - unit;
        if (unit === 0) {
            byId('numNote').textContent = `${value} is a word of its own: ${tens[value]}.`;
        } else if (unit >= 7) {
            const missing = 10 - unit;
            byId('numNote').textContent =
                `${value} is ${missing} from ${lower + 10}: ${subtracted[missing]}-${tens[lower + 10]}-.`;
        } else {
            byId('numNote').textContent =
                `${value} is ${unit} and ${lower}, with the unit first: ${units[unit]} ${tens[lower]}.`;
        }
    }
    slider.addEventListener('input', build);

    const filter = byId('showForms');
    const rows = [...document.querySelectorAll('#etruscanList tbody tr')];
    filter.addEventListener('change', () => {
        let visible = 0;
        for (const row of rows) {
            row.hidden = filter.checked && row.cells[2].textContent === '—';
            if (!row.hidden) visible++;
        }
        byId('formCount').textContent =
            `${visible} of ${rows.length} prompts shown, including uncertain comparisons.`;
    });
})();

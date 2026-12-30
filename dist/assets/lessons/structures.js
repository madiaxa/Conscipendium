'use strict';
(() => {
    const elements = [0, 1];
    const table = document.createElement('table');
    table.setAttribute('aria-label', 'Binary operation on two cards');
    table.innerHTML = '<thead><tr><th>⋆</th><th>0</th><th>1</th></tr></thead>';
    const body = table.createTBody();
    const buttons = elements.map(left => {
        const row = body.insertRow();
        const heading = document.createElement('th');
        heading.textContent = left;
        row.append(heading);
        return elements.map(right => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'secondary';
            button.addEventListener('click', () => {
                button.textContent = 1 - Number(button.textContent);
                classify();
            });
            row.insertCell().append(button);
            return button;
        });
    });

    function classify() {
        const product = (x, y) => Number(buttons[x][y].textContent);
        const identity = elements.find(e => elements.every(x =>
            product(e, x) === x && product(x, e) === x
        ));
        let witness = '';
        let commutes = true;
        let latin = true;
        for (const x of elements) {
            if (product(x, 0) === product(x, 1) || product(0, x) === product(1, x)) {
                latin = false;
            }
            for (const y of elements) {
                buttons[x][y].setAttribute('aria-label', `${x} star ${y} equals ${product(x, y)}. Toggle result.`);
                if (product(x, y) !== product(y, x)) commutes = false;
                for (const z of elements) {
                    const left = product(product(x, y), z);
                    const right = product(x, product(y, z));
                    if (left !== right && !witness) {
                        witness = `(${x} ⋆ ${y}) ⋆ ${z} = ${left}, but ${x} ⋆ (${y} ⋆ ${z}) = ${right}.`;
                    }
                }
            }
        }
        const labels = ['magma'];
        if (!witness) labels.push('semigroup');
        if (latin) labels.push('quasigroup');
        if (identity !== undefined) {
            if (!witness) labels.push('monoid');
            if (latin) labels.push('loop');
            if (latin && !witness) labels.push(commutes ? 'abelian group' : 'group');
        }
        document.getElementById('binaryReport').textContent = [
            labels.join(', ') + '.',
            identity === undefined ? 'No two-sided identity.' : `Identity = ${identity}.`,
            commutes ? 'Commutative.' : 'Order matters.',
            witness || 'All eight triples associate.'
        ].join(' ');
    }

    function reset() {
        for (const x of elements) {
            for (const y of elements) buttons[x][y].textContent = (x + y) % 2;
        }
        classify();
    }
    document.getElementById('binaryTable').append(table);
    document.getElementById('binaryReset').addEventListener('click', reset);
    reset();
})();

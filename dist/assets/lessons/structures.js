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

// Each array lists the elements at or below one point in the diagram.
(() => {
    const points = ['0', 'a', 'b', 'c', '1'];
    const lowerSets = {
        diamond: ['0', '0a', '0b', '0c', '0abc1'],
        pentagon: ['0', '0a', '0ab', '0c', '0abc1'],
        chain: ['0', '0a', '0ab', '0abc', '0abc1']
    };
    const picker = document.getElementById('orderShape');
    const report = document.getElementById('orderResult');

    function compareLaws() {
        const below = lowerSets[picker.value || 'diamond'];
        const le = (x, y) => below[points.indexOf(y)].includes(x);

        function meet(x, y) {
            const bounds = points.filter(p => le(p, x) && le(p, y));
            return bounds.find(p => bounds.every(q => le(q, p)));
        }

        function join(x, y) {
            const bounds = points.filter(p => le(x, p) && le(y, p));
            return bounds.find(p => bounds.every(q => le(p, q)));
        }

        let distribution = '';
        let modularity = '';
        let comparable = 0;
        for (const x of points) {
            for (const y of points) {
                for (const z of points) {
                    const left = join(x, meet(y, z));
                    const right = meet(join(x, y), join(x, z));
                    if (left !== right && !distribution) {
                        distribution = `${x} ∨ (${y} ∧ ${z}) = ${left}, while (${x} ∨ ${y}) ∧ (${x} ∨ ${z}) = ${right}.`;
                    }
                    if (!le(x, z)) continue;
                    comparable++;
                    const restricted = meet(join(x, y), z);
                    if (left !== restricted && !modularity) {
                        modularity = `${x} ≤ ${z}, yet ${x} ∨ (${y} ∧ ${z}) = ${left} and (${x} ∨ ${y}) ∧ ${z} = ${restricted}.`;
                    }
                }
            }
        }
        report.textContent = [
            distribution || 'Distribution holds for all 125 triples.',
            modularity || `Modularity holds for all ${comparable} triples with x ≤ z.`
        ].join(' ');
    }

    picker.addEventListener('change', compareLaws);
    compareLaws();
})();

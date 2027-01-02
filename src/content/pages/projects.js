// Each review is independent of lesson completion and test scores.
(() => {
    const search = document.querySelector('#briefSearch');
    const status = document.querySelector('#briefStatus');
    const cards = [...document.querySelectorAll('nav.briefGrid a')];

    function filterProjects() {
        const query = search.value.trim().toLowerCase();
        let visible = 0;
        for (const card of cards) {
            const matches = status.value === 'all' || card.dataset.status === status.value;
            card.hidden = !matches || !card.textContent.toLowerCase().includes(query);
            if (!card.hidden) visible++;
        }
        document.querySelector('#briefCount').textContent = visible
            ? visible + ' of ' + cards.length + ' projects'
            : 'No matches. Try resetting the filters.';
    }

    for (const group of document.querySelectorAll('.projectBrief fieldset')) {
        const id = group.closest('section').id;
        const key = 'project-' + id;
        const boxes = [...group.querySelectorAll('input')];
        const saved = pref(key) || '';
        const label = document.querySelector('[data-score="' + id + '"]');
        const card = label.closest('a');
        const meter = card.querySelector('progress');

        function showReview(save) {
            const checked = boxes.filter(box => box.checked).length;
            card.dataset.status = checked === 0 ? 'new' : checked === boxes.length ? 'complete' : 'started';
            meter.hidden = false;
            meter.value = checked;
            label.textContent = checked + ' of ' + boxes.length + ' criteria met';
            let notice = '';
            if (save) {
                const mask = boxes.map(box => Number(box.checked)).join('');
                pref(key, mask);
                notice = ' · This visit only';
                try {
                    if (localStorage.getItem('cscp-' + key) === mask) notice = ' · Saved in this browser';
                } catch {
                    // Storage can be disabled even when the review is usable.
                }
                filterProjects();
            }
            group.querySelector('output').textContent = label.textContent + notice;
        }

        boxes.forEach((box, index) => {
            box.checked = saved[index] === '1';
            box.addEventListener('change', () => showReview(true));
        });
        group.hidden = false;
        showReview(false);
    }

    search.addEventListener('input', filterProjects);
    status.addEventListener('change', filterProjects);
    document.querySelector('#clearBriefs').addEventListener('click', () => {
        search.value = '';
        status.value = 'all';
        filterProjects();
        search.focus();
    });
    document.querySelector('.briefTools').hidden = false;
    filterProjects();
})();

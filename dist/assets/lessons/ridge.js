'use strict';
(() => {
    const rate = document.getElementById('ridgeRate');
    function describeStep() {
        const frames = Number(rate.value);
        const step = (4 / frames).toFixed(4);
        document.getElementById('ridgeResult').textContent =
            `At ${frames} fps, each step is about ${step} units. One second still covers 4 units.`;
    }
    rate.addEventListener('input', describeStep);
    describeStep();
})();

'use strict';
termSliders([['Missing pairs', 0, 90, 1, 20]], missing => {
    const total = 10 + missing;
    return `6 of 10 compared pairs match (60%). Coverage is 10 of ${total} prompts. The missing pairs remain undecided.`;
});

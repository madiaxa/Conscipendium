/* Source-level storage migration and erasure tests; no live browser data. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const shared = fs.readFileSync(path.join(root, 'src/content/pages/shared.js'), 'utf8');
const settings = fs.readFileSync(path.join(root, 'src/content/pages/settings.js'), 'utf8');

function fakeStorage(initial) {
    const values = new Map(Object.entries(initial));
    return {
        get length() { return values.size; },
        key: index => [...values.keys()][index] ?? null,
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, String(value)),
        removeItem: key => values.delete(key),
        snapshot: () => Object.fromEntries(values)
    };
}
const start = shared.indexOf('function migrateConscipendiumData(');
const end = shared.indexOf('// Carry a reader', start);
assert.ok(start >= 0 && end > start);
const run = new Function('localStorage', 'cache', 'location', 'window',
    'let storageUnavailable=false,clearingBrowserData=false;\n' + shared.slice(start, end) +
    '\nreturn { pref, eraseConscipendiumData, migrateConscipendiumData, clearBrowserData };');

const store = fakeStorage({
    'cp-theme': 'dark',
    'cscp-theme': 'midnight',
    'cp-recents': '["typography"]',
    'cp-old-record': 'keep until reset',
    'cscp-project-note': 'note',
    'other-app': 'keep',
    'cscp': 'not a prefixed key'
});
const cache = { temporary: 'memory' };
let destination = null;
const api = run(store, cache, { replace: url => { destination = url; } }, {});
assert.equal(api.pref('theme'), 'midnight');
assert.equal(api.pref('recents'), '["typography"]');
assert.equal(store.getItem('cp-theme'), null);
assert.equal(store.getItem('cscp-old-record'), 'keep until reset');
api.pref('font', 'Serif');
assert.equal(store.getItem('cscp-font'), 'Serif');
assert.equal(store.getItem('cp-font'), null);
store.removeItem('cscp-font');
assert.equal(api.pref('font'), undefined, 'External deletion must invalidate the cache');
store.setItem('cp-legacy-late-key', 'legacy');
assert.equal(api.clearBrowserData(), true);
assert.equal(destination, 'index.html');
api.pref('late-progress', 'saved by a pagehide listener');
assert.equal(store.getItem('cscp-late-progress'), null);
assert.deepEqual(store.snapshot(), { 'other-app': 'keep', cscp: 'not a prefixed key' });
assert.deepEqual(cache, {});

// A denied copy must not delete the original record.
const blocked = fakeStorage({ 'cp-theme': 'dark' });
blocked.setItem = () => { throw new Error('quota'); };
const blockedApi = run(blocked, {}, { replace() { throw new Error('must not navigate'); } }, {});
assert.equal(blocked.getItem('cp-theme'), 'dark');
assert.equal(blockedApi.pref('theme'), 'dark');

// Storage access failure during clearing is surfaced rather than reported as success.
const failure = fakeStorage({ 'cscp-theme': 'dark' });
failure.removeItem = () => { throw new Error('denied'); };
const failureApi = run(failure, {}, { replace() { assert.fail('must not navigate'); } }, {});
assert.equal(failureApi.clearBrowserData(), false);
assert.equal(failure.getItem('cscp-theme'), 'dark');

// The portable edition uses its Welcome route and actually reloads the runtime.
const portableLocation = { hash: '#typography.html/press', reloaded: false,
    reload() { this.reloaded = true; } };
const portableApi = run(fakeStorage({ 'cscp-theme': 'dark' }), {},
    { portable: true }, { location: portableLocation });
assert.equal(portableApi.clearBrowserData(), true);
assert.equal(portableLocation.hash, 'index.html/');
assert.equal(portableLocation.reloaded, true);

// The destructive operation is bound to an explicit confirmation, not the first button.
assert.match(settings, /id="clearDataConfirm"[^>]*hidden/);
assert.match(settings, /cancelClear\.focus\(\)/);
assert.match(settings, /confirmClear\.onclick=\(\)=>\{\s*if\(!clearBrowserData\(\)\)/);
console.log('Browser data: migration, compatibility, scoped reset, failure and portable route passed.');

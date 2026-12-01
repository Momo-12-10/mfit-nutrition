const assert = require('node:assert/strict');
const fs = require('node:fs');
const postcss = require('postcss');
const read = p => fs.readFileSync(p, 'utf8');
const css = read('styles.css');
const overlay = read('mfit-v195.css');
const expected = ['styles.css','mfit-monochrome-v155.css','mfit-v165.css','mfit-v181.css','mfit-v191.css','mfit-v192.css','mfit-v193.css','mfit-v194.css'];
let cursor = -1;
for (const name of expected) {
  const next = css.indexOf('Rebuilt from ' + name);
  assert.ok(next > cursor, 'CSS rebuild order is incorrect at ' + name);
  cursor = next;
}
assert.ok(css.includes('.mfit165-card'), 'v165 styles missing');
assert.ok(css.includes('.mfit194-nav'), 'v194 navigation styles missing');
assert.ok(overlay.includes('MFit v195'), 'v195 overlay stylesheet must remain separate');
for (const [name, source] of [['styles.css', css], ['mfit-v195.css', overlay]]) {
  assert.doesNotThrow(() => postcss.parse(source, {from:name}), name + ' contains CSS syntax errors or unclosed blocks');
}
const html = read('index.html');
assert.match(html, /meta name="mfit-version" content="196"/);
assert.match(html, /styles\.css\?v=196/);
assert.match(html, /mfit-v195\.css\?v=196/);
const js = read('mfit-v195.js');
assert.match(js, /el\.type==='hidden'\|\|!el\.isConnected/, 'ensureLabel must ignore disconnected elements');
const sw = read('sw.js');
assert.match(sw, /mfit-performance-v196/, 'Service-worker cache must be bumped');
console.log('PASS: v196 CSS syntax/order, exercise-library DOM guard, disconnected-node guard, version and cache checks.');

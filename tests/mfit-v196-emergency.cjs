const assert = require('node:assert/strict');
const fs = require('node:fs');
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
function checkCssSyntax(source, name) {
  const stack = [];
  let quote = null, escaped = false, comment = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (comment) { if (ch === '*' && next === '/') { comment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\\\') { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '*') { comment = true; i++; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{' || ch === '(' || ch === '[') stack.push({ch, line: source.slice(0, i).split('\\n').length});
    if (ch === '}' || ch === ')' || ch === ']') {
      const expected = ch === '}' ? '{' : ch === ')' ? '(' : '[';
      const last = stack.pop();
      assert.ok(last && last.ch === expected, name + ' has an unexpected ' + ch + ' near line ' + source.slice(0, i).split('\\n').length);
    }
  }
  assert.equal(comment, false, name + ' has an unclosed comment');
  assert.equal(quote, null, name + ' has an unclosed string');
  assert.equal(stack.length, 0, name + ' has unclosed CSS blocks or delimiters: ' + JSON.stringify(stack.slice(-5)));
}
for (const [name, source] of [['styles.css', css], ['mfit-v195.css', overlay]]) checkCssSyntax(source, name);
const html = read('index.html');
assert.match(html, /meta name="mfit-version" content="196"/);
assert.match(html, /styles\.css\?v=196/);
assert.match(html, /mfit-v195\.css\?v=196/);
const js = read('mfit-v195.js');
assert.match(js, /el\.type==='hidden'\|\|!el\.isConnected/, 'ensureLabel must ignore disconnected elements');
const sw = read('sw.js');
assert.match(sw, /mfit-performance-v196/, 'Service-worker cache must be bumped');
console.log('PASS: v196 CSS syntax/order, exercise-library DOM guard, disconnected-node guard, version and cache checks.');

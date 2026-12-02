const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
const css = read('styles.css');
const overlay = read('mfit-v195.css');
const design = read('mfit-v198.css');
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
  let quote = null, escaped = false, comment = false, line = 1;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (ch.charCodeAt(0) === 10) line++;
    if (comment) { if (ch === '*' && next === '/') comment = false; continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (ch.charCodeAt(0) === 92) { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '*') { comment = true; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{' || ch === '(' || ch === '[') stack.push({ch, line});
    if (ch === '}' || ch === ')' || ch === ']') {
      const expected = ch === '}' ? '{' : ch === ')' ? '(' : '[';
      const last = stack.pop();
      assert.ok(last && last.ch === expected, name + ' has an unexpected ' + ch + ' near line ' + line);
    }
  }
  assert.equal(comment, false, name + ' has an unclosed comment');
  assert.equal(quote, null, name + ' has an unclosed string');
  assert.equal(stack.length, 0, name + ' has unclosed CSS blocks or delimiters: ' + JSON.stringify(stack.slice(-5)));
}
for (const [name, source] of [['styles.css', css], ['mfit-v195.css', overlay], ['mfit-v198.css', design]]) checkCssSyntax(source, name);
const html = read('index.html');
assert.match(html, /meta name="mfit-version" content="199"/);
assert.match(html, /styles\.css\?v=198/);
assert.match(html, /mfit-v195\.css\?v=198/);
assert.match(html, /mfit-v198\.css\?v=198/);
assert.ok(html.indexOf('mfit-v198.css?v=199') > html.indexOf('mfit-v195.css?v=198'), 'v198 design layer must load after the monochrome base');
assert.match(design, /--radius-card:14px/);
assert.ok(design.includes('@media(max-width:360px)'), '360px layout rules must exist');
assert.doesNotMatch(design, /#65d58b|#1d3023|#203326/i, 'v198 design must not reintroduce bright green surfaces');
const js = read('mfit-v195.js');
assert.match(js, /el\.type==='hidden'\|\|!el\.isConnected/, 'ensureLabel must ignore disconnected elements');
const sw = read('sw.js');
assert.match(sw, /mfit-performance-v199/, 'Service-worker cache must be bumped');
const app = read('app.js');
assert.equal(app.split("serviceWorker.register('./sw.js?v=199'").length-1,2,'Both service-worker registration paths must use v198');
for(const page of ['privacy.html','impressum.html','nutzungsbedingungen.html']){
 const legal=read(page);
 assert.match(legal,/meta name="mfit-version" content="199"/,page+' version must match app');
 assert.ok(legal.includes('mfit-v198.css?v=199'),page+' must use the current design layer');
}
console.log('PASS: v199 app version with v198 design CSS syntax/order, monochrome responsive design, exercise-library DOM guard, version and cache checks.');

const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = p => fs.readFileSync(p, 'utf8');
const css = read('mfit-base.css');
const design = read('mfit-design.css');
assert.ok(css.includes('@layer legacy{'), 'older rules must stay inside the legacy layer');
assert.ok(css.includes('.mfit165-card'), 'v165 styles missing');
assert.ok(css.includes('.mfit194-nav'), 'v194 navigation styles missing');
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
for (const [name, source] of [['mfit-base.css', css], ['mfit-design.css', design]]) checkCssSyntax(source, name);
const html = read('index.html');
assert.match(html, /meta name="mfit-version" content="265"/);
assert.match(html, /mfit-base\.css\?v=265/);
assert.match(html, /mfit-design\.css\?v=265/);
assert.match(html, /mfit-design\.css\?v=265/);
assert.ok(html.indexOf('mfit-design.css?v=265') > html.indexOf('mfit-base.css?v=265'), 'design system must load after the base layer');
assert.ok(design.includes('@media(max-width:350px)'), 'small-screen layout rules must exist');
const js = read('mfit-v195.js');
assert.match(js, /el\.type==='hidden'\|\|!el\.isConnected/, 'ensureLabel must ignore disconnected elements');
const sw = read('sw.js');
assert.match(sw, /mfit-performance-v265/, 'Service-worker cache must be bumped');
const app = read('app.js');
assert.equal(app.split("serviceWorker.register('./sw.js?v=265'").length-1,2,'Both service-worker registration paths must use v200');
for(const page of ['privacy.html','impressum.html','nutzungsbedingungen.html']){
 const legal=read(page);
 assert.match(legal,/meta name="mfit-version" content="265"/,page+' version must match app');
 assert.ok(legal.includes('mfit-design.css?v=265'),page+' must use the current design layer');
}
console.log('PASS: v210 CSS syntax, layer order, disconnected-node guard, version and cache checks.');

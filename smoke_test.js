// Lightweight Node.js smoke test for the pure analysis functions in app.js.
// Run: node smoke_test.js
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync(__dirname + '/app.js', 'utf8');
const purePart = source.slice(0, source.indexOf('function renderResults(a)'));
const context = { console, Math, Set, String, RegExp };
vm.createContext(context);
vm.runInContext(purePart + '\nthis.analyzeRequest = analyzeRequest; this.buildBrief = buildBrief;', context);

const cases = [
  {
    name: 'clinic vague request',
    text: 'Build a modern clinic website quickly. Patients should be able to book appointments. The receptionist needs an admin dashboard to manage appointment slots. It must be secure.',
    expect: ['confirmed', 'unclear', 'missing', 'booking']
  },
  {
    name: 'e-commerce request',
    text: 'Build an e-commerce website for a clothing store. Customers should browse products, add items to a cart and place orders. We need online payments and order tracking.',
    expect: ['confirmed', 'missing', 'cart', 'payment']
  },
  {
    name: 'contradiction request',
    text: 'Build a website only product with a native Android app. Users should not need an account but login is required for every order.',
    expect: ['contradiction', 'missing']
  }
];
let failures = 0;
for (const test of cases) {
  const result = context.analyzeRequest(test.text);
  const brief = context.buildBrief(result);
  const checks = {
    confirmed: result.counts.confirmed > 0,
    unclear: result.counts.unclear > 0,
    missing: result.counts.missing > 0,
    booking: result.deliverables.some(d => /appointment|booking/i.test(d.text)),
    cart: result.deliverables.some(d => /cart/i.test(d.text)),
    payment: result.deliverables.some(d => /payment/i.test(d.text)),
    contradiction: result.contradictions.length > 0,
    brief: brief.includes('CONFIRMED FUNCTIONAL REQUIREMENTS') && brief.includes('CONFIRMED CONTEXT & CONSTRAINTS') && brief.includes('MISSING DECISIONS'),
    evidence: result.requirements.filter(r => r.status !== 'missing').every(r => test.text.includes(r.evidence))
  };
  const failed = test.expect.filter(key => !checks[key]);
  console.log(`${failed.length ? 'FAIL' : 'PASS'} — ${test.name}${failed.length ? ': ' + failed.join(', ') : ''}`);
  if (failed.length) failures++;
}
if (failures) process.exit(1);
console.log('All smoke tests passed. This does not replace browser and deployed-link acceptance testing.');

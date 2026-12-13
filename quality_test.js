// Regression tests derived from CODE STORM's four participant-run analysis exports.
// Run: node quality_test.js
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync(__dirname + '/app.js', 'utf8');
const purePart = source.slice(0, source.indexOf('// Core request-to-brief workflow'));
const context = { console, Math, Set, String, RegExp, Date };
vm.createContext(context);
vm.runInContext(purePart + `\nthis.api = { analyzeRequest, buildBrief, buildAcceptanceChecks, computeResolvedCoverage, getOpenAnalysisItems };`, context);
const api = context.api;
let failures = 0;
function check(name, ok, detail='') {
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${!ok && detail ? ': ' + detail : ''}`);
  if (!ok) failures++;
}
const requests = {
  consulting: 'We need a modern website for our consulting business. Visitors should be able to learn about our services, view our work and contact us. It should be mobile friendly and launched quickly. We also want an admin panel to update content.',
  mobile: 'Build a mobile app for college students to find campus events and register for them. Students should be able to create profiles and receive notifications. The app should be easy to use and secure. We need it ready before the next semester.',
  ecommerce: 'Build an e-commerce website for my clothing business. Customers should browse products, add items to a cart and place orders. We need online payments, order tracking and an admin dashboard to manage products. Make it modern and launch as soon as possible.',
  clinic: 'Build a clinic website where patients can view doctors and book appointments. The receptionist needs an admin dashboard to manage appointment slots. Patients should receive booking confirmation. It must be simple and secure. We want to launch in two months.'
};
const results = Object.fromEntries(Object.entries(requests).map(([k,v]) => [k, api.analyzeRequest(v)]));
for (const [name, a] of Object.entries(results)) {
  const invalid = a.requirements.filter(r => r.status !== 'missing' && !requests[name].includes(r.evidence));
  check(`${name}: every evidence quotation is an exact source substring`, invalid.length === 0, JSON.stringify(invalid));
  check(`${name}: no duplicate clarification questions`, new Set(a.questions.map(q => q.text.toLowerCase())).size === a.questions.length);
}
const consulting = results.consulting;
check('consulting: website for business is confirmed independently of "modern"', consulting.requirements.some(r => r.status === 'confirmed' && /website for our consulting business/i.test(r.evidence)) && consulting.requirements.some(r => r.status === 'unclear' && r.evidence.toLowerCase() === 'modern'));
check('consulting: mobile-friendly is a confirmed explicit requirement', consulting.requirements.some(r => r.status === 'confirmed' && r.title === 'Mobile-friendly layout'));
check('consulting: content admin panel is one coherent deliverable', consulting.deliverables.some(d => d.text === 'Content management panel') && !consulting.deliverables.some(d => ['Administrative dashboard','Content management'].includes(d.text)));
const mobile = results.mobile;
check('mobile: campus event discovery is extracted', mobile.deliverables.some(d => d.text === 'Campus event discovery'));
check('mobile: event registration is extracted', mobile.deliverables.some(d => d.text === 'Event registration'));
check('mobile: profile creation and notification are extracted', mobile.deliverables.some(d => /profiles/.test(d.text)) && mobile.deliverables.some(d => /notification/i.test(d.text)));
const ecommerce = results.ecommerce;
check('e-commerce: one website deliverable only', ecommerce.deliverables.filter(d => /website/i.test(d.text)).length === 1);
check('e-commerce: nested "soon" is not duplicated as vague term', ecommerce.vagueFound.filter(v => v.term === 'soon').length === 0 && ecommerce.vagueFound.some(v => v.term === 'as soon as possible'));
check('e-commerce: launch clarification is asked once', ecommerce.questions.filter(q => /exact calendar date is the target launch/i.test(q.text)).length === 1);
const clinic = results.clinic;
check('clinic: target users are not incorrectly marked missing', !clinic.missing.some(m => m.key === 'target'));
check('clinic: receptionist dashboard quotation is complete and exact', clinic.requirements.some(r => r.title === 'Receptionist appointment-slot dashboard' && r.evidence === 'admin dashboard to manage appointment slots'));
check('clinic: two-month timeframe is preserved but exact calendar date remains open', clinic.requirements.some(r => r.title === 'Stated delivery timeframe' && r.status === 'confirmed') && clinic.missing.some(m => m.key === 'deadline'));
check('clinic: no QA case is generated for a timeline constraint', !api.buildAcceptanceChecks(clinic).some(q => /timeframe|launch/i.test(q.requirement)));
check('clinic: receptionist QA check is specific to slot management', api.buildAcceptanceChecks(clinic).some(q => /Receptionist appointment-slot dashboard/.test(q.requirement) && /create or update appointment-slot availability/i.test(q.criterion)));

check('clinic: appointment-slot dashboard is one coherent checklist deliverable', clinic.deliverables.some(d=>d.text==='Receptionist appointment-slot dashboard') && !clinic.deliverables.some(d=>['Administrative dashboard','Appointment-slot management'].includes(d.text)));
check('e-commerce: product dashboard is labelled as a product-management deliverable', ecommerce.deliverables.some(d=>d.text==='Product management dashboard') && !ecommerce.deliverables.some(d=>d.text==='Administrative dashboard'));

check('clinic: irrelevant product-catalogue deliverable is absent', !clinic.deliverables.some(d => /catalogue|shopping cart|product catalogue/i.test(d.text)));
check('all four domains expose named user groups as context', ['consulting','mobile','ecommerce','clinic'].every(k => results[k].requirements.some(r => r.type==='context')));
check('named user-group context does not become an invented QA test', ['consulting','mobile','ecommerce','clinic'].every(k => api.buildAcceptanceChecks(results[k]).every(q => !q.requirement.startsWith('Named user group:'))));

const mobileTime = mobile.requirements.filter(r => /delivery timeframe|next semester/i.test(r.title + ' ' + r.evidence));
check('mobile: next-semester timeframe is not double-classified as vague', mobileTime.some(r => r.title === 'Stated delivery timeframe' && r.status === 'confirmed') && !mobile.requirements.some(r => r.status === 'unclear' && /next semester/i.test(r.evidence)));
check('mobile: exact calendar-date clarification is generated for next semester', mobile.questions.some(q => /what date does the next semester begin/i.test(q.text)));
check('clinic: role question mentions only clinic-relevant roles', clinic.questions.some(q => /patient and receptionist accounts/i.test(q.text)) && !clinic.questions.some(q => /students|customers/i.test(q.text)));
check('e-commerce: role question is commerce-specific', ecommerce.questions.some(q => /customer accounts/i.test(q.text)) && !ecommerce.questions.some(q => /patients|receptionists|students/i.test(q.text)));
check('consulting: content ownership question is website-specific', consulting.questions.some(q => /service descriptions, portfolio examples and website copy/i.test(q.text)));
check('campus: content ownership question is event-specific', mobile.questions.some(q => /campus event listings, event details/i.test(q.text)));
check('each domain gets a context-specific integration question', ['clinic','commerce','campus','consulting'].every(domain => {
  const a=results[domain==='commerce'?'ecommerce':domain==='campus'?'mobile':domain==='consulting'?'consulting':'clinic'];
  return a.questions.some(q => /connect|provider|service|system/i.test(q.text));
}));
check('mobile: stated timeframe appears once as a confirmed constraint', mobile.requirements.filter(r => r.title === 'Stated delivery timeframe' && r.type === 'constraint').length === 1);
const clinicBriefV8 = api.buildBrief(clinic);
const clinicFunctionalSection = clinicBriefV8.split('2. CONFIRMED CONTEXT & CONSTRAINTS')[0];
const clinicContextSection = clinicBriefV8.split('2. CONFIRMED CONTEXT & CONSTRAINTS')[1].split('3. UNCLEAR WORDING')[0];
check('clinic brief keeps functional requirements separate from context', clinicFunctionalSection.includes('Clinic website') && !clinicFunctionalSection.includes('Named user group') && !clinicFunctionalSection.includes('Stated delivery timeframe'));
check('clinic brief preserves patients, receptionist and relative timeframe under context/constraints', clinicContextSection.includes('Named user group: patients') && clinicContextSection.includes('Named user group: receptionist') && clinicContextSection.includes('Stated delivery timeframe'));
const ecommerceBriefV8 = api.buildBrief(ecommerce);
const ecommerceContextSection = ecommerceBriefV8.split('2. CONFIRMED CONTEXT & CONSTRAINTS')[1].split('3. UNCLEAR WORDING')[0];
check('e-commerce brief lists customers as user-group context, not a functional requirement', ecommerceContextSection.includes('Named user group: customers') && !ecommerceBriefV8.split('2. CONFIRMED CONTEXT & CONSTRAINTS')[0].includes('Named user group: customers'));
check('clinic: website QA check is clinic-specific', api.buildAcceptanceChecks(clinic).some(q => q.requirement === 'Clinic website' && /patient.*doctor directory.*appointment-booking/i.test(q.criterion)));
check('consulting: business website QA check is consulting-specific', api.buildAcceptanceChecks(consulting).some(q => q.requirement === 'Business website' && /services, portfolio and contact entry points/i.test(q.criterion)));
check('mobile: mobile app QA check names event discovery and registration', api.buildAcceptanceChecks(mobile).some(q => q.requirement === 'Mobile application' && /campus-event discovery and registration/i.test(q.criterion)));
check('e-commerce: e-commerce QA check covers key requested flows without live charge', api.buildAcceptanceChecks(ecommerce).some(q => q.requirement === 'E-commerce website' && /catalogue, cart, order, payment and tracking/i.test(q.criterion) && /never use a live charge/i.test(q.criterion)));

const exactDeadline = api.analyzeRequest('Build a website for customers. Launch by 30 March 2027.');
check('an exact calendar deadline avoids a false missing-date question', !exactDeadline.missing.some(m => m.key==='deadline'));

check('coverage: 8 confirmed + 2 unclear + 6 missing yields a transparent 50% resolved share', api.computeResolvedCoverage(8,0,2,6) === 50);
check('coverage: one client-confirmed decision increases resolved share', api.computeResolvedCoverage(8,1,2,5) === 56);

const manuallyMissingClinic = {...clinic, requirements: clinic.requirements.map((r,i)=>i===0?{...r,status:'missing'}:r), clientDecisions:[]};
check('manual status: a requirement changed to Needs decision remains visible as an open item', api.getOpenAnalysisItems(manuallyMissingClinic).some(r=>r.title===clinic.requirements[0].title));
check('manual status: missing requirement is included in the exported brief open-decisions section', /Clinic website: TO BE CONFIRMED/.test(api.buildBrief(manuallyMissingClinic)));


// Regression guard for V5's missing-decision title contract bug.
for (const [name, a] of Object.entries(results)) {
  const invalidGaps = a.missing.filter(g => !String(g.title || '').trim() || String(g.title).toLowerCase() === 'undefined');
  check(`${name}: every missing decision has a display title`, invalidGaps.length === 0, JSON.stringify(invalidGaps));
  check(`${name}: exported brief contains no undefined placeholders`, !/\bundefined\b/i.test(api.buildBrief(a)));
  check(`${name}: clarification question sources are populated`, a.questions.every(q => typeof q.source === 'string' && q.source.trim() && q.source.toLowerCase() !== 'undefined'));
  check(`${name}: all open analysis items have usable titles`, api.getOpenAnalysisItems(a).every(g => typeof g.title === 'string' && g.title.trim() && g.title.toLowerCase() !== 'undefined'));
}


if (failures) process.exit(1);
console.log('All domain-analysis regression tests passed. Browser and public deployment checks remain separate.');

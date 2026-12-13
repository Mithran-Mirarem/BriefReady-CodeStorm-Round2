'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = __dirname;
const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const purePart = source.slice(0, source.indexOf('// Core request-to-brief workflow'));
const context = { console, Math, Set, String, RegExp, Date };
vm.createContext(context);
vm.runInContext(purePart + '\nthis.api = { analyzeRequest, buildBrief };', context);
const samples = [
  ['01_Consulting_Website_Brief.txt', 'We need a modern website for our consulting business. Visitors should be able to learn about our services, view our work and contact us. It should be mobile friendly and launched quickly. We also want an admin panel to update content.'],
  ['02_College_Event_App_Brief.txt', 'Build a mobile app for college students to find campus events and register for them. Students should be able to create profiles and receive notifications. The app should be easy to use and secure. We need it ready before the next semester.'],
  ['03_Clothing_Ecommerce_Brief.txt', 'Build an e-commerce website for my clothing business. Customers should browse products, add items to a cart and place orders. We need online payments, order tracking and an admin dashboard to manage products. Make it modern and launch as soon as possible.'],
  ['04_Clinic_Booking_Brief.txt', 'Build a clinic website where patients can view doctors and book appointments. The receptionist needs an admin dashboard to manage appointment slots. Patients should receive booking confirmation. It must be simple and secure. We want to launch in two months.']
];
for (const [name, request] of samples) {
  const analysis = context.api.analyzeRequest(request);
  const brief = context.api.buildBrief(analysis);
  if (/\bundefined\b/i.test(brief)) throw new Error(`Undefined placeholder in ${name}`);
  fs.writeFileSync(path.join(root, 'sample_outputs', name), brief + '\n', 'utf8');
  console.log(`Generated ${name}: ${analysis.requirements.length} requirements, ${analysis.missing.length} missing decisions, ${analysis.questions.length} questions`);
}

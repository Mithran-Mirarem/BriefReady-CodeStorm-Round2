// Unit tests for CODE STORM's three Round 1 improvement commitments.
// Run: node feature_test.js
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync(__dirname + '/app.js', 'utf8');
const purePart = source.slice(0, source.indexOf('// Core request-to-brief workflow'));
const context = { console, Math, Set, String, RegExp, Date };
vm.createContext(context);
vm.runInContext(purePart + `\nthis.api = { analyzeRequest, detectReplyConflicts, mapClientReply, compareScopeVersions, buildAcceptanceChecks, buildBrief, reconcileAcceptanceChecks, getUnresolvedQaItems, isScopeDiffCurrent };`, context);
const api = context.api;
let failures = 0;
function check(name, condition, detail='') {
  console.log(`${condition ? 'PASS' : 'FAIL'} — ${name}${!condition && detail ? ': ' + detail : ''}`);
  if (!condition) failures++;
}

// 1. Client Reply Loop & Conflict Resolver
const analysis = api.analyzeRequest('Build a modern clinic website for patients. Patients can book appointments.');
vm.runInContext(`currentAnalysis = analyzeRequest('Build a modern clinic website for patients. Patients can book appointments.')`, context);
const mapped = api.mapClientReply('The launch deadline is 30 March 2027.', 'deadline');
check('client reply maps to selected open decision', mapped.length === 1 && mapped[0].gapKey === 'deadline');
const conflicts = api.detectReplyConflicts('platform', 'We also need a native Android app.', 'The first release is a website only.', []);
check('platform conflict is flagged before confirmation', conflicts.length > 0);
const paymentConflicts = api.detectReplyConflicts('integrations', 'Online payment is required.', 'Payment is not required in the first release.', []);
check('payment scope conflict is flagged', paymentConflicts.length > 0);
vm.runInContext(`currentAnalysis = analyzeRequest('Build a website only for customers. Customers can browse products.')`, context);
const mappedConflict = api.mapClientReply('We also need a native Android app for the first release.', 'platform');
check('reply loop creates a blocked proposal when it conflicts with the request', mappedConflict.length === 1 && mappedConflict[0].conflicts.length > 0 && mappedConflict[0].conflictReviewed === false);

// 2. Scope Version Diff & Change Impact
const diff = api.compareScopeVersions(
  'Build a website for customers. Launch by 30 March 2027. Customers can browse products.',
  'Build a website for customers. Launch by 30 April 2027. Customers can browse products. Add an admin dashboard.'
);
check('version diff detects added scope', diff.added >= 1);
check('version diff detects modified scope', diff.modified >= 1);
const removalDiff = api.compareScopeVersions('Website includes payment workflow. The admin dashboard allows reports.', 'Website includes payment workflow.');
check('version diff detects removed scope', removalDiff.removed >= 1);
check('version diff attaches impact areas', diff.changes.every(c => Array.isArray(c.impacts) && c.impacts.length));
check('version diff links impact to deliverables and decisions', diff.changes.every(c => Array.isArray(c.impactedDeliverables) && Array.isArray(c.linkedDecisionKeys)));
const crossDomainDiff=api.compareScopeVersions('Build an e-commerce website for my clothing business. Customers should browse products and place orders. We need online payments and order tracking.','Build a clinic website where patients can view doctors and book appointments. The receptionist needs an admin dashboard to manage appointment slots.');
check('scope diff blocks unrelated e-commerce-to-clinic project comparisons', crossDomainDiff.blocked===true && crossDomainDiff.added===0 && crossDomainDiff.removed===0 && crossDomainDiff.changes.length===0);

// 3. Acceptance Criteria & QA Pack
const qaAnalysis = api.analyzeRequest('Customers can browse products and place orders. Make the checkout modern and simple.');
const checks = api.buildAcceptanceChecks(qaAnalysis);
check('QA checks are generated from confirmed requirements', checks.length > 0);
check('each QA check retains source requirement evidence', checks.every(c => c.evidence && qaAnalysis.requirements.some(r => r.id === c.requirementId)));
check('unconfirmed requirements are excluded from QA checks', checks.every(c => qaAnalysis.requirements.find(r => r.id === c.requirementId).status === 'confirmed'));


// 4. Browser findings from the user's V6 acceptance run.
vm.runInContext(`currentAnalysis = analyzeRequest('Build an e-commerce website for my clothing business. Customers should browse products and place orders. We need online payments.')`, context);
const paymentReply = api.mapClientReply('Online payments are not required\nfor the first release.', 'auto');
check('reply mapping keeps a line-wrapped sentence intact', paymentReply.length === 1 && /Online payments are not required for the first release/i.test(paymentReply[0].answer));
check('plural payment negation maps to integrations', paymentReply.length === 1 && paymentReply[0].gapKey === 'integrations');
check('payment negation against original online-payment scope is flagged', paymentReply.length === 1 && paymentReply[0].conflicts.some(c => /payment scope/i.test(c)));
check('reply mapping creates a proposal but never auto-confirms it', paymentReply.length === 1 && paymentReply[0].state === 'proposed');
const paymentDecisionAnalysis = api.analyzeRequest('Build an e-commerce website for my clothing business. Customers should browse products, add items to a cart and place orders. We need online payments, order tracking and an admin dashboard to manage products.');
const staleQa=[...api.buildAcceptanceChecks(paymentDecisionAnalysis)];
staleQa[0].criterion='Reviewer-edited criterion retained';staleQa[0].approved=true;staleQa[0].result='Passed';
paymentDecisionAnalysis.clientDecisions=[{gapKey:'integrations',gapTitle:'External integrations and providers',answer:'Online payments are not required for the first release.',state:'client-confirmed',resolutionNote:'The client confirmed that payments are deferred.'}];
const paymentDecisionQa=api.buildAcceptanceChecks(paymentDecisionAnalysis);
const paymentDecisionBrief=api.buildBrief(paymentDecisionAnalysis);
check('client-reported payment exclusion is removed from active functional requirements', !paymentDecisionBrief.split('2. CONFIRMED CONTEXT & CONSTRAINTS')[0].includes('Online payment workflow'));
check('superseded payment deliverable remains traceable but excluded from active checklist', paymentDecisionBrief.includes('Online payment workflow: excluded from the current release') && !paymentDecisionBrief.split('7. ORIGINAL SCOPE ITEMS SUPERSEDED')[0].split('6. DELIVERABLES CHECKLIST')[1].includes('Online payment workflow'));
check('client-confirmed payment exclusion removes the standalone payment QA check', !paymentDecisionQa.some(q=>/online payment workflow/i.test(q.requirement)));
check('client-confirmed payment exclusion updates the e-commerce website QA scope', paymentDecisionQa.some(q=>/e-commerce website/i.test(q.requirement)&&/catalogue, cart, order and tracking workflows/i.test(q.criterion)));
const refreshedQa=api.reconcileAcceptanceChecks(paymentDecisionAnalysis,staleQa);
check('existing QA pack is refreshed after client scope exclusion',!refreshedQa.some(q=>/online payment workflow/i.test(q.requirement)));
check('QA edits and test results for unaffected requirements are preserved',refreshedQa.some(q=>q.criterion==='Reviewer-edited criterion retained'&&q.approved===true&&q.result==='Passed'));

vm.runInContext(`currentAnalysis = analyzeRequest('Build a clinic website where patients can view doctors and book appointments. The receptionist needs an admin dashboard to manage appointment slots. Patients should receive booking confirmation. It must be simple and secure. We want to launch in two months.')`, context);
const genericClinicReply = api.mapClientReply('Build a clinic website.\nPatients can view doctors and book appointments.\nReceptionists can manage appointment slots.', 'auto');
check('generic clinic restatement is not falsely mapped to platform', genericClinicReply[0]?.gapKey === null && genericClinicReply[0]?.state === 'unmapped');
check('generic clinic restatement is never marked client-confirmed', genericClinicReply.every(p => p.state !== 'client-confirmed'));
const clinicRewriteDiff = api.compareScopeVersions(
  'Build a clinic website where patients can view doctors and book appointments. The receptionist needs an admin dashboard to manage appointment slots. Patients should receive booking confirmation. It must be simple and secure. We want to launch in two months.',
  'Build a clinic website.\nPatients can view doctors and book appointments.\nReceptionists can manage appointment slots.\nPatients should receive SMS booking confirmations.'
);
check('scope diff ignores a sentence split that preserves the same requirements', !clinicRewriteDiff.changes.some(c => /Build a clinic website where patients/.test(c.before || '') && c.type !== 'modified') && !clinicRewriteDiff.changes.some(c => c.after === 'Build a clinic website.'));
check('scope diff recognises receptionist dashboard wording as one modification', clinicRewriteDiff.changes.some(c => c.type === 'modified' && /receptionist/i.test(c.before || '') && /receptionist/i.test(c.after || '')));
check('scope diff recognises SMS booking confirmation as a modification', clinicRewriteDiff.changes.some(c => c.type === 'modified' && /booking confirmation/i.test(c.before || '') && /SMS/i.test(c.after || '')));
check('scope diff retains only the two genuinely removed statements', clinicRewriteDiff.added === 0 && clinicRewriteDiff.removed === 2 && clinicRewriteDiff.modified === 2);


// 5. V9.1 state-consistency and stale-comparison guards.
const unresolvedFixture = api.analyzeRequest('Build a clinic website where patients can view doctors and book appointments.');
unresolvedFixture.clientDecisions = [{gapKey:'auth',gapTitle:'Accounts and permissions',answer:'Patient accounts are not required.',state:'client-confirmed'}];
const unresolvedQaItems = api.getUnresolvedQaItems(unresolvedFixture);
check('QA TBD list removes a client-confirmed decision but keeps other unanswered decisions', !unresolvedQaItems.some(x=>x.key==='auth') && unresolvedQaItems.some(x=>x.key==='budget'));

const editableQaAnalysis = api.analyzeRequest('Build an e-commerce website for my clothing business. Customers should browse products, add items to a cart and place orders. We need online payments, order tracking and an admin dashboard to manage products.');
const editableQaBefore = api.buildAcceptanceChecks(editableQaAnalysis);
const unaffectedQa = editableQaBefore.find(x=>/Product catalogue browsing/i.test(x.requirement));
if (unaffectedQa) { unaffectedQa.criterion='Reviewer-edited catalogue check'; unaffectedQa.result='Passed'; unaffectedQa.approved=true; }
const paymentReq = editableQaAnalysis.requirements.find(r=>r.title==='Online payment workflow');
const demotedAnalysis = {...editableQaAnalysis,requirements:editableQaAnalysis.requirements.map(r=>r.id===paymentReq?.id?{...r,status:'unclear'}:r)};
const editableQaAfter = api.reconcileAcceptanceChecks(demotedAnalysis,editableQaBefore);
check('manual status change removes a now-unconfirmed requirement from an existing QA pack', !editableQaAfter.some(x=>x.requirement==='Online payment workflow'));
check('manual status change preserves unaffected QA edits, review state and test result', editableQaAfter.some(x=>x.requirement==='Product catalogue browsing'&&x.criterion==='Reviewer-edited catalogue check'&&x.result==='Passed'&&x.approved===true));

const comparedRevision = api.compareScopeVersions(
  'Build an e-commerce website for my clothing business. Customers should browse products and place orders.',
  'Build an e-commerce website for my clothing business. Customers should browse products and place orders. Add SMS order updates.'
);
check('scope promotion guard accepts only the exact revision that was compared', api.isScopeDiffCurrent(comparedRevision,comparedRevision.revisedText) && !api.isScopeDiffCurrent(comparedRevision,comparedRevision.revisedText+' Add a clinic portal.'));
check('same-domain e-commerce revisions remain comparable after the stale-diff guard', comparedRevision.blocked!==true && comparedRevision.added>=1);

if (failures) process.exit(1);
console.log('All new feature tests passed. Browser interaction and manual acceptance testing are still required.');

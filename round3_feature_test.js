// Round 3 regression suite for the three committed improvements.
// Run: node round3_feature_test.js
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync(__dirname + '/app.js', 'utf8');
const purePart = source.slice(0, source.indexOf('// Core request-to-brief workflow'));
const context = { console, Math, Set, String, RegExp, Date };
vm.createContext(context);
vm.runInContext(purePart + `\nthis.api = { analyzeRequest, splitReplySegments, validateReplySegment, validateReplyTopic, validateScopeRevision, mapClientReply, recordClientDecision, compareScopeVersions, buildAcceptanceChecks, calculateQaCoverage, buildQAPackText, reconcileAcceptanceChecks };`, context);
const api = context.api;
let passed = 0, failed = 0;
function check(name, ok, detail='') {
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${!ok && detail ? ': ' + detail : ''}`);
  if (ok) passed++; else failed++;
}

// Improvement 1: multi-part reply parsing, mapping, review gate, and decision audit.
const original = 'Build a clinic website. Patients should be able to book appointments. The first release should be a website only.';
const analysis = api.analyzeRequest(original);
vm.runInContext(`currentAnalysis = analyzeRequest(${JSON.stringify(original)})`, context);
const reply = 'The first release should be a responsive website only; No login is required; The launch date is 30 March 2027.';
const segments = api.splitReplySegments(reply);
check('multi-answer client message is split into separate decision statements', segments.length === 3, JSON.stringify(segments));
const proposals = api.mapClientReply(reply, 'auto');
check('three answer statements map to platform, authentication and deadline', proposals.length === 3 && proposals.map(p=>p.gapKey).join(',') === 'platform,auth,deadline', proposals.map(p=>p.gapKey).join(','));
check('each proposal retains the original pasted reply and a batch identifier', proposals.every(p=>p.sourceReply===reply && p.batchId));
const firstDecision = api.recordClientDecision(analysis, proposals[0], '2026-12-19T09:00:00.000Z');
check('mapped reply requires and records an explicit reviewer confirmation', firstDecision.ok && analysis.clientDecisions.length===1 && proposals[0].state==='client-confirmed');
const revisedProposal = {...proposals[0], id:'manual-second-answer', answer:'The first release is a browser-based web application only.', state:'proposed'};
const revisionDecision = api.recordClientDecision(analysis, revisedProposal, '2026-12-19T09:05:00.000Z');
check('replacing a confirmed decision preserves prior value in the audit trail', revisionDecision.ok && analysis.decisionHistory.length===2 && analysis.decisionHistory[1].action==='updated' && analysis.decisionHistory[1].previousAnswer===proposals[0].answer);
const blocked = api.recordClientDecision(analysis, {...proposals[1], conflicts:['Test conflict'], conflictReviewed:false, resolutionNote:''});
check('conflicting reply cannot be confirmed without written review', !blocked.ok && blocked.blocked);
const reviewed = api.recordClientDecision(analysis, {...proposals[1], conflicts:['Test conflict'], conflictReviewed:true, resolutionNote:'Client clarified the final access model.'});
check('conflicting reply can be recorded after written human review', reviewed.ok);

// Round 3 hardening: reject obvious opaque/gibberish input before mapping or confirmation.
const junkReply='yr6t2oejpihifh';
const junkProposals=api.mapClientReply(junkReply,'platform');
check('gibberish reply remains unmapped even when a manual decision is selected', junkProposals.length===1 && junkProposals[0].state==='unmapped' && !junkProposals[0].gapKey);
const forcedJunk=api.recordClientDecision(analysis,{gapKey:'platform',answer:junkReply,state:'proposed',conflicts:[]});
check('decision confirmation independently rejects a manually forced gibberish answer', !forcedJunk.ok);
check('short meaningful reply such as website only remains valid', api.validateReplySegment('Website only').ok);
const offTopicManual=api.mapClientReply('code encoders','target');
check('off-topic phrase cannot be manually mapped to target users and roles', offTopicManual.length===1 && offTopicManual[0].state==='unmapped' && !offTopicManual[0].gapKey);
const forcedOffTopic=api.recordClientDecision(analysis,{gapKey:'target',answer:'code encoders',state:'proposed',conflicts:[]});
check('decision confirmation independently rejects an answer unrelated to its selected decision', !forcedOffTopic.ok && /does not appear to answer/i.test(forcedOffTopic.reason));
check('valid concise platform answer passes topic relevance', api.validateReplyTopic('platform','Website only').ok);

// Improvement 2: synonym-normalised matching and explainable change links.
const base = 'The receptionist can manage appointment bookings on the clinic website.';
const revised = 'The receptionist can schedule reservations through the clinic web application.';
const diff = api.compareScopeVersions(base, revised);
check('scope diff recognises controlled synonyms as a related modification', diff.modified===1 && diff.changes[0].type==='modified');
check('modified scope match exposes its method and explanation', Boolean(diff.changes[0].matchMethod && diff.changes[0].matchReason && diff.changes[0].similarity>0));
check('change record links related decision categories and impact areas', diff.changes[0].linkedDecisionKeys.includes('platform') || diff.changes[0].linkedDecisionKeys.includes('integrations') || diff.changes[0].impacts.length>0);
const unrelated = api.compareScopeVersions(base, 'Build an e-commerce website for selling clothing and processing orders.');
check('cross-domain project replacement remains blocked', unrelated.blocked===true);
const polarityDiff = api.compareScopeVersions('The first release must not include online payments.', 'The first release must include online payments.');
check('scope comparison preserves negation so inclusion and exclusion remain distinguishable', polarityDiff.modified===1 && polarityDiff.changes[0].similarity<1);
const junkRevision='ljehnkohfhejf';
const junkDiff=api.compareScopeVersions(base,junkRevision);
check('gibberish scope revision is blocked before any misleading change summary is created', junkDiff.blocked===true && junkDiff.validationBlocked===true && junkDiff.added===0 && junkDiff.removed===0 && junkDiff.modified===0 && junkDiff.changes.length===0);
const mixedNoise='code encoders ok no ok no ahuiefhi3jfh';
const mixedNoiseDiff=api.compareScopeVersions(base,mixedNoise);
check('mixed natural words plus an embedded random alphanumeric token are blocked', mixedNoiseDiff.blocked===true && mixedNoiseDiff.validationBlocked===true && mixedNoiseDiff.changes.length===0);
const fillerNoiseDiff=api.compareScopeVersions(base,'code encoders ok no ok no');
check('repeated low-information filler words are blocked as a scope revision', fillerNoiseDiff.blocked===true && fillerNoiseDiff.validationBlocked===true && fillerNoiseDiff.changes.length===0);
check('a substantive revised project scope remains eligible for comparison', api.validateScopeRevision('The clinic website will include patient registration, online appointment booking and receptionist schedule management.').ok);

// Improvement 3: positive, negative and edge scenarios with traceable coverage metrics.
const qaAnalysis = api.analyzeRequest('Build a clinic website. Patients should be able to book appointments. The receptionist must manage appointment slots.');
const qa = api.buildAcceptanceChecks(qaAnalysis);
const eligible = qaAnalysis.requirements.filter(r=>r.status==='confirmed' && !['constraint','quality','context'].includes(r.type));
check('each confirmed functional requirement gets three scenario types', qa.length===eligible.length*3 && qa.every(q=>['positive','negative','edge'].includes(q.scenarioType)));
check('all QA scenarios retain exact source requirement and evidence links', qa.every(q=>eligible.some(r=>r.id===q.requirementId && r.evidence===q.evidence)));
const metrics=api.calculateQaCoverage(qaAnalysis,qa);
check('coverage metrics distinguish completed scenario sets from test execution', metrics.coverage===100 && metrics.expected===qa.length && metrics.notTested===qa.length && metrics.executed===0);
const updated=[...qa];
if(updated[0]){updated[0].result='Passed';updated[0].approved=true;updated[0].criterion='Reviewer-edited scenario';}
const reconciled=api.reconcileAcceptanceChecks(qaAnalysis,updated);
check('regeneration preserves reviewer edits and results by requirement and scenario type', reconciled.some(q=>q.scenarioType===updated[0].scenarioType && q.criterion==='Reviewer-edited scenario' && q.result==='Passed' && q.approved));

// V10.2: make negative/edge QA suggestions specific to the actual requirement and keep exports in parity with the UI.
const clinicQaAnalysis = api.analyzeRequest('Build a clinic website where patients can view doctors and book appointments. The receptionist needs an admin dashboard to manage appointment slots. Patients should receive booking confirmation. It must be simple and secure. We want to launch in two months.');
const clinicChecks = api.buildAcceptanceChecks(clinicQaAnalysis);
const doctorNegative = clinicChecks.find(q=>q.requirement==='Doctor directory' && q.scenarioType==='negative');
const bookingEdge = clinicChecks.find(q=>q.requirement==='Appointment booking' && q.scenarioType==='edge');
check('clinic QA negative scenario is specific to missing doctor data and avoids fabricated records', Boolean(doctorNegative && /empty doctor directory|missing a field|must not invent/i.test(doctorNegative.criterion)));
check('appointment booking edge scenario covers final-slot and duplicate-submit behaviour', Boolean(bookingEdge && /final available slot|double-booked|duplicate appointments/i.test(bookingEdge.criterion)));
const exportStates = clinicChecks.map((q,i)=>({...q,result:i===0||i===3?'Passed':i===1?'Failed':'Not tested',approved:i===0||i===1}));
const exportText = api.buildQAPackText(clinicQaAnalysis, exportStates);
check('QA export summary reflects the same 2-pass, 1-fail, 12-not-tested state as the interface', /Execution: 3 executed; 2 passed; 1 failed; 12 not tested\./.test(exportText) && /Pass rate of executed checks: 67%/.test(exportText));
check('QA export includes individual current reviewer results and notes', /Test result: Failed/.test(exportText) && /Human reviewed: Yes/.test(exportText) && /Test result: Not tested/.test(exportText));

console.log(`\nRound 3 feature tests: ${passed} passed, ${failed} failed.`);
if(failed) process.exit(1);

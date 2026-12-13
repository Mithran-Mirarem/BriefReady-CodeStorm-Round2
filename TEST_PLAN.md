# BriefReady Round 2 — Acceptance and regression test plan

Run locally using `START_LOCAL.bat`. Test the deployed public link separately in a private/incognito window before submission.

## A. Four real request scenarios

Use these request scenarios exactly, or click the matching built-in samples.

### A1 — Consulting business website

```text
We need a modern website for our consulting business. Visitors should be able to learn about our services, view our work and contact us. It should be mobile friendly and launched quickly. We also want an admin panel to update content.
```

Expected: business website, service information, portfolio, contact workflow, mobile-friendly layout and content management panel are Confirmed. `modern` and `quickly` are Unclear. Do not ask who the target audience is as a missing item when visitors are explicitly named. Keep content ownership, permissions, providers, exact date, budget and acceptance criteria open.

### A2 — College event mobile app

```text
Build a mobile app for college students to find campus events and register for them. Students should be able to create profiles and receive notifications. The app should be easy to use and secure. We need it ready before the next semester.
```

Expected: mobile app, campus event discovery, event registration, user profiles, notifications and college students are recognised. `easy to use` and `secure` need clarification. The phrase `ready before the next semester` is retained once as a stated relative timeframe, not as an unclear adjective; the exact calendar deadline remains a separate missing decision. The deadline question should ask when the next semester begins and the latest acceptable readiness date.

### A3 — Clothing e-commerce website

```text
Build an e-commerce website for my clothing business. Customers should browse products, add items to a cart and place orders. We need online payments, order tracking and an admin dashboard to manage products. Make it modern and launch as soon as possible.
```

Expected: e-commerce website, product browsing, cart, order placement, payment, order tracking and one Product management dashboard deliverable. `modern` and `as soon as possible` are Unclear. Do not produce duplicate website/dashboard deliverables or duplicate questions for `soon`. Role, content and integration questions should mention customers, products, payments and shipping only.

### A4 — Clinic appointment website

```text
Build a clinic website where patients can view doctors and book appointments. The receptionist needs an admin dashboard to manage appointment slots. Patients should receive booking confirmation. It must be simple and secure. We want to launch in two months.
```

Expected: clinic website, doctor directory, appointment booking, booking confirmation, one Receptionist appointment-slot dashboard deliverable and named patient/receptionist groups. `simple` and `secure` are Unclear. `two months` is a stated relative timeframe; the exact calendar date remains open. Admin evidence must be the exact source phrase `admin dashboard to manage appointment slots`. Questions must not mention students, customers or unrelated product/event data.

## B. Summary metric sanity check

For the clinic or commerce example, 8 confirmed + 2 unclear + 6 missing items should display 50% Resolved coverage. If one missing item becomes client-confirmed, the measure should increase to 56%. The UI must describe this as a share of detected items, not a project approval score.

## C. Organiser-required core workflow

1. Paste a request and analyse it.
2. Confirm original wording remains visible.
3. Check Confirmed / Unclear / Missing classifications.
4. Verify every evidence quotation exactly appears in the request.
5. Check domain-appropriate deliverables and prioritised questions. For clinic, commerce, campus and consulting scenarios, role/content/integration questions must be tailored to the domain and must not list unrelated roles or data types.
6. Edit the brief, copy it and export it as TXT.
7. Ensure no missing information is invented as confirmed scope.

## D. Round 1 improvement 1 — Client Reply Loop & Conflict Resolver

1. Analyse: `Build a website only for customers. Customers can browse products.`
2. Select `Platform and devices` in the reply mapping dropdown.
3. Paste: `We also need a native Android app for the first release.`
4. Map the reply. A conflict warning should appear.
5. Try to confirm before review; confirmation must be disabled.
6. Click `I reviewed this with the client`; confirm only in the simulation after marking it reviewed.
7. Inspect the brief. Client reply provenance must remain separate from original request evidence.
8. Test a non-conflicting deadline answer.

## E. Round 1 improvement 2 — Scope Version Diff & Change Impact

1. Analyse and save a baseline.
2. Paste a revised request that adds an admin dashboard, removes online payments or changes a launch date.
3. Compare versions.
4. Confirm output includes ADDED / REMOVED / MODIFIED items where supported by text changes.
5. Inspect suggested impact areas and linked deliverables.
6. Promote the revised request and confirm it becomes the active baseline.

## F. Round 1 improvement 3 — Acceptance Criteria & QA Pack

1. Analyse one of the four domain-specific requests.
2. Generate the QA pack.
3. Confirm each generated check links to a confirmed functional requirement and exact source evidence.
4. Confirm missing, unclear, context-only and timeline-constraint items do not become QA commitments.
5. Check clinic receptionist appointment-slot management, e-commerce product management, mobile event registration and consulting content management have relevant checks.
6. Edit a criterion, mark it reviewed and set Not tested / Passed / Failed.
7. Export the QA pack and inspect the downloaded TXT file.

## G. Reliability and security

- Fewer than 25 characters: validation message appears.
- More than 12,000 characters: the input limit prevents overflow.
- Script-like text: it must display as text and never execute.
- Reload: the current browser-local session resets (known limitation).
- Test desktop and 390px mobile widths; check horizontal overflow.
- Test copy/export actions in the actual browser.
- Test the published application, repository and PDF in a signed-out/incognito browser.

## Automated commands

```bash
node --check app.js
node smoke_test.js
node feature_test.js
node quality_test.js
```

Automated tests validate deterministic logic. They do not prove all browser interactions, public deployment availability, security certification or general semantic accuracy.


## V6 regression test — missing-decision titles

Run all suites with `RUN_TESTS.bat`. For each of the four supplied sample requests, verify that:
- the Missing Decisions cards show names such as “Accounts and permissions” rather than `undefined`;
- question headings show their category/source rather than `undefined`;
- the exported project brief names each missing decision; and
- there are no literal `undefined` placeholders in the exported TXT file.

The automated `quality_test.js` suite now includes four checks per domain for these behaviours. Browser visual verification remains a manual test.

## V7 regression cases from manual browser findings

### BR-V7-01 — Reply line wrapping
Paste `Online payments are not required` on one line and `for the first release.` on the next. Expected: one complete reply segment is retained.

### BR-V7-02 — Payment scope contradiction
Use an original request that explicitly requires online payments. Map the reply `Online payments are not required for the first release.` Expected: integrations decision proposal plus a payment-scope conflict warning. It must not auto-confirm.

### BR-V7-03 — Avoid keyword-only false mapping
Paste `Build a clinic website. Patients can view doctors and book appointments. Receptionists can manage appointment slots.` Expected: statements that do not answer an open decision remain `NEEDS MAPPING`; none is automatically recorded as client-confirmed.

### BR-V7-04 — Sentence reflow in scope diff
Baseline: `Build a clinic website where patients can view doctors and book appointments.`
Revision: `Build a clinic website. Patients can view doctors and book appointments.`
Expected: no added/removed/modified scope item for the sentence split alone.

### BR-V7-05 — Paraphrased requirement and actual changes
Use the clinic baseline and SMS-confirmation revision documented in `feature_test.js`. Expected: the receptionist-slot change and SMS confirmation change are classified as modifications; the removed vague quality statement and relative launch timeframe are removed; the split/reworded website sentence is not reported as scope churn.


## V8 brief classification check
For the clinic sample, confirm that functional features appear under `CONFIRMED FUNCTIONAL REQUIREMENTS`, while patients, receptionist and “launch in two months” appear under `CONFIRMED CONTEXT & CONSTRAINTS`. For the e-commerce sample, confirm that Customers appears under context rather than the functional list. Both categories must retain exact source quotations; only functional requirements should produce QA test suggestions.


## V9 release-blocking regressions from participant V8 screenshots

### BR-V9-01 — Conflict clarification evidence
1. Analyse the clothing e-commerce sample.
2. Paste `Online payments are not required for the first release.` and map the reply.
3. Confirm is disabled while the conflict is unreviewed.
4. Select `Record client clarification`.
5. Confirm remains disabled until a client clarification/review note of at least eight characters is entered.
6. Confirm the answer. The reply card and exported brief must retain the review note; original request evidence must remain unchanged.

### BR-V9-02 — Reconcile client-confirmed payment exclusion
1. Complete BR-V9-01 with the payment exclusion.
2. Verify `Online payment workflow` is labelled `SUPERSEDED BY CLIENT REPLY` in the evidence register.
3. Verify it is absent from the active deliverables checklist and active QA checks.
4. Verify the e-commerce website QA check no longer lists payment as a first-release workflow.
5. Export the brief and verify the original payment item is retained in the superseded-scope audit section.

### BR-V9-03 — Prevent unrelated project comparisons
1. Analyse and save an e-commerce baseline.
2. Paste the clinic sample as the revision and compare.
3. Expected: comparison is stopped with a different-project warning; no added/removed/modified counts are shown.
4. Try to promote the revision. Expected: promotion is blocked and the e-commerce baseline remains active.
5. Repeat with an e-commerce revision. Expected: normal same-domain comparison and promotion remain available.

### BR-V9-04 — Refresh an already-generated QA pack
1. Analyse the clothing e-commerce sample and generate the QA pack before mapping a client reply.
2. Edit one unaffected check and set its test result to Passed.
3. Complete BR-V9-01 and confirm that online payments are excluded from the first release.
4. Expected: the existing payment QA card disappears immediately without requiring manual regeneration; unaffected edits and results remain intact.


## V9.1 reliability regressions

### BR-V9.1-01 — Resolved decisions in QA TBD
1. Analyse a request with at least two missing decisions.
2. Confirm one decision through the Client Reply Loop.
3. Generate or refresh the QA pack.
4. Expected: the confirmed decision is not listed under Remaining — To Be Defined; unrelated open decisions remain listed.

### BR-V9.1-02 — Manual status change refreshes QA
1. Analyse a request and generate the QA pack.
2. Edit an unrelated QA criterion, mark it reviewed and set its result to Passed.
3. Change another linked requirement from Confirmed to Unclear / Needs decision.
4. Expected: its QA check disappears; the unrelated QA edit, review flag and Passed result remain intact.

### BR-V9.1-03 — Stale comparison cannot be promoted
1. Save a baseline and compare a same-domain revision.
2. Edit the revision text without comparing again.
3. Select Use revision as new baseline.
4. Expected: promotion is blocked and the UI asks for a fresh comparison.
5. Compare the edited text and promote it. Expected: promotion succeeds only when the compared and promoted text match.

### BR-V9.1-04 — Local-only preview and no remote font dependency
1. Start the project with `START_LOCAL.bat`.
2. Confirm the local app is available at `http://127.0.0.1:8000`.
3. In browser DevTools Network, verify the page does not request Google Fonts or an external AI/API service.

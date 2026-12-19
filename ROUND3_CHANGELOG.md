# Round 3 Changelog — BriefReady V10.3

Build window work recorded for the Round 3 final-build submission. This release continues the exact three improvements committed in Round 1 and Round 2; it does not introduce a new product direction.

## V10.3 final input-relevance and revision-quality hardening

- Added decision-topic relevance checks for manual reply mapping across target users, platform, accounts, content ownership, integrations, deadline, budget and acceptance criteria.
- Repeated the topic-relevance check inside the decision-confirmation function so a manually constructed or stale proposal cannot bypass the UI guard.
- Scope revisions now reject mixed alphanumeric noise embedded inside words (for example, random IDs appended to ordinary phrases) and repeated low-information filler sequences before any diff is calculated.
- Kept concise meaningful reply text such as “Website only” valid for the platform decision.
- Added regression tests for the exact final manual-test inputs: unrelated “code encoders” reply mapping and the mixed gibberish scope revision “code encoders ok no ok no ahuiefhi3jfh”.
- Preserved the baseline and emitted no added / removed / modified change summary for rejected revisions.

## Improvement 1 — Client Reply Loop & Conflict Resolver

- Expanded multi-part reply segmentation to support sentence, semicolon, bullet and recognised comma-led decision clauses.
- Expanded rule patterns for target users, platform, account access, content ownership, integrations, deadlines and budgets.
- Added per-proposal manual mapping for ambiguous statements, with a readable-input gate before manual mapping.
- Added guards for obvious gibberish, opaque alphanumeric tokens and low-information reply strings; confirmation logic independently validates the answer.
- Added reply batch provenance and retained the full pasted source reply.
- Added pure decision confirmation logic with a human conflict-review gate.
- Added decision history for confirmations, updates and rejections; the prior value is retained when a current answer is replaced.
- Prevented duplicate proposal insertion and duplicate confirmations.

## Improvement 2 — Scope Version Diff & Change Impact

- Added canonical aliases for common scope terms, including appointment/booking, schedule/booking, web application/website, administrator/admin and authentication/login.
- Added weighted lexical similarity to identify related reworded statements.
- Added match method, similarity and reviewer-facing explanation to modified change cards.
- Preserved exact/resegmented matching, cross-domain blocking, deliverable/decision impact links and stale-revision guard.
- Added revision-quality validation to block short, one-token, gibberish or low-information text before computing a diff; rejected input produces no change summary and cannot be promoted.

## Improvement 3 — Acceptance Criteria & QA Pack

- Added positive, negative and edge-case scenarios for every confirmed functional requirement.
- Added requirement-level scenario coverage and separate execution metrics.
- Updated the UI and export to show scenario type, source evidence, review state, results and notes.
- Preserved scenario-specific reviewer edits, review flags and test results during regeneration and reconciliation.
- Refreshed coverage metrics immediately when a test result changes.

## V10.2 quality and usability refinement

- Replaced repeated generic QA negative / edge text with requirement-aware suggestions for clinic, consulting, campus, e-commerce and common web capabilities. Unknown capabilities retain conservative templates.
- Added `buildQAPackText()` as the single source for QA export generation; the exported summary and per-scenario states are derived from the same current data used by the UI.
- Persisted the Mark reviewed action and manual deliverable additions in the active tab session.
- Refined typography with native system font stacks and clearer reading sizes for form text, briefs, question cards and QA scenarios. The four-stage layout, panel placement and original colour variables remain unchanged.
- Added regression tests for requirement-specific QA suggestions and UI/export result parity.

## Reliability and usability

- Added tab-scoped session recovery for request, analysis, reply proposals, decision history, baseline, comparison, QA scenarios and reviewer edits/results.
- Sanitized prior-session state on restore: unreadable saved proposals are removed from the active reply inbox; invalid saved decisions are quarantined from active scope with an audit entry; invalid scope baselines/comparisons are cleared while valid brief and QA edits remain preserved.
- Added duplicate-safe reply mapping and duplicate-confirmation guards.
- Kept browser storage local to the active session; failures are caught without preventing use.
- Updated the page edition and help text to identify the Round 3 build.
- Updated the test runner to execute the Round 2 regression suites and new Round 3 tests.

## Explicit limits

- The product remains a static browser application; no backend, permanent database, hosted LLM or external analysis API was added.
- Synonym comparison remains lexical and deterministic, not semantic AI.
- Impact inference remains suggestion-only.
- Negative and edge QA scenarios are templates and require reviewer adaptation and actual execution.
- Automated browser interaction for this V10.2 package could not be run in the current authoring container because its browser launch was blocked. Do not reuse V9.1 browser results as proof of V10.2 browser success. Participant browser acceptance on the public Render build is still required.


## V10.3 explicit limits

- The relevance checks are bounded keyword rules, not semantic understanding. A relevant-sounding answer may still be incorrect or untrue; human review remains mandatory.
- Revision-quality checks are lightweight heuristics and may reject some unusual but legitimate text; users should paste a clear, complete revised scope instead of short filler.
- Browser and deployed-link acceptance still must be completed by the team.

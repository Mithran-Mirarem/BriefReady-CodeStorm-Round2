# Round 2 submission notes — CODE STORM

## Product

BriefReady — Scope Control Room. A no-login, browser-local tool for the organiser's required request-to-editable-brief workflow.

## Required central workflow

Paste one project request → preserve original wording → extract requirements → Confirmed / Unclear / Missing classification with evidence → domain-relevant deliverables checklist and prioritised client questions → edit/copy/export draft brief.

## Round 1 improvements — prototypes included

1. Client Reply Loop & Conflict Resolver — paste a client reply; map it to an open decision; show selected conflict warnings; require a written client clarification/review note before confirming; preserve reply provenance separately from original request.
2. Scope Version Diff & Change Impact — save request baseline; compare revised full request; label added/removed/modified sentences; suggest affected scope areas; block known cross-domain project mismatches; promote a valid revised request as the next baseline.
3. Acceptance Criteria & QA Pack — generate proposed checks only from confirmed functional requirements; retain source evidence; edit/review/test status; leave unresolved, context-only and timeline items outside QA commitments; export a text QA pack.

## Accuracy work after participant testing

Reviewed the four participant-exported briefs and screenshots. Fixed source quote truncation; separated explicit requirements from vague modifiers; recognised named user groups; improved domain-specific deliverables for consulting, mobile event, e-commerce and clinic scenarios; removed duplicate vague timeline findings/questions; distinguished relative timeframes from exact calendar deadlines; made questions context-specific for role, content ownership and integrations; fixed the next-semester timeframe classification; grouped e-commerce and clinic dashboards into domain-specific deliverables; and made top-level QA criteria more specific to each project domain; and replaced the opaque scope-clarity percentage with a transparent resolved-coverage indicator. Full details are in `ACCURACY_UPDATE.md` and `V9_CHANGELOG.md`.

## Changes from the Round 1 proposal

- The assigned BriefReady request-to-brief workflow remains intact.
- The three promised improvements remain part of the product.
- The additional workflow is Capture → Resolve → Compare → Verify, with a visible source-to-decision-to-test commitment chain.
- The build uses browser-local deterministic JavaScript rules instead of depending on an external AI provider or server.
- The product does not reproduce the earlier BriefMind dependency-graph or adaptive-question-ordering modules.

## Technical disclosure

HTML5, CSS3 and vanilla JavaScript; no backend, database or active external LLM call. The analysis, reply mapping, conflict checks, version comparison and QA suggestions use deterministic local rules. ChatGPT assisted with planning, code and documentation preparation. No BriefMind application source code, screenshots, deployment configuration or repository content was imported into this CodeEncoders source package. The underlying assigned problem has conceptual overlap and is not claimed as a novel problem domain.

## Verification status

- `node --check app.js`: passed.
- `node smoke_test.js`: 3/3 scenario tests passed.
- `node feature_test.js`: 34/34 improvement-module and V9.1 regression checks passed.
- `node quality_test.js`: 63/63 four-domain accuracy regression checks passed. Total across smoke, feature and quality suites: 100/100.
- HTML audit: 51 IDs, no duplicate IDs, no unresolved direct JavaScript ID references.
- Participant screenshots and four exported text briefs were reviewed.
- Interactive browser verification remains a participant manual release gate; Chromium navigation was blocked in the build environment. The team must repeat local browser tests and incognito public-link tests.
- Public app and repository URLs are not verified by this package.

## Submission fields still requiring participant action

- Public working product URL after deployment and signed-out testing.
- Public source-code repository URL after publishing this source package.
- Google Drive viewer link for the updated PDF, with Anyone with the link — Viewer access.
- Team contributions updated to reflect actual work and supported by actual Git history.

## Team work allocation (planned)

- V P Mithramoorthy 40% — architecture, analysis, reply/conflict, version comparison and integration.
- Dinesh S 30% — UI, Scope Control Room layout, module interactions and responsive testing.
- Jaiaditya V 30% — QA pack, automated tests, regression, exports and reliability documentation.

Each share must be reconciled with actual individual work and evidence before submission.

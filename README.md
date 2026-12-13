# BriefReady — Scope Control Room (V9.1 Round 2 Manual Verification Build)

**CODE STORM | CodeEncoders India 2026 | Round 2**

BriefReady converts one pasted client request into an editable project brief. It preserves the original wording, extracts explicit requirements, separates Confirmed / Unclear / Missing information, quotes exact source spans, creates a domain-aware deliverables checklist, and generates prioritised client questions.

The product's additional workflow is:

`Original request evidence → client reply decision → scope version change → requirement-linked acceptance check`

## Run locally (Windows)

1. Extract the ZIP.
2. Open the `codestorm_briefready_round2` folder.
3. Double-click `START_LOCAL.bat`.
4. Keep the command window open and visit `http://localhost:8000`.

Alternative: open a terminal in this folder and run:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Then visit `http://localhost:8000`.

## Core workflow

1. Paste a client's request or load a sample.
2. Select **Map this request**.
3. Review the original request, evidence register and Confirmed / Unclear / Missing states.
4. Review the domain-aware deliverables checklist and prioritised questions.
5. Edit, copy or export the working brief.

## Accuracy fixes in this update

The supplied four exported briefs and screenshots revealed inaccurate quote windows, mixed vague/explicit clauses, missed user groups, irrelevant generic deliverables, duplicated timeline questions and weak acceptance-check mappings. The analysis engine was updated to:

- keep each evidence value as an exact substring of the original request (no surrounding-window truncation);
- normalize missing-decision labels into a consistent title field so the UI, questions and exported briefs never display `undefined`;
- extract explicit requirements separately from vague terms in the same sentence;
- treat `mobile friendly` as an explicit layout requirement while asking for supported screen sizes;
- recognise named groups such as visitors, customers, college students, patients and receptionists;
- distinguish a relative timeframe (for example, `in two months` or `before the next semester`) from an exact calendar deadline;
- use request-domain-specific deliverables for consulting websites, mobile event apps, e-commerce and clinic booking;
- avoid nested vague-term duplicates (for example, `soon` inside `as soon as possible`);
- avoid duplicate website and content-admin deliverables; and
- generate more specific acceptance checks for doctor directories, appointment booking, receptionist slot management, events, registration, profiles, notifications, commerce and content administration.

See `ACCURACY_UPDATE.md`, `V7_CHANGELOG.md`, `V8_CHANGELOG.md`, `V9_CHANGELOG.md`, `V9_1_CHANGELOG.md`, and `TEST_RESULTS.md` for the accuracy audit, browser-finding corrections and test coverage.

## Three Round 1 improvements — functional prototypes included

### 1. Client Reply Loop & Conflict Resolver

Paste a client response, map it to an open decision, inspect possible conflict warnings, and explicitly confirm or reject the proposed answer. A conflicting proposal cannot be confirmed until the reviewer records a client clarification/review note. The note is retained in the exported brief, and the original request evidence remains separate from the pasted reply.

### 2. Scope Version Diff & Change Impact

Save a baseline request, paste a revised full request, and compare versions. The tool identifies added, removed and likely modified scope statements and labels potential impact areas. Known cross-domain mismatches (for example, e-commerce → clinic) are blocked instead of being presented as false scope removals/additions. A reviewer can promote a valid same-domain revised request to the active baseline.

### 3. Acceptance Criteria & QA Pack

Generate suggested checks only from confirmed functional requirements. Client-confirmed scope exclusions supersede the affected original requirement in the active QA pack, while the original evidence and decision remain in the audit trail. Each check retains its source requirement and exact evidence phrase. Reviewers can edit the check, mark it reviewed and record Not tested / Passed / Failed. Unclear, missing, quality-only and timeline constraints remain outside the acceptance-check set or visibly unresolved. Export the QA pack as a text file.

These remain bounded, deterministic prototypes. Their semantic coverage and impact accuracy need further testing before being represented as production-grade capabilities.

## Tests

Run all automated suites:

```bash
node --check app.js
node smoke_test.js
node feature_test.js
node quality_test.js
```

Or double-click `RUN_TESTS.bat` on Windows if Node.js is installed.

The quality regression suite replays four representative request domains: consulting website, college event mobile app, clothing e-commerce and clinic booking. It checks evidence quote integrity, classification separation, target-user recognition, domain-specific role/content/integration questions, domain-specific deliverables, duplicate questions, relative deadlines and QA mappings. All 63 quality checks pass, including missing-decision title/output checks for each of the four supplied domains and V8 checks for requirement/context separation. The 34 feature checks cover conflict clarification, client-confirmed payment exclusions, cross-domain scope-diff protection, QA TBD reconciliation, QA refresh after manual status changes and stale-comparison promotion protection. Total automated coverage is 100/100. A further 19/19 headless Chromium interaction checks pass for status-driven QA refresh, payment conflict confirmation and audit retention, resolved TBD cleanup, fresh/stale revision promotion, cross-domain protection and 390px layout overflow. The dashboard summary reports a transparent Resolved coverage percentage: explicitly stated plus client-confirmed items divided by all currently detected items. It is not a scope-approval score.

Automated logic tests do not replace manual browser testing or testing of the final public deployment.

## Technical implementation

- HTML5, CSS3 and vanilla JavaScript
- No backend or external API required
- No external AI model, API, analytics service or remote font is called in this build
- Browser-local deterministic rules for requirement extraction, vague-term analysis, selected contradiction checks, reply mapping, scope text comparison and QA suggestions
- The local preview server binds to `127.0.0.1` so it is not intentionally exposed to other devices on the local network
- No account, database or persistent project history

## Known limitations

- Rule-based extraction can miss paraphrases and unusual sentence structures; it is not a general language-understanding model.
- Contradiction detection covers selected patterns only.
- Relative-date interpretation does not calculate an actual date without a reference date supplied by the client.
- Scope diff uses sentence matching and lexical similarity; impact areas are suggestions requiring human review.
- Acceptance criteria are proposed checks, not client-approved commitments.
- Session data is not saved across reloads.
- Clipboard permissions, responsive behaviour and final public-link access must be tested in the target browser and an incognito window.

## Project distinction and disclosure

See `PROJECT_DISTINCTION.md`. The core request-to-brief problem overlaps with the earlier BriefMind entry because the assigned challenge is similar. This CodeEncoders implementation uses a separate source package and emphasizes client reply resolution, scope version comparison and requirement-linked acceptance testing. The underlying problem is not claimed as novel. ChatGPT assistance used in planning, code and documentation must be disclosed accurately.

## Team ownership plan

- V P Mithramoorthy — 40% planned: product architecture, core analysis, reply/conflict logic, version comparison and integration.
- Dinesh S — 30% planned: Scope Control Room interface, interaction design, module UX and responsive checks.
- Jaiaditya V — 30% planned: QA pack validation, automated tests, regression checks, export testing and reliability documentation.

These are planned shares, not proof of completed individual work. Reconcile them with actual member contributions and repository history before submission.

## V6 correction

V5 screenshots exposed a field-name mismatch: missing-decision prompts stored the display name as `label`, while UI and export code expected `title`. V6 normalizes this field and adds regression checks for the missing-decision cards, question source labels and exported brief. The four `sample_outputs/` files are representative example outputs; regenerate them from the current source before relying on them as current examples.


## V7 fixes from browser acceptance
V7 fixes reply line-break fragmentation, conservative client-reply mapping, plural payment-conflict detection, and scope-diff handling for sentence splits and paraphrases. See `V7_CHANGELOG.md`. Run `RUN_TESTS.bat` to execute the regression suites.


## Previous V7 browser-finding corrections (retained in V8)

The V7 update addressed the defects found during the participant's V6 browser review:

- A line break inside a pasted client reply is treated as ordinary whitespace, so a wrapped sentence is not split into misleading fragments.
- Automatic reply mapping requires decision-answer wording or a concrete answer; a generic restatement such as "Build a clinic website" is not auto-confirmed as a platform decision.
- Plural payment negation such as "Online payments are not required" is recognised and checked against the original payment scope.
- Unmapped statements are labelled `NEEDS MAPPING`; they are not incorrectly labelled as conflicts.
- Reply proposals remain unconfirmed until a human explicitly confirms them.
- Scope comparison recognises sentence reflow and related paraphrases, reducing false additions/removals while preserving genuine changes such as SMS confirmation.

## Verification boundary

Historical V7 baseline: the V7 source passed JavaScript syntax validation, 3 core smoke tests, 22 feature/regression tests and 60 domain-quality tests (85 automated checks total). The current V9 package has expanded coverage; see `TEST_RESULTS.md` for its 95-test result.

A full browser-driven interaction run and public deployment check were not completed in this environment. Before calling the product production-ready, follow `TEST_PLAN.md` in a normal desktop and mobile browser, test clipboard/download behaviour, and verify the public product URL and source repository in a signed-out browser.

This is a completed, self-contained local prototype package—not a hosted service. It has no server-side database, login system, cloud sync or external LLM integration. Browser-local state is not persistent across reloads. Do not describe these capabilities as implemented.


## V8 scope-classification correction
V7 exported named user groups and relative delivery constraints under `CONFIRMED REQUIREMENTS`. V8 corrects that semantic labelling without discarding source evidence:
- Functional capabilities remain under `CONFIRMED FUNCTIONAL REQUIREMENTS`.
- Explicit actors/user groups and relative timeframes are listed separately under `CONFIRMED CONTEXT & CONSTRAINTS`.
- Context and constraints continue to count as explicitly stated scope evidence, but they are excluded from functional acceptance-test generation.
- QA pack items remain limited to confirmed functional requirements.

The exported brief now makes this distinction explicit for clinic, commerce, campus and consulting samples.

## V9.1 final verification corrections

V9.1 additionally fixes resolved decisions appearing in the QA TBD list, refreshes an existing QA pack when a requirement is manually changed to Unclear / Needs decision, and blocks promoting a revision that was edited after its last comparison. The local preview server binds to `127.0.0.1`; the remote Google Fonts import was removed; and the interface no longer describes its deterministic rule engine as AI. See `V9_1_CHANGELOG.md`.

## V9 final corrections

V9 addresses participant V8 screenshots: conflict review now requires a written client clarification; confirmed scope exclusions reconcile the active brief, deliverables and QA pack while retaining an audit trail; and known cross-domain scope comparisons are blocked. See `V9_CHANGELOG.md`, `V9_1_CHANGELOG.md`, `BROWSER_INTERACTION_RESULTS.md` and `FINAL_VERIFICATION.md`.

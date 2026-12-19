# BriefReady — Scope Control Room (CODE STORM Round 3)

**Release:** V10.3 Round 3 input-relevance and revision-quality hardening release  
**Team:** CODE STORM  
**Live service:** https://briefready-codestorm-round2.onrender.com  
**Source repository:** https://github.com/Mithran-Mirarem/BriefReady-CodeStorm-Round2

BriefReady turns an informal client request into an evidence-linked working scope. It preserves the original wording, separates Confirmed / Unclear / Missing items, identifies gaps, and produces an editable brief. Its three committed improvement workbenches let a reviewer resolve client replies, compare scope versions and create traceable QA scenarios.

> This is a browser-local, deterministic rules application. It does not call a hosted LLM, external analysis API or database. Human review is required for every proposed interpretation, scope change and acceptance check.

## Main workflow

1. Paste a client request or select one of the four sample scenarios.
2. Select **Map this request** and review exact source evidence, classifications, open decisions, questions and deliverables.
3. In **Decision inbox**, paste a multi-part client reply. BriefReady separates answer statements, proposes mappings, and allows manual mapping when needed. Obvious gibberish and opaque tokens are blocked before mapping, manual mapping and confirmation. Conflicts require a written human review note before confirmation. Replaced and rejected decisions are retained in a tab-session audit trail.
4. In **Change ledger**, compare the current baseline with a revised request. The matcher uses exact sentences, sentence resegmentation and controlled synonym-normalised lexical overlap. Short, gibberish or low-information revisions are blocked before a misleading diff is created. Each valid changed item displays its matching explanation and suggested impacts.
5. In **Acceptance lab**, generate positive, negative and edge-case scenarios for every confirmed functional requirement. Scenarios retain the source requirement and evidence. Reviewers can edit scenarios, record test outcomes and export the QA pack.
6. Edit, copy or export the project brief.

## Round 3 improvements delivered in this build

### 1. Client Reply Loop & Conflict Resolver

- Splits common multi-part replies into separate reviewable statements (sentences, semicolon-separated answers, bullet items and recognised comma-led decision clauses).
- Expands conservative decision phrase matching for platform, access, target users, content ownership, integrations, deadline and budget.
- Provides an item-level manual mapping control for unclear statements, after a readable-input check. Obvious gibberish / opaque tokens cannot be mapped or confirmed.
- Retains the complete pasted reply and a batch identifier with each proposal.
- Blocks selected conflicts until the reviewer records a clarification note of at least eight characters.
- Stores confirmed, replaced and rejected review events in a decision audit history; previous confirmed values are preserved when a decision is updated.
- Ignores duplicate mapping actions and prevents duplicate confirmation history entries.

### 2. Scope Version Diff & Change Impact

- Retains exact sentence and resegmentation matching.
- Adds controlled synonym normalisation for common scope concepts (for example, appointment / booking, schedule / booking, web application / website, administrator / admin and authentication / login).
- Uses weighted lexical overlap for related statements and labels modified matches with the matching method, similarity and human-review explanation.
- Preserves added / removed / modified classification, impact areas, related decision categories and suggested deliverable links.
- Keeps the existing cross-domain comparison block and stale-revision promotion guard. Adds a revision-quality gate that blocks very short, one-token, gibberish or low-information text before a diff is computed.

This is explainable lexical matching, not semantic AI. Suggested impacts remain subject to human review.

### 3. Acceptance Criteria & QA Pack

- Generates positive, negative and edge-case scenario suggestions for every confirmed functional requirement.
- Every scenario keeps the source requirement ID, requirement text and exact supporting evidence.
- Leaves Unclear and Missing requirements in the TBD area rather than converting them into approved checks.
- Adds requirement-scenario coverage, executed / passed / failed / not-tested counts and pass rate for executed checks.
- Preserves reviewer edits, review flags and test outcomes when the pack is regenerated or the active scope changes.
- Updates coverage and execution metrics immediately when test results change.
- Exports a single current QA snapshot from the same data structure used for the on-screen metrics, including per-scenario result states and notes.
- Uses requirement-specific negative and edge-case suggestions for the supported sample domains instead of repeating one generic template for every item.

Generated negative and edge cases are requirement-aware suggestions, not automatically executed tests. Reviewers must still adapt them to the client-approved scope and the actual application before recording a result.

## Refresh and privacy behaviour

The active draft, analysis, reply proposals, decision history, baseline, latest comparison and QA edits/results are stored in `sessionStorage` for the current browser tab. A normal refresh in that tab restores the workbench. During restore, unreadable prior reply proposals and invalid saved scope comparisons are quarantined / cleared so old malformed input cannot re-enter the active workbench. Valid user-edited brief text and QA results remain preserved. Session data is not sent to the hosting server and is normally cleared when the tab/session ends. If browser storage is disabled or unavailable, the app catches the error and continues without recovery. This is not cross-device or permanent project storage.

## Run locally

Requirements: Python 3 or another static HTTP server; a modern browser. Node.js is required only for automated tests.

### Windows

1. Extract the project ZIP.
2. Open the `BriefReady` folder.
3. Double-click `START_LOCAL.bat`.
4. Visit http://127.0.0.1:8000.

### Any platform

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000. The preview server intentionally binds to loopback only.

## Run automated tests

With Node.js installed, run:

```bash
node --check app.js
node smoke_test.js
node feature_test.js
node quality_test.js
node round3_feature_test.js
```

On Windows, double-click `RUN_TESTS.bat` to run the same sequence.

- Round 2 core smoke tests: 3
- Round 2 feature regression tests: 34
- Round 2 domain/accuracy regression tests: 63
- Round 3 feature tests: 30
- **Total: 130 automated checks; the latest local run passed all 130.**

The previous V9.1 19/19 headless Chromium interaction result applies to the earlier Round 2 build, not automatically to this Round 3 update. A Chromium acceptance run was attempted in the authoring container, but navigation was blocked with `ERR_BLOCKED_BY_ADMINISTRATOR`. No Round 3 browser-interaction pass count is claimed. The team must complete the manual browser and deployed-URL acceptance checks listed in `ROUND3_TEST_PLAN.md` before claiming public end-to-end browser testing passed.

## Architecture and implementation

- `index.html` — accessible page structure and the four-stage workbench.
- `styles.css` — responsive interface and component presentation.
- `app.js` — deterministic request analysis, reply mapping and readable-input gating, conflict controls, scope comparison and revision-quality checks, QA scenario generation, export and session recovery.
- `smoke_test.js`, `feature_test.js`, `quality_test.js` — retained Round 2 regression suites.
- `round3_feature_test.js` — Round 3 unit-style regression coverage for the three improvements.
- `sample_outputs/` — representative sample briefs from the earlier baseline. Regenerate from the current build before using as final output examples.

No backend, database, hosted model, external API key or third-party runtime service is required. Render serves the static files; all project analysis is executed in the user's browser.

## Known limitations

- Requirement extraction, answer mapping, conflict detection, synonym matching and impact inference are bounded deterministic rules; they can miss paraphrases and unusual phrasing.
- Decision mapping is a proposal, not proof of client intent. Reviewers must verify every mapping. Selected conflict patterns are not exhaustive. Readability checks block obvious opaque or malformed input but do not prove a client reply is truthful or semantically correct.
- Scope similarity is lexical with controlled aliases, not semantic language understanding. Similarity is explanatory evidence for a human, not a correctness guarantee.
- Change impact labels are suggestions derived from detected terms. They do not calculate cost, effort, schedule dependencies or verified downstream consequences.
- Negative and edge QA scenarios are templates that require adaptation to the agreed feature and actual application. Generated scenarios are not automatically executed.
- The app does not provide multi-user collaboration, permanent storage, cross-device sync, email sending or an LLM.
- Browser clipboard permissions vary. Use the built-in export fallback where copying is unavailable.
- Public deployment must be rechecked after pushing the Round 3 commit to GitHub; the Render URL above is the existing Round 2 service address and changes are not live until Render completes the next deployment.

## Contributions and disclosure

The Round 1 planned contribution allocation was V P Mithramoorthy 40%, Dinesh S 30% and Jaiaditya V 30%. The final submission must report each member's actual work, commits, tests and demonstration responsibilities; planned percentages are not proof of completed contributions.

ChatGPT assistance was used for implementation refinement, test design and documentation. The team is responsible for reviewing, understanding, testing and accurately disclosing the final source. No claim of a hosted generative-AI integration is made.

## Repository contents

See `ARCHITECTURE.md`, `ROUND3_CHANGELOG.md`, `ROUND3_TEST_PLAN.md`, `ROUND3_TEST_RESULTS.md`, `ROUND3_ROADMAP.md`, `ROUND3_SUBMISSION_CONTENTS.md` and `DEPLOYMENT_GUIDE.md` for supporting technical, release and form-ready details. The final product report is provided as `CODE_STORM_BriefReady_Round3_Final_Product_Report.pdf` with an editable DOCX source.

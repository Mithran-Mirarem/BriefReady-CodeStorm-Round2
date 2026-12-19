# CODE STORM — Round 3 Submission Form Contents

Use this document as the source for the Round 3 form. Verify the final deployed URL and replace any pending deployment details before submitting.

## Final working project link

https://briefready-codestorm-round2.onrender.com

**Deployment condition:** This is the existing Render service address. It must not be described as serving V10.3 until the Round 3 commit is pushed, Render reports a successful deployment of that commit, and the public URL is checked in an incognito browser.

## Final source-code repository

https://github.com/Mithran-Mirarem/BriefReady-CodeStorm-Round2

## Complete list of features built

- Paste a client request or load one of four sample scenarios; preserve the original wording.
- Extract candidate features, deliverables and constraints using deterministic local rules.
- Classify detected items as Confirmed, Unclear or Missing and retain source wording for evidence review.
- Detect selected vague terms, unanswered decisions and known conflict patterns.
- Generate prioritised client questions and an editable project brief.
- Maintain an editable deliverables checklist with manual additions.
- Copy or export the project brief and QA pack as text files.
- Split a multi-part client reply into separate answer proposals and retain the original reply as provenance.
- Map readable reply statements to decisions automatically where rules match, or manually when the mapping is unclear; obvious gibberish and opaque tokens are blocked before mapping and confirmation; manual mapping must also be relevant to the selected decision topic.
- Flag selected contradictions and require a written human review note before confirming a conflict.
- Preserve prior confirmed answers and record confirmation, replacement and rejection events in the decision audit history.
- Compare a saved baseline with a revised scope; identify added, removed and modified statements.
- Explain modified scope matches using exact/resegmented matching or controlled synonym-normalised lexical overlap; block very short, gibberish or low-information revision text before comparison.
- Suggest related decision categories, impact areas and affected deliverables; block cross-domain replacement and stale revision promotion.
- Generate positive, negative and edge-case QA scenario suggestions for confirmed functional requirements.
- Link each QA scenario to its source requirement and evidence; keep unresolved requirements as TBD.
- Track reviewer edits, review status and Not tested / Passed / Failed outcomes; report requirement-scenario coverage separately from execution outcomes.
- Preserve the active workbench draft and review state across a normal refresh in the same browser tab using sessionStorage.
- Reject opaque / gibberish client reply strings before mapping or confirmation, while retaining concise meaningful replies.
- Block one-token, too-short or gibberish scope revisions before comparison; rejected revisions create no added / removed / modified summary and cannot be promoted.

## Technical architecture and implementation

BriefReady is a static single-page application built with HTML5, CSS3 and vanilla JavaScript. Render serves the static files. Request analysis, reply resolution, scope comparison and QA generation execute locally in the user's browser. Node.js runs the automated test suites. There is no application backend, database, hosted LLM or external analysis API. Browser storage is tab-scoped sessionStorage, not permanent cloud storage.

The request analyser uses deterministic phrase and regular-expression rules with source-substring evidence. The reply resolver splits client messages, proposes mappings, runs bounded conflict checks and requires human review for selected contradictions. The scope comparator combines exact sentence matching, sentence resegmentation, controlled synonym aliases and weighted lexical similarity. The QA generator creates requirement-linked positive, negative and edge-case suggestions and tracks review and execution outcomes. Clipboard and Blob download functions provide copy/export.

## Improvements completed after Round 2

### 1. Client Reply Loop & Conflict Resolver

Multi-part client replies are separated into individual proposals. Proposals retain the pasted source reply and a batch identifier. Unmapped items can be manually mapped. Selected contradictions remain blocked until a human supplies a written review note. Confirmed decisions update the active decision while retaining previous values in an audit trail; rejected proposals are recorded without changing scope. Duplicate mapping and confirmation actions are guarded.

### 2. Scope Version Diff & Change Impact

Related reworded statements can be paired using controlled synonym normalisation and weighted lexical overlap. Modified matches show their method, similarity and explanation. Negation is retained in matching tokens. Added, removed and modified items retain suggested impact areas, related decision categories and deliverable links. Cross-domain replacement and stale-revision promotion remain blocked.

### 3. Acceptance Criteria & QA Pack

Every confirmed functional requirement receives positive, negative and edge-case scenario suggestions linked to the source requirement and evidence. Unclear and Missing items remain TBD. Coverage is separated from execution outcomes. Reviewers can edit scenarios, mark them reviewed, record results and notes, and regenerate the pack without losing unaffected work. QA export is generated from the same live scenario state as the interface, including aggregate counts, review flags, per-scenario results and notes.

Additional reliability work includes same-tab refresh recovery, duplicate-safe actions and stronger regression coverage.

## Changes from the Round 2 plan / implementation

The product direction and the three previously promised improvements are unchanged. The Round 3 build continues the Round 2 browser-local architecture and does not introduce a new backend or hosted AI service. The key changes are deeper handling of multi-part replies and decision history, explainable synonym-normalised comparison, requirement-level three-type QA generation and session refresh recovery.

## Testing details

Latest automated local test run:

- JavaScript syntax check: passed.
- Core smoke suite: 3/3 passed.
- Round 2 feature regression suite: 34/34 passed.
- Domain and accuracy regression suite: 63/63 passed.
- Round 3 feature suite: 30/30 passed.
- Total: 130/130 automated logic checks passed.
- Static audit: 52 unique HTML IDs, no duplicate IDs and no missing direct JavaScript ID references; CSS brace counts balanced.

**Browser testing limitation:** A Chromium acceptance run was attempted against a local copy, but navigation was blocked by the authoring environment (`ERR_BLOCKED_BY_ADMINISTRATOR`). No V10.3 browser-interaction pass count is claimed. The earlier 19/19 browser result belongs to V9.1 and is not evidence for V10.3. The team must run `ROUND3_TEST_PLAN.md` against the deployed V10.3 build, including incognito access, refresh recovery, mobile layout, repeated actions, all three improvements and exports. Do not claim those browser checks passed until actually completed.

## Known limitations

- Requirement extraction, reply mapping, conflict detection and change matching use bounded deterministic rules and can miss paraphrases or complex language.
- Scope similarity is lexical, not semantic AI; impact links are suggestions, not verified effort or schedule calculations.
- Negative and edge QA scenarios are requirement-aware suggestions for supported requirement types and conservative templates otherwise; they still require reviewer adaptation and actual execution.
- There is no multi-user collaboration, permanent project history, cloud synchronisation, account system or automated client messaging.
- Browser clipboard access depends on permissions; use text export fallback if needed.
- V10.3 public deployment remains pending until the Round 3 source is pushed and Render deploys the new commit.

## Product roadmap

Future development may add a persistent project workspace with explicit save/open/archive and retention controls; richer requirement identity and dependencies; reviewer-configurable change-impact links; controlled client collaboration; optional, disclosed AI assistance with source validation and deterministic fallback; QA execution integrations; and a permissioned evaluation dataset. These are future plans, not features claimed as completed in V10.2.

## Team contributions

The Round 1 planned allocation was V P Mithramoorthy 40%, Dinesh S 30% and Jaiaditya V 30%. The team leader must report the actual Round 3 work performed by each member, supported by commits, tests and demonstrations. Planned percentages must not be presented as proof of actual completed work.

## Assistance and integrity disclosure

ChatGPT assistance was used for implementation refinement, test design and documentation. The team is responsible for reviewing, understanding, testing and explaining the final application. The current product does not call a hosted AI model or external analysis API. V10.3 also blocks manual reply mappings that do not match the selected decision category and rejects mixed alphanumeric noise / repeated filler before scope comparison. These are bounded quality heuristics, not semantic verification.

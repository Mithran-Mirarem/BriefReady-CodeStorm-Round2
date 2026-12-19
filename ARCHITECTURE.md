# BriefReady V10.3 — Technical Architecture

## Runtime overview

BriefReady is a static, single-page browser application. Render serves `index.html`, `styles.css` and `app.js`. The browser executes the request analyser and all three improvement workbenches locally.

```text
Browser
  |
  +-- index.html (workbench structure)
  +-- styles.css (responsive UI)
  +-- app.js
        |
        +-- Request analyser
        |     +-- phrase / regex extraction
        |     +-- evidence substring association
        |     +-- Confirmed / Unclear / Missing classification
        |     +-- questions and deliverables
        |
        +-- Client reply resolver
        |     +-- reply segmentation and decision mapping
        |     +-- manual mapping fallback
        |     +-- selected contradiction checks
        |     +-- reviewer gate and decision history
        |
        +-- Scope version comparator
        |     +-- exact sentence comparison
        |     +-- sentence resegmentation matching
        |     +-- canonical synonym tokens
        |     +-- weighted lexical similarity
        |     +-- potential impact links
        |
        +-- Acceptance / QA generator
        |     +-- confirmed functional requirement filter
        |     +-- requirement-aware positive / negative / edge scenario templates
        |     +-- reviewer edits and execution results
        |     +-- coverage metrics and a data-consistent text export
        |
        +-- session recovery
              +-- browser sessionStorage only
```

## Data boundaries

- Original request text remains the authoritative source for extracted evidence.
- Client replies are stored separately from the original request, with the full pasted reply retained per mapping batch.
- Active client decisions hold the latest confirmed answer by decision category; `decisionHistory` retains prior confirmations, replacements and rejected proposals.
- Scope versions are compared as text. The latest diff is valid only while the revision field matches the compared revision; stale comparison results cannot be promoted.
- QA scenarios retain a requirement ID, source quote, scenario type, reviewer status, result and notes. The export is generated from the same current state object used for the visible summary, so per-scenario outcomes and aggregate counts stay aligned.
- Unclear or Missing items are never used to create approved acceptance commitments.

## Round 3 implementation notes

### Client reply mapping

Segmentation uses sentence punctuation, semicolons, explicit bullets and a narrow set of comma-led decision introducers. Phrase rules map each segment to one decision category when the wording is sufficiently explicit. Ambiguous or multi-category statements remain unmapped for reviewer selection. Manual mapping is checked against the selected decision category, and confirmation independently repeats that relevance check so an unrelated phrase cannot be forced into a decision. Duplicate reply segments are ignored when the same mapped category and normalized answer already exist in the review list.

Conflict checks cover selected platform, account-access, payment and timeline boundaries plus conflicting prior confirmed answers. A conflict cannot be confirmed until the reviewer marks it for review and enters a clarification note. This is a deterministic gate, not exhaustive contradiction detection.

### Scope comparison

Matching order is: exact normalized sentence, resegmented equivalent, then weighted lexical comparison. A controlled alias map normalizes common domain vocabulary. Modified pairs expose their similarity value and method. The matcher is intentionally explainable and conservative; it may miss paraphrases or incorrectly pair similar statements. Impact categories and deliverable links are deterministic suggestions.

### QA scenario generation

Each eligible confirmed functional requirement receives three suggestions: positive, negative and edge. Positive criteria and supported negative / edge suggestions are tailored to recognised requirement types (for example, doctor directory, appointment booking, booking confirmation and appointment-slot administration). Unrecognised requirements receive conservative generic suggestions. All suggestions prompt the reviewer to adapt input conditions and boundaries to the agreed requirements. Metrics distinguish scenario coverage from execution status: a generated scenario is not counted as Passed until a reviewer records that result.

## Session recovery and privacy

The application serializes the current working state into tab-scoped `sessionStorage`. It is restored after a same-tab refresh. Storage failures are caught; the app remains usable without persistence. There is no server-side storage, account system or cross-device session. Reviewer actions such as marking a QA scenario reviewed are persisted to the active tab session.

## Deployment

The repository root is the static publish directory. Render serves the static files; no build command or environment variables are required. Pushing a commit to the connected branch triggers a Render deploy. The public site must be re-opened in a signed-out/incognito browser after deployment.

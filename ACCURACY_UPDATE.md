# V6 accuracy update — missing-decision title fix

## Defect found in participant-run V5 screenshots
The Missing Decisions objects were built from `missingPrompts`, whose human-readable field is named `label`. Several downstream areas expected `title`. This field-name mismatch caused the UI and exported project briefs to display literal `undefined` for missing decision names and question sources.

## Correction
- Added a single `gapTitle()` normalizer that accepts `title`, `label` or `key` and always returns a readable fallback.
- Normalized each missing-decision object with a `title` at analysis time.
- Used the normalizer for clarification-question source labels, requirement cards, missing-decision brief exports and QA unresolved-item exports.
- Added four regression assertions per supplied project domain: missing-decision title presence, no `undefined` in exported brief, populated question source, and usable titles for all open analysis items.
- Regenerated all four sample briefs from the updated analysis code.

## Verified output
The clinic, consulting, mobile-event and e-commerce samples now show named missing decisions (for example, Accounts and permissions, Content and data ownership, External integrations and providers, Exact calendar deadline, Budget or estimate range, Acceptance criteria). No sample output contains the literal word `undefined`.

## Test results
- 3 core smoke tests passed.
- 12 improvement feature tests passed.
- 60 four-domain quality tests passed, including 16 V6 missing-title regression checks.
- JavaScript syntax check passed.
- Browser interaction, mobile layout and public deployment remain to be verified manually.

## Scope
No new product capability is being claimed in V6. This is an accuracy and output-integrity correction to the existing BriefReady workflow and its three Round 1 improvement prototypes.

## V7 — browser acceptance fixes
- Fixed reply sentence fragmentation caused by ordinary newlines.
- Made auto-mapping conservative: mentioning a website, patient or appointment is not enough to count as an answer to a project decision.
- Added plural payment-negation detection and conflict review against an original online-payment requirement.
- Distinguished unmapped replies from genuine conflicts in the UI; unmapped replies cannot be confirmed.
- Made scope diff recognize sentence reflow and more robustly pair paraphrased statements, reducing false added/removed churn.
- Added V7-specific automated regressions for the exact cases reported from the user's browser run.


## V8 — functional requirements vs context/constraints
- Exported briefs now separate functional requirements from named user groups and relative delivery constraints.
- Exact source quotations remain attached to each scope item.
- Context and constraints remain evidence-backed, but are not presented as functional features or used to generate QA commitments.
- All four sample briefs were regenerated.
- V8 adds regression checks for clinic and commerce output structure.

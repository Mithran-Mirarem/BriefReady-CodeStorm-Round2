# V9 Final Round 2 corrections

## Findings from the participant's V8 manual screenshots

1. A conflicting client reply could be acknowledged and confirmed without recording what the client clarified.
2. A confirmed client decision that excluded online payments did not reconcile the original payment requirement in the active deliverables and QA scope.
3. The scope diff accepted an e-commerce baseline and an unrelated clinic request, then displayed misleading additions/removals.

## Corrections

- Conflicting reply proposals remain blocked until the reviewer explicitly opens the clarification step and enters a client clarification/review note of at least eight characters.
- The note is retained in the reply card and exported project brief. The original client request/evidence is never overwritten.
- A client-confirmed exclusion of online payments marks the original payment requirement as `SUPERSEDED BY CLIENT REPLY` in the evidence register.
- If a QA pack already exists when the client decision is confirmed, BriefReady rebuilds the active QA set immediately, removes superseded checks and preserves reviewer edits/results on unaffected checks.
- Superseded payment scope is excluded from the active deliverables checklist and generated QA checks, while remaining visible in the brief's superseded-scope audit section.
- The generic e-commerce website QA criterion no longer implies a payment workflow when the client has explicitly excluded payments from the first release.
- Scope comparison detects known cross-domain mismatches (for example, e-commerce → clinic), stops the comparison, preserves the baseline and blocks promotion of the unrelated project as a revision.
- Same-domain scope comparisons and promotion remain supported.

## Verification

- `node --check app.js`: PASS
- `node smoke_test.js`: 3/3 PASS
- `node feature_test.js`: 29/29 PASS
- `node quality_test.js`: 63/63 PASS
- Total automated checks: 95/95 PASS.

Browser interaction, Windows-specific launch behaviour, clipboard/download behaviour, responsive layout and public deployment still require participant verification in the target browser.

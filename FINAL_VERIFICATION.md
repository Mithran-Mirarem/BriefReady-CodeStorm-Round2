# BriefReady V9.1 — Round 2 package verification

## Participant screenshot audit

The V8 screenshots show a polished Scope Control Room and the three promised Round 1 improvement modules. They also reveal three important workflow issues:

1. The Client Reply Loop detected the payment conflict, but the reviewer could confirm it without retaining a specific clarification note.
2. After the client said online payments were not required for the first release, the original payment workflow remained in the active deliverables and QA suggestions.
3. The Scope Version Diff compared an e-commerce baseline against an unrelated clinic request and displayed false removals/additions.

The uploaded project brief also confirms that the original request, exact evidence, and client-reported payment decision were retained separately. That provenance model is preserved in V9.

## V9 corrections

- Conflict review now requires a reviewer-entered client clarification note before confirmation. The note is retained in the UI and exported brief.
- Original evidence is preserved, while a superseded requirement is visibly labelled in the evidence register.
- A client-confirmed payment exclusion removes payment from the active requirements, deliverables and QA scope. If a QA pack already exists, it refreshes immediately while preserving edits/results for unaffected checks. The superseded item remains visible in the audit trail.
- The scope diff blocks known cross-domain comparisons such as e-commerce → clinic and prevents promotion of the unrelated project as a revision.
- Same-domain comparisons and valid revision promotion remain supported.
- V7 and V8 accuracy corrections are retained.

## Automated verification

| Check | Result |
|---|---:|
| JavaScript syntax | PASS |
| `node smoke_test.js` | 3/3 PASS |
| `node feature_test.js` | 34/34 PASS |
| `node quality_test.js` | 63/63 PASS |
| **Total** | **100/100 PASS** |

## V9.1 corrections after the screenshot audit

- Resolved client decisions are no longer shown as TBD in the QA panel or QA export.
- Changing a requirement status refreshes an already-generated QA pack while preserving edits/results for unaffected checks.
- Editing a revised-scope textarea after comparison invalidates the old result; promoting requires a fresh comparison of the exact current text.
- The preview server binds to `127.0.0.1`, the third-party font import was removed, and the UI copy no longer implies an external AI model is running.

## Browser interaction verification

The actual app HTML/CSS/JavaScript were loaded into headless Chromium and exercised through 19 UI interaction checks; 19/19 passed. A local HTTP root request returned HTTP 200. See `BROWSER_INTERACTION_RESULTS.md`.

## Manual acceptance still required from the participant

The headless interaction run does not replace your target Windows browser check. After extracting this ZIP on Windows, verify:

- `START_LOCAL.bat` opens the app at `http://localhost:8000`.
- Conflicting reply review requires a note; confirmation remains disabled until the note is long enough.
- Payment exclusion marks the original payment requirement as superseded and removes it from active deliverables and QA.
- E-commerce → clinic comparison is blocked and cannot be promoted.
- Same-domain comparison, promotion, QA editing/status controls, copy and TXT exports work.
- Desktop and 390px mobile layouts have no unwanted horizontal overflow.
- The public deployment and repository open in a signed-out/incognito browser after publishing.

Use `TEST_PLAN.md` for the step-by-step checklist and `RUN_TESTS.bat` to repeat the automated suites on Windows (Node.js required).

## Product limitations

- Browser-local deterministic rules, not a general-purpose language model.
- Selected contradiction patterns only; unrecognised conflicts may be missed.
- Scope-diff similarity and impact links are suggestions requiring human review.
- No backend, accounts, database, cloud sync or persistent project history.
- Session state resets on reload.
- A passing automated test suite does not prove production readiness or public deployment.

**Release status:** V9.1 passes 100 automated checks and is packaged for participant manual verification. It is not represented as publicly deployed or fully browser-verified.

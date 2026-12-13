# V9.1 test results

## Automated suites

| Suite | Coverage | Result |
|---|---|---:|
| JavaScript syntax | `node --check app.js` | PASS |
| `smoke_test.js` | Core request-to-brief flow | 3/3 PASS |
| `feature_test.js` | Reply/conflict, scope diff, QA, V7 fixes, V9 conflict clarification, superseded payment scope, QA refresh and cross-domain comparison guard, QA TBD reconciliation, status-change QA refresh, stale-diff promotion guard | 34/34 PASS |
| `quality_test.js` | Four request domains, evidence integrity, classification, deliverables, questions, timeframes, QA mappings, coverage and missing-title regressions | 63/63 PASS |
| **Automated test total** | Smoke + feature + quality | **100/100 PASS** |

## V9 regressions covered

- Conflicting replies remain proposals until the reviewer records an explicit client clarification note and confirms.
- Client-reported payment exclusion removes the standalone payment QA check.
- The e-commerce website QA criterion no longer implies a payment workflow when payment is excluded from the first release.
- The active project brief excludes superseded payment from confirmed functional requirements and active deliverables while retaining an audit trail.
- Cross-domain e-commerce-to-clinic comparisons are blocked without reporting false additions/removals; baseline promotion is blocked.
- Same-domain comparisons and promotion remain supported.

## Existing V7/V8 regressions retained

- Reply line wrapping remains one statement.
- Plural payment negation maps to integrations and triggers conflict review.
- Generic clinic restatements are not auto-confirmed as platform answers.
- Sentence reflow does not create false scope churn.
- Paraphrased receptionist dashboard and SMS changes remain visible.
- User groups and stated relative timeframes remain separate from functional requirements.
- Exact evidence quotations and named missing-decision labels are preserved.

## Manual release gates

Automated tests validate deterministic logic. They do not prove Windows browser interactions, clipboard permissions, TXT download behaviour, responsive layout, public deployment availability, security certification or general semantic accuracy. Follow `TEST_PLAN.md` before publishing.

- If a QA pack existed before a client reply was confirmed, the active checks refresh immediately; edits/results for unaffected requirements are preserved.


## V9.1 regression coverage

- A client-confirmed decision is removed from the QA panel's unresolved/TBD list while other unanswered decisions remain visible.
- Changing a requirement to Unclear / Needs decision removes its check from an already-generated QA pack.
- QA edits, review flags and test results for unaffected requirements remain preserved.
- A revision edited after comparison cannot be promoted until compared again.
- Same-domain e-commerce scope comparison remains available.


## Headless browser interaction run

The application HTML, CSS and JavaScript were exercised together in headless Chromium. All 19 interaction checks passed. The coverage and boundary are documented in `BROWSER_INTERACTION_RESULTS.md`. This does not replace participant verification in the target Windows browser or checks of clipboard/download permissions and the public deployment.

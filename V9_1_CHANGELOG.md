# BriefReady V9.1 — post-upload reliability corrections

This update is based on a source-code review of the uploaded V9 package and the participant's manual browser findings.

## Defects corrected

1. **Resolved decisions shown as TBD:** the QA panel and QA text export now share one unresolved-items function, so client-confirmed decisions are removed from the unresolved/TBD list while remaining open questions stay visible.
2. **Stale QA after manual status changes:** changing a requirement from Confirmed to Unclear / Needs decision refreshes an already-generated QA pack. Reviewer edits, review flags and test results for unaffected checks are retained.
3. **Stale comparison promotion:** editing the revised-scope textarea after comparing invalidates the old comparison. Promotion now checks that the current textarea exactly matches the text that was compared. A fresh comparison is required after edits.
4. **Local preview exposure:** `START_LOCAL.bat` and the README's alternative command bind the static server to `127.0.0.1`, not all network interfaces.
5. **Unnecessary third-party request:** the Google Fonts import was removed. The interface uses system fallback fonts and does not request remote font assets.
6. **Misleading AI wording:** the interface now says “BriefReady proposes” rather than “AI proposes”. This matches the documented deterministic, browser-local rules implementation.

## Regression tests added

- Confirmed decisions disappear from QA TBD, while unrelated open decisions remain.
- A manually unconfirmed requirement is removed from an existing QA pack.
- Unaffected QA edits, review state and results survive that refresh.
- A stale comparison cannot authorize promotion of changed text.
- Same-domain e-commerce comparisons remain available.

## Automated verification

- JavaScript syntax: PASS
- Core smoke tests: 3/3 PASS
- Feature and workflow regressions: 34/34 PASS
- Four-domain accuracy regressions: 63/63 PASS
- **Total: 100/100 automated checks PASS**

## Release boundary

The package remains a browser-local deterministic prototype. It has no server-side database, sign-in, cloud sync, external AI integration or persistent project history. The participant must still complete the Windows manual browser checklist, including clipboard/download checks, mobile-width checks and final public-link checks. Automated tests do not prove a successful public deployment.

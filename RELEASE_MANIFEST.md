# BriefReady — CODE STORM Round 2 release manifest

- Release: V9.1 Round 2 — participant manual verification build
- App: static HTML/CSS/vanilla JavaScript, browser-local
- Start: `START_LOCAL.bat` (Windows) or `python -m http.server 8000 --bind 127.0.0.1`
- Automated checks: 100/100 passed (3 smoke + 34 feature + 63 quality)
- Static HTML audit: 51 unique IDs; all local asset references present; no third-party runtime asset requests; local HTTP root returned 200 OK
- Sample outputs: four regenerated domain-specific project briefs; no `undefined` placeholders
- Important V9 fixes: conflict clarification note gate; client-confirmed scope exclusion reconciliation; cross-domain comparison guard. V9.1 fixes: remove resolved decisions from QA TBD; refresh QA after manual status changes; invalidate stale scope comparisons; loopback-only preview server; remove remote font dependency; correct non-AI product wording
- Manual acceptance: required on participant's Windows browser; not claimed complete by this package
- Public deployment / GitHub push: not performed

See `FINAL_VERIFICATION.md`, `TEST_PLAN.md`, `V9_1_CHANGELOG.md`, `BROWSER_INTERACTION_RESULTS.md`, and `GITHUB_PUSH_AFTER_VERIFICATION.md`.

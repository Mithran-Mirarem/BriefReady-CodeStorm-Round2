# Round 3 Acceptance Test Plan

Run against both a local copy and the deployed public URL after the latest Render deploy.

## 1. Core workflow

1. Open the URL in an incognito window without signing in.
2. Load each sample scenario and analyse it.
3. Check that the original wording remains visible and every detected Confirmed / Unclear item quotes source text.
4. Check empty input, text shorter than 25 characters and text longer than 12,000 characters.
5. Edit requirement status, tick deliverables, add a deliverable, edit the brief, copy and export.

## 2. Client Reply Loop & Conflict Resolver

1. Analyse the clinic scenario.
2. Paste: `The first release should be a responsive website only; No login is required; The launch date is 30 March 2027.`
3. Confirm it creates separate platform, account-access and timeline proposals.
4. Confirm a non-conflicting proposal and verify the audit history appears.
5. Map the same reply again; duplicate proposals should not be added.
6. Resolve the timeline conflict only after entering a written clarification note.
7. Submit an intentionally ambiguous statement and use its per-item manual mapping control.
8. Replace a confirmed answer and verify the previous value remains in the history.
9. Reject a proposal and verify the rejection is recorded without changing active scope.
10. Paste an opaque token such as `yr6t2oejpihifh`; mapping must reject it, including when a manual decision is selected.
11. Attempt direct confirmation of a manually constructed / malformed proposal; the confirmation logic must reject unreadable content.
12. Confirm a concise but meaningful answer such as `Website only` remains valid.

## 3. Scope Version Diff & Change Impact

1. Analyse a request and save a baseline.
2. Compare a revision with added, removed and reworded requirements.
3. Test synonym pairs such as appointment / booking, schedule / booking, website / web application and admin / administrator.
4. Verify each modified pair displays its matching method, similarity and explanation.
5. Verify changed statements retain potential impact areas, linked decision categories and related deliverable suggestions.
6. Try comparing a different project domain; the action should be blocked.
7. Edit the revision after comparison; promotion should be blocked until it is compared again.
8. Promote a valid same-domain revision and verify the active request changes.
9. Paste a random one-token revision such as `ljehnkohfhejf`; the comparison must be blocked with zero added, removed or modified items, and the baseline must remain intact.
10. Paste a meaningful same-domain revision with at least three words; comparison should proceed normally.

## 4. Acceptance Criteria & QA Pack

1. Confirm at least two functional requirements and generate the QA pack.
2. Verify each confirmed functional requirement has Positive, Negative and Edge scenarios.
3. Verify every scenario retains the source requirement and exact evidence quote.
4. Verify Unclear and Missing requirements remain TBD and do not become generated acceptance commitments.
5. Edit a scenario, mark it reviewed, record Passed / Failed / Not tested, and add notes.
6. Regenerate the QA pack; existing scenario edits and results should remain.
7. Change a requirement status; scenarios for requirements no longer confirmed should be removed, while unrelated reviewer work remains.
8. Verify coverage is separate from execution status and exported QA text matches the UI.

## 5. Refresh and repeated actions

1. Analyse a request, create reply proposals, confirm at least one decision, save a baseline, compare a revision and generate QA scenarios.
2. Edit a QA scenario and record a test outcome.
3. Refresh the same tab. The active analysis, reply history, baseline, comparison, QA scenarios, edits and outcomes should be restored.
4. Repeat Map reply and Generate QA actions; there should be no duplicate proposals or loss of reviewer results.
5. Close the tab and open a new one; the previous tab session is not guaranteed to carry over. This is expected session-only behaviour.
6. When upgrading from the earlier Round 3 candidate, verify that unreadable saved reply proposals and invalid saved comparisons are removed during restore, while valid brief edits and QA results remain intact.

## 6. Responsive and browser checks

- Test at 390px, 768px and desktop width; verify no horizontal page overflow.
- Check keyboard focus, labels, select controls and buttons.
- Check Clipboard API behaviour over HTTPS and text export fallback.
- Watch the browser console for uncaught errors.
- Refresh the deployed URL and verify Render is serving the latest commit.

Record actual date, browser version, URL, scenario, expected result, actual result and evidence. Mark a case PASS only after a human executes it on the deployed build.

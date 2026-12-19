# BriefReady — Product Roadmap

## Round 3 delivered in V10.3

- Multi-part client reply segmentation, manual mapping, conflict review gate and decision audit history.
- Explainable scope revision matching with controlled synonyms and weighted lexical similarity.
- Positive, negative and edge-case QA scenario suggestions linked to confirmed requirements, with coverage and test execution metrics.
- Tab-scoped refresh recovery for the active workbench.
- Input-quality safeguards for client replies and revised scope text, including protection against opaque/gibberish strings, unrelated manual mappings, mixed alphanumeric noise and repeated low-information filler.
- Requirement-aware negative and edge QA scenarios for common website, clinic, campus-app and e-commerce capabilities.
- QA export generated from the live QA state so the exported counts, review flags and per-scenario results match the interface.
- Persisted QA review actions and a readability-focused system-font update that retains the existing layout and colour palette.

## V10.3 final input-quality refinement

- Manual reply mappings now need at least one topic-relevant term for the selected decision category; the confirmation function independently checks relevance.
- Scope revision validation rejects the mixed natural-language + random-token example and repeated low-information filler before any misleading diff is shown.
- Concise meaningful answers such as “Website only” remain valid for the corresponding decision category.
- New regression checks cover the exact adversarial cases shared during final manual testing.

## Future development (not claimed as completed)

1. **Persistent project workspace:** explicit save/open/archive with encrypted server-side storage, authentication, retention controls and exportable audit history.
2. **Richer requirement model:** stable requirement IDs across revisions, parent/child relationships, dependency edges and reviewer-confirmed semantic links.
3. **Broader change-impact analysis:** editable requirement-to-deliverable/dependency mapping and explicit explanation of downstream effects; avoid claiming effort or cost predictions without validation.
4. **Client collaboration:** controlled invitation and approval flow with role permissions and a tamper-evident decision history.
5. **Optional language-model assistance:** only through a disclosed provider adapter, opt-in data processing, server-side secrets, source-grounding validation and deterministic fallback. No hosted LLM is present in the current product.
6. **QA execution integration:** import/export test cases, environment metadata, attachment evidence and requirement-level execution reporting.
7. **Evaluation dataset:** build a permissioned, anonymised corpus of varied client requests and adjudicated labels to measure extraction precision, recall, false conflict rates and paraphrase handling before broadening rules.

## Product principle

Keep source evidence distinct from client decisions; make uncertainty visible; require human approval for scope changes; and never report a suggested test or inferred impact as a verified result.

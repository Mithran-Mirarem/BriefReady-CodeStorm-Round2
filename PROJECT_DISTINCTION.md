# CODE STORM BriefReady — Product distinction and integrity note

## Why the core workflow overlaps

The earlier CodeAstra entry, BriefMind, and the current CodeEncoders assignment both address a request-to-brief problem. The CodeEncoders organiser explicitly requires the central workflow: paste one client request; separate Confirmed / Unclear / Missing information; quote the original wording; create a deliverables checklist and client questions; and let the user edit and copy the brief. This overlap is therefore part of the assigned problem, not a claimed innovation.

## What is different in CODE STORM's implementation

BriefMind's distinctive workflow centred on Requirement DNA, a proposed decision-dependency map, adaptive clarification/question ordering and an earlier Scope Change Lens. Its Round 2 report described a Python/FastAPI-backed deployment and a more conventional request → extract → classify → map decisions → clarify → brief flow.

CODE STORM's CodeEncoders build uses a separately authored, browser-local HTML/CSS/vanilla-JavaScript implementation. It does not import BriefMind source code, screenshots, deployment configuration or its repository. It deliberately does not reproduce the prior dependency-map or adaptive-question-ordering modules.

The CODE STORM differentiator is a **scope commitment chain**:

1. **Evidence register** — the required request-to-brief core, retaining original source wording.
2. **Client Reply Loop & Conflict Resolver** — maps a pasted client reply to an open decision, keeps the reply quote, checks selected conflicts against the original request, and requires human review before the answer can be recorded as client-confirmed.
3. **Scope Version Diff & Change Impact** — compares a saved request baseline with a revised full request, classifies added / removed / modified sentences and suggests affected areas such as platform, access, payments, timeline, content or quality.
4. **Acceptance Criteria & QA Pack** — generates editable test-check suggestions only from Confirmed requirements, preserves each source link, lets reviewers mark a check reviewed and record Not tested / Passed / Failed, and keeps unclear or missing items as TBD.

The user-facing workflow is Capture → Resolve → Compare → Verify, rather than a dependency-graph-led clarification journey.

## Implementation boundaries

- Analysis is deterministic and runs in the browser. There is no active external LLM integration, backend, login, database or automatic client messaging in this build.
- Reply mapping, conflict detection and text diff are rule-based prototypes. They are not guaranteed to detect every paraphrase, contradiction or semantic change.
- The version comparison is sentence-level and uses lexical similarity. The displayed impact areas are suggestions, not verified downstream effects.
- Acceptance checks are draft suggestions linked to confirmed source requirements. They are not client-approved criteria until reviewed with the client.
- The current session is not persisted after a page reload.

## Integrity and disclosure

The conceptual challenge is similar because both hackathons assigned a closely related brief-to-scope task. CODE STORM should not claim the general request-to-brief concept as novel. This CodeEncoders source package is a separate implementation created for its stated build window; no BriefMind application source has been copied into it. ChatGPT assistance was used in code and documentation preparation and should be disclosed in the organiser's requested format. Any additional work by team members must be accurately represented through their actual commits, issues, tests and demonstration.

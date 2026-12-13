# V8 Scope-Classification Correction

- Separates confirmed functional requirements from named user-group context and stated relative delivery constraints in exported project briefs.
- Preserves the exact source evidence for every item.
- Keeps context and constraints out of acceptance-test generation.
- Updates the evidence-register helper text to say scope item rather than requirement.
- Adds regression checks for clinic and e-commerce brief structure and timeframe classification.

## Verification
Run `node --check app.js`, `node smoke_test.js`, `node feature_test.js` and `node quality_test.js`. Browser interaction and deployment acceptance remain separate manual release gates.

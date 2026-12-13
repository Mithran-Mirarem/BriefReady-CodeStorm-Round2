# V7 Browser-Finding Corrections

## Client Reply Loop
- Reply segmentation now treats ordinary line breaks as whitespace, avoiding sentence fragments.
- Auto-mapping requires decision-answer wording rather than any mention of a topic.
- Payment negations recognise plural forms such as “payments are not required”.
- Contradictions are flagged before confirmation; proposals are never auto-confirmed.
- Unmapped statements are labelled NEEDS MAPPING, not CONFLICT REVIEW.

## Scope Version Diff
- Comparison now recognises sentence reflow when multiple new fragments preserve all substantive tokens from one old sentence.
- Related paraphrases are paired as modifications using normalized content-word overlap.
- Extra concepts such as SMS remain visible as a scope modification rather than being silently absorbed into an unchanged match.
- Impact links remain suggestions and require human review.

## Verification
The package's Node smoke, feature and domain-quality suites were run after these changes. Browser interaction must still be repeated locally.

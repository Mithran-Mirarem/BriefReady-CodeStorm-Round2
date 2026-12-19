# Deploy BriefReady on Render

BriefReady is a static HTML/CSS/JavaScript app. No build step, backend or environment variables are required.

## Render configuration

- Service type: Static Site
- Repository: `Mithran-Mirarem/BriefReady-CodeStorm-Round2`
- Branch: `main`
- Root directory: blank
- Build command: blank (or `echo "No build step required"` if the dashboard requires a command)
- Publish directory: `.`
- Environment variables: none

## Release steps

1. Run `RUN_TESTS.bat` locally (or the five Node commands in README).
2. Review the changed files and commit the Round 3 source and documentation.
3. Push to the connected branch.
4. Open the Render service and wait for a successful deploy of the new commit.
5. Open https://briefready-codestorm-round2.onrender.com in a private/incognito window.
6. Complete the relevant scenarios in `ROUND3_TEST_PLAN.md`.
7. Record the exact deployed commit hash and test evidence in the final report.

Do not submit the old live URL as proof that the new code is deployed until Render's latest deploy shows the Round 3 commit and the public page reflects V10.3.

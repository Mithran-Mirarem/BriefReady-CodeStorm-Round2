# GitHub push — only after Windows manual verification

Do not push until the V9 manual release checklist in `TEST_PLAN.md` passes on your laptop.

1. Extract the release ZIP.
2. Open the `codestorm_briefready_round2` folder in VS Code.
3. Run `START_LOCAL.bat` and complete the V9 manual checks.
4. Run `RUN_TESTS.bat` with Node.js installed; confirm all 100 automated checks pass and review `BROWSER_INTERACTION_RESULTS.md`.
5. Inspect the four regenerated examples in `sample_outputs/` and the release notes.
6. Create an empty GitHub repository (do not add a README/license/gitignore from GitHub if the local folder already contains the files).
7. Open a terminal in this folder and run:

```bash
git init
git add .
git status
git commit -m "BriefReady Round 2 V9.1 manual verification"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Replace the remote URL with the actual repository URL. Do not commit private credentials, `.env` files, API keys or personal data. This V9 prototype does not require credentials or a backend.

After pushing, open the GitHub repository in a signed-out/incognito window and confirm the source files and README are publicly readable. Deploy the static site separately and test the live URL in the same way before entering either URL in the submission form.

# Publish BriefReady for judges (GitHub Pages)

This guide publishes the same static app contained in this folder. It does not require a backend, API key, build command or plugin.

## A. Create the public source repository

1. Sign in to GitHub using the team's account.
2. Create a new repository, for example `briefready-codestorm`.
3. Set repository visibility to **Public**.
4. Upload these application files to the repository root:
   - `index.html`
   - `styles.css`
   - `app.js`
5. Also upload `README.md`, `TEST_PLAN.md`, `ROUND2_SUBMISSION_NOTES.md`, `PROJECT_DISTINCTION.md`, `CHANGELOG_ROUND2_UI.md`, `smoke_test.js`, `feature_test.js` and this guide.
6. Commit the files to the `main` branch.
7. Copy the repository's public URL for the Round 2 form.

## B. Enable the public product website

1. Open the repository's **Settings**.
2. Open **Pages** in the left navigation.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`; save.
5. Wait for GitHub Pages to finish publishing. The product URL is normally:

   `https://YOUR-GITHUB-USERNAME.github.io/briefready-codestorm/`

6. Open the generated URL. Do not guess or submit the URL until GitHub Pages shows it as published.

## C. Judge-access verification

1. Open a private/incognito browser window where you are not signed in to GitHub.
2. Paste the public Pages URL. Confirm the app loads without authentication.
3. Run a sample request and verify the results, evidence, missing decisions, checklist, editable brief and export.
4. Copy the final product URL and repository URL into the Round 2 submission form.

## D. Keep the two links distinct

- **Working project link:** the published GitHub Pages website.
- **Source-code repository link:** the public GitHub repository.

Do not paste the repository URL into the working-project field. Do not submit a localhost address. The source repository alone is not the product.

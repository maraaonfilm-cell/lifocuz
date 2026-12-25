# Activate Lifocuz website enquiry capture

The package builder and Contact page send enquiries to this Google Apps Script. Complete the one-time setup below.

## 1. Create the Apps Script project

1. Sign in to the Google account where you want Lifocuz enquiries and the lead sheet to live.
2. Open https://script.google.com/home/start
3. Create a new project named **Lifocuz Website Enquiries**.
4. Replace the starter code in Code.gs with the complete contents of this repository file: `lead-capture/Code.gs`.
5. Save the project.

## 2. Deploy it as a web app

1. Click **Deploy** → **New deployment**.
2. Select the gear icon / deployment type and choose **Web app**.
3. Description: **Lifocuz website enquiry capture**.
4. Execute as: **Me**.
5. Who has access: **Anyone**.
6. Click **Deploy** and approve the Google permission prompts.
7. Copy the **Web app URL**. It should start with `https://script.google.com/macros/s/` and end with `/exec`.

The endpoint is necessarily public because the static website submits to it. Never put private Google credentials or a spreadsheet ID in the website. Monitor incoming leads for spam.

## 3. Add the URL to the website

1. Open `lead-capture/enquiry.js` in the GitHub repository.
2. Find this line near the enquiry handler:
   `const LEAD_ENDPOINT = '...';`
3. Replace the placeholder text with your copied Web app URL, keeping the single quotes.
4. Commit the change to the `main` branch.

## 4. Test it

1. Wait for GitHub Pages to publish the change.
2. Open the package builder and submit a test enquiry using your own details.
3. The first valid enquiry automatically creates a Google Sheet named **Lifocuz Website Enquiries**, with an **Enquiries** tab.
4. Check that the test row appears and that a notification email reaches `lifocuzcreatives@gmail.com`.
5. Delete the test row once you have confirmed the flow.

## What is recorded

Submission time, name, phone, wedding date, venue, estimated package total, selected services, message, source and status (initially **New**).

The script runs under the Google account that deploys it. That account owns the spreadsheet and authorises notification emails. If you change the script after deployment, use **Deploy → Manage deployments → Edit → New version → Deploy** so the live web app uses the updated code.

## Important

- Both the package builder and Contact page use the same endpoint, with different Source labels.
- The existing no-cors transport is retained; the website cannot reliably verify Apps Script’s response. The form reports a request sent, not confirmed receipt. Check the Sheet and notification email when testing both forms. WhatsApp is provided as a fallback.
- Keep access to the Google account secure and only share the resulting Sheet with people who should see customer contact details.

## Updating an already-live deployment

The revised Code.gs includes formula-injection protection, a script lock, payload validation and handling for email failure after saving. Repository changes do **not** automatically change a live Apps Script deployment. Update the existing Apps Script project, then deploy a new version of the existing web app to retain its endpoint and Sheet. Confirm both forms and email delivery using a clearly identified test enquiry.

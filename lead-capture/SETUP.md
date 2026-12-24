# Activate Lifocuz website enquiry capture

The package builder is prepared to send enquiries to this Google Apps Script. Complete the one-time setup below.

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

Do not share the URL publicly; it is the website's submission endpoint.

## 3. Add the URL to the website

1. Open `build-your-package.html` in the GitHub repository.
2. Find this line near the enquiry handler:
   `const LEAD_ENDPOINT = 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE';`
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

- The website currently sends the package-builder enquiry to this endpoint. The general Contact page has not yet been converted into a form.
- A successful browser submission uses a no-cors request, so the page cannot read a detailed response from Google. Confirm the test by checking the sheet and notification email.
- Keep access to the Google account secure and only share the resulting Sheet with people who should see customer contact details.

# Lifocuz Weddings | Hosting handoff

**Publish only the contents of `public_html/`.** The home page is `public_html/index.html`. Use a static host with HTTPS. No build, package installation or database is required.

## Deploy

1. Extract the ZIP. In the extracted folder, locate `public_html/index.html`.
2. Back up any existing destination site. Set the host’s publish directory to `public_html`, or copy everything **inside** that folder to the web root. The home page must land at `/index.html`, without an extra directory layer. Keep this guide and the checksums outside the web root.
3. Serve directory paths through their own `index.html`. Preserve the original folder names, letter case, file names, URL fragments and query parameters. Avoid a catch-all rewrite to the home page.
4. Preview on a staging URL or run `python3 -m http.server 8000 --directory public_html` from the extracted folder and open http://localhost:8000/. Use HTTP for preview so the homepage configuration loads.

## File guide

| Path inside public_html | Purpose |
| --- | --- |
| `index.html`, `homepage-images.json` | Home page, image choices and crop settings |
| `assets/css/` | Styles, typography, layout, mobile rules and interactions |
| `assets/js/` | Navigation, FAQ chatbot, calculator, enquiries, trial, films and interactions |
| `images/`, `fonts/` | Photographs, brand mark, local fonts and their licences |
| `wedding-photography-packages-chennai/`, `build-your-package.html` | Packages and the custom estimate builder |
| `wedding-journal/` | Journal and its article folders |
| Other page folders | Individual service, trial, contact, information and policy pages |
| `robots.txt`, `sitemap.xml` | Search crawler instructions and site URLs |

## Domain cutover

The approved copy still references `https://maraaonfilm-cell.github.io/lifocuz/` in canonical links, social metadata, structured data, the sitemap and robots.txt. Once the owner confirms a permanent domain, update these URLs together in a separate release. Keep the correct deployment path and trailing slash. The current handoff makes no domain or DNS changes.

## Acceptance checks

- Open home and a nested journal article directly, then refresh. Confirm the logo, web fonts, photographs and FAQ links work.
- On mobile and desktop, check the three package WhatsApp drafts. Each should contain the correct package and price. Customise a package and verify that changing a service updates the estimate and draft. No message needs to be sent.
- Keep the existing Google Apps Script connection in `assets/js/enquiry.js`. The form depends on that external deployment. With the owner's approval, send a labelled test from the new host and verify the row in the owner's Google Sheet. Opening WhatsApp does not create a Sheet row.
- YouTube, WhatsApp and the enquiry endpoint rely on external services. If the host applies a content security policy, verify these services and the existing inline scripts and styles in staging.
- Check the trial page and the contact form. Google Analytics and Meta IDs are blank in this snapshot. Leave them unchanged unless the owner requests tracking.

## Version

This is a hosting snapshot of [the approved source](https://github.com/maraaonfilm-cell/lifocuz/tree/792ea2707ee1d55aa18040b3604c30e0d4d19b14). The source branch remains separate. CSS and JavaScript have been grouped by type and their relative paths adjusted. The original photos, internal image editor, automated tests and server-side Apps Script source remain in the source repository. No server-side code belongs in the upload.

`SHA256SUMS.txt` lists all 71 files for optional integrity checking. From the extracted folder run `sha256sum -c SHA256SUMS.txt` on Linux.

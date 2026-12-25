/**
 * Lifocuz Weddings — website enquiry capture
 * Deploy as a Google Apps Script Web App:
 * Execute as: Me
 * Who has access: Anyone
 *
 * The first valid enquiry creates a Google Sheet in the deploying Google account.
 * Enquiries are appended to that sheet and emailed to lifocuzcreatives@gmail.com.
 */
const OWNER_EMAIL = 'lifocuzcreatives@gmail.com';
const SHEET_NAME = 'Lifocuz Website Enquiries';
const PROPERTY_KEY = 'LIFOCUZ_ENQUIRY_SHEET_ID';

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '{}';
    if (raw.length > 20000) return json_({ ok: false, error: 'Enquiry is too long.' });
    const payload = JSON.parse(raw);
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return json_({ ok: false, error: 'Invalid enquiry.' });

    // Quiet bot trap. Real form submissions leave this empty.
    if (payload.website) return json_({ ok: true });

    const name = clean_(payload.name, 120);
    const phone = clean_(payload.phone, 20);
    if (!name || !/^\d{10}$/.test(phone)) {
      return json_({ ok: false, error: 'Please provide a name and valid 10-digit phone number.' });
    }

    const now = new Date();
    const total = Number(payload.total || 0);
    if (!Number.isFinite(total) || total < 0) return json_({ ok: false, error: 'Invalid total.' });
    const selection = Array.isArray(payload.selection)
      ? payload.selection.slice(0, 50).filter(function(item) { return item && typeof item === 'object' && !item.subtotal; }).map(function (item) {
          return clean_(item.name, 160) + ' × ' + Math.max(0, Number(item.q || 0) || 0) + ' — ₹' + Math.max(0, Number(item.sum || 0) || 0);
        }).join('\n')
      : clean_(payload.selection, 4000);

    const row = [
      now,
      sheetText_(name),
      "'" + phone,
      sheetText_(clean_(payload.date, 40)),
      sheetText_(clean_(payload.venue, 250)),
      total,
      sheetText_(selection),
      sheetText_(clean_(payload.message, 2000)),
      sheetText_(clean_(payload.source || 'Website', 100)),
      'New'
    ];
    // Serialize first-sheet creation and row append; do not hold the lock during email.
    const lock = LockService.getScriptLock();
    let sheet;
    lock.waitLock(10000);
    try { sheet = getSheet_(); sheet.appendRow(row); SpreadsheetApp.flush(); }
    finally { lock.releaseLock(); }

    const subject = 'New Lifocuz website enquiry — ' + name;
    const body = [
      'A new enquiry was submitted through the Lifocuz website.',
      '',
      'Name: ' + name,
      'Phone: ' + phone,
      'Wedding date: ' + clean_(payload.date, 40),
      'Venue: ' + clean_(payload.venue, 250),
      'Estimated total: ₹' + total.toLocaleString('en-IN'),
      '',
      'Selected services:',
      selection || 'Not specified',
      '',
      'Message: ' + clean_(payload.message, 2000),
      '',
      'Lead sheet: ' + sheet.getParent().getUrl()
    ].join('\n');
    // A saved lead must not be reported as failed just because email delivery failed.
    try { MailApp.sendEmail(OWNER_EMAIL, subject, body); }
    catch (mailError) { console.error('Lead saved; email notification failed.', mailError); }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Unable to save this enquiry right now.' });
  }
}

function getSheet_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(PROPERTY_KEY);
  let ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) {}
  }
  if (!ss) {
    ss = SpreadsheetApp.create(SHEET_NAME);
    props.setProperty(PROPERTY_KEY, ss.getId());
  }
  let sheet = ss.getSheetByName('Enquiries');
  if (!sheet) sheet = ss.insertSheet('Enquiries');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Submitted at', 'Name', 'Phone', 'Wedding date', 'Venue / location',
      'Estimated total (INR)', 'Selected services', 'Message', 'Source', 'Status'
    ]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, 10).setFontWeight('bold');
  }
  return sheet;
}

function clean_(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);
}

// User-controlled cells must never be interpreted as spreadsheet formulas.
function sheetText_(value) {
  const text = String(value == null ? '' : value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

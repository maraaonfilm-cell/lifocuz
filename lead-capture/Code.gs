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
    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Quiet bot trap. Real form submissions leave this empty.
    if (payload.website) return json_({ ok: true });

    const name = clean_(payload.name, 120);
    const phone = clean_(payload.phone, 20);
    if (!name || !/^\d{10}$/.test(phone)) {
      return json_({ ok: false, error: 'Please provide a name and valid 10-digit phone number.' });
    }

    const sheet = getSheet_();
    const now = new Date();
    const selection = Array.isArray(payload.selection)
      ? payload.selection.map(function (item) {
          return [clean_(item.name, 160), Number(item.q || 0), Number(item.sum || 0)].join(' × ');
        }).join('\n')
      : clean_(payload.selection, 4000);

    const row = [
      now,
      name,
      phone,
      clean_(payload.date, 40),
      clean_(payload.venue, 250),
      Number(payload.total || 0),
      selection,
      clean_(payload.message, 2000),
      clean_(payload.source || 'Website', 100),
      'New'
    ];
    sheet.appendRow(row);

    const subject = 'New Lifocuz website enquiry — ' + name;
    const body = [
      'A new enquiry was submitted through the Lifocuz website.',
      '',
      'Name: ' + name,
      'Phone: ' + phone,
      'Wedding date: ' + clean_(payload.date, 40),
      'Venue: ' + clean_(payload.venue, 250),
      'Estimated total: ₹' + Number(payload.total || 0).toLocaleString('en-IN'),
      '',
      'Selected services:',
      selection || 'Not specified',
      '',
      'Message: ' + clean_(payload.message, 2000),
      '',
      'Lead sheet: ' + sheet.getParent().getUrl()
    ].join('\n');
    MailApp.sendEmail(OWNER_EMAIL, subject, body);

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

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

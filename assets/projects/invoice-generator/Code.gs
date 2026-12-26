/**
 * Invoice Generator
 * Google Sheets + Google Docs + Google Apps Script
 *
 * Each row on the "Invoices" sheet with Status "Pending" (or blank) becomes a
 * PDF invoice built from a Google Docs template. The PDF is saved to a Drive
 * folder and emailed to the client, and the row is updated with the result.
 *
 * See README.md for setup.
 */

const SHEET_NAME = 'Invoices';

const COL = {
  INVOICE_NO: 'Invoice No',
  CLIENT_NAME: 'Client Name',
  CLIENT_EMAIL: 'Client Email',
  DESCRIPTION: 'Description',
  QUANTITY: 'Quantity',
  UNIT_PRICE: 'Unit Price',
  TAX_RATE: 'Tax Rate',
  ISSUE_DATE: 'Issue Date',
  DUE_DATE: 'Due Date',
  STATUS: 'Status',
  PDF_LINK: 'PDF Link',
  SENT_AT: 'Sent At'
};

const STATUS = { PENDING: 'Pending', SENT: 'Sent' };
const ERROR_PREFIX = 'Error: ';

// ---------- Menu & setup ----------

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Invoices')
    .addItem('Send all pending invoices', 'processPendingRows')
    .addItem('Send invoice for selected row', 'processSelectedRow')
    .addSeparator()
    .addItem('Set up sheet headers', 'setupSheet')
    .addItem('Turn on auto-send (every 15 min)', 'installTrigger')
    .addToUi();
}

/** Writes the header row if the sheet is empty. */
function setupSheet() {
  const sheet = getSheet_();
  if (sheet.getLastRow() === 0) {
    const headers = Object.values(COL);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  SpreadsheetApp.getActive().toast('Headers are ready.');
}

/** Replaces any existing auto-send trigger with a 15-minute one. */
function installTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'processPendingRows')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('processPendingRows').timeBased().everyMinutes(15).create();
  SpreadsheetApp.getActive().toast('Auto-send is on. Checking every 15 minutes.');
}

// ---------- Entry points ----------

/** Sends every row whose Status is blank or "Pending". Safe to run on a timer. */
function processPendingRows() {
  withLock_(() => {
    const sheet = getSheet_();
    const h = getHeaderMap_(sheet);
    const values = sheet.getDataRange().getValues();
    let sent = 0;

    for (let i = 1; i < values.length; i++) {
      const status = String(values[i][h[COL.STATUS]] || '').trim();
      if (status !== '' && status !== STATUS.PENDING) continue; // already sent or failed
      if (!values[i][h[COL.INVOICE_NO]] && !values[i][h[COL.CLIENT_EMAIL]]) continue; // blank row
      if (sendRow_(sheet, h, i + 1, values[i])) sent++;
    }
    SpreadsheetApp.getActive().toast('Invoices sent: ' + sent);
  });
}

/** Sends the invoice for the row the cursor is on. */
function processSelectedRow() {
  withLock_(() => {
    const sheet = getSheet_();
    const row = sheet.getActiveRange().getRow();
    if (row < 2) {
      SpreadsheetApp.getUi().alert('Select a data row, not the header.');
      return;
    }
    const h = getHeaderMap_(sheet);
    const values = sheet.getRange(row, 1, 1, sheet.getLastColumn()).getValues()[0];
    const status = String(values[h[COL.STATUS]] || '').trim();
    if (status === STATUS.SENT) {
      SpreadsheetApp.getUi().alert('This invoice was already sent. Set Status back to "Pending" to send it again.');
      return;
    }
    const ok = sendRow_(sheet, h, row, values);
    SpreadsheetApp.getActive().toast(ok ? 'Invoice sent.' : 'Failed. See the Status column.');
  });
}

// ---------- Core pipeline ----------

/** Builds the PDF, emails it, and writes the result back to the row. */
function sendRow_(sheet, h, row, values) {
  const statusCell = sheet.getRange(row, h[COL.STATUS] + 1);
  try {
    const invoice = buildInvoice_(values, h);
    const pdfFile = createPdf_(invoice);
    sheet.getRange(row, h[COL.PDF_LINK] + 1).setValue(pdfFile.getUrl());
    sendEmail_(invoice, pdfFile);
    sheet.getRange(row, h[COL.SENT_AT] + 1).setValue(new Date());
    statusCell.setValue(STATUS.SENT);
    return true;
  } catch (e) {
    statusCell.setValue(ERROR_PREFIX + e.message);
    console.error('Row ' + row + ': ' + e.message);
    return false;
  }
}

/** Validates a row and computes every value the template needs. */
function buildInvoice_(values, h) {
  const get = key => values[h[key]];

  const invoiceNo = String(get(COL.INVOICE_NO) || '').trim();
  const clientName = String(get(COL.CLIENT_NAME) || '').trim();
  const clientEmail = String(get(COL.CLIENT_EMAIL) || '').trim();
  const description = String(get(COL.DESCRIPTION) || '').trim();
  const qty = Number(get(COL.QUANTITY));
  const unitPrice = Number(get(COL.UNIT_PRICE));
  let taxRate = Number(get(COL.TAX_RATE) || 0);

  if (!invoiceNo) throw new Error('Invoice No is required.');
  if (!clientName) throw new Error('Client Name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) throw new Error('Client Email is not a valid address.');
  if (!description) throw new Error('Description is required.');
  if (!(qty > 0)) throw new Error('Quantity must be a number greater than 0.');
  if (!(unitPrice >= 0)) throw new Error('Unit Price must be a number, 0 or more.');
  if (!(taxRate >= 0)) throw new Error('Tax Rate must be a number, 0 or more.');
  if (taxRate > 1) taxRate = taxRate / 100; // accepts 12 or 0.12 for 12%

  const issueDate = toDate_(get(COL.ISSUE_DATE)) || new Date();
  const dueDate = toDate_(get(COL.DUE_DATE)) || new Date(issueDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  const subtotal = round2_(qty * unitPrice);
  const tax = round2_(subtotal * taxRate);
  const total = round2_(subtotal + tax);

  const fields = {
    INVOICE_NO: invoiceNo,
    ISSUE_DATE: fmtDate_(issueDate),
    DUE_DATE: fmtDate_(dueDate),
    COMPANY_NAME: getSetting_('COMPANY_NAME'),
    CLIENT_NAME: clientName,
    CLIENT_EMAIL: clientEmail,
    DESCRIPTION: description,
    QUANTITY: String(qty),
    UNIT_PRICE: formatMoney_(unitPrice),
    SUBTOTAL: formatMoney_(subtotal),
    TAX_RATE: (Math.round(taxRate * 10000) / 100) + '%',
    TAX: formatMoney_(tax),
    TOTAL: formatMoney_(total)
  };

  return { invoiceNo, clientName, clientEmail, fields };
}

/** Copies the Docs template, fills the placeholders, exports to PDF, and saves it to Drive. */
function createPdf_(invoice) {
  const folder = DriveApp.getFolderById(getSetting_('OUTPUT_FOLDER_ID'));
  const template = DriveApp.getFileById(getSetting_('TEMPLATE_DOC_ID'));
  const copy = template.makeCopy('tmp-' + invoice.invoiceNo, folder);

  try {
    const doc = DocumentApp.openById(copy.getId());
    const body = doc.getBody();
    Object.keys(invoice.fields).forEach(key => {
      body.replaceText(escapeRegex_('{{' + key + '}}'), escapeReplacement_(invoice.fields[key]));
    });
    doc.saveAndClose();

    const pdfBlob = copy.getAs(MimeType.PDF).setName(safeFileName_(invoice.invoiceNo) + '.pdf');
    return folder.createFile(pdfBlob);
  } finally {
    copy.setTrashed(true); // the filled-in Doc is temporary; only the PDF is kept
  }
}

function sendEmail_(invoice, pdfFile) {
  const company = getSetting_('COMPANY_NAME');
  MailApp.sendEmail({
    to: invoice.clientEmail,
    name: company,
    subject: 'Invoice ' + invoice.invoiceNo + ' from ' + company,
    body:
      'Hi ' + invoice.clientName + ',\n\n' +
      'Please find attached invoice ' + invoice.invoiceNo +
      ' for ' + invoice.fields.TOTAL + ', due ' + invoice.fields.DUE_DATE + '.\n\n' +
      'Thank you,\n' + company,
    attachments: [pdfFile.getBlob()]
  });
}

// ---------- Helpers ----------

function getSheet_() {
  const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Sheet "' + SHEET_NAME + '" not found.');
  return sheet;
}

/** Maps each column name to its 0-based index, so columns can be reordered safely. */
function getHeaderMap_(sheet) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const map = {};
  headers.forEach((name, i) => { map[String(name).trim()] = i; });
  Object.values(COL).forEach(name => {
    if (map[name] === undefined) {
      throw new Error('Missing column "' + name + '". Run Invoices > Set up sheet headers.');
    }
  });
  return map;
}

/** Script properties are set in Project Settings (see README). */
function getSetting_(key, fallback) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (value) return value;
  if (fallback !== undefined) return fallback;
  throw new Error('Missing script property "' + key + '". See README.');
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    SpreadsheetApp.getActive().toast('Another run is in progress. Try again shortly.');
    return;
  }
  try {
    fn();
  } finally {
    lock.releaseLock();
  }
}

function toDate_(value) {
  if (value instanceof Date && !isNaN(value)) return value;
  if (value === '' || value === null || value === undefined) return null;
  const d = new Date(value);
  if (isNaN(d)) throw new Error('Invalid date: ' + value);
  return d;
}

function fmtDate_(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'MMM dd, yyyy');
}

function formatMoney_(n) {
  const symbol = getSetting_('CURRENCY_SYMBOL', '$');
  return symbol + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function round2_(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function safeFileName_(name) {
  return String(name).replace(/[\/\\:*?"<>|]/g, '-');
}

function escapeRegex_(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeReplacement_(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/\$/g, '\\$');
}

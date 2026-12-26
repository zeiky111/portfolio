# Invoice Generator

Turns a row in a Google Sheet into a PDF invoice and emails it to the client.

Built with Google Sheets, Google Docs, and Google Apps Script.

## How it works

1. You add a row to the **Invoices** sheet and leave Status blank or set it to **Pending**.
2. The script copies a Google Docs invoice template, fills in the placeholders, and exports the result as a PDF.
3. The PDF is saved to a Drive folder and emailed to the client.
4. The row is updated with the PDF link, the sent time, and Status **Sent**.
5. If something fails (bad email, missing value), Status shows **Error: ...** with the reason. Fix the row, set Status back to **Pending**, and it will retry.

## Setup

### 1. Spreadsheet
Create a Google Sheet with a tab named `Invoices`. Open **Extensions > Apps Script** from the sheet, then run **Invoices > Set up sheet headers** from the menu.

Columns (order does not matter; the script reads the header names):

| Column | Example | Notes |
|---|---|---|
| Invoice No | INV-1001 | Required |
| Client Name | Jane Cruz | Required |
| Client Email | jane@example.com | Required |
| Description | Website design, 3 pages | Required |
| Quantity | 1 | Must be greater than 0 |
| Unit Price | 1500 | 0 or more |
| Tax Rate | 12 | Percent (12 or 0.12 both mean 12%). Leave blank for none |
| Issue Date | 2026-12-26 | Blank = today |
| Due Date | 2027-01-25 | Blank = 30 days after issue |
| Status | | Blank or Pending = will send. Managed by the script |
| PDF Link | | Written by the script |
| Sent At | | Written by the script |

### 2. Invoice template (Google Doc)
Create a Google Doc with your invoice layout and these placeholders where the values should go:

```
{{COMPANY_NAME}}
Invoice {{INVOICE_NO}}
Issued: {{ISSUE_DATE}}     Due: {{DUE_DATE}}

Bill to: {{CLIENT_NAME}} ({{CLIENT_EMAIL}})

Description: {{DESCRIPTION}}
Quantity: {{QUANTITY}}
Unit price: {{UNIT_PRICE}}

Subtotal: {{SUBTOTAL}}
Tax ({{TAX_RATE}}): {{TAX}}
Total: {{TOTAL}}
```

Copy the Doc ID from its URL: `docs.google.com/document/d/<THIS_PART>/edit`.

### 3. Output folder
Create a folder in Google Drive for the PDFs. Copy its ID from the URL: `drive.google.com/drive/folders/<THIS_PART>`.

### 4. Script properties
In the Apps Script editor, go to **Project Settings > Script properties** and add:

| Property | Value |
|---|---|
| `TEMPLATE_DOC_ID` | ID of the invoice template Doc |
| `OUTPUT_FOLDER_ID` | ID of the PDF output folder |
| `COMPANY_NAME` | Your business name (used in the email and invoice) |
| `CURRENCY_SYMBOL` | Optional, default `$` |

### 5. Code
Paste `Code.gs` into the Apps Script editor (replacing the default code) and save.

### 6. Authorize and test
1. Reload the spreadsheet. An **Invoices** menu appears.
2. Add a test row with your own email as Client Email and Status blank.
3. Choose **Invoices > Send invoice for selected row**. Approve the permission prompts the first time (Drive, Docs, Gmail).
4. Check the PDF in your output folder and the email in your inbox.

### 7. Optional: automatic sending
Choose **Invoices > Turn on auto-send (every 15 min)**. Any row with a blank or Pending Status is sent on the next check.

## Limits and notes

- Emails are sent from the Google account that owns the script. Gmail allows about 100 emails a day for consumer accounts and about 1,500 for Google Workspace.
- One row produces one invoice with one line item. For several line items, extend `buildInvoice_` and the template.
- If an email fails after the PDF was created, the row shows Error and the PDF remains in the output folder. Setting Status back to Pending creates a new PDF.

# BillSathi – Version 1.0 starter

A mobile-first, installable PWA starter for Nepal-focused shop billing.

## Included in this prototype
- Add/remove invoice line items with quantity and rate
- Editable discount (fixed amount or percentage)
- Editable VAT rate and VAT mode (exclusive, inclusive, none)
- Automatic subtotal, taxable amount, VAT and grand total
- Business profile: name, address, phone, PAN, VAT, logo and signature
- Save bills locally, browse history, reopen and delete bills
- Print / Save as PDF using the browser print dialog
- Export/import local JSON backup
- Service worker shell cache for offline use after first successful load
- No ads, no paid SDKs, no external runtime dependencies

## Run locally
Serve this folder from a local web server (service workers require localhost or HTTPS). For example:
`python -m http.server 8000`
Then open `http://localhost:8000`.

## Install on phones
Deploy the folder to an HTTPS host. On Android, open the URL in Chrome and choose Install app / Add to Home Screen. On iPhone, open in Safari, tap Share, then Add to Home Screen.

## Important limitations before real commercial launch
- This is a prototype, not a certified Nepal tax-invoice system. Verify current IRD invoice, PAN/VAT, rounding, numbering, record-retention and fiscal-device requirements with a qualified Nepal tax professional / IRD before commercial use.
- Data currently stays in this browser/device. There is no cloud sync, user login, multi-device access or central admin panel yet. Export backups regularly.
- VAT calculation options are generic tools; users are responsible for selecting the legally correct tax treatment.
- Fonepay, eSewa and bank dynamic QR/payment confirmation are NOT connected. A valid merchant agreement, API documentation, credentials, server-side integration, security review and provider approval are required. Do not treat a QR image as payment confirmation.
- Printing is browser-based; test A4 and thermal printer layouts on target devices.
- The logo and signature images are stored in local browser storage; use small image files.

## Suggested next development milestones
1. Confirm invoice fields and compliant tax calculations with Nepal requirements.
2. Add automated tests for arithmetic, rounding and invoice numbering.
3. Add secure account system and encrypted cloud backup/sync.
4. Add provider-approved payment QR and verified payment status.
5. Add multi-business, customer/product catalogue, stock and reporting.
6. Package native Android/iOS builds and complete Play Store / App Store review.

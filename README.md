# Certificate Maker

A fast, zero-backend web app for previewing and generating personalized PDF certificates directly in the browser. Built with vanilla HTML, CSS, JavaScript, `pdf-lib`, `fontkit`, `pdf.js`, and `JSZip`.

## Features

- **Built-in Themes (Free & Pro)** — Switch between 3 Free themes (*Classic CB*, *Minimal Slate*, *Fresh Mint*) and 3 Pro designer themes (*Royal Navy & Gold*, *Midnight Executive*, *Botanical Laurel*) rendered as sharp vector PDFs.
- **Editable Certificate Details** — On vector themes, customize the organization, title, intro line, description, issue date, certificate ID, and both signatories.
- **Paid Themes & Membership (Demo Mode)** — Preview Pro themes with a subtle `PRO PREVIEW` watermark, unlock individual themes (`₹199` one-time), or activate Pro Membership (`₹499/mo` or `₹2,999/yr`) via the plans modal or demo license keys (`CB-PRO-DEMO`, `CB-ROYAL-DEMO`, `CB-MIDNIGHT-DEMO`, `CB-BOTANICAL-DEMO`). Checkout is simulated locally via `localStorage` until wired to Razorpay/Stripe and a backend.
- **Live certificate preview** — See recipient names rendered on the PDF template in real time as you type, with an optional alignment-guide overlay.
- **Smart auto-scaling & alignment** — Default coordinates align cleanly with each theme's grid, and long names automatically shrink to stay within margins.
- **Batch export** — Paste multiple names (one per line) or import a `.csv` / `.txt` file, cycle through individual previews, and export either:
  - A **ZIP archive** of individual PDFs (with duplicate-safe filenames), or
  - A single **merged multi-page PDF**.
- **Text position & style controls** — Adjust alignment (left/center/right), font size, X/Y coordinates, maximum width, and text color.
- **Custom template & font upload** — Swap in your own `.pdf` template or `.ttf`/`.otf` font entirely client-side. Nothing leaves your browser.
- **Accessible & responsive** — Semantic landmarks, keyboard-navigable tabs, native `<dialog>` plans modal, live error announcements synchronized with `:user-invalid`, and automatic light/dark theme support with manual override.

## Running Locally

Because the app fetches `CBcert.pdf` and `Sanchez-Regular.ttf`, browsers block running it directly via `file://`. Serve the folder over HTTP using any static server:

```bash
# Python 3
python3 -m http.server 8080

# Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Project Files

| File | Description |
| --- | --- |
| `index.html` | Semantic markup, accessible controls, native `<dialog>` modal, and local script references |
| `styles.css` | Responsive design system with light/dark theme tokens, theme gallery, and pricing dialog |
| `themes.js` | Vector PDF generators for built-in Free & Pro themes plus watermark helper |
| `index.js` | PDF generation, live canvas preview, entitlements, batch export, validation, and uploads |
| `vendor/` | Locally bundled `pdf-lib@1.17.1`, `@pdf-lib/fontkit@1.1.1`, `pdfjs-dist@3.11.174`, and `jszip@3.10.1` |
| `filesaver.js` | Vendored `FileSaver.js` helper for reliable file downloads |
| `CBcert.pdf` | Default A4 landscape (`842 × 595` pt) raster certificate template (*Classic CB*) |
| `Sanchez-Regular.ttf` | Default TrueType font embedded in generated PDFs |

## Notes

- The default `CBcert.pdf` template (*Classic CB*) includes a baked-in date (`August 19, 2020`) and placeholder signatories. Switch to any of the 5 vector themes to edit wording and dates directly, or upload a custom PDF template in **Custom template & font**.
- Non-Latin scripts or emojis may require uploading a Unicode-capable `.ttf`/`.otf` font, as `Sanchez-Regular.ttf` only covers Latin glyphs.
- All JavaScript dependencies are bundled locally under `vendor/`, so the app works fully offline without relying on external CDNs.
- **Production monetization note**: Demo unlocks are stored in `localStorage` purely for previewing the UX. For real paid themes/memberships, integrate a payment gateway (e.g., Razorpay or Stripe) and validate purchase entitlements or license keys on a backend server.

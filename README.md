# Certify Studio

A client-side certificate design studio featuring **102 categorized original vector themes**, a **visual drag-and-drop editor**, **My Library** (purchased templates & saved designs), **export history**, and **batch PDF/ZIP generation** — all running locally in the browser with zero backend required.

## Highlights

- **102 Categorized Certificate Themes** across 8 categories (30 Free + 72 Pro) and 10 distinct vector layout architectures (*Classic Frame*, *Royal Ornate*, *Editorial Left*, *Sidebar Stripe*, *Angled Banner*, *Dark Luxury*, *Minimal Borderless*, *Ribbon Crest*, *Botanical Ring*, *Split Panel*):
  - Academic & Graduation (14)
  - Corporate & Business (14)
  - Tech & Coding (14)
  - Workshops & Courses (12)
  - Appreciation & Awards (12)
  - Sports & Events (12)
  - Creative & Design (12)
  - Kids & School (12)
- **Interactive Visual Editor**:
  - Click any text or image element to select, **drag to move** with magnetic center snap guides, **double-click** text to edit directly on canvas, and drag corner handles to resize.
  - Add custom headings, body notes, distinction tags, unique Certificate IDs, PNG/JPG **logos & handwritten signatures**, custom background images, and custom `.ttf`/`.otf` fonts.
  - Full style inspector (font family, size, color swatches, alignment, box width, opacity, layer ordering, duplicate, delete, center snap), **Undo/Redo** (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`), arrow-key nudging, zoom controls, and **PDF + PNG export**.
- **My Library**: View all **Purchased / Unlocked** Pro templates (with unlock source) and custom **Saved Designs** you can reopen anytime.
- **Export History**: Automatic log of every generated PDF, PNG, Sample, ZIP, or Merged PDF export with search, **Edit**, **Re-download**, and delete.
- **Batch Export**: Paste names or import `.csv` / `.txt` files to generate a **ZIP** of individual PDFs or a **merged multi-page PDF** using your customized design.
- **Names in any script**: Tamil, Hindi and other names, and signs like ₹, also work in the PDF. The browser draws them, so they appear in the PDF as a sharp picture.
- **Paid Themes & Pro Membership (Demo Mode)**:
  - Free (`₹0`): 30 Free themes, full visual drag-and-drop editor, PNG/PDF/ZIP export, history & saved designs.
  - Single Theme (`₹199` one-time) or Pro Membership (`₹499/mo` or `₹2,999/yr — Save 50%`).
  - Demo license key: **`PRO-DEMO-2026`** (simulated in `localStorage`; connect Razorpay/Stripe + a backend webhook to accept live payments).

## Running Locally

```bash
# Python 3
python3 -m http.server 8080

# Node.js
npx serve .
```

Then open `http://localhost:8080`.

## Copyright, Licensing & Trademark Guardrails

- All 102 built-in templates are **100% original procedural vector shapes** with fictional placeholder organizations — zero external artwork or copied templates.
- Full font and library license attributions (SIL OFL 1.1 for `Sanchez-Regular.ttf`, MIT for `pdf-lib`, `fontkit`, `jszip`, and `FileSaver.js`) are recorded in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
- Run `node scripts/check_trademarks.js` before committing new themes or copy to catch protected trademarks or brand names automatically.

## Project Structure

| File | Description |
| --- | --- |
| `index.html` | App shell with Templates, Editor, My Library, History, and native `<dialog>` Membership modal |
| `styles.css` | Light/dark design system, gallery grid, studio sidebar, and modal styles |
| `themes.js` | 102-theme catalog, 10 vector layout renderers (Canvas + PDF-Lib parity), and SVG thumbnail generator |
| `editor.js` | Interactive drag/snap/resize/inline-edit canvas engine, undo/redo, PNG & PDF export |
| `app.js` | App controller for filtering, library, history, batch export, uploads, and demo entitlements |
| `THIRD_PARTY_NOTICES.md` | Originality statement, font/library licenses, and contribution policy |
| `scripts/check_trademarks.js` | Automated trademark/brand hygiene scanner |
| `vendor/` | Locally bundled `pdf-lib@1.17.1`, `@pdf-lib/fontkit@1.1.1`, `jszip@3.10.1` |
| `Sanchez-Regular.ttf` | Bundled display slab font (SIL OFL 1.1) |
| `filesaver.js` | Download helper (MIT) |

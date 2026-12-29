# Third-Party Notices & Content Rights

## 1. Built-In Certificate Templates (`themes.js`)

All **102 certificate themes** and **10 layout architectures** in `themes.js` are **100% original procedural vector designs** constructed from basic geometric primitives (`rectangle`, `line`, `circle`, `polygon`).

- **No third-party stock artwork, external PDF templates, icons, seals, or copyrighted illustrations** are included.
- All sample organization names (*Northridge University*, *Vertex Global Enterprise*, *Apex Developer Labs*, *Lumina Learning Studio*, *Civic Impact Foundation*, *Summit Athletic Federation*, *Atelier Design Guild*, *Sunshine Academy*) are generic fictional placeholders. Replace them with your own organization details before issuing real certificates.
- All theme names are screened against protected third-party trademarks via `node scripts/check_trademarks.js`.

## 2. Bundled Fonts

### `Sanchez-Regular.ttf`
- **Copyright:** Copyright (c) 2012, LatinoType (`www.latinotype.com`), with Reserved Font Name `Sanchez`.
- **License:** **SIL Open Font License, Version 1.1 (OFL-1.1)** — `https://scripts.sil.org/OFL`
- **Permissions:** Free for personal and commercial use, embedding inside PDFs, and bundling with software.
- **Conditions:**
  1. Do **not** sell the standalone font file by itself.
  2. Retain this copyright and license notice when redistributing the software.
  3. Any modified version of the font may not use the Reserved Font Name `Sanchez` without explicit written permission.

### Standard PDF Base-14 Fonts
`Helvetica`, `Times-Roman`, and `Courier` families are built-in PDF viewer standard fonts and require no embedded font files.

## 3. Bundled JavaScript Libraries

| Library | Path | License |
| --- | --- | --- |
| `pdf-lib@1.17.1` | `vendor/pdf-lib.min.js` | MIT License |
| `@pdf-lib/fontkit@1.1.1` | `vendor/fontkit.umd.min.js` | MIT License |
| `jszip@3.10.1` | `vendor/jszip.min.js` | MIT License (dual MIT / GPL-3.0; redistributed under MIT) |
| `FileSaver.js` | `filesaver.js` | MIT License (Eli Grey) |

## 4. User-Uploaded Content

Logos, signatures, background images, and custom `.ttf`/`.otf` fonts uploaded by users inside the Editor remain entirely on the user's device. Users are responsible for ensuring they hold the rights or licenses to use any uploaded assets.

## 5. Ongoing Policy for Future Contributions

To keep the repository free from copyright and trademark issues:
1. Never commit downloaded templates from external design platforms or stock sites without verifying redistribution/commercial licensing.
2. Never use third-party trademarks, real university names, protected sports marks, or competitor names in theme titles or marketing copy.
3. Include proper license attribution in this file whenever adding any new third-party font, icon set, or library.
4. Run `node scripts/check_trademarks.js` before committing new themes or UI copy.

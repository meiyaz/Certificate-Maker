(() => {
  "use strict";

  const PAGE_W = 842;
  const PAGE_H = 595;

  const DEFAULT_FIELDS = Object.freeze({
    orgName: "CODING BACHELORS",
    title: "CERTIFICATE OF COMPLETION",
    leadIn: "This is proudly presented to",
    description: "for successfully completing the Undergraduate Internship Program.",
    issueDate: formatToday(),
    certId: "CB-2026-0001",
    sig1Name: "Dr. Ananya Rao",
    sig1Role: "Program Director",
    sig2Name: "Karthik Menon",
    sig2Role: "Lead Mentor",
  });

  function formatToday() {
    try {
      return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date());
    } catch {
      return "December 29, 2026";
    }
  }

  function hexRgb(hex) {
    const clean = hex.replace("#", "");
    return {
      r: parseInt(clean.slice(0, 2), 16) / 255,
      g: parseInt(clean.slice(2, 4), 16) / 255,
      b: parseInt(clean.slice(4, 6), 16) / 255,
    };
  }

  function drawCenteredText(page, text, y, font, size, color, maxWidth = 680) {
    const safeText = String(text || "").trim();
    if (!safeText) return;
    let fittedSize = size;
    let w = font.widthOfTextAtSize(safeText, fittedSize);
    if (w > maxWidth && w > 0) {
      fittedSize = Math.max(8, (size * maxWidth) / w);
      w = font.widthOfTextAtSize(safeText, fittedSize);
    }
    page.drawText(safeText, {
      x: (PAGE_W - w) / 2,
      y,
      size: fittedSize,
      font,
      color,
    });
  }

  function drawWrappedCentered(page, text, startY, lineHeight, font, size, color, maxWidth) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return;
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    lines.slice(0, 3).forEach((line, idx) => {
      const w = font.widthOfTextAtSize(line, size);
      page.drawText(line, {
        x: (PAGE_W - w) / 2,
        y: startY - idx * lineHeight,
        size,
        font,
        color,
      });
    });
  }

  function drawWrappedLeft(page, text, x, startY, lineHeight, font, size, color, maxWidth) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return;
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    lines.slice(0, 3).forEach((line, idx) => {
      page.drawText(line, {
        x,
        y: startY - idx * lineHeight,
        size,
        font,
        color,
      });
    });
  }

  function drawSignaturePair(page, opts) {
    const {
      x1,
      x2,
      lineWidth,
      y,
      align,
      lineColor,
      nameColor,
      roleColor,
      nameFont,
      roleFont,
      sig1Name,
      sig1Role,
      sig2Name,
      sig2Role,
    } = opts;

    const pairs = [
      { x: x1, name: sig1Name, role: sig1Role },
      { x: x2, name: sig2Name, role: sig2Role },
    ];

    for (const pair of pairs) {
      page.drawLine({
        start: { x: pair.x, y },
        end: { x: pair.x + lineWidth, y },
        thickness: 1.1,
        color: lineColor,
      });

      const n = String(pair.name || "").trim();
      const r = String(pair.role || "").trim();

      if (n) {
        const nw = nameFont.widthOfTextAtSize(n, 11.5);
        const nx = align === "center" ? pair.x + (lineWidth - nw) / 2 : pair.x;
        page.drawText(n, { x: nx, y: y - 16, size: 11.5, font: nameFont, color: nameColor });
      }
      if (r) {
        const rw = roleFont.widthOfTextAtSize(r, 9.5);
        const rx = align === "center" ? pair.x + (lineWidth - rw) / 2 : pair.x;
        page.drawText(r, { x: rx, y: y - 30, size: 9.5, font: roleFont, color: roleColor });
      }
    }
  }

  function drawCornerBrackets(page, pad, len, color, thickness = 1.6) {
    const corners = [
      [pad, pad, 1, 1],
      [PAGE_W - pad, pad, -1, 1],
      [pad, PAGE_H - pad, 1, -1],
      [PAGE_W - pad, PAGE_H - pad, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      page.drawLine({
        start: { x: cx, y: cy },
        end: { x: cx + dx * len, y: cy },
        thickness,
        color,
      });
      page.drawLine({
        start: { x: cx, y: cy },
        end: { x: cx, y: cy + dy * len },
        thickness,
        color,
      });
    }
  }

  function drawSealMedallion(page, cx, cy, rOuter, outerColor, innerColor, textColor, font) {
    page.drawCircle({
      x: cx,
      y: cy,
      size: rOuter,
      color: outerColor,
    });
    page.drawCircle({
      x: cx,
      y: cy,
      size: rOuter - 5,
      borderColor: innerColor,
      borderWidth: 1.4,
    });
    const label = "VERIFIED";
    const lw = font.widthOfTextAtSize(label, 6.2);
    page.drawText(label, {
      x: cx - lw / 2,
      y: cy + 2,
      size: 6.2,
      font,
      color: textColor,
    });
    const year = String(new Date().getFullYear());
    const yw = font.widthOfTextAtSize(year, 7.5);
    page.drawText(year, {
      x: cx - yw / 2,
      y: cy - 8,
      size: 7.5,
      font,
      color: textColor,
    });
  }

  /* ------------------------------------------------------------------ *
   *  Theme Definitions (3 Free + 3 Pro)
   * ------------------------------------------------------------------ */

  const THEMES = [
    {
      id: "classic-cb",
      name: "Classic CB",
      subtitle: "Original CBcert.pdf",
      tier: "free",
      priceINR: 0,
      editableFields: false,
      usesPdfAsset: true,
      layout: {
        fontSize: 56,
        posX: 123,
        posY: 262,
        maxWidth: 597,
        align: "left",
        color: "#1a1f24",
      },
      previewPalette: {
        bg: "#ffffff",
        header: "#2c3030",
        accent: "#2ee88a",
        secondary: "#f28c4b",
        ink: "#1a1f24",
        border: "#d7dedb",
      },
    },
    {
      id: "minimal-slate",
      name: "Minimal Slate",
      subtitle: "Clean editable layout",
      tier: "free",
      priceINR: 0,
      editableFields: true,
      usesPdfAsset: false,
      layout: {
        fontSize: 52,
        posX: 78,
        posY: 282,
        maxWidth: 686,
        align: "left",
        color: "#142026",
      },
      previewPalette: {
        bg: "#ffffff",
        header: "#0d7a47",
        accent: "#142026",
        secondary: "#2ee88a",
        ink: "#142026",
        border: "#cbd5d1",
      },
    },
    {
      id: "fresh-mint",
      name: "Fresh Mint",
      subtitle: "Modern studio stripe",
      tier: "free",
      priceINR: 0,
      editableFields: true,
      usesPdfAsset: false,
      layout: {
        fontSize: 54,
        posX: 98,
        posY: 274,
        maxWidth: 660,
        align: "left",
        color: "#122620",
      },
      previewPalette: {
        bg: "#f8fcfa",
        header: "#2ee88a",
        accent: "#0d7a47",
        secondary: "#0b3f8f",
        ink: "#122620",
        border: "#b8e5cf",
      },
    },
    {
      id: "royal-gold",
      name: "Royal Navy & Gold",
      shortName: "Royal Gold",
      subtitle: "Double gold filigree",
      tier: "pro",
      priceINR: 199,
      editableFields: true,
      usesPdfAsset: false,
      layout: {
        fontSize: 54,
        posX: 96,
        posY: 284,
        maxWidth: 650,
        align: "center",
        color: "#0f2444",
      },
      previewPalette: {
        bg: "#fdfcf8",
        header: "#0f2444",
        accent: "#c59d43",
        secondary: "#0f2444",
        ink: "#0f2444",
        border: "#c59d43",
      },
    },
    {
      id: "midnight-exec",
      name: "Midnight Executive",
      shortName: "Midnight",
      subtitle: "Obsidian & champagne",
      tier: "pro",
      priceINR: 199,
      editableFields: true,
      usesPdfAsset: false,
      layout: {
        fontSize: 54,
        posX: 96,
        posY: 286,
        maxWidth: 650,
        align: "center",
        color: "#f7f4ec",
      },
      previewPalette: {
        bg: "#14181e",
        header: "#1e2530",
        accent: "#d6b25e",
        secondary: "#94a3b8",
        ink: "#f7f4ec",
        border: "#d6b25e",
      },
    },
    {
      id: "botanical-laurel",
      name: "Botanical Laurel",
      shortName: "Botanical",
      subtitle: "Parchment & emerald",
      tier: "pro",
      priceINR: 199,
      editableFields: true,
      usesPdfAsset: false,
      layout: {
        fontSize: 54,
        posX: 96,
        posY: 284,
        maxWidth: 650,
        align: "center",
        color: "#1b3a2e",
      },
      previewPalette: {
        bg: "#faf8f2",
        header: "#1e4d3a",
        accent: "#88a697",
        secondary: "#b89548",
        ink: "#1b3a2e",
        border: "#1e4d3a",
      },
    },
  ];

  function getThemeById(id) {
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  /* ------------------------------------------------------------------ *
   *  Programmatic Vector PDF Theme Builders
   * ------------------------------------------------------------------ */

  async function buildThemePdfBytes(themeId, fieldsInput, PDFLib) {
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const fields = { ...DEFAULT_FIELDS, ...fieldsInput };
    const c = (hex) => {
      const { r, g, b } = hexRgb(hex);
      return rgb(r, g, b);
    };

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([PAGE_W, PAGE_H]);

    const sans = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const serif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

    if (themeId === "minimal-slate") {
      page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: c("#ffffff") });
      // Crisp outer frame
      page.drawRectangle({
        x: 24,
        y: 24,
        width: PAGE_W - 48,
        height: PAGE_H - 48,
        borderColor: c("#cfd8d5"),
        borderWidth: 1,
      });
      // Top emerald bar
      page.drawRectangle({ x: 24, y: PAGE_H - 36, width: PAGE_W - 48, height: 12, color: c("#0d7a47") });
      // Subtle geometric corner tag
      page.drawRectangle({ x: 78, y: 492, width: 34, height: 4, color: c("#2ee88a") });

      page.drawText(fields.orgName.toUpperCase(), {
        x: 78,
        y: 506,
        size: 11,
        font: sansBold,
        color: c("#0d7a47"),
      });

      if (fields.certId.trim()) {
        const idText = `ID: ${fields.certId.trim()}`;
        const iw = sans.widthOfTextAtSize(idText, 9);
        page.drawText(idText, {
          x: PAGE_W - 78 - iw,
          y: 506,
          size: 9,
          font: sans,
          color: c("#64748b"),
        });
      }

      page.drawText(fields.title.toUpperCase(), {
        x: 78,
        y: 432,
        size: 28,
        font: sansBold,
        color: c("#142026"),
      });

      page.drawLine({
        start: { x: 78, y: 416 },
        end: { x: 764, y: 416 },
        thickness: 0.8,
        color: c("#d7e0dd"),
      });

      page.drawText(fields.leadIn, {
        x: 78,
        y: 368,
        size: 13.5,
        font: serifItalic,
        color: c("#4b5a55"),
      });

      // Name underline rule
      page.drawLine({
        start: { x: 78, y: 264 },
        end: { x: 640, y: 264 },
        thickness: 1.2,
        color: c("#0d7a47"),
      });

      drawWrappedLeft(page, fields.description, 78, 224, 19, sans, 12.5, c("#33413d"), 590);

      if (fields.issueDate.trim()) {
        page.drawText(`Issued on ${fields.issueDate.trim()}`, {
          x: 78,
          y: 170,
          size: 10.5,
          font: sans,
          color: c("#5a6964"),
        });
      }

      drawSignaturePair(page, {
        x1: 78,
        x2: 430,
        lineWidth: 210,
        y: 104,
        align: "left",
        lineColor: c("#94a39e"),
        nameColor: c("#142026"),
        roleColor: c("#5a6964"),
        nameFont: sansBold,
        roleFont: sans,
        sig1Name: fields.sig1Name,
        sig1Role: fields.sig1Role,
        sig2Name: fields.sig2Name,
        sig2Role: fields.sig2Role,
      });
    } else if (themeId === "fresh-mint") {
      page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: c("#f8fcfa") });
      // Bold left vertical mint & emerald bars
      page.drawRectangle({ x: 0, y: 0, width: 32, height: PAGE_H, color: c("#2ee88a") });
      page.drawRectangle({ x: 32, y: 0, width: 8, height: PAGE_H, color: c("#0d7a47") });
      // Top right subtle tint band
      page.drawRectangle({ x: 98, y: 452, width: 660, height: 76, color: c("#e8f8f0") });
      page.drawRectangle({ x: 98, y: 452, width: 5, height: 76, color: c("#0d7a47") });

      page.drawText(fields.orgName.toUpperCase(), {
        x: 118,
        y: 498,
        size: 12,
        font: sansBold,
        color: c("#0d7a47"),
      });

      page.drawText(fields.title, {
        x: 118,
        y: 468,
        size: 22,
        font: sansBold,
        color: c("#122620"),
      });

      if (fields.certId.trim()) {
        const idText = fields.certId.trim();
        const iw = sansBold.widthOfTextAtSize(idText, 9);
        page.drawText(idText, {
          x: 740 - iw,
          y: 498,
          size: 9,
          font: sansBold,
          color: c("#0b3f8f"),
        });
      }

      page.drawText(fields.leadIn, {
        x: 98,
        y: 374,
        size: 14,
        font: sans,
        color: c("#3d544c"),
      });

      page.drawLine({
        start: { x: 98, y: 254 },
        end: { x: 758, y: 254 },
        thickness: 1.4,
        color: c("#b8e5cf"),
      });

      drawWrappedLeft(page, fields.description, 98, 218, 20, sans, 13, c("#2a3d37"), 620);

      if (fields.issueDate.trim()) {
        page.drawText(fields.issueDate.trim(), {
          x: 98,
          y: 164,
          size: 10.5,
          font: sansBold,
          color: c("#0d7a47"),
        });
      }

      drawSignaturePair(page, {
        x1: 98,
        x2: 430,
        lineWidth: 210,
        y: 104,
        align: "left",
        lineColor: c("#2c4a3f"),
        nameColor: c("#122620"),
        roleColor: c("#4b635a"),
        nameFont: sansBold,
        roleFont: sans,
        sig1Name: fields.sig1Name,
        sig1Role: fields.sig1Role,
        sig2Name: fields.sig2Name,
        sig2Role: fields.sig2Role,
      });
    } else if (themeId === "royal-gold") {
      page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: c("#fdfcf8") });
      // Deep navy border
      page.drawRectangle({
        x: 16,
        y: 16,
        width: PAGE_W - 32,
        height: PAGE_H - 32,
        borderColor: c("#0f2444"),
        borderWidth: 10,
      });
      // Outer gold hairline
      page.drawRectangle({
        x: 30,
        y: 30,
        width: PAGE_W - 60,
        height: PAGE_H - 60,
        borderColor: c("#c59d43"),
        borderWidth: 2,
      });
      // Inner gold hairline
      page.drawRectangle({
        x: 37,
        y: 37,
        width: PAGE_W - 74,
        height: PAGE_H - 74,
        borderColor: c("#c59d43"),
        borderWidth: 0.75,
      });

      drawCornerBrackets(page, 46, 26, c("#0f2444"), 1.6);

      // Top navy ribbon accent
      page.drawRectangle({ x: 306, y: 504, width: 230, height: 24, color: c("#0f2444") });
      drawCenteredText(page, fields.orgName.toUpperCase(), 512, sansBold, 9.5, c("#e6c778"), 210);

      drawCenteredText(page, fields.title.toUpperCase(), 450, serifBold, 31, c("#0f2444"), 670);

      // Decorative gold diamond divider
      page.drawLine({ start: { x: 250, y: 432 }, end: { x: 408, y: 432 }, thickness: 1, color: c("#c59d43") });
      page.drawLine({ start: { x: 434, y: 432 }, end: { x: 592, y: 432 }, thickness: 1, color: c("#c59d43") });
      page.drawRectangle({
        x: 416,
        y: 427,
        width: 10,
        height: 10,
        color: c("#c59d43"),
      });

      drawCenteredText(page, fields.leadIn, 384, serifItalic, 15, c("#4a5568"), 600);

      // Elegant underline below name
      page.drawLine({ start: { x: 186, y: 266 }, end: { x: 656, y: 266 }, thickness: 1, color: c("#c59d43") });

      drawWrappedCentered(page, fields.description, 228, 19, serif, 13.5, c("#2d3748"), 590);

      if (fields.issueDate.trim()) {
        drawCenteredText(page, `Given on ${fields.issueDate.trim()}`, 178, serifItalic, 11, c("#5c6678"), 420);
      }

      if (fields.certId.trim()) {
        drawCenteredText(page, `Certificate No. ${fields.certId.trim()}`, 52, sans, 8.2, c("#6c7482"), 300);
      }

      drawSealMedallion(page, 421, 108, 30, c("#0f2444"), c("#c59d43"), c("#e6c778"), sansBold);

      drawSignaturePair(page, {
        x1: 96,
        x2: 536,
        lineWidth: 210,
        y: 112,
        align: "center",
        lineColor: c("#0f2444"),
        nameColor: c("#0f2444"),
        roleColor: c("#556070"),
        nameFont: serifBold,
        roleFont: sans,
        sig1Name: fields.sig1Name,
        sig1Role: fields.sig1Role,
        sig2Name: fields.sig2Name,
        sig2Role: fields.sig2Role,
      });
    } else if (themeId === "midnight-exec") {
      page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: c("#14181e") });
      page.drawRectangle({
        x: 26,
        y: 26,
        width: PAGE_W - 52,
        height: PAGE_H - 52,
        color: c("#1b212a"),
        borderColor: c("#d6b25e"),
        borderWidth: 1.8,
      });
      page.drawRectangle({
        x: 34,
        y: 34,
        width: PAGE_W - 68,
        height: PAGE_H - 68,
        borderColor: c("#665633"),
        borderWidth: 0.75,
      });

      drawCornerBrackets(page, 44, 22, c("#d6b25e"), 1.5);

      drawCenteredText(page, fields.orgName.toUpperCase(), 508, sansBold, 11, c("#d6b25e"), 500);
      drawCenteredText(page, fields.title.toUpperCase(), 452, sansBold, 28, c("#f7f4ec"), 670);

      page.drawLine({ start: { x: 220, y: 432 }, end: { x: 622, y: 432 }, thickness: 0.9, color: c("#d6b25e") });

      drawCenteredText(page, fields.leadIn, 386, serifItalic, 14.5, c("#b5bcc7"), 600);

      page.drawLine({ start: { x: 196, y: 268 }, end: { x: 646, y: 268 }, thickness: 1, color: c("#d6b25e") });

      drawWrappedCentered(page, fields.description, 228, 19, sans, 12.5, c("#d0d5dd"), 580);

      if (fields.issueDate.trim()) {
        drawCenteredText(page, fields.issueDate.trim(), 178, sansBold, 10.5, c("#d6b25e"), 360);
      }

      if (fields.certId.trim()) {
        drawCenteredText(page, `CERT ID · ${fields.certId.trim()}`, 50, sans, 8.2, c("#8d98a8"), 300);
      }

      drawSealMedallion(page, 421, 106, 28, c("#d6b25e"), c("#14181e"), c("#14181e"), sansBold);

      drawSignaturePair(page, {
        x1: 96,
        x2: 536,
        lineWidth: 210,
        y: 112,
        align: "center",
        lineColor: c("#7e7050"),
        nameColor: c("#f7f4ec"),
        roleColor: c("#a8b2c0"),
        nameFont: sansBold,
        roleFont: sans,
        sig1Name: fields.sig1Name,
        sig1Role: fields.sig1Role,
        sig2Name: fields.sig2Name,
        sig2Role: fields.sig2Role,
      });
    } else if (themeId === "botanical-laurel") {
      page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: c("#faf8f2") });
      page.drawRectangle({
        x: 20,
        y: 20,
        width: PAGE_W - 40,
        height: PAGE_H - 40,
        borderColor: c("#1e4d3a"),
        borderWidth: 3.5,
      });
      page.drawRectangle({
        x: 30,
        y: 30,
        width: PAGE_W - 60,
        height: PAGE_H - 60,
        borderColor: c("#88a697"),
        borderWidth: 1,
      });

      // Subtle botanical corner medallions
      const dots = [
        [44, 44],
        [PAGE_W - 44, 44],
        [44, PAGE_H - 44],
        [PAGE_W - 44, PAGE_H - 44],
      ];
      for (const [dx, dy] of dots) {
        page.drawCircle({ x: dx, y: dy, size: 7, borderColor: c("#1e4d3a"), borderWidth: 1 });
        page.drawCircle({ x: dx, y: dy, size: 2.5, color: c("#b89548") });
      }

      drawCenteredText(page, fields.orgName.toUpperCase(), 508, serifBold, 11.5, c("#1e4d3a"), 520);
      drawCenteredText(page, fields.title, 452, serifBold, 31, c("#1b3a2e"), 660);

      page.drawLine({ start: { x: 290, y: 432 }, end: { x: 552, y: 432 }, thickness: 1, color: c("#b89548") });

      drawCenteredText(page, fields.leadIn, 386, serifItalic, 15, c("#4d6b5e"), 560);

      page.drawLine({ start: { x: 200, y: 266 }, end: { x: 642, y: 266 }, thickness: 0.9, color: c("#88a697") });

      drawWrappedCentered(page, fields.description, 228, 19, serif, 13.5, c("#2e4a3f"), 570);

      if (fields.issueDate.trim()) {
        drawCenteredText(page, `Awarded ${fields.issueDate.trim()}`, 178, serifItalic, 11, c("#537064"), 400);
      }

      if (fields.certId.trim()) {
        drawCenteredText(page, `Ref: ${fields.certId.trim()}`, 50, sans, 8.2, c("#668075"), 300);
      }

      drawSealMedallion(page, 421, 108, 28, c("#1e4d3a"), c("#b89548"), c("#faf8f2"), sansBold);

      drawSignaturePair(page, {
        x1: 96,
        x2: 536,
        lineWidth: 210,
        y: 112,
        align: "center",
        lineColor: c("#5f7d70"),
        nameColor: c("#1b3a2e"),
        roleColor: c("#537064"),
        nameFont: serifBold,
        roleFont: sans,
        sig1Name: fields.sig1Name,
        sig1Role: fields.sig1Role,
        sig2Name: fields.sig2Name,
        sig2Role: fields.sig2Role,
      });
    }

    return pdfDoc.save();
  }

  function drawProWatermarkPdf(page, PDFLib) {
    const { rgb, degrees, StandardFonts } = PDFLib;
    const { width, height } = page.getSize();
    return page.doc.embedFont(StandardFonts.HelveticaBold).then((font) => {
      const label = "PRO PREVIEW";
      const size = 56;
      const w = font.widthOfTextAtSize(label, size);
      page.drawText(label, {
        x: (width - w * 0.8) / 2,
        y: height * 0.34,
        size,
        font,
        color: rgb(0.55, 0.42, 0.12),
        opacity: 0.16,
        rotate: degrees(24),
      });
    });
  }

  window.CertThemes = {
    THEMES,
    DEFAULT_FIELDS,
    formatToday,
    getThemeById,
    buildThemePdfBytes,
    drawProWatermarkPdf,
  };
})();

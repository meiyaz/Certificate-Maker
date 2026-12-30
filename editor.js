(() => {
  "use strict";

  const PAGE_W = 842;
  const PAGE_H = 595;
  const SNAP_THRESHOLD = 6;
  const MAX_HISTORY = 40;

  const FONT_DEFS = {
    sanchez:     { label: "Sanchez Slab", css: '"SanchezCertDefault", Georgia, serif', pdfType: "sanchez" },
    serif:       { label: "Classic Serif", css: 'Georgia, "Times New Roman", serif', pdfType: "TimesRoman" },
    serifBold:   { label: "Classic Serif Bold", css: '700 Georgia, "Times New Roman", serif', pdfType: "TimesRomanBold" },
    serifItalic: { label: "Elegant Italic", css: 'italic Georgia, "Times New Roman", serif', pdfType: "TimesRomanItalic" },
    sans:        { label: "Modern Sans", css: 'system-ui, -apple-system, Helvetica, Arial, sans-serif', pdfType: "Helvetica" },
    sansBold:    { label: "Modern Sans Bold", css: '700 system-ui, -apple-system, Helvetica, Arial, sans-serif', pdfType: "HelveticaBold" },
    mono:        { label: "Monospace", css: 'ui-monospace, SFMono-Regular, Menlo, monospace', pdfType: "Courier" },
    custom:      { label: "Custom Font", css: '"CustomCertFont", Georgia, serif', pdfType: "custom" },
  };

  function cssFontString(fontKey, size) {
    const def = FONT_DEFS[fontKey] || FONT_DEFS.sans;
    let weight = "400";
    let style = "normal";
    let family = def.css;

    if (family.startsWith("700 ")) {
      weight = "700";
      family = family.slice(4);
    } else if (family.startsWith("italic ")) {
      style = "italic";
      family = family.slice(7);
    }
    return `${style} ${weight} ${size}px ${family}`;
  }

  function hexRgbFraction(hex) {
    const clean = String(hex || "#111827").replace("#", "");
    return {
      r: parseInt(clean.slice(0, 2), 16) / 255,
      g: parseInt(clean.slice(2, 4), 16) / 255,
      b: parseInt(clean.slice(4, 6), 16) / 255,
    };
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function wrapLines(text, maxWidth, measureFn) {
    const paragraphs = String(text || "").split(/\r?\n/);
    const out = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        out.push("");
        continue;
      }
      let current = words[0];
      for (let i = 1; i < words.length; i += 1) {
        const next = `${current} ${words[i]}`;
        if (measureFn(next) <= maxWidth) {
          current = next;
        } else {
          out.push(current);
          current = words[i];
        }
      }
      out.push(current);
    }
    return out;
  }

  function computeFittedSingleLine(text, baseSize, maxWidth, measureWidth) {
    let size = baseSize;
    let w = measureWidth(text, size);
    if (w > maxWidth && w > 0) {
      size = Math.max(12, Math.floor(((baseSize * maxWidth) / w) * 10) / 10);
      w = measureWidth(text, size);
      while (w > maxWidth && size > 12) {
        size = Math.max(12, Math.round((size - 0.5) * 10) / 10);
        w = measureWidth(text, size);
      }
    }
    return { size, width: w };
  }

  /** Scripts from Hebrew to Khmer join or reorder their letters, which pdf-lib cannot do even with the right font */
  const JOINED_SCRIPTS = /[\u0590-\u109f\u1780-\u17ff]/;

  function pdfFontCanDraw(font, text) {
    if (JOINED_SCRIPTS.test(text)) return false;
    if (!font.knownLetters) font.knownLetters = new Set(font.getCharacterSet());
    return [...text].every((letter) => letter === "\n" || font.knownLetters.has(letter.codePointAt(0)));
  }

  /** The smallest rectangle around everything that was drawn, or null */
  function paintedArea(ctx, width, height) {
    const { data } = ctx.getImageData(0, 0, width, height);
    let left = width;
    let right = -1;
    let top = -1;
    let bottom = -1;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (data[(y * width + x) * 4 + 3] === 0) continue;
        if (top < 0) top = y;
        bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
    return right < 0 ? null : { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
  }

  function alignedX(boxX, boxW, textW, align) {
    if (align === "center") return boxX + (boxW - textW) / 2;
    if (align === "right") return boxX + (boxW - textW);
    return boxX;
  }

  class CertificateEditor {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.scale = 2; // Crisp Retina internal resolution (1684x1190)
      canvas.width = PAGE_W * this.scale;
      canvas.height = PAGE_H * this.scale;

      this.theme = null;
      this.elements = [];
      this.selectedId = null;
      this.hoveredId = null;
      this.locked = false;
      this.showGuides = false;
      this.customBgDataUrl = null;
      this.customBgImg = null;
      this.imageCache = new Map(); // el.id -> HTMLImageElement
      this.sanchezBytes = null;
      this.customFontBytes = null;
      this.hasCustomFont = false;

      // Undo/Redo stacks
      this.history = [];
      this.historyIndex = -1;

      // Drag / resize state
      this.drag = null;
      this.snapLines = { x: null, y: null };
      this.inlineEditor = null;

      this.onSelectionChange = opts.onSelectionChange || (() => {});
      this.onElementsChange = opts.onElementsChange || (() => {});
      this.onHistoryChange = opts.onHistoryChange || (() => {});

      this._bindEvents();
    }

    setTheme(theme, { resetElements = true, recipientName } = {}) {
      this.theme = theme;
      this.customBgDataUrl = null;
      this.customBgImg = null;
      if (resetElements) {
        const keepName =
          recipientName !== undefined
            ? recipientName
            : this.getRecipientElement()?.text || "Priya Sharma";
        this.elements = window.CertThemes.createElementsForTheme(theme, keepName);
        this.selectedId = "el-recipient";
        this.history = [];
        this.historyIndex = -1;
        this.pushHistory();
      }
      this.render();
      this.onSelectionChange(this.getSelected());
      this.onElementsChange(this.elements);
    }

    loadCustomBackground(dataUrl) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          this.customBgDataUrl = dataUrl;
          this.customBgImg = img;
          this.render();
          resolve();
        };
        img.onerror = () => reject(new Error("Could not load background image."));
        img.src = dataUrl;
      });
    }

    loadSnapshot(snapshot) {
      this.theme = window.CertThemes.getThemeById(snapshot.themeId);
      this.elements = deepClone(snapshot.elements || []);
      this.customBgDataUrl = snapshot.customBgDataUrl || null;
      this.selectedId = null;
      this.history = [];
      this.historyIndex = -1;
      this.pushHistory();

      // Rehydrate any embedded images
      for (const el of this.elements) {
        if (el.type === "image" && el.src) {
          this._ensureImageLoaded(el);
        }
      }
      if (this.customBgDataUrl) {
        this.loadCustomBackground(this.customBgDataUrl).catch(() => {});
      } else {
        this.customBgImg = null;
      }
      this.render();
      this.onSelectionChange(null);
      this.onElementsChange(this.elements);
    }

    getSnapshot() {
      return {
        themeId: this.theme?.id,
        elements: deepClone(this.elements),
        customBgDataUrl: this.customBgDataUrl,
      };
    }

    setLocked(locked) {
      this.locked = Boolean(locked);
      this.render();
    }

    setShowGuides(show) {
      this.showGuides = Boolean(show);
      this.render();
    }

    getSelected() {
      return this.elements.find((el) => el.id === this.selectedId) || null;
    }

    getRecipientElement() {
      return this.elements.find((el) => el.role === "recipient") || null;
    }

    select(id) {
      this.selectedId = id;
      this.render();
      this.onSelectionChange(this.getSelected());
    }

    pushHistory() {
      const snap = JSON.stringify(this.elements);
      if (this.history[this.historyIndex] === snap) return;
      this.history = this.history.slice(0, this.historyIndex + 1);
      this.history.push(snap);
      if (this.history.length > MAX_HISTORY) {
        this.history.shift();
      } else {
        this.historyIndex += 1;
      }
      this.onHistoryChange(this.canUndo(), this.canRedo());
    }

    canUndo() {
      return this.historyIndex > 0;
    }

    canRedo() {
      return this.historyIndex < this.history.length - 1;
    }

    undo() {
      if (!this.canUndo()) return;
      this.historyIndex -= 1;
      this.elements = JSON.parse(this.history[this.historyIndex]);
      if (!this.elements.some((el) => el.id === this.selectedId)) {
        this.selectedId = null;
      }
      this.render();
      this.onSelectionChange(this.getSelected());
      this.onElementsChange(this.elements);
      this.onHistoryChange(this.canUndo(), this.canRedo());
    }

    redo() {
      if (!this.canRedo()) return;
      this.historyIndex += 1;
      this.elements = JSON.parse(this.history[this.historyIndex]);
      if (!this.elements.some((el) => el.id === this.selectedId)) {
        this.selectedId = null;
      }
      this.render();
      this.onSelectionChange(this.getSelected());
      this.onElementsChange(this.elements);
      this.onHistoryChange(this.canUndo(), this.canRedo());
    }

    updateElement(id, patch, { commit = true } = {}) {
      const el = this.elements.find((item) => item.id === id);
      if (!el) return;
      Object.assign(el, patch);
      if (commit) this.pushHistory();
      this.render();
      this.onElementsChange(this.elements);
      if (id === this.selectedId) {
        this.onSelectionChange(el);
      }
    }

    addTextElement(preset = {}) {
      const ink = this.theme?.palette?.ink || "#111827";
      const id = `el-text-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const el = {
        id,
        type: "text",
        role: "custom",
        label: preset.label || "Custom Text",
        text: preset.text || "With Distinction",
        x: preset.x ?? 271,
        y: preset.y ?? 232,
        w: preset.w ?? 300,
        fontSize: preset.fontSize ?? 16,
        font: preset.font || "serifItalic",
        color: preset.color || ink,
        align: preset.align || "center",
        opacity: 1,
      };
      this.elements.push(el);
      this.selectedId = id;
      this.pushHistory();
      this.render();
      this.onSelectionChange(el);
      this.onElementsChange(this.elements);
      return el;
    }

    addImageElement(dataUrl, { width = 120, height = 60, label = "Image / Signature", mimeType = "image/png" } = {}) {
      const id = `el-img-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const el = {
        id,
        type: "image",
        role: "image",
        label,
        src: dataUrl,
        mimeType,
        x: (PAGE_W - width) / 2,
        y: 120,
        w: width,
        h: height,
        opacity: 1,
      };
      this.elements.push(el);
      this.selectedId = id;
      this._ensureImageLoaded(el);
      this.pushHistory();
      this.render();
      this.onSelectionChange(el);
      this.onElementsChange(this.elements);
      return el;
    }

    deleteSelected() {
      if (!this.selectedId) return false;
      const idx = this.elements.findIndex((el) => el.id === this.selectedId);
      if (idx === -1) return false;
      this.elements.splice(idx, 1);
      this.selectedId = null;
      this.pushHistory();
      this.render();
      this.onSelectionChange(null);
      this.onElementsChange(this.elements);
      return true;
    }

    duplicateSelected() {
      const src = this.getSelected();
      if (!src) return null;
      const copy = deepClone(src);
      copy.id = `el-copy-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      copy.role = src.type === "image" ? "image" : "custom";
      copy.label = `${src.label || "Element"} Copy`;
      copy.x = Math.min(PAGE_W - 60, src.x + 18);
      copy.y = Math.max(20, src.y - 18);
      this.elements.push(copy);
      if (copy.type === "image" && copy.src) this._ensureImageLoaded(copy);
      this.selectedId = copy.id;
      this.pushHistory();
      this.render();
      this.onSelectionChange(copy);
      this.onElementsChange(this.elements);
      return copy;
    }

    moveLayer(direction) {
      const idx = this.elements.findIndex((el) => el.id === this.selectedId);
      if (idx === -1) return;
      const target = direction === "up" ? idx + 1 : idx - 1;
      if (target < 0 || target >= this.elements.length) return;
      const [item] = this.elements.splice(idx, 1);
      this.elements.splice(target, 0, item);
      this.pushHistory();
      this.render();
      this.onElementsChange(this.elements);
    }

    nudgeSelected(dx, dy) {
      const el = this.getSelected();
      if (!el) return;
      el.x = Math.round(el.x + dx);
      el.y = Math.round(el.y + dy);
      this.pushHistory();
      this.render();
      this.onSelectionChange(el);
      this.onElementsChange(this.elements);
    }

    _ensureImageLoaded(el) {
      if (this.imageCache.has(el.id)) return this.imageCache.get(el.id);
      const img = new Image();
      img.onload = () => this.render();
      img.src = el.src;
      this.imageCache.set(el.id, img);
      return img;
    }

    /* ---------------------------------------------------------------- *
     *  Element bounding box math (PDF coordinates: y=0 at bottom)
     * ---------------------------------------------------------------- */

    getElementCanvasBox(el) {
      if (el.type === "image") {
        const top = PAGE_H - el.y - el.h;
        return { x: el.x, y: top, w: el.w, h: el.h };
      }

      const ctx = this.ctx;
      ctx.save();
      const size = el.fontSize || 16;
      const isRecipient = el.role === "recipient";
      let renderSize = size;
      let lines;

      if (isRecipient) {
        const fitted = computeFittedSingleLine(el.text || "", size, el.w || 500, (t, sz) => {
          ctx.font = cssFontString(el.font, sz);
          return ctx.measureText(t).width;
        });
        renderSize = fitted.size;
        lines = [el.text || ""];
      } else {
        ctx.font = cssFontString(el.font, size);
        lines = wrapLines(el.text || "", el.w || 400, (t) => ctx.measureText(t).width);
      }
      ctx.restore();

      const lineH = renderSize * 1.25;
      const totalH = Math.max(renderSize * 1.15, lines.length * lineH);
      const top = PAGE_H - el.y - renderSize * 0.92;
      return { x: el.x, y: top, w: el.w || 200, h: totalH, renderSize, lines, lineH };
    }

    /* ---------------------------------------------------------------- *
     *  Canvas Rendering
     * ---------------------------------------------------------------- */

    _drawTextOnCanvas(ctx, el) {
      const box = this.getElementCanvasBox(el);
      ctx.font = cssFontString(el.font, box.renderSize);
      ctx.fillStyle = el.color || "#111827";
      ctx.textBaseline = "alphabetic";

      box.lines.forEach((line, idx) => {
        const tw = ctx.measureText(line).width;
        const drawX = alignedX(el.x, el.w, tw, el.align || "left");
        const baselineY = PAGE_H - el.y + idx * box.lineH;
        ctx.fillText(line, drawX, baselineY);
      });
      return box;
    }

    render({ includeEditorChrome = true } = {}) {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
      ctx.clearRect(0, 0, PAGE_W, PAGE_H);

      // Background
      if (this.customBgImg) {
        ctx.drawImage(this.customBgImg, 0, 0, PAGE_W, PAGE_H);
      } else if (this.theme) {
        window.CertThemes.drawThemeBackgroundCanvas(ctx, this.theme);
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, PAGE_W, PAGE_H);
      }

      // Elements
      for (const el of this.elements) {
        ctx.save();
        ctx.globalAlpha = el.opacity ?? 1;

        if (el.type === "image") {
          const img = this._ensureImageLoaded(el);
          if (img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, el.x, PAGE_H - el.y - el.h, el.w, el.h);
          }
        } else {
          this._drawTextOnCanvas(ctx, el);
        }
        ctx.restore();
      }

      // Optional alignment grid guides
      if (includeEditorChrome && this.showGuides) {
        ctx.save();
        ctx.strokeStyle = "rgba(30, 78, 216, 0.35)";
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1;
        // Center vertical & horizontal guides
        ctx.beginPath();
        ctx.moveTo(PAGE_W / 2, 0);
        ctx.lineTo(PAGE_W / 2, PAGE_H);
        ctx.moveTo(0, PAGE_H / 2);
        ctx.lineTo(PAGE_W, PAGE_H / 2);
        ctx.stroke();
        ctx.restore();
      }

      // Active snap lines while dragging
      if (includeEditorChrome && (this.snapLines.x !== null || this.snapLines.y !== null)) {
        ctx.save();
        ctx.strokeStyle = "#d4a23f";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        if (this.snapLines.x !== null) {
          ctx.moveTo(this.snapLines.x, 0);
          ctx.lineTo(this.snapLines.x, PAGE_H);
        }
        if (this.snapLines.y !== null) {
          ctx.moveTo(0, this.snapLines.y);
          ctx.lineTo(PAGE_W, this.snapLines.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Watermark for locked Pro theme previews
      if (this.locked) {
        ctx.save();
        const isDark = this.theme?.palette?.dark;
        ctx.globalAlpha = isDark ? 0.22 : 0.16;
        ctx.translate(PAGE_W / 2, PAGE_H / 2);
        ctx.rotate(-0.4);
        ctx.font = "800 54px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = isDark ? "#f5d784" : "#8a6412";
        ctx.fillText("PRO PREVIEW", 0, 0);
        ctx.restore();
      }

      // Selection & hover chrome (interactive bounding box)
      if (includeEditorChrome) {
        if (this.hoveredId && this.hoveredId !== this.selectedId) {
          const hovered = this.elements.find((el) => el.id === this.hoveredId);
          if (hovered) {
            const hb = this.getElementCanvasBox(hovered);
            ctx.save();
            ctx.strokeStyle = "rgba(30, 78, 216, 0.45)";
            ctx.lineWidth = 1.2;
            ctx.strokeRect(hb.x - 4, hb.y - 3, hb.w + 8, hb.h + 6);
            ctx.restore();
          }
        }

        const sel = this.getSelected();
        if (sel) {
          const sb = this.getElementCanvasBox(sel);
          ctx.save();
          ctx.strokeStyle = "#2563eb";
          ctx.lineWidth = 1.8;
          ctx.strokeRect(sb.x - 4, sb.y - 3, sb.w + 8, sb.h + 6);

          // Corner handles
          const corners = [
            [sb.x - 4, sb.y - 3],
            [sb.x + sb.w + 4, sb.y - 3],
            [sb.x - 4, sb.y + sb.h + 3],
            [sb.x + sb.w + 4, sb.y + sb.h + 3],
          ];
          for (const [cx, cy] of corners) {
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "#2563eb";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      ctx.restore();
    }

    /* ---------------------------------------------------------------- *
     *  Pointer Events: Select, Drag, Snap, Resize, Double-Click Edit
     * ---------------------------------------------------------------- */

    _pointerToPage(e) {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * PAGE_W,
        y: ((e.clientY - r.top) / r.height) * PAGE_H,
      };
    }

    _hitTest(px, py) {
      for (let i = this.elements.length - 1; i >= 0; i -= 1) {
        const el = this.elements[i];
        const b = this.getElementCanvasBox(el);
        if (px >= b.x - 6 && px <= b.x + b.w + 6 && py >= b.y - 5 && py <= b.y + b.h + 5) {
          return el;
        }
      }
      return null;
    }

    _hitResizeHandle(px, py, el) {
      if (!el) return false;
      const b = this.getElementCanvasBox(el);
      const hx = b.x + b.w + 4;
      const hy = b.y + b.h + 3;
      return Math.hypot(px - hx, py - hy) <= 10;
    }

    _closeInlineEditor(commit = true) {
      if (!this.inlineEditor) return;
      const { node, elId } = this.inlineEditor;
      const newVal = node.value;
      node.remove();
      this.inlineEditor = null;
      if (commit) {
        const el = this.elements.find((item) => item.id === elId);
        if (el && el.text !== newVal) {
          this.updateElement(elId, { text: newVal }, { commit: true });
        }
      }
      this.render();
    }

    _openInlineEditor(el) {
      if (el.type !== "text") return;
      this._closeInlineEditor(true);

      const frame = this.canvas.parentElement;
      if (!frame) return;
      const r = this.canvas.getBoundingClientRect();
      const scaleX = r.width / PAGE_W;
      const scaleY = r.height / PAGE_H;
      const b = this.getElementCanvasBox(el);

      const input = document.createElement("textarea");
      input.className = "inline-canvas-editor";
      input.value = el.text;
      input.style.left = `${b.x * scaleX}px`;
      input.style.top = `${b.y * scaleY}px`;
      input.style.width = `${Math.max(120, b.w * scaleX)}px`;
      input.style.height = `${Math.max(32, b.h * scaleY + 6)}px`;
      input.style.fontSize = `${Math.max(12, b.renderSize * scaleY * 0.9)}px`;
      input.style.textAlign = el.align || "left";

      frame.append(input);
      input.focus();
      input.select();

      this.inlineEditor = { node: input, elId: el.id };

      input.addEventListener("blur", () => this._closeInlineEditor(true));
      input.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          this._closeInlineEditor(false);
        } else if (e.key === "Enter" && !e.shiftKey && el.role !== "desc") {
          e.preventDefault();
          this._closeInlineEditor(true);
        }
      });
    }

    _bindEvents() {
      this.canvas.addEventListener("pointerdown", (e) => {
        this._closeInlineEditor(true);
        const pt = this._pointerToPage(e);
        const sel = this.getSelected();

        if (sel && this._hitResizeHandle(pt.x, pt.y, sel)) {
          this.drag = {
            mode: sel.type === "image" ? "resize-img" : "resize-w",
            elId: sel.id,
            startX: pt.x,
            startY: pt.y,
            origW: sel.w,
            origH: sel.h || 0,
            moved: false,
          };
          this.canvas.setPointerCapture(e.pointerId);
          return;
        }

        const hit = this._hitTest(pt.x, pt.y);
        if (!hit) {
          this.select(null);
          return;
        }

        this.select(hit.id);
        this.drag = {
          mode: "move",
          elId: hit.id,
          startX: pt.x,
          startY: pt.y,
          origX: hit.x,
          origY: hit.y,
          moved: false,
        };
        this.canvas.setPointerCapture(e.pointerId);
      });

      this.canvas.addEventListener("pointermove", (e) => {
        const pt = this._pointerToPage(e);

        if (!this.drag) {
          const sel = this.getSelected();
          if (sel && this._hitResizeHandle(pt.x, pt.y, sel)) {
            this.canvas.style.cursor = "nwse-resize";
            return;
          }
          const hit = this._hitTest(pt.x, pt.y);
          const nextHover = hit ? hit.id : null;
          this.canvas.style.cursor = hit ? "move" : "default";
          if (nextHover !== this.hoveredId) {
            this.hoveredId = nextHover;
            this.render();
          }
          return;
        }

        const el = this.elements.find((item) => item.id === this.drag.elId);
        if (!el) return;
        const dx = pt.x - this.drag.startX;
        const dy = pt.y - this.drag.startY;
        if (Math.hypot(dx, dy) > 1) this.drag.moved = true;

        this.snapLines = { x: null, y: null };

        if (this.drag.mode === "move") {
          let nx = this.drag.origX + dx;
          let ny = this.drag.origY - dy; // PDF Y axis is bottom-up

          // Magnetic center snap
          const elCenterX = nx + (el.w || 0) / 2;
          if (Math.abs(elCenterX - PAGE_W / 2) <= SNAP_THRESHOLD) {
            nx = PAGE_W / 2 - (el.w || 0) / 2;
            this.snapLines.x = PAGE_W / 2;
          }
          const b = this.getElementCanvasBox({ ...el, x: nx, y: ny });
          const elCenterCanvasY = b.y + b.h / 2;
          if (Math.abs(elCenterCanvasY - PAGE_H / 2) <= SNAP_THRESHOLD) {
            ny += elCenterCanvasY - PAGE_H / 2;
            this.snapLines.y = PAGE_H / 2;
          }

          el.x = Math.round(nx);
          el.y = Math.round(ny);
        } else if (this.drag.mode === "resize-img") {
          const ratio = this.drag.origH > 0 ? this.drag.origW / this.drag.origH : 1;
          const nw = Math.max(24, Math.min(720, Math.round(this.drag.origW + dx)));
          el.w = nw;
          el.h = Math.max(16, Math.round(nw / ratio));
        } else if (this.drag.mode === "resize-w") {
          el.w = Math.max(80, Math.min(780, Math.round(this.drag.origW + dx)));
        }

        this.render();
      });

      const endDrag = () => {
        if (!this.drag) return;
        const moved = this.drag.moved;
        this.drag = null;
        this.snapLines = { x: null, y: null };
        if (moved) {
          this.pushHistory();
          this.onSelectionChange(this.getSelected());
          this.onElementsChange(this.elements);
        }
        this.render();
      };

      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);

      this.canvas.addEventListener("dblclick", (e) => {
        const pt = this._pointerToPage(e);
        const hit = this._hitTest(pt.x, pt.y);
        if (hit && hit.type === "text") {
          this.select(hit.id);
          this._openInlineEditor(hit);
        }
      });
    }

    /* ---------------------------------------------------------------- *
     *  PNG & PDF Export (exact 1:1 WYSIWYG parity)
     * ---------------------------------------------------------------- */

    exportPngBlob() {
      return new Promise((resolve, reject) => {
        const off = document.createElement("canvas");
        off.width = PAGE_W * 2;
        off.height = PAGE_H * 2;
        const prevCanvas = this.canvas;
        const prevCtx = this.ctx;
        const prevScale = this.scale;

        this.canvas = off;
        this.ctx = off.getContext("2d");
        this.scale = 2;
        this.render({ includeEditorChrome: false });

        this.canvas = prevCanvas;
        this.ctx = prevCtx;
        this.scale = prevScale;

        off.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Could not encode PNG image."));
        }, "image/png");
      });
    }

    async _resolvePdfFonts(pdfDoc, PDFLib) {
      const { StandardFonts } = PDFLib;
      const fonts = {};
      fonts.sans = await pdfDoc.embedFont(StandardFonts.Helvetica);
      fonts.sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      fonts.serif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
      fonts.serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
      fonts.serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
      fonts.mono = await pdfDoc.embedFont(StandardFonts.Courier);

      if (this.sanchezBytes) {
        pdfDoc.registerFontkit(window.fontkit);
        fonts.sanchez = await pdfDoc.embedFont(this.sanchezBytes.slice(0));
      } else {
        fonts.sanchez = fonts.serifBold;
      }

      if (this.hasCustomFont && this.customFontBytes) {
        pdfDoc.registerFontkit(window.fontkit);
        fonts.custom = await pdfDoc.embedFont(this.customFontBytes.slice(0));
      } else {
        fonts.custom = fonts.sanchez;
      }

      return fonts;
    }

    /**
     * The fonts in the PDF only know Latin letters. Text in Tamil, Hindi and other scripts, or with
     * a sign such as the rupee, is drawn by the browser, which has the fonts, and placed as a picture.
     */
    async _drawTextAsPictureOnPdfPage(pdfDoc, page, el) {
      const sharpness = 4;
      const canvas = document.createElement("canvas");
      canvas.width = PAGE_W * sharpness;
      canvas.height = PAGE_H * sharpness;
      const ctx = canvas.getContext("2d");
      ctx.scale(sharpness, sharpness);
      this._drawTextOnCanvas(ctx, el);

      // Keep only the part with the text, so that a batch of many certificates stays small
      const area = paintedArea(ctx, canvas.width, canvas.height);
      if (!area) return;
      const cut = document.createElement("canvas");
      cut.width = area.w;
      cut.height = area.h;
      cut.getContext("2d").drawImage(canvas, area.x, area.y, area.w, area.h, 0, 0, area.w, area.h);
      const blob = await new Promise((resolve) => cut.toBlob(resolve, "image/png"));
      const picture = await pdfDoc.embedPng(await blob.arrayBuffer());
      page.drawImage(picture, {
        x: area.x / sharpness,
        y: PAGE_H - (area.y + area.h) / sharpness,
        width: area.w / sharpness,
        height: area.h / sharpness,
        opacity: el.opacity ?? 1,
      });
    }

    async _drawElementsOnPdfPage(pdfDoc, page, fonts, PDFLib, recipientOverride) {
      const { rgb } = PDFLib;

      for (const el of this.elements) {
        if (el.type === "image" && el.src) {
          try {
            const res = await fetch(el.src);
            const buf = await res.arrayBuffer();
            const isPng = el.mimeType === "image/png" || el.src.startsWith("data:image/png");
            const img = isPng ? await pdfDoc.embedPng(buf) : await pdfDoc.embedJpg(buf);
            page.drawImage(img, {
              x: el.x,
              y: el.y,
              width: el.w,
              height: el.h,
              opacity: el.opacity ?? 1,
            });
          } catch {
            // Skip invalid embedded image gracefully
          }
          continue;
        }

        const font = fonts[el.font] || fonts.sans;
        const text =
          recipientOverride !== undefined && el.role === "recipient"
            ? recipientOverride
            : String(el.text || "");
        if (!text.trim()) continue;

        if (!pdfFontCanDraw(font, text)) {
          await this._drawTextAsPictureOnPdfPage(pdfDoc, page, { ...el, text });
          continue;
        }

        const { r, g, b } = hexRgbFraction(el.color);
        const isRecipient = el.role === "recipient";

        if (isRecipient) {
          const fitted = computeFittedSingleLine(text, el.fontSize || 52, el.w || 500, (s, sz) =>
            font.widthOfTextAtSize(s, sz)
          );
          const drawX = alignedX(el.x, el.w || 500, fitted.width, el.align || "center");
          page.drawText(text, {
            x: drawX,
            y: el.y,
            size: fitted.size,
            font,
            color: rgb(r, g, b),
            opacity: el.opacity ?? 1,
          });
        } else {
          const size = el.fontSize || 12;
          const lines = wrapLines(text, el.w || 400, (s) => font.widthOfTextAtSize(s, size));
          const lineH = size * 1.25;
          lines.forEach((line, idx) => {
            if (!line) return;
            const tw = font.widthOfTextAtSize(line, size);
            const drawX = alignedX(el.x, el.w || 400, tw, el.align || "left");
            page.drawText(line, {
              x: drawX,
              y: el.y - idx * lineH,
              size,
              font,
              color: rgb(r, g, b),
              opacity: el.opacity ?? 1,
            });
          });
        }
      }
    }

    async exportPdfBytes({ recipientOverride, watermark = false } = {}) {
      const PDFLib = window.PDFLib;
      if (!PDFLib) throw new Error("pdf-lib failed to load.");
      const pdfDoc = await PDFLib.PDFDocument.create();
      const page = pdfDoc.addPage([PAGE_W, PAGE_H]);

      if (this.customBgDataUrl) {
        const res = await fetch(this.customBgDataUrl);
        const buf = await res.arrayBuffer();
        const isPng = this.customBgDataUrl.startsWith("data:image/png");
        const bgImg = isPng ? await pdfDoc.embedPng(buf) : await pdfDoc.embedJpg(buf);
        page.drawImage(bgImg, { x: 0, y: 0, width: PAGE_W, height: PAGE_H });
      } else if (this.theme) {
        await window.CertThemes.drawThemeBackgroundPdf(page, this.theme, PDFLib);
      }

      const fonts = await this._resolvePdfFonts(pdfDoc, PDFLib);
      await this._drawElementsOnPdfPage(pdfDoc, page, fonts, PDFLib, recipientOverride);

      if (watermark) {
        await window.CertThemes.drawProWatermarkPdf(page, PDFLib);
      }

      const titleName = recipientOverride || this.getRecipientElement()?.text || "Certificate";
      pdfDoc.setTitle(`Certificate - ${titleName}`);
      pdfDoc.setCreator("Certify Studio");
      return pdfDoc.save();
    }

    async exportMergedBatchPdfBytes(names, { onProgress } = {}) {
      const PDFLib = window.PDFLib;
      if (!PDFLib) throw new Error("pdf-lib failed to load.");
      const pdfDoc = await PDFLib.PDFDocument.create();
      const fonts = await this._resolvePdfFonts(pdfDoc, PDFLib);

      let customBgEmbedded = null;
      if (this.customBgDataUrl) {
        const res = await fetch(this.customBgDataUrl);
        const buf = await res.arrayBuffer();
        const isPng = this.customBgDataUrl.startsWith("data:image/png");
        customBgEmbedded = isPng ? await pdfDoc.embedPng(buf) : await pdfDoc.embedJpg(buf);
      }

      for (let i = 0; i < names.length; i += 1) {
        if (onProgress) onProgress(i, names[i]);
        const page = pdfDoc.addPage([PAGE_W, PAGE_H]);
        if (customBgEmbedded) {
          page.drawImage(customBgEmbedded, { x: 0, y: 0, width: PAGE_W, height: PAGE_H });
        } else if (this.theme) {
          await window.CertThemes.drawThemeBackgroundPdf(page, this.theme, PDFLib);
        }
        await this._drawElementsOnPdfPage(pdfDoc, page, fonts, PDFLib, names[i]);
        if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0));
      }

      pdfDoc.setTitle(`Certificates (${names.length})`);
      pdfDoc.setCreator("Certify Studio");
      return pdfDoc.save();
    }
  }

  window.CertEditor = {
    CertificateEditor,
    FONT_DEFS,
    cssFontString,
    wrapLines,
    computeFittedSingleLine,
    alignedX,
  };
})();

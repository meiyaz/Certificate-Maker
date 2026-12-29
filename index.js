(() => {
  "use strict";

  const DEFAULT_TEMPLATE_URL = "CBcert.pdf";
  const DEFAULT_FONT_URL = "Sanchez-Regular.ttf";
  const DEFAULT_FONT_FAMILY = "SanchezCertDefault";
  const CUSTOM_FONT_FAMILY = "CustomCertFont";
  const MIN_FONT_SIZE = 16;
  const PREVIEW_PLACEHOLDER_NAME = "Priya Sharma";

  const DEFAULT_LAYOUT = Object.freeze({
    fontSize: 56,
    posX: 123,
    posY: 262,
    maxWidth: 597,
    align: "left",
    color: "#1a1f24",
  });

  const PDFJS_WORKER_URL = "vendor/pdf.worker.min.js";

  const ENTITLEMENTS_KEY = "cb-cert-entitlements-v1";
  const DEMO_LICENSE_KEYS = Object.freeze({
    "CB-PRO-DEMO": { type: "pro" },
    "CB-ROYAL-DEMO": { type: "theme", themeId: "royal-gold" },
    "CB-MIDNIGHT-DEMO": { type: "theme", themeId: "midnight-exec" },
    "CB-BOTANICAL-DEMO": { type: "theme", themeId: "botanical-laurel" },
  });

  const state = {
    mode: "single",
    layout: { ...DEFAULT_LAYOUT },
    pageWidth: 842,
    pageHeight: 595,
    templateBytes: null,
    templateLabel: "CBcert.pdf",
    isDefaultTemplate: true,
    usingCustomTemplate: false,
    classicTemplateCache: null,
    fontBytes: null,
    fontLabel: "Sanchez-Regular.ttf",
    isDefaultFont: true,
    activeFontFamily: DEFAULT_FONT_FAMILY,
    bgCanvas: null,
    bgTemplateKey: "",
    batchList: [],
    batchSampleIndex: 0,
    isBusy: false,
    renderScheduled: false,
    statusTimer: null,
    fieldsTimer: null,
    pendingDownloadMode: null,
    fields: window.CertThemes ? { ...window.CertThemes.DEFAULT_FIELDS } : {},
    entitlements: {
      membershipTier: "free",
      billingCycle: "yearly",
      unlockedThemes: [],
      selectedThemeId: "classic-cb",
    },
  };

  // DOM references
  const els = {
    openPlansBtn: document.getElementById("openPlansBtn"),
    planBtnLabel: document.getElementById("planBtnLabel"),
    browsePlansLink: document.getElementById("browsePlansLink"),
    themesGrid: document.getElementById("themesGrid"),
    proUnlockNote: document.getElementById("proUnlockNote"),
    proUnlockText: document.getElementById("proUnlockText"),
    proUnlockQuickBtn: document.getElementById("proUnlockQuickBtn"),
    previewTierPill: document.getElementById("previewTierPill"),

    themeToggle: document.getElementById("themeToggle"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeLabel: document.getElementById("themeLabel"),

    tabSingle: document.getElementById("tabSingle"),
    tabBatch: document.getElementById("tabBatch"),
    panelSingle: document.getElementById("panelSingle"),
    panelBatch: document.getElementById("panelBatch"),

    singleForm: document.getElementById("singleForm"),
    recipientName: document.getElementById("recipientName"),
    issueBtn: document.getElementById("issueBtn"),
    issueBtnLabel: document.getElementById("issueBtnLabel"),

    batchForm: document.getElementById("batchForm"),
    batchNames: document.getElementById("batchNames"),
    batchCount: document.getElementById("batchCount"),
    batchFileInput: document.getElementById("batchFileInput"),
    skipHeaderRow: document.getElementById("skipHeaderRow"),
    batchZipBtn: document.getElementById("batchZipBtn"),
    batchMergedBtn: document.getElementById("batchMergedBtn"),
    batchProgressWrap: document.getElementById("batchProgressWrap"),
    batchProgressLabel: document.getElementById("batchProgressLabel"),
    batchProgress: document.getElementById("batchProgress"),

    toggleDetails: document.getElementById("toggleDetails"),
    detailsSettings: document.getElementById("detailsSettings"),
    detailsStaticNote: document.getElementById("detailsStaticNote"),
    detailsFormFields: document.getElementById("detailsFormFields"),
    fieldOrg: document.getElementById("fieldOrg"),
    fieldTitle: document.getElementById("fieldTitle"),
    fieldLead: document.getElementById("fieldLead"),
    fieldDesc: document.getElementById("fieldDesc"),
    fieldDate: document.getElementById("fieldDate"),
    fieldCertId: document.getElementById("fieldCertId"),
    fieldSig1Name: document.getElementById("fieldSig1Name"),
    fieldSig1Role: document.getElementById("fieldSig1Role"),
    fieldSig2Name: document.getElementById("fieldSig2Name"),
    fieldSig2Role: document.getElementById("fieldSig2Role"),

    toggleLayout: document.getElementById("toggleLayout"),
    layoutSettings: document.getElementById("layoutSettings"),
    fontSize: document.getElementById("fontSize"),
    fontSizeVal: document.getElementById("fontSizeVal"),
    posX: document.getElementById("posX"),
    posXVal: document.getElementById("posXVal"),
    posY: document.getElementById("posY"),
    posYVal: document.getElementById("posYVal"),
    maxWidth: document.getElementById("maxWidth"),
    maxWidthVal: document.getElementById("maxWidthVal"),
    textColor: document.getElementById("textColor"),
    textColorVal: document.getElementById("textColorVal"),
    resetLayoutBtn: document.getElementById("resetLayoutBtn"),
    alignRadios: Array.from(document.querySelectorAll('input[name="textAlign"]')),

    toggleAssets: document.getElementById("toggleAssets"),
    assetSettings: document.getElementById("assetSettings"),
    templateUpload: document.getElementById("templateUpload"),
    templateName: document.getElementById("templateName"),
    resetTemplateBtn: document.getElementById("resetTemplateBtn"),
    fontUpload: document.getElementById("fontUpload"),
    fontName: document.getElementById("fontName"),
    resetFontBtn: document.getElementById("resetFontBtn"),

    statusArea: document.getElementById("statusArea"),

    showGuides: document.getElementById("showGuides"),
    canvasFrame: document.getElementById("canvasFrame"),
    previewCanvas: document.getElementById("previewCanvas"),
    previewFallback: document.getElementById("previewFallback"),
    previewMeta: document.getElementById("previewMeta"),
    previewCaption: document.getElementById("previewCaption"),
    batchPreviewNav: document.getElementById("batchPreviewNav"),
    prevSampleBtn: document.getElementById("prevSampleBtn"),
    nextSampleBtn: document.getElementById("nextSampleBtn"),
    batchSampleCounter: document.getElementById("batchSampleCounter"),

    membershipDialog: document.getElementById("membershipDialog"),
    billingMonthlyBtn: document.getElementById("billingMonthlyBtn"),
    billingYearlyBtn: document.getElementById("billingYearlyBtn"),
    downloadSampleBtn: document.getElementById("downloadSampleBtn"),
    planFreeBtn: document.getElementById("planFreeBtn"),
    singleThemePlanTitle: document.getElementById("singleThemePlanTitle"),
    singleThemePlanDesc: document.getElementById("singleThemePlanDesc"),
    unlockSingleThemeBtn: document.getElementById("unlockSingleThemeBtn"),
    proPriceDisplay: document.getElementById("proPriceDisplay"),
    proPriceHint: document.getElementById("proPriceHint"),
    activateProBtn: document.getElementById("activateProBtn"),
    licenseForm: document.getElementById("licenseForm"),
    licenseKeyInput: document.getElementById("licenseKeyInput"),
    licenseFeedback: document.getElementById("licenseFeedback"),
    resetDemoPlanBtn: document.getElementById("resetDemoPlanBtn"),
  };

  /* ------------------------------------------------------------------ *
   *  Utilities
   * ------------------------------------------------------------------ */

  function sanitizeFilename(raw) {
    const cleaned = raw
      .trim()
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
      .replace(/\s+/g, "_")
      .replace(/\.+$/g, "")
      .slice(0, 100);
    return cleaned || "certificate";
  }

  function hexToRgbFraction(hex) {
    const normalized = hex.replace("#", "");
    const r = parseInt(normalized.slice(0, 2), 16) / 255;
    const g = parseInt(normalized.slice(2, 4), 16) / 255;
    const b = parseInt(normalized.slice(4, 6), 16) / 255;
    return { r, g, b };
  }

  function parseCsvFirstColumn(line) {
    const trimmed = line.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith('"')) {
      let value = "";
      let i = 1;
      while (i < trimmed.length) {
        if (trimmed[i] === '"') {
          if (trimmed[i + 1] === '"') {
            value += '"';
            i += 2;
          } else {
            break;
          }
        } else {
          value += trimmed[i];
          i += 1;
        }
      }
      return value.trim();
    }
    const commaIdx = trimmed.indexOf(",");
    return (commaIdx === -1 ? trimmed : trimmed.slice(0, commaIdx)).trim();
  }

  function parseBatchNames(rawText, skipHeader = false) {
    const lines = rawText.split(/\r?\n/);
    const nonEmpty = [];
    for (const line of lines) {
      const value = line.includes(",") ? parseCsvFirstColumn(line) : line.trim();
      if (value) nonEmpty.push(value);
    }
    if (skipHeader && nonEmpty.length > 0) {
      nonEmpty.shift();
    }
    return nonEmpty;
  }

  function showStatus(message, type = "info") {
    clearTimeout(state.statusTimer);
    els.statusArea.textContent = message;
    els.statusArea.className = `status-area is-${type}`;
    els.statusArea.setAttribute("role", type === "error" ? "alert" : "status");
    els.statusArea.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
    els.statusArea.hidden = false;

    if (type === "success") {
      state.statusTimer = setTimeout(() => {
        els.statusArea.hidden = true;
      }, 6000);
    }
  }

  function clearStatus() {
    clearTimeout(state.statusTimer);
    els.statusArea.hidden = true;
  }

  function setBusy(busy, label = "") {
    state.isBusy = busy;
    els.issueBtn.disabled = busy;
    els.batchZipBtn.disabled = busy;
    els.batchMergedBtn.disabled = busy;
    if (label && state.mode === "single") {
      els.issueBtnLabel.textContent = label;
    } else if (!busy) {
      els.issueBtnLabel.textContent = isThemeUnlocked() ? "Download PDF" : "Unlock & Download";
    }
  }

  function formatFriendlyError(err, context) {
    const message = err?.message || String(err);
    if (window.location.protocol === "file:") {
      return `${context}: Browsers block fetch() on file:// URLs. Serve this folder over HTTP (for example: python3 -m http.server 8080).`;
    }
    if (/cannot encode|winansi|glyph|no glyph/i.test(message)) {
      return `${context}: The selected font doesn't support one or more characters in the name. Try uploading a Unicode .ttf/.otf font in "Custom template & font".`;
    }
    return `${context}: ${message}`;
  }

  /* ------------------------------------------------------------------ *
   *  Theme toggle (respects system preference, allows explicit override)
   * ------------------------------------------------------------------ */

  function applyTheme(theme) {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const effective = theme || (prefersDark ? "dark" : "light");

    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    const isDark = effective === "dark";
    els.themeIconMoon.toggleAttribute("hidden", isDark);
    els.themeIconSun.toggleAttribute("hidden", !isDark);
    els.themeLabel.textContent = isDark ? "Light" : "Dark";
    els.themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem("cb-cert-theme");
    } catch {
      saved = null;
    }
    applyTheme(saved === "dark" || saved === "light" ? saved : null);

    els.themeToggle.addEventListener("click", () => {
      const currentAttr = document.documentElement.getAttribute("data-theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const currentEffective = currentAttr || (prefersDark ? "dark" : "light");
      const next = currentEffective === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("cb-cert-theme", next);
      } catch {
        // Ignore storage restrictions
      }
      applyTheme(next);
    });
  }

  /* ------------------------------------------------------------------ *
   *  Accessible :user-invalid -> ARIA synchronization bridge
   * ------------------------------------------------------------------ */

  function initAriaValidationSync() {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.classList.add("visually-hidden");
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        n.replaceWith(`${n.getAttribute("aria-label")}: `);
      });
      return copy.textContent.replace(/\s+/g, " ").trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
      clearTimeout(announceTimer);
      announcer.textContent = "";
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 450);
    };

    const supportsUserInvalid =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("selector(:user-invalid)");

    const flagged = new WeakSet();
    const announced = new WeakSet();
    const dirtyFallback = new WeakMap();

    const syncAria = (el, announce = false) => {
      if (!el.matches?.("input, select, textarea") || !el.dataset.error) return;

      let invalid = false;
      if (supportsUserInvalid) {
        invalid = el.matches(":user-invalid");
      } else {
        const st = dirtyFallback.get(el);
        invalid = Boolean(st && st.touched && !el.validity.valid);
        el.classList.toggle("user-invalid-fallback", invalid);
      }

      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute("aria-invalid", "true");
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = "";
        }
      }
    };

    document.querySelectorAll("input[data-error], textarea[data-error]").forEach((el) => {
      syncAria(el);
    });

    document.addEventListener(
      "blur",
      (e) => {
        const el = e.target;
        if (!supportsUserInvalid && el.dataset?.error) {
          const st = dirtyFallback.get(el) || { interacted: false, touched: false };
          if (st.interacted) st.touched = true;
          dirtyFallback.set(el, st);
        }
        syncAria(el, true);
      },
      true
    );

    document.addEventListener("input", (e) => {
      const el = e.target;
      if (el.setCustomValidity) el.setCustomValidity("");
      if (!supportsUserInvalid && el.dataset?.error) {
        const st = dirtyFallback.get(el) || { interacted: false, touched: false };
        st.interacted = true;
        dirtyFallback.set(el, st);
      }
      if (el.hasAttribute("aria-invalid")) syncAria(el);
    });

    document.addEventListener(
      "invalid",
      (e) => {
        const el = e.target;
        if (!supportsUserInvalid && el.dataset?.error) {
          dirtyFallback.set(el, { interacted: true, touched: true });
        }
        announced.add(el);
        syncAria(el);
      },
      true
    );
  }

  /* ------------------------------------------------------------------ *
   *  Asset loading & caching
   * ------------------------------------------------------------------ */

  async function fetchBinaryAsset(url, label) {
    const resolvedUrl = new URL(url, document.baseURI).toString();
    let lastError;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await fetch(resolvedUrl, {
          credentials: "same-origin",
          cache: attempt === 0 ? "default" : "reload",
        });
        if (!res.ok) {
          throw new Error(`Could not load ${label} (HTTP ${res.status}).`);
        }
        return new Uint8Array(await res.arrayBuffer());
      } catch (err) {
        lastError = err;
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
    }
    throw lastError || new Error(`Could not load ${label}.`);
  }

  function isValidPdfHeader(bytes) {
    return (
      bytes.byteLength >= 5 &&
      bytes[0] === 0x25 && // %
      bytes[1] === 0x50 && // P
      bytes[2] === 0x44 && // D
      bytes[3] === 0x46 && // F
      bytes[4] === 0x2d // -
    );
  }

  function getActiveTheme() {
    if (!window.CertThemes) {
      return {
        id: "classic-cb",
        name: "Classic CB",
        tier: "free",
        priceINR: 0,
        editableFields: false,
        usesPdfAsset: true,
        layout: DEFAULT_LAYOUT,
      };
    }
    return window.CertThemes.getThemeById(state.entitlements.selectedThemeId);
  }

  function isThemeUnlocked(theme = getActiveTheme()) {
    if (state.usingCustomTemplate) return true;
    if (theme.tier === "free") return true;
    if (state.entitlements.membershipTier === "pro") return true;
    return state.entitlements.unlockedThemes.includes(theme.id);
  }

  async function ensureTemplateBytes() {
    if (state.usingCustomTemplate && state.templateBytes) {
      return state.templateBytes;
    }

    const theme = getActiveTheme();
    if (theme.usesPdfAsset) {
      if (!state.classicTemplateCache) {
        const bytes = await fetchBinaryAsset(DEFAULT_TEMPLATE_URL, "CBcert.pdf");
        if (!isValidPdfHeader(bytes)) {
          throw new Error(
            "CBcert.pdf did not return a valid PDF file (the server or proxy may have intercepted it)."
          );
        }
        state.classicTemplateCache = bytes;
      }
      state.templateBytes = state.classicTemplateCache;
      state.templateLabel = "CBcert.pdf";
      state.isDefaultTemplate = true;
      return state.templateBytes;
    }

    assertPdfLibraries();
    const bytes = await window.CertThemes.buildThemePdfBytes(
      theme.id,
      state.fields,
      window.PDFLib
    );
    state.templateBytes = bytes;
    state.templateLabel = `theme:${theme.id}`;
    state.isDefaultTemplate = false;
    return state.templateBytes;
  }

  async function ensureFontBytes() {
    if (!state.fontBytes) {
      state.fontBytes = await fetchBinaryAsset(DEFAULT_FONT_URL, "Sanchez-Regular.ttf");
      state.fontLabel = "Sanchez-Regular.ttf";
      state.isDefaultFont = true;
      state.activeFontFamily = DEFAULT_FONT_FAMILY;
    }
    return state.fontBytes;
  }

  async function loadFontForPreview(family, bytes) {
    if (typeof FontFace !== "function" || !document.fonts) return;
    try {
      if (bytes) {
        const face = new FontFace(family, bytes.slice(0));
        await face.load();
        document.fonts.add(face);
      } else {
        await document.fonts.load(`56px "${family}"`);
      }
    } catch {
      // Canvas falls back gracefully if browser blocks font loading
    }
  }

  /* ------------------------------------------------------------------ *
   *  PDF.js background rendering & live preview canvas
   * ------------------------------------------------------------------ */

  async function renderTemplateBackground() {
    if (!window.pdfjsLib) {
      throw new Error("PDF preview library unavailable");
    }
    if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
    }

    const bytes = await ensureTemplateBytes();
    const theme = getActiveTheme();
    const fieldsSig =
      !state.usingCustomTemplate && theme.editableFields ? JSON.stringify(state.fields) : "";
    const key = `${state.templateLabel}:${bytes.byteLength}:${bytes[0]}-${bytes[bytes.length - 1]}:${fieldsSig}`;
    if (state.bgCanvas && state.bgTemplateKey === key) return;

    let pdf;
    try {
      pdf = await window.pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
    } catch {
      pdf = await window.pdfjsLib.getDocument({
        data: bytes.slice(0),
        disableWorker: true,
      }).promise;
    }
    const page = await pdf.getPage(1);

    const baseViewport = page.getViewport({ scale: 1 });
    state.pageWidth = Math.round(baseViewport.width);
    state.pageHeight = Math.round(baseViewport.height);
    syncSliderBoundsToPage();

    const scale = Math.min(2.5, Math.max(1.5, 1600 / baseViewport.width));
    const renderViewport = page.getViewport({ scale });

    const offscreen = document.createElement("canvas");
    offscreen.width = Math.round(renderViewport.width);
    offscreen.height = Math.round(renderViewport.height);
    const ctx = offscreen.getContext("2d", { alpha: false });

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);

    await page.render({ canvasContext: ctx, viewport: renderViewport }).promise;
    await pdf.destroy();

    state.bgCanvas = offscreen;
    state.bgTemplateKey = key;
  }

  function syncSliderBoundsToPage() {
    const w = state.pageWidth;
    const h = state.pageHeight;

    els.posX.max = String(Math.max(100, w - 20));
    els.posY.max = String(Math.max(100, h - 20));
    els.maxWidth.max = String(Math.max(150, w - 20));
    els.canvasFrame.style.aspectRatio = `${w} / ${h}`;

    if (state.layout.posX > Number(els.posX.max)) {
      state.layout.posX = Math.round(w * 0.15);
      els.posX.value = String(state.layout.posX);
    }
    if (state.layout.posY > Number(els.posY.max)) {
      state.layout.posY = Math.round(h * 0.44);
      els.posY.value = String(state.layout.posY);
    }
    if (state.layout.maxWidth > Number(els.maxWidth.max)) {
      state.layout.maxWidth = Math.round(w * 0.72);
      els.maxWidth.value = String(state.layout.maxWidth);
    }
    updateLayoutReadouts();
  }

  function computeFittedTextMetrics(name, baseSize, maxWidth, measureWidth) {
    let size = baseSize;
    let width = measureWidth(name, size);
    if (width > maxWidth && width > 0) {
      size = Math.max(MIN_FONT_SIZE, Math.floor(((baseSize * maxWidth) / width) * 10) / 10);
      width = measureWidth(name, size);
      while (width > maxWidth && size > MIN_FONT_SIZE) {
        size = Math.max(MIN_FONT_SIZE, Math.round((size - 0.5) * 10) / 10);
        width = measureWidth(name, size);
      }
    }
    return { size, width, wasScaled: size < baseSize - 0.05 };
  }

  function computeAlignedX(boxX, maxWidth, textWidth, align) {
    if (align === "center") return boxX + (maxWidth - textWidth) / 2;
    if (align === "right") return boxX + (maxWidth - textWidth);
    return boxX;
  }

  function getActivePreviewName() {
    if (state.mode === "batch") {
      if (state.batchList.length > 0) {
        const idx = Math.min(state.batchSampleIndex, state.batchList.length - 1);
        return { text: state.batchList[idx], isPlaceholder: false };
      }
      return { text: PREVIEW_PLACEHOLDER_NAME, isPlaceholder: true };
    }
    const typed = els.recipientName.value.trim();
    if (typed) return { text: typed, isPlaceholder: false };
    return { text: PREVIEW_PLACEHOLDER_NAME, isPlaceholder: true };
  }

  function schedulePreviewRender() {
    if (state.renderScheduled) return;
    state.renderScheduled = true;
    requestAnimationFrame(() => {
      state.renderScheduled = false;
      drawPreview();
    });
  }

  function drawPreview() {
    if (!state.bgCanvas) return;

    const canvas = els.previewCanvas;
    const scale = state.bgCanvas.width / state.pageWidth;
    if (canvas.width !== state.bgCanvas.width || canvas.height !== state.bgCanvas.height) {
      canvas.width = state.bgCanvas.width;
      canvas.height = state.bgCanvas.height;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(state.bgCanvas, 0, 0);

    ctx.save();
    ctx.scale(scale, scale);

    const { posX, posY, maxWidth, fontSize, align, color } = state.layout;
    const safeX = Math.min(posX, state.pageWidth - 20);
    const safeY = Math.min(posY, state.pageHeight - 10);
    const safeMaxWidth = Math.max(40, Math.min(maxWidth, state.pageWidth - safeX));
    const { text, isPlaceholder } = getActivePreviewName();
    const baselineY = state.pageHeight - safeY;

    const measure = (str, size) => {
      ctx.font = `${size}px "${state.activeFontFamily}", Georgia, serif`;
      return ctx.measureText(str).width;
    };

    const fitted = computeFittedTextMetrics(text, fontSize, safeMaxWidth, measure);
    const drawX = computeAlignedX(safeX, safeMaxWidth, fitted.width, align);

    // Optional alignment guides overlay
    if (els.showGuides.checked) {
      const boxTop = baselineY - fontSize * 0.92;
      const boxHeight = fontSize * 1.18;

      ctx.save();
      ctx.strokeStyle = "rgba(13, 122, 71, 0.75)";
      ctx.fillStyle = "rgba(46, 232, 138, 0.08)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      ctx.fillRect(safeX, boxTop, safeMaxWidth, boxHeight);
      ctx.strokeRect(safeX, boxTop, safeMaxWidth, boxHeight);

      // Baseline line
      ctx.strokeStyle = "rgba(11, 63, 143, 0.75)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(Math.max(0, safeX - 18), baselineY);
      ctx.lineTo(Math.min(state.pageWidth, safeX + safeMaxWidth + 18), baselineY);
      ctx.stroke();

      // Anchor label
      ctx.setLineDash([]);
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.fillStyle = "#0b5d36";
      ctx.textBaseline = "bottom";
      ctx.fillText(
        `x:${safeX}..${safeX + safeMaxWidth} pt (${safeMaxWidth}w)  y:${safeY} pt  align:${align}`,
        safeX,
        Math.max(12, boxTop - 4)
      );
      ctx.restore();
    }

    ctx.font = `${fitted.size}px "${state.activeFontFamily}", Georgia, serif`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = color;
    ctx.globalAlpha = isPlaceholder ? 0.34 : 1;
    ctx.fillText(text, drawX, baselineY);

    // Subtle diagonal watermark for locked Pro theme previews
    const activeTheme = getActiveTheme();
    const locked = !isThemeUnlocked(activeTheme);
    if (locked) {
      ctx.save();
      ctx.globalAlpha = activeTheme.id === "midnight-exec" ? 0.22 : 0.16;
      ctx.translate(state.pageWidth / 2, state.pageHeight / 2);
      ctx.rotate(-0.4);
      ctx.font = '800 54px system-ui, -apple-system, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = activeTheme.id === "midnight-exec" ? "#f5d784" : "#8a6412";
      ctx.fillText("PRO PREVIEW", 0, 0);
      ctx.restore();
    }

    ctx.restore();

    const fitTag = fitted.wasScaled ? ` → ${fitted.size.toFixed(1)} pt auto-fit` : "";
    els.previewMeta.textContent = `${state.pageWidth} × ${state.pageHeight} pt · ${fontSize} pt${fitTag}`;
    els.previewTierPill.hidden = !locked;

    if (locked) {
      els.previewCaption.textContent = `${activeTheme.name} is a Pro theme. Unlock it (₹${activeTheme.priceINR}) or activate Pro Membership to export without watermark.`;
    } else if (isPlaceholder) {
      els.previewCaption.textContent =
        "Showing sample name. Type a recipient name to preview your certificate.";
    } else if (fitted.wasScaled) {
      els.previewCaption.textContent =
        "Name auto-scaled to stay inside the certificate margins.";
    } else {
      els.previewCaption.textContent =
        "Aligned with the template grid. Output PDF embeds crisp vector text.";
    }
  }

  async function refreshPreview() {
    try {
      await Promise.all([
        renderTemplateBackground(),
        loadFontForPreview(state.activeFontFamily, state.isDefaultFont ? null : state.fontBytes),
      ]);
      els.canvasFrame.hidden = false;
      els.previewFallback.hidden = true;
      schedulePreviewRender();
    } catch {
      els.canvasFrame.hidden = true;
      els.previewFallback.hidden = false;
    }
  }

  /* ------------------------------------------------------------------ *
   *  PDF generation helpers
   * ------------------------------------------------------------------ */

  function assertPdfLibraries() {
    if (!window.PDFLib) {
      throw new Error("pdf-lib failed to load. Check your network connection and reload.");
    }
    if (!window.fontkit) {
      throw new Error("fontkit failed to load. Check your network connection and reload.");
    }
  }

  function drawRecipientOnPage(page, font, name, layout) {
    const { rgb } = window.PDFLib;
    const { r, g, b } = hexToRgbFraction(layout.color);
    const { width: pageWidth, height: pageHeight } = page.getSize();

    const safeX = Math.min(layout.posX, pageWidth - 20);
    const safeY = Math.min(layout.posY, pageHeight - 10);
    const safeMaxWidth = Math.max(40, Math.min(layout.maxWidth, pageWidth - safeX));

    const fitted = computeFittedTextMetrics(name, layout.fontSize, safeMaxWidth, (str, sz) =>
      font.widthOfTextAtSize(str, sz)
    );
    const drawX = computeAlignedX(safeX, safeMaxWidth, fitted.width, layout.align);

    page.drawText(name, {
      x: drawX,
      y: safeY,
      size: fitted.size,
      font,
      color: rgb(r, g, b),
    });
  }

  async function generateSingleCertificateBytes(name, { watermark = false } = {}) {
    assertPdfLibraries();
    const { PDFDocument } = window.PDFLib;

    const [templateBytes, fontBytes] = await Promise.all([
      ensureTemplateBytes(),
      ensureFontBytes(),
    ]);

    const pdfDoc = await PDFDocument.load(templateBytes.slice(0));
    pdfDoc.registerFontkit(window.fontkit);
    const embeddedFont = await pdfDoc.embedFont(fontBytes.slice(0));
    const page = pdfDoc.getPages()[0];

    drawRecipientOnPage(page, embeddedFont, name, state.layout);
    if (watermark && window.CertThemes) {
      await window.CertThemes.drawProWatermarkPdf(page, window.PDFLib);
    }
    pdfDoc.setTitle(`Certificate - ${name}`);
    pdfDoc.setAuthor("Coding Bachelors");
    pdfDoc.setCreator("Certificate Maker");

    return pdfDoc.save();
  }

  function downloadBlob(blob, filename) {
    if (typeof window.saveAs === "function") {
      window.saveAs(blob, filename);
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  function flagInvalidField(el, message) {
    el.setCustomValidity(message);
    el.setAttribute("aria-invalid", "true");
    const errorId = el.dataset.error;
    if (errorId) {
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      ids.push(errorId);
      el.setAttribute("aria-describedby", ids.join(" "));
    }
    el.checkValidity();
    el.focus();
  }

  async function handleSingleSubmit(e, { allowWatermark = false } = {}) {
    if (e) e.preventDefault();
    if (state.isBusy) return;

    const name = els.recipientName.value.trim();
    if (!name) {
      flagInvalidField(els.recipientName, "Please enter a recipient name.");
      return;
    }

    const activeTheme = getActiveTheme();
    const locked = !isThemeUnlocked(activeTheme);
    if (locked && !allowWatermark) {
      openMembershipDialog("single");
      return;
    }

    clearStatus();
    setBusy(true, "Generating…");

    try {
      const pdfBytes = await generateSingleCertificateBytes(name, { watermark: locked });
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const base = sanitizeFilename(name);
      const filename = locked ? `${base}_sample.pdf` : `${base}.pdf`;
      downloadBlob(blob, filename);
      showStatus(
        locked ? `Downloaded watermarked sample: ${filename}.` : `Downloaded ${filename}.`,
        "success"
      );
    } catch (err) {
      showStatus(formatFriendlyError(err, "Failed to generate PDF"), "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleBatchExport(exportMode) {
    if (state.isBusy) return;

    const names = parseBatchNames(els.batchNames.value, els.skipHeaderRow.checked);
    if (names.length === 0) {
      flagInvalidField(els.batchNames, "Please enter at least one recipient name.");
      return;
    }

    if (!isThemeUnlocked()) {
      openMembershipDialog(exportMode);
      return;
    }

    if (exportMode === "zip" && !window.JSZip) {
      showStatus(
        "JSZip library failed to load. Check your network connection or try Merged PDF instead.",
        "error"
      );
      return;
    }

    clearStatus();
    setBusy(true);
    els.batchProgressWrap.hidden = false;
    els.batchProgress.max = names.length;
    els.batchProgress.value = 0;

    try {
      assertPdfLibraries();
      const { PDFDocument } = window.PDFLib;
      const [templateBytes, fontBytes] = await Promise.all([
        ensureTemplateBytes(),
        ensureFontBytes(),
      ]);

      if (exportMode === "zip") {
        const zip = new window.JSZip();
        const usedFilenames = new Set();

        for (let i = 0; i < names.length; i += 1) {
          const name = names[i];
          els.batchProgressLabel.textContent = `Generating ${i + 1} of ${names.length}: ${name}`;
          els.batchProgress.value = i;

          const pdfDoc = await PDFDocument.load(templateBytes.slice(0));
          pdfDoc.registerFontkit(window.fontkit);
          const embeddedFont = await pdfDoc.embedFont(fontBytes.slice(0));
          drawRecipientOnPage(pdfDoc.getPages()[0], embeddedFont, name, state.layout);
          pdfDoc.setTitle(`Certificate - ${name}`);
          pdfDoc.setCreator("Certificate Maker");

          const pdfBytes = await pdfDoc.save();
          const base = sanitizeFilename(name);
          let filename = `${base}.pdf`;
          let suffix = 2;
          while (usedFilenames.has(filename.toLowerCase())) {
            filename = `${base}_${suffix}.pdf`;
            suffix += 1;
          }
          usedFilenames.add(filename.toLowerCase());
          zip.file(filename, pdfBytes);

          if (i % 3 === 0) {
            await new Promise((resolve) => setTimeout(resolve, 0));
          }
        }

        els.batchProgressLabel.textContent = "Packaging ZIP archive…";
        els.batchProgress.value = names.length;
        const zipBlob = await zip.generateAsync({ type: "blob" });
        downloadBlob(zipBlob, `certificates_${names.length}.zip`);
        showStatus(`Downloaded ZIP with ${names.length} certificates.`, "success");
      } else {
        const mergedPdf = await PDFDocument.create();
        mergedPdf.registerFontkit(window.fontkit);
        mergedPdf.setTitle(`Certificates (${names.length})`);
        mergedPdf.setCreator("Certificate Maker");

        const templateDoc = await PDFDocument.load(templateBytes.slice(0));
        const embeddedFont = await mergedPdf.embedFont(fontBytes.slice(0));

        for (let i = 0; i < names.length; i += 1) {
          const name = names[i];
          els.batchProgressLabel.textContent = `Adding ${i + 1} of ${names.length}: ${name}`;
          els.batchProgress.value = i;

          const [copiedPage] = await mergedPdf.copyPages(templateDoc, [0]);
          mergedPdf.addPage(copiedPage);
          drawRecipientOnPage(copiedPage, embeddedFont, name, state.layout);

          if (i % 5 === 0) {
            await new Promise((resolve) => setTimeout(resolve, 0));
          }
        }

        els.batchProgress.value = names.length;
        els.batchProgressLabel.textContent = "Finalizing merged PDF…";
        const mergedBytes = await mergedPdf.save();
        const blob = new Blob([mergedBytes], { type: "application/pdf" });
        downloadBlob(blob, `certificates_${names.length}_merged.pdf`);
        showStatus(`Downloaded merged PDF with ${names.length} certificates.`, "success");
      }
    } catch (err) {
      showStatus(formatFriendlyError(err, "Batch export failed"), "error");
    } finally {
      setBusy(false);
      els.batchProgressWrap.hidden = true;
    }
  }

  /* ------------------------------------------------------------------ *
   *  UI wiring: tabs, disclosures, sliders, uploads, batch list
   * ------------------------------------------------------------------ */

  function switchMode(nextMode, focusTab = false) {
    state.mode = nextMode;
    const isSingle = nextMode === "single";

    els.tabSingle.setAttribute("aria-selected", String(isSingle));
    els.tabSingle.tabIndex = isSingle ? 0 : -1;
    els.panelSingle.hidden = !isSingle;

    els.tabBatch.setAttribute("aria-selected", String(!isSingle));
    els.tabBatch.tabIndex = isSingle ? -1 : 0;
    els.panelBatch.hidden = isSingle;

    if (focusTab) {
      (isSingle ? els.tabSingle : els.tabBatch).focus();
    }

    updateBatchPreviewControls();
    schedulePreviewRender();
  }

  function initTabs() {
    const tabs = [
      { el: els.tabSingle, mode: "single" },
      { el: els.tabBatch, mode: "batch" },
    ];

    for (const tab of tabs) {
      tab.el.addEventListener("click", () => switchMode(tab.mode));
      tab.el.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const next = tab.mode === "single" ? "batch" : "single";
          switchMode(next, true);
        } else if (e.key === "Home") {
          e.preventDefault();
          switchMode("single", true);
        } else if (e.key === "End") {
          e.preventDefault();
          switchMode("batch", true);
        }
      });
    }
  }

  function initDisclosure(button, panel) {
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
    });
  }

  function updateLayoutReadouts() {
    els.fontSizeVal.textContent = `${state.layout.fontSize} pt`;
    els.posXVal.textContent = `${state.layout.posX} pt`;
    els.posYVal.textContent = `${state.layout.posY} pt`;
    els.maxWidthVal.textContent = `${state.layout.maxWidth} pt`;
    els.textColorVal.textContent = state.layout.color.toUpperCase();
  }

  function initLayoutControls() {
    els.fontSize.addEventListener("input", () => {
      state.layout.fontSize = Number(els.fontSize.value);
      updateLayoutReadouts();
      schedulePreviewRender();
    });

    els.posX.addEventListener("input", () => {
      state.layout.posX = Number(els.posX.value);
      updateLayoutReadouts();
      schedulePreviewRender();
    });

    els.posY.addEventListener("input", () => {
      state.layout.posY = Number(els.posY.value);
      updateLayoutReadouts();
      schedulePreviewRender();
    });

    els.maxWidth.addEventListener("input", () => {
      state.layout.maxWidth = Number(els.maxWidth.value);
      updateLayoutReadouts();
      schedulePreviewRender();
    });

    els.textColor.addEventListener("input", () => {
      state.layout.color = els.textColor.value;
      updateLayoutReadouts();
      schedulePreviewRender();
    });

    for (const radio of els.alignRadios) {
      radio.addEventListener("change", () => {
        if (radio.checked) {
          state.layout.align = radio.value;
          schedulePreviewRender();
        }
      });
    }

    els.resetLayoutBtn.addEventListener("click", () => {
      const theme = getActiveTheme();
      applyLayoutPreset(theme.layout);
      schedulePreviewRender();
      showStatus(`Layout reset to default ${theme.name} alignment.`, "info");
    });

    els.showGuides.addEventListener("change", schedulePreviewRender);
  }

  function updateBatchPreviewControls() {
    const count = state.batchList.length;
    els.batchCount.textContent = count === 1 ? "1 name" : `${count} names`;

    if (state.mode === "batch" && count > 0) {
      els.batchPreviewNav.hidden = false;
      state.batchSampleIndex = Math.min(state.batchSampleIndex, count - 1);
      els.batchSampleCounter.textContent = `${state.batchSampleIndex + 1} / ${count}`;
      els.prevSampleBtn.disabled = state.batchSampleIndex <= 0;
      els.nextSampleBtn.disabled = state.batchSampleIndex >= count - 1;
    } else {
      els.batchPreviewNav.hidden = true;
    }
  }

  function refreshBatchList() {
    state.batchList = parseBatchNames(els.batchNames.value, els.skipHeaderRow.checked);
    updateBatchPreviewControls();
    schedulePreviewRender();
  }

  function initBatchControls() {
    els.batchNames.addEventListener("input", refreshBatchList);
    els.skipHeaderRow.addEventListener("change", refreshBatchList);

    els.batchFileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        els.batchNames.value = text;
        if (file.name.toLowerCase().endsWith(".csv")) {
          els.skipHeaderRow.checked = true;
        }
        state.batchSampleIndex = 0;
        refreshBatchList();
        showStatus(`Imported ${state.batchList.length} names from ${file.name}.`, "success");
      } catch (err) {
        showStatus(formatFriendlyError(err, "Could not read file"), "error");
      } finally {
        e.target.value = "";
      }
    });

    els.prevSampleBtn.addEventListener("click", () => {
      if (state.batchSampleIndex > 0) {
        state.batchSampleIndex -= 1;
        updateBatchPreviewControls();
        schedulePreviewRender();
      }
    });

    els.nextSampleBtn.addEventListener("click", () => {
      if (state.batchSampleIndex < state.batchList.length - 1) {
        state.batchSampleIndex += 1;
        updateBatchPreviewControls();
        schedulePreviewRender();
      }
    });

    els.batchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleBatchExport("zip");
    });

    els.batchMergedBtn.addEventListener("click", () => {
      handleBatchExport("merged");
    });
  }

  /* ------------------------------------------------------------------ *
   *  Themes Gallery, Editable Details & Membership Dialog
   * ------------------------------------------------------------------ */

  function loadEntitlements() {
    try {
      const raw = localStorage.getItem(ENTITLEMENTS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.membershipTier === "pro" || parsed.membershipTier === "free") {
        state.entitlements.membershipTier = parsed.membershipTier;
      }
      if (parsed.billingCycle === "monthly" || parsed.billingCycle === "yearly") {
        state.entitlements.billingCycle = parsed.billingCycle;
      }
      if (Array.isArray(parsed.unlockedThemes)) {
        state.entitlements.unlockedThemes = parsed.unlockedThemes.filter(
          (id) => typeof id === "string"
        );
      }
      if (typeof parsed.selectedThemeId === "string" && window.CertThemes) {
        state.entitlements.selectedThemeId = window.CertThemes.getThemeById(
          parsed.selectedThemeId
        ).id;
      }
    } catch {
      // Ignore storage access errors
    }
  }

  function saveEntitlements() {
    try {
      localStorage.setItem(ENTITLEMENTS_KEY, JSON.stringify(state.entitlements));
    } catch {
      // Ignore storage access errors
    }
  }

  function createThemeThumbSvg(theme) {
    const NS = "http://www.w3.org/2000/svg";
    const p = theme.previewPalette;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 84 60");
    svg.setAttribute("aria-hidden", "true");

    const add = (tag, attrs) => {
      const node = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      svg.append(node);
    };

    add("rect", { width: 84, height: 60, fill: p.bg });

    if (theme.id === "classic-cb") {
      add("rect", { x: 0, y: 0, width: 84, height: 10, fill: p.header });
      add("rect", { x: 10, y: 17, width: 64, height: 7, fill: p.accent, rx: 1 });
      add("rect", { x: 12, y: 31, width: 38, height: 4, fill: p.ink, opacity: 0.75 });
      add("rect", { x: 12, y: 49, width: 24, height: 1.4, fill: p.ink, opacity: 0.6 });
      add("rect", { x: 48, y: 49, width: 24, height: 1.4, fill: p.ink, opacity: 0.6 });
    } else if (theme.id === "minimal-slate") {
      add("rect", { x: 3, y: 3, width: 78, height: 54, fill: "none", stroke: p.border, "stroke-width": 1 });
      add("rect", { x: 3, y: 3, width: 78, height: 3.5, fill: p.header });
      add("rect", { x: 9, y: 16, width: 42, height: 4, fill: p.ink, opacity: 0.85 });
      add("line", { x1: 9, y1: 35, x2: 62, y2: 35, stroke: p.header, "stroke-width": 1.2 });
      add("rect", { x: 9, y: 29, width: 32, height: 3.5, fill: p.ink, opacity: 0.6 });
      add("rect", { x: 9, y: 49, width: 22, height: 1, fill: p.border });
      add("rect", { x: 42, y: 49, width: 22, height: 1, fill: p.border });
    } else if (theme.id === "fresh-mint") {
      add("rect", { x: 0, y: 0, width: 6, height: 60, fill: p.header });
      add("rect", { x: 6, y: 0, width: 2, height: 60, fill: p.accent });
      add("rect", { x: 12, y: 8, width: 64, height: 10, fill: "#e8f8f0" });
      add("rect", { x: 12, y: 8, width: 2, height: 10, fill: p.accent });
      add("rect", { x: 12, y: 29, width: 40, height: 4, fill: p.ink, opacity: 0.78 });
      add("line", { x1: 12, y1: 36, x2: 72, y2: 36, stroke: p.border, "stroke-width": 1.2 });
    } else if (theme.id === "royal-gold") {
      add("rect", { x: 2, y: 2, width: 80, height: 56, fill: "none", stroke: p.header, "stroke-width": 2.6 });
      add("rect", { x: 5.5, y: 5.5, width: 73, height: 49, fill: "none", stroke: p.accent, "stroke-width": 1 });
      add("rect", { x: 29, y: 9, width: 26, height: 5, fill: p.header });
      add("rect", { x: 18, y: 18, width: 48, height: 4, fill: p.ink, opacity: 0.85 });
      add("rect", { x: 22, y: 29, width: 40, height: 4, fill: p.ink, opacity: 0.7 });
      add("line", { x1: 20, y1: 36, x2: 64, y2: 36, stroke: p.accent, "stroke-width": 1 });
      add("circle", { cx: 42, cy: 48, r: 5, fill: p.header, stroke: p.accent, "stroke-width": 1 });
    } else if (theme.id === "midnight-exec") {
      add("rect", { x: 3.5, y: 3.5, width: 77, height: 53, fill: "#1b212a", stroke: p.accent, "stroke-width": 1.1 });
      add("rect", { x: 24, y: 11, width: 36, height: 2.5, fill: p.accent, opacity: 0.9 });
      add("rect", { x: 16, y: 17, width: 52, height: 4, fill: p.ink, opacity: 0.9 });
      add("rect", { x: 22, y: 29, width: 40, height: 4, fill: p.ink, opacity: 0.8 });
      add("line", { x1: 20, y1: 36, x2: 64, y2: 36, stroke: p.accent, "stroke-width": 1 });
      add("circle", { cx: 42, cy: 48, r: 4.5, fill: p.accent });
    } else if (theme.id === "botanical-laurel") {
      add("rect", { x: 2.5, y: 2.5, width: 79, height: 55, fill: "none", stroke: p.header, "stroke-width": 1.8 });
      add("rect", { x: 5.5, y: 5.5, width: 73, height: 49, fill: "none", stroke: p.accent, "stroke-width": 0.9 });
      add("rect", { x: 18, y: 16, width: 48, height: 4, fill: p.ink, opacity: 0.85 });
      add("rect", { x: 24, y: 29, width: 36, height: 4, fill: p.ink, opacity: 0.7 });
      add("line", { x1: 22, y1: 36, x2: 62, y2: 36, stroke: p.accent, "stroke-width": 1 });
      add("circle", { cx: 42, cy: 48, r: 4.5, fill: p.header, stroke: p.secondary, "stroke-width": 1 });
    }

    return svg;
  }

  function applyLayoutPreset(layoutPreset) {
    state.layout = { ...layoutPreset };
    els.fontSize.value = String(state.layout.fontSize);
    els.posX.value = String(state.layout.posX);
    els.posY.value = String(state.layout.posY);
    els.maxWidth.value = String(state.layout.maxWidth);
    els.textColor.value = state.layout.color;
    for (const radio of els.alignRadios) {
      radio.checked = radio.value === state.layout.align;
    }
    syncSliderBoundsToPage();
    updateLayoutReadouts();
  }

  function renderThemesGrid() {
    if (!window.CertThemes) return;
    els.themesGrid.replaceChildren();

    for (const theme of window.CertThemes.THEMES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theme-card";
      btn.dataset.themeId = theme.id;
      const isSelected = !state.usingCustomTemplate && state.entitlements.selectedThemeId === theme.id;
      btn.setAttribute("aria-pressed", String(isSelected));

      const thumb = document.createElement("div");
      thumb.className = "theme-thumb";
      thumb.append(createThemeThumbSvg(theme));

      const badge = document.createElement("span");
      const unlocked =
        theme.tier === "free" ||
        state.entitlements.membershipTier === "pro" ||
        state.entitlements.unlockedThemes.includes(theme.id);
      if (theme.tier === "free") {
        badge.className = "theme-badge is-free";
        badge.textContent = "Free";
      } else if (unlocked) {
        badge.className = "theme-badge is-unlocked";
        badge.textContent = "Unlocked";
      } else {
        badge.className = "theme-badge is-pro";
        badge.textContent = "PRO";
      }
      thumb.append(badge);

      const nameEl = document.createElement("span");
      nameEl.className = "theme-card-name";
      nameEl.textContent = theme.shortName || theme.name;
      btn.title = theme.name;

      const metaEl = document.createElement("span");
      metaEl.className = "theme-card-meta";
      if (theme.tier === "free") {
        metaEl.textContent = "Free";
      } else if (state.entitlements.membershipTier === "pro") {
        metaEl.textContent = "Included in Pro";
      } else if (unlocked) {
        metaEl.textContent = "Owned";
      } else {
        metaEl.textContent = `₹${theme.priceINR}`;
      }

      btn.append(thumb, nameEl, metaEl);
      btn.addEventListener("click", () => selectTheme(theme.id));
      els.themesGrid.append(btn);
    }
  }

  function syncMembershipUI() {
    const isPro = state.entitlements.membershipTier === "pro";
    const activeTheme = getActiveTheme();
    const locked = !isThemeUnlocked(activeTheme);

    els.openPlansBtn.classList.toggle("is-pro", isPro);
    els.planBtnLabel.textContent = isPro ? "Pro Member" : "Upgrade · Pro";

    els.proUnlockNote.hidden = !locked;
    if (locked) {
      els.proUnlockText.textContent = `${activeTheme.name} (₹${activeTheme.priceINR}) — preview watermarked until unlocked.`;
    }

    // Update editable fields visibility
    const showEditable = !state.usingCustomTemplate && activeTheme.editableFields;
    els.detailsStaticNote.hidden = showEditable;
    els.detailsFormFields.hidden = !showEditable;
    if (state.usingCustomTemplate) {
      els.detailsStaticNote.textContent =
        "You are using a custom uploaded PDF template. Use Text position & style to align recipient names.";
    } else if (!activeTheme.editableFields) {
      els.detailsStaticNote.textContent =
        "Classic CB uses the original raster PDF (CBcert.pdf) with fixed wording. Choose Minimal Slate, Fresh Mint, or any Pro theme to edit title, date, course, ID, and signatories.";
    }

    // Dialog pricing cycle
    const isYearly = state.entitlements.billingCycle === "yearly";
    els.billingMonthlyBtn.setAttribute("aria-pressed", String(!isYearly));
    els.billingYearlyBtn.setAttribute("aria-pressed", String(isYearly));
    els.proPriceDisplay.textContent = isYearly ? "₹2,999 " : "₹499 ";
    const periodSpan = document.createElement("span");
    periodSpan.textContent = isYearly ? "/year" : "/month";
    els.proPriceDisplay.append(periodSpan);
    els.proPriceHint.textContent = isYearly
      ? "Billed annually (₹250/month equivalent)."
      : "Billed monthly. Switch to yearly to save 50%.";

    // Dialog buttons state
    els.planFreeBtn.disabled = !isPro;
    els.planFreeBtn.textContent = isPro ? "Switch to Free (Demo)" : "Current plan";

    const targetTheme = activeTheme.tier === "pro" ? activeTheme : window.CertThemes?.getThemeById("royal-gold");
    if (targetTheme) {
      const targetOwned =
        isPro || state.entitlements.unlockedThemes.includes(targetTheme.id);
      els.singleThemePlanTitle.textContent = targetTheme.name;
      els.singleThemePlanDesc.textContent = targetOwned
        ? "This theme is unlocked for clean, watermark-free exports."
        : `Unlock ${targetTheme.name} permanently for clean exports.`;
      els.unlockSingleThemeBtn.disabled = targetOwned;
      els.unlockSingleThemeBtn.textContent = targetOwned
        ? "Already unlocked"
        : `Unlock ${targetTheme.name} (Demo)`;
      els.unlockSingleThemeBtn.dataset.targetThemeId = targetTheme.id;
    }

    els.activateProBtn.disabled = isPro;
    els.activateProBtn.textContent = isPro ? "Pro active" : "Activate Pro (Demo)";

    const hasAnyPaid = isPro || state.entitlements.unlockedThemes.length > 0;
    els.resetDemoPlanBtn.hidden = !hasAnyPaid;

    els.downloadSampleBtn.hidden = !(locked && state.pendingDownloadMode === "single");

    // Update download button copy
    if (!state.isBusy) {
      els.issueBtnLabel.textContent = locked ? "Unlock & Download" : "Download PDF";
    }

    renderThemesGrid();
  }

  async function selectTheme(themeId) {
    if (!window.CertThemes) return;
    const theme = window.CertThemes.getThemeById(themeId);
    state.entitlements.selectedThemeId = theme.id;
    state.usingCustomTemplate = false;
    state.bgTemplateKey = "";
    els.resetTemplateBtn.hidden = true;
    els.templateName.textContent = theme.usesPdfAsset
      ? "Using default: CBcert.pdf"
      : `Built-in vector theme: ${theme.name}`;
    saveEntitlements();

    applyLayoutPreset(theme.layout);
    syncMembershipUI();
    await refreshPreview();
  }

  function openMembershipDialog(pendingMode = null) {
    state.pendingDownloadMode = pendingMode;
    els.licenseFeedback.textContent = "";
    els.licenseFeedback.className = "license-feedback";
    syncMembershipUI();
    if (typeof els.membershipDialog.showModal === "function") {
      els.membershipDialog.showModal();
    }
  }

  function initMembershipDialogFallback() {
    // Progressive enhancement for Safari where <dialog closedby="any"> is unsupported
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    els.membershipDialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e, els.membershipDialog);
    });
    els.membershipDialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, els.membershipDialog)) {
        els.membershipDialog.close();
      }
    });
  }

  function initThemesAndMembership() {
    loadEntitlements();
    initMembershipDialogFallback();

    els.openPlansBtn.addEventListener("click", () => openMembershipDialog(null));
    els.browsePlansLink.addEventListener("click", () => openMembershipDialog(null));
    els.proUnlockQuickBtn.addEventListener("click", () => openMembershipDialog("single"));

    els.membershipDialog.addEventListener("close", () => {
      els.membershipDialog.returnValue = "";
      state.pendingDownloadMode = null;
    });

    els.billingMonthlyBtn.addEventListener("click", () => {
      state.entitlements.billingCycle = "monthly";
      saveEntitlements();
      syncMembershipUI();
    });

    els.billingYearlyBtn.addEventListener("click", () => {
      state.entitlements.billingCycle = "yearly";
      saveEntitlements();
      syncMembershipUI();
    });

    els.planFreeBtn.addEventListener("click", () => {
      state.entitlements.membershipTier = "free";
      saveEntitlements();
      syncMembershipUI();
      schedulePreviewRender();
      showStatus("Switched to Free plan (demo mode).", "info");
    });

    els.unlockSingleThemeBtn.addEventListener("click", () => {
      const themeId = els.unlockSingleThemeBtn.dataset.targetThemeId;
      if (!themeId) return;
      if (!state.entitlements.unlockedThemes.includes(themeId)) {
        state.entitlements.unlockedThemes.push(themeId);
        saveEntitlements();
      }
      const unlockedName = window.CertThemes?.getThemeById(themeId).name || "theme";
      syncMembershipUI();
      schedulePreviewRender();
      els.membershipDialog.close();
      showStatus(`Unlocked ${unlockedName} (demo mode). Clean exports are now enabled.`, "success");
    });

    els.activateProBtn.addEventListener("click", () => {
      state.entitlements.membershipTier = "pro";
      saveEntitlements();
      syncMembershipUI();
      schedulePreviewRender();
      els.membershipDialog.close();
      showStatus("Pro Membership activated (demo mode). All themes unlocked!", "success");
    });

    els.downloadSampleBtn.addEventListener("click", async () => {
      els.membershipDialog.close();
      await handleSingleSubmit(null, { allowWatermark: true });
    });

    els.resetDemoPlanBtn.addEventListener("click", () => {
      state.entitlements.membershipTier = "free";
      state.entitlements.unlockedThemes = [];
      saveEntitlements();
      syncMembershipUI();
      schedulePreviewRender();
      els.licenseFeedback.textContent = "Reset to Free plan (all Pro themes locked again).";
      els.licenseFeedback.className = "license-feedback";
    });

    els.licenseForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const key = els.licenseKeyInput.value.trim().toUpperCase();
      const grant = DEMO_LICENSE_KEYS[key];
      if (!grant) {
        els.licenseFeedback.textContent =
          "Invalid key. Try demo key CB-PRO-DEMO (or CB-ROYAL-DEMO, CB-MIDNIGHT-DEMO, CB-BOTANICAL-DEMO).";
        els.licenseFeedback.className = "license-feedback is-error";
        return;
      }

      if (grant.type === "pro") {
        state.entitlements.membershipTier = "pro";
        els.licenseFeedback.textContent = "Key redeemed! Pro Membership unlocked locally.";
      } else if (!state.entitlements.unlockedThemes.includes(grant.themeId)) {
        state.entitlements.unlockedThemes.push(grant.themeId);
        const name = window.CertThemes?.getThemeById(grant.themeId).name || grant.themeId;
        els.licenseFeedback.textContent = `Key redeemed! ${name} unlocked locally.`;
      } else {
        els.licenseFeedback.textContent = "That theme is already unlocked.";
      }

      els.licenseFeedback.className = "license-feedback is-success";
      els.licenseKeyInput.value = "";
      saveEntitlements();
      syncMembershipUI();
      schedulePreviewRender();
    });
  }

  function initCertificateDetails() {
    const fieldBindings = [
      ["orgName", els.fieldOrg],
      ["title", els.fieldTitle],
      ["leadIn", els.fieldLead],
      ["description", els.fieldDesc],
      ["issueDate", els.fieldDate],
      ["certId", els.fieldCertId],
      ["sig1Name", els.fieldSig1Name],
      ["sig1Role", els.fieldSig1Role],
      ["sig2Name", els.fieldSig2Name],
      ["sig2Role", els.fieldSig2Role],
    ];

    for (const [key, input] of fieldBindings) {
      if (!input) continue;
      input.value = state.fields[key] || "";
      input.addEventListener("input", () => {
        state.fields[key] = input.value;
        clearTimeout(state.fieldsTimer);
        state.fieldsTimer = setTimeout(() => {
          if (!state.usingCustomTemplate && getActiveTheme().editableFields) {
            refreshPreview();
          }
        }, 160);
      });
    }
  }

  function initAssetUploads() {
    els.templateUpload.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        assertPdfLibraries();
        // Verify file is a valid readable PDF before swapping
        await window.PDFLib.PDFDocument.load(bytes.slice(0));

        state.templateBytes = bytes;
        state.templateLabel = file.name;
        state.isDefaultTemplate = false;
        state.usingCustomTemplate = true;
        state.bgTemplateKey = "";
        els.templateName.textContent = `Custom template: ${file.name}`;
        els.resetTemplateBtn.hidden = false;

        syncMembershipUI();
        await refreshPreview();
        showStatus(`Loaded custom PDF template: ${file.name}.`, "success");
      } catch (err) {
        showStatus(formatFriendlyError(err, "Invalid PDF template"), "error");
      } finally {
        e.target.value = "";
      }
    });

    els.resetTemplateBtn.addEventListener("click", async () => {
      state.usingCustomTemplate = false;
      state.bgTemplateKey = "";
      const activeTheme = getActiveTheme();
      els.templateName.textContent = activeTheme.usesPdfAsset
        ? "Using default: CBcert.pdf"
        : `Built-in vector theme: ${activeTheme.name}`;
      els.resetTemplateBtn.hidden = true;
      syncMembershipUI();
      await refreshPreview();
      showStatus(`Restored theme: ${activeTheme.name}.`, "info");
    });

    els.fontUpload.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        assertPdfLibraries();
        // Validate font embeds cleanly in pdf-lib
        const probe = await window.PDFLib.PDFDocument.create();
        probe.registerFontkit(window.fontkit);
        await probe.embedFont(bytes.slice(0));

        state.fontBytes = bytes;
        state.fontLabel = file.name;
        state.isDefaultFont = false;
        state.activeFontFamily = CUSTOM_FONT_FAMILY;
        els.fontName.textContent = `Custom font: ${file.name}`;
        els.resetFontBtn.hidden = false;

        await loadFontForPreview(CUSTOM_FONT_FAMILY, bytes);
        schedulePreviewRender();
        showStatus(`Loaded custom font: ${file.name}.`, "success");
      } catch (err) {
        showStatus(formatFriendlyError(err, "Invalid font file"), "error");
      } finally {
        e.target.value = "";
      }
    });

    els.resetFontBtn.addEventListener("click", async () => {
      state.fontBytes = null;
      state.fontLabel = "Sanchez-Regular.ttf";
      state.isDefaultFont = true;
      state.activeFontFamily = DEFAULT_FONT_FAMILY;
      els.fontName.textContent = "Using default: Sanchez-Regular.ttf";
      els.resetFontBtn.hidden = true;
      await loadFontForPreview(DEFAULT_FONT_FAMILY, null);
      schedulePreviewRender();
      showStatus("Restored default font (Sanchez-Regular.ttf).", "info");
    });
  }

  /* ------------------------------------------------------------------ *
   *  Bootstrap
   * ------------------------------------------------------------------ */

  async function init() {
    initTheme();
    initAriaValidationSync();
    initTabs();
    initDisclosure(els.toggleDetails, els.detailsSettings);
    initDisclosure(els.toggleLayout, els.layoutSettings);
    initDisclosure(els.toggleAssets, els.assetSettings);
    initLayoutControls();
    initBatchControls();
    initThemesAndMembership();
    initCertificateDetails();
    initAssetUploads();

    els.recipientName.addEventListener("input", schedulePreviewRender);
    els.singleForm.addEventListener("submit", handleSingleSubmit);

    if (window.location.protocol === "file:") {
      showStatus(
        "Opened from file:// — browsers block fetching CBcert.pdf and Sanchez-Regular.ttf. Serve this folder over HTTP (e.g. python3 -m http.server 8080).",
        "error"
      );
      return;
    }

    const initialTheme = getActiveTheme();
    applyLayoutPreset(initialTheme.layout);
    syncMembershipUI();

    // Preload default font in parallel so Download PDF is instant
    ensureFontBytes().catch(() => {
      // Errors will be surfaced clearly if the user generates a PDF
    });
    await refreshPreview();
  }

  init();
})();
(() => {
  "use strict";

  const STORAGE_KEYS = {
    theme: "certify-ui-theme-v2",
    entitlements: "certify-entitlements-v2",
    history: "certify-history-v2",
    saved: "certify-saved-designs-v2",
  };

  const DEMO_KEYS = {
    "PRO-DEMO-2026": { type: "pro" },
    "CB-PRO-DEMO": { type: "pro" },
  };

  const { THEMES, CATEGORIES, getThemeById, getCategoryLabel, createThemeThumbSvg, formatToday } =
    window.CertThemes;

  const state = {
    view: "templates",
    galleryCategory: "all",
    galleryTier: "all",
    galleryQuery: "",
    sidebarCategory: "all",
    libraryTab: "purchased",
    historyQuery: "",
    pendingExportAction: null,
    isBusy: false,
    toastTimer: null,
    entitlements: {
      membershipTier: "free",
      billingCycle: "yearly",
      purchased: [], // [{ themeId, source: "single"|"license", unlockedAt }]
    },
    history: [], // [{ id, recipient, themeId, themeName, category, format, timestamp, snapshot }]
    savedDesigns: [], // [{ id, name, themeId, savedAt, snapshot }]
  };

  let editor;

  const $ = (id) => document.getElementById(id);

  const els = {
    navTabs: Array.from(document.querySelectorAll(".nav-tab")),
    navCountTemplates: $("navCountTemplates"),
    navCountLibrary: $("navCountLibrary"),
    navCountHistory: $("navCountHistory"),
    openPlansBtn: $("openPlansBtn"),
    planBtnLabel: $("planBtnLabel"),
    themeToggle: $("themeToggle"),
    themeIconMoon: $("themeIconMoon"),
    themeIconSun: $("themeIconSun"),
    globalStatus: $("globalStatus"),

    viewTemplates: $("viewTemplates"),
    viewEditor: $("viewEditor"),
    viewLibrary: $("viewLibrary"),
    viewHistory: $("viewHistory"),

    // Gallery
    galleryStats: $("galleryStats"),
    gallerySearch: $("gallerySearch"),
    tierBtns: Array.from(document.querySelectorAll(".pill-btn[data-tier]")),
    categoryChips: $("categoryChips"),
    galleryResultCount: $("galleryResultCount"),
    resetFiltersBtn: $("resetFiltersBtn"),
    galleryGrid: $("galleryGrid"),
    galleryEmpty: $("galleryEmpty"),

    // Editor toolbar
    backToGalleryBtn: $("backToGalleryBtn"),
    editorThemeName: $("editorThemeName"),
    editorTierBadge: $("editorTierBadge"),
    undoBtn: $("undoBtn"),
    redoBtn: $("redoBtn"),
    editorGuidesToggle: $("editorGuidesToggle"),
    editorZoomSelect: $("editorZoomSelect"),
    saveDesignBtn: $("saveDesignBtn"),
    downloadPngBtn: $("downloadPngBtn"),
    downloadPdfBtn: $("downloadPdfBtn"),
    downloadPdfLabel: $("downloadPdfLabel"),

    // Studio sidebar
    studioTabs: Array.from(document.querySelectorAll(".studio-tab")),
    studioPanels: {
      inspect: $("studioPanelInspect"),
      elements: $("studioPanelElements"),
      batch: $("studioPanelBatch"),
      switch: $("studioPanelSwitch"),
    },
    proLockedBanner: $("proLockedBanner"),
    proLockedDesc: $("proLockedDesc"),
    proBannerUnlockBtn: $("proBannerUnlockBtn"),
    quickRecipientInput: $("quickRecipientInput"),
    noSelectionHint: $("noSelectionHint"),
    elementInspector: $("elementInspector"),
    inspectorElementLabel: $("inspectorElementLabel"),
    layerDownBtn: $("layerDownBtn"),
    layerUpBtn: $("layerUpBtn"),
    duplicateElBtn: $("duplicateElBtn"),
    deleteElBtn: $("deleteElBtn"),
    textInspectorControls: $("textInspectorControls"),
    inspText: $("inspText"),
    inspFont: $("inspFont"),
    inspFontCustomOpt: $("inspFontCustomOpt"),
    inspFontSize: $("inspFontSize"),
    inspFontSizeVal: $("inspFontSizeVal"),
    alignBtns: Array.from(document.querySelectorAll(".seg-btn[data-align]")),
    inspColor: $("inspColor"),
    colorPresets: $("colorPresets"),
    inspWidth: $("inspWidth"),
    inspWidthVal: $("inspWidthVal"),
    inspOpacity: $("inspOpacity"),
    inspOpacityVal: $("inspOpacityVal"),
    inspCoords: $("inspCoords"),
    centerElementBtn: $("centerElementBtn"),

    // Elements tab
    addHeadingBtn: $("addHeadingBtn"),
    addBodyBtn: $("addBodyBtn"),
    addBadgeBtn: $("addBadgeBtn"),
    addCertIdBtn: $("addCertIdBtn"),
    uploadImageEl: $("uploadImageEl"),
    uploadBgImage: $("uploadBgImage"),
    clearBgImageBtn: $("clearBgImageBtn"),
    uploadFontFile: $("uploadFontFile"),
    uploadedFontName: $("uploadedFontName"),
    layersList: $("layersList"),

    // Batch tab
    batchNamesInput: $("batchNamesInput"),
    batchCountBadge: $("batchCountBadge"),
    batchCsvInput: $("batchCsvInput"),
    batchSkipHeader: $("batchSkipHeader"),
    batchZipExportBtn: $("batchZipExportBtn"),
    batchMergedExportBtn: $("batchMergedExportBtn"),
    batchProgressArea: $("batchProgressArea"),
    batchProgressText: $("batchProgressText"),
    batchProgressBar: $("batchProgressBar"),

    // Sidebar switcher
    sidebarCategorySelect: $("sidebarCategorySelect"),
    sidebarThemesGrid: $("sidebarThemesGrid"),

    // Canvas
    canvasFrame: $("canvasFrame"),
    editorCanvas: $("editorCanvas"),

    // Library
    libBrowsePlansBtn: $("libBrowsePlansBtn"),
    libTabs: Array.from(document.querySelectorAll(".sub-tab[data-lib-tab]")),
    libPurchasedCount: $("libPurchasedCount"),
    libSavedCount: $("libSavedCount"),
    libPurchasedPanel: $("libPurchasedPanel"),
    libSavedPanel: $("libSavedPanel"),
    purchasedGrid: $("purchasedGrid"),
    purchasedEmpty: $("purchasedEmpty"),
    emptyBrowseProBtn: $("emptyBrowseProBtn"),
    savedDesignsGrid: $("savedDesignsGrid"),
    savedEmpty: $("savedEmpty"),

    // History
    clearHistoryBtn: $("clearHistoryBtn"),
    historySearch: $("historySearch"),
    historyList: $("historyList"),
    historyEmpty: $("historyEmpty"),

    // Membership dialog
    membershipDialog: $("membershipDialog"),
    billingMonthlyBtn: $("billingMonthlyBtn"),
    billingYearlyBtn: $("billingYearlyBtn"),
    downloadSampleBtn: $("downloadSampleBtn"),
    planFreeBtn: $("planFreeBtn"),
    singlePlanTitle: $("singlePlanTitle"),
    singlePlanDesc: $("singlePlanDesc"),
    unlockSingleBtn: $("unlockSingleBtn"),
    proPriceDisplay: $("proPriceDisplay"),
    proPriceHint: $("proPriceHint"),
    activateProBtn: $("activateProBtn"),
    licenseForm: $("licenseForm"),
    licenseKeyInput: $("licenseKeyInput"),
    licenseFeedback: $("licenseFeedback"),
    resetDemoBtn: $("resetDemoBtn"),

    // Quick preview dialog
    quickPreviewDialog: $("quickPreviewDialog"),
    quickPreviewTitle: $("quickPreviewTitle"),
    quickPreviewBadge: $("quickPreviewBadge"),
    quickPreviewSubtitle: $("quickPreviewSubtitle"),
    quickPreviewCanvas: $("quickPreviewCanvas"),
    quickPreviewEditBtn: $("quickPreviewEditBtn"),
    quickPreviewUnlockBtn: $("quickPreviewUnlockBtn"),
    quickPreviewUnlockLabel: $("quickPreviewUnlockLabel"),
  };

  /* ------------------------------------------------------------------ *
   *  Persistence & Utilities
   * ------------------------------------------------------------------ */

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota or storage restriction errors
    }
  }

  function toast(msg, type = "info") {
    clearTimeout(state.toastTimer);
    els.globalStatus.textContent = msg;
    els.globalStatus.className = `global-toast is-${type}`;
    els.globalStatus.setAttribute("role", type === "error" ? "alert" : "status");
    els.globalStatus.hidden = false;
    state.toastTimer = setTimeout(() => {
      els.globalStatus.hidden = true;
    }, 4500);
  }

  function sanitizeFilename(raw) {
    return (
      String(raw || "certificate")
        .trim()
        .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
        .replace(/\s+/g, "_")
        .replace(/\.+$/g, "")
        .slice(0, 90) || "certificate"
    );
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

  function isThemeUnlocked(theme) {
    if (!theme) return true;
    if (editor?.customBgDataUrl) return true;
    if (theme.tier === "free") return true;
    if (state.entitlements.membershipTier === "pro") return true;
    return state.entitlements.purchased.some((p) => p.themeId === theme.id);
  }

  function parseBatchNames(raw, skipHeader) {
    const out = [];
    for (const line of String(raw || "").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.includes(",")) {
        const match = trimmed.match(/^"((?:[^"]|"")*)"|^([^,]+)/);
        const val = match ? (match[1] ?? match[2] ?? "").replace(/""/g, '"').trim() : trimmed;
        if (val) out.push(val);
      } else {
        out.push(trimmed);
      }
    }
    if (skipHeader && out.length > 0) out.shift();
    return out;
  }

  /* ------------------------------------------------------------------ *
   *  UI Theme (Light / Dark)
   * ------------------------------------------------------------------ */

  function applyUiTheme(theme) {
    const effective = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", effective);
    const isDark = effective === "dark";
    els.themeIconMoon.toggleAttribute("hidden", isDark);
    els.themeIconSun.toggleAttribute("hidden", !isDark);
    els.themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to soft light mode" : "Switch to dark mode"
    );
  }

  function initUiTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEYS.theme);
    } catch {
      saved = null;
    }
    applyUiTheme(saved === "light" ? "light" : "dark");
    els.themeToggle.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "light" ? "dark" : "light";
      try {
        localStorage.setItem(STORAGE_KEYS.theme, next);
      } catch {}
      applyUiTheme(next);
    });
  }

  /* ------------------------------------------------------------------ *
   *  Navigation & Counts
   * ------------------------------------------------------------------ */

  function updateNavCounts() {
    els.navCountTemplates.textContent = String(THEMES.length);
    const unlockedProCount =
      state.entitlements.membershipTier === "pro"
        ? THEMES.filter((t) => t.tier === "pro").length
        : state.entitlements.purchased.length;
    els.navCountLibrary.textContent = String(unlockedProCount + state.savedDesigns.length);
    els.libPurchasedCount.textContent = String(unlockedProCount);
    els.libSavedCount.textContent = String(state.savedDesigns.length);
    els.navCountHistory.textContent = String(state.history.length);

    const isPro = state.entitlements.membershipTier === "pro";
    els.openPlansBtn.classList.toggle("is-pro", isPro);
    els.planBtnLabel.textContent = isPro ? "Pro Member" : "Go Pro";
  }

  function switchView(view) {
    state.view = view;
    for (const tab of els.navTabs) {
      if (tab.dataset.view === view) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    }
    els.viewTemplates.hidden = view !== "templates";
    els.viewEditor.hidden = view !== "editor";
    els.viewLibrary.hidden = view !== "library";
    els.viewHistory.hidden = view !== "history";

    if (view === "templates") renderGallery();
    if (view === "library") renderLibrary();
    if (view === "history") renderHistory();
    if (view === "editor") {
      syncEditorHeaderAndLock();
      editor.render();
    }
  }

  /* ------------------------------------------------------------------ *
   *  Templates Gallery (102 categorized themes)
   * ------------------------------------------------------------------ */

  function renderCategoryChips() {
    els.categoryChips.replaceChildren();
    for (const cat of CATEGORIES) {
      const count =
        cat.id === "all" ? THEMES.length : THEMES.filter((t) => t.category === cat.id).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-chip";
      btn.setAttribute("aria-pressed", String(state.galleryCategory === cat.id));
      btn.textContent = `${cat.label} (${count})`;
      btn.addEventListener("click", () => {
        state.galleryCategory = cat.id;
        renderCategoryChips();
        renderGallery();
      });
      els.categoryChips.append(btn);
    }
  }

  function createSvgIcon(name, size = 15) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const add = (tag, attrs) => {
      const node = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      svg.append(node);
    };

    if (name === "eye") {
      add("path", { d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" });
      add("circle", { cx: 12, cy: 12, r: 3 });
    } else if (name === "pencil") {
      add("path", { d: "M12 20h9" });
      add("path", { d: "M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" });
    } else if (name === "crown") {
      add("path", { d: "m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z" });
      add("path", { d: "M5 20h14" });
    } else if (name === "check") {
      add("polyline", { points: "20 6 9 17 4 12" });
    } else if (name === "trash") {
      add("path", { d: "M3 6h18" });
      add("path", { d: "M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" });
      add("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" });
    }
    return svg;
  }

  function formatLayoutName(layout) {
    return String(layout || "")
      .split("-")
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
      .join(" ");
  }

  function renderQuickPreviewCanvas(theme, locked) {
    const canvas = els.quickPreviewCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const scale = 2;
    const W = 842;
    const H = 595;
    canvas.width = W * scale;
    canvas.height = H * scale;

    const { cssFontString, wrapLines, computeFittedSingleLine, alignedX } = window.CertEditor;

    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    window.CertThemes.drawThemeBackgroundCanvas(ctx, theme);

    const previewEls = window.CertThemes.createElementsForTheme(theme, "Priya Sharma");
    for (const el of previewEls) {
      if (el.type !== "text") continue;
      ctx.save();
      ctx.globalAlpha = el.opacity ?? 1;

      const size = el.fontSize || 14;
      const boxW = el.w || 400;
      let renderSize = size;
      let lines;

      if (el.role === "recipient") {
        const fitted = computeFittedSingleLine(el.text || "", size, boxW, (t, sz) => {
          ctx.font = cssFontString(el.font, sz);
          return ctx.measureText(t).width;
        });
        renderSize = fitted.size;
        lines = [el.text || ""];
      } else {
        ctx.font = cssFontString(el.font, size);
        lines = wrapLines(el.text || "", boxW, (t) => ctx.measureText(t).width);
      }

      ctx.font = cssFontString(el.font, renderSize);
      ctx.fillStyle = el.color || "#111827";
      ctx.textBaseline = "alphabetic";
      const lineH = renderSize * 1.25;

      lines.forEach((line, idx) => {
        const tw = ctx.measureText(line).width;
        const drawX = alignedX(el.x, boxW, tw, el.align || "left");
        ctx.fillText(line, drawX, H - el.y + idx * lineH);
      });
      ctx.restore();
    }

    if (locked) {
      ctx.save();
      ctx.globalAlpha = theme.palette.dark ? 0.24 : 0.17;
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.4);
      ctx.font = "800 56px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = theme.palette.dark ? "#f5d784" : "#8a6412";
      ctx.fillText("PRO PREVIEW", 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function openQuickPreview(theme) {
    if (!els.quickPreviewDialog) return;
    const unlocked = isThemeUnlocked(theme);
    els.quickPreviewTitle.textContent = theme.name;
    els.quickPreviewSubtitle.textContent = `${getCategoryLabel(theme.category)} · ${formatLayoutName(theme.layout)}`;
    els.quickPreviewBadge.textContent =
      theme.tier === "free" ? "Free" : unlocked ? "Unlocked" : `Pro · ₹${theme.priceINR}`;
    els.quickPreviewBadge.className = `inline-badge ${
      theme.tier === "free" ? "is-free" : unlocked ? "is-unlocked" : "is-pro"
    }`;

    els.quickPreviewEditBtn.onclick = () => {
      els.quickPreviewDialog.close();
      openThemeInEditor(theme.id);
    };

    els.quickPreviewUnlockBtn.hidden = unlocked;
    if (!unlocked) {
      els.quickPreviewUnlockLabel.textContent = `Unlock ₹${theme.priceINR} / Go Pro`;
      els.quickPreviewUnlockBtn.onclick = () => {
        els.quickPreviewDialog.close();
        openThemeInEditor(theme.id);
        openMembershipDialog(null);
      };
    }

    renderQuickPreviewCanvas(theme, !unlocked);
    if (typeof els.quickPreviewDialog.showModal === "function") {
      els.quickPreviewDialog.showModal();
    }
  }

  function createThemeCard(theme, { showPurchaseSource, onActionLabel } = {}) {
    const unlocked = isThemeUnlocked(theme);
    const card = document.createElement("article");
    card.className = "tpl-card";

    // Framed inset thumbnail stage
    const stage = document.createElement("div");
    stage.className = "tpl-thumb-stage";

    const thumb = document.createElement("div");
    thumb.className = "tpl-thumb";
    thumb.append(createThemeThumbSvg(theme));

    const overlay = document.createElement("div");
    overlay.className = "tpl-thumb-overlay";
    const chip = document.createElement("span");
    chip.className = "tpl-preview-chip";
    chip.append(createSvgIcon("eye", 14), document.createTextNode("Preview"));
    overlay.append(chip);
    thumb.append(overlay);

    const badge = document.createElement("span");
    if (theme.tier === "free") {
      badge.className = "badge-pill is-free";
      badge.textContent = "Free";
    } else if (unlocked) {
      badge.className = "badge-pill is-unlocked";
      badge.append(createSvgIcon("check", 10), document.createTextNode("Unlocked"));
    } else {
      badge.className = "badge-pill is-pro";
      badge.append(createSvgIcon("crown", 10), document.createTextNode("PRO"));
    }
    thumb.append(badge);
    stage.append(thumb);

    // Card content area
    const content = document.createElement("div");
    content.className = "tpl-card-content";

    const body = document.createElement("div");
    body.className = "tpl-card-body";

    const head = document.createElement("div");
    head.className = "tpl-card-head";
    const title = document.createElement("div");
    title.className = "tpl-card-title";
    title.textContent = theme.name;

    const priceTag = document.createElement("span");
    priceTag.className = `tpl-price-tag${!unlocked ? " is-pro-price" : ""}`;
    if (showPurchaseSource) {
      priceTag.textContent = showPurchaseSource;
    } else if (theme.tier === "free") {
      priceTag.textContent = "Free";
    } else if (unlocked) {
      priceTag.textContent = "Owned";
    } else {
      priceTag.textContent = `₹${theme.priceINR}`;
    }
    head.append(title, priceTag);

    const meta = document.createElement("div");
    meta.className = "tpl-card-meta";
    meta.textContent = `${getCategoryLabel(theme.category).split(" ")[0]} · ${formatLayoutName(theme.layout)}`;
    body.append(head, meta);

    // Action row with crisp icons
    const actions = document.createElement("div");
    actions.className = "tpl-card-actions";

    if (unlocked) {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-export-primary tpl-main-btn";
      editBtn.append(
        createSvgIcon("pencil", 14),
        document.createTextNode(onActionLabel || "Edit")
      );
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openThemeInEditor(theme.id);
      });

      const previewBtn = document.createElement("button");
      previewBtn.type = "button";
      previewBtn.className = "tpl-icon-btn";
      previewBtn.setAttribute("aria-label", `Preview ${theme.name}`);
      previewBtn.title = "Quick preview";
      previewBtn.append(createSvgIcon("eye", 16));
      previewBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openQuickPreview(theme);
      });

      actions.append(editBtn, previewBtn);
    } else {
      const previewBtn = document.createElement("button");
      previewBtn.type = "button";
      previewBtn.className = "tool-btn tpl-main-btn tpl-preview-compact";
      previewBtn.setAttribute("aria-label", `Preview ${theme.name}`);
      previewBtn.title = "Quick preview";
      const previewLabel = document.createElement("span");
      previewLabel.className = "tpl-preview-label";
      previewLabel.textContent = "Preview";
      previewBtn.append(createSvgIcon("eye", 15), previewLabel);
      previewBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openQuickPreview(theme);
      });

      const unlockBtn = document.createElement("button");
      unlockBtn.type = "button";
      unlockBtn.className = "btn-gold btn-gold-sm tpl-main-btn";
      unlockBtn.append(createSvgIcon("crown", 13), document.createTextNode("Unlock"));
      unlockBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openThemeInEditor(theme.id);
        openMembershipDialog(null);
      });

      actions.append(previewBtn, unlockBtn);
    }

    content.append(body, actions);
    card.append(stage, content);
    card.addEventListener("click", () => openQuickPreview(theme));
    return card;
  }

  function renderGallery() {
    const freeTotal = THEMES.filter((t) => t.tier === "free").length;
    const proTotal = THEMES.length - freeTotal;
    els.galleryStats.textContent = `${freeTotal} Free · ${proTotal} Pro`;

    const q = state.galleryQuery.trim().toLowerCase();
    const filtered = THEMES.filter((t) => {
      if (state.galleryCategory !== "all" && t.category !== state.galleryCategory) return false;
      if (state.galleryTier === "free" && t.tier !== "free") return false;
      if (state.galleryTier === "pro" && t.tier !== "pro") return false;
      if (state.galleryTier === "unlocked" && !isThemeUnlocked(t)) return false;
      if (q) {
        const hay = `${t.name} ${t.category} ${getCategoryLabel(t.category)} ${t.layout}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const hasFilters = state.galleryCategory !== "all" || state.galleryTier !== "all" || q !== "";
    els.resetFiltersBtn.hidden = !hasFilters;
    els.galleryResultCount.textContent = `Showing ${filtered.length} of ${THEMES.length} templates`;
    els.galleryEmpty.hidden = filtered.length > 0;

    els.galleryGrid.replaceChildren();
    const frag = document.createDocumentFragment();
    for (const theme of filtered) {
      frag.append(createThemeCard(theme));
    }
    els.galleryGrid.append(frag);
  }

  function renderSidebarThemes() {
    const cat = state.sidebarCategory;
    const list = cat === "all" ? THEMES : THEMES.filter((t) => t.category === cat);
    els.sidebarThemesGrid.replaceChildren();
    const frag = document.createDocumentFragment();

    for (const theme of list) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "side-theme-btn";
      btn.setAttribute("aria-pressed", String(editor?.theme?.id === theme.id));
      const thumb = document.createElement("div");
      thumb.className = "side-theme-thumb";
      thumb.append(createThemeThumbSvg(theme));
      const b = document.createElement("span");
      const unlocked = isThemeUnlocked(theme);
      b.className = `badge-pill ${theme.tier === "free" ? "is-free" : unlocked ? "is-unlocked" : "is-pro"}`;
      b.style.fontSize = "0.52rem";
      b.style.padding = "1px 4px";
      b.textContent = theme.tier === "free" ? "Free" : unlocked ? "✓" : "PRO";
      thumb.append(b);
      const label = document.createElement("span");
      label.textContent = theme.shortName;
      btn.append(thumb, label);
      btn.addEventListener("click", () => {
        editor.setTheme(theme, { resetElements: true });
        syncEditorHeaderAndLock();
        renderSidebarThemes();
        toast(`Switched to ${theme.name}.`, "info");
      });
      frag.append(btn);
    }
    els.sidebarThemesGrid.append(frag);
  }

  /* ------------------------------------------------------------------ *
   *  Editor Synchronization
   * ------------------------------------------------------------------ */

  function openThemeInEditor(themeId) {
    const theme = getThemeById(themeId);
    editor.setTheme(theme, { resetElements: true });
    els.clearBgImageBtn.hidden = true;
    switchView("editor");
    renderSidebarThemes();
  }

  function syncEditorHeaderAndLock() {
    const theme = editor?.theme;
    if (!theme) return;
    const unlocked = isThemeUnlocked(theme);
    editor.setLocked(!unlocked);

    els.editorThemeName.textContent = theme.name;
    els.editorTierBadge.textContent =
      theme.tier === "free" ? "Free" : unlocked ? "Unlocked" : "PRO";
    els.editorTierBadge.className = `inline-badge ${
      theme.tier === "free" ? "is-free" : unlocked ? "is-unlocked" : "is-pro"
    }`;

    els.proLockedBanner.hidden = unlocked;
    if (!unlocked) {
      els.proLockedDesc.textContent = `Unlock ${theme.name} (₹${theme.priceINR}) or go Pro for clean exports.`;
    }

    if (!state.isBusy) {
      els.downloadPdfLabel.textContent = unlocked ? "Download PDF" : "Unlock & Download";
    }

    const recEl = editor.getRecipientElement();
    if (recEl && document.activeElement !== els.quickRecipientInput) {
      els.quickRecipientInput.value = recEl.text || "";
    }
  }

  function syncInspector(el) {
    if (!el) {
      els.noSelectionHint.hidden = false;
      els.elementInspector.hidden = true;
      return;
    }
    els.noSelectionHint.hidden = true;
    els.elementInspector.hidden = false;
    els.inspectorElementLabel.textContent = el.label || (el.type === "image" ? "Image" : "Text");
    els.textInspectorControls.hidden = el.type !== "text";

    if (el.type === "text") {
      if (document.activeElement !== els.inspText) els.inspText.value = el.text || "";
      els.inspFont.value = el.font || "sans";
      els.inspFontSize.value = String(el.fontSize || 16);
      els.inspFontSizeVal.textContent = `${el.fontSize || 16} pt`;
      els.inspColor.value = el.color || "#111827";
      els.inspWidth.value = String(el.w || 400);
      els.inspWidthVal.textContent = `${el.w || 400} pt`;
      for (const btn of els.alignBtns) {
        btn.setAttribute("aria-pressed", String(btn.dataset.align === (el.align || "left")));
      }
    }

    const op = el.opacity ?? 1;
    els.inspOpacity.value = String(op);
    els.inspOpacityVal.textContent = `${Math.round(op * 100)}%`;
    els.inspCoords.textContent = `x: ${Math.round(el.x)} · y: ${Math.round(el.y)} pt`;

    const recEl = editor.getRecipientElement();
    if (recEl && document.activeElement !== els.quickRecipientInput) {
      els.quickRecipientInput.value = recEl.text || "";
    }
  }

  function renderLayersList(elements) {
    els.layersList.replaceChildren();
    const reversed = [...elements].reverse();
    for (const el of reversed) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "layer-item";
      btn.setAttribute("aria-current", String(el.id === editor.selectedId));
      const label = document.createElement("span");
      label.textContent =
        el.type === "image" ? `🖼 ${el.label || "Image"}` : `${el.label || "Text"}: ${String(el.text || "").slice(0, 18)}`;
      const tag = document.createElement("span");
      tag.className = "mono-val";
      tag.textContent = el.type === "image" ? "IMG" : "TXT";
      btn.append(label, tag);
      btn.addEventListener("click", () => {
        editor.select(el.id);
        renderLayersList(editor.elements);
      });
      li.append(btn);
      els.layersList.append(li);
    }
  }

  /* ------------------------------------------------------------------ *
   *  History & Saved Designs
   * ------------------------------------------------------------------ */

  function recordHistoryEntry(recipient, format) {
    const theme = editor.theme;
    if (!theme) return;
    // Strip large custom data URLs only if needed? Keep snapshot light!
    const snapshot = editor.getSnapshot();
    const entry = {
      id: `hist-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      recipient: String(recipient || "Certificate").slice(0, 120),
      themeId: theme.id,
      themeName: theme.name,
      category: theme.category,
      format,
      timestamp: new Date().toISOString(),
      snapshot: snapshot.customBgDataUrl ? { themeId: theme.id, elements: snapshot.elements } : snapshot,
    };
    state.history.unshift(entry);
    if (state.history.length > 60) state.history = state.history.slice(0, 60);
    writeJson(STORAGE_KEYS.history, state.history);
    updateNavCounts();
  }

  function renderHistory() {
    const q = state.historyQuery.trim().toLowerCase();
    const rows = state.history.filter((h) => {
      if (!q) return true;
      return `${h.recipient} ${h.themeName} ${h.format}`.toLowerCase().includes(q);
    });

    els.clearHistoryBtn.hidden = state.history.length === 0;
    els.historyEmpty.hidden = rows.length > 0;
    els.historyList.replaceChildren();

    for (const item of rows) {
      const theme = getThemeById(item.themeId);
      const row = document.createElement("div");
      row.className = "history-row";

      const left = document.createElement("div");
      left.className = "history-left";
      const thumb = document.createElement("div");
      thumb.className = "history-thumb";
      thumb.append(createThemeThumbSvg(theme));
      const meta = document.createElement("div");
      meta.className = "history-meta";
      const title = document.createElement("strong");
      title.textContent = item.recipient;
      const dateStr = new Date(item.timestamp).toLocaleString();
      const sub = document.createElement("span");
      sub.textContent = `${item.themeName} · ${item.format} · ${dateStr}`;
      meta.append(title, sub);
      left.append(thumb, meta);

      const actions = document.createElement("div");
      actions.className = "history-actions";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "tool-btn";
      openBtn.textContent = "Edit";
      openBtn.addEventListener("click", () => {
        editor.loadSnapshot(item.snapshot);
        switchView("editor");
        toast(`Reopened "${item.recipient}" in Editor.`, "info");
      });

      const redownBtn = document.createElement("button");
      redownBtn.type = "button";
      redownBtn.className = "btn-export-primary";
      redownBtn.textContent = "Re-download";
      redownBtn.addEventListener("click", async () => {
        try {
          editor.loadSnapshot(item.snapshot);
          const locked = !isThemeUnlocked(theme);
          const bytes = await editor.exportPdfBytes({ watermark: locked });
          downloadBlob(
            new Blob([bytes], { type: "application/pdf" }),
            `${sanitizeFilename(item.recipient)}.pdf`
          );
          toast(`Re-downloaded ${sanitizeFilename(item.recipient)}.pdf.`, "success");
        } catch (err) {
          toast(`Re-download failed: ${err.message}`, "error");
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "mini-btn is-danger";
      delBtn.setAttribute("aria-label", "Delete history item");
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        state.history = state.history.filter((h) => h.id !== item.id);
        writeJson(STORAGE_KEYS.history, state.history);
        updateNavCounts();
        renderHistory();
      });

      actions.append(openBtn, redownBtn, delBtn);
      row.append(left, actions);
      els.historyList.append(row);
    }
  }

  function renderLibrary() {
    const isPro = state.entitlements.membershipTier === "pro";
    const unlockedProThemes = isPro
      ? THEMES.filter((t) => t.tier === "pro")
      : state.entitlements.purchased.map((p) => getThemeById(p.themeId));

    els.purchasedEmpty.hidden = unlockedProThemes.length > 0;
    els.purchasedGrid.replaceChildren();
    for (const theme of unlockedProThemes) {
      const rec = state.entitlements.purchased.find((p) => p.themeId === theme.id);
      const source = isPro
        ? "Pro Membership"
        : rec?.source === "license"
          ? "License Key"
          : "Purchased ₹199";
      els.purchasedGrid.append(
        createThemeCard(theme, { showPurchaseSource: source, onActionLabel: "Open in Editor" })
      );
    }

    els.savedEmpty.hidden = state.savedDesigns.length > 0;
    els.savedDesignsGrid.replaceChildren();
    for (const design of state.savedDesigns) {
      const theme = getThemeById(design.themeId);
      const card = document.createElement("article");
      card.className = "tpl-card";

      const stage = document.createElement("div");
      stage.className = "tpl-thumb-stage";

      const thumb = document.createElement("div");
      thumb.className = "tpl-thumb";
      thumb.append(createThemeThumbSvg(theme));
      stage.append(thumb);

      const content = document.createElement("div");
      content.className = "tpl-card-content";

      const body = document.createElement("div");
      body.className = "tpl-card-body";
      const head = document.createElement("div");
      head.className = "tpl-card-head";
      const t = document.createElement("div");
      t.className = "tpl-card-title";
      t.textContent = design.name;
      const tag = document.createElement("span");
      tag.className = "tpl-price-tag";
      tag.textContent = "Saved";
      head.append(t, tag);
      const s = document.createElement("div");
      s.className = "tpl-card-meta";
      s.textContent = `${theme.name} · ${new Date(design.savedAt).toLocaleDateString()}`;
      body.append(head, s);

      const actions = document.createElement("div");
      actions.className = "tpl-card-actions";
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn-export-primary tpl-main-btn";
      openBtn.append(createSvgIcon("pencil", 14), document.createTextNode("Edit"));
      openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        editor.loadSnapshot(design.snapshot);
        switchView("editor");
        toast(`Opened saved design "${design.name}".`, "info");
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "tpl-icon-btn is-danger";
      delBtn.setAttribute("aria-label", `Delete ${design.name}`);
      delBtn.title = "Delete saved design";
      delBtn.append(createSvgIcon("trash", 15));
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.savedDesigns = state.savedDesigns.filter((d) => d.id !== design.id);
        writeJson(STORAGE_KEYS.saved, state.savedDesigns);
        updateNavCounts();
        renderLibrary();
      });
      actions.append(openBtn, delBtn);
      content.append(body, actions);
      card.append(stage, content);
      card.addEventListener("click", () => {
        editor.loadSnapshot(design.snapshot);
        switchView("editor");
        toast(`Opened saved design "${design.name}".`, "info");
      });
      els.savedDesignsGrid.append(card);
    }
  }

  /* ------------------------------------------------------------------ *
   *  Exports (PDF, PNG, Batch ZIP, Merged PDF)
   * ------------------------------------------------------------------ */

  async function doPdfExport({ allowWatermark = false } = {}) {
    if (state.isBusy) return;
    const locked = !isThemeUnlocked(editor.theme);
    if (locked && !allowWatermark) {
      openMembershipDialog("pdf");
      return;
    }
    state.isBusy = true;
    els.downloadPdfBtn.disabled = true;
    els.downloadPdfLabel.textContent = "Exporting…";

    try {
      const recName = editor.getRecipientElement()?.text || "Certificate";
      const bytes = await editor.exportPdfBytes({ watermark: locked });
      const fname = `${sanitizeFilename(recName)}${locked ? "_sample" : ""}.pdf`;
      downloadBlob(new Blob([bytes], { type: "application/pdf" }), fname);
      recordHistoryEntry(recName, locked ? "PDF Sample" : "PDF");
      toast(`Downloaded ${fname}.`, "success");
    } catch (err) {
      toast(`Export failed: ${err.message}`, "error");
    } finally {
      state.isBusy = false;
      els.downloadPdfBtn.disabled = false;
      syncEditorHeaderAndLock();
    }
  }

  async function doPngExport() {
    if (state.isBusy) return;
    const locked = !isThemeUnlocked(editor.theme);
    if (locked) {
      openMembershipDialog("png");
      return;
    }
    try {
      const recName = editor.getRecipientElement()?.text || "Certificate";
      const blob = await editor.exportPngBlob();
      const fname = `${sanitizeFilename(recName)}.png`;
      downloadBlob(blob, fname);
      recordHistoryEntry(recName, "PNG");
      toast(`Downloaded ${fname}.`, "success");
    } catch (err) {
      toast(`PNG export failed: ${err.message}`, "error");
    }
  }

  async function doBatchExport(mode) {
    if (state.isBusy) return;
    const names = parseBatchNames(els.batchNamesInput.value, els.batchSkipHeader.checked);
    if (names.length === 0) {
      toast("Enter at least one recipient name for batch export.", "error");
      return;
    }
    if (!isThemeUnlocked(editor.theme)) {
      openMembershipDialog(mode);
      return;
    }
    if (mode === "zip" && !window.JSZip) {
      toast("JSZip failed to load.", "error");
      return;
    }

    state.isBusy = true;
    els.batchProgressArea.hidden = false;
    els.batchProgressBar.max = names.length;
    els.batchProgressBar.value = 0;

    try {
      if (mode === "zip") {
        const zip = new window.JSZip();
        const used = new Set();
        for (let i = 0; i < names.length; i += 1) {
          els.batchProgressText.textContent = `Generating ${i + 1} / ${names.length}: ${names[i]}`;
          els.batchProgressBar.value = i;
          const bytes = await editor.exportPdfBytes({ recipientOverride: names[i] });
          const base = sanitizeFilename(names[i]);
          let fn = `${base}.pdf`;
          let sfx = 2;
          while (used.has(fn.toLowerCase())) {
            fn = `${base}_${sfx}.pdf`;
            sfx += 1;
          }
          used.add(fn.toLowerCase());
          zip.file(fn, bytes);
          if (i % 3 === 0) await new Promise((r) => setTimeout(r, 0));
        }
        const blob = await zip.generateAsync({ type: "blob" });
        downloadBlob(blob, `certificates_${names.length}.zip`);
        recordHistoryEntry(`${names[0]} + ${names.length - 1} more`, `ZIP (${names.length})`);
        toast(`Downloaded ZIP with ${names.length} certificates.`, "success");
      } else {
        const bytes = await editor.exportMergedBatchPdfBytes(names, {
          onProgress: (idx, n) => {
            els.batchProgressText.textContent = `Adding ${idx + 1} / ${names.length}: ${n}`;
            els.batchProgressBar.value = idx;
          },
        });
        downloadBlob(new Blob([bytes], { type: "application/pdf" }), `certificates_${names.length}_merged.pdf`);
        recordHistoryEntry(`${names[0]} + ${names.length - 1} more`, `Merged PDF (${names.length})`);
        toast(`Downloaded merged PDF with ${names.length} certificates.`, "success");
      }
    } catch (err) {
      toast(`Batch export failed: ${err.message}`, "error");
    } finally {
      state.isBusy = false;
      els.batchProgressArea.hidden = true;
    }
  }

  /* ------------------------------------------------------------------ *
   *  Membership Dialog
   * ------------------------------------------------------------------ */

  function syncDialogUI() {
    const isPro = state.entitlements.membershipTier === "pro";
    const isYearly = state.entitlements.billingCycle === "yearly";
    const activeTheme = editor?.theme;
    const targetTheme =
      activeTheme && activeTheme.tier === "pro"
        ? activeTheme
        : THEMES.find((t) => t.tier === "pro");

    els.billingMonthlyBtn.setAttribute("aria-pressed", String(!isYearly));
    els.billingYearlyBtn.setAttribute("aria-pressed", String(isYearly));
    els.proPriceDisplay.innerHTML = isYearly
      ? "₹2,999 <span>/year</span>"
      : "₹499 <span>/month</span>";
    els.proPriceHint.textContent = isYearly
      ? "Billed annually (₹250/month equivalent)."
      : "Billed monthly. Switch to yearly to save 50%.";

    els.planFreeBtn.disabled = !isPro;
    els.planFreeBtn.textContent = isPro ? "Switch to Free (Demo)" : "Current plan";

    if (targetTheme) {
      const owned =
        isPro || state.entitlements.purchased.some((p) => p.themeId === targetTheme.id);
      els.singlePlanTitle.textContent = targetTheme.name;
      els.singlePlanDesc.textContent = owned
        ? "Unlocked in My Library → Purchased."
        : `Unlock ${targetTheme.name} permanently.`;
      els.unlockSingleBtn.disabled = owned;
      els.unlockSingleBtn.textContent = owned
        ? "Already unlocked"
        : `Unlock ${targetTheme.shortName} (Demo)`;
      els.unlockSingleBtn.dataset.themeId = targetTheme.id;
    }

    els.activateProBtn.disabled = isPro;
    els.activateProBtn.textContent = isPro ? "Pro active" : "Activate Pro (Demo)";
    els.resetDemoBtn.hidden = !isPro && state.entitlements.purchased.length === 0;
    els.downloadSampleBtn.hidden = !(
      state.pendingExportAction === "pdf" &&
      activeTheme &&
      !isThemeUnlocked(activeTheme)
    );
  }

  function openMembershipDialog(pendingAction = null) {
    state.pendingExportAction = pendingAction;
    els.licenseFeedback.textContent = "";
    els.licenseFeedback.className = "license-feedback";
    syncDialogUI();
    if (typeof els.membershipDialog.showModal === "function") {
      els.membershipDialog.showModal();
    }
  }

  function initDialogFallback() {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const outside = (e, d) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressed = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressed = outside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressed && outside(e, dialog)) dialog.close();
        pressed = false;
      });
    }
  }

  /* ------------------------------------------------------------------ *
   *  Bootstrap
   * ------------------------------------------------------------------ */

  async function preloadSanchezFont() {
    try {
      const res = await fetch("Sanchez-Regular.ttf");
      if (res.ok) {
        editor.sanchezBytes = new Uint8Array(await res.arrayBuffer());
      }
      if (document.fonts) {
        await document.fonts.load('52px "SanchezCertDefault"');
        editor.render();
      }
    } catch {
      // Fallback serif still renders cleanly
    }
  }

  function init() {
    initUiTheme();
    initDialogFallback();

    // Load persisted state
    const savedEnt = readJson(STORAGE_KEYS.entitlements, null);
    if (savedEnt) state.entitlements = { ...state.entitlements, ...savedEnt };
    state.history = readJson(STORAGE_KEYS.history, []);
    state.savedDesigns = readJson(STORAGE_KEYS.saved, []);

    editor = new window.CertEditor.CertificateEditor(els.editorCanvas, {
      onSelectionChange: (el) => {
        syncInspector(el);
        renderLayersList(editor.elements);
      },
      onElementsChange: (elements) => {
        renderLayersList(elements);
      },
      onHistoryChange: (canUndo, canRedo) => {
        els.undoBtn.disabled = !canUndo;
        els.redoBtn.disabled = !canRedo;
      },
    });

    // Populate sidebar category dropdown
    for (const cat of CATEGORIES) {
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = cat.label;
      els.sidebarCategorySelect.append(opt);
    }

    // Default theme in Editor (free Academic classic ivory diploma)
    editor.setTheme(THEMES[0], { resetElements: true, recipientName: "Priya Sharma" });
    preloadSanchezFont();

    // Top navigation
    for (const tab of els.navTabs) {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    }

    // Gallery controls
    els.gallerySearch.addEventListener("input", () => {
      state.galleryQuery = els.gallerySearch.value;
      renderGallery();
    });
    for (const btn of els.tierBtns) {
      btn.addEventListener("click", () => {
        state.galleryTier = btn.dataset.tier;
        for (const b of els.tierBtns) b.setAttribute("aria-pressed", String(b === btn));
        renderGallery();
      });
    }
    els.resetFiltersBtn.addEventListener("click", () => {
      state.galleryCategory = "all";
      state.galleryTier = "all";
      state.galleryQuery = "";
      els.gallerySearch.value = "";
      for (const b of els.tierBtns) b.setAttribute("aria-pressed", String(b.dataset.tier === "all"));
      renderCategoryChips();
      renderGallery();
    });

    // Studio sidebar tabs
    for (const tab of els.studioTabs) {
      tab.addEventListener("click", () => {
        const key = tab.dataset.panel;
        for (const t of els.studioTabs) t.setAttribute("aria-selected", String(t === tab));
        for (const [pk, pNode] of Object.entries(els.studioPanels)) {
          pNode.hidden = pk !== key;
        }
        if (key === "switch") renderSidebarThemes();
      });
    }

    els.sidebarCategorySelect.addEventListener("change", () => {
      state.sidebarCategory = els.sidebarCategorySelect.value;
      renderSidebarThemes();
    });

    // Editor toolbar
    els.backToGalleryBtn.addEventListener("click", () => switchView("templates"));
    els.undoBtn.addEventListener("click", () => editor.undo());
    els.redoBtn.addEventListener("click", () => editor.redo());
    els.editorGuidesToggle.addEventListener("change", () =>
      editor.setShowGuides(els.editorGuidesToggle.checked)
    );
    els.editorZoomSelect.addEventListener("change", () => {
      const val = els.editorZoomSelect.value;
      if (val === "fit") {
        els.canvasFrame.style.maxInlineSize = "842px";
        els.canvasFrame.style.width = "100%";
      } else {
        els.canvasFrame.style.maxInlineSize = "none";
        els.canvasFrame.style.width = `${Math.round(842 * Number(val))}px`;
      }
      editor.render();
    });

    els.saveDesignBtn.addEventListener("click", () => {
      const rec = editor.getRecipientElement()?.text || "Untitled";
      const snap = editor.getSnapshot();
      state.savedDesigns.unshift({
        id: `sav-${Date.now()}`,
        name: `${rec} — ${editor.theme.shortName}`,
        themeId: editor.theme.id,
        savedAt: new Date().toISOString(),
        snapshot: snap,
      });
      writeJson(STORAGE_KEYS.saved, state.savedDesigns);
      updateNavCounts();
      toast("Saved to My Library → Saved Designs.", "success");
    });

    els.downloadPngBtn.addEventListener("click", doPngExport);
    els.downloadPdfBtn.addEventListener("click", () => doPdfExport());
    els.proBannerUnlockBtn.addEventListener("click", () => openMembershipDialog("pdf"));

    // Inspector bindings
    els.quickRecipientInput.addEventListener("input", () => {
      const rec = editor.getRecipientElement();
      if (rec) editor.updateElement(rec.id, { text: els.quickRecipientInput.value }, { commit: false });
    });
    els.quickRecipientInput.addEventListener("change", () => editor.pushHistory());

    els.inspText.addEventListener("input", () => {
      const sel = editor.getSelected();
      if (sel) editor.updateElement(sel.id, { text: els.inspText.value }, { commit: false });
    });
    els.inspText.addEventListener("change", () => editor.pushHistory());

    els.inspFont.addEventListener("change", () => {
      const sel = editor.getSelected();
      if (sel) editor.updateElement(sel.id, { font: els.inspFont.value });
    });

    els.inspFontSize.addEventListener("input", () => {
      const sel = editor.getSelected();
      const val = Number(els.inspFontSize.value);
      els.inspFontSizeVal.textContent = `${val} pt`;
      if (sel) editor.updateElement(sel.id, { fontSize: val }, { commit: false });
    });
    els.inspFontSize.addEventListener("change", () => editor.pushHistory());

    for (const btn of els.alignBtns) {
      btn.addEventListener("click", () => {
        const sel = editor.getSelected();
        if (sel) editor.updateElement(sel.id, { align: btn.dataset.align });
      });
    }

    els.inspColor.addEventListener("input", () => {
      const sel = editor.getSelected();
      if (sel) editor.updateElement(sel.id, { color: els.inspColor.value }, { commit: false });
    });
    els.inspColor.addEventListener("change", () => editor.pushHistory());

    els.colorPresets.addEventListener("click", (e) => {
      const c = e.target.dataset?.color;
      const sel = editor.getSelected();
      if (c && sel) editor.updateElement(sel.id, { color: c });
    });

    els.inspWidth.addEventListener("input", () => {
      const sel = editor.getSelected();
      const val = Number(els.inspWidth.value);
      els.inspWidthVal.textContent = `${val} pt`;
      if (sel) editor.updateElement(sel.id, { w: val }, { commit: false });
    });
    els.inspWidth.addEventListener("change", () => editor.pushHistory());

    els.inspOpacity.addEventListener("input", () => {
      const sel = editor.getSelected();
      const val = Number(els.inspOpacity.value);
      els.inspOpacityVal.textContent = `${Math.round(val * 100)}%`;
      if (sel) editor.updateElement(sel.id, { opacity: val }, { commit: false });
    });
    els.inspOpacity.addEventListener("change", () => editor.pushHistory());

    els.layerUpBtn.addEventListener("click", () => editor.moveLayer("up"));
    els.layerDownBtn.addEventListener("click", () => editor.moveLayer("down"));
    els.duplicateElBtn.addEventListener("click", () => editor.duplicateSelected());
    els.deleteElBtn.addEventListener("click", () => editor.deleteSelected());
    els.centerElementBtn.addEventListener("click", () => {
      const sel = editor.getSelected();
      if (sel) editor.updateElement(sel.id, { x: Math.round((842 - (sel.w || 200)) / 2) });
    });

    // Add elements tab
    els.addHeadingBtn.addEventListener("click", () =>
      editor.addTextElement({ label: "Heading", text: "HONORS AWARD", fontSize: 22, font: "sansBold", y: 340 })
    );
    els.addBodyBtn.addEventListener("click", () =>
      editor.addTextElement({ label: "Note", text: "Awarded for outstanding performance", fontSize: 13, font: "sans", y: 195 })
    );
    els.addBadgeBtn.addEventListener("click", () =>
      editor.addTextElement({ label: "Distinction", text: "— WITH DISTINCTION —", fontSize: 12, font: "sansBold", y: 242, color: "#9e7319" })
    );
    els.addCertIdBtn.addEventListener("click", () => {
      const serial = Math.floor(10000 + Math.random() * 89999);
      editor.addTextElement({ label: "Certificate ID", text: `CERT-2026-${serial}`, fontSize: 9.5, font: "mono", y: 42 });
    });

    // Image / signature overlay upload
    els.uploadImageEl.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const probe = new Image();
        probe.onload = () => {
          const maxW = 180;
          const ratio = probe.naturalWidth / Math.max(1, probe.naturalHeight);
          const w = Math.min(maxW, probe.naturalWidth);
          const h = Math.max(20, Math.round(w / ratio));
          editor.addImageElement(reader.result, {
            width: w,
            height: h,
            label: file.name,
            mimeType: file.type,
          });
          toast(`Added ${file.name} — drag to position or resize corner.`, "success");
        };
        probe.src = reader.result;
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });

    // Custom background upload
    els.uploadBgImage.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          await editor.loadCustomBackground(reader.result);
          els.clearBgImageBtn.hidden = false;
          syncEditorHeaderAndLock();
          toast("Custom background applied.", "success");
        } catch (err) {
          toast(err.message, "error");
        }
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });
    els.clearBgImageBtn.addEventListener("click", () => {
      editor.customBgDataUrl = null;
      editor.customBgImg = null;
      els.clearBgImageBtn.hidden = true;
      syncEditorHeaderAndLock();
      editor.render();
    });

    // Custom font upload
    els.uploadFontFile.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const face = new FontFace("CustomCertFont", bytes.slice(0));
        await face.load();
        document.fonts.add(face);
        editor.customFontBytes = bytes;
        editor.hasCustomFont = true;
        els.inspFontCustomOpt.hidden = false;
        els.uploadedFontName.textContent = `Loaded: ${file.name}`;
        const sel = editor.getSelected();
        if (sel && sel.type === "text") {
          editor.updateElement(sel.id, { font: "custom" });
        }
        toast(`Font loaded: ${file.name}.`, "success");
      } catch (err) {
        toast(`Invalid font: ${err.message}`, "error");
      } finally {
        e.target.value = "";
      }
    });

    // Batch tab
    const updateBatchCount = () => {
      const n = parseBatchNames(els.batchNamesInput.value, els.batchSkipHeader.checked).length;
      els.batchCountBadge.textContent = n === 1 ? "1 name" : `${n} names`;
    };
    els.batchNamesInput.addEventListener("input", updateBatchCount);
    els.batchSkipHeader.addEventListener("change", updateBatchCount);
    els.batchCsvInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      els.batchNamesInput.value = await file.text();
      if (file.name.toLowerCase().endsWith(".csv")) els.batchSkipHeader.checked = true;
      updateBatchCount();
      e.target.value = "";
    });
    els.batchZipExportBtn.addEventListener("click", () => doBatchExport("zip"));
    els.batchMergedExportBtn.addEventListener("click", () => doBatchExport("merged"));

    // Library sub-tabs
    for (const t of els.libTabs) {
      t.addEventListener("click", () => {
        state.libraryTab = t.dataset.libTab;
        for (const x of els.libTabs) x.setAttribute("aria-selected", String(x === t));
        els.libPurchasedPanel.hidden = state.libraryTab !== "purchased";
        els.libSavedPanel.hidden = state.libraryTab !== "saved";
      });
    }
    els.libBrowsePlansBtn.addEventListener("click", () => openMembershipDialog(null));
    els.emptyBrowseProBtn.addEventListener("click", () => openMembershipDialog(null));

    // History controls
    els.historySearch.addEventListener("input", () => {
      state.historyQuery = els.historySearch.value;
      renderHistory();
    });
    els.clearHistoryBtn.addEventListener("click", () => {
      state.history = [];
      writeJson(STORAGE_KEYS.history, state.history);
      updateNavCounts();
      renderHistory();
      toast("Export history cleared.", "info");
    });

    // Membership dialog
    els.openPlansBtn.addEventListener("click", () => openMembershipDialog(null));
    els.membershipDialog.addEventListener("close", () => {
      els.membershipDialog.returnValue = "";
      state.pendingExportAction = null;
    });
    els.quickPreviewDialog?.addEventListener("close", () => {
      els.quickPreviewDialog.returnValue = "";
    });
    els.billingMonthlyBtn.addEventListener("click", () => {
      state.entitlements.billingCycle = "monthly";
      writeJson(STORAGE_KEYS.entitlements, state.entitlements);
      syncDialogUI();
    });
    els.billingYearlyBtn.addEventListener("click", () => {
      state.entitlements.billingCycle = "yearly";
      writeJson(STORAGE_KEYS.entitlements, state.entitlements);
      syncDialogUI();
    });
    els.planFreeBtn.addEventListener("click", () => {
      state.entitlements.membershipTier = "free";
      writeJson(STORAGE_KEYS.entitlements, state.entitlements);
      updateNavCounts();
      syncDialogUI();
      syncEditorHeaderAndLock();
      renderGallery();
      toast("Switched to Free plan (demo mode).", "info");
    });
    els.unlockSingleBtn.addEventListener("click", () => {
      const tid = els.unlockSingleBtn.dataset.themeId;
      if (!tid) return;
      if (!state.entitlements.purchased.some((p) => p.themeId === tid)) {
        state.entitlements.purchased.push({
          themeId: tid,
          source: "single",
          unlockedAt: new Date().toISOString(),
        });
        writeJson(STORAGE_KEYS.entitlements, state.entitlements);
      }
      const theme = getThemeById(tid);
      updateNavCounts();
      syncEditorHeaderAndLock();
      renderGallery();
      els.membershipDialog.close();
      toast(`Unlocked ${theme.name}! Find it anytime in My Library.`, "success");
    });
    els.activateProBtn.addEventListener("click", () => {
      state.entitlements.membershipTier = "pro";
      writeJson(STORAGE_KEYS.entitlements, state.entitlements);
      updateNavCounts();
      syncEditorHeaderAndLock();
      renderGallery();
      els.membershipDialog.close();
      toast("Pro Membership activated! All 72 Pro themes unlocked.", "success");
    });
    els.downloadSampleBtn.addEventListener("click", async () => {
      els.membershipDialog.close();
      await doPdfExport({ allowWatermark: true });
    });
    els.resetDemoBtn.addEventListener("click", () => {
      state.entitlements.membershipTier = "free";
      state.entitlements.purchased = [];
      writeJson(STORAGE_KEYS.entitlements, state.entitlements);
      updateNavCounts();
      syncDialogUI();
      syncEditorHeaderAndLock();
      renderGallery();
      els.licenseFeedback.textContent = "Reset to Free plan (demo).";
      els.licenseFeedback.className = "license-feedback";
    });
    els.licenseForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = els.licenseKeyInput.value.trim().toUpperCase();
      if (DEMO_KEYS[code]?.type === "pro") {
        state.entitlements.membershipTier = "pro";
        writeJson(STORAGE_KEYS.entitlements, state.entitlements);
        updateNavCounts();
        syncDialogUI();
        syncEditorHeaderAndLock();
        renderGallery();
        els.licenseKeyInput.value = "";
        els.licenseFeedback.textContent = "Key redeemed! All 72 Pro themes unlocked.";
        els.licenseFeedback.className = "license-feedback is-success";
      } else {
        els.licenseFeedback.textContent = "Invalid key. Try demo key PRO-DEMO-2026.";
        els.licenseFeedback.className = "license-feedback is-error";
      }
    });

    // Global keyboard shortcuts inside Editor view
    document.addEventListener("keydown", (e) => {
      if (state.view !== "editor") return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) editor.redo();
        else editor.undo();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (editor.getSelected()) {
          e.preventDefault();
          editor.deleteSelected();
        }
      } else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        if (!editor.getSelected()) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        if (e.key === "ArrowLeft") editor.nudgeSelected(-step, 0);
        if (e.key === "ArrowRight") editor.nudgeSelected(step, 0);
        if (e.key === "ArrowUp") editor.nudgeSelected(0, step);
        if (e.key === "ArrowDown") editor.nudgeSelected(0, -step);
      }
    });

    // Initial render
    renderCategoryChips();
    updateNavCounts();
    renderGallery();
  }

  init();
})();

(() => {
  "use strict";

  const PAGE_W = 842;
  const PAGE_H = 595;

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

  const CATEGORIES = [
    { id: "all", label: "All Themes" },
    { id: "academic", label: "Academic & Graduation" },
    { id: "corporate", label: "Corporate & Business" },
    { id: "tech", label: "Tech & Coding" },
    { id: "workshops", label: "Workshops & Courses" },
    { id: "awards", label: "Appreciation & Awards" },
    { id: "sports", label: "Sports & Events" },
    { id: "creative", label: "Creative & Design" },
    { id: "kids", label: "Kids & School" },
  ];

  // Category-specific default certificate wording (zero Coding Bachelors branding)
  const CATEGORY_DEFAULTS = {
    academic: {
      org: "NORTHRIDGE UNIVERSITY",
      title: "CERTIFICATE OF ACHIEVEMENT",
      lead: "This is proudly presented to",
      desc: "in recognition of academic excellence and successful completion of the Honors Program.",
      sig1Name: "Dr. Meera Nair",
      sig1Role: "Dean of Academics",
      sig2Name: "Prof. Vikram Rao",
      sig2Role: "Registrar",
      prefix: "EDU",
    },
    corporate: {
      org: "VERTEX GLOBAL ENTERPRISE",
      title: "CERTIFICATE OF EXCELLENCE",
      lead: "Awarded with appreciation to",
      desc: "for outstanding leadership, dedication, and measurable impact throughout the fiscal year.",
      sig1Name: "Arjun Mehta",
      sig1Role: "Chief Executive Officer",
      sig2Name: "Sneha Kulkarni",
      sig2Role: "VP of People",
      prefix: "CORP",
    },
    tech: {
      org: "APEX DEVELOPER LABS",
      title: "CERTIFICATE OF COMPLETION",
      lead: "This certifies that",
      desc: "has successfully completed the Full-Stack Engineering & Cloud Architecture Track.",
      sig1Name: "Rohan Verma",
      sig1Role: "Lead Architect",
      sig2Name: "Divya Iyer",
      sig2Role: "Program Director",
      prefix: "DEV",
    },
    workshops: {
      org: "LUMINA LEARNING STUDIO",
      title: "COURSE COMPLETION",
      lead: "Presented to",
      desc: "for completing all modules and capstone project requirements with distinction.",
      sig1Name: "Kavita Sharma",
      sig1Role: "Head Instructor",
      sig2Name: "Siddharth Bose",
      sig2Role: "Curriculum Lead",
      prefix: "CRS",
    },
    awards: {
      org: "CIVIC IMPACT FOUNDATION",
      title: "CERTIFICATE OF APPRECIATION",
      lead: "With sincere gratitude to",
      desc: "for generous service, inspiring mentorship, and extraordinary community contribution.",
      sig1Name: "Ananya Sen",
      sig1Role: "Chairperson",
      sig2Name: "Rahul Joshi",
      sig2Role: "Event Director",
      prefix: "AWD",
    },
    sports: {
      org: "SUMMIT ATHLETIC FEDERATION",
      title: "CHAMPIONSHIP CERTIFICATE",
      lead: "Proudly awarded to",
      desc: "for remarkable sportsmanship, determination, and finishing excellence in the 2026 Meet.",
      sig1Name: "Nikhil Kapoor",
      sig1Role: "Tournament Director",
      sig2Name: "Priya Menon",
      sig2Role: "Chief Official",
      prefix: "SPT",
    },
    creative: {
      org: "ATELIER DESIGN GUILD",
      title: "CREATIVE EXCELLENCE",
      lead: "This honor belongs to",
      desc: "for visionary artistry, craft, and standout work featured in the Annual Showcase.",
      sig1Name: "Ishaan Roy",
      sig1Role: "Creative Director",
      sig2Name: "Nisha Verma",
      sig2Role: "Lead Curator",
      prefix: "ART",
    },
    kids: {
      org: "SUNSHINE ACADEMY",
      title: "STAR STUDENT AWARD",
      lead: "Hooray! Presented to",
      desc: "for curiosity, kindness, hard work, and shining brightly in the classroom this term.",
      sig1Name: "Mrs. Lakshmi Das",
      sig1Role: "Class Teacher",
      sig2Name: "Mr. Suresh Pillai",
      sig2Role: "Principal",
      prefix: "KID",
    },
  };

  /* ------------------------------------------------------------------ *
   *  Curated palette definitions (light & dark luxury pairings)
   * ------------------------------------------------------------------ */

  const PALETTES = {
    navyGold:     { bg: "#fdfcf8", primary: "#0f2444", accent: "#c59d43", muted: "#5a6678", ink: "#0f2444", soft: "#f2efe4", dark: false },
    emeraldGold:  { bg: "#fafbf8", primary: "#134e3a", accent: "#b89548", muted: "#4e675d", ink: "#12382c", soft: "#eaf4ef", dark: false },
    burgundyGold: { bg: "#fdfaf6", primary: "#5f1628", accent: "#c69f4c", muted: "#6c4b52", ink: "#4a1120", soft: "#f6ebee", dark: false },
    slateTeal:    { bg: "#ffffff", primary: "#1e293b", accent: "#0d9488", muted: "#64748b", ink: "#0f172a", soft: "#eaf7f6", dark: false },
    indigoCyan:   { bg: "#fbfcff", primary: "#1e1b4b", accent: "#0284c7", muted: "#545b78", ink: "#1e1b4b", soft: "#e8f3fc", dark: false },
    charcoalMint: { bg: "#ffffff", primary: "#1f2933", accent: "#0d7a47", muted: "#52606d", ink: "#141d24", soft: "#e7f7ef", dark: false },
    royalPurple:  { bg: "#fcfbfe", primary: "#3b1d6a", accent: "#c89d3c", muted: "#665582", ink: "#2d1552", soft: "#f1ebf8", dark: false },
    crimsonSlate: { bg: "#ffffff", primary: "#991b1b", accent: "#334155", muted: "#64748b", ink: "#1f2937", soft: "#fcefef", dark: false },
    forestSage:   { bg: "#f9f8f3", primary: "#1e4d3a", accent: "#7ea190", muted: "#536e62", ink: "#1b3a2e", soft: "#ebf2ee", dark: false },
    cobaltAmber:  { bg: "#ffffff", primary: "#1e3a8a", accent: "#d97706", muted: "#4e5d7a", ink: "#172554", soft: "#eff4ff", dark: false },
    espressoCream:{ bg: "#fbf7f1", primary: "#432818", accent: "#b08968", muted: "#6f5340", ink: "#331e11", soft: "#f2e8dc", dark: false },
    roseBronze:   { bg: "#fffafa", primary: "#831843", accent: "#c28558", muted: "#755160", ink: "#500724", soft: "#fceef3", dark: false },
    steelBlue:    { bg: "#f9fbfd", primary: "#164e63", accent: "#0ea5e9", muted: "#4b6978", ink: "#0e3747", soft: "#e7f5fb", dark: false },
    plumGold:     { bg: "#fcf9fc", primary: "#581c56", accent: "#c79b44", muted: "#735372", ink: "#3d123b", soft: "#f4eaf4", dark: false },
    oliveCream:   { bg: "#fbfaf4", primary: "#3f4f2a", accent: "#a88f4c", muted: "#5e6a4f", ink: "#2d3a1e", soft: "#eef1e6", dark: false },
    terracotta:   { bg: "#fffaf6", primary: "#9a3412", accent: "#d97706", muted: "#785343", ink: "#5e200b", soft: "#fdede4", dark: false },
    sunburstBlue: { bg: "#fffdf7", primary: "#1d4ed8", accent: "#eab308", muted: "#4f6082", ink: "#1e3a8a", soft: "#fef8e2", dark: false },
    berryCoral:   { bg: "#fffafc", primary: "#be185d", accent: "#f97316", muted: "#7c5266", ink: "#831843", soft: "#fdeef4", dark: false },
    // Dark luxury palettes
    obsidianGold: { bg: "#14181e", primary: "#d6b25e", accent: "#d6b25e", muted: "#a6b0bf", ink: "#f7f4ec", soft: "#1c222b", dark: true },
    midnightNavy: { bg: "#0c182c", primary: "#e0be6e", accent: "#38bdf8", muted: "#9db0cc", ink: "#f4f7fb", soft: "#122340", dark: true },
    deepEmerald:  { bg: "#0d211b", primary: "#d4b05d", accent: "#34d399", muted: "#9cc0b4", ink: "#f3faf6", soft: "#133027", dark: true },
    onyxRose:     { bg: "#181316", primary: "#e2b29b", accent: "#e2b29b", muted: "#b7a2ac", ink: "#faf4f1", soft: "#241c21", dark: true },
    velvetPlum:   { bg: "#1a1124", primary: "#e2c16b", accent: "#a78bfa", muted: "#b4a3c7", ink: "#f7f3fb", soft: "#251833", dark: true },
    carbonCyan:   { bg: "#0f172a", primary: "#38bdf8", accent: "#2dd4bf", muted: "#94a3b8", ink: "#f1f5f9", soft: "#162238", dark: true },
  };

  /* ------------------------------------------------------------------ *
   *  102 Curated Certificate Themes (30 Free, 72 Pro)
   *  Each entry: [category, name, shortName, layout, paletteKey, tier]
   * ------------------------------------------------------------------ */

  const THEME_SPECS = [
    // ---- Academic & Graduation (14: 4 Free, 10 Pro) ----
    ["academic", "Classic Ivory Diploma", "Ivory Diploma", "classic-frame", "navyGold", "free"],
    ["academic", "Clean Scholar Slate", "Scholar Slate", "editorial-left", "slateTeal", "free"],
    ["academic", "Campus Mint Honor", "Campus Mint", "sidebar-stripe", "charcoalMint", "free"],
    ["academic", "Minimalist Degree", "Min Degree", "minimal-borderless", "cobaltAmber", "free"],
    ["academic", "Royal Honors Crest", "Royal Honors", "royal-ornate", "navyGold", "pro"],
    ["academic", "Crimson Valedictorian", "Valedictorian", "ribbon-crest", "crimsonSlate", "pro"],
    ["academic", "Dean's List Emerald", "Dean's List", "classic-frame", "emeraldGold", "pro"],
    ["academic", "Oxford Burgundy", "Oxford Gold", "royal-ornate", "burgundyGold", "pro"],
    ["academic", "Doctoral Midnight", "Doctoral Dark", "dark-luxury", "obsidianGold", "pro"],
    ["academic", "Summa Botanical", "Summa Laurel", "botanical-ring", "forestSage", "pro"],
    ["academic", "Academic Split Crest", "Split Crest", "split-panel", "navyGold", "pro"],
    ["academic", "Chancellor Plum", "Chancellor", "royal-ornate", "plumGold", "pro"],
    ["academic", "Ivy League Arch", "Ivy League", "ribbon-crest", "emeraldGold", "pro"],
    ["academic", "Thesis Fellow Gold", "Thesis Fellow", "dark-luxury", "midnightNavy", "pro"],

    // ---- Corporate & Business (14: 4 Free, 10 Pro) ----
    ["corporate", "Modern Executive", "Modern Exec", "editorial-left", "charcoalMint", "free"],
    ["corporate", "Corporate Sidebar", "Corp Sidebar", "sidebar-stripe", "cobaltAmber", "free"],
    ["corporate", "Clean Boardroom", "Boardroom", "minimal-borderless", "slateTeal", "free"],
    ["corporate", "Steel Milestone", "Steel Mile", "angled-banner", "steelBlue", "free"],
    ["corporate", "Midnight Executive", "Midnight Exec", "dark-luxury", "obsidianGold", "pro"],
    ["corporate", "Royal Navy & Gold", "Royal Gold", "royal-ornate", "navyGold", "pro"],
    ["corporate", "Platinum Leadership", "Platinum Lead", "split-panel", "slateTeal", "pro"],
    ["corporate", "Emerald Growth", "Emerald Exec", "dark-luxury", "deepEmerald", "pro"],
    ["corporate", "Summit Sales Award", "Sales Award", "ribbon-crest", "cobaltAmber", "pro"],
    ["corporate", "Espresso Boardroom", "Espresso", "classic-frame", "espressoCream", "pro"],
    ["corporate", "Quarter Champion", "Quarter Champ", "angled-banner", "navyGold", "pro"],
    ["corporate", "Director Distinction", "Director", "royal-ornate", "burgundyGold", "pro"],
    ["corporate", "Enterprise Onboarding", "Onboarding", "split-panel", "charcoalMint", "pro"],
    ["corporate", "Founder's Seal", "Founder Seal", "dark-luxury", "velvetPlum", "pro"],

    // ---- Tech & Coding (14: 4 Free, 10 Pro) ----
    ["tech", "Dev Grid Minimal", "Dev Grid", "editorial-left", "slateTeal", "free"],
    ["tech", "Mint Code Studio", "Mint Code", "sidebar-stripe", "charcoalMint", "free"],
    ["tech", "Open Source Clean", "Open Source", "minimal-borderless", "indigoCyan", "free"],
    ["tech", "Cloud Track Angle", "Cloud Angle", "angled-banner", "steelBlue", "free"],
    ["tech", "Cyber Obsidian", "Cyber Dark", "dark-luxury", "carbonCyan", "pro"],
    ["tech", "Hackathon Midnight", "Hackathon", "dark-luxury", "midnightNavy", "pro"],
    ["tech", "AI Architect Gold", "AI Architect", "dark-luxury", "obsidianGold", "pro"],
    ["tech", "Full-Stack Split", "Full-Stack", "split-panel", "indigoCyan", "pro"],
    ["tech", "DevOps Emerald", "DevOps Dark", "dark-luxury", "deepEmerald", "pro"],
    ["tech", "Quantum Purple", "Quantum", "dark-luxury", "velvetPlum", "pro"],
    ["tech", "Security Shield", "Sec Shield", "ribbon-crest", "steelBlue", "pro"],
    ["tech", "Data Science Crest", "Data Science", "royal-ornate", "indigoCyan", "pro"],
    ["tech", "Bootcamp Pro", "Bootcamp Pro", "angled-banner", "cobaltAmber", "pro"],
    ["tech", "Systems Engineer", "Systems Eng", "classic-frame", "slateTeal", "pro"],

    // ---- Workshops & Courses (12: 4 Free, 8 Pro) ----
    ["workshops", "Clean Course Pass", "Course Pass", "editorial-left", "cobaltAmber", "free"],
    ["workshops", "Studio Seminar", "Seminar", "sidebar-stripe", "steelBlue", "free"],
    ["workshops", "Light Cohort", "Light Cohort", "minimal-borderless", "charcoalMint", "free"],
    ["workshops", "Webinar Modern", "Webinar", "angled-banner", "indigoCyan", "free"],
    ["workshops", "Masterclass Gold", "Masterclass", "royal-ornate", "emeraldGold", "pro"],
    ["workshops", "Design Sprint Pro", "Design Sprint", "split-panel", "terracotta", "pro"],
    ["workshops", "Executive Bootcamp", "Exec Cohort", "dark-luxury", "obsidianGold", "pro"],
    ["workshops", "Fellowship Laurel", "Fellowship", "botanical-ring", "oliveCream", "pro"],
    ["workshops", "Skill Badge Ribbon", "Skill Ribbon", "ribbon-crest", "royalPurple", "pro"],
    ["workshops", "Espresso Workshop", "Espresso", "classic-frame", "espressoCream", "pro"],
    ["workshops", "Night Lab Dark", "Night Lab", "dark-luxury", "carbonCyan", "pro"],
    ["workshops", "Mentor Certified", "Mentor Cert", "split-panel", "navyGold", "pro"],

    // ---- Appreciation & Awards (12: 4 Free, 8 Pro) ----
    ["awards", "Warm Thanks Note", "Warm Thanks", "classic-frame", "espressoCream", "free"],
    ["awards", "Community Stripe", "Community", "sidebar-stripe", "terracotta", "free"],
    ["awards", "Minimal Gratitude", "Gratitude", "minimal-borderless", "forestSage", "free"],
    ["awards", "Volunteer Spirit", "Volunteer", "editorial-left", "roseBronze", "free"],
    ["awards", "Botanical Laurel", "Botanical", "botanical-ring", "forestSage", "pro"],
    ["awards", "Rose Gold Honor", "Rose Honor", "royal-ornate", "roseBronze", "pro"],
    ["awards", "Lifetime Achievement", "Lifetime", "dark-luxury", "obsidianGold", "pro"],
    ["awards", "Keynote Speaker", "Keynote", "split-panel", "burgundyGold", "pro"],
    ["awards", "Velvet Gala Award", "Velvet Gala", "dark-luxury", "velvetPlum", "pro"],
    ["awards", "Olive Service Medal", "Service Medal", "botanical-ring", "oliveCream", "pro"],
    ["awards", "Onyx Rose Tribute", "Onyx Rose", "dark-luxury", "onyxRose", "pro"],
    ["awards", "Hall of Fame", "Hall of Fame", "ribbon-crest", "navyGold", "pro"],

    // ---- Sports & Events (12: 3 Free, 9 Pro) ----
    ["sports", "Track Finisher", "Finisher", "angled-banner", "cobaltAmber", "free"],
    ["sports", "Athletic Clean", "Athletic", "sidebar-stripe", "crimsonSlate", "free"],
    ["sports", "Field Day Classic", "Field Day", "editorial-left", "charcoalMint", "free"],
    ["sports", "Champion Trophy", "Champion", "ribbon-crest", "navyGold", "pro"],
    ["sports", "Marathon Gold", "Marathon", "angled-banner", "crimsonSlate", "pro"],
    ["sports", "Esports Arena Dark", "Esports Dark", "dark-luxury", "carbonCyan", "pro"],
    ["sports", "Grandmaster Chess", "Chess Club", "royal-ornate", "espressoCream", "pro"],
    ["sports", "Emerald Golf Cup", "Golf Cup", "botanical-ring", "emeraldGold", "pro"],
    ["sports", "Victory Split", "Victory", "split-panel", "crimsonSlate", "pro"],
    ["sports", "Midnight Fight", "Arena Gold", "dark-luxury", "obsidianGold", "pro"],
    ["sports", "Triathlon Wave", "Triathlon", "angled-banner", "steelBlue", "pro"],
    ["sports", "Olympic Crest", "Event Crest", "royal-ornate", "sunburstBlue", "pro"],

    // ---- Creative & Design (12: 4 Free, 8 Pro) ----
    ["creative", "Gallery White", "Gallery", "minimal-borderless", "terracotta", "free"],
    ["creative", "Atelier Stripe", "Atelier", "sidebar-stripe", "plumGold", "free"],
    ["creative", "Editorial Frame", "Editorial", "editorial-left", "espressoCream", "free"],
    ["creative", "Craft Minimal", "Craft Min", "classic-frame", "oliveCream", "free"],
    ["creative", "Noir Exhibition", "Noir Gallery", "dark-luxury", "onyxRose", "pro"],
    ["creative", "Botanical Print", "Botanical Art", "botanical-ring", "forestSage", "pro"],
    ["creative", "Burgundy Recital", "Recital", "royal-ornate", "burgundyGold", "pro"],
    ["creative", "Terracotta Split", "Terracotta", "split-panel", "terracotta", "pro"],
    ["creative", "Film Festival Dark", "Film Fest", "dark-luxury", "obsidianGold", "pro"],
    ["creative", "Plum Couture", "Plum Gold", "royal-ornate", "plumGold", "pro"],
    ["creative", "Velvet Stage", "Velvet Stage", "dark-luxury", "velvetPlum", "pro"],
    ["creative", "Coral Showcase", "Showcase", "angled-banner", "berryCoral", "pro"],

    // ---- Kids & School (12: 3 Free, 9 Pro) ----
    ["kids", "Sunshine Star", "Sunshine", "angled-banner", "sunburstBlue", "free"],
    ["kids", "Mint Reader", "Mint Reader", "sidebar-stripe", "charcoalMint", "free"],
    ["kids", "Berry Cheer", "Berry Cheer", "minimal-borderless", "berryCoral", "free"],
    ["kids", "Golden Spelling Bee", "Spelling Bee", "ribbon-crest", "sunburstBlue", "pro"],
    ["kids", "Science Fair Blue", "Science Fair", "split-panel", "indigoCyan", "pro"],
    ["kids", "Young Artist", "Young Artist", "botanical-ring", "terracotta", "pro"],
    ["kids", "Perfect Attendance", "Attendance", "classic-frame", "emeraldGold", "pro"],
    ["kids", "Reading Crown", "Reading", "royal-ornate", "royalPurple", "pro"],
    ["kids", "Super Coder Jr", "Coder Jr", "angled-banner", "steelBlue", "pro"],
    ["kids", "Nature Explorer", "Explorer", "botanical-ring", "oliveCream", "pro"],
    ["kids", "Math Whiz Ribbon", "Math Whiz", "ribbon-crest", "cobaltAmber", "pro"],
    ["kids", "Bright Star Coral", "Bright Star", "split-panel", "berryCoral", "pro"],
  ];

  function slugify(str) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function layoutPresetFor(layout, p) {
    switch (layout) {
      case "editorial-left":
        return { nameX: 78, nameY: 286, nameW: 686, align: "left", font: "sanchez", titleY: 432, orgY: 506, leadY: 368, descY: 214, dateY: 162, sigY: 102, sigX1: 78, sigX2: 430, sigW: 210, idX: 764, idY: 506, idAlign: "right", center: false, nameColor: p.ink };
      case "sidebar-stripe":
        return { nameX: 106, nameY: 278, nameW: 650, align: "left", font: "sanchez", titleY: 454, orgY: 492, leadY: 368, descY: 210, dateY: 158, sigY: 102, sigX1: 106, sigX2: 436, sigW: 210, idX: 752, idY: 492, idAlign: "right", center: false, nameColor: p.ink };
      case "split-panel":
        return { nameX: 266, nameY: 286, nameW: 516, align: "left", font: "sanchez", titleY: 454, orgY: 502, leadY: 366, descY: 214, dateY: 112, sigY: 104, sigX1: 266, sigX2: 540, sigW: 196, idX: 120, idY: 74, idAlign: "center", center: false, nameColor: p.ink, split: true };
      case "minimal-borderless":
        return { nameX: 92, nameY: 286, nameW: 658, align: "left", font: "serif", titleY: 438, orgY: 506, leadY: 364, descY: 210, dateY: 160, sigY: 102, sigX1: 92, sigX2: 430, sigW: 210, idX: 750, idY: 506, idAlign: "right", center: false, nameColor: p.ink };
      case "angled-banner":
        return { nameX: 106, nameY: 282, nameW: 630, align: "center", font: "sanchez", titleY: 452, orgY: 502, leadY: 372, descY: 216, dateY: 168, sigY: 104, sigX1: 106, sigX2: 526, sigW: 210, idX: 421, idY: 52, idAlign: "center", center: true, nameColor: p.ink };
      case "ribbon-crest":
        return { nameX: 96, nameY: 274, nameW: 650, align: "center", font: "serifBold", titleY: 502, orgY: 544, leadY: 374, descY: 212, dateY: 164, sigY: 104, sigX1: 96, sigX2: 536, sigW: 210, idX: 421, idY: 50, idAlign: "center", center: true, nameColor: p.ink };
      case "dark-luxury":
      case "royal-ornate":
      case "botanical-ring":
      case "classic-frame":
      default:
        return { nameX: 96, nameY: 284, nameW: 650, align: "center", font: layout === "dark-luxury" ? "sanchez" : "serifBold", titleY: 450, orgY: 508, leadY: 378, descY: 220, dateY: 172, sigY: 108, sigX1: 96, sigX2: 536, sigW: 210, idX: 421, idY: 50, idAlign: "center", center: true, nameColor: p.ink };
    }
  }

  const THEMES = THEME_SPECS.map(([category, name, shortName, layout, paletteKey, tier], idx) => {
    const palette = PALETTES[paletteKey];
    const id = `${category}-${slugify(shortName)}-${idx + 1}`;
    return {
      id,
      name,
      shortName,
      category,
      layout,
      paletteKey,
      palette,
      tier,
      priceINR: tier === "pro" ? 199 : 0,
      hasSeal: ["classic-frame", "royal-ornate", "botanical-ring", "dark-luxury", "ribbon-crest"].includes(layout),
      slots: layoutPresetFor(layout, palette),
    };
  });

  function getThemeById(id) {
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  function getCategoryLabel(catId) {
    return CATEGORIES.find((c) => c.id === catId)?.label || catId;
  }

  /* ------------------------------------------------------------------ *
   *  Color helpers
   * ------------------------------------------------------------------ */

  function hexRgb(hex) {
    const clean = hex.replace("#", "");
    return {
      r: parseInt(clean.slice(0, 2), 16) / 255,
      g: parseInt(clean.slice(2, 4), 16) / 255,
      b: parseInt(clean.slice(4, 6), 16) / 255,
    };
  }

  /* ------------------------------------------------------------------ *
   *  Canvas Vector Background Renderer (60fps WYSIWYG parity)
   * ------------------------------------------------------------------ */

  function strokeRectC(ctx, x, yBot, w, h, color, lw) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.strokeRect(x, PAGE_H - yBot - h, w, h);
    ctx.restore();
  }

  function fillRectC(ctx, x, yBot, w, h, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(x, PAGE_H - yBot - h, w, h);
    ctx.restore();
  }

  function lineC(ctx, x1, y1Bot, x2, y2Bot, color, lw) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, PAGE_H - y1Bot);
    ctx.lineTo(x2, PAGE_H - y2Bot);
    ctx.stroke();
    ctx.restore();
  }

  function circleC(ctx, cx, cyBot, r, fill, stroke, lw = 1) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, PAGE_H - cyBot, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCornerBracketsC(ctx, pad, len, color, lw = 1.6) {
    const corners = [
      [pad, pad, 1, 1],
      [PAGE_W - pad, pad, -1, 1],
      [pad, PAGE_H - pad, 1, -1],
      [PAGE_W - pad, PAGE_H - pad, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      lineC(ctx, cx, cy, cx + dx * len, cy, color, lw);
      lineC(ctx, cx, cy, cx, cy + dy * len, color, lw);
    }
  }

  function drawSealC(ctx, cx, cyBot, r, outerColor, innerColor, textColor) {
    circleC(ctx, cx, cyBot, r, outerColor, null);
    circleC(ctx, cx, cyBot, r - 5, null, innerColor, 1.4);
    ctx.save();
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 6.2px system-ui, sans-serif";
    ctx.fillText("VERIFIED", cx, PAGE_H - cyBot - 4);
    ctx.font = "700 7.5px system-ui, sans-serif";
    ctx.fillText(String(new Date().getFullYear()), cx, PAGE_H - cyBot + 5);
    ctx.restore();
  }

  function polyC(ctx, pts, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    pts.forEach(([x, yBot], i) => {
      if (i === 0) ctx.moveTo(x, PAGE_H - yBot);
      else ctx.lineTo(x, PAGE_H - yBot);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawThemeBackgroundCanvas(ctx, theme) {
    const p = theme.palette;
    const s = theme.slots;

    // Base paper fill
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    switch (theme.layout) {
      case "classic-frame":
        strokeRectC(ctx, 22, 22, PAGE_W - 44, PAGE_H - 44, p.primary, 4);
        strokeRectC(ctx, 32, 32, PAGE_W - 64, PAGE_H - 64, p.accent, 1.5);
        fillRectC(ctx, 296, 498, 250, 26, p.primary);
        lineC(ctx, 230, 428, 612, 428, p.accent, 1);
        lineC(ctx, 196, 264, 646, 264, p.accent, 1);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        drawSealC(ctx, 421, 108, 27, p.primary, p.accent, p.soft);
        break;

      case "royal-ornate":
        strokeRectC(ctx, 16, 16, PAGE_W - 32, PAGE_H - 32, p.primary, 9);
        strokeRectC(ctx, 30, 30, PAGE_W - 60, PAGE_H - 60, p.accent, 2);
        strokeRectC(ctx, 37, 37, PAGE_W - 74, PAGE_H - 74, p.accent, 0.8);
        drawCornerBracketsC(ctx, 46, 26, p.primary, 1.6);
        fillRectC(ctx, 296, 499, 250, 25, p.primary);
        lineC(ctx, 240, 428, 408, 428, p.accent, 1);
        lineC(ctx, 434, 428, 602, 428, p.accent, 1);
        fillRectC(ctx, 416, 423, 10, 10, p.accent);
        lineC(ctx, 190, 264, 652, 264, p.accent, 1);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        drawSealC(ctx, 421, 108, 29, p.primary, p.accent, p.bg);
        break;

      case "editorial-left":
        strokeRectC(ctx, 24, 24, PAGE_W - 48, PAGE_H - 48, p.soft, 1.5);
        fillRectC(ctx, 24, PAGE_H - 36, PAGE_W - 48, 12, p.accent);
        fillRectC(ctx, 78, 490, 36, 4, p.accent);
        lineC(ctx, 78, 412, 764, 412, p.soft, 1.6);
        lineC(ctx, 78, 264, 640, 264, p.accent, 1.4);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.muted, 1.1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.muted, 1.1);
        break;

      case "sidebar-stripe":
        fillRectC(ctx, 0, 0, 34, PAGE_H, p.primary);
        fillRectC(ctx, 34, 0, 9, PAGE_H, p.accent);
        fillRectC(ctx, 106, 434, 650, 82, p.soft);
        fillRectC(ctx, 106, 434, 5, 82, p.accent);
        lineC(ctx, 106, 258, 756, 258, p.accent, 1.4);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        break;

      case "angled-banner":
        strokeRectC(ctx, 20, 20, PAGE_W - 40, PAGE_H - 40, p.soft, 2);
        polyC(ctx, [[0, PAGE_H], [220, PAGE_H], [0, PAGE_H - 165]], p.primary);
        polyC(ctx, [[0, PAGE_H], [140, PAGE_H], [0, PAGE_H - 105]], p.accent);
        polyC(ctx, [[PAGE_W, 0], [PAGE_W - 220, 0], [PAGE_W, 165]], p.primary);
        polyC(ctx, [[PAGE_W, 0], [PAGE_W - 140, 0], [PAGE_W, 105]], p.accent);
        lineC(ctx, 200, 260, 642, 260, p.accent, 1.5);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        break;

      case "dark-luxury":
        fillRectC(ctx, 24, 24, PAGE_W - 48, PAGE_H - 48, p.soft);
        strokeRectC(ctx, 24, 24, PAGE_W - 48, PAGE_H - 48, p.primary, 2);
        strokeRectC(ctx, 32, 32, PAGE_W - 64, PAGE_H - 64, p.accent, 0.7);
        drawCornerBracketsC(ctx, 42, 22, p.accent, 1.5);
        lineC(ctx, 220, 428, 622, 428, p.accent, 0.9);
        lineC(ctx, 196, 264, 646, 264, p.accent, 1);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.muted, 1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.muted, 1);
        drawSealC(ctx, 421, 106, 28, p.primary, p.bg, p.bg);
        break;

      case "minimal-borderless":
        fillRectC(ctx, 92, 534, 52, 5, p.accent);
        circleC(ctx, PAGE_W - 96, 496, 18, p.soft, p.accent, 1.5);
        lineC(ctx, 92, 412, 750, 412, p.soft, 2);
        lineC(ctx, 92, 264, 520, 264, p.accent, 1.2);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.muted, 1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.muted, 1);
        break;

      case "ribbon-crest":
        fillRectC(ctx, 0, PAGE_H - 132, PAGE_W, 132, p.primary);
        fillRectC(ctx, 0, PAGE_H - 139, PAGE_W, 7, p.accent);
        strokeRectC(ctx, 22, 22, PAGE_W - 44, PAGE_H - 44, p.accent, 1);
        circleC(ctx, 421, PAGE_H - 139, 22, p.accent, p.bg, 3);
        circleC(ctx, 421, PAGE_H - 139, 13, null, p.primary, 1.2);
        circleC(ctx, 421, PAGE_H - 139, 4, p.primary, null);
        lineC(ctx, 196, 254, 646, 254, p.accent, 1.1);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        drawSealC(ctx, 421, 108, 25, p.primary, p.accent, p.soft);
        break;

      case "botanical-ring":
        strokeRectC(ctx, 20, 20, PAGE_W - 40, PAGE_H - 40, p.primary, 3.5);
        strokeRectC(ctx, 30, 30, PAGE_W - 60, PAGE_H - 60, p.accent, 1);
        for (const [dx, dy] of [[46, 46], [PAGE_W - 46, 46], [46, PAGE_H - 46], [PAGE_W - 46, PAGE_H - 46]]) {
          circleC(ctx, dx, dy, 8, null, p.primary, 1);
          circleC(ctx, dx, dy, 2.8, p.accent, null);
        }
        lineC(ctx, 286, 428, 556, 428, p.accent, 1);
        lineC(ctx, 196, 264, 646, 264, p.accent, 1);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.muted, 1.1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.muted, 1.1);
        drawSealC(ctx, 421, 108, 28, p.primary, p.accent, p.bg);
        break;

      case "split-panel":
        fillRectC(ctx, 0, 0, 232, PAGE_H, p.primary);
        fillRectC(ctx, 232, 0, 8, PAGE_H, p.accent);
        strokeRectC(ctx, 20, 20, 192, PAGE_H - 40, p.accent, 1);
        circleC(ctx, 116, 430, 44, p.bg, p.accent, 2.5);
        circleC(ctx, 116, 430, 34, null, p.primary, 1.2);
        polyC(ctx, [[116, 452], [134, 430], [116, 408], [98, 430]], p.accent);
        circleC(ctx, 116, 430, 6, p.primary, null);
        lineC(ctx, 56, 330, 176, 330, p.accent, 1.2);
        lineC(ctx, 266, 426, 780, 426, p.soft, 1.5);
        lineC(ctx, 266, 264, 740, 264, p.accent, 1.4);
        lineC(ctx, s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        lineC(ctx, s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        drawSealC(ctx, 116, 240, 28, p.accent, p.primary, p.primary);
        break;
    }
  }

  /* ------------------------------------------------------------------ *
   *  PDF-Lib Vector Background Renderer (exact 1:1 parity with Canvas)
   * ------------------------------------------------------------------ */

  async function drawThemeBackgroundPdf(page, theme, PDFLib) {
    const { rgb, StandardFonts } = PDFLib;
    const p = theme.palette;
    const s = theme.slots;
    const c = (hex) => {
      const { r, g, b } = hexRgb(hex);
      return rgb(r, g, b);
    };

    const rect = (x, y, w, h, color) => page.drawRectangle({ x, y, width: w, height: h, color: c(color) });
    const frame = (x, y, w, h, color, bw) =>
      page.drawRectangle({ x, y, width: w, height: h, borderColor: c(color), borderWidth: bw });
    const ln = (x1, y1, x2, y2, color, t) =>
      page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, color: c(color), thickness: t });
    const circ = (x, y, r, fill, border, bw = 1) =>
      page.drawCircle({
        x,
        y,
        size: r,
        color: fill ? c(fill) : undefined,
        borderColor: border ? c(border) : undefined,
        borderWidth: border ? bw : undefined,
      });

    const brackets = (pad, len, color, t = 1.6) => {
      const corners = [
        [pad, pad, 1, 1],
        [PAGE_W - pad, pad, -1, 1],
        [pad, PAGE_H - pad, 1, -1],
        [PAGE_W - pad, PAGE_H - pad, -1, -1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        ln(cx, cy, cx + dx * len, cy, color, t);
        ln(cx, cy, cx, cy + dy * len, color, t);
      }
    };

    const sansBold = await page.doc.embedFont(StandardFonts.HelveticaBold);
    const seal = (cx, cy, r, outer, inner, txt) => {
      circ(cx, cy, r, outer, null);
      circ(cx, cy, r - 5, null, inner, 1.4);
      const t1 = "VERIFIED";
      page.drawText(t1, { x: cx - sansBold.widthOfTextAtSize(t1, 6.2) / 2, y: cy + 2, size: 6.2, font: sansBold, color: c(txt) });
      const t2 = String(new Date().getFullYear());
      page.drawText(t2, { x: cx - sansBold.widthOfTextAtSize(t2, 7.5) / 2, y: cy - 8, size: 7.5, font: sansBold, color: c(txt) });
    };

    const drawSvgPoly = (pts, color) => {
      // pdf-lib supports drawSvgPath with top-left Y=0!
      const d = pts.map(([x, yBot], i) => `${i === 0 ? "M" : "L"} ${x} ${PAGE_H - yBot}`).join(" ") + " Z";
      page.drawSvgPath(d, { x: 0, y: PAGE_H, color: c(color) });
    };

    rect(0, 0, PAGE_W, PAGE_H, p.bg);

    switch (theme.layout) {
      case "classic-frame":
        frame(22, 22, PAGE_W - 44, PAGE_H - 44, p.primary, 4);
        frame(32, 32, PAGE_W - 64, PAGE_H - 64, p.accent, 1.5);
        rect(296, 498, 250, 26, p.primary);
        ln(230, 428, 612, 428, p.accent, 1);
        ln(196, 264, 646, 264, p.accent, 1);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        seal(421, 108, 27, p.primary, p.accent, p.soft);
        break;

      case "royal-ornate":
        frame(16, 16, PAGE_W - 32, PAGE_H - 32, p.primary, 9);
        frame(30, 30, PAGE_W - 60, PAGE_H - 60, p.accent, 2);
        frame(37, 37, PAGE_W - 74, PAGE_H - 74, p.accent, 0.8);
        brackets(46, 26, p.primary, 1.6);
        rect(296, 499, 250, 25, p.primary);
        ln(240, 428, 408, 428, p.accent, 1);
        ln(434, 428, 602, 428, p.accent, 1);
        rect(416, 423, 10, 10, p.accent);
        ln(190, 264, 652, 264, p.accent, 1);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        seal(421, 108, 29, p.primary, p.accent, p.bg);
        break;

      case "editorial-left":
        frame(24, 24, PAGE_W - 48, PAGE_H - 48, p.soft, 1.5);
        rect(24, PAGE_H - 36, PAGE_W - 48, 12, p.accent);
        rect(78, 490, 36, 4, p.accent);
        ln(78, 412, 764, 412, p.soft, 1.6);
        ln(78, 264, 640, 264, p.accent, 1.4);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.muted, 1.1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.muted, 1.1);
        break;

      case "sidebar-stripe":
        rect(0, 0, 34, PAGE_H, p.primary);
        rect(34, 0, 9, PAGE_H, p.accent);
        rect(106, 434, 650, 82, p.soft);
        rect(106, 434, 5, 82, p.accent);
        ln(106, 258, 756, 258, p.accent, 1.4);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        break;

      case "angled-banner":
        frame(20, 20, PAGE_W - 40, PAGE_H - 40, p.soft, 2);
        drawSvgPoly([[0, PAGE_H], [220, PAGE_H], [0, PAGE_H - 165]], p.primary);
        drawSvgPoly([[0, PAGE_H], [140, PAGE_H], [0, PAGE_H - 105]], p.accent);
        drawSvgPoly([[PAGE_W, 0], [PAGE_W - 220, 0], [PAGE_W, 165]], p.primary);
        drawSvgPoly([[PAGE_W, 0], [PAGE_W - 140, 0], [PAGE_W, 105]], p.accent);
        ln(200, 260, 642, 260, p.accent, 1.5);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        break;

      case "dark-luxury":
        page.drawRectangle({
          x: 24,
          y: 24,
          width: PAGE_W - 48,
          height: PAGE_H - 48,
          color: c(p.soft),
          borderColor: c(p.primary),
          borderWidth: 2,
        });
        frame(32, 32, PAGE_W - 64, PAGE_H - 64, p.accent, 0.7);
        brackets(42, 22, p.accent, 1.5);
        ln(220, 428, 622, 428, p.accent, 0.9);
        ln(196, 264, 646, 264, p.accent, 1);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.muted, 1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.muted, 1);
        seal(421, 106, 28, p.primary, p.bg, p.bg);
        break;

      case "minimal-borderless":
        rect(92, 534, 52, 5, p.accent);
        circ(PAGE_W - 96, 496, 18, p.soft, p.accent, 1.5);
        ln(92, 412, 750, 412, p.soft, 2);
        ln(92, 264, 520, 264, p.accent, 1.2);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.muted, 1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.muted, 1);
        break;

      case "ribbon-crest":
        rect(0, PAGE_H - 132, PAGE_W, 132, p.primary);
        rect(0, PAGE_H - 139, PAGE_W, 7, p.accent);
        frame(22, 22, PAGE_W - 44, PAGE_H - 44, p.accent, 1);
        circ(421, PAGE_H - 139, 22, p.accent, p.bg, 3);
        circ(421, PAGE_H - 139, 13, null, p.primary, 1.2);
        circ(421, PAGE_H - 139, 4, p.primary, null);
        ln(196, 254, 646, 254, p.accent, 1.1);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        seal(421, 108, 25, p.primary, p.accent, p.soft);
        break;

      case "botanical-ring":
        frame(20, 20, PAGE_W - 40, PAGE_H - 40, p.primary, 3.5);
        frame(30, 30, PAGE_W - 60, PAGE_H - 60, p.accent, 1);
        for (const [dx, dy] of [[46, 46], [PAGE_W - 46, 46], [46, PAGE_H - 46], [PAGE_W - 46, PAGE_H - 46]]) {
          circ(dx, dy, 8, null, p.primary, 1);
          circ(dx, dy, 2.8, p.accent, null);
        }
        ln(286, 428, 556, 428, p.accent, 1);
        ln(196, 264, 646, 264, p.accent, 1);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.muted, 1.1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.muted, 1.1);
        seal(421, 108, 28, p.primary, p.accent, p.bg);
        break;

      case "split-panel":
        rect(0, 0, 232, PAGE_H, p.primary);
        rect(232, 0, 8, PAGE_H, p.accent);
        frame(20, 20, 192, PAGE_H - 40, p.accent, 1);
        circ(116, 430, 44, p.bg, p.accent, 2.5);
        circ(116, 430, 34, null, p.primary, 1.2);
        drawSvgPoly([[116, 452], [134, 430], [116, 408], [98, 430]], p.accent);
        circ(116, 430, 6, p.primary, null);
        ln(56, 330, 176, 330, p.accent, 1.2);
        ln(266, 426, 780, 426, p.soft, 1.5);
        ln(266, 264, 740, 264, p.accent, 1.4);
        ln(s.sigX1, s.sigY, s.sigX1 + s.sigW, s.sigY, p.primary, 1.1);
        ln(s.sigX2, s.sigY, s.sigX2 + s.sigW, s.sigY, p.primary, 1.1);
        seal(116, 240, 28, p.accent, p.primary, p.primary);
        break;
    }
  }

  /* ------------------------------------------------------------------ *
   *  Lightweight SVG Mini-Thumbnail Renderer (for 102 gallery cards)
   * ------------------------------------------------------------------ */

  function createThemeThumbSvg(theme) {
    const NS = "http://www.w3.org/2000/svg";
    const p = theme.palette;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 84 60");
    svg.setAttribute("aria-hidden", "true");

    const add = (tag, attrs) => {
      const node = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      svg.append(node);
    };

    add("rect", { width: 84, height: 60, fill: p.bg });

    switch (theme.layout) {
      case "classic-frame":
        add("rect", { x: 2.5, y: 2.5, width: 79, height: 55, fill: "none", stroke: p.primary, "stroke-width": 1.6 });
        add("rect", { x: 4.5, y: 4.5, width: 75, height: 51, fill: "none", stroke: p.accent, "stroke-width": 0.8 });
        add("rect", { x: 29, y: 9, width: 26, height: 4.5, fill: p.primary });
        add("rect", { x: 18, y: 18, width: 48, height: 3.8, fill: p.ink, opacity: 0.85 });
        add("rect", { x: 22, y: 29, width: 40, height: 3.5, fill: p.ink, opacity: 0.72 });
        add("line", { x1: 20, y1: 35, x2: 64, y2: 35, stroke: p.accent, "stroke-width": 0.9 });
        add("circle", { cx: 42, cy: 48, r: 4.2, fill: p.primary, stroke: p.accent, "stroke-width": 0.8 });
        break;
      case "royal-ornate":
        add("rect", { x: 2, y: 2, width: 80, height: 56, fill: "none", stroke: p.primary, "stroke-width": 2.6 });
        add("rect", { x: 5.5, y: 5.5, width: 73, height: 49, fill: "none", stroke: p.accent, "stroke-width": 1 });
        add("rect", { x: 29, y: 9, width: 26, height: 4.5, fill: p.primary });
        add("rect", { x: 16, y: 18, width: 52, height: 3.8, fill: p.ink, opacity: 0.88 });
        add("rect", { x: 22, y: 29, width: 40, height: 3.5, fill: p.ink, opacity: 0.72 });
        add("line", { x1: 19, y1: 35, x2: 65, y2: 35, stroke: p.accent, "stroke-width": 1 });
        add("circle", { cx: 42, cy: 48, r: 4.8, fill: p.primary, stroke: p.accent, "stroke-width": 0.9 });
        break;
      case "editorial-left":
        add("rect", { x: 3, y: 3, width: 78, height: 54, fill: "none", stroke: p.soft, "stroke-width": 1 });
        add("rect", { x: 3, y: 3, width: 78, height: 3.5, fill: p.accent });
        add("rect", { x: 9, y: 15, width: 46, height: 4, fill: p.ink, opacity: 0.85 });
        add("rect", { x: 9, y: 27, width: 34, height: 3.5, fill: p.ink, opacity: 0.65 });
        add("line", { x1: 9, y1: 34, x2: 62, y2: 34, stroke: p.accent, "stroke-width": 1.1 });
        add("line", { x1: 9, y1: 49, x2: 30, y2: 49, stroke: p.muted, "stroke-width": 0.9 });
        add("line", { x1: 42, y1: 49, x2: 63, y2: 49, stroke: p.muted, "stroke-width": 0.9 });
        break;
      case "sidebar-stripe":
        add("rect", { x: 0, y: 0, width: 7, height: 60, fill: p.primary });
        add("rect", { x: 7, y: 0, width: 2.2, height: 60, fill: p.accent });
        add("rect", { x: 13, y: 8, width: 63, height: 10, fill: p.soft });
        add("rect", { x: 13, y: 8, width: 2, height: 10, fill: p.accent });
        add("rect", { x: 13, y: 28, width: 40, height: 3.8, fill: p.ink, opacity: 0.8 });
        add("line", { x1: 13, y1: 35, x2: 72, y2: 35, stroke: p.accent, "stroke-width": 1 });
        break;
      case "angled-banner":
        add("polygon", { points: "0,0 24,0 0,18", fill: p.primary });
        add("polygon", { points: "0,0 14,0 0,11", fill: p.accent });
        add("polygon", { points: "84,60 60,60 84,42", fill: p.primary });
        add("polygon", { points: "84,60 70,60 84,49", fill: p.accent });
        add("rect", { x: 18, y: 17, width: 48, height: 3.8, fill: p.ink, opacity: 0.85 });
        add("rect", { x: 22, y: 29, width: 40, height: 3.6, fill: p.ink, opacity: 0.72 });
        add("line", { x1: 20, y1: 35, x2: 64, y2: 35, stroke: p.accent, "stroke-width": 1.1 });
        break;
      case "dark-luxury":
        add("rect", { x: 3.5, y: 3.5, width: 77, height: 53, fill: p.soft, stroke: p.primary, "stroke-width": 1.2 });
        add("rect", { x: 24, y: 11, width: 36, height: 2.2, fill: p.primary, opacity: 0.9 });
        add("rect", { x: 16, y: 17, width: 52, height: 3.8, fill: p.ink, opacity: 0.92 });
        add("rect", { x: 22, y: 29, width: 40, height: 3.5, fill: p.ink, opacity: 0.82 });
        add("line", { x1: 20, y1: 35, x2: 64, y2: 35, stroke: p.accent, "stroke-width": 0.9 });
        add("circle", { cx: 42, cy: 48, r: 4.3, fill: p.primary });
        break;
      case "minimal-borderless":
        add("rect", { x: 9, y: 8, width: 14, height: 2.5, fill: p.accent });
        add("circle", { cx: 72, cy: 11, r: 3.8, fill: p.soft, stroke: p.accent, "stroke-width": 0.8 });
        add("rect", { x: 9, y: 16, width: 44, height: 3.8, fill: p.ink, opacity: 0.85 });
        add("rect", { x: 9, y: 28, width: 34, height: 3.5, fill: p.ink, opacity: 0.65 });
        add("line", { x1: 9, y1: 35, x2: 52, y2: 35, stroke: p.accent, "stroke-width": 1 });
        break;
      case "ribbon-crest":
        add("rect", { x: 0, y: 0, width: 84, height: 13, fill: p.primary });
        add("rect", { x: 0, y: 13, width: 84, height: 2, fill: p.accent });
        add("circle", { cx: 42, cy: 14, r: 4.5, fill: p.accent, stroke: p.bg, "stroke-width": 1 });
        add("rect", { x: 20, y: 29, width: 44, height: 3.6, fill: p.ink, opacity: 0.8 });
        add("line", { x1: 18, y1: 35, x2: 66, y2: 35, stroke: p.accent, "stroke-width": 1 });
        add("circle", { cx: 42, cy: 48, r: 3.8, fill: p.primary, stroke: p.accent, "stroke-width": 0.8 });
        break;
      case "botanical-ring":
        add("rect", { x: 2.5, y: 2.5, width: 79, height: 55, fill: "none", stroke: p.primary, "stroke-width": 1.6 });
        add("rect", { x: 5, y: 5, width: 74, height: 50, fill: "none", stroke: p.accent, "stroke-width": 0.8 });
        for (const [cx, cy] of [[8, 8], [76, 8], [8, 52], [76, 52]]) {
          add("circle", { cx, cy, r: 1.5, fill: p.accent });
        }
        add("rect", { x: 18, y: 16, width: 48, height: 3.8, fill: p.ink, opacity: 0.85 });
        add("rect", { x: 24, y: 29, width: 36, height: 3.5, fill: p.ink, opacity: 0.7 });
        add("line", { x1: 22, y1: 35, x2: 62, y2: 35, stroke: p.accent, "stroke-width": 0.9 });
        add("circle", { cx: 42, cy: 48, r: 4.2, fill: p.primary, stroke: p.accent, "stroke-width": 0.8 });
        break;
      case "split-panel":
        add("rect", { x: 0, y: 0, width: 24, height: 60, fill: p.primary });
        add("rect", { x: 24, y: 0, width: 2, height: 60, fill: p.accent });
        add("circle", { cx: 12, cy: 18, r: 5.5, fill: p.bg, stroke: p.accent, "stroke-width": 0.9 });
        add("circle", { cx: 12, cy: 36, r: 3.8, fill: p.accent });
        add("rect", { x: 30, y: 15, width: 44, height: 3.8, fill: p.ink, opacity: 0.85 });
        add("rect", { x: 30, y: 28, width: 36, height: 3.5, fill: p.ink, opacity: 0.7 });
        add("line", { x1: 30, y1: 35, x2: 74, y2: 35, stroke: p.accent, "stroke-width": 1 });
        break;
    }
    return svg;
  }

  /* ------------------------------------------------------------------ *
   *  Initial Editable Elements Array for Any Theme (Canva-like objects)
   * ------------------------------------------------------------------ */

  function createElementsForTheme(theme, recipientName = "Priya Sharma") {
    const p = theme.palette;
    const s = theme.slots;
    const d = CATEGORY_DEFAULTS[theme.category] || CATEGORY_DEFAULTS.academic;
    const serial = String(Math.floor(1000 + Math.random() * 8999));
    const certId = `${d.prefix}-2026-${serial}`;
    const subInk = p.dark ? p.muted : p.muted;
    const bodyInk = p.dark ? "#e2e8f0" : p.ink;
    const orgColor =
      theme.layout === "classic-frame" || theme.layout === "royal-ornate"
        ? p.dark ? p.bg : p.accent === "#c59d43" ? "#f2d68b" : "#ffffff"
        : theme.layout === "ribbon-crest"
          ? "#ffffff"
          : p.primary;

    return [
      {
        id: "el-org",
        type: "text",
        role: "org",
        label: "Organization",
        text: d.org,
        x: s.split ? 266 : s.center ? 221 : s.nameX,
        y: s.orgY,
        w: s.split ? 460 : s.center ? 400 : 420,
        fontSize: theme.layout === "classic-frame" || theme.layout === "royal-ornate" ? 9.5 : 11,
        font: "sansBold",
        color: orgColor,
        align: s.center ? "center" : "left",
        opacity: 1,
      },
      {
        id: "el-title",
        type: "text",
        role: "title",
        label: "Certificate Title",
        text: d.title,
        x: s.split ? 266 : s.center ? 96 : s.nameX,
        y: s.titleY,
        w: s.split ? 516 : s.center ? 650 : 660,
        fontSize: theme.layout === "ribbon-crest" ? 26 : 29,
        font: theme.layout === "royal-ornate" || theme.layout === "botanical-ring" || theme.layout === "classic-frame" ? "serifBold" : "sansBold",
        color: theme.layout === "ribbon-crest" ? "#ffffff" : p.ink,
        align: s.center ? "center" : "left",
        opacity: 1,
      },
      {
        id: "el-lead",
        type: "text",
        role: "lead",
        label: "Intro Line",
        text: d.lead,
        x: s.nameX,
        y: s.leadY,
        w: s.nameW,
        fontSize: 14.5,
        font: "serifItalic",
        color: subInk,
        align: s.align,
        opacity: 1,
      },
      {
        id: "el-recipient",
        type: "text",
        role: "recipient",
        label: "Recipient Name",
        text: recipientName,
        x: s.nameX,
        y: s.nameY,
        w: s.nameW,
        fontSize: 52,
        font: s.font,
        color: s.nameColor,
        align: s.align,
        opacity: 1,
      },
      {
        id: "el-desc",
        type: "text",
        role: "desc",
        label: "Description",
        text: d.desc,
        x: s.split ? 266 : s.center ? 131 : s.nameX,
        y: s.descY,
        w: s.split ? 490 : s.center ? 580 : 600,
        fontSize: 12.5,
        font: "sans",
        color: bodyInk,
        align: s.center ? "center" : "left",
        opacity: 0.92,
      },
      {
        id: "el-date",
        type: "text",
        role: "date",
        label: "Issue Date",
        text: formatToday(),
        x: s.split ? 36 : s.center ? 221 : s.nameX,
        y: s.split ? 148 : s.dateY,
        w: s.split ? 160 : s.center ? 400 : 320,
        fontSize: 11,
        font: s.split ? "sansBold" : "serifItalic",
        color: s.split ? "#ffffff" : p.primary,
        align: s.split ? "center" : s.center ? "center" : "left",
        opacity: 0.95,
      },
      {
        id: "el-certid",
        type: "text",
        role: "certId",
        label: "Certificate ID",
        text: `ID: ${certId}`,
        x: s.idAlign === "right" ? s.idX - 180 : s.idAlign === "center" ? s.idX - 110 : s.idX,
        y: s.idY,
        w: s.idAlign === "right" ? 180 : 220,
        fontSize: 8.8,
        font: "sans",
        color: s.split ? p.soft : subInk,
        align: s.idAlign,
        opacity: 0.9,
      },
      {
        id: "el-sig1-name",
        type: "text",
        role: "sig1Name",
        label: "Signatory 1",
        text: d.sig1Name,
        x: s.sigX1,
        y: s.sigY - 22,
        w: s.sigW,
        fontSize: 11.5,
        font: "sansBold",
        color: p.ink,
        align: s.center ? "center" : "left",
        opacity: 1,
      },
      {
        id: "el-sig1-role",
        type: "text",
        role: "sig1Role",
        label: "Role 1",
        text: d.sig1Role,
        x: s.sigX1,
        y: s.sigY - 36,
        w: s.sigW,
        fontSize: 9.2,
        font: "sans",
        color: subInk,
        align: s.center ? "center" : "left",
        opacity: 1,
      },
      {
        id: "el-sig2-name",
        type: "text",
        role: "sig2Name",
        label: "Signatory 2",
        text: d.sig2Name,
        x: s.sigX2,
        y: s.sigY - 22,
        w: s.sigW,
        fontSize: 11.5,
        font: "sansBold",
        color: p.ink,
        align: s.center ? "center" : "left",
        opacity: 1,
      },
      {
        id: "el-sig2-role",
        type: "text",
        role: "sig2Role",
        label: "Role 2",
        text: d.sig2Role,
        x: s.sigX2,
        y: s.sigY - 36,
        w: s.sigW,
        fontSize: 9.2,
        font: "sans",
        color: subInk,
        align: s.center ? "center" : "left",
        opacity: 1,
      },
    ];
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
        opacity: 0.18,
        rotate: degrees(24),
      });
    });
  }

  window.CertThemes = {
    PAGE_W,
    PAGE_H,
    CATEGORIES,
    CATEGORY_DEFAULTS,
    THEMES,
    formatToday,
    getThemeById,
    getCategoryLabel,
    drawThemeBackgroundCanvas,
    drawThemeBackgroundPdf,
    createThemeThumbSvg,
    createElementsForTheme,
    drawProWatermarkPdf,
  };
})();

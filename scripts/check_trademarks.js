#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

// Protected trademarks, real institutions, and competitor brand names
// that should not appear in built-in theme names or user-facing UI copy.
const BLOCKED_TERMS = [
  /\bolympic(s)?\b/i,
  /\bparalympic(s)?\b/i,
  /\bivy league\b/i,
  /\boxford\b/i,
  /\bharvard\b/i,
  /\bstanford\b/i,
  /\bcambridge\b/i,
  /\byale\b/i,
  /\bcanva\b/i,
  /\badobe\b/i,
  /\bfigma\b/i,
  /\bphotoshop\b/i,
  /\bfifa\b/i,
  /\buefa\b/i,
  /\bwimbledon\b/i,
  /\bnike\b/i,
  /\badidas\b/i,
  /\bdisney\b/i,
  /\bcoding bachelors\b/i,
  /\bcbcert\.pdf\b/i,
];

const FILES_TO_SCAN = ["themes.js", "index.html", "app.js", "editor.js", "README.md"];

let issues = 0;
for (const file of FILES_TO_SCAN) {
  const fullPath = path.join(__dirname, "..", file);
  if (!fs.existsSync(fullPath)) continue;
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const pattern of BLOCKED_TERMS) {
      if (pattern.test(line)) {
        console.error(`[TRADEMARK CHECK] ${file}:${idx + 1} matched ${pattern}: ${line.trim()}`);
        issues += 1;
      }
    }
  });
}

if (issues > 0) {
  console.error(`\nFound ${issues} potential trademark/brand issue(s).`);
  process.exit(1);
}

console.log(`Trademark/brand hygiene check passed (${FILES_TO_SCAN.length} files scanned).`);

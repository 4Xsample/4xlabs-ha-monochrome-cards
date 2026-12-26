#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function extractSectionByHeader(changelogText, headerRe) {
  const match = headerRe.exec(changelogText);
  if (!match) return "";
  const afterHeaderIdx = changelogText.indexOf("\n", match.index);
  if (afterHeaderIdx === -1) return "";
  const rest = changelogText.slice(afterHeaderIdx + 1);
  const nextHeading = /^##\s+/m.exec(rest);
  const section = nextHeading ? rest.slice(0, nextHeading.index) : rest;
  return section.trim();
}

export function extractReleaseNotes(changelogText, tagOrVersion) {
  const clean = String(tagOrVersion || "").trim().replace(/^v/i, "");
  if (!clean) return "";
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const exact = extractSectionByHeader(changelogText, new RegExp(`^##\\s+\\[?v?${escaped}\\]?(?:\\s|$)`, "m"));
  if (exact) return exact;
  if (clean.includes("-")) {
    return extractSectionByHeader(changelogText, /^##\s+\[?Unreleased\]?(?:\s|$)/im);
  }
  return "";
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const version = process.argv[2];
  const changelogPath = process.argv[3] || path.join(ROOT, "CHANGELOG.md");
  if (!version) {
    console.error("Usage: node scripts/extract-release-notes.mjs <vX.Y.Z> [CHANGELOG.md]");
    process.exit(1);
  }
  const content = fs.readFileSync(changelogPath, "utf8");
  const notes = extractReleaseNotes(content, version);
  if (!notes) {
    console.error(`No changelog section found for ${version} in ${changelogPath}`);
    process.exit(2);
  }
  process.stdout.write(`${notes}\n`);
}

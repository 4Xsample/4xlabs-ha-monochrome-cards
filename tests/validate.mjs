#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// 1. Validate hacs.json and built bundle
const hacs = JSON.parse(fs.readFileSync(path.join(ROOT, "hacs.json"), "utf8"));
assert.equal(hacs.filename, "4xlabs-monochrome-cards.js");
const distPath = path.join(ROOT, "dist", hacs.filename);
assert.ok(fs.existsSync(distPath), `Missing built bundle: ${distPath}`);

// Import built bundle in Node with minimal HTMLElement stub to verify ESM syntax and exports
if (typeof globalThis.HTMLElement === "undefined") {
  globalThis.HTMLElement = class {};
}
const bundleMod = await import(`file://${distPath}`);
for (const sym of ["McPanelCard", "McFrameCard", "McPanelCardEditor", "McFrameCardEditor", "CARD_VERSION"]) {
  assert.ok(bundleMod[sym], `Missing export in bundle: ${sym}`);
}
assert.equal(bundleMod.McPanelCard.getStubConfig().archetype, "ordnance");
assert.equal(bundleMod.McFrameCard.getStubConfig().frame_style, "stepped");

// 2. Verify zero hardcoded CSS hex/rgb colors inside card rendering files
for (const rel of ["src/cards/mc-panel-card.js", "src/cards/mc-frame-card.js", "src/core/graphics.js"]) {
  const txt = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(txt), `Hardcoded hex color found in ${rel}`);
  assert.ok(!/rgba?\(/.test(txt), `Hardcoded rgb/rgba color found in ${rel}`);
}

// 3. Public-safe hygiene + relative link validation across all repo text files
const walk = (dir) => {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "node_modules" || ent.name === ".artifacts") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
};

const files = walk(ROOT);
const privacyPats = [/192\.168\./, /\b(homeassistant|git|nextcloud|plex|proxmox)\.4xsample\.cat/i, /\/home\/rossell_j/i, /glpat-/i];
let linksChecked = 0;

for (const file of files) {
  if (!/\.(md|js|mjs|json|yml|yaml)$/i.test(file)) continue;
  if (path.relative(ROOT, file) === "tests/validate.mjs") continue;
  const txt = fs.readFileSync(file, "utf8");
  for (const pat of privacyPats) {
    assert.ok(!pat.test(txt), `Public-safe violation (${pat}) in ${path.relative(ROOT, file)}`);
  }
  if (file.endsWith(".md")) {
    for (const m of txt.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
      const href = m[1];
      if (href.startsWith("http://") || href.startsWith("https://") || href.startsWith("#")) continue;
      const target = href.split("#")[0];
      if (!target) continue;
      assert.ok(fs.existsSync(path.resolve(path.dirname(file), target)), `Broken link in ${path.relative(ROOT, file)}: ${href}`);
      linksChecked += 1;
    }
  }
}

console.log(`OK: bundle valid, 0 hardcoded card colors, ${linksChecked} markdown links verified, public-safe clean.`);

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import { getAvailableLanguages, resolveLanguage, t } from "../src/core/i18n.js";
import {
  evaluateAlertCondition,
  evaluateRule,
  evaluateRules,
  readEntityDisplay,
  resolveGenericStatus,
} from "../src/core/rules.js";
import { extractReleaseNotes } from "../scripts/extract-release-notes.mjs";
import {
  buildDataMatrixBits,
  buildLiveTelemetryBytes,
  escapeHtml,
  getRotatingHexWindow,
  resolveFlags,
  resolveMetric,
  resolveStatus,
  toHexByte,
  xorChecksum,
} from "../src/core/telemetry.js";
import {
  CODE128_PATTERNS,
  encodeCode128B,
  generateBarcodeSvg,
  generateDataMatrixSvg,
  generateSignatureSvg,
  generateThermalTicksHtml,
  getChamferPolygons,
  selectBarcodePayload,
} from "../src/core/graphics.js";

test("toHexByte clamps and formats uppercase 2-digit hex", () => {
  assert.equal(toHexByte(0), "00");
  assert.equal(toHexByte(15), "0F");
  assert.equal(toHexByte(104), "68");
  assert.equal(toHexByte(300), "FF");
  assert.equal(toHexByte(-12), "00");
  assert.equal(toHexByte(NaN), "00");
});

test("xorChecksum is deterministic and changes with telemetry", () => {
  const a = xorChecksum(["0A", "1B", "2C", "3D"]);
  const b = xorChecksum(["0A", "1B", "2C", "3E"]);
  assert.equal(a.length, 2);
  assert.notEqual(a, b);
});

test("escapeHtml sanitizes dangerous characters", () => {
  assert.equal(escapeHtml(`<img src="x" onerror='y'>&`), "&lt;img src=&quot;x&quot; onerror=&#39;y&#39;&gt;&amp;");
});

test("resolveMetric handles numeric ranges, secondary entity, and alerts", () => {
  const hass = {
    states: {
      "sensor.node_cpu": { state: "42.4", attributes: { unit_of_measurement: "%" } },
      "sensor.node_temp": { state: "84.2", attributes: { unit_of_measurement: "°C" } },
      "sensor.node_hdd": { state: "86.0", attributes: { unit_of_measurement: "%" } },
      "sensor.missing": { state: "unavailable", attributes: {} },
    },
  };

  const cpu = resolveMetric(hass, {
    code: "CPU.01",
    label: "CPU",
    jp: "演算",
    entity: "sensor.node_cpu",
    secondary_entity: "sensor.node_temp",
    secondary_alert_above: 80,
  });
  assert.equal(cpu.formatted, "42%");
  assert.equal(cpu.secondaryText, "84°C");
  assert.equal(cpu.isAlert, true);
  assert.equal(cpu.hexByte, "2A");

  const hdd = resolveMetric(hass, { label: "HDD", entity: "sensor.node_hdd", alert_above: 80 });
  assert.equal(hdd.isAlert, true);

  const missing = resolveMetric(hass, { label: "OFF", entity: "sensor.missing" });
  assert.equal(missing.formatted, "—");
  assert.equal(missing.hasNumeric, false);
});

test("resolveStatus prioritizes offline > active > locked > nominal", () => {
  const base = {
    status_entity: "binary_sensor.node_lwt",
    lock_entity: "switch.node_lock",
    activity_entity: "select.node_app",
    alert_entity: "sensor.node_reboot",
  };

  const gaming = resolveStatus({
    states: {
      "binary_sensor.node_lwt": { state: "on" },
      "switch.node_lock": { state: "off" },
      "select.node_app": { state: "Simulation" },
      "sensor.node_reboot": { state: "ok", attributes: { needs_restart: true } },
    },
  }, base);
  assert.equal(gaming.online, true);
  assert.equal(gaming.active, true);
  assert.equal(gaming.alertActive, true);
  assert.equal(gaming.label, "SIMULATION");

  const offline = resolveStatus({
    states: { "binary_sensor.node_lwt": { state: "off" } },
  }, base);
  assert.equal(offline.online, false);
  assert.equal(offline.label, "OFFLINE");
});

test("buildLiveTelemetryBytes and buildDataMatrixBits produce valid structures", () => {
  const metrics = [
    { numeric: 35, pct: 35, secondaryNumeric: 52 },
    { numeric: 68, pct: 68, secondaryNumeric: 61 },
  ];
  const flags = resolveFlags({ states: { "switch.svc_a": { state: "on" }, "switch.svc_b": { state: "off" } } }, [
    { label: "K3S", entity: "switch.svc_a" },
    { label: "OLM", entity: "switch.svc_b" },
  ]);
  const status = { online: true, locked: false, active: false, alertActive: false };

  const tele = buildLiveTelemetryBytes({ metrics, flags, heroNumeric: 120, status });
  assert.equal(tele.bytes.length, 16);
  assert.match(tele.checksum, /^[0-9A-F]{2}$/);

  const bits = buildDataMatrixBits({ metrics, flags, status, heroNumeric: 120 });
  assert.equal(bits.length, 36);
  // Solid left column and bottom row finder pattern
  for (let r = 0; r < 6; r++) assert.equal(bits[r * 6], 1);
  for (let c = 0; c < 6; c++) assert.equal(bits[30 + c], 1);
});

test("graphics generators produce clean monochrome SVG/CSS without hardcoded colors", () => {
  for (const style of ["oct", "asym", "asym-rev", "step", "rect"]) {
    const poly = getChamferPolygons(style, 14);
    assert.ok(poly.borderWidth);
  }
  const bc = generateBarcodeSvg(380, 20);
  assert.ok(bc.includes("<svg") && bc.includes('fill="currentColor"'));
  assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(bc));

  const dm = generateDataMatrixSvg(Array(36).fill(1), 30);
  assert.ok(dm.includes("<svg") && dm.includes('fill="currentColor"'));

  const ticks = generateThermalTicksHtml(50, 16);
  assert.equal((ticks.match(/class="mc-tick on"/g) || []).length, 8);

  const sig = generateSignatureSvg(64);
  assert.ok(sig.includes('fill="currentColor"'));
});

test("Code 128B table and SVG round-trip decode cleanly for all width tiers", () => {
  assert.equal(CODE128_PATTERNS.length, 107);
  for (let i = 0; i < 106; i++) {
    const digits = [...CODE128_PATTERNS[i]].map(Number);
    assert.equal(digits.reduce((a, b) => a + b, 0), 11, `Pattern ${i} must sum to 11`);
    const barSum = digits[0] + digits[2] + digits[4];
    assert.equal(barSum % 2, 0, `Pattern ${i} bar sum must be even`);
  }
  assert.equal([...CODE128_PATTERNS[106]].map(Number).reduce((a, b) => a + b, 0), 13);

  assert.equal(selectBarcodePayload(200), "4Xlabs_");
  assert.equal(selectBarcodePayload(280), "4Xsample");
  assert.equal(selectBarcodePayload(400), "4Xsample.cat");

  // Full round-trip decode from generated SVG rects back to ASCII + checksum validation
  const patToCode = new Map(CODE128_PATTERNS.map((p, idx) => [p, idx]));
  for (const width of [200, 280, 400]) {
    const expected = selectBarcodePayload(width);
    const svg = generateBarcodeSvg(width, 22);
    const bars = [...svg.matchAll(/x="(\d+)" y="0" width="(\d+)"/g)].map((m) => ({
      x: Number(m[1]),
      w: Number(m[2]),
    }));
    // Quiet zone starts at x=2 (card padding supplies outer scanner quiet zone)
    assert.equal(bars[0].x, 2);
    // Reconstruct bar/space module widths
    const runs = [];
    for (let i = 0; i < bars.length; i++) {
      runs.push(bars[i].w);
      if (i + 1 < bars.length) {
        runs.push(bars[i + 1].x - (bars[i].x + bars[i].w));
      }
    }
    const decodedCodes = [];
    let pos = 0;
    while (pos + 7 < runs.length) {
      const sym = runs.slice(pos, pos + 6).join("");
      assert.ok(patToCode.has(sym), `Unknown Code128 symbol: ${sym}`);
      decodedCodes.push(patToCode.get(sym));
      pos += 6;
    }
    assert.equal(runs.slice(pos).join(""), "2331112"); // Stop symbol
    assert.equal(decodedCodes[0], 104); // Start B
    const dataCodes = decodedCodes.slice(1, -1);
    const checkCode = decodedCodes[decodedCodes.length - 1];
    const calcCheck = (104 + dataCodes.reduce((acc, c, i) => acc + c * (i + 1), 0)) % 103;
    assert.equal(checkCode, calcCheck);
    const decodedText = dataCodes.map((c) => String.fromCharCode(c + 32)).join("");
    assert.equal(decodedText, expected);
    assert.deepEqual(encodeCode128B(expected), [...decodedCodes, 106]);
  }
});

test("rotating hex ring encodes clean ASCII bytes and wraps circularly", () => {
  const full = getRotatingHexWindow(21, 0);
  const ascii = full.bytes.map((h) => String.fromCharCode(parseInt(h, 16))).join("");
  assert.equal(ascii, "https://4xsample.cat ");

  const shifted = getRotatingHexWindow(8, 3);
  assert.deepEqual(shifted.bytes, full.bytes.slice(3, 11));
  assert.equal(shifted.checksum, xorChecksum(shifted.bytes));
});

function flattenKeys(obj, prefix = "") {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out.push(...flattenKeys(v, full));
    } else {
      out.push([full, v]);
    }
  }
  return out;
}

test("i18n resolves Home Assistant languages with clean English fallback", () => {
  assert.deepEqual(getAvailableLanguages(), ["ca", "en"]);
  assert.equal(resolveLanguage({ locale: { language: "ca" } }), "ca");
  assert.equal(resolveLanguage({ locale: { language: "ca-ES" } }), "ca");
  assert.equal(resolveLanguage({ language: "en-GB" }), "en");
  assert.equal(resolveLanguage({ locale: { language: "zz" } }), "en");
  assert.equal(t({ locale: { language: "ca" } }, "editor.panel.section_items"), "Elements del panell");
  assert.equal(t({ locale: { language: "en" } }, "editor.panel.section_items"), "Panel items");
  assert.equal(t({ locale: { language: "zz" } }, "editor.panel.section_items"), "Panel items");
});

test("rules engine handles inverter multi-entity status and threshold inversion", () => {
  const hass = {
    states: {
      "sensor.inv_soc": { state: "18", attributes: { unit_of_measurement: "%", friendly_name: "Battery SoC" } },
      "sensor.inv_batt_power": { state: "-850", attributes: { unit_of_measurement: "W" } },
      "sensor.inv_grid_power": { state: "1200", attributes: { unit_of_measurement: "W" } },
      "sensor.dryer_state": { state: "drying", attributes: { phase: "heat", friendly_name: "Dryer" } },
    },
  };

  const soc = readEntityDisplay(hass, "sensor.inv_soc");
  assert.equal(soc.formatted, "18%");
  assert.equal(soc.friendlyName, "Battery SoC");

  const attrRead = readEntityDisplay(hass, "sensor.dryer_state", { attribute: "phase" });
  assert.equal(attrRead.raw, "heat");

  assert.equal(evaluateRule(hass, { op: "lt", value: "20" }, "sensor.inv_soc"), true);
  assert.equal(evaluateRule(hass, { op: "gte", value: "20" }, "sensor.inv_soc"), false);
  assert.equal(evaluateRule(hass, { op: "contains", value: "DRY" }, "sensor.dryer_state"), true);

  const inverterRules = [
    { entity: "sensor.inv_batt_power", op: "gt", value: "50", label: "CÀRREGA" },
    { entity: "sensor.inv_batt_power", op: "lt", value: "-50", label: "DESCÀRREGA" },
    { entity: "sensor.inv_grid_power", op: "gt", value: "50", label: "IMPORT" },
    { entity: "sensor.inv_grid_power", op: "lt", value: "-50", label: "EXPORT" },
  ];
  const res = evaluateRules(hass, inverterRules, "sensor.inv_soc");
  assert.equal(res.matched, true);
  assert.equal(res.label, "DESCÀRREGA");

  const st = resolveGenericStatus(hass, {
    entity: "sensor.inv_soc",
    status_rules: inverterRules,
  });
  assert.equal(st.label, "DESCÀRREGA");

  const isLowBatt = evaluateAlertCondition(hass, { entity: "sensor.inv_soc", alert_below: 20 });
  assert.equal(isLowBatt, true);

  // Generic status_entity without rules displays real HA state
  const dryerSt = resolveGenericStatus(hass, { status_entity: "sensor.dryer_state" });
  assert.equal(dryerSt.label, "DRYING");

  // Non-numeric strings with leading digits (durations, dates, IPs) must stay text
  const durHass = { states: { "sensor.rem": { state: "00:42", attributes: {} }, "sensor.date": { state: "2026-12-26", attributes: {} } } };
  assert.equal(readEntityDisplay(durHass, "sensor.rem").formatted, "00:42");
  assert.equal(readEntityDisplay(durHass, "sensor.rem").hasNumeric, false);
  assert.equal(readEntityDisplay(durHass, "sensor.date").formatted, "2026-12-26");
});

test("all locale JSON files maintain strict key parity and non-empty values", () => {
  const localesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/locales");
  const files = fs.readdirSync(localesDir).filter((f) => f.endsWith(".json")).sort();
  assert.ok(files.includes("en.json") && files.includes("ca.json"));

  const baseEntries = flattenKeys(JSON.parse(fs.readFileSync(path.join(localesDir, "en.json"), "utf8")));
  const baseKeys = baseEntries.map(([k]) => k).sort();

  for (const file of files) {
    const entries = flattenKeys(JSON.parse(fs.readFileSync(path.join(localesDir, file), "utf8")));
    const keys = entries.map(([k]) => k).sort();
    assert.deepEqual(keys, baseKeys, `Key mismatch in src/locales/${file}`);
    for (const [k, v] of entries) {
      assert.equal(typeof v, "string", `Non-string translation in ${file}: ${k}`);
      assert.ok(v.trim().length > 0, `Empty translation in ${file}: ${k}`);
    }
  }
});

test("extractReleaseNotes parses CHANGELOG.md sections cleanly", () => {
  const changelogPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../CHANGELOG.md");
  const changelog = fs.readFileSync(changelogPath, "utf8");
  const notes = extractReleaseNotes(changelog, "v0.2.0");
  assert.ok(notes.includes("### Afegit"), "Expected ### Afegit in v0.2.0 release notes");
  assert.ok(!notes.includes("## [v0.1.3]"), "Should stop before previous version heading");
  const rcNotes = extractReleaseNotes(changelog, "v0.3.0-rc.1");
  assert.ok(rcNotes.includes("mc-status-card"), "Expected v0.3.0-rc.1 release notes");
  const preNotes = extractReleaseNotes(
    "## [Unreleased]\n\n- nota pendent\n\n## [v0.1.0] - 2026-01-01\n",
    "v9.9.9-beta.1"
  );
  assert.ok(preNotes.includes("nota pendent"), "Prerelease tags should fall back to [Unreleased] notes");
  assert.equal(extractReleaseNotes(changelog, "v9.9.9"), "");
});

test("McFormHost updates data in-place without recreating ha-form element (preserves focus)", async () => {
  if (typeof globalThis.HTMLElement === "undefined") {
    globalThis.HTMLElement = class {};
  }
  const { McFormHost } = await import("../src/core/editor-base.js");
  let createdForms = 0;
  const fakeForm = {
    listeners: {},
    addEventListener(type, fn) { this.listeners[type] = fn; },
    hass: null,
    data: null,
    schema: null,
    computeLabel: null,
  };
  const fakeContainer = {
    children: [],
    set innerHTML(_v) { this.children = []; },
    appendChild(el) { this.children.push(el); },
  };
  const prevCustomElements = globalThis.customElements;
  const prevDocument = globalThis.document;
  globalThis.customElements = { get: (tag) => (tag === "ha-form" ? class {} : undefined) };
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, "ha-form");
      createdForms += 1;
      return fakeForm;
    },
  };
  try {
    let emitted = null;
    const host = new McFormHost(fakeContainer, {
      buildSchema: () => [{ name: "title", selector: { text: {} } }],
      computeLabel: (_h, s) => s.name,
      onChange: (v) => { emitted = v; },
    });
    host.mount({ locale: { language: "ca" } }, { title: "A" }, "k1");
    assert.equal(createdForms, 1);
    // Simulate HA round-trip setConfig on every keystroke
    host.setData({ title: "AB" }, "k1");
    host.setData({ title: "ABC" }, "k1");
    assert.equal(createdForms, 1, "ha-form must NOT be recreated while typing");
    assert.equal(fakeForm.data.title, "ABC");
    fakeForm.listeners["value-changed"]({ stopPropagation() {}, detail: { value: { title: "ABCD" } } });
    assert.equal(emitted.title, "ABCD");
  } finally {
    globalThis.customElements = prevCustomElements;
    globalThis.document = prevDocument;
  }
});

test("detall presets only touch ornaments and stay backward compatible", async () => {
  const { applyDetailPreset } = await import("../src/core/detail.js");
  const { withRuleAliases } = await import("../src/core/rules.js");

  // Sense detall: res no canvia (comportament d'abans)
  const base = { hex_dump: true, hatch_bands: true, chamfer: "asym" };
  const untouched = applyDetailPreset("mc-status-card", { entity: "sensor.x" }, { ...base });
  assert.deepEqual(untouched, base);

  // standard: idèntic al comportament actual
  const standard = applyDetailPreset("mc-status-card", { detall: "standard" }, { ...base });
  assert.deepEqual(standard, base);

  // minimal: apaga els ornaments de la targeta i posa xamflà recte
  const minimal = applyDetailPreset("mc-status-card", { detall: "minimal" }, { ...base });
  assert.equal(minimal.hex_dump, false);
  assert.equal(minimal.hatch_bands, false);
  assert.equal(minimal.signature, false);

  // Un toggle explícit fa d'override del preset
  const override = applyDetailPreset("mc-status-card", { detall: "minimal", hex_dump: true }, { ...base });
  assert.equal(override.hex_dump, true);
  assert.equal(override.hatch_bands, false);

  // El mapa per targeta impedeix tocar claus que la targeta no té
  const tileMin = applyDetailPreset("mc-tile-card", { detall: "minimal" }, { chamfer: "asym", hatch_band: false });
  assert.equal(tileMin.chamfer, "rect");
  assert.equal(tileMin.hex_dump, undefined);
  assert.equal(tileMin.datamatrix, undefined);

  // full: encén tots els ornaments que la targeta accepta
  const full = applyDetailPreset("mc-frame-card", { detall: "full" }, { barcode: false, signature: false });
  assert.equal(full.barcode, true);
  assert.equal(full.signature, true);
  assert.equal(full.registration_marks, true);
  assert.equal(full.chamfer, undefined);

  // Àlies rules / status_rules acceptades en tots dos sentits
  const r = [{ op: "gt", value: "10", label: "ALT" }];
  assert.deepEqual(withRuleAliases({ rules: r }).status_rules, r);
  assert.deepEqual(withRuleAliases({ status_rules: r }).rules, r);
  assert.deepEqual(withRuleAliases({ rules: r, status_rules: r }).rules, r);
});

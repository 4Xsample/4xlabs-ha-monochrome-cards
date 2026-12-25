import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDataMatrixBits,
  buildLiveTelemetryBytes,
  escapeHtml,
  resolveFlags,
  resolveMetric,
  resolveStatus,
  toHexByte,
  xorChecksum,
} from "../src/core/telemetry.js";
import {
  generateBarcodeSvg,
  generateDataMatrixSvg,
  generateSignatureSvg,
  generateThermalTicksHtml,
  getChamferPolygons,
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
  const bc = generateBarcodeSvg("NODE-01-4A", 20);
  assert.ok(bc.includes("<svg") && bc.includes('fill="currentColor"'));
  assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(bc));

  const dm = generateDataMatrixSvg(Array(36).fill(1), 30);
  assert.ok(dm.includes("<svg") && dm.includes('fill="currentColor"'));

  const ticks = generateThermalTicksHtml(50, 16);
  assert.equal((ticks.match(/class="mc-tick on"/g) || []).length, 8);

  const sig = generateSignatureSvg(64);
  assert.ok(sig.includes('fill="currentColor"'));
});

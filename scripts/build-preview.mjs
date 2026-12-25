#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ART = path.join(ROOT, ".artifacts");
fs.mkdirSync(ART, { recursive: true });

const bundleCode = fs.readFileSync(path.join(ROOT, "dist/4xlabs-monochrome-cards.js"), "utf8");

function makePreviewHtml(mode) {
  const isLight = mode === "thermal";
  const themeVars = isLight
    ? `
      --primary-color: #111111;
      --accent-color: #111111;
      --primary-background-color: #ECECE8;
      --card-background-color: #F7F7F4;
      --ha-card-background: #F7F7F4;
      --primary-text-color: #111111;
      --secondary-text-color: #444444;
      --text-primary-color: #F7F7F4;
      --divider-color: #111111;
      --mc-ink: #111111;
      --mc-paper: #F7F7F4;
      --mc-ink-inverted: #F7F7F4;
      --mc-rule: #555555;
      --mc-ghost: #D6D6D0;
      --mc-faint: #EAEAE5;
      --ha-font-family-heading: "IBM Plex Mono", "DejaVu Sans Mono", monospace;
      --ha-font-family-body: "IBM Plex Sans", system-ui, sans-serif;
    `
    : `
      --primary-color: #8CF486;
      --accent-color: #8CF486;
      --primary-background-color: #061008;
      --card-background-color: #0C1D10;
      --ha-card-background: #0C1D10;
      --primary-text-color: #CBE2CB;
      --secondary-text-color: #90AB91;
      --text-primary-color: #061008;
      --divider-color: #355E3B;
      --mc-ink: #8CF486;
      --mc-paper: #0C1D10;
      --mc-ink-inverted: #061008;
      --mc-rule: #4A7D52;
      --mc-ghost: #224628;
      --mc-faint: #122B18;
      --ha-font-family-heading: "IBM Plex Mono", "DejaVu Sans Mono", monospace;
      --ha-font-family-body: "IBM Plex Sans", system-ui, sans-serif;
    `;

  const label = isLight
    ? "4XLABS MONOCHROME CYBERPUNK // THERMAL PAPER B&W (MODE CLAR)"
    : "4XLABS MONOCHROME CYBERPUNK // FÒSFOR VERD (MODE FOSC)";

  return `<!doctype html>
<html lang="ca">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${label}</title>
<style>
  :root { ${themeVars} }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 24px;
    background: var(--primary-background-color);
    color: var(--primary-text-color);
    font-family: var(--ha-font-family-heading);
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid var(--mc-ink);
    padding-bottom: 10px;
    margin-bottom: 20px;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.1em;
    color: var(--mc-ink);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
    align-items: start;
  }
  .col { display: grid; gap: 20px; }
  .demo-child {
    border: 1px solid var(--mc-rule);
    padding: 10px 12px;
    background: var(--mc-faint);
    font-size: 11px;
    display: flex;
    justify-content: space-between;
  }
</style>
</head>
<body>
  <div class="top">
    <span>// ${label}</span>
    <span>SYNTHETIC DEMO DATA · 192.0.2.10</span>
  </div>
  <div class="grid">
    <div class="col" id="col-left"></div>
    <div class="col" id="col-right"></div>
  </div>
  <script type="module">
${bundleCode}

const mockHass = {
  states: {
    "binary_sensor.node01_lwt": { state: "on", attributes: {} },
    "switch.node01_lock": { state: "off", attributes: {} },
    "select.node01_app": { state: "Stopped", attributes: {} },
    "sensor.node01_reboot": { state: "ok", attributes: { needs_restart: false } },
    "sensor.node01_cpu": { state: "24.6", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_cpu_temp": { state: "54.2", attributes: { unit_of_measurement: "°C" } },
    "sensor.node01_gpu": { state: "46.0", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_gpu_temp": { state: "51.0", attributes: { unit_of_measurement: "°C" } },
    "sensor.node01_gpu_power": { state: "38.4", attributes: { unit_of_measurement: "W" } },
    "sensor.node01_ram": { state: "68.0", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_dimm_temp": { state: "34.0", attributes: { unit_of_measurement: "°C" } },
    "sensor.node01_psu": { state: "128.0", attributes: { unit_of_measurement: "W" } },
    "sensor.node01_psu_12v": { state: "112.0", attributes: { unit_of_measurement: "W" } },
    "sensor.node01_hdd": { state: "84.0", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_nvme": { state: "56.0", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_net_down": { state: "14.2", attributes: { unit_of_measurement: "Mb/s" } },
    "sensor.node01_battery": { state: "2.8", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_vbat": { state: "3.18", attributes: { unit_of_measurement: "V" } },
    "switch.node01_docker": { state: "on", attributes: {} },
    "switch.node01_k3s": { state: "on", attributes: {} },
    "switch.node01_ollama": { state: "on", attributes: {} },
    "switch.node01_vpn": { state: "off", attributes: {} },
  },
};

const commonMetrics = [
  { code: "CPU.01", label: "CPU", jp: "演算", entity: "sensor.node01_cpu", secondary_entity: "sensor.node01_cpu_temp", min: 0, max: 100, alert_above: 85 },
  { code: "GPU.02", label: "GPU", jp: "描画", entity: "sensor.node01_gpu", secondary_entity: "sensor.node01_gpu_temp", min: 0, max: 100, alert_above: 85 },
  { code: "MEM.03", label: "RAM", jp: "記憶", entity: "sensor.node01_ram", secondary_entity: "sensor.node01_dimm_temp", min: 0, max: 100, alert_above: 90 },
  { code: "STO.04", label: "HDD", jp: "容量", entity: "sensor.node01_hdd", secondary_entity: "sensor.node01_nvme", min: 0, max: 100, alert_above: 80 },
];

const commonFlags = [
  { label: "DCK", entity: "switch.node01_docker" },
  { label: "K3S", entity: "switch.node01_k3s" },
  { label: "OLM", entity: "switch.node01_ollama" },
  { label: "VPN", entity: "switch.node01_vpn" },
];

const left = document.getElementById("col-left");
const right = document.getElementById("col-right");

function mount(parent, tag, cfg) {
  const el = document.createElement(tag);
  el.setConfig(cfg);
  el.hass = mockHass;
  parent.appendChild(el);
  return el;
}

mount(left, "mc-panel-card", {
  archetype: "ordnance",
  title: "NODE-01",
  subtitle: "LOT 4X-WORKSTATION",
  code: "ORD-01",
  jp_tag: "機密仕様",
  status_entity: "binary_sensor.node01_lwt",
  hero_entity: "sensor.node01_psu",
  hero_label: "OUTPUT",
  metrics: commonMetrics,
  flags: commonFlags,
  footer_entities: [{ label: "NET ↓", entity: "sensor.node01_net_down" }],
});

mount(left, "mc-panel-card", {
  archetype: "manifest",
  title: "NODE-01",
  subtitle: "LOGISTICS NODE",
  code: "MAN-02",
  jp_tag: "出荷",
  negative_header: true,
  status_entity: "binary_sensor.node01_lwt",
  hero_entity: "sensor.node01_psu",
  hero_label: "BUS",
  hero_sub_entities: [
    { label: "GPU", entity: "sensor.node01_gpu_power" },
    { label: "12V", entity: "sensor.node01_psu_12v" },
  ],
  metrics: commonMetrics.slice(0, 3),
  flags: commonFlags.slice(0, 2),
  footer_entities: [{ label: "NET ↓", entity: "sensor.node01_net_down" }],
  signature: true,
});

mount(left, "mc-frame-card", {
  frame_style: "stepped",
  title: "WRAPPED MODULE",
  code: "FRM-05",
  jp_tag: "監視",
  hatch_bands: true,
  hex_dump: true,
  barcode: true,
  registration_marks: true,
  signature: true,
  hex_entities: ["sensor.node01_cpu", "sensor.node01_gpu", "sensor.node01_psu"],
  cards: [],
});
const frameSlot = left.lastElementChild.shadowRoot.getElementById("slot");
frameSlot.innerHTML = '<div style="border:1px solid var(--mc-rule);padding:10px 12px;background:var(--mc-faint);font-size:11px;display:flex;justify-content:space-between;align-items:center;"><span>CHILD CARD (ANY NATIVE / HACS CARD)</span><b style="color:var(--mc-ink);">OK · 128 W</b></div>';

mount(right, "mc-panel-card", {
  archetype: "hex-matrix",
  title: "NODE-01",
  code: "SWISS.GRID",
  status_entity: "binary_sensor.node01_lwt",
  hero_entity: "sensor.node01_psu",
  metrics: [
    ...commonMetrics.slice(0, 3),
    { code: "PSU.04", label: "PSU", jp: "電力", entity: "sensor.node01_psu", secondary_entity: "sensor.node01_gpu_power", min: 0, max: 450 },
  ],
  flags: commonFlags,
  footer_entities: [{ label: "HDD", entity: "sensor.node01_hdd", decimals: 0 }],
});

mount(right, "mc-panel-card", {
  archetype: "alert",
  title: "POWER SAVE",
  code: "ERR_BAT_01",
  subtitle: "BATERIA BAIXA",
  status_nominal: "CRITICAL ALERT",
  hero_entity: "sensor.node01_battery",
  action_header: "ACCIÓ REQUERIDA",
  action_text: "CONNECTA L'USB PER REPRENDRE",
  metrics: [
    { label: "VBAT", entity: "sensor.node01_vbat", decimals: 2, min: 3.0, max: 4.2 },
    { label: "CPU", entity: "sensor.node01_cpu", min: 0, max: 100 },
  ],
  signature: true,
});
  </script>
</body>
</html>`;
}

const phosphorOut = path.join(ART, "preview-phosphor.html");
const thermalOut = path.join(ART, "preview-thermal.html");
fs.writeFileSync(phosphorOut, makePreviewHtml("phosphor"), "utf8");
fs.writeFileSync(thermalOut, makePreviewHtml("thermal"), "utf8");
console.log("Generated previews:", phosphorOut, thermalOut);

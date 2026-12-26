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
  .col { display: grid; gap: 18px; }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
</style>
</head>
<body>
  <div class="top">
    <span>// ${label}</span>
    <span>6-CARD SUITE · SYNTHETIC DEMO DATA</span>
  </div>
  <div class="grid">
    <div class="col" id="col-left"></div>
    <div class="col" id="col-right"></div>
  </div>
  <script type="module">
${bundleCode}

const mockHass = {
  locale: { language: "ca" },
  states: {
    "sensor.solar_soc": { state: "78", attributes: { unit_of_measurement: "%", friendly_name: "Battery SoC" } },
    "sensor.solar_batt_w": { state: "1420", attributes: { unit_of_measurement: "W", friendly_name: "Battery Power" } },
    "sensor.solar_pv_w": { state: "3480", attributes: { unit_of_measurement: "W", friendly_name: "PV Array" } },
    "sensor.solar_grid_w": { state: "-840", attributes: { unit_of_measurement: "W", friendly_name: "Grid" } },
    "sensor.solar_vbat": { state: "53.2", attributes: { unit_of_measurement: "V", friendly_name: "VBAT" } },
    "sensor.room_temp": { state: "21.4", attributes: { unit_of_measurement: "°C", friendly_name: "Estudi" } },
    "sensor.room_hum": { state: "48", attributes: { unit_of_measurement: "%", friendly_name: "Humitat" } },
    "sensor.dryer_state": { state: "Assecant", attributes: { friendly_name: "Assecadora" } },
    "sensor.dryer_rem": { state: "00:42", attributes: { friendly_name: "Temps restant" } },
    "sensor.node01_cpu": { state: "24.6", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_cpu_temp": { state: "54.2", attributes: { unit_of_measurement: "°C" } },
    "sensor.node01_gpu": { state: "46.0", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_gpu_temp": { state: "51.0", attributes: { unit_of_measurement: "°C" } },
    "sensor.node01_ram": { state: "68.0", attributes: { unit_of_measurement: "%" } },
    "sensor.node01_psu": { state: "128.0", attributes: { unit_of_measurement: "W" } },
    "sensor.tariff": { state: "VALL", attributes: { friendly_name: "Tarifa" } },
    "switch.studio_light": { state: "on", attributes: { friendly_name: "Llum" } },
    "switch.studio_fan": { state: "off", attributes: { friendly_name: "Ventilador" } },
    "switch.night_mode": { state: "off", attributes: { friendly_name: "Nit" } },
    "switch.eco_mode": { state: "on", attributes: { friendly_name: "Eco" } },
    "switch.away_mode": { state: "off", attributes: { friendly_name: "Fora" } },
    "switch.boost_charge": { state: "on", attributes: { friendly_name: "Boost" } },
  },
};

const left = document.getElementById("col-left");
const right = document.getElementById("col-right");

function mount(parent, tag, cfg) {
  const el = document.createElement(tag);
  el.setConfig(cfg);
  el.hass = mockHass;
  parent.appendChild(el);
  return el;
}

mount(left, "mc-header-card", {
  header_style: "rule",
  title: "ENERGIA I CLIMA",
  code: "SEC.01",
  jp_tag: "電力",
  badge_entity: "sensor.tariff",
  hatch_band: true,
});

mount(left, "mc-status-card", {
  title: "INVERSOR SOLAR",
  code: "PWR.01",
  entity: "sensor.solar_soc",
  label: "BATERIA SoC",
  show_bar: true,
  bar_style: "ticks",
  min: 0,
  max: 100,
  status_rules: [
    { entity: "sensor.solar_batt_w", op: "gt", value: "50", label: "CÀRREGA", jp: "充電" },
    { entity: "sensor.solar_batt_w", op: "lt", value: "-50", label: "DESCÀRREGA", jp: "放電" },
    { entity: "sensor.solar_grid_w", op: "gt", value: "50", label: "IMPORT" },
    { entity: "sensor.solar_grid_w", op: "lt", value: "-50", label: "EXPORT" },
  ],
  alert_below: 20,
  action_header: "GESTIÓ ENERGÈTICA",
  action_text: "OBRIR PANELL D'INVERSOR",
  footer_entities: [
    { entity: "sensor.solar_pv_w", label: "PV", decimals: 0 },
    { entity: "sensor.solar_grid_w", label: "XARXA", decimals: 0 },
    { entity: "sensor.solar_vbat", label: "VBAT", decimals: 1 },
  ],
  jp_glyphs: true,
  signature: true,
});

const tileRow = document.createElement("div");
tileRow.className = "pair";
left.appendChild(tileRow);

mount(tileRow, "mc-tile-card", {
  entity: "sensor.room_temp",
  name: "ESTUDI",
  code: "CLM.01",
  secondary_entity: "sensor.room_hum",
  show_bar: true,
  bar_style: "ticks",
  min: 14,
  max: 32,
  sub_buttons: [
    { entity: "switch.studio_light", label: "LLUM" },
    { entity: "switch.studio_fan", label: "VENT" },
  ],
});

mount(tileRow, "mc-tile-card", {
  entity: "sensor.dryer_state",
  name: "ASSECADORA",
  code: "APL.02",
  layout: "vertical",
  secondary_entity: "sensor.dryer_rem",
  alert_state: "Assecant",
});

mount(right, "mc-controls-card", {
  title: "MODES OPERATIUS",
  code: "CTL.01",
  columns: 2,
  controls: [
    { entity: "switch.eco_mode", label: "MODE ECO", show_state: false },
    { entity: "switch.boost_charge", label: "CÀRREGA BOOST", show_state: false },
    { entity: "switch.night_mode", label: "MODE NIT", show_state: false },
    { entity: "switch.away_mode", label: "FORA DE CASA", show_state: false },
  ],
});

mount(right, "mc-panel-card", {
  archetype: "ordnance",
  title: "CLUSTER-01",
  code: "ORD-01",
  subtitle_entity: "sensor.tariff",
  status_default: "NOMINAL",
  hero_entity: "sensor.node01_psu",
  hero_label: "BUS",
  items: [
    { kind: "bar", code: "CPU.01", label: "CPU", entity: "sensor.node01_cpu", secondary_entity: "sensor.node01_cpu_temp", min: 0, max: 100 },
    { kind: "bar", code: "GPU.02", label: "GPU", entity: "sensor.node01_gpu", secondary_entity: "sensor.node01_gpu_temp", min: 0, max: 100 },
    { kind: "value", code: "TAR.03", label: "TARIFA", entity: "sensor.tariff" },
    { kind: "flag", label: "ECO", entity: "switch.eco_mode" },
    { kind: "flag", label: "BST", entity: "switch.boost_charge" },
    { kind: "action", label: "LLUM ESTUDI", entity: "switch.studio_light" },
  ],
});

mount(right, "mc-frame-card", {
  frame_style: "stepped",
  title: "WRAPPED MODULE",
  code: "FRM-05",
  jp_tag: "監視",
  hatch_bands: true,
  hex_dump: true,
  barcode: true,
  registration_marks: true,
  signature: true,
  cards: [],
});
const frameSlot = right.lastElementChild.shadowRoot.getElementById("slot");
frameSlot.innerHTML = '<div style="border:1px solid var(--mc-rule);padding:10px 12px;background:var(--mc-faint);font-size:11px;display:flex;justify-content:space-between;align-items:center;"><span>CHILD CARD (ANY NATIVE / HACS CARD)</span><b style="color:var(--mc-ink);">OK · 128 W</b></div>';
  </script>
</body>
</html>`;
}

const phosphorOut = path.join(ART, "preview-phosphor.html");
const thermalOut = path.join(ART, "preview-thermal.html");
fs.writeFileSync(phosphorOut, makePreviewHtml("phosphor"), "utf8");
fs.writeFileSync(thermalOut, makePreviewHtml("thermal"), "utf8");
console.log("Generated previews:", phosphorOut, thermalOut);

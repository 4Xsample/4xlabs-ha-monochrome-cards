import { fireEvent } from "../core/actions.js";
import { JP_GLYPHS, escapeHtml } from "../core/telemetry.js";

const EDITOR_CSS = `
  :host { display: block; font-family: var(--ha-font-family-body, sans-serif); }
  .ed-section {
    border: 1px solid var(--divider-color, #444);
    padding: 12px;
    margin-bottom: 12px;
  }
  .ed-heading {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--primary-color);
    margin: 0 0 10px 0;
  }
  .ed-row {
    border: 1px solid var(--divider-color, #444);
    padding: 8px;
    margin-bottom: 8px;
    display: grid;
    gap: 6px;
  }
  .ed-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .ed-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
  label { display: flex; flex-direction: column; gap: 3px; font-size: 11px; color: var(--secondary-text-color); }
  input, select {
    background: var(--card-background-color, #111);
    color: var(--primary-text-color, #eee);
    border: 1px solid var(--divider-color, #555);
    padding: 6px 8px;
    font: inherit;
    font-size: 12px;
  }
  .ed-btn-row { display: flex; gap: 8px; justify-content: flex-end; margin-top: 6px; }
  button {
    background: transparent;
    color: var(--primary-text-color);
    border: 1px solid var(--primary-color);
    padding: 5px 10px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
  }
  button.primary {
    background: var(--primary-color);
    color: var(--text-primary-color, #000);
  }
`;

const PANEL_FORM_SCHEMA = [
  {
    name: "archetype",
    selector: {
      select: {
        mode: "dropdown",
        options: [
          { value: "ordnance", label: "Mil-Spec Ordnance (octogonal + DataMatrix)" },
          { value: "manifest", label: "Thermal Logistics Manifest (etiqueta + barcode)" },
          { value: "hex-matrix", label: "Swiss Hex Matrix (retícula 2/3 + memòria hex)" },
          { value: "alert", label: "E-Ink Alert Frame (capçalera esglaonada + marques +)" },
        ],
      },
    },
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "title", selector: { text: {} } },
      { name: "code", selector: { text: {} } },
      { name: "subtitle", selector: { text: {} } },
      { name: "jp_tag", selector: { text: {} } },
    ],
  },
  {
    type: "grid",
    name: "",
    schema: [
      {
        name: "chamfer",
        selector: {
          select: {
            mode: "dropdown",
            options: [
              { value: "auto", label: "Automàtic segons arquetip" },
              { value: "oct", label: "Octogonal (4 cantons 45°)" },
              { value: "asym", label: "Asimètric (dalt-dret / baix-esquerre)" },
              { value: "asym-rev", label: "Asimètric invers (dalt-esquerre / baix-dret)" },
              { value: "step", label: "Tall únic superior dret" },
              { value: "rect", label: "Recte (0px)" },
            ],
          },
        },
      },
      { name: "chamfer_size", selector: { number: { min: 4, max: 28, mode: "box" } } },
    ],
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "hero_entity", selector: { entity: {} } },
      { name: "hero_label", selector: { text: {} } },
      { name: "status_entity", selector: { entity: {} } },
      { name: "lock_entity", selector: { entity: {} } },
      { name: "activity_entity", selector: { entity: {} } },
      { name: "alert_entity", selector: { entity: {} } },
    ],
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "negative_header", selector: { boolean: {} } },
      { name: "hatch_bands", selector: { boolean: {} } },
      { name: "hex_dump", selector: { boolean: {} } },
      { name: "datamatrix", selector: { boolean: {} } },
      { name: "barcode", selector: { boolean: {} } },
      { name: "jp_glyphs", selector: { boolean: {} } },
      { name: "registration_marks", selector: { boolean: {} } },
      { name: "signature", selector: { boolean: {} } },
    ],
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "action_header", selector: { text: {} } },
      { name: "action_text", selector: { text: {} } },
    ],
  },
  { name: "tap_action", selector: { ui_action: {} } },
  { name: "hold_action", selector: { ui_action: {} } },
];

const LABELS = {
  archetype: "Arquetip visual",
  title: "Títol / Matrícula",
  code: "Codi tècnic",
  subtitle: "Subtítol",
  jp_tag: "Glif japonès (ex: 機密 / 出荷)",
  chamfer: "Estil de xamflà 45°",
  chamfer_size: "Mida xamflà (px)",
  hero_entity: "Entitat principal (hero)",
  hero_label: "Etiqueta principal",
  status_entity: "Entitat estat online/offline",
  lock_entity: "Entitat bloqueig",
  activity_entity: "Entitat activitat / joc",
  alert_entity: "Entitat alerta / reinici",
  negative_header: "Capçalera en negatiu",
  hatch_bands: "Bandes diagonals 45°",
  hex_dump: "Array de bytes hex vius",
  datamatrix: "DataMatrix 2D SVG",
  barcode: "Codi de barres 1D SVG",
  jp_glyphs: "Micro-glifs japonesos",
  registration_marks: "Marques de registre (+)",
  signature: "Signatura 4Xsample",
  action_header: "Capçalera caixa d'acció (Alert)",
  action_text: "Text d'acció (Alert)",
  tap_action: "Acció toc curt",
  hold_action: "Acció pulsació llarga",
};

export class McPanelCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
  }

  setConfig(config) {
    this._config = { metrics: [], flags: [], ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const form = this.shadowRoot?.querySelector("ha-form");
    if (form) form.hass = hass;
  }

  _emit(next) {
    this._config = next;
    fireEvent(this, "config-changed", { config: next });
  }

  _updateMetric(idx, key, value) {
    const metrics = [...(this._config.metrics || [])];
    const item = { ...(metrics[idx] || {}) };
    if (value === "" || value === undefined || (typeof value === "number" && Number.isNaN(value))) {
      delete item[key];
    } else {
      item[key] = value;
    }
    metrics[idx] = item;
    this._emit({ ...this._config, metrics });
  }

  _updateFlag(idx, key, value) {
    const flags = [...(this._config.flags || [])];
    const cur = typeof flags[idx] === "string" ? { entity: flags[idx] } : { ...(flags[idx] || {}) };
    cur[key] = value;
    flags[idx] = cur;
    this._emit({ ...this._config, flags });
  }

  _render() {
    if (!this.shadowRoot) return;
    const jpOptions = Object.entries(JP_GLYPHS)
      .map(([k, v]) => `<option value="${v}">${v} (${k})</option>`)
      .join("");

    const metricsHtml = (this._config.metrics || []).map((m, i) => `
      <div class="ed-row" data-metric-idx="${i}">
        <div class="ed-grid-3">
          <label>Codi<input data-m-key="code" value="${escapeHtml(m.code || "")}" placeholder="CPU.01"/></label>
          <label>Etiqueta<input data-m-key="label" value="${escapeHtml(m.label || "")}" placeholder="CPU"/></label>
          <label>Glif JP<input data-m-key="jp" list="jp-list" value="${escapeHtml(m.jp || "")}" placeholder="演算"/></label>
        </div>
        <div class="ed-grid-2">
          <label>Entitat<input data-m-key="entity" value="${escapeHtml(m.entity || "")}" placeholder="sensor.cpu_usage"/></label>
          <label>Entitat secundària (ex: °C)<input data-m-key="secondary_entity" value="${escapeHtml(m.secondary_entity || "")}" placeholder="sensor.cpu_temp"/></label>
        </div>
        <div class="ed-grid-3">
          <label>Mín<input type="number" data-m-key="min" data-num="1" value="${m.min ?? 0}"/></label>
          <label>Màx<input type="number" data-m-key="max" data-num="1" value="${m.max ?? 100}"/></label>
          <label>Alerta &gt;=<input type="number" data-m-key="alert_above" data-num="1" value="${m.alert_above ?? ""}"/></label>
        </div>
        <div class="ed-btn-row">
          <button type="button" data-del-metric="${i}">Eliminar mètrica</button>
        </div>
      </div>
    `).join("");

    const flagsHtml = (this._config.flags || []).map((raw, i) => {
      const f = typeof raw === "string" ? { entity: raw, label: "" } : (raw || {});
      return `
        <div class="ed-row" data-flag-idx="${i}">
          <div class="ed-grid-2">
            <label>Etiqueta (3-4 lletres)<input data-f-key="label" value="${escapeHtml(f.label || "")}" placeholder="K3S"/></label>
            <label>Entitat switch/binary<input data-f-key="entity" value="${escapeHtml(f.entity || "")}" placeholder="switch.service"/></label>
          </div>
          <div class="ed-btn-row">
            <button type="button" data-del-flag="${i}">Eliminar flag</button>
          </div>
        </div>
      `;
    }).join("");

    this.shadowRoot.innerHTML = `
      <style>${EDITOR_CSS}</style>
      <datalist id="jp-list">${jpOptions}</datalist>
      <div class="ed-section">
        <div class="ed-heading">Configuració general i estètica</div>
        <div id="ha-form-host"></div>
      </div>
      <div class="ed-section">
        <div class="ed-heading">Mètriques (${(this._config.metrics || []).length})</div>
        ${metricsHtml}
        <button type="button" class="primary" id="add-metric">+ Afegir mètrica</button>
      </div>
      <div class="ed-section">
        <div class="ed-heading">Flags binaris (${(this._config.flags || []).length})</div>
        ${flagsHtml}
        <button type="button" class="primary" id="add-flag">+ Afegir flag</button>
      </div>
    `;

    const formHost = this.shadowRoot.getElementById("ha-form-host");
    if (typeof customElements !== "undefined" && customElements.get("ha-form")) {
      const form = document.createElement("ha-form");
      form.hass = this._hass;
      form.data = this._config;
      form.schema = PANEL_FORM_SCHEMA;
      form.computeLabel = (s) => LABELS[s.name] || s.name;
      form.addEventListener("value-changed", (ev) => {
        const next = { ...this._config, ...(ev.detail?.value || {}) };
        this._emit(next);
      });
      formHost.appendChild(form);
    } else {
      // Lightweight fallback form outside HA runtime
      formHost.innerHTML = `
        <div class="ed-grid-2">
          <label>Arquetip
            <select id="fb-archetype">
              ${["ordnance", "manifest", "hex-matrix", "alert"].map((a) => `<option value="${a}" ${this._config.archetype === a ? "selected" : ""}>${a}</option>`).join("")}
            </select>
          </label>
          <label>Títol<input id="fb-title" value="${escapeHtml(this._config.title || "")}"/></label>
        </div>
      `;
      formHost.querySelector("#fb-archetype")?.addEventListener("change", (ev) => {
        this._emit({ ...this._config, archetype: ev.target.value });
      });
      formHost.querySelector("#fb-title")?.addEventListener("change", (ev) => {
        this._emit({ ...this._config, title: ev.target.value });
      });
    }

    this.shadowRoot.querySelectorAll("[data-metric-idx] input").forEach((inp) => {
      inp.addEventListener("change", (ev) => {
        const idx = Number(ev.target.closest("[data-metric-idx]").dataset.metricIdx);
        const key = ev.target.dataset.mKey;
        const val = ev.target.dataset.num ? (ev.target.value === "" ? "" : Number(ev.target.value)) : ev.target.value;
        this._updateMetric(idx, key, val);
      });
    });

    this.shadowRoot.querySelectorAll("[data-del-metric]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.delMetric);
        const metrics = (this._config.metrics || []).filter((_, i) => i !== idx);
        this._emit({ ...this._config, metrics });
        this._render();
      });
    });

    this.shadowRoot.getElementById("add-metric")?.addEventListener("click", () => {
      const n = (this._config.metrics || []).length + 1;
      const metrics = [
        ...(this._config.metrics || []),
        { code: `M0${n}`, label: `METRIC ${n}`, jp: JP_GLYPHS.load, entity: "", min: 0, max: 100 },
      ];
      this._emit({ ...this._config, metrics });
      this._render();
    });

    this.shadowRoot.querySelectorAll("[data-flag-idx] input").forEach((inp) => {
      inp.addEventListener("change", (ev) => {
        const idx = Number(ev.target.closest("[data-flag-idx]").dataset.flagIdx);
        this._updateFlag(idx, ev.target.dataset.fKey, ev.target.value);
      });
    });

    this.shadowRoot.querySelectorAll("[data-del-flag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.delFlag);
        const flags = (this._config.flags || []).filter((_, i) => i !== idx);
        this._emit({ ...this._config, flags });
        this._render();
      });
    });

    this.shadowRoot.getElementById("add-flag")?.addEventListener("click", () => {
      const flags = [...(this._config.flags || []), { label: "SVC", entity: "" }];
      this._emit({ ...this._config, flags });
      this._render();
    });
  }
}

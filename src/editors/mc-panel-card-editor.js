import { fireEvent } from "../core/actions.js";
import { resolveLanguage, t } from "../core/i18n.js";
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

function buildPanelFormSchema(hass) {
  return [
    {
      name: "archetype",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "ordnance", label: t(hass, "editor.panel.archetype_ordnance") },
            { value: "manifest", label: t(hass, "editor.panel.archetype_manifest") },
            { value: "hex-matrix", label: t(hass, "editor.panel.archetype_hex_matrix") },
            { value: "alert", label: t(hass, "editor.panel.archetype_alert") },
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
                { value: "auto", label: t(hass, "editor.common.chamfer_auto") },
                { value: "oct", label: t(hass, "editor.common.chamfer_oct") },
                { value: "asym", label: t(hass, "editor.common.chamfer_asym") },
                { value: "asym-rev", label: t(hass, "editor.common.chamfer_asym_rev") },
                { value: "step", label: t(hass, "editor.common.chamfer_step") },
                { value: "rect", label: t(hass, "editor.common.chamfer_rect") },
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
}

export class McPanelCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { metrics: [], flags: [] };
    this._hass = null;
    this._lang = null;
  }

  setConfig(config) {
    this._config = { metrics: [], flags: [], ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const nextLang = resolveLanguage(hass);
    if (this._lang && this._lang !== nextLang) {
      this._render();
      return;
    }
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
    this._lang = resolveLanguage(this._hass);
    const tr = (k) => t(this._hass, k);

    const jpOptions = Object.entries(JP_GLYPHS)
      .map(([k, v]) => `<option value="${v}">${v} (${k})</option>`)
      .join("");

    const metricsHtml = (this._config.metrics || []).map((m, i) => `
      <div class="ed-row" data-metric-idx="${i}">
        <div class="ed-grid-3">
          <label>${escapeHtml(tr("editor.panel.metric.code"))}<input data-m-key="code" value="${escapeHtml(m.code || "")}" placeholder="CPU.01"/></label>
          <label>${escapeHtml(tr("editor.panel.metric.label"))}<input data-m-key="label" value="${escapeHtml(m.label || "")}" placeholder="CPU"/></label>
          <label>${escapeHtml(tr("editor.panel.metric.jp"))}<input data-m-key="jp" list="jp-list" value="${escapeHtml(m.jp || "")}" placeholder="演算"/></label>
        </div>
        <div class="ed-grid-2">
          <label>${escapeHtml(tr("editor.panel.metric.entity"))}<input data-m-key="entity" value="${escapeHtml(m.entity || "")}" placeholder="sensor.cpu_usage"/></label>
          <label>${escapeHtml(tr("editor.panel.metric.secondary_entity"))}<input data-m-key="secondary_entity" value="${escapeHtml(m.secondary_entity || "")}" placeholder="sensor.cpu_temp"/></label>
        </div>
        <div class="ed-grid-3">
          <label>${escapeHtml(tr("editor.panel.metric.min"))}<input type="number" data-m-key="min" data-num="1" value="${m.min ?? 0}"/></label>
          <label>${escapeHtml(tr("editor.panel.metric.max"))}<input type="number" data-m-key="max" data-num="1" value="${m.max ?? 100}"/></label>
          <label>${escapeHtml(tr("editor.panel.metric.alert_above"))}<input type="number" data-m-key="alert_above" data-num="1" value="${m.alert_above ?? ""}"/></label>
        </div>
        <div class="ed-btn-row">
          <button type="button" data-del-metric="${i}">${escapeHtml(tr("editor.panel.metric.remove"))}</button>
        </div>
      </div>
    `).join("");

    const flagsHtml = (this._config.flags || []).map((raw, i) => {
      const f = typeof raw === "string" ? { entity: raw, label: "" } : (raw || {});
      return `
        <div class="ed-row" data-flag-idx="${i}">
          <div class="ed-grid-2">
            <label>${escapeHtml(tr("editor.panel.flag.label"))}<input data-f-key="label" value="${escapeHtml(f.label || "")}" placeholder="K3S"/></label>
            <label>${escapeHtml(tr("editor.panel.flag.entity"))}<input data-f-key="entity" value="${escapeHtml(f.entity || "")}" placeholder="switch.service"/></label>
          </div>
          <div class="ed-btn-row">
            <button type="button" data-del-flag="${i}">${escapeHtml(tr("editor.panel.flag.remove"))}</button>
          </div>
        </div>
      `;
    }).join("");

    this.shadowRoot.innerHTML = `
      <style>${EDITOR_CSS}</style>
      <datalist id="jp-list">${jpOptions}</datalist>
      <div class="ed-section">
        <div class="ed-heading">${escapeHtml(tr("editor.panel.section_general"))}</div>
        <div id="ha-form-host"></div>
      </div>
      <div class="ed-section">
        <div class="ed-heading">${escapeHtml(tr("editor.panel.section_metrics"))} (${(this._config.metrics || []).length})</div>
        ${metricsHtml}
        <button type="button" class="primary" id="add-metric">${escapeHtml(tr("editor.panel.metric.add"))}</button>
      </div>
      <div class="ed-section">
        <div class="ed-heading">${escapeHtml(tr("editor.panel.section_flags"))} (${(this._config.flags || []).length})</div>
        ${flagsHtml}
        <button type="button" class="primary" id="add-flag">${escapeHtml(tr("editor.panel.flag.add"))}</button>
      </div>
    `;

    const formHost = this.shadowRoot.getElementById("ha-form-host");
    if (typeof customElements !== "undefined" && customElements.get("ha-form")) {
      const form = document.createElement("ha-form");
      form.hass = this._hass;
      form.data = this._config;
      form.schema = buildPanelFormSchema(this._hass);
      form.computeLabel = (s) => t(this._hass, `editor.panel.fields.${s.name}`, s.name);
      form.addEventListener("value-changed", (ev) => {
        const next = { ...this._config, ...(ev.detail?.value || {}) };
        this._emit(next);
      });
      formHost.appendChild(form);
    } else {
      formHost.innerHTML = `
        <div class="ed-grid-2">
          <label>${escapeHtml(tr("editor.panel.fields.archetype"))}
            <select id="fb-archetype">
              ${["ordnance", "manifest", "hex-matrix", "alert"].map((a) => `<option value="${a}" ${this._config.archetype === a ? "selected" : ""}>${a}</option>`).join("")}
            </select>
          </label>
          <label>${escapeHtml(tr("editor.panel.fields.title"))}<input id="fb-title" value="${escapeHtml(this._config.title || "")}"/></label>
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
        { code: `M0${n}`, label: `${tr("editor.panel.metric.default_label")} ${n}`, jp: JP_GLYPHS.load, entity: "", min: 0, max: 100 },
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

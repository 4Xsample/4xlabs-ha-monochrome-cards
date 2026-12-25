import { fireEvent } from "../core/actions.js";
import { escapeHtml } from "../core/telemetry.js";

const FRAME_EDITOR_SCHEMA = [
  {
    name: "frame_style",
    selector: {
      select: {
        mode: "dropdown",
        options: [
          { value: "stepped", label: "Esglaonat 45° (estil LilyGO T5)" },
          { value: "ordnance", label: "Mil-Spec Octogonal" },
          { value: "manifest", label: "Etiqueta Tèrmica Asimètrica" },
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
      { name: "jp_tag", selector: { text: {} } },
      {
        name: "chamfer",
        selector: {
          select: {
            mode: "dropdown",
            options: [
              { value: "auto", label: "Automàtic" },
              { value: "oct", label: "Octogonal" },
              { value: "asym", label: "Asimètric" },
              { value: "step", label: "Tall superior dret" },
              { value: "rect", label: "Recte (0px)" },
            ],
          },
        },
      },
    ],
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "negative_header", selector: { boolean: {} } },
      { name: "hatch_bands", selector: { boolean: {} } },
      { name: "hex_dump", selector: { boolean: {} } },
      { name: "barcode", selector: { boolean: {} } },
      { name: "registration_marks", selector: { boolean: {} } },
      { name: "signature", selector: { boolean: {} } },
    ],
  },
  {
    name: "hex_entities",
    selector: { entity: { multiple: true } },
  },
];

const FRAME_LABELS = {
  frame_style: "Estil de xassís",
  title: "Títol de capçalera",
  code: "Codi del mòdul",
  jp_tag: "Glif japonès",
  chamfer: "Xamflà a 45°",
  negative_header: "Capçalera en negatiu",
  hatch_bands: "Bandes diagonals 45°",
  hex_dump: "Peu amb array hex viu",
  barcode: "Codi de barres SVG",
  registration_marks: "Marques de registre (+)",
  signature: "Signatura 4Xsample",
  hex_entities: "Entitats per alimentar el hex del peu",
};

export class McFrameCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
  }

  setConfig(config) {
    this._config = { cards: [], hex_entities: [], ...config };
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

  _render() {
    if (!this.shadowRoot) return;
    const cardsJson = JSON.stringify(this._config.cards || [], null, 2);

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; font-family: var(--ha-font-family-body, sans-serif); }
        .box { border: 1px solid var(--divider-color, #444); padding: 12px; margin-bottom: 12px; }
        .hdr { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--primary-color); margin-bottom: 10px; }
        textarea { width: 100%; min-height: 110px; font-family: monospace; font-size: 11px; background: var(--card-background-color, #111); color: var(--primary-text-color, #eee); border: 1px solid var(--divider-color, #555); padding: 8px; box-sizing: border-box; }
        .hint { font-size: 11px; color: var(--secondary-text-color); margin-bottom: 6px; }
        .err { font-size: 11px; color: var(--error-color, #f28b82); margin-top: 4px; }
      </style>
      <div class="box">
        <div class="hdr">Xassís Monochrome Cyberpunk</div>
        <div id="ha-form-host"></div>
      </div>
      <div class="box">
        <div class="hdr">Targetes filles (JSON / YAML)</div>
        <div class="hint">Defineix les targetes que van dins del xassís (o edita l'array cards directament a l'editor de codi YAML de HA).</div>
        <textarea id="cards-json">${escapeHtml(cardsJson)}</textarea>
        <div class="err" id="json-err"></div>
      </div>
    `;

    const host = this.shadowRoot.getElementById("ha-form-host");
    if (typeof customElements !== "undefined" && customElements.get("ha-form")) {
      const form = document.createElement("ha-form");
      form.hass = this._hass;
      form.data = this._config;
      form.schema = FRAME_EDITOR_SCHEMA;
      form.computeLabel = (s) => FRAME_LABELS[s.name] || s.name;
      form.addEventListener("value-changed", (ev) => {
        this._emit({ ...this._config, ...(ev.detail?.value || {}) });
      });
      host.appendChild(form);
    }

    const ta = this.shadowRoot.getElementById("cards-json");
    const errEl = this.shadowRoot.getElementById("json-err");
    ta?.addEventListener("change", () => {
      try {
        const parsed = JSON.parse(ta.value);
        if (!Array.isArray(parsed)) throw new Error("Ha de ser un array de targetes.");
        errEl.textContent = "";
        this._emit({ ...this._config, cards: parsed });
      } catch (e) {
        errEl.textContent = `Error JSON: ${e.message}`;
      }
    });
  }
}

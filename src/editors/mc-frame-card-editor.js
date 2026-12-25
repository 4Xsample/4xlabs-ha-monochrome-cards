import { fireEvent } from "../core/actions.js";
import { resolveLanguage, t } from "../core/i18n.js";
import { escapeHtml } from "../core/telemetry.js";

function buildFrameEditorSchema(hass) {
  return [
    {
      name: "frame_style",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "stepped", label: t(hass, "editor.frame.style_stepped") },
            { value: "ordnance", label: t(hass, "editor.frame.style_ordnance") },
            { value: "manifest", label: t(hass, "editor.frame.style_manifest") },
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
                { value: "auto", label: t(hass, "editor.common.chamfer_auto") },
                { value: "oct", label: t(hass, "editor.common.chamfer_oct") },
                { value: "asym", label: t(hass, "editor.common.chamfer_asym") },
                { value: "step", label: t(hass, "editor.common.chamfer_step") },
                { value: "rect", label: t(hass, "editor.common.chamfer_rect") },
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
        { name: "seamless_children", selector: { boolean: {} } },
      ],
    },
  ];
}

export class McFrameCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { cards: [] };
    this._hass = null;
    this._lovelace = null;
    this._mounted = false;
    this._haForm = null;
    this._stackEditor = null;
    this._stackLoading = false;
    this._lastCardsJson = "";
    this._lang = null;
  }

  setConfig(config) {
    this._config = { cards: [], ...config };
    if (!this._mounted) {
      this._mount();
    } else {
      this._syncForm();
      this._syncStackEditor();
    }
  }

  set hass(hass) {
    this._hass = hass;
    const nextLang = resolveLanguage(hass);
    if (this._mounted && this._lang !== nextLang) {
      this._lang = nextLang;
      this._updateLabels();
    }
    if (this._haForm) this._haForm.hass = hass;
    if (this._stackEditor) this._stackEditor.hass = hass;
  }

  set lovelace(lovelace) {
    this._lovelace = lovelace;
    if (this._stackEditor) this._stackEditor.lovelace = lovelace;
  }

  _emit(next) {
    this._config = next;
    fireEvent(this, "config-changed", { config: next });
  }

  _updateLabels() {
    if (!this.shadowRoot) return;
    const hChassis = this.shadowRoot.getElementById("hdr-chassis");
    const hChildren = this.shadowRoot.getElementById("hdr-children");
    if (hChassis) hChassis.textContent = t(this._hass, "editor.frame.section_chassis");
    if (hChildren) hChildren.textContent = t(this._hass, "editor.frame.section_children");
    if (this._haForm) {
      this._haForm.schema = buildFrameEditorSchema(this._hass);
      this._haForm.computeLabel = (s) => t(this._hass, `editor.frame.fields.${s.name}`, s.name);
    }
  }

  _mount() {
    if (!this.shadowRoot) return;
    this._lang = resolveLanguage(this._hass);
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
        <div class="hdr" id="hdr-chassis">${escapeHtml(t(this._hass, "editor.frame.section_chassis"))}</div>
        <div id="ha-form-host"></div>
      </div>
      <div class="box">
        <div class="hdr" id="hdr-children">${escapeHtml(t(this._hass, "editor.frame.section_children"))}</div>
        <div id="children-host"></div>
      </div>
    `;
    this._mounted = true;

    const formHost = this.shadowRoot.getElementById("ha-form-host");
    if (typeof customElements !== "undefined" && customElements.get("ha-form")) {
      const form = document.createElement("ha-form");
      form.hass = this._hass;
      form.data = this._config;
      form.schema = buildFrameEditorSchema(this._hass);
      form.computeLabel = (s) => t(this._hass, `editor.frame.fields.${s.name}`, s.name);
      form.addEventListener("value-changed", (ev) => {
        this._emit({ ...this._config, ...(ev.detail?.value || {}) });
      });
      formHost.appendChild(form);
      this._haForm = form;
    }

    this._initStackEditor();
  }

  _syncForm() {
    if (this._haForm) {
      this._haForm.data = this._config;
      if (this._hass) this._haForm.hass = this._hass;
    }
  }

  async _initStackEditor() {
    if (this._stackEditor || this._stackLoading) return;
    const host = this.shadowRoot?.getElementById("children-host");
    if (!host) return;

    if (typeof window !== "undefined" && typeof window.loadCardHelpers === "function") {
      this._stackLoading = true;
      try {
        const helpers = await window.loadCardHelpers();
        const vstack = await helpers.createCardElement({ type: "vertical-stack", cards: [] });
        if (vstack?.constructor && typeof vstack.constructor.getConfigElement === "function") {
          const stackEditor = await vstack.constructor.getConfigElement();
          stackEditor.hass = this._hass;
          stackEditor.lovelace = this._lovelace;
          const cards = Array.isArray(this._config.cards) ? this._config.cards : [];
          this._lastCardsJson = JSON.stringify(cards);
          stackEditor.setConfig({ type: "vertical-stack", cards });
          stackEditor.addEventListener("config-changed", (ev) => {
            ev.stopPropagation();
            const updatedCards = ev.detail?.config?.cards;
            if (Array.isArray(updatedCards)) {
              this._lastCardsJson = JSON.stringify(updatedCards);
              this._emit({ ...this._config, cards: updatedCards });
            }
          });
          host.innerHTML = "";
          host.appendChild(stackEditor);
          this._stackEditor = stackEditor;
          return;
        }
      } catch (_err) {
        // Fall through to JSON fallback below
      } finally {
        this._stackLoading = false;
      }
    }

    this._renderJsonFallback(host);
  }

  _syncStackEditor() {
    const cards = Array.isArray(this._config.cards) ? this._config.cards : [];
    const nextJson = JSON.stringify(cards);
    if (nextJson === this._lastCardsJson) return;
    this._lastCardsJson = nextJson;
    if (this._stackEditor) {
      this._stackEditor.setConfig({ type: "vertical-stack", cards });
    } else {
      const ta = this.shadowRoot?.getElementById("cards-json");
      if (ta) ta.value = JSON.stringify(cards, null, 2);
    }
  }

  _renderJsonFallback(host) {
    const cardsJson = JSON.stringify(this._config.cards || [], null, 2);
    this._lastCardsJson = JSON.stringify(this._config.cards || []);
    host.innerHTML = `
      <div class="hint">${escapeHtml(t(this._hass, "editor.frame.fallback_hint"))}</div>
      <textarea id="cards-json">${escapeHtml(cardsJson)}</textarea>
      <div class="err" id="json-err"></div>
    `;
    const ta = host.querySelector("#cards-json");
    const errEl = host.querySelector("#json-err");
    ta?.addEventListener("change", () => {
      try {
        const parsed = JSON.parse(ta.value);
        if (!Array.isArray(parsed)) throw new Error(t(this._hass, "editor.common.json_array_error"));
        errEl.textContent = "";
        this._lastCardsJson = JSON.stringify(parsed);
        this._emit({ ...this._config, cards: parsed });
      } catch (e) {
        errEl.textContent = `${t(this._hass, "editor.common.json_parse_error")} ${e.message}`;
      }
    });
  }
}

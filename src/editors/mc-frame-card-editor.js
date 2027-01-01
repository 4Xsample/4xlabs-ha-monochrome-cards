import { resolveLanguage, t } from "../core/i18n.js";
import { escapeHtml } from "../core/telemetry.js";
import {
  BASE_EDITOR_CSS,
  McBaseCardEditor,
  McFormHost,
  buildChamferOptions,
  buildDetailField,
  renderEditorHeading,
} from "../core/editor-base.js";

function buildFrameEditorSchema(hass, data) {
  const style = data?.frame_style || "stepped";
  const aesthetics = [
    { name: "chamfer", selector: { select: { mode: "dropdown", options: buildChamferOptions(hass, true) } } },
    { name: "hatch_bands", selector: { boolean: {} } },
    { name: "hex_dump", selector: { boolean: {} } },
    { name: "jp_glyphs", selector: { boolean: {} } },
    { name: "barcode", selector: { boolean: {} } },
    { name: "signature", selector: { boolean: {} } },
    { name: "seamless_children", selector: { boolean: {} } },
  ];
  if (style === "stepped") {
    aesthetics.splice(2, 0, { name: "registration_marks", selector: { boolean: {} } });
  } else {
    aesthetics.splice(1, 0, { name: "negative_header", selector: { boolean: {} } });
  }

  return [
    buildDetailField(hass),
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
    { name: "title", selector: { text: {} } },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_extra"),
      schema: [
        {
          type: "grid",
          name: "",
          schema: [
            { name: "code", selector: { text: {} } },
            { name: "jp_tag", selector: { text: {} } },
          ],
        },
      ],
    },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_ornaments_advanced"),
      schema: [{ type: "grid", name: "", schema: aesthetics }],
    },
  ];
}

export class McFrameCardEditor extends McBaseCardEditor {
  constructor() {
    super();
    this._lovelace = null;
    this._stackEditor = null;
    this._stackLoading = false;
    this._lastCardsJson = "";
  }

  _normalizeConfig(config) {
    return { detall: "standard", cards: [], ...config };
  }

  set hass(hass) {
    super.hass = hass;
    if (this._stackEditor) this._stackEditor.hass = hass;
  }

  set lovelace(lovelace) {
    this._lovelace = lovelace;
    if (this._stackEditor) this._stackEditor.lovelace = lovelace;
  }

  _mountEditor() {
    if (!this.shadowRoot) return;
    this._lang = resolveLanguage(this._hass);
    this.shadowRoot.innerHTML = `
      <style>${BASE_EDITOR_CSS}</style>
      <div class="mc-ed-section">
        ${renderEditorHeading("hdr-chassis", t(this._hass, "editor.frame.section_chassis"))}
        <div id="main-form"></div>
      </div>
      <div class="mc-ed-section">
        ${renderEditorHeading("hdr-children", t(this._hass, "editor.frame.section_children"))}
        <div id="children-host"></div>
      </div>
    `;
    this._mounted = true;

    this._mainForm = new McFormHost(this.shadowRoot.getElementById("main-form"), {
      buildSchema: buildFrameEditorSchema,
      computeLabel: (hass, s) => t(hass, `editor.frame.fields.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      onChange: (next) => {
        const merged = { ...this._config, ...next };
        this._emit(merged);
        this._mainForm.setData(merged, merged.frame_style || "stepped");
      },
    });
    this._mainForm.mount(this._hass, this._config, this._config.frame_style || "stepped");

    this._initStackEditor();
  }

  _syncEditor() {
    if (this._mainForm) {
      this._mainForm.setData(this._config, this._config.frame_style || "stepped");
    }
    this._syncStackEditor();
  }

  _onLanguageChanged() {
    const hChassis = this.shadowRoot?.getElementById("hdr-chassis");
    const hChildren = this.shadowRoot?.getElementById("hdr-children");
    if (hChassis) hChassis.textContent = t(this._hass, "editor.frame.section_chassis");
    if (hChildren) hChildren.textContent = t(this._hass, "editor.frame.section_children");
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
      <div class="mc-ed-hint">${escapeHtml(t(this._hass, "editor.frame.fallback_hint"))}</div>
      <textarea class="mc-ed-textarea" id="cards-json">${escapeHtml(cardsJson)}</textarea>
      <div class="mc-ed-err" id="json-err"></div>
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

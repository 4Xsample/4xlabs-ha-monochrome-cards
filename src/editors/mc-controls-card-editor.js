import { resolveLanguage, t } from "../core/i18n.js";
import {
  BASE_EDITOR_CSS,
  McBaseCardEditor,
  McFormHost,
  McRepeatableList,
  buildChamferOptions,
  buildDetailField,
  renderEditorHeading,
} from "../core/editor-base.js";

function buildControlsMainSchema(hass) {
  return [
    buildDetailField(hass),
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
            { name: "columns", selector: { number: { min: 0, max: 6, mode: "box" } } },
            { name: "compact", selector: { boolean: {} } },
          ],
        },
      ],
    },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_ornaments_advanced"),
      schema: [
        {
          type: "grid",
          name: "",
          schema: [
            { name: "bordered", selector: { boolean: {} } },
            { name: "chamfer", selector: { select: { mode: "dropdown", options: buildChamferOptions(hass, false) } } },
            { name: "chamfer_size", selector: { number: { min: 4, max: 24, mode: "box" } } },
            { name: "hatch_bands", selector: { boolean: {} } },
            { name: "jp_glyphs", selector: { boolean: {} } },
          ],
        },
      ],
    },
  ];
}

function buildControlItemSchema() {
  return [
    { name: "entity", selector: { entity: {} } },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "label", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        { name: "jp", selector: { text: {} } },
        { name: "active_state", selector: { text: {} } },
      ],
    },
    { name: "show_state", selector: { boolean: {} } },
    { name: "tap_action", selector: { ui_action: {} } },
    { name: "hold_action", selector: { ui_action: {} } },
  ];
}

export class McControlsCardEditor extends McBaseCardEditor {
  _normalizeConfig(config) {
    return { detall: "standard", controls: [], ...config };
  }

  _mountEditor() {
    if (!this.shadowRoot) return;
    this._lang = resolveLanguage(this._hass);
    this.shadowRoot.innerHTML = `
      <style>${BASE_EDITOR_CSS}</style>
      <div class="mc-ed-section">
        ${renderEditorHeading("hdr-main", t(this._hass, "editor.controls.section_main"))}
        <div id="main-form"></div>
      </div>
      <div class="mc-ed-section" id="controls-host"></div>
    `;
    this._mounted = true;

    this._mainForm = new McFormHost(this.shadowRoot.getElementById("main-form"), {
      buildSchema: buildControlsMainSchema,
      computeLabel: (hass, s) => t(hass, `editor.controls.fields.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      onChange: (next) => this._emit({ ...this._config, ...next }),
    });
    this._mainForm.mount(this._hass, this._config, "default");

    this._controlsList = new McRepeatableList(this.shadowRoot.getElementById("controls-host"), {
      titleKey: "editor.controls.section_items",
      addKey: "editor.controls.add_item",
      emptyItem: (hass, n) => ({ entity: "", label: `${t(hass, "editor.controls.default_label")} ${n + 1}`, icon: "", show_state: false }),
      buildItemSchema: buildControlItemSchema,
      computeItemLabel: (hass, s) => t(hass, `editor.controls.item_fields.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      summarizeItem: (hass, item, idx) => ({
        title: item.label || item.entity || `#${idx + 1}`,
        meta: item.label && item.entity ? item.entity : "",
      }),
      onChange: (controls) => this._emit({ ...this._config, controls }),
    });
    this._controlsList.mount(this._hass, this._config.controls || []);

    this._lists = [this._controlsList];
  }

  _syncEditor() {
    if (this._mainForm) this._mainForm.setData(this._config);
    if (this._controlsList) this._controlsList.setItems(this._config.controls || []);
  }

  _onLanguageChanged() {
    const hdr = this.shadowRoot?.getElementById("hdr-main");
    if (hdr) hdr.textContent = t(this._hass, "editor.controls.section_main");
  }
}

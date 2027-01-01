import { resolveLanguage, t } from "../core/i18n.js";
import {
  BASE_EDITOR_CSS,
  McBaseCardEditor,
  McFormHost,
  buildChamferOptions,
  buildDetailField,
  renderEditorHeading,
} from "../core/editor-base.js";

function buildHeaderSchema(hass, data) {
  const style = data?.header_style || "rule";
  const aesthetics = [
    { name: "jp_tag", selector: { text: {} } },
    { name: "jp_glyphs", selector: { boolean: {} } },
    { name: "hatch_band", selector: { boolean: {} } },
  ];
  if (style === "bar") {
    aesthetics.push(
      { name: "negative", selector: { boolean: {} } },
      {
        name: "chamfer",
        selector: { select: { mode: "dropdown", options: buildChamferOptions(hass, false) } },
      },
      { name: "chamfer_size", selector: { number: { min: 4, max: 24, mode: "box" } } },
    );
  }
  return [
    buildDetailField(hass),
    {
      type: "grid",
      name: "",
      schema: [
        { name: "title", selector: { text: {} } },
        {
          name: "header_style",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "rule", label: t(hass, "editor.header.style_rule") },
                { value: "bar", label: t(hass, "editor.header.style_bar") },
                { value: "stepped", label: t(hass, "editor.header.style_stepped") },
              ],
            },
          },
        },
      ],
    },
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
            { name: "icon", selector: { icon: {} } },
          ],
        },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "subtitle", selector: { text: {} } },
            { name: "subtitle_entity", selector: { entity: {} } },
          ],
        },
        { name: "badge_entity", selector: { entity: {} } },
      ],
    },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_ornaments_advanced"),
      schema: aesthetics,
    },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_interactions"),
      schema: [{ name: "tap_action", selector: { ui_action: {} } }],
    },
  ];
}

export class McHeaderCardEditor extends McBaseCardEditor {
  _normalizeConfig(config) {
    return { detall: "standard", ...config };
  }

  _mountEditor() {
    if (!this.shadowRoot) return;
    this._lang = resolveLanguage(this._hass);
    this.shadowRoot.innerHTML = `
      <style>${BASE_EDITOR_CSS}</style>
      <div class="mc-ed-section">
        ${renderEditorHeading("hdr-main", t(this._hass, "editor.header.section_main"))}
        <div id="main-form"></div>
      </div>
    `;
    this._mounted = true;
    this._mainForm = new McFormHost(this.shadowRoot.getElementById("main-form"), {
      buildSchema: buildHeaderSchema,
      computeLabel: (hass, s) => t(hass, `editor.header.fields.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      onChange: (next) => {
        const merged = { ...this._config, ...next };
        this._emit(merged);
        this._mainForm.setData(merged, merged.header_style || "rule");
      },
    });
    this._mainForm.mount(this._hass, this._config, this._config.header_style || "rule");
  }

  _syncEditor() {
    if (this._mainForm) {
      this._mainForm.setData(this._config, this._config.header_style || "rule");
    }
  }

  _onLanguageChanged() {
    const hdr = this.shadowRoot?.getElementById("hdr-main");
    if (hdr) hdr.textContent = t(this._hass, "editor.header.section_main");
  }
}

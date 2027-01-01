import { resolveLanguage, t } from "../core/i18n.js";
import { withRuleAliases } from "../core/rules.js";
import { escapeHtml } from "../core/telemetry.js";
import {
  BASE_EDITOR_CSS,
  McBaseCardEditor,
  McFormHost,
  McRepeatableList,
  buildBarStyleOptions,
  buildChamferOptions,
  buildDetailField,
  buildRuleSchema,
  renderEditorHeading,
} from "../core/editor-base.js";

function buildTileSchema(hass, data) {
  const showBar = Boolean(data?.show_bar);
  const barFields = [
    { name: "show_bar", selector: { boolean: {} } },
  ];
  if (showBar) {
    barFields.push(
      { name: "bar_style", selector: { select: { mode: "dropdown", options: buildBarStyleOptions(hass) } } },
      { name: "min", selector: { number: { mode: "box" } } },
      { name: "max", selector: { number: { mode: "box" } } },
    );
  }

  return [
    buildDetailField(hass),
    { name: "entity", selector: { entity: {} } },
    { name: "name", selector: { text: {} } },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_extra"),
      schema: [
        {
          type: "grid",
          name: "",
          schema: [
            { name: "icon", selector: { icon: {} } },
            { name: "code", selector: { text: {} } },
            {
              name: "layout",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "horizontal", label: t(hass, "editor.tile.layout_horizontal") },
                    { value: "vertical", label: t(hass, "editor.tile.layout_vertical") },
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
            { name: "secondary_entity", selector: { entity: {} } },
            { name: "subtitle", selector: { text: {} } },
          ],
        },
      ],
    },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_alerts"),
      schema: [
        { name: "invert_when_on", selector: { boolean: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "alert_above", selector: { number: { mode: "box" } } },
            { name: "alert_below", selector: { number: { mode: "box" } } },
            { name: "alert_state", selector: { text: {} } },
          ],
        },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "attribute", selector: { text: {} } },
            { name: "decimals", selector: { number: { min: 0, max: 4, mode: "box" } } },
            { name: "unit", selector: { text: {} } },
          ],
        },
      ],
    },
    {
      type: "grid",
      name: "",
      schema: barFields,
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
            { name: "chamfer", selector: { select: { mode: "dropdown", options: buildChamferOptions(hass, false) } } },
            { name: "chamfer_size", selector: { number: { min: 4, max: 24, mode: "box" } } },
            { name: "jp_tag", selector: { text: {} } },
            { name: "hatch_band", selector: { boolean: {} } },
          ],
        },
      ],
    },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_interactions"),
      schema: [
        { name: "tap_action", selector: { ui_action: {} } },
        { name: "hold_action", selector: { ui_action: {} } },
      ],
    },
  ];
}

function buildSubButtonSchema() {
  return [
    { name: "entity", selector: { entity: {} } },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "label", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        { name: "show_state", selector: { boolean: {} } },
        { name: "active_state", selector: { text: {} } },
      ],
    },
    { name: "tap_action", selector: { ui_action: {} } },
  ];
}

export class McTileCardEditor extends McBaseCardEditor {
  _normalizeConfig(config) {
    return { detall: "standard", sub_buttons: [], rules: [], ...withRuleAliases(config) };
  }

  _schemaKey(cfg) {
    return cfg?.show_bar ? "bar" : "nobar";
  }

  _mountEditor() {
    if (!this.shadowRoot) return;
    this._lang = resolveLanguage(this._hass);
    this.shadowRoot.innerHTML = `
      <style>${BASE_EDITOR_CSS}</style>
      <div class="mc-ed-section">
        ${renderEditorHeading("hdr-main", t(this._hass, "editor.tile.section_main"))}
        <div class="mc-ed-hint" id="choice-hint">${escapeHtml(t(this._hass, "editor.tile.choice_hint"))}</div>
        <div id="main-form"></div>
      </div>
      <div class="mc-ed-section" id="sub-buttons-host"></div>
      <div class="mc-ed-section" id="rules-host"></div>
    `;
    this._mounted = true;

    this._mainForm = new McFormHost(this.shadowRoot.getElementById("main-form"), {
      buildSchema: buildTileSchema,
      computeLabel: (hass, s) => t(hass, `editor.tile.fields.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      onChange: (next) => {
        const merged = { ...this._config, ...next };
        this._emit(merged);
        this._mainForm.setData(merged, this._schemaKey(merged));
      },
    });
    this._mainForm.mount(this._hass, this._config, this._schemaKey(this._config));

    this._subList = new McRepeatableList(this.shadowRoot.getElementById("sub-buttons-host"), {
      titleKey: "editor.tile.section_sub_buttons",
      hintKey: "editor.tile.sub_buttons_hint",
      addKey: "editor.tile.add_sub_button",
      emptyItem: () => ({ entity: "", label: "", icon: "", show_state: false }),
      buildItemSchema: buildSubButtonSchema,
      computeItemLabel: (hass, s) => t(hass, `editor.tile.sub_fields.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      summarizeItem: (hass, item, idx) => ({
        title: item.label || item.entity || `${t(hass, "editor.tile.sub_default")} ${idx + 1}`,
        meta: item.label && item.entity ? item.entity : "",
      }),
      onChange: (sub_buttons) => this._emit({ ...this._config, sub_buttons }),
    });
    this._subList.mount(this._hass, this._config.sub_buttons || []);

    this._rulesList = new McRepeatableList(this.shadowRoot.getElementById("rules-host"), {
      titleKey: "editor.rules.section_title",
      hintKey: "editor.rules.section_hint",
      addKey: "editor.rules.add",
      emptyItem: () => ({ op: "eq", value: "", label: "", invert: false }),
      buildItemSchema: (hass) => buildRuleSchema(hass, { includeSubtext: true, includeJp: true }),
      computeItemLabel: (hass, s) => t(hass, `editor.rules.fields.${s.name}`, s.name),
      summarizeItem: (hass, r, idx) => ({
        title: r.label || `${r.op || "eq"} ${r.value ?? ""}`.trim() || `#${idx + 1}`,
        meta: [r.entity || "", r.invert ? "[NEG]" : ""].filter(Boolean).join(" "),
      }),
      onChange: (rules) => this._emit({ ...this._config, rules }),
    });
    this._rulesList.mount(this._hass, this._config.rules || []);

    this._lists = [this._subList, this._rulesList];
  }

  _syncEditor() {
    if (this._mainForm) this._mainForm.setData(this._config, this._schemaKey(this._config));
    if (this._subList) this._subList.setItems(this._config.sub_buttons || []);
    if (this._rulesList) this._rulesList.setItems(this._config.rules || []);
  }

  _onLanguageChanged() {
    const hdr = this.shadowRoot?.getElementById("hdr-main");
    if (hdr) hdr.textContent = t(this._hass, "editor.tile.section_main");
    const hint = this.shadowRoot?.getElementById("choice-hint");
    if (hint) hint.textContent = t(this._hass, "editor.tile.choice_hint");
  }
}

import { resolveLanguage, t } from "../core/i18n.js";
import { withRuleAliases } from "../core/rules.js";
import { escapeHtml } from "../core/telemetry.js";
import {
  BASE_EDITOR_CSS,
  McBaseCardEditor,
  McFormHost,
  McRepeatableList,
  buildBarStyleOptions,
  buildDetailField,
  buildRuleSchema,
  renderEditorHeading,
} from "../core/editor-base.js";

function buildStatusSchema(hass, data) {
  const showBar = data?.show_bar !== false;
  const barFields = [{ name: "show_bar", selector: { boolean: {} } }];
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
    { name: "label", selector: { text: {} } },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_extra"),
      schema: [
        {
          type: "grid",
          name: "",
          schema: [
            { name: "title", selector: { text: {} } },
            { name: "code", selector: { text: {} } },
            { name: "icon", selector: { icon: {} } },
          ],
        },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "status_entity", selector: { entity: {} } },
            { name: "status_default", selector: { text: {} } },
          ],
        },
      ],
    },
    {
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.common.section_alerts"),
      schema: [
        {
          type: "grid",
          name: "",
          schema: [
            { name: "alert_below", selector: { number: { mode: "box" } } },
            { name: "alert_above", selector: { number: { mode: "box" } } },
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
      type: "expandable",
      flatten: true,
      title: t(hass, "editor.status.section_action_box"),
      schema: [
        {
          type: "grid",
          name: "",
          schema: [
            { name: "action_header", selector: { text: {} } },
            { name: "action_text", selector: { text: {} } },
          ],
        },
        { name: "action_tap_action", selector: { ui_action: {} } },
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
            { name: "hatch_bands", selector: { boolean: {} } },
            { name: "registration_marks", selector: { boolean: {} } },
            { name: "hex_dump", selector: { boolean: {} } },
            { name: "jp_glyphs", selector: { boolean: {} } },
            { name: "jp_tag", selector: { text: {} } },
            { name: "signature", selector: { boolean: {} } },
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

function buildFooterEntitySchema() {
  return [
    { name: "entity", selector: { entity: {} } },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "label", selector: { text: {} } },
        { name: "decimals", selector: { number: { min: 0, max: 4, mode: "box" } } },
        { name: "unit", selector: { text: {} } },
      ],
    },
  ];
}

export class McStatusCardEditor extends McBaseCardEditor {
  _normalizeConfig(config) {
    return { detall: "standard", status_rules: [], footer_entities: [], ...withRuleAliases(config) };
  }

  _schemaKey(cfg) {
    return cfg?.show_bar === false ? "nobar" : "bar";
  }

  _mountEditor() {
    if (!this.shadowRoot) return;
    this._lang = resolveLanguage(this._hass);
    this.shadowRoot.innerHTML = `
      <style>${BASE_EDITOR_CSS}</style>
      <div class="mc-ed-section">
        ${renderEditorHeading("hdr-main", t(this._hass, "editor.status.section_main"))}
        <div class="mc-ed-hint" id="choice-hint">${escapeHtml(t(this._hass, "editor.status.choice_hint"))}</div>
        <div id="main-form"></div>
      </div>
      <div class="mc-ed-section" id="rules-host"></div>
      <div class="mc-ed-section" id="footer-host"></div>
    `;
    this._mounted = true;

    this._mainForm = new McFormHost(this.shadowRoot.getElementById("main-form"), {
      buildSchema: buildStatusSchema,
      computeLabel: (hass, s) => t(hass, `editor.status.fields.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      onChange: (next) => {
        const merged = { ...this._config, ...next };
        this._emit(merged);
        this._mainForm.setData(merged, this._schemaKey(merged));
      },
    });
    this._mainForm.mount(this._hass, this._config, this._schemaKey(this._config));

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
      onChange: (status_rules) => this._emit({ ...this._config, status_rules }),
    });
    this._rulesList.mount(this._hass, this._config.status_rules || []);

    this._footerList = new McRepeatableList(this.shadowRoot.getElementById("footer-host"), {
      titleKey: "editor.status.section_footer",
      addKey: "editor.status.add_footer",
      emptyItem: () => ({ entity: "", label: "" }),
      buildItemSchema: buildFooterEntitySchema,
      computeItemLabel: (hass, s) => t(hass, `editor.common.fields.${s.name}`, s.name),
      summarizeItem: (hass, item, idx) => ({
        title: item.label || item.entity || `#${idx + 1}`,
        meta: item.label && item.entity ? item.entity : "",
      }),
      onChange: (footer_entities) => this._emit({ ...this._config, footer_entities }),
    });
    this._footerList.mount(this._hass, this._config.footer_entities || []);

    this._lists = [this._rulesList, this._footerList];
  }

  _syncEditor() {
    if (this._mainForm) this._mainForm.setData(this._config, this._schemaKey(this._config));
    if (this._rulesList) this._rulesList.setItems(this._config.status_rules || []);
    if (this._footerList) this._footerList.setItems(this._config.footer_entities || []);
  }

  _onLanguageChanged() {
    const hdr = this.shadowRoot?.getElementById("hdr-main");
    if (hdr) hdr.textContent = t(this._hass, "editor.status.section_main");
    const hint = this.shadowRoot?.getElementById("choice-hint");
    if (hint) hint.textContent = t(this._hass, "editor.status.choice_hint");
  }
}

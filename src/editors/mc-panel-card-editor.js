import { resolveLanguage, t } from "../core/i18n.js";
import {
  BASE_EDITOR_CSS,
  McBaseCardEditor,
  McFormHost,
  McRepeatableList,
  buildChamferOptions,
  buildDetailField,
  buildRuleSchema,
  renderEditorHeading,
} from "../core/editor-base.js";

function buildPanelAestheticsFields(archetype) {
  const fields = [];
  if (archetype === "ordnance") {
    fields.push(
      { name: "negative_header", selector: { boolean: {} } },
      { name: "hatch_bands", selector: { boolean: {} } },
      { name: "datamatrix", selector: { boolean: {} } },
      { name: "hex_dump", selector: { boolean: {} } },
      { name: "jp_glyphs", selector: { boolean: {} } },
      { name: "signature", selector: { boolean: {} } },
    );
  } else if (archetype === "manifest") {
    fields.push(
      { name: "negative_header", selector: { boolean: {} } },
      { name: "barcode", selector: { boolean: {} } },
      { name: "hex_dump", selector: { boolean: {} } },
      { name: "jp_glyphs", selector: { boolean: {} } },
      { name: "signature", selector: { boolean: {} } },
    );
  } else if (archetype === "hex-matrix") {
    fields.push(
      { name: "hex_dump", selector: { boolean: {} } },
      { name: "jp_glyphs", selector: { boolean: {} } },
      { name: "signature", selector: { boolean: {} } },
    );
  } else {
    fields.push(
      { name: "hatch_bands", selector: { boolean: {} } },
      { name: "registration_marks", selector: { boolean: {} } },
      { name: "hex_dump", selector: { boolean: {} } },
      { name: "jp_glyphs", selector: { boolean: {} } },
      { name: "signature", selector: { boolean: {} } },
    );
  }
  return fields;
}

function buildPanelFormSchema(hass, data) {
  const archetype = data?.archetype || "ordnance";
  const archetypeOptions = [
    { value: "ordnance", label: t(hass, "editor.panel.archetype_ordnance") },
    { value: "manifest", label: t(hass, "editor.panel.archetype_manifest") },
    { value: "hex-matrix", label: t(hass, "editor.panel.archetype_hex_matrix") },
  ];
  if (archetype === "alert") {
    archetypeOptions.push({ value: "alert", label: t(hass, "editor.panel.archetype_alert_legacy") });
  }

  return [
    buildDetailField(hass),
    {
      name: "archetype",
      selector: { select: { mode: "dropdown", options: archetypeOptions } },
    },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "hero_entity", selector: { entity: {} } },
        { name: "hero_label", selector: { text: {} } },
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
            { name: "title", selector: { text: {} } },
            { name: "code", selector: { text: {} } },
            { name: "subtitle", selector: { text: {} } },
            { name: "subtitle_entity", selector: { entity: {} } },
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
      title: t(hass, "editor.common.section_ornaments_advanced"),
      schema: [
        {
          type: "grid",
          name: "",
          schema: [
            { name: "chamfer", selector: { select: { mode: "dropdown", options: buildChamferOptions(hass, true) } } },
            { name: "chamfer_size", selector: { number: { min: 4, max: 28, mode: "box" } } },
            { name: "jp_tag", selector: { text: {} } },
          ],
        },
        {
          type: "grid",
          name: "",
          schema: buildPanelAestheticsFields(archetype),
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

function buildPanelItemSchema(hass, item) {
  const kind = item?.kind || "bar";
  const schema = [
    {
      type: "grid",
      name: "",
      schema: [
        {
          name: "kind",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "bar", label: t(hass, "editor.panel.item.kind_bar") },
                { value: "value", label: t(hass, "editor.panel.item.kind_value") },
                { value: "flag", label: t(hass, "editor.panel.item.kind_flag") },
                { value: "action", label: t(hass, "editor.panel.item.kind_action") },
              ],
            },
          },
        },
        { name: "label", selector: { text: {} } },
      ],
    },
    { name: "entity", selector: { entity: {} } },
  ];

  if (kind === "bar") {
    schema.push(
      {
        type: "grid",
        name: "",
        schema: [
          { name: "code", selector: { text: {} } },
          { name: "jp", selector: { text: {} } },
          { name: "secondary_entity", selector: { entity: {} } },
          { name: "unit", selector: { text: {} } },
        ],
      },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "min", selector: { number: { mode: "box" } } },
          { name: "max", selector: { number: { mode: "box" } } },
          { name: "alert_above", selector: { number: { mode: "box" } } },
          { name: "alert_below", selector: { number: { mode: "box" } } },
        ],
      },
    );
  } else if (kind === "value") {
    schema.push(
      {
        type: "grid",
        name: "",
        schema: [
          { name: "code", selector: { text: {} } },
          { name: "jp", selector: { text: {} } },
          { name: "secondary_entity", selector: { entity: {} } },
          { name: "decimals", selector: { number: { min: 0, max: 4, mode: "box" } } },
          { name: "unit", selector: { text: {} } },
          { name: "alert_state", selector: { text: {} } },
        ],
      },
    );
  } else if (kind === "action") {
    schema.push(
      {
        type: "grid",
        name: "",
        schema: [
          { name: "icon", selector: { icon: {} } },
          { name: "alert_state", selector: { text: {} } },
        ],
      },
      { name: "tap_action", selector: { ui_action: {} } },
    );
  }

  return schema;
}

function getEffectiveItems(config) {
  if (Array.isArray(config.items)) return config.items;
  const converted = [];
  for (const m of config.metrics || []) {
    converted.push({ kind: "bar", ...m });
  }
  for (const f of config.flags || []) {
    const obj = typeof f === "string" ? { entity: f, label: "" } : (f || {});
    converted.push({ kind: "flag", ...obj });
  }
  return converted;
}

export class McPanelCardEditor extends McBaseCardEditor {
  _normalizeConfig(config) {
    return { detall: "standard", status_rules: [], ...config };
  }

  _mountEditor() {
    if (!this.shadowRoot) return;
    this._lang = resolveLanguage(this._hass);
    this.shadowRoot.innerHTML = `
      <style>${BASE_EDITOR_CSS}</style>
      <div class="mc-ed-section">
        ${renderEditorHeading("hdr-general", t(this._hass, "editor.panel.section_general"))}
        <div id="main-form"></div>
      </div>
      <div class="mc-ed-section" id="items-host"></div>
      <div class="mc-ed-section" id="rules-host"></div>
    `;
    this._mounted = true;

    this._mainForm = new McFormHost(this.shadowRoot.getElementById("main-form"), {
      buildSchema: buildPanelFormSchema,
      computeLabel: (hass, s) => t(hass, `editor.panel.fields.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      onChange: (next) => {
        const merged = { ...this._config, ...next };
        this._emit(merged);
        this._mainForm.setData(merged, merged.archetype || "ordnance");
      },
    });
    this._mainForm.mount(this._hass, this._config, this._config.archetype || "ordnance");

    this._itemsList = new McRepeatableList(this.shadowRoot.getElementById("items-host"), {
      titleKey: "editor.panel.section_items",
      hintKey: "editor.panel.items_hint",
      addKey: "editor.panel.item.add",
      emptyItem: (hass, n) => ({
        kind: "bar",
        code: `CH.${String(n + 1).padStart(2, "0")}`,
        label: `${t(hass, "editor.panel.item.default_label")} ${n + 1}`,
        entity: "",
        min: 0,
        max: 100,
      }),
      buildItemSchema: buildPanelItemSchema,
      computeItemLabel: (hass, s) => t(hass, `editor.panel.item.${s.name}`, t(hass, `editor.common.fields.${s.name}`, s.name)),
      getSchemaKey: (item) => item?.kind || "bar",
      summarizeItem: (hass, item, idx) => ({
        title: item.label || item.entity || `#${idx + 1}`,
        meta: `[${(item.kind || "bar").toUpperCase()}]${item.entity ? ` ${item.entity}` : ""}`,
      }),
      onChange: (items) => {
        const next = { ...this._config, items };
        delete next.metrics;
        delete next.flags;
        this._emit(next);
      },
    });
    this._itemsList.mount(this._hass, getEffectiveItems(this._config));

    this._rulesList = new McRepeatableList(this.shadowRoot.getElementById("rules-host"), {
      titleKey: "editor.rules.section_title",
      hintKey: "editor.rules.section_hint",
      addKey: "editor.rules.add",
      emptyItem: () => ({ op: "eq", value: "", label: "", invert: false }),
      buildItemSchema: (hass) => buildRuleSchema(hass, { includeSubtext: false, includeJp: true }),
      computeItemLabel: (hass, s) => t(hass, `editor.rules.fields.${s.name}`, s.name),
      summarizeItem: (hass, r, idx) => ({
        title: r.label || `${r.op || "eq"} ${r.value ?? ""}`.trim() || `#${idx + 1}`,
        meta: [r.entity || "", r.invert ? "[NEG]" : ""].filter(Boolean).join(" "),
      }),
      onChange: (status_rules) => this._emit({ ...this._config, status_rules }),
    });
    this._rulesList.mount(this._hass, this._config.status_rules || []);

    this._lists = [this._itemsList, this._rulesList];
  }

  _syncEditor() {
    if (this._mainForm) this._mainForm.setData(this._config, this._config.archetype || "ordnance");
    if (this._itemsList) this._itemsList.setItems(getEffectiveItems(this._config));
    if (this._rulesList) this._rulesList.setItems(this._config.status_rules || []);
  }

  _onLanguageChanged() {
    const hdr = this.shadowRoot?.getElementById("hdr-general");
    if (hdr) hdr.textContent = t(this._hass, "editor.panel.section_general");
  }
}

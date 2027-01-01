import { fireEvent } from "./actions.js";
import { resolveLanguage, t } from "./i18n.js";
import { escapeHtml } from "./telemetry.js";

export const BASE_EDITOR_CSS = `
  :host {
    display: block;
    font-family: var(--ha-font-family-body, sans-serif);
    color: var(--primary-text-color);
  }
  * { box-sizing: border-box; }
  .mc-ed-section {
    border: 1px solid var(--divider-color);
    padding: 12px;
    margin-bottom: 12px;
  }
  .mc-ed-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--primary-color);
    margin: 0 0 10px 0;
  }
  .mc-ed-hint {
    font-size: 11px;
    color: var(--secondary-text-color);
    margin: 0 0 8px 0;
    line-height: 1.4;
  }
  .mc-ed-list {
    display: grid;
    gap: 8px;
    margin-bottom: 10px;
  }
  .mc-ed-item {
    border: 1px solid var(--divider-color);
    background: var(--card-background-color, transparent);
  }
  .mc-ed-item-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    background: color-mix(in srgb, var(--primary-color) 8%, transparent);
    border-bottom: 1px solid var(--divider-color);
    cursor: pointer;
    user-select: none;
  }
  .mc-ed-item.collapsed .mc-ed-item-head {
    border-bottom: none;
  }
  .mc-ed-item-title {
    font-size: 12px;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mc-ed-item-meta {
    font-size: 11px;
    color: var(--secondary-text-color);
    font-weight: 400;
    margin-left: 6px;
  }
  .mc-ed-item-actions {
    display: flex;
    gap: 4px;
    flex-shrink: 0;
  }
  .mc-ed-item-body {
    padding: 10px;
  }
  .mc-ed-item.collapsed .mc-ed-item-body {
    display: none;
  }
  .mc-ed-btn {
    background: transparent;
    color: var(--primary-text-color);
    border: 1px solid var(--divider-color);
    padding: 4px 8px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    line-height: 1.2;
  }
  .mc-ed-btn:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
  .mc-ed-btn.primary {
    border-color: var(--primary-color);
    background: var(--primary-color);
    color: var(--text-primary-color);
    padding: 6px 12px;
  }
  .mc-ed-btn.danger:hover {
    border-color: var(--error-color);
    color: var(--error-color);
  }
  .mc-ed-fallback-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 8px;
  }
  .mc-ed-fallback-grid label {
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 11px;
    color: var(--secondary-text-color);
  }
  .mc-ed-fallback-grid input,
  .mc-ed-fallback-grid select {
    background: var(--card-background-color);
    color: var(--primary-text-color);
    border: 1px solid var(--divider-color);
    padding: 6px 8px;
    font: inherit;
    font-size: 12px;
  }
  textarea.mc-ed-textarea {
    width: 100%;
    min-height: 110px;
    font-family: monospace;
    font-size: 11px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    border: 1px solid var(--divider-color);
    padding: 8px;
  }
  .mc-ed-err {
    font-size: 11px;
    color: var(--error-color);
    margin-top: 4px;
  }
`;

export function buildChamferOptions(hass, includeAuto = true) {
  const opts = [];
  if (includeAuto) {
    opts.push({ value: "auto", label: t(hass, "editor.common.chamfer_auto") });
  }
  opts.push(
    { value: "oct", label: t(hass, "editor.common.chamfer_oct") },
    { value: "asym", label: t(hass, "editor.common.chamfer_asym") },
    { value: "asym-rev", label: t(hass, "editor.common.chamfer_asym_rev") },
    { value: "step", label: t(hass, "editor.common.chamfer_step") },
    { value: "rect", label: t(hass, "editor.common.chamfer_rect") },
  );
  return opts;
}

export function buildBarStyleOptions(hass) {
  return [
    { value: "ticks", label: t(hass, "editor.common.bar_style_ticks") },
    { value: "solid", label: t(hass, "editor.common.bar_style_solid") },
  ];
}

/**
 * Camp `detall` compartit per a tots els editors. Sempre va primer.
 */
export function buildDetailField(hass) {
  return {
    name: "detall",
    selector: {
      select: {
        mode: "dropdown",
        options: [
          { value: "minimal", label: t(hass, "editor.common.detall_minimal") },
          { value: "standard", label: t(hass, "editor.common.detall_standard") },
          { value: "full", label: t(hass, "editor.common.detall_full") },
        ],
      },
    },
  };
}

export function buildRuleOperatorOptions(hass) {
  return [
    { value: "eq", label: t(hass, "editor.rules.op_eq") },
    { value: "neq", label: t(hass, "editor.rules.op_neq") },
    { value: "gt", label: t(hass, "editor.rules.op_gt") },
    { value: "gte", label: t(hass, "editor.rules.op_gte") },
    { value: "lt", label: t(hass, "editor.rules.op_lt") },
    { value: "lte", label: t(hass, "editor.rules.op_lte") },
    { value: "contains", label: t(hass, "editor.rules.op_contains") },
    { value: "truthy", label: t(hass, "editor.rules.op_truthy") },
    { value: "falsy", label: t(hass, "editor.rules.op_falsy") },
  ];
}

export function buildRuleSchema(hass, { includeSubtext = false, includeJp = true } = {}) {
  const topRow = [
    {
      name: "op",
      selector: {
        select: {
          mode: "dropdown",
          options: buildRuleOperatorOptions(hass),
        },
      },
    },
    { name: "value", selector: { text: {} } },
  ];
  const outRow = [
    { name: "label", selector: { text: {} } },
    { name: "invert", selector: { boolean: {} } },
  ];
  const extras = [];
  if (includeSubtext) extras.push({ name: "subtext", selector: { text: {} } });
  if (includeJp) extras.push({ name: "jp", selector: { text: {} } });

  const schema = [
    { name: "entity", selector: { entity: {} } },
    { type: "grid", name: "", schema: topRow },
    { type: "grid", name: "", schema: outRow },
  ];
  if (extras.length) {
    schema.push({ type: "grid", name: "", schema: extras });
  }
  return schema;
}

export function hasHaForm() {
  return typeof customElements !== "undefined" && Boolean(customElements.get("ha-form"));
}

function flattenFallbackSchema(schema, out = []) {
  for (const field of schema || []) {
    if (field.type === "grid" || field.type === "expandable") {
      flattenFallbackSchema(field.schema, out);
    } else if (field.name) {
      out.push(field);
    }
  }
  return out;
}

/**
 * Mounts an in-place form host using native <ha-form> (or a simple HTML fallback outside HA).
 * Updating `setData` NEVER rebuilds DOM, preventing any focus loss while typing.
 */
export class McFormHost {
  constructor(container, { buildSchema, computeLabel, onChange }) {
    this._container = container;
    this._buildSchema = buildSchema;
    this._computeLabel = computeLabel;
    this._onChange = onChange;
    this._hass = null;
    this._data = {};
    this._schemaKey = null;
    this._haForm = null;
    this._fallbackInputs = new Map();
  }

  mount(hass, data, schemaKey = "default") {
    this._hass = hass;
    this._data = data || {};
    this._schemaKey = schemaKey;

    if (hasHaForm()) {
      const form = document.createElement("ha-form");
      form.hass = hass;
      form.data = this._data;
      form.schema = this._buildSchema(hass, this._data);
      form.computeLabel = (s) => this._computeLabel(this._hass, s);
      form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const next = ev.detail?.value;
        if (next && typeof next === "object") {
          this._data = next;
          this._onChange(next);
        }
      });
      this._container.innerHTML = "";
      this._container.appendChild(form);
      this._haForm = form;
      return;
    }

    this._mountFallback();
  }

  _mountFallback() {
    const schema = flattenFallbackSchema(this._buildSchema(this._hass, this._data));
    this._container.innerHTML = `<div class="mc-ed-fallback-grid"></div>`;
    const grid = this._container.firstElementChild;
    this._fallbackInputs.clear();

    for (const field of schema) {
      const sel = field.selector || {};
      const labelText = this._computeLabel(this._hass, field);
      const wrap = document.createElement("label");
      const span = document.createElement("span");
      span.textContent = labelText;
      wrap.appendChild(span);

      let control = null;
      if (sel.boolean) {
        control = document.createElement("input");
        control.type = "checkbox";
        control.checked = Boolean(this._data[field.name]);
        control.addEventListener("change", () => {
          this._data = { ...this._data, [field.name]: control.checked };
          this._onChange(this._data);
        });
      } else if (sel.select?.options) {
        control = document.createElement("select");
        for (const opt of sel.select.options) {
          const o = document.createElement("option");
          o.value = opt.value;
          o.textContent = opt.label;
          control.appendChild(o);
        }
        control.value = this._data[field.name] ?? sel.select.options[0]?.value ?? "";
        control.addEventListener("change", () => {
          this._data = { ...this._data, [field.name]: control.value };
          this._onChange(this._data);
        });
      } else if (sel.number) {
        control = document.createElement("input");
        control.type = "number";
        control.value = this._data[field.name] ?? "";
        control.addEventListener("change", () => {
          const next = { ...this._data };
          if (control.value === "") delete next[field.name];
          else next[field.name] = Number(control.value);
          this._data = next;
          this._onChange(next);
        });
      } else if (!sel.ui_action) {
        control = document.createElement("input");
        control.type = "text";
        control.value = this._data[field.name] ?? "";
        control.addEventListener("change", () => {
          const next = { ...this._data };
          if (control.value === "") delete next[field.name];
          else next[field.name] = control.value;
          this._data = next;
          this._onChange(next);
        });
      }

      if (control) {
        wrap.appendChild(control);
        grid.appendChild(wrap);
        this._fallbackInputs.set(field.name, { control, isBool: Boolean(sel.boolean) });
      }
    }
  }

  setData(data, schemaKey = null) {
    this._data = data || {};
    const needSchemaRefresh = schemaKey !== null && schemaKey !== this._schemaKey;
    if (needSchemaRefresh) this._schemaKey = schemaKey;

    if (this._haForm) {
      if (needSchemaRefresh) {
        this._haForm.schema = this._buildSchema(this._hass, this._data);
      }
      this._haForm.data = this._data;
      return;
    }

    if (needSchemaRefresh) {
      this._mountFallback();
      return;
    }

    for (const [name, entry] of this._fallbackInputs.entries()) {
      if (typeof document !== "undefined" && document.activeElement === entry.control) continue;
      if (entry.isBool) entry.control.checked = Boolean(this._data[name]);
      else entry.control.value = this._data[name] ?? "";
    }
  }

  setHass(hass, languageChanged = false) {
    this._hass = hass;
    if (this._haForm) {
      this._haForm.hass = hass;
      if (languageChanged) {
        this._haForm.schema = this._buildSchema(hass, this._data);
        this._haForm.computeLabel = (s) => this._computeLabel(this._hass, s);
      }
    } else if (languageChanged) {
      this._mountFallback();
    }
  }
}

/**
 * Repeatable list editor where every row hosts a persistent <ha-form> instance.
 * Editing fields inside any row updates in-place with zero DOM rebuild and zero focus loss.
 */
export class McRepeatableList {
  constructor(container, {
    titleKey,
    hintKey = null,
    addKey,
    emptyItem,
    buildItemSchema,
    computeItemLabel,
    summarizeItem,
    getSchemaKey = null,
    onChange,
  }) {
    this._container = container;
    this._titleKey = titleKey;
    this._hintKey = hintKey;
    this._addKey = addKey;
    this._emptyItem = emptyItem;
    this._buildItemSchema = buildItemSchema;
    this._computeItemLabel = computeItemLabel;
    this._summarizeItem = summarizeItem;
    this._getSchemaKey = getSchemaKey;
    this._onChange = onChange;

    this._hass = null;
    this._items = [];
    this._rows = []; // { el, titleEl, metaEl, formHost, collapsed }
    this._mounted = false;
  }

  mount(hass, items = []) {
    this._hass = hass;
    this._items = Array.isArray(items) ? items : [];
    this._container.innerHTML = `
      <div class="mc-ed-heading">
        <span data-list-title></span>
        <span data-list-count></span>
      </div>
      ${this._hintKey ? `<div class="mc-ed-hint" data-list-hint></div>` : ""}
      <div class="mc-ed-list" data-list-rows></div>
      <button type="button" class="mc-ed-btn primary" data-list-add></button>
    `;
    this._titleEl = this._container.querySelector("[data-list-title]");
    this._countEl = this._container.querySelector("[data-list-count]");
    this._hintEl = this._container.querySelector("[data-list-hint]");
    this._rowsHost = this._container.querySelector("[data-list-rows]");
    this._addBtn = this._container.querySelector("[data-list-add]");

    this._addBtn.addEventListener("click", () => {
      const created = this._emptyItem(this._hass, this._items.length);
      const next = [...this._items, created];
      this._items = next;
      this._syncRows({ expandLast: true });
      this._onChange(next);
    });

    this._mounted = true;
    this._updateChromeLabels();
    this._syncRows({ initialCollapse: this._items.length > 2 });
  }

  _updateChromeLabels() {
    if (!this._mounted) return;
    if (this._titleEl) this._titleEl.textContent = t(this._hass, this._titleKey);
    if (this._countEl) this._countEl.textContent = `(${this._items.length})`;
    if (this._hintEl && this._hintKey) this._hintEl.textContent = t(this._hass, this._hintKey);
    if (this._addBtn) this._addBtn.textContent = t(this._hass, this._addKey);
  }

  setItems(items = []) {
    this._items = Array.isArray(items) ? items : [];
    if (!this._mounted) return;
    this._updateChromeLabels();
    this._syncRows();
  }

  setHass(hass, languageChanged = false) {
    this._hass = hass;
    if (!this._mounted) return;
    if (languageChanged) this._updateChromeLabels();
    for (let i = 0; i < this._rows.length; i++) {
      const row = this._rows[i];
      row.formHost.setHass(hass, languageChanged);
      if (languageChanged && this._items[i]) {
        this._updateRowHeader(row, this._items[i], i);
      }
    }
  }

  _updateRowHeader(row, item, idx) {
    const summary = this._summarizeItem(this._hass, item, idx);
    row.titleEl.textContent = summary.title || `#${idx + 1}`;
    row.metaEl.textContent = summary.meta || "";
  }

  _createRow(idx, collapsed = false) {
    const el = document.createElement("div");
    el.className = `mc-ed-item${collapsed ? " collapsed" : ""}`;
    el.innerHTML = `
      <div class="mc-ed-item-head">
        <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
          <span class="mc-ed-item-title"></span>
          <span class="mc-ed-item-meta"></span>
        </div>
        <div class="mc-ed-item-actions">
          <button type="button" class="mc-ed-btn" data-act="up" title="Up">↑</button>
          <button type="button" class="mc-ed-btn" data-act="down" title="Down">↓</button>
          <button type="button" class="mc-ed-btn danger" data-act="del" title="Delete">✕</button>
        </div>
      </div>
      <div class="mc-ed-item-body"></div>
    `;

    const head = el.querySelector(".mc-ed-item-head");
    const titleEl = el.querySelector(".mc-ed-item-title");
    const metaEl = el.querySelector(".mc-ed-item-meta");
    const body = el.querySelector(".mc-ed-item-body");

    const row = { el, titleEl, metaEl, body, collapsed, formHost: null };

    head.addEventListener("click", (ev) => {
      if (ev.target.closest("[data-act]")) return;
      row.collapsed = !row.collapsed;
      el.classList.toggle("collapsed", row.collapsed);
    });

    el.querySelector("[data-act='up']").addEventListener("click", (ev) => {
      ev.stopPropagation();
      const curIdx = this._rows.indexOf(row);
      if (curIdx <= 0) return;
      const next = [...this._items];
      [next[curIdx - 1], next[curIdx]] = [next[curIdx], next[curIdx - 1]];
      this._items = next;
      this._syncRows();
      this._onChange(next);
    });

    el.querySelector("[data-act='down']").addEventListener("click", (ev) => {
      ev.stopPropagation();
      const curIdx = this._rows.indexOf(row);
      if (curIdx === -1 || curIdx >= this._items.length - 1) return;
      const next = [...this._items];
      [next[curIdx], next[curIdx + 1]] = [next[curIdx + 1], next[curIdx]];
      this._items = next;
      this._syncRows();
      this._onChange(next);
    });

    el.querySelector("[data-act='del']").addEventListener("click", (ev) => {
      ev.stopPropagation();
      const curIdx = this._rows.indexOf(row);
      if (curIdx === -1) return;
      const next = this._items.filter((_, i) => i !== curIdx);
      this._items = next;
      this._syncRows();
      this._onChange(next);
    });

    row.formHost = new McFormHost(body, {
      buildSchema: (hass, data) => this._buildItemSchema(hass, data),
      computeLabel: (hass, schema) => this._computeItemLabel(hass, schema),
      onChange: (updatedItem) => {
        const curIdx = this._rows.indexOf(row);
        if (curIdx === -1) return;
        const next = [...this._items];
        next[curIdx] = updatedItem;
        this._items = next;
        this._updateRowHeader(row, updatedItem, curIdx);
        const nextKey = this._getSchemaKey ? this._getSchemaKey(updatedItem) : null;
        if (nextKey !== null) {
          row.formHost.setData(updatedItem, nextKey);
        }
        this._onChange(next);
      },
    });

    const item = this._items[idx] || {};
    const schemaKey = this._getSchemaKey ? this._getSchemaKey(item) : "default";
    row.formHost.mount(this._hass, item, schemaKey);
    this._updateRowHeader(row, item, idx);
    return row;
  }

  _syncRows({ initialCollapse = false, expandLast = false } = {}) {
    // Trim extra rows
    while (this._rows.length > this._items.length) {
      const removed = this._rows.pop();
      removed.el.remove();
    }
    // Update existing rows in-place (preserves focus!)
    for (let i = 0; i < this._rows.length; i++) {
      const row = this._rows[i];
      const item = this._items[i] || {};
      const schemaKey = this._getSchemaKey ? this._getSchemaKey(item) : null;
      row.formHost.setData(item, schemaKey);
      this._updateRowHeader(row, item, i);
    }
    // Append new rows
    while (this._rows.length < this._items.length) {
      const idx = this._rows.length;
      const collapse = initialCollapse && !(expandLast && idx === this._items.length - 1);
      const row = this._createRow(idx, collapse);
      this._rows.push(row);
      this._rowsHost.appendChild(row.el);
    }
    this._updateChromeLabels();
  }
}

export class McBaseCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._lang = null;
    this._mounted = false;
    this._mainForm = null;
    this._lists = [];
  }

  setConfig(config) {
    this._config = this._normalizeConfig(config || {});
    if (!this._mounted) {
      this._mountEditor();
    } else {
      this._syncEditor();
    }
  }

  set hass(hass) {
    this._hass = hass;
    const nextLang = resolveLanguage(hass);
    const langChanged = Boolean(this._mounted && this._lang !== nextLang);
    if (langChanged) {
      this._lang = nextLang;
    }
    if (this._mainForm) this._mainForm.setHass(hass, langChanged);
    for (const list of this._lists) list.setHass(hass, langChanged);
    if (langChanged) this._onLanguageChanged();
  }

  _normalizeConfig(config) {
    return { ...config };
  }

  _emit(next) {
    this._config = next;
    fireEvent(this, "config-changed", { config: next });
  }

  _onLanguageChanged() {
    // Subclasses can override to refresh section headings
  }

  _mountEditor() {
    // Implemented by subclasses
  }

  _syncEditor() {
    // Implemented by subclasses
  }
}

export function renderEditorHeading(id, text) {
  return `<div class="mc-ed-heading" id="${id}">${escapeHtml(text)}</div>`;
}

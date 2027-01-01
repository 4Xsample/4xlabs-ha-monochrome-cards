import { bindTapAndHold, executeHaAction } from "../core/actions.js";
import { applyDetailPreset } from "../core/detail.js";
import { t } from "../core/i18n.js";
import { readEntityDisplay } from "../core/rules.js";
import { escapeHtml } from "../core/telemetry.js";
import {
  SHARED_THEME_CSS,
  getChamferPolygons,
  renderIconHtml,
} from "../core/graphics.js";

const CONTROLS_CSS = `
  ${SHARED_THEME_CSS}
  .ct-inner {
    padding: 10px 12px;
    display: grid;
    gap: 8px;
  }
  .ct-bare {
    width: 100%;
    font-family: var(--mono);
  }
  .ct-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    padding-bottom: 6px;
    border-bottom: 1.5px solid var(--ink);
  }
  .ct-title {
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 0.08em;
    color: var(--ink);
    text-transform: uppercase;
  }
  .ct-code {
    font-size: 8.5px;
    color: var(--dim);
    letter-spacing: 0.1em;
  }
  .ct-grid {
    display: grid;
    gap: 7px;
  }
  .ct-btn-shell {
    background: var(--ink);
    padding: 1.5px;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  .ct-btn {
    width: 100%;
    height: 100%;
    background: var(--paper);
    color: var(--txt);
    font-family: var(--mono);
    padding: 9px 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    text-align: left;
  }
  .ct-btn.compact {
    padding: 6px 8px;
  }
  .ct-btn.on {
    background: var(--ink);
    color: var(--inv);
  }
  .ct-btn-left {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
  }
  .ct-btn-lbl {
    font-size: 10.5px;
    font-weight: 900;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ct-btn-state {
    font-size: 10px;
    opacity: 0.85;
    margin-top: 1px;
    letter-spacing: 0.06em;
  }
  .ct-btn-right {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.08em;
    opacity: 0.85;
    flex-shrink: 0;
  }
  .ct-dot {
    width: 7px;
    height: 7px;
    border: 1.5px solid currentColor;
    display: inline-block;
    flex-shrink: 0;
  }
  .ct-btn.on .ct-dot {
    background: currentColor;
  }
`;

function resolveControlDefaultAction(entityId) {
  if (!entityId) return { action: "none" };
  const domain = entityId.split(".")[0];
  if (["switch", "light", "fan", "input_boolean", "lock", "cover", "media_player"].includes(domain)) {
    return { action: "toggle", entity: entityId };
  }
  if (["button", "input_button"].includes(domain)) {
    return { action: "perform-action", perform_action: `${domain}.press`, target: { entity_id: entityId } };
  }
  if (["script", "scene"].includes(domain)) {
    return { action: "perform-action", perform_action: `${domain}.turn_on`, target: { entity_id: entityId } };
  }
  return { action: "more-info", entity: entityId };
}

export class McControlsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._unbinders = [];
  }

  static getConfigElement() {
    return document.createElement("mc-controls-card-editor");
  }

  static getStubConfig() {
    return {
      title: "CONTROLS",
      code: "CTL.01",
      columns: 2,
      compact: false,
      bordered: true,
      chamfer: "asym",
      chamfer_size: 10,
      hatch_bands: false,
      jp_glyphs: false,
      controls: [],
    };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error(t(this._hass, "card.invalid_controls_config"));
    }
    this._config = applyDetailPreset("mc-controls-card", config, {
      title: "",
      code: "",
      columns: 2,
      compact: false,
      bordered: true,
      chamfer: "asym",
      chamfer_size: 10,
      hatch_bands: false,
      jp_glyphs: false,
      controls: [],
      ...config,
    });
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    const count = this._config?.controls?.length || 2;
    const cols = Math.max(1, Number(this._config?.columns) || 2);
    return Math.max(1, Math.ceil(count / cols) + (this._config?.title ? 1 : 0));
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 3,
      rows: 2,
      min_rows: 1,
      max_rows: 6,
    };
  }

  disconnectedCallback() {
    this._clearBindings();
  }

  _clearBindings() {
    for (const fn of this._unbinders) fn();
    this._unbinders = [];
  }

  _render() {
    if (!this._config || !this.shadowRoot) return;
    this._clearBindings();
    const c = this._config;
    const controls = Array.isArray(c.controls) ? c.controls : [];
    const cols = Number(c.columns) > 0 ? Number(c.columns) : 0;
    const gridStyle = cols > 0
      ? `grid-template-columns:repeat(${cols}, minmax(0, 1fr));`
      : `grid-template-columns:repeat(auto-fit, minmax(110px, 1fr));`;
    const btnCh = getChamferPolygons("step", 7);

    const buttonsHtml = controls.map((item, idx) => {
      const info = readEntityDisplay(this._hass, item.entity);
      const label = item.label || info.friendlyName || `CMD ${idx + 1}`;
      const isOn = item.active_state
        ? (info.isAvailable && info.raw.toLowerCase() === String(item.active_state).trim().toLowerCase())
        : info.isTruthy;
      const jp = c.jp_glyphs && item.jp ? `<span class="ct-btn-right">${escapeHtml(item.jp)}</span>` : `<span class="ct-dot"></span>`;
      const stateHtml = item.show_state && info.isAvailable
        ? `<div class="ct-btn-state">${escapeHtml(info.formatted)}</div>`
        : "";
      return `
        <div class="ct-btn-shell" data-ctl-idx="${idx}" style="clip-path:${btnCh.outer};">
          <div class="ct-btn ${c.compact ? "compact" : ""} ${isOn ? "on" : ""}" style="clip-path:${btnCh.inner};">
            <div class="ct-btn-left">
              ${renderIconHtml(item.icon, 16)}
              <div style="min-width:0;">
                <div class="ct-btn-lbl">${escapeHtml(label)}</div>
                ${stateHtml}
              </div>
            </div>
            ${jp}
          </div>
        </div>
      `;
    }).join("");

    const headHtml = c.title
      ? `<div class="ct-head"><span class="ct-title">// ${escapeHtml(c.title)}</span>${c.code ? `<span class="ct-code">${escapeHtml(c.code)}</span>` : ""}</div>`
      : "";
    const hatchHtml = c.hatch_bands ? `<div class="mc-hatch" style="height:5px;"></div>` : "";
    const emptyHint = !controls.length
      ? `<div style="font-size:10px;color:var(--dim);padding:6px 0;">${escapeHtml(t(this._hass, "card.controls_empty"))}</div>`
      : "";
    const gridHtml = `<div class="ct-grid" style="${gridStyle}">${buttonsHtml}</div>${emptyHint}`;

    let markup = "";
    if (c.bordered !== false) {
      const ch = getChamferPolygons(c.chamfer === "auto" ? "asym" : (c.chamfer || "asym"), c.chamfer_size || 10);
      markup = `
        <div class="mc-shell no-pointer" style="clip-path:${ch.outer};padding:${ch.borderWidth};">
          <div class="mc-inner ct-inner" style="clip-path:${ch.inner};">
            ${hatchHtml}
            ${headHtml}
            ${gridHtml}
          </div>
        </div>
      `;
    } else {
      markup = `<div class="ct-bare">${headHtml}${gridHtml}</div>`;
    }

    this.shadowRoot.innerHTML = `<style>${CONTROLS_CSS}</style>${markup}`;

    this.shadowRoot.querySelectorAll("[data-ctl-idx]").forEach((el) => {
      const item = controls[Number(el.dataset.ctlIdx)];
      if (!item) return;
      const tapAction = item.tap_action && item.tap_action.action ? item.tap_action : resolveControlDefaultAction(item.entity);
      const holdAction = item.hold_action && item.hold_action.action !== "none" ? item.hold_action : null;
      const unbind = bindTapAndHold(el, {
        onTap: tapAction.action !== "none" ? () => executeHaAction(this, this._hass, tapAction, item.entity || null) : null,
        onHold: holdAction ? () => executeHaAction(this, this._hass, holdAction, item.entity || null) : null,
      });
      this._unbinders.push(unbind);
    });
  }
}

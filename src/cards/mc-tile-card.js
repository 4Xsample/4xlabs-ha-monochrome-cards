import { bindTapAndHold, executeHaAction } from "../core/actions.js";
import { applyDetailPreset } from "../core/detail.js";
import { t } from "../core/i18n.js";
import { evaluateAlertCondition, evaluateRules, readEntityDisplay, withRuleAliases } from "../core/rules.js";
import { escapeHtml } from "../core/telemetry.js";
import {
  SHARED_THEME_CSS,
  generateThermalTicksHtml,
  getChamferPolygons,
  renderIconHtml,
} from "../core/graphics.js";

const TILE_CSS = `
  ${SHARED_THEME_CSS}
  .tl-inner {
    padding: 10px 12px;
    display: grid;
    gap: 7px;
    transition: background-color 120ms ease, color 120ms ease;
  }
  .tl-inner.inv {
    background: var(--ink);
    color: var(--inv);
  }
  .tl-inner.inv .tl-kicker,
  .tl-inner.inv .tl-sub,
  .tl-inner.inv .tl-name {
    color: var(--inv);
    opacity: 0.85;
  }
  .tl-inner.inv .tl-val,
  .tl-inner.inv .tl-icon {
    color: var(--inv);
  }
  .tl-inner.inv .mc-tick {
    background: color-mix(in srgb, var(--inv) 28%, transparent);
  }
  .tl-inner.inv .mc-tick.on,
  .tl-inner.inv .tl-bar-fill {
    background: var(--inv);
  }
  .tl-inner.inv .tl-bar {
    background: color-mix(in srgb, var(--inv) 28%, transparent);
  }
  .tl-inner.inv .tl-subbtn {
    border-color: var(--inv);
    color: var(--inv);
    background: transparent;
  }
  .tl-inner.inv .tl-subbtn.on {
    background: var(--paper);
    color: var(--ink);
    border-color: var(--paper);
  }
  .tl-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .tl-kicker {
    font-size: 8px;
    letter-spacing: 0.12em;
    color: var(--dim);
    text-transform: uppercase;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tl-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .tl-row.vertical {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  .tl-main-left {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }
  .tl-icon {
    color: var(--ink);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid currentColor;
    padding: 5px;
    flex-shrink: 0;
  }
  .tl-name {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--txt);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tl-val {
    font-size: 20px;
    font-weight: 900;
    line-height: 1.05;
    color: var(--ink);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .tl-row.vertical .tl-val {
    font-size: 24px;
  }
  .tl-sub {
    font-size: 10px;
    color: var(--txt);
    opacity: 0.82;
    letter-spacing: 0.06em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tl-empty {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--txt);
    opacity: 0.75;
    text-align: center;
    padding: 8px 0;
  }
  .tl-bar {
    height: 5px;
    background: var(--ghost);
    width: 100%;
  }
  .tl-bar-fill {
    height: 100%;
    background: var(--ink);
  }
  .tl-subbtns {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    padding-top: 4px;
    border-top: 1px dashed var(--rule);
  }
  .tl-inner.inv .tl-subbtns {
    border-top-color: color-mix(in srgb, var(--inv) 38%, transparent);
  }
  .tl-subbtn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid var(--rule);
    background: var(--paper);
    color: var(--txt);
    font-family: var(--mono);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.06em;
    padding: 3px 7px;
    cursor: pointer;
    clip-path: polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 0 100%);
  }
  .tl-subbtn.on {
    background: var(--ink);
    color: var(--inv);
    border-color: var(--ink);
  }
`;

function defaultSubAction(entityId) {
  if (!entityId) return { action: "none" };
  const domain = entityId.split(".")[0];
  if (["switch", "light", "fan", "input_boolean", "lock", "cover"].includes(domain)) {
    return { action: "toggle", entity: entityId };
  }
  return { action: "more-info", entity: entityId };
}

export class McTileCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._unbind = null;
  }

  static getConfigElement() {
    return document.createElement("mc-tile-card-editor");
  }

  static getStubConfig() {
    return {
      entity: "",
      name: "",
      code: "CH.01",
      icon: "",
      layout: "horizontal",
      show_bar: false,
      bar_style: "ticks",
      min: 0,
      max: 100,
      secondary_entity: "",
      subtitle: "",
      invert_when_on: false,
      chamfer: "asym",
      chamfer_size: 10,
      hatch_band: false,
      jp_tag: "",
      sub_buttons: [],
      rules: [],
      tap_action: { action: "more-info" },
      hold_action: { action: "none" },
    };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error(t(this._hass, "card.invalid_tile_config"));
    }
    const merged = {
      entity: "",
      name: "",
      code: "",
      icon: "",
      attribute: "",
      decimals: "",
      unit: "",
      layout: "horizontal",
      show_bar: false,
      bar_style: "ticks",
      min: 0,
      max: 100,
      secondary_entity: "",
      subtitle: "",
      invert_when_on: false,
      alert_above: "",
      alert_below: "",
      alert_state: "",
      chamfer: "asym",
      chamfer_size: 10,
      hatch_band: false,
      jp_tag: "",
      sub_buttons: [],
      rules: [],
      tap_action: { action: "more-info" },
      hold_action: { action: "none" },
      ...withRuleAliases(config),
    };
    this._config = applyDetailPreset("mc-tile-card", config, merged);
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return (this._config?.sub_buttons?.length || this._config?.show_bar) ? 2 : 1;
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 3,
      rows: this._config?.layout === "vertical" ? 3 : 2,
      min_rows: 1,
      max_rows: 4,
    };
  }

  disconnectedCallback() {
    if (this._unbind) {
      this._unbind();
      this._unbind = null;
    }
  }

  _render() {
    if (!this._config || !this.shadowRoot) return;
    const c = this._config;
    const main = readEntityDisplay(this._hass, c.entity, {
      attribute: c.attribute,
      decimals: c.decimals,
      unit: c.unit,
    });
    const ruleRes = evaluateRules(this._hass, c.rules, c.entity);
    const isInverted = evaluateAlertCondition(this._hass, c, c.entity);

    const displayName = c.name || main.friendlyName || c.code || "TILE";
    const displayValue = ruleRes.matched && ruleRes.label ? ruleRes.label : main.formatted;
    const secInfo = c.secondary_entity ? readEntityDisplay(this._hass, c.secondary_entity) : null;
    const subParts = [c.subtitle, ruleRes.subtext, secInfo?.isAvailable ? secInfo.formatted : ""].filter(Boolean);
    const jpOn = c.jp_glyphs !== false;
    const kicker = [c.code, jpOn ? (ruleRes.jp || c.jp_tag) : ""].filter(Boolean).join(" // ");

    const min = Number.isFinite(Number(c.min)) ? Number(c.min) : 0;
    const max = Number.isFinite(Number(c.max)) ? Number(c.max) : 100;
    const span = max > min ? max - min : 100;
    const pct = main.hasNumeric ? Math.max(0, Math.min(100, ((main.numeric - min) / span) * 100)) : 0;

    let barHtml = "";
    if (c.show_bar) {
      barHtml = c.bar_style === "solid"
        ? `<div class="tl-bar"><div class="tl-bar-fill" style="width:${pct.toFixed(0)}%;"></div></div>`
        : generateThermalTicksHtml(pct, 16);
    }

    const subButtons = Array.isArray(c.sub_buttons) ? c.sub_buttons : [];
    const subHtml = subButtons.length
      ? `<div class="tl-subbtns">${subButtons.map((sb, idx) => {
          const info = readEntityDisplay(this._hass, sb.entity);
          const lbl = sb.label || info.friendlyName || `S${idx + 1}`;
          const active = sb.active_state
            ? (info.isAvailable && info.raw.toLowerCase() === String(sb.active_state).toLowerCase())
            : info.isTruthy;
          const valSuffix = sb.show_state && info.isAvailable ? ` ${info.formatted}` : "";
          return `<button type="button" class="tl-subbtn ${active ? "on" : ""}" data-sub-idx="${idx}">${renderIconHtml(sb.icon, 12)}<span>${escapeHtml(lbl)}${escapeHtml(valSuffix)}</span></button>`;
        }).join("")}</div>`
      : "";

    const ch = getChamferPolygons(c.chamfer === "auto" ? "asym" : (c.chamfer || "asym"), c.chamfer_size || 10);
    const iconHtml = c.icon ? `<span class="tl-icon">${renderIconHtml(c.icon, 18)}</span>` : "";
    const hasTap = c.tap_action && c.tap_action.action !== "none";
    const hasHold = c.hold_action && c.hold_action.action !== "none";
    const isEmpty = !c.entity && !c.secondary_entity && !subButtons.length;

    if (this._unbind) {
      this._unbind();
      this._unbind = null;
    }

    this.shadowRoot.innerHTML = `
      <style>${TILE_CSS}</style>
      <div class="mc-shell ${!hasTap && !hasHold ? "no-pointer" : ""}" style="clip-path:${ch.outer};padding:${ch.borderWidth};">
        <div class="mc-inner tl-inner ${isInverted ? "inv" : ""}" style="clip-path:${ch.inner};">
          ${isEmpty ? `<div class="tl-empty">${escapeHtml(t(this._hass, "card.empty_entity"))}</div>` : `
          ${c.hatch_band ? `<div class="mc-hatch" style="height:5px;"></div>` : ""}
          ${kicker ? `<div class="tl-top"><span class="tl-kicker">${escapeHtml(kicker)}</span></div>` : ""}
          <div class="tl-row ${c.layout === "vertical" ? "vertical" : ""}">
            <div class="tl-main-left">
              ${iconHtml}
              <div style="min-width:0;">
                <div class="tl-name">${escapeHtml(displayName)}</div>
                ${subParts.length ? `<div class="tl-sub">${escapeHtml(subParts.join(" · "))}</div>` : ""}
              </div>
            </div>
            <div class="tl-val">${escapeHtml(displayValue)}</div>
          </div>
          ${barHtml}
          ${subHtml}`}
        </div>
      </div>
    `;

    this.shadowRoot.querySelectorAll("[data-sub-idx]").forEach((btn) => {
      btn.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      btn.addEventListener("pointerup", (ev) => ev.stopPropagation());
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const sb = subButtons[Number(btn.dataset.subIdx)];
        if (!sb) return;
        const action = sb.tap_action && sb.tap_action.action ? sb.tap_action : defaultSubAction(sb.entity);
        executeHaAction(this, this._hass, action, sb.entity);
      });
    });

    const shell = this.shadowRoot.querySelector(".mc-shell");
    if (shell && (hasTap || hasHold)) {
      this._unbind = bindTapAndHold(shell, {
        onTap: hasTap ? () => executeHaAction(this, this._hass, c.tap_action, c.entity) : null,
        onHold: hasHold ? () => executeHaAction(this, this._hass, c.hold_action, c.entity) : null,
      });
    }
  }
}

import { bindTapAndHold, executeHaAction } from "../core/actions.js";
import { applyDetailPreset } from "../core/detail.js";
import { t } from "../core/i18n.js";
import { evaluateAlertCondition, readEntityDisplay, resolveGenericStatus, withRuleAliases } from "../core/rules.js";
import { escapeHtml, getRotatingHexWindow } from "../core/telemetry.js";
import {
  SHARED_THEME_CSS,
  STEPPED_HEADER_CSS,
  generateCrosshairSvg,
  generateSignatureSvg,
  generateThermalTicksHtml,
  renderIconHtml,
  renderSteppedHeaderHtml,
} from "../core/graphics.js";

const STATUS_CSS = `
  ${SHARED_THEME_CSS}
  ${STEPPED_HEADER_CSS}
  .st-outer-wrap {
    position: relative;
    padding: 12px;
    background: var(--paper);
    font-family: var(--mono);
    color: var(--txt);
    font-variant-numeric: tabular-nums;
  }
  .st-x { position: absolute; color: var(--ink); pointer-events: none; }
  .st-x.tl { top: 2px; left: 2px; }
  .st-x.tr { top: 2px; right: 2px; }
  .st-x.bl { bottom: 2px; left: 2px; }
  .st-x.br { bottom: 2px; right: 2px; }
  .st-frame {
    border: 2px solid var(--ink);
    padding: 8px;
    background: var(--paper);
  }
  .st-stage-outer {
    background: var(--ink);
    padding: 1.5px;
    clip-path: polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px);
    margin-bottom: 9px;
  }
  .st-stage-inner {
    background: var(--paper);
    color: var(--txt);
    clip-path: polygon(11px 0, calc(100% - 11px) 0, 100% 11px, 100% calc(100% - 11px), calc(100% - 11px) 100%, 11px 100%, 0 calc(100% - 11px), 0 11px);
    padding: 14px 16px;
    position: relative;
    text-align: center;
  }
  .st-stage-inner.inv {
    background: var(--ink);
    color: var(--inv);
  }
  .st-stage-inner.inv .st-pill {
    background: var(--paper);
    color: var(--ink);
  }
  .st-stage-inner.inv .st-val,
  .st-stage-inner.inv .st-sub,
  .st-stage-inner.inv .st-icon,
  .st-stage-inner.inv .st-ix {
    color: var(--inv);
  }
  .st-stage-inner.inv .st-lug {
    background: var(--paper);
  }
  .st-stage-inner.inv .mc-tick {
    background: color-mix(in srgb, var(--inv) 28%, transparent);
  }
  .st-stage-inner.inv .mc-tick.on,
  .st-stage-inner.inv .st-bar-fill {
    background: var(--inv);
  }
  .st-stage-inner.inv .st-bar {
    background: color-mix(in srgb, var(--inv) 28%, transparent);
  }
  .st-lug {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 6px;
    height: 34px;
    background: var(--ink);
    pointer-events: none;
  }
  .st-lug.l { left: 0; clip-path: polygon(0 0, 100% 4px, 100% calc(100% - 4px), 0 100%); }
  .st-lug.r { right: 0; clip-path: polygon(0 4px, 100% 0, 100% 100%, 0 calc(100% - 4px)); }
  .st-ix { position: absolute; color: var(--ink); opacity: 0.72; pointer-events: none; }
  .st-ix.tl { top: 8px; left: 14px; }
  .st-ix.tr { top: 8px; right: 14px; }
  .st-ix.bl { bottom: 8px; left: 14px; }
  .st-ix.br { bottom: 8px; right: 14px; }
  .st-pill {
    display: inline-block;
    background: var(--ink);
    color: var(--inv);
    padding: 3px 12px;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.14em;
    margin-bottom: 10px;
  }
  .st-empty {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--txt);
    opacity: 0.75;
    text-align: center;
    padding: 28px 8px;
  }
  .st-focal-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }
  .st-icon {
    color: var(--ink);
  }
  .st-val {
    font-family: var(--sans);
    font-size: 38px;
    font-weight: 900;
    color: var(--ink);
    line-height: 1;
    letter-spacing: 0.02em;
  }
  .st-sub {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.12em;
    color: var(--txt);
    margin-top: 6px;
    text-transform: uppercase;
  }
  .st-bar-wrap {
    margin: 12px auto 0 auto;
    max-width: 240px;
  }
  .st-bar {
    height: 7px;
    background: var(--ghost);
    width: 100%;
  }
  .st-bar-fill {
    height: 100%;
    background: var(--ink);
  }
  .st-action-btn {
    width: 100%;
    text-align: left;
    border: 1.5px solid var(--ink);
    padding: 0;
    margin-bottom: 8px;
    background: var(--paper);
    color: var(--txt);
    font-family: var(--mono);
    cursor: pointer;
    display: block;
  }
  .st-action-btn:hover .st-action-body {
    background: var(--faint);
  }
  .st-action-head {
    background: var(--ink);
    color: var(--inv);
    padding: 3px 9px;
    font-size: 8.5px;
    font-weight: 900;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .st-action-body {
    padding: 8px 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    border-left: 5px solid var(--ink);
  }
  .st-meta-strip {
    border-top: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
    padding: 5px 6px;
    font-size: 8.5px;
    color: var(--dim);
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 6px;
  }
  .st-bottom-bar {
    background: var(--ink);
    color: var(--inv);
    padding: 4px 9px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
  }
`;

export class McStatusCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._unbind = null;
    this._hexTimer = null;
  }

  static getConfigElement() {
    return document.createElement("mc-status-card-editor");
  }

  static getStubConfig() {
    return {
      title: "SYSTEM STATUS",
      code: "STS.01",
      entity: "",
      label: "",
      icon: "",
      show_bar: true,
      bar_style: "ticks",
      min: 0,
      max: 100,
      status_entity: "",
      status_default: "NOMINAL",
      status_rules: [],
      alert_below: "",
      alert_above: "",
      action_header: "",
      action_text: "",
      action_tap_action: { action: "more-info" },
      footer_entities: [],
      hatch_bands: true,
      registration_marks: true,
      hex_dump: true,
      jp_glyphs: false,
      jp_tag: "",
      signature: true,
      tap_action: { action: "more-info" },
      hold_action: { action: "none" },
    };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error(t(this._hass, "card.invalid_status_config"));
    }
    this._config = applyDetailPreset("mc-status-card", config, {
      title: "SYSTEM STATUS",
      code: "STS.01",
      entity: "",
      label: "",
      icon: "",
      attribute: "",
      decimals: "",
      unit: "",
      show_bar: true,
      bar_style: "ticks",
      min: 0,
      max: 100,
      status_entity: "",
      status_default: "NOMINAL",
      status_rules: [],
      alert_below: "",
      alert_above: "",
      alert_state: "",
      action_header: "",
      action_text: "",
      action_tap_action: { action: "more-info" },
      footer_entities: [],
      hatch_bands: true,
      registration_marks: true,
      hex_dump: true,
      jp_glyphs: false,
      jp_tag: "",
      signature: true,
      tap_action: { action: "more-info" },
      hold_action: { action: "none" },
      ...withRuleAliases(config),
    });
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return this._config?.action_text ? 5 : 4;
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 4,
      rows: this._config?.action_text ? 5 : 4,
      min_rows: 3,
    };
  }

  connectedCallback() {
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!reduced && !this._hexTimer) {
      this._hexTimer = setInterval(() => this._updateHexOnly(), 3500);
    }
  }

  disconnectedCallback() {
    if (this._unbind) {
      this._unbind();
      this._unbind = null;
    }
    if (this._hexTimer) {
      clearInterval(this._hexTimer);
      this._hexTimer = null;
    }
  }

  _updateHexOnly() {
    if (!this.shadowRoot || !this._config || this._config.hex_dump === false) return;
    const tele = getRotatingHexWindow(8);
    const elHex = this.shadowRoot.querySelector("[data-st-hex]");
    if (elHex) elHex.textContent = `HEX ${tele.bytes.slice(0, 4).join(" ")} · CHK:${tele.checksum}`;
  }

  _render() {
    if (!this._config || !this.shadowRoot) return;
    const c = this._config;
    const main = readEntityDisplay(this._hass, c.entity, {
      attribute: c.attribute,
      decimals: c.decimals,
      unit: c.unit,
    });
    const status = resolveGenericStatus(this._hass, c);
    const thresholdAlert = evaluateAlertCondition(this._hass, {
      entity: c.entity,
      attribute: c.attribute,
      alert_above: c.alert_above,
      alert_below: c.alert_below,
      alert_state: c.alert_state,
    }, c.entity);
    const stageInverted = Boolean(status.invert || thresholdAlert);

    const min = Number.isFinite(Number(c.min)) ? Number(c.min) : 0;
    const max = Number.isFinite(Number(c.max)) ? Number(c.max) : 100;
    const span = max > min ? max - min : 100;
    const pct = main.hasNumeric ? Math.max(0, Math.min(100, ((main.numeric - min) / span) * 100)) : 0;

    let barHtml = "";
    if (c.show_bar && c.entity) {
      const innerBar = c.bar_style === "solid"
        ? `<div class="st-bar"><div class="st-bar-fill" style="width:${pct.toFixed(0)}%;"></div></div>`
        : generateThermalTicksHtml(pct, 16);
      barHtml = `<div class="st-bar-wrap">${innerBar}</div>`;
    }

    const footerItems = (Array.isArray(c.footer_entities) ? c.footer_entities : [])
      .map((item) => {
        const cfg = typeof item === "string" ? { entity: item } : (item || {});
        if (!cfg.entity) return null;
        const info = readEntityDisplay(this._hass, cfg.entity, {
          attribute: cfg.attribute,
          decimals: cfg.decimals,
          unit: cfg.unit,
        });
        const lbl = cfg.label || info.friendlyName || cfg.entity;
        return `${lbl}: ${info.formatted}`;
      })
      .filter(Boolean);

    const tele = getRotatingHexWindow(8);
    const marks = c.registration_marks !== false;
    const xSvg = generateCrosshairSvg(9);
    const jpBadge = c.jp_glyphs && status.jp ? ` // ${status.jp}` : "";
    const focalSub = status.subtext || c.label || main.friendlyName || "";
    const focalIcon = status.icon || c.icon;

    const hasTap = c.tap_action && c.tap_action.action !== "none";
    const hasHold = c.hold_action && c.hold_action.action !== "none";
    const isEmpty = !c.entity && !c.status_entity && !c.action_text && !footerItems.length;

    if (this._unbind) {
      this._unbind();
      this._unbind = null;
    }

    this.shadowRoot.innerHTML = `
      <style>${STATUS_CSS}</style>
      <div class="mc-shell ${!hasTap && !hasHold ? "no-pointer" : ""}" style="background:transparent;">
        <div class="st-outer-wrap">
          ${marks ? `<span class="st-x tl">${xSvg}</span><span class="st-x tr">${xSvg}</span><span class="st-x bl">${xSvg}</span><span class="st-x br">${xSvg}</span>` : ""}
          <div class="st-frame">
            ${renderSteppedHeaderHtml({ title: c.title, code: c.code || "", jpTag: c.jp_glyphs ? (c.jp_tag || "") : "" })}
            ${c.hatch_bands !== false ? `<div class="mc-hatch" style="height:8px;margin-bottom:8px;"></div>` : ""}
            ${isEmpty ? `<div class="st-empty">${escapeHtml(t(this._hass, "card.empty_entity"))}</div>` : `

            <div class="st-stage-outer">
              <div class="st-stage-inner ${stageInverted ? "inv" : ""}">
                <span class="st-lug l"></span>
                <span class="st-lug r"></span>
                ${marks ? `<span class="st-ix tl">${xSvg}</span><span class="st-ix tr">${xSvg}</span><span class="st-ix bl">${xSvg}</span><span class="st-ix br">${xSvg}</span>` : ""}
                <div class="st-pill">${escapeHtml(status.label)}${escapeHtml(jpBadge)}</div>
                <div class="st-focal-row">
                  ${focalIcon ? `<span class="st-icon">${renderIconHtml(focalIcon, 30)}</span>` : ""}
                  <div class="st-val">${escapeHtml(c.entity ? main.formatted : status.label)}</div>
                </div>
                ${focalSub ? `<div class="st-sub">${escapeHtml(focalSub)}</div>` : ""}
                ${barHtml}
              </div>
            </div>

            ${c.action_text ? `
              <button type="button" class="st-action-btn" id="st-action-btn">
                <div class="st-action-head">// ${escapeHtml(c.action_header || t(this._hass, "card.action_default_header"))}</div>
                <div class="st-action-body">
                  <span style="font-size:12px;font-weight:900;color:var(--ink);letter-spacing:0.04em;">${escapeHtml(c.action_text)}</span>
                  <span style="font-size:16px;font-weight:900;color:var(--ink);">&gt;&gt;</span>
                </div>
              </button>
            ` : ""}

            ${footerItems.length ? `
              <div class="st-meta-strip">
                <span>${escapeHtml(footerItems.join("  |  "))}</span>
              </div>
            ` : ""}

            ${c.hex_dump !== false || c.signature !== false ? `
              <div class="st-bottom-bar">
                ${c.hex_dump !== false ? `<span data-st-hex>HEX ${tele.bytes.slice(0, 4).join(" ")} · CHK:${tele.checksum}</span>` : `<span>${escapeHtml(c.code || c.title)}</span>`}
                ${c.signature !== false ? generateSignatureSvg(62) : `<span>${escapeHtml(c.code || "")}</span>`}
              </div>
            ` : ""}`}
          </div>
        </div>
      </div>
    `;

    const actBtn = this.shadowRoot.getElementById("st-action-btn");
    if (actBtn) {
      actBtn.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      actBtn.addEventListener("pointerup", (ev) => ev.stopPropagation());
      actBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const act = c.action_tap_action && c.action_tap_action.action ? c.action_tap_action : { action: "more-info" };
        executeHaAction(this, this._hass, act, c.entity || c.status_entity || null);
      });
    }

    const shell = this.shadowRoot.querySelector(".mc-shell");
    if (shell && (hasTap || hasHold)) {
      const defEnt = c.entity || c.status_entity || null;
      this._unbind = bindTapAndHold(shell, {
        onTap: hasTap ? () => executeHaAction(this, this._hass, c.tap_action, defEnt) : null,
        onHold: hasHold ? () => executeHaAction(this, this._hass, c.hold_action, defEnt) : null,
      });
    }
  }
}

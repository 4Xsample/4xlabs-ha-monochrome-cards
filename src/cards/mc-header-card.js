import { bindTapAndHold, executeHaAction } from "../core/actions.js";
import { applyDetailPreset } from "../core/detail.js";
import { t } from "../core/i18n.js";
import { readEntityDisplay } from "../core/rules.js";
import { escapeHtml } from "../core/telemetry.js";
import {
  SHARED_THEME_CSS,
  STEPPED_HEADER_CSS,
  getChamferPolygons,
  renderIconHtml,
  renderSteppedHeaderHtml,
} from "../core/graphics.js";

const HEADER_CSS = `
  ${SHARED_THEME_CSS}
  ${STEPPED_HEADER_CSS}
  .hd-root {
    width: 100%;
    font-family: var(--mono);
    color: var(--txt);
    font-variant-numeric: tabular-nums;
  }
  .hd-root.clickable { cursor: pointer; }
  .hd-rule {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 10px;
    padding: 6px 2px 6px 2px;
    border-bottom: 2px solid var(--ink);
  }
  .hd-rule-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .hd-rule-title {
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 0.09em;
    color: var(--ink);
    text-transform: uppercase;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hd-rule-sub {
    font-size: 10px;
    letter-spacing: 0.1em;
    color: var(--txt);
    opacity: 0.82;
    margin-top: 2px;
    text-transform: uppercase;
  }
  .hd-rule-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .hd-code {
    font-size: 8.5px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: var(--dim);
  }
  .hd-badge {
    display: inline-block;
    background: var(--ink);
    color: var(--inv);
    font-size: 10px;
    font-weight: 900;
    padding: 2px 7px;
    letter-spacing: 0.08em;
    clip-path: polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 0 100%);
  }
  .hd-bar-inner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    background: var(--paper);
    color: var(--txt);
  }
  .hd-bar-inner.neg {
    background: var(--ink);
    color: var(--inv);
  }
  .hd-bar-inner.neg .hd-rule-title,
  .hd-bar-inner.neg .hd-rule-sub,
  .hd-bar-inner.neg .hd-code {
    color: var(--inv);
  }
  .hd-bar-inner.neg .hd-rule-sub,
  .hd-bar-inner.neg .hd-code {
    opacity: 0.82;
  }
  .hd-bar-inner.neg .hd-badge {
    background: var(--paper);
    color: var(--ink);
  }
  .hd-step-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    padding: 0 4px 2px 4px;
    font-size: 10px;
    color: var(--txt);
    opacity: 0.8;
    letter-spacing: 0.08em;
  }
`;

export class McHeaderCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._unbind = null;
  }

  static getConfigElement() {
    return document.createElement("mc-header-card-editor");
  }

  static getStubConfig() {
    return {
      header_style: "rule",
      title: "SECTOR 01",
      code: "SEC.01",
      subtitle: "",
      subtitle_entity: "",
      badge_entity: "",
      icon: "",
      jp_tag: "",
      negative: false,
      hatch_band: false,
      chamfer: "step",
      tap_action: { action: "none" },
    };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error(t(this._hass, "card.invalid_header_config"));
    }
    this._config = applyDetailPreset("mc-header-card", config, {
      header_style: "rule",
      title: "SECTOR 01",
      code: "",
      subtitle: "",
      subtitle_entity: "",
      badge_entity: "",
      icon: "",
      jp_tag: "",
      jp_glyphs: true,
      negative: false,
      hatch_band: false,
      chamfer: "step",
      tap_action: { action: "none" },
      ...config,
    });
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 1;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 3,
      rows: 1,
      min_rows: 1,
      max_rows: 2,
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
    const subInfo = c.subtitle_entity ? readEntityDisplay(this._hass, c.subtitle_entity) : null;
    const subtitle = [c.subtitle, subInfo?.isAvailable ? subInfo.formatted : ""].filter(Boolean).join(" // ");
    const badgeInfo = c.badge_entity ? readEntityDisplay(this._hass, c.badge_entity) : null;
    const badgeHtml = badgeInfo?.isAvailable ? `<span class="hd-badge">${escapeHtml(badgeInfo.formatted.toUpperCase())}</span>` : "";
    const jpOn = c.jp_glyphs !== false;
    const codeText = [c.code, jpOn ? c.jp_tag : ""].filter(Boolean).join(" // ");
    const iconHtml = renderIconHtml(c.icon, 16);
    const hatchHtml = c.hatch_band ? `<div class="mc-hatch" style="height:5px;margin-top:4px;"></div>` : "";
    const hasTap = c.tap_action && c.tap_action.action !== "none";

    let body = "";
    if (c.header_style === "stepped") {
      body = `
        <div class="hd-root ${hasTap ? "clickable" : ""}">
          ${renderSteppedHeaderHtml({ title: c.title, code: c.code || "", jpTag: jpOn ? (c.jp_tag || "") : "" })}
          ${subtitle || badgeHtml ? `<div class="hd-step-meta"><span>${escapeHtml(subtitle)}</span>${badgeHtml}</div>` : ""}
          ${hatchHtml}
        </div>
      `;
    } else if (c.header_style === "bar") {
      const ch = getChamferPolygons(c.chamfer === "auto" ? "step" : (c.chamfer || "step"), c.chamfer_size || 10);
      body = `
        <div class="hd-root ${hasTap ? "clickable" : ""}">
          <div class="mc-shell ${hasTap ? "" : "no-pointer"}" style="clip-path:${ch.outer};padding:${ch.borderWidth};">
            <div class="hd-bar-inner ${c.negative ? "neg" : ""}" style="clip-path:${ch.inner};">
              <div class="hd-rule-left">
                ${iconHtml}
                <div style="min-width:0;">
                  <div class="hd-rule-title">${escapeHtml(c.title)}</div>
                  ${subtitle ? `<div class="hd-rule-sub">${escapeHtml(subtitle)}</div>` : ""}
                </div>
              </div>
              <div class="hd-rule-right">
                ${codeText ? `<span class="hd-code">${escapeHtml(codeText)}</span>` : ""}
                ${badgeHtml}
              </div>
            </div>
          </div>
          ${hatchHtml}
        </div>
      `;
    } else {
      body = `
        <div class="hd-root ${hasTap ? "clickable" : ""}">
          <div class="hd-rule">
            <div class="hd-rule-left">
              ${iconHtml}
              <div style="min-width:0;">
                <div class="hd-rule-title">// ${escapeHtml(c.title)}</div>
                ${subtitle ? `<div class="hd-rule-sub">${escapeHtml(subtitle)}</div>` : ""}
              </div>
            </div>
            <div class="hd-rule-right">
              ${codeText ? `<span class="hd-code">${escapeHtml(codeText)}</span>` : ""}
              ${badgeHtml}
            </div>
          </div>
          ${hatchHtml}
        </div>
      `;
    }

    if (this._unbind) {
      this._unbind();
      this._unbind = null;
    }

    this.shadowRoot.innerHTML = `<style>${HEADER_CSS}</style>${body}`;
    if (hasTap) {
      const root = this.shadowRoot.querySelector(".hd-root");
      if (root) {
        const defEnt = c.badge_entity || c.subtitle_entity || null;
        this._unbind = bindTapAndHold(root, {
          onTap: () => executeHaAction(this, this._hass, c.tap_action, defEnt),
        });
      }
    }
  }
}

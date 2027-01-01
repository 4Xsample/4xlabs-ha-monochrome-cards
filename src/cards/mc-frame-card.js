import { applyDetailPreset } from "../core/detail.js";
import { t } from "../core/i18n.js";
import {
  JP_GLYPHS,
  escapeHtml,
  getRotatingHexWindow,
} from "../core/telemetry.js";
import {
  SHARED_THEME_CSS,
  STEPPED_HEADER_CSS,
  generateBarcodeSvg,
  generateCrosshairSvg,
  generateSignatureSvg,
  getChamferPolygons,
  renderSteppedHeaderHtml,
} from "../core/graphics.js";

const FRAME_CSS = `
  ${SHARED_THEME_CSS}
  ${STEPPED_HEADER_CSS}
  .fr-wrap { width: 100%; background: var(--ink); }
  .fr-inner { width: 100%; background: var(--paper); color: var(--txt); font-family: var(--mono); text-align: left; }
  .fr-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    border-bottom: 1.5px solid var(--ink);
    gap: 8px;
  }
  .fr-head.neg { background: var(--ink); color: var(--inv); }
  .fr-title { font-size: 13px; font-weight: 900; letter-spacing: 0.08em; }
  .fr-code { font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; opacity: 0.85; }
  .fr-step-bar {
    height: 40px;
    background: var(--ink);
    color: var(--inv);
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 9px 12px 0 12px;
    clip-path: polygon(0 0, 100% 0, 100% 26px, calc(62% + 14px) 26px, 62% 40px, 0 40px);
  }
  .fr-step-line {
    height: 16px;
    margin-top: -10px;
    margin-bottom: 6px;
    background: var(--ink);
    clip-path: polygon(0 14px, calc(62% + 1.66px) 14px, calc(62% + 15.66px) 0, 100% 0, 100% 1.5px, calc(62% + 16.28px) 1.5px, calc(62% + 2.28px) 15.5px, 0 15.5px);
  }
  .fr-body {
    padding: 10px 12px;
    display: grid;
    gap: 8px;
    position: relative;
  }
  .fr-slot { display: grid; gap: 8px; }
  .fr-slot > * {
    --ha-card-border-radius: 0px;
    --ha-card-box-shadow: none;
  }
  .fr-slot.seamless > * {
    --ha-card-background: transparent;
    --card-background-color: transparent;
    --ha-card-border-width: 0px;
    --ha-card-border-color: transparent;
    --ha-card-border-radius: 0px;
    --ha-card-box-shadow: none;
  }
  .fr-foot {
    border-top: 1px solid var(--rule);
    padding: 7px 12px 9px 14px;
    display: grid;
    gap: 6px;
    font-size: 8.5px;
  }
  .fr-foot-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
  }
  .fr-outer-marks { position: relative; padding: 11px; background: var(--paper); }
  .fr-x { position: absolute; color: var(--ink); }
  .fr-x.tl { top: 2px; left: 2px; }
  .fr-x.tr { top: 2px; right: 2px; }
  .fr-x.bl { bottom: 2px; left: 2px; }
  .fr-x.br { bottom: 2px; right: 2px; }
  .fr-lug {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 5px;
    height: 32px;
    background: var(--ink);
    pointer-events: none;
  }
  .fr-lug.l { left: 0; clip-path: polygon(0 0, 100% 4px, 100% calc(100% - 4px), 0 100%); }
  .fr-lug.r { right: 0; clip-path: polygon(0 4px, 100% 0, 100% 100%, 0 calc(100% - 4px)); }
`;

export class McFrameCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._childElements = [];
    this._childrenSignature = "";
    this._mounted = false;
    this._hexTimer = null;
    this._resizeObserver = null;
    this._hostWidth = 360;
  }

  connectedCallback() {
    if (typeof ResizeObserver !== "undefined" && !this._resizeObserver) {
      this._resizeObserver = new ResizeObserver((entries) => {
        const w = Math.round(entries[0]?.contentRect?.width || 0);
        if (w > 0 && Math.abs(w - this._hostWidth) > 20) {
          this._hostWidth = w;
          this._updateLiveFooter();
        }
      });
      this._resizeObserver.observe(this);
    }
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!reduced && !this._hexTimer) {
      this._hexTimer = setInterval(() => this._updateLiveFooter(), 3500);
    }
  }

  disconnectedCallback() {
    if (this._hexTimer) {
      clearInterval(this._hexTimer);
      this._hexTimer = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
  }

  static getConfigElement() {
    return document.createElement("mc-frame-card-editor");
  }

  static getStubConfig() {
    return {
      frame_style: "stepped",
      chamfer: "auto",
      title: "MODULE",
      code: "MOD.01",
      jp_tag: JP_GLYPHS.monitor,
      negative_header: true,
      hatch_bands: true,
      hex_dump: true,
      barcode: true,
      registration_marks: true,
      signature: true,
      seamless_children: true,
      cards: [],
    };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error(t(this._hass, "card.invalid_frame_config"));
    }
    this._config = applyDetailPreset("mc-frame-card", config, {
      frame_style: "stepped",
      chamfer: "auto",
      title: "MODULE",
      code: "MOD.01",
      jp_tag: "",
      jp_glyphs: true,
      negative_header: true,
      hatch_bands: true,
      hex_dump: true,
      barcode: false,
      registration_marks: true,
      signature: false,
      seamless_children: true,
      hex_entities: [],
      cards: config.cards || (config.card ? [config.card] : []),
      ...config,
    });
    this._renderChrome();
    this._syncChildren();
  }

  set hass(hass) {
    this._hass = hass;
    for (const el of this._childElements) {
      if (el) el.hass = hass;
    }
    this._updateLiveFooter();
  }

  getCardSize() {
    let size = 2;
    for (const el of this._childElements) {
      if (typeof el?.getCardSize === "function") {
        size += el.getCardSize();
      } else {
        size += 2;
      }
    }
    return size;
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 3,
      rows: 3,
      min_rows: 2,
    };
  }

  _resolveChamfer() {
    const c = this._config;
    if (c.chamfer && c.chamfer !== "auto") return c.chamfer;
    if (c.frame_style === "ordnance") return "oct";
    if (c.frame_style === "manifest") return "asym";
    return "rect";
  }

  _computeTelemetry() {
    return getRotatingHexWindow(8);
  }

  _renderChrome() {
    if (!this._config || !this.shadowRoot) return;
    const c = this._config;
    const chamfer = getChamferPolygons(this._resolveChamfer(), c.chamfer_size || 14);
    const xSvg = generateCrosshairSvg(9);
    const jpOn = c.jp_glyphs !== false;
    const jp = jpOn && c.jp_tag ? ` // ${escapeHtml(c.jp_tag)}` : "";

    let headerHtml = "";
    if (c.frame_style === "stepped") {
      headerHtml = renderSteppedHeaderHtml({ title: c.title, code: c.code || "", jpTag: jpOn ? (c.jp_tag || "") : "" });
    } else {
      headerHtml = `
        <div class="fr-head ${c.negative_header ? "neg" : ""}">
          <span class="fr-title">${escapeHtml(c.title)}</span>
          <span class="fr-code">${escapeHtml(c.code)}${jp}</span>
        </div>
      `;
    }

    const hatchTop = c.hatch_bands ? `<div class="mc-hatch" style="margin:0 10px 4px 10px;"></div>` : "";
    const lugs = c.frame_style === "stepped" ? `<span class="fr-lug l"></span><span class="fr-lug r"></span>` : "";

    const innerFrame = `
      <div class="fr-wrap" style="clip-path:${chamfer.outer};padding:${chamfer.borderWidth};">
        <div class="fr-inner" style="clip-path:${chamfer.inner};">
          ${headerHtml}
          ${hatchTop}
          <div class="fr-body">
            ${lugs}
            <div class="fr-slot ${c.seamless_children !== false ? "seamless" : ""}" id="slot"></div>
          </div>
          <div class="fr-foot" id="footer"></div>
        </div>
      </div>
    `;

    const wrapped = c.registration_marks && c.frame_style === "stepped"
      ? `<div class="fr-outer-marks"><span class="fr-x tl">${xSvg}</span><span class="fr-x tr">${xSvg}</span><span class="fr-x bl">${xSvg}</span><span class="fr-x br">${xSvg}</span>${innerFrame}</div>`
      : innerFrame;

    this.shadowRoot.innerHTML = `<style>${FRAME_CSS}</style>${wrapped}`;
    this._mounted = true;
    this._reattachChildren();
    this._updateLiveFooter();
  }

  _updateLiveFooter() {
    if (!this._mounted || !this._config) return;
    const footer = this.shadowRoot.getElementById("footer");
    if (!footer) return;
    const c = this._config;
    const tele = this._computeTelemetry();
    const parts = [];

    if (c.hex_dump || c.signature) {
      parts.push(`
        <div class="fr-foot-row">
          <span>${c.hex_dump ? `<span style="color:var(--dim);">HEX</span> <b style="color:var(--ink);">${tele.bytes.slice(0, 6).join(" ")}</b> <span style="color:var(--dim);">CHK:${tele.checksum}</span>` : escapeHtml(c.code)}</span>
          ${c.signature ? generateSignatureSvg(62) : ""}
        </div>
      `);
    }
    if (c.barcode) {
      const bw = Math.max(180, (this._hostWidth || 360) - 48);
      parts.push(`<div>${generateBarcodeSvg(bw, 20)}</div>`);
    }
    footer.style.display = parts.length ? "grid" : "none";
    footer.innerHTML = parts.join("");
  }

  _reattachChildren() {
    const slot = this.shadowRoot?.getElementById("slot");
    if (!slot) return;
    slot.innerHTML = "";
    for (const el of this._childElements) {
      slot.appendChild(el);
    }
  }

  async _syncChildren() {
    const childConfigs = this._config?.cards || [];
    const sig = JSON.stringify(childConfigs);
    if (sig === this._childrenSignature) return;
    this._childrenSignature = sig;
    this._childElements = [];

    if (!childConfigs.length) {
      this._reattachChildren();
      return;
    }

    let helpers = null;
    if (typeof window !== "undefined" && typeof window.loadCardHelpers === "function") {
      try {
        helpers = await window.loadCardHelpers();
      } catch (_err) {
        helpers = null;
      }
    }

    const built = [];
    for (const cfg of childConfigs) {
      let el = null;
      if (helpers && typeof helpers.createCardElement === "function") {
        el = helpers.createCardElement(cfg);
      } else {
        const tag = cfg.type?.startsWith("custom:") ? cfg.type.slice(7) : `hui-${cfg.type}-card`;
        el = document.createElement(tag);
        if (typeof el.setConfig === "function") el.setConfig(cfg);
      }
      if (el) {
        if (this._hass) el.hass = this._hass;
        built.push(el);
      }
    }

    this._childElements = built;
    this._reattachChildren();
  }
}

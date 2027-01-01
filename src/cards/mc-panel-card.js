import { applyDetailPreset } from "../core/detail.js";
import { t } from "../core/i18n.js";
import { readEntityDisplay, resolveGenericStatus, withRuleAliases } from "../core/rules.js";
import {
  JP_GLYPHS,
  buildDataMatrixBits,
  escapeHtml,
  getRotatingHexWindow,
  readEntityNumeric,
  readEntityText,
  resolveFlags,
  resolveMetric,
} from "../core/telemetry.js";
import {
  SHARED_THEME_CSS,
  generateBarcodeSvg,
  generateCrosshairSvg,
  generateDataMatrixSvg,
  generateSignatureSvg,
  generateThermalTicksHtml,
  getChamferPolygons,
  renderIconHtml,
} from "../core/graphics.js";
import { bindTapAndHold, executeHaAction } from "../core/actions.js";

const PANEL_CSS = `
  ${SHARED_THEME_CSS}
  /* Shared typography helpers */
  .kicker { font-size: 8px; letter-spacing: 0.14em; color: var(--dim); text-transform: uppercase; }
  .pn-empty { font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--txt); opacity: 0.75; text-align: center; padding: 18px 10px; }
  .title-sans { font-family: var(--sans); font-weight: 900; letter-spacing: 0.05em; line-height: 1.02; }
  .title-mono { font-family: var(--mono); font-weight: 900; letter-spacing: 0.07em; line-height: 1.05; }
  .badge-chamfer {
    display: inline-block;
    background: var(--ink);
    color: var(--inv);
    font-size: 8.5px;
    font-weight: 900;
    padding: 2px 7px;
    letter-spacing: 0.1em;
    clip-path: polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 0 100%);
  }
  .alert-pill {
    display: inline-block;
    background: var(--ink);
    color: var(--inv);
    font-size: 8px;
    font-weight: 900;
    padding: 1px 5px;
    letter-spacing: 0.08em;
  }

  /* ORDNANCE (Mil-Spec Crate) */
  .ord-pad { padding: 10px 14px; }
  .ord-head {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 10px;
    align-items: center;
    border-bottom: 2px solid var(--ink);
    padding-bottom: 8px;
    margin-bottom: 9px;
  }
  .ord-head-neg {
    background: var(--ink);
    color: var(--inv);
    padding: 8px 10px;
    margin: -10px -14px 9px -14px;
    border-bottom: 2px solid var(--ink);
  }
  .ord-head-neg .kicker { color: var(--inv); opacity: 0.78; }
  .ord-head-neg .ord-title { color: var(--inv); }
  .ord-head-neg .badge-chamfer { background: var(--paper); color: var(--ink); }
  .ord-title { font-size: 20px; color: var(--ink); }
  .ord-hero-box {
    text-align: right;
    background: var(--ink);
    color: var(--inv);
    padding: 5px 9px;
  }
  .ord-head-neg .ord-hero-box { background: var(--paper); color: var(--ink); }
  .ord-hero-val { font-size: 18px; font-weight: 900; line-height: 1; }
  .ord-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
    gap: 6px;
    margin-bottom: 9px;
  }
  .ord-cell {
    border: 1px solid var(--rule);
    padding: 7px 8px;
    background: var(--paper);
  }
  .ord-cell.alert {
    background: var(--ink);
    color: var(--inv);
    border-color: var(--ink);
  }
  .ord-cell-top { display: flex; justify-content: space-between; font-size: 10px; color: var(--txt); letter-spacing: 0.08em; margin-bottom: 2px; }
  .ord-cell.alert .ord-cell-top, .ord-cell.alert .ord-cell-sub { color: var(--inv); opacity: 0.85; }
  .ord-cell-val { font-size: 17px; font-weight: 900; color: var(--ink); line-height: 1.05; }
  .ord-cell.alert .ord-cell-val { color: var(--inv); }
  .ord-bar { height: 4px; background: var(--ghost); margin: 5px 0 3px 0; }
  .ord-bar-fill { height: 100%; background: var(--ink); }
  .ord-cell.alert .ord-bar { background: color-mix(in srgb, var(--inv) 30%, transparent); }
  .ord-cell.alert .ord-bar-fill { background: var(--inv); }
  .ord-cell-sub { font-size: 10px; color: var(--txt); display: flex; justify-content: space-between; }
  .ord-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 8.5px;
    border-top: 1px solid var(--rule);
    padding-top: 6px;
  }

  /* MANIFEST (DHL Thermal Label) */
  .man-head {
    display: grid;
    grid-template-columns: 1fr auto;
    border-bottom: 1.5px solid var(--ink);
  }
  .man-head-left {
    padding: 9px 12px;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
  }
  .man-head-left.neg { background: var(--ink); color: var(--inv); }
  .man-head-left.neg .kicker { color: var(--inv); opacity: 0.82; }
  .man-head-right {
    padding: 8px 20px 8px 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-end;
    background: var(--hatch-soft);
  }
  .man-body {
    display: grid;
    grid-template-columns: 1.35fr 0.85fr;
    border-bottom: 1px solid var(--rule);
  }
  .man-metrics {
    padding: 10px 12px;
    border-right: 1px solid var(--rule);
    display: grid;
    gap: 7px;
  }
  .man-row {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 8px;
    font-size: 10px;
  }
  .man-row.alert { background: var(--ink); color: var(--inv); padding: 2px 4px; margin: 0 -4px; }
  .man-row.alert .mc-tick.on { background: var(--inv); }
  .man-hero {
    padding: 9px 12px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .man-hero-num { font-size: 28px; font-weight: 900; line-height: 0.95; color: var(--ink); letter-spacing: -0.03em; }
  .man-hex-strip {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    border-bottom: 1px solid var(--rule);
    padding: 6px 12px;
    font-size: 8.5px;
    background: var(--faint);
  }
  .man-foot {
    padding: 8px 12px 10px 18px;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 12px;
  }

  /* SWISS HEX MATRIX */
  .sw-grid {
    display: grid;
    grid-template-columns: 1.55fr 1fr;
  }
  .sw-left {
    padding: 10px 12px 10px 16px;
    border-right: 1.5px solid var(--ink);
  }
  .sw-left-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 2px solid var(--ink);
    padding-bottom: 5px;
    margin-bottom: 4px;
  }
  .sw-row {
    padding: 5px 0;
    border-bottom: 1px solid var(--rule);
  }
  .sw-row.alert {
    background: var(--ink);
    color: var(--inv);
    padding: 5px 5px;
    margin: 2px -5px;
  }
  .sw-row.alert .mc-tick.on { background: var(--inv); }
  .sw-row-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 10px;
    margin-bottom: 3px;
  }
  .sw-right {
    padding: 10px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: var(--faint);
  }
  .sw-mem-head {
    background: var(--ink);
    color: var(--inv);
    font-size: 8.5px;
    font-weight: 900;
    padding: 2px 5px;
    display: flex;
    justify-content: space-between;
    letter-spacing: 0.08em;
    margin-bottom: 6px;
  }
  .sw-hex-lines { font-size: 9px; line-height: 1.55; letter-spacing: 0.04em; }

  /* E-INK ALERT FRAME */
  .al-outer-wrap {
    position: relative;
    padding: 12px;
    background: var(--paper);
    color: var(--ink);
    font-family: var(--mono);
  }
  .al-x { position: absolute; color: var(--ink); }
  .al-x.tl { top: 2px; left: 2px; }
  .al-x.tr { top: 2px; right: 2px; }
  .al-x.bl { bottom: 2px; left: 2px; }
  .al-x.br { bottom: 2px; right: 2px; }
  .al-frame {
    border: 2px solid var(--ink);
    padding: 9px;
    background: var(--paper);
  }
  .al-step-wrap { position: relative; margin-bottom: 8px; }
  .al-step-bar {
    height: 40px;
    background: var(--ink);
    color: var(--inv);
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 9px 10px 0 10px;
    clip-path: polygon(0 0, 100% 0, 100% 26px, calc(62% + 14px) 26px, 62% 40px, 0 40px);
  }
  .al-step-title { font-size: 14px; font-weight: 900; letter-spacing: 0.08em; line-height: 1.1; }
  .al-step-code { font-size: 9px; font-weight: 700; letter-spacing: 0.08em; opacity: 0.9; line-height: 1.1; }
  .al-step-hairline {
    height: 16px;
    margin-top: -10px;
    background: var(--ink);
    clip-path: polygon(0 14px, calc(62% + 1.66px) 14px, calc(62% + 15.66px) 0, 100% 0, 100% 1.5px, calc(62% + 16.28px) 1.5px, calc(62% + 2.28px) 15.5px, 0 15.5px);
  }
  .al-center-outer {
    position: relative;
    margin: 9px 0;
    clip-path: polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px);
    background: var(--ink);
    padding: 1.5px;
  }
  .al-center-inner {
    position: relative;
    clip-path: polygon(11px 0, calc(100% - 11px) 0, 100% 11px, 100% calc(100% - 11px), calc(100% - 11px) 100%, 11px 100%, 0 calc(100% - 11px), 0 11px);
    background: var(--paper);
    padding: 14px 20px;
    text-align: center;
  }
  .al-lug {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 6px;
    height: 36px;
    background: var(--ink);
  }
  .al-lug.l { left: 0; clip-path: polygon(0 0, 100% 5px, 100% calc(100% - 5px), 0 100%); }
  .al-lug.r { right: 0; clip-path: polygon(0 5px, 100% 0, 100% 100%, 0 calc(100% - 5px)); }
  .al-ix { position: absolute; color: var(--ink); opacity: 0.85; }
  .al-ix.tl { top: 8px; left: 10px; }
  .al-ix.tr { top: 8px; right: 10px; }
  .al-ix.bl { bottom: 8px; left: 10px; }
  .al-ix.br { bottom: 8px; right: 10px; }
  .al-pill {
    display: inline-block;
    background: var(--ink);
    color: var(--inv);
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.12em;
    padding: 3px 12px;
    margin-bottom: 10px;
    clip-path: polygon(4px 0, calc(100% - 4px) 0, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 0 calc(100% - 4px), 0 4px);
  }
  .al-focal-val { font-size: 34px; font-weight: 900; color: var(--ink); line-height: 1; font-family: var(--sans); letter-spacing: -0.02em; }
  .al-focal-sub { font-size: 13px; font-weight: 900; color: var(--ink); letter-spacing: 0.1em; margin-top: 8px; text-transform: uppercase; }
  .al-action-box {
    border: 1.5px solid var(--ink);
    margin: 9px 0;
  }
  .al-action-head {
    background: var(--ink);
    color: var(--inv);
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.1em;
    padding: 3px 8px;
    text-align: left;
  }
  .al-action-body {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 9px 10px;
    border-left: 5px solid var(--ink);
    margin: 7px;
    border-top: 1px solid var(--ink);
    border-right: 1px solid var(--ink);
    border-bottom: 1px solid var(--ink);
    text-align: left;
  }
  .al-meta-strip {
    position: relative;
    border-top: 1px solid var(--ink);
    padding: 6px 8px;
    margin-top: 8px;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 8.5px;
    color: var(--txt);
  }
  .al-bottom-bar {
    background: var(--ink);
    color: var(--inv);
    padding: 5px 9px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
    clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%);
  }

  .pn-actions-row {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-bottom: 8px;
  }
  .pn-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border: 1.5px solid var(--ink);
    background: var(--paper);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    padding: 4px 8px;
    cursor: pointer;
    clip-path: polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 0 100%);
  }
  .pn-action-btn.on {
    background: var(--ink);
    color: var(--inv);
  }

  /* Responsive container queries */
  @container (max-width: 370px) {
    .man-body { grid-template-columns: 1fr; }
    .man-metrics { border-right: none; border-bottom: 1px solid var(--rule); }
    .sw-grid { grid-template-columns: 1fr; }
    .sw-left { border-right: none; border-bottom: 1.5px solid var(--ink); padding: 10px 12px; }
    .ord-head { grid-template-columns: 1fr; }
    .man-head { grid-template-columns: 1fr; }
  }
`;

export class McPanelCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._unbindPointer = null;
    this._hexTimer = null;
    this._resizeObserver = null;
    this._hostWidth = 360;
  }

  static getConfigElement() {
    return document.createElement("mc-panel-card-editor");
  }

  static getStubConfig() {
    return {
      archetype: "ordnance",
      chamfer: "auto",
      title: "TELEMETRY",
      subtitle: "",
      subtitle_entity: "",
      code: "PNL.01",
      jp_tag: "",
      negative_header: false,
      hatch_bands: true,
      hex_dump: true,
      datamatrix: true,
      barcode: true,
      jp_glyphs: false,
      signature: false,
      hero_entity: "",
      hero_label: "",
      status_entity: "",
      status_default: "NOMINAL",
      status_rules: [],
      items: [],
      tap_action: { action: "more-info" },
      hold_action: { action: "none" },
    };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error(t(this._hass, "card.invalid_panel_config"));
    }
    this._config = applyDetailPreset("mc-panel-card", config, {
      archetype: "ordnance",
      chamfer: "auto",
      title: "TELEMETRY",
      subtitle: "",
      subtitle_entity: "",
      code: "PNL.01",
      jp_tag: "",
      negative_header: false,
      hatch_bands: true,
      hex_dump: true,
      datamatrix: true,
      barcode: true,
      jp_glyphs: true,
      registration_marks: true,
      signature: false,
      status_rules: [],
      items: null,
      metrics: [],
      flags: [],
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
    return this._config?.archetype === "alert" ? 5 : 4;
  }

  getGridOptions() {
    return {
      columns: 6,
      min_columns: 4,
      rows: this._config?.archetype === "alert" ? 5 : 4,
      min_rows: 3,
    };
  }

  connectedCallback() {
    this._startAmbientTimers();
  }

  disconnectedCallback() {
    if (this._unbindPointer) {
      this._unbindPointer();
      this._unbindPointer = null;
    }
    if (this._hexTimer) {
      clearInterval(this._hexTimer);
      this._hexTimer = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
  }

  _startAmbientTimers() {
    if (typeof ResizeObserver !== "undefined" && !this._resizeObserver) {
      this._resizeObserver = new ResizeObserver((entries) => {
        const w = Math.round(entries[0]?.contentRect?.width || 0);
        if (w > 0 && Math.abs(w - this._hostWidth) > 20) {
          this._hostWidth = w;
          this._updateBarcodeOnly();
        }
      });
      this._resizeObserver.observe(this);
    }
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!reduced && !this._hexTimer) {
      this._hexTimer = setInterval(() => this._updateHexOnly(), 3500);
    }
  }

  _updateBarcodeOnly() {
    const slot = this.shadowRoot?.querySelector("[data-mc-barcode]");
    if (slot) {
      const w = Math.round(slot.getBoundingClientRect?.().width || this._hostWidth || 360);
      slot.innerHTML = generateBarcodeSvg(w, 22);
    }
  }

  _updateHexOnly() {
    if (!this.shadowRoot || !this._config || this._config.hex_dump === false) return;
    const tele = getRotatingHexWindow(16);
    const elOrd = this.shadowRoot.querySelector("[data-hex-ord]");
    if (elOrd) {
      elOrd.textContent = `+ HEX[${tele.bytes.slice(0, 4).join("")}-${tele.bytes.slice(4, 8).join("")}] CHK:${tele.checksum} +`;
    }
    const elMan = this.shadowRoot.querySelector("[data-hex-man]");
    if (elMan) {
      elMan.innerHTML = `<span style="color:var(--dim);">0x00:</span> <b style="color:var(--ink);">${tele.bytes.slice(0, 8).join(" ")}</b> <span style="color:var(--dim);">CHK:${tele.checksum}</span>`;
    }
    const elMem = this.shadowRoot.querySelector("[data-hex-mem]");
    if (elMem) {
      elMem.innerHTML = `
        <div><span style="color:var(--dim);">00:</span> <b style="color:var(--ink);">${tele.bytes.slice(0, 4).join(" ")}</b></div>
        <div><span style="color:var(--dim);">04:</span> <b style="color:var(--ink);">${tele.bytes.slice(4, 8).join(" ")}</b></div>
        <div><span style="color:var(--dim);">08:</span> <b style="color:var(--ink);">${tele.bytes.slice(8, 12).join(" ")}</b></div>
        <div><span style="color:var(--dim);">0C:</span> <b style="color:var(--ink);">${tele.bytes.slice(12, 16).join(" ")}</b></div>
      `;
    }
    const elChk = this.shadowRoot.querySelector("[data-hex-chk]");
    if (elChk) elChk.textContent = `0x${tele.checksum}`;
    const elAlert = this.shadowRoot.querySelector("[data-hex-alert]");
    if (elAlert) elAlert.textContent = `HEX ${tele.bytes.slice(0, 4).join(" ")}`;
  }

  _resolveChamfer() {
    const c = this._config;
    if (c.chamfer && c.chamfer !== "auto") return c.chamfer;
    switch (c.archetype) {
      case "manifest": return "asym";
      case "hex-matrix": return "asym-rev";
      case "alert": return "rect";
      case "ordnance":
      default:
        return "oct";
    }
  }

  _buildStateModel() {
    const c = this._config;
    const hass = this._hass;
    const status = resolveGenericStatus(hass, c);

    const hasUnifiedItems = Array.isArray(c.items) && c.items.length > 0;
    const rawItems = hasUnifiedItems ? c.items : [];
    const dataSource = hasUnifiedItems
      ? rawItems.filter((it) => !it?.kind || it.kind === "bar" || it.kind === "value")
      : (c.metrics || []);
    const flagSource = hasUnifiedItems
      ? rawItems.filter((it) => it?.kind === "flag")
      : (c.flags || []);
    const actionItems = hasUnifiedItems
      ? rawItems.filter((it) => it?.kind === "action")
      : [];

    const metrics = dataSource.map((m, i) => resolveMetric(hass, m, i));
    const flags = resolveFlags(hass, flagSource);
    const actions = actionItems.map((it, idx) => {
      const info = readEntityDisplay(hass, it.entity);
      const on = it.alert_state
        ? (info.isAvailable && info.raw.toLowerCase() === String(it.alert_state).toLowerCase())
        : info.isTruthy;
      return {
        label: it.label || info.friendlyName || `ACT ${idx + 1}`,
        entity: it.entity || "",
        icon: it.icon || "",
        on,
        tap_action: it.tap_action || (it.entity ? { action: "toggle", entity: it.entity } : { action: "none" }),
      };
    });

    const subEnt = c.subtitle_entity ? readEntityDisplay(hass, c.subtitle_entity) : null;
    const resolvedSubtitle = [c.subtitle, subEnt?.isAvailable ? subEnt.formatted : ""].filter(Boolean).join(" // ");

    const heroInfo = c.hero_entity ? readEntityDisplay(hass, c.hero_entity, { unit: c.hero_unit }) : null;
    const heroNumeric = heroInfo?.hasNumeric ? heroInfo.numeric : (metrics[0]?.numeric ?? 0);
    const heroUnit = heroInfo?.unit ?? (c.hero_entity ? "" : "%");
    const heroFormatted = c.hero_entity ? (heroInfo?.formatted ?? "—") : (metrics[0]?.formatted ?? "—");

    const heroSubs = (c.hero_sub_entities || []).map((item) => {
      const cfg = typeof item === "string" ? { entity: item } : item;
      const obj = cfg.entity && hass?.states ? hass.states[cfg.entity] : null;
      const num = readEntityNumeric(hass, cfg.entity);
      const u = cfg.unit ?? obj?.attributes?.unit_of_measurement ?? "";
      const val = num !== null ? `${Math.round(num)}${u}` : readEntityText(hass, cfg.entity, "—");
      return `${cfg.label || ""}${cfg.label ? " " : ""}${val}`.trim();
    });

    const footerExtras = (c.footer_entities || []).map((item) => {
      const cfg = typeof item === "string" ? { entity: item } : item;
      const obj = cfg.entity && hass?.states ? hass.states[cfg.entity] : null;
      const num = readEntityNumeric(hass, cfg.entity);
      const u = cfg.unit ?? obj?.attributes?.unit_of_measurement ?? "";
      const val = num !== null ? `${num.toFixed(cfg.decimals ?? 1)}${u}` : readEntityText(hass, cfg.entity, "—");
      return `${cfg.label || ""}${cfg.label ? " " : ""}${val}`.trim();
    });

    const tele = getRotatingHexWindow(16);
    const dmBits = buildDataMatrixBits({ metrics, flags, status, heroNumeric });

    return { status, metrics, flags, actions, resolvedSubtitle, heroNumeric, heroUnit, heroFormatted, heroSubs, footerExtras, tele, dmBits };
  }

  _renderActionStrip(actions) {
    if (!actions?.length) return "";
    return `
      <div class="pn-actions-row">
        ${actions.map((a, idx) => `<button type="button" class="pn-action-btn ${a.on ? "on" : ""}" data-pn-act="${idx}">${renderIconHtml(a.icon, 13)}<span>${escapeHtml(a.label)}</span></button>`).join("")}
      </div>
    `;
  }

  _renderOrdnance(m, chamfer) {
    const c = this._config;
    const jpOn = c.jp_glyphs !== false;
    const subtitle = [m.resolvedSubtitle, jpOn ? (c.jp_tag || JP_GLYPHS.classified) : ""].filter(Boolean).join(" // ");
    const hatch = c.hatch_bands !== false ? `<div class="mc-hatch" style="margin-bottom:8px;"></div>` : "";
    const hatchBot = c.hatch_bands !== false ? `<div class="mc-hatch" style="height:5px;opacity:0.55;margin-top:7px;"></div>` : "";
    const dm = c.datamatrix !== false ? generateDataMatrixSvg(m.dmBits, 32) : "";
    const sig = c.signature ? generateSignatureSvg(64) : "";

    const cells = m.metrics.map((x) => `
      <div class="ord-cell ${x.isAlert ? "alert" : ""}">
        <div class="ord-cell-top">
          <span>${escapeHtml(x.code)}</span>
          <span>${jpOn && x.jp ? escapeHtml(x.jp) : escapeHtml(x.label)}</span>
        </div>
        <div class="ord-cell-val">${escapeHtml(x.formatted)}</div>
        ${x.kind !== "value" ? `<div class="ord-bar"><div class="ord-bar-fill" style="width:${x.pct.toFixed(0)}%;"></div></div>` : `<div style="height:4px;"></div>`}
        <div class="ord-cell-sub">
          <span>${escapeHtml(x.secondaryText || x.label)}</span>
          <span>0x${x.hexByte}</span>
        </div>
      </div>
    `).join("");

    const flagsHtml = m.flags.map((f) => `<span class="mc-flag ${f.on ? "on" : ""}">${escapeHtml(f.label)}</span>`).join(" ");
    const hexLine = c.hex_dump !== false
      ? `<span data-hex-ord style="color:var(--ink);font-weight:700;">+ HEX[${m.tele.bytes.slice(0, 4).join("")}-${m.tele.bytes.slice(4, 8).join("")}] CHK:${m.tele.checksum} +</span>`
      : `<span>${escapeHtml(c.code)}</span>`;

    return `
      <div class="mc-shell" style="clip-path:${chamfer.outer};padding:${chamfer.borderWidth};">
        <div class="mc-inner ord-pad" style="clip-path:${chamfer.inner};">
          ${hatch}
          <div class="ord-head ${c.negative_header ? "ord-head-neg" : ""}">
            <div>
              ${subtitle ? `<div class="kicker">${escapeHtml(subtitle)}</div>` : ""}
              <div style="display:flex;align-items:center;gap:8px;margin-top:2px;flex-wrap:wrap;">
                <span class="title-mono ord-title">${escapeHtml(c.title)}</span>
                <span class="badge-chamfer">${escapeHtml(m.status.label)}</span>
                ${m.status.alertActive ? `<span class="alert-pill">ALERT</span>` : ""}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              ${c.hero_entity || c.hero_label ? `
                <div class="ord-hero-box">
                  <div style="font-size:7.5px;letter-spacing:0.12em;font-weight:700;">${escapeHtml(c.hero_label || "DATA")}${jpOn ? ` ${JP_GLYPHS.power}` : ""}</div>
                  <div class="ord-hero-val">${escapeHtml(m.heroFormatted)}</div>
                </div>
              ` : ""}
              ${dm}
            </div>
          </div>
          ${m.metrics.length ? `<div class="ord-grid">${cells}</div>` : ""}
          ${this._renderActionStrip(m.actions)}
          <div class="ord-foot">
            ${hexLine}
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${m.footerExtras.length ? `<span style="color:var(--dim);">${escapeHtml(m.footerExtras.join(" · "))}</span>` : ""}
              ${flagsHtml}
              ${sig}
            </div>
          </div>
          ${hatchBot}
        </div>
      </div>
    `;
  }

  _renderManifest(m, chamfer) {
    const c = this._config;
    const jpOn = c.jp_glyphs !== false;
    const neg = c.negative_header !== false;
    const kicker = [c.code, jpOn ? `${c.jp_tag || JP_GLYPHS.manifest}ラベル` : "", m.resolvedSubtitle].filter(Boolean).join(" // ");
    const rows = m.metrics.map((x, idx) => `
      <div class="man-row ${x.isAlert ? "alert" : ""}">
        <span style="font-weight:800;color:${x.isAlert ? "var(--inv)" : "var(--ink)"};min-width:52px;">${String(idx + 1).padStart(2, "0")} ${escapeHtml(x.label)}</span>
        ${x.kind !== "value" ? generateThermalTicksHtml(x.pct, 14) : `<span style="border-bottom:1px dashed var(--rule);height:1px;"></span>`}
        <span style="font-weight:800;text-align:right;white-space:nowrap;">${escapeHtml(x.formatted)}${x.secondaryText ? ` ${escapeHtml(x.secondaryText)}` : ""}</span>
      </div>
    `).join("");

    const bcWidth = Math.max(180, (this._hostWidth || 360) - 96);
    const bc = c.barcode !== false ? `<div data-mc-barcode>${generateBarcodeSvg(bcWidth, 22)}</div>` : "";
    const flagsHtml = m.flags.map((f) => `${f.on ? "■" : "□"}${escapeHtml(f.label)}`).join(" ");
    const sig = c.signature ? generateSignatureSvg(62) : "";

    return `
      <div class="mc-shell" style="clip-path:${chamfer.outer};padding:${chamfer.borderWidth};">
        <div class="mc-inner" style="clip-path:${chamfer.inner};">
          <div class="man-head">
            <div class="man-head-left ${neg ? "neg" : ""}">
              <div>
                ${kicker ? `<div class="kicker">${escapeHtml(kicker)}</div>` : ""}
                <div class="title-sans" style="font-size:20px;">${escapeHtml(c.title)}</div>
              </div>
              ${m.footerExtras.length ? `<div style="text-align:right;font-size:8.5px;font-weight:700;">${escapeHtml(m.footerExtras[0])}</div>` : ""}
            </div>
            <div class="man-head-right">
              <div style="font-size:8px;color:var(--dim);letter-spacing:0.1em;">STATUS${jpOn ? ` // ${m.status.jp}` : ""}</div>
              <div style="font-size:11px;font-weight:900;color:var(--ink);letter-spacing:0.08em;">${escapeHtml(m.status.label)}</div>
              ${m.status.alertActive ? `<span class="alert-pill" style="margin-top:2px;">REQ.ACTION</span>` : ""}
            </div>
          </div>

          <div class="man-body">
            <div class="man-metrics">${rows}${this._renderActionStrip(m.actions)}</div>
            <div class="man-hero">
              <div style="display:flex;justify-content:space-between;font-size:8px;color:var(--dim);letter-spacing:0.08em;">
                <span>${jpOn ? `${JP_GLYPHS.power} ` : ""}${escapeHtml(c.hero_label || "DATA")}</span>
                <span>${escapeHtml(c.code)}</span>
              </div>
              <div class="man-hero-num">${escapeHtml(m.heroFormatted)}</div>
              <div style="font-size:8.5px;color:var(--dim);display:flex;justify-content:space-between;border-top:1px dashed var(--rule);padding-top:4px;gap:6px;">
                ${m.heroSubs.length ? escapeHtml(m.heroSubs.join(" · ")) : `<span>CHK ${m.tele.checksum}</span>`}
              </div>
            </div>
          </div>

          ${c.hex_dump !== false ? `
            <div class="man-hex-strip">
              <span data-hex-man><span style="color:var(--dim);">0x00:</span> <b style="color:var(--ink);">${m.tele.bytes.slice(0, 8).join(" ")}</b> <span style="color:var(--dim);">CHK:${m.tele.checksum}</span></span>
              ${m.footerExtras.length > 1 ? `<span style="font-weight:700;">${escapeHtml(m.footerExtras.slice(1).join(" · "))}</span>` : ""}
            </div>
          ` : ""}

          <div class="man-foot">
            <div>
              ${bc}
              <div style="display:flex;justify-content:space-between;font-size:7.5px;color:var(--dim);letter-spacing:0.12em;margin-top:3px;">
                <span>*${escapeHtml(c.title)}-${m.tele.checksum}*</span>
                <span>${jpOn ? "取扱注意 // 精密機器" : escapeHtml(m.resolvedSubtitle || "MONOCHROME SPEC")}</span>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
              ${flagsHtml ? `<div style="border:1px solid var(--ink);padding:3px 6px;font-size:8px;font-weight:700;">${flagsHtml}</div>` : ""}
              ${sig}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderHexMatrix(m, chamfer) {
    const c = this._config;
    const jpOn = c.jp_glyphs !== false;
    const rows = m.metrics.map((x, idx) => `
      <div class="sw-row ${x.isAlert ? "alert" : ""}">
        <div class="sw-row-top">
          <span><b style="color:${x.isAlert ? "var(--inv)" : "var(--ink)"};">A${idx + 1}</b> <b>${escapeHtml(x.label)}</b> ${jpOn && x.jp ? `<span style="color:${x.isAlert ? "var(--inv)" : "var(--dim)"};font-size:8px;">${escapeHtml(x.jp)}</span>` : ""}</span>
          <span><b style="color:${x.isAlert ? "var(--inv)" : "var(--ink)"};font-size:11px;">${escapeHtml(x.formatted)}</b> ${x.secondaryText ? `<span style="color:${x.isAlert ? "var(--inv)" : "var(--dim)"};font-size:8.5px;">${escapeHtml(x.secondaryText)}</span>` : ""}</span>
        </div>
        ${x.kind !== "value" ? generateThermalTicksHtml(x.pct, 20) : ""}
      </div>
    `).join("");

    const flagsHtml = m.flags.map((f) => `<span class="mc-flag ${f.on ? "on" : ""}">${escapeHtml(f.label)}</span>`).join("");
    const sig = c.signature ? `<div style="margin-top:6px;">${generateSignatureSvg(58)}</div>` : "";

    return `
      <div class="mc-shell" style="clip-path:${chamfer.outer};padding:${chamfer.borderWidth};">
        <div class="mc-inner sw-grid" style="clip-path:${chamfer.inner};">
          <div class="sw-left">
            <div class="sw-left-head">
              <span class="title-mono" style="font-size:15px;color:var(--ink);">${escapeHtml(c.title)}</span>
              <span style="font-size:8px;color:var(--dim);">${escapeHtml(c.code || "SWISS.GRID")}</span>
            </div>
            ${rows}
            ${m.actions.length ? `<div style="margin-top:6px;">${this._renderActionStrip(m.actions)}</div>` : ""}
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:8px;color:var(--dim);padding-top:6px;">
              <span>${escapeHtml(m.status.label)}${c.hero_entity ? ` · ${escapeHtml(m.heroFormatted)}` : ""}</span>
              <span>${escapeHtml(m.footerExtras.join(" · "))}</span>
            </div>
          </div>

          <div class="sw-right">
            <div>
              <div class="sw-mem-head">
                <span>HEX.MEM</span>
                <span>${jpOn ? m.status.jp : escapeHtml(m.status.label)}</span>
              </div>
              ${c.hex_dump !== false ? `
                <div class="sw-hex-lines" data-hex-mem>
                  <div><span style="color:var(--dim);">00:</span> <b style="color:var(--ink);">${m.tele.bytes.slice(0, 4).join(" ")}</b></div>
                  <div><span style="color:var(--dim);">04:</span> <b style="color:var(--ink);">${m.tele.bytes.slice(4, 8).join(" ")}</b></div>
                  <div><span style="color:var(--dim);">08:</span> <b style="color:var(--ink);">${m.tele.bytes.slice(8, 12).join(" ")}</b></div>
                  <div><span style="color:var(--dim);">0C:</span> <b style="color:var(--ink);">${m.tele.bytes.slice(12, 16).join(" ")}</b></div>
                </div>
                <div style="margin-top:5px;padding-top:4px;border-top:1px dashed var(--rule);font-size:8px;color:var(--dim);display:flex;justify-content:space-between;">
                  <span>XOR CHK</span><b data-hex-chk style="color:var(--ink);">0x${m.tele.checksum}</b>
                </div>
              ` : ""}
            </div>
            <div style="margin-top:8px;">
              ${m.flags.length ? `<div style="font-size:7.5px;color:var(--dim);letter-spacing:0.1em;margin-bottom:4px;">FLAGS</div><div style="display:flex;flex-wrap:wrap;gap:3px;">${flagsHtml}</div>` : ""}
              ${sig}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderAlertFrame(m) {
    const c = this._config;
    const jpOn = c.jp_glyphs !== false;
    const marks = c.registration_marks !== false;
    const xSvg = generateCrosshairSvg(9);
    const metaParts = [
      ...m.metrics.slice(0, 3).map((x) => `${x.label}: ${x.formatted}`),
      c.hex_dump !== false ? `CHK: 0x${m.tele.checksum}` : "",
    ].filter(Boolean);

    return `
      <div class="mc-shell" style="background:transparent;">
        <div class="al-outer-wrap">
          ${marks ? `<span class="al-x tl">${xSvg}</span><span class="al-x tr">${xSvg}</span><span class="al-x bl">${xSvg}</span><span class="al-x br">${xSvg}</span>` : ""}
          <div class="al-frame">
            <div class="al-step-wrap">
              <div class="al-step-bar">
                <span class="al-step-title">// ${escapeHtml(c.title)}</span>
                <span class="al-step-code">${escapeHtml(c.code || "SYS_01")}</span>
              </div>
              <div class="al-step-hairline" aria-hidden="true"></div>
            </div>

            ${c.hatch_bands !== false ? `<div class="mc-hatch" style="height:8px;margin-bottom:8px;"></div>` : ""}

            <div class="al-center-outer">
              <div class="al-center-inner">
                <span class="al-lug l"></span>
                <span class="al-lug r"></span>
                ${marks ? `<span class="al-ix tl">${xSvg}</span><span class="al-ix tr">${xSvg}</span><span class="al-ix bl">${xSvg}</span><span class="al-ix br">${xSvg}</span>` : ""}
                <div class="al-pill">${escapeHtml(m.status.label)}${jpOn ? ` // ${m.status.jp}` : ""}</div>
                <div class="al-focal-val">${escapeHtml(m.heroFormatted)}</div>
                <div class="al-focal-sub">${escapeHtml(c.subtitle || c.hero_label || "TELEMETRY STATUS")}</div>
                ${m.metrics.length ? `
                  <div style="margin-top:10px;max-width:220px;margin-left:auto;margin-right:auto;">
                    ${generateThermalTicksHtml(m.metrics[0].pct, 16)}
                  </div>
                ` : ""}
              </div>
            </div>

            ${c.action_text ? `
              <div class="al-action-box">
                <div class="al-action-head">// ${escapeHtml(c.action_header || t(this._hass, "card.action_default_header"))}</div>
                <div class="al-action-body">
                  <span style="font-size:12px;font-weight:900;color:var(--ink);letter-spacing:0.04em;">${escapeHtml(c.action_text)}</span>
                  <span style="font-size:16px;font-weight:900;color:var(--ink);">&gt;&gt;</span>
                </div>
              </div>
            ` : ""}

            <div class="al-meta-strip">
              <span>${escapeHtml(metaParts.join("  |  "))}</span>
            </div>

            <div class="al-bottom-bar">
              ${m.footerExtras.length ? `<span>${escapeHtml(m.footerExtras.join(" · "))}</span>` : (c.hex_dump !== false ? `<span data-hex-alert>HEX ${m.tele.bytes.slice(0, 4).join(" ")}</span>` : `<span>${escapeHtml(c.code)}</span>`)}
              ${c.signature !== false ? generateSignatureSvg(64) : `<span>${escapeHtml(c.code)}</span>`}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _render() {
    if (!this._config || !this.shadowRoot) return;
    const model = this._buildStateModel();
    const chamfer = getChamferPolygons(this._resolveChamfer(), this._config.chamfer_size || 14);

    let markup = "";
    const isEmpty = !this._config.hero_entity
      && !this._config.status_entity
      && !model.metrics.length
      && !model.flags.length
      && !model.actions.length;
    if (isEmpty) {
      markup = `<div class="mc-shell no-pointer" style="background:transparent;"><div class="mc-inner pn-empty">${escapeHtml(t(this._hass, "card.empty_entity"))}</div></div>`;
    } else {
      switch (this._config.archetype) {
        case "manifest":
          markup = this._renderManifest(model, chamfer);
          break;
        case "hex-matrix":
          markup = this._renderHexMatrix(model, chamfer);
          break;
        case "alert":
          markup = this._renderAlertFrame(model);
          break;
        case "ordnance":
        default:
          markup = this._renderOrdnance(model, chamfer);
          break;
      }
    }

    if (this._unbindPointer) {
      this._unbindPointer();
      this._unbindPointer = null;
    }

    this.shadowRoot.innerHTML = `<style>${PANEL_CSS}</style>${markup}`;

    this.shadowRoot.querySelectorAll("[data-pn-act]").forEach((btn) => {
      btn.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      btn.addEventListener("pointerup", (ev) => ev.stopPropagation());
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const act = model.actions[Number(btn.dataset.pnAct)];
        if (act) executeHaAction(this, this._hass, act.tap_action, act.entity || null);
      });
    });

    const shell = this.shadowRoot.querySelector(".mc-shell");
    const hasTap = this._config.tap_action && this._config.tap_action.action !== "none";
    const hasHold = this._config.hold_action && this._config.hold_action.action !== "none";
    if (shell) {
      if (!hasTap && !hasHold) {
        shell.classList.add("no-pointer");
      } else {
        const defaultEntity = this._config.hero_entity || this._config.status_entity || this._config.metrics?.[0]?.entity || null;
        this._unbindPointer = bindTapAndHold(shell, {
          onTap: hasTap ? () => executeHaAction(this, this._hass, this._config.tap_action, defaultEntity) : null,
          onHold: hasHold ? () => executeHaAction(this, this._hass, this._config.hold_action, defaultEntity) : null,
        });
      }
    }
  }
}

import { t } from "./core/i18n.js";
import { CARD_VERSION } from "./core/telemetry.js";
import { McFrameCard } from "./cards/mc-frame-card.js";
import { McHeaderCard } from "./cards/mc-header-card.js";
import { McTileCard } from "./cards/mc-tile-card.js";
import { McStatusCard } from "./cards/mc-status-card.js";
import { McControlsCard } from "./cards/mc-controls-card.js";
import { McPanelCard } from "./cards/mc-panel-card.js";
import { McFrameCardEditor } from "./editors/mc-frame-card-editor.js";
import { McHeaderCardEditor } from "./editors/mc-header-card-editor.js";
import { McTileCardEditor } from "./editors/mc-tile-card-editor.js";
import { McStatusCardEditor } from "./editors/mc-status-card-editor.js";
import { McControlsCardEditor } from "./editors/mc-controls-card-editor.js";
import { McPanelCardEditor } from "./editors/mc-panel-card-editor.js";

function defineIfAbsent(tag, ctor) {
  if (typeof customElements !== "undefined" && !customElements.get(tag)) {
    customElements.define(tag, ctor);
  }
}

defineIfAbsent("mc-frame-card", McFrameCard);
defineIfAbsent("mc-header-card", McHeaderCard);
defineIfAbsent("mc-tile-card", McTileCard);
defineIfAbsent("mc-status-card", McStatusCard);
defineIfAbsent("mc-controls-card", McControlsCard);
defineIfAbsent("mc-panel-card", McPanelCard);

defineIfAbsent("mc-frame-card-editor", McFrameCardEditor);
defineIfAbsent("mc-header-card-editor", McHeaderCardEditor);
defineIfAbsent("mc-tile-card-editor", McTileCardEditor);
defineIfAbsent("mc-status-card-editor", McStatusCardEditor);
defineIfAbsent("mc-controls-card-editor", McControlsCardEditor);
defineIfAbsent("mc-panel-card-editor", McPanelCardEditor);

if (typeof window !== "undefined") {
  window.customCards = window.customCards || [];
  const registerMeta = (meta) => {
    if (!window.customCards.some((c) => c.type === meta.type)) {
      window.customCards.push(meta);
    }
  };
  registerMeta({
    type: "mc-frame-card",
    name: t(null, "meta.frame_card_name"),
    description: t(null, "meta.frame_card_description"),
    preview: true,
  });
  registerMeta({
    type: "mc-header-card",
    name: t(null, "meta.header_card_name"),
    description: t(null, "meta.header_card_description"),
    preview: true,
  });
  registerMeta({
    type: "mc-tile-card",
    name: t(null, "meta.tile_card_name"),
    description: t(null, "meta.tile_card_description"),
    preview: true,
  });
  registerMeta({
    type: "mc-status-card",
    name: t(null, "meta.status_card_name"),
    description: t(null, "meta.status_card_description"),
    preview: true,
  });
  registerMeta({
    type: "mc-controls-card",
    name: t(null, "meta.controls_card_name"),
    description: t(null, "meta.controls_card_description"),
    preview: true,
  });
  registerMeta({
    type: "mc-panel-card",
    name: t(null, "meta.panel_card_name"),
    description: t(null, "meta.panel_card_description"),
    preview: true,
  });
  // eslint-disable-next-line no-console
  console.info(`%c 4XLABS MONOCHROME CARDS %c v${CARD_VERSION} `, "background:#8CF486;color:#061008;font-weight:900;", "background:#0C1D10;color:#8CF486;font-weight:700;");
}

export {
  McFrameCard,
  McHeaderCard,
  McTileCard,
  McStatusCard,
  McControlsCard,
  McPanelCard,
  McFrameCardEditor,
  McHeaderCardEditor,
  McTileCardEditor,
  McStatusCardEditor,
  McControlsCardEditor,
  McPanelCardEditor,
  CARD_VERSION,
};

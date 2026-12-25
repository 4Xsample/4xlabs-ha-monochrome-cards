import { CARD_VERSION } from "./core/telemetry.js";
import { McPanelCard } from "./cards/mc-panel-card.js";
import { McFrameCard } from "./cards/mc-frame-card.js";
import { McPanelCardEditor } from "./editors/mc-panel-card-editor.js";
import { McFrameCardEditor } from "./editors/mc-frame-card-editor.js";

function defineIfAbsent(tag, ctor) {
  if (typeof customElements !== "undefined" && !customElements.get(tag)) {
    customElements.define(tag, ctor);
  }
}

defineIfAbsent("mc-panel-card", McPanelCard);
defineIfAbsent("mc-frame-card", McFrameCard);
defineIfAbsent("mc-panel-card-editor", McPanelCardEditor);
defineIfAbsent("mc-frame-card-editor", McFrameCardEditor);

if (typeof window !== "undefined") {
  window.customCards = window.customCards || [];
  const registerMeta = (meta) => {
    if (!window.customCards.some((c) => c.type === meta.type)) {
      window.customCards.push(meta);
    }
  };
  registerMeta({
    type: "mc-panel-card",
    name: "4Xlabs Monochrome Cyberpunk Panel",
    description: "Targeta modular monocroma (Ordnance, Manifest, Swiss Hex Matrix i E-Ink Alert) amb xamflans a 45°, hex viu, DataMatrix i barcode SVG.",
    preview: true,
  });
  registerMeta({
    type: "mc-frame-card",
    name: "4Xlabs Monochrome Cyberpunk Frame",
    description: "Xassís embolcallant amb xamflans a 45°, capçalera esglaonada, marques de registre i peu hex/barcode per a qualsevol targeta de Home Assistant.",
    preview: true,
  });
  // eslint-disable-next-line no-console
  console.info(`%c 4XLABS MONOCHROME CARDS %c v${CARD_VERSION} `, "background:#8CF486;color:#061008;font-weight:900;", "background:#0C1D10;color:#8CF486;font-weight:700;");
}

export { McPanelCard, McFrameCard, McPanelCardEditor, McFrameCardEditor, CARD_VERSION };

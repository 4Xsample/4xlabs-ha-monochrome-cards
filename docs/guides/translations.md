# Guia de traduccions i creació d’idiomes

Aquesta guia explica com afegir un idioma nou o revisar traduccions existents a **4Xlabs Monochrome Cyberpunk Cards** (`src/locales/*.json`).

**Índex:** [Com funciona la detecció d’idioma](#com-funciona-la-detecció-didioma) · [Passos per crear un idioma nou](#passos-per-crear-un-idioma-nou) · [Plantilla JSON base](#plantilla-json-base) · [Descripció de tots els camps](#descripció-de-tots-els-camps) · [Consells de traducció](#consells-de-traducció) · [Verificació i resolució d’incidències](#verificació-i-resolució-dincidències)

## Com funciona la detecció d’idioma

- En temps de compilació, `scripts/build.mjs` descobreix automàticament tots els fitxers `src/locales/*.json` i els incrusta dins `dist/4xlabs-monochrome-cards.js`.
- En temps d’execució, `src/core/i18n.js` consulta l’idioma del perfil de Home Assistant (`hass.locale.language` o `hass.language`) i, si encara no està disponible, l’idioma del navegador (`navigator.language`).
- Si l’idioma té regió (per exemple `ca-ES` o `en-GB`), busca primer la coincidència exacta i després el codi base (`ca`, `en`). Si no existeix traducció, aplica **anglès (`en`)** com a reserva automàtica.

## Passos per crear un idioma nou

1. Copia el fitxer de referència anglès com a punt de partida, substituint `<codi>` pel codi ISO 639-1 en minúscules (per exemple `es`, `fr`, `de`):

```sh
cp src/locales/en.json src/locales/<codi>.json
```

2. Tradueix tots els valors de cadena dins `src/locales/<codi>.json` sense modificar cap nom de clau JSON.
3. Si vols fer proves unitàries directament sobre el nou idioma en mode ESM sense bundle, registra la importació a `src/core/i18n.js` (per al bundle de producció, `scripts/build.mjs` ja descobreix tots els `*.json` de `src/locales/` automàticament).
4. Recompila el bundle i executa la suite de proves (que comprova automàticament que no falti ni sobri cap clau respecte a `en.json`):

```sh
npm run build
npm test
```

5. Revisa `git diff --check` i confirma que `dist/4xlabs-monochrome-cards.js` inclou el nou idioma a la línia de sortida de `npm run build`.

## Plantilla JSON base

El fitxer autoritatiu de referència és sempre [`src/locales/en.json`](../../src/locales/en.json). Aquest és l’esquelet complet que ha de tenir cada idioma dins `src/locales/<codi>.json`:

```json
{
  "meta": {
    "frame_card_name": "4Xlabs Monochrome Frame",
    "frame_card_description": "45-degree chamfered industrial chassis wrapper with stepped header, registration marks, rotating hex footer, and Code 128B barcode for any Home Assistant card.",
    "header_card_name": "4Xlabs Monochrome Header",
    "header_card_description": "Compact industrial section header and divider with sector code, optional live entity badge, and stepped or hairline styling.",
    "tile_card_name": "4Xlabs Monochrome Tile",
    "tile_card_description": "Compact single-entity card with optional thermal progress bar, interactive sub-buttons, and visual negative-inversion alert rules.",
    "status_card_name": "4Xlabs Monochrome Status",
    "status_card_description": "Focal status and alert frame with stepped 45-degree header, optional progress bar, dynamic state rules, interactive action button, and metadata footer.",
    "controls_card_name": "4Xlabs Monochrome Controls",
    "controls_card_description": "Chamfered monochrome button deck for switches, scripts, scenes, and quick actions with inverted active feedback.",
    "panel_card_name": "4Xlabs Monochrome Panel",
    "panel_card_description": "Domain-agnostic multi-entity telemetry panel (Ordnance, Manifest, Swiss Hex Matrix) with typed bars, values, flags, inline actions, and live DataMatrix/Code 128B."
  },
  "card": {
    "action_default_header": "ACTION",
    "controls_empty": "Add controls in the visual editor.",
    "invalid_frame_config": "A valid configuration object is required for mc-frame-card.",
    "invalid_header_config": "A valid configuration object is required for mc-header-card.",
    "invalid_tile_config": "A valid configuration object is required for mc-tile-card.",
    "invalid_status_config": "A valid configuration object is required for mc-status-card.",
    "invalid_controls_config": "A valid configuration object is required for mc-controls-card.",
    "invalid_panel_config": "A valid configuration object is required for mc-panel-card."
  },
  "editor": {
    "common": {
      "section_aesthetics": "Aesthetics and ornaments",
      "section_alerts": "Thresholds and formatting",
      "section_interactions": "Interactions",
      "chamfer_auto": "Automatic (by style)",
      "chamfer_oct": "Octagonal (4 corners 45°)",
      "chamfer_asym": "Asymmetric (top-right / bottom-left)",
      "chamfer_asym_rev": "Reverse asymmetric (top-left / bottom-right)",
      "chamfer_step": "Single top-right notch",
      "chamfer_rect": "Straight (0px)",
      "bar_style_ticks": "Thermal ticks",
      "bar_style_solid": "Solid bar",
      "json_array_error": "Must be a JSON array of card objects.",
      "json_parse_error": "JSON error:",
      "fields": {
        "title": "Title",
        "name": "Name",
        "code": "Technical code",
        "subtitle": "Subtitle",
        "subtitle_entity": "Live subtitle entity",
        "entity": "Entity",
        "secondary_entity": "Secondary entity",
        "attribute": "Attribute (optional)",
        "icon": "Icon",
        "label": "Label",
        "jp": "JP micro-glyph",
        "jp_tag": "Japanese micro-glyph",
        "jp_glyphs": "1980s Japanese micro-glyphs",
        "decimals": "Decimals",
        "unit": "Custom unit",
        "min": "Min",
        "max": "Max",
        "show_bar": "Show progress bar",
        "bar_style": "Bar style",
        "alert_above": "Invert when >=",
        "alert_below": "Invert when <=",
        "alert_state": "Invert when state equals",
        "invert_when_on": "Invert when active/on",
        "chamfer": "45° chamfer style",
        "chamfer_size": "Chamfer size (px)",
        "hatch_band": "45° diagonal hatch strip",
        "hatch_bands": "45° diagonal hatch bands",
        "hex_dump": "Rotating hex byte array",
        "datamatrix": "Live 2D DataMatrix SVG",
        "barcode": "Adaptive Code 128B barcode",
        "registration_marks": "Registration crosshairs (+)",
        "negative_header": "Inverted header",
        "signature": "4Xsample signature",
        "tap_action": "Tap action",
        "hold_action": "Hold action",
        "show_state": "Show state",
        "active_state": "Active state override"
      }
    },
    "rules": {
      "section_title": "Visual state rules",
      "section_hint": "Evaluated top-to-bottom. Leave Entity empty to evaluate the card's status or main entity.",
      "add": "+ Add rule",
      "op_eq": "Equals (=)",
      "op_neq": "Not equals (!=)",
      "op_gt": "Greater than (>)",
      "op_gte": "Greater or equal (>=)",
      "op_lt": "Less than (<)",
      "op_lte": "Less or equal (<=)",
      "op_contains": "Contains text",
      "op_truthy": "Is active / on",
      "op_falsy": "Is inactive / off",
      "fields": {
        "entity": "Entity (optional, defaults to card entity)",
        "op": "Condition",
        "value": "Compare value",
        "label": "Display badge / label",
        "invert": "Invert card (negative alert)",
        "subtext": "Subtitle override",
        "jp": "JP micro-glyph"
      }
    },
    "frame": {
      "section_chassis": "Monochrome chassis",
      "section_children": "Cards inside chassis",
      "style_stepped": "Stepped 45° (industrial chassis)",
      "style_ordnance": "Mil-Spec Octagonal",
      "style_manifest": "Asymmetric Thermal Label",
      "fallback_hint": "Fallback editor outside Home Assistant (HA loads the native visual card picker).",
      "fields": {
        "frame_style": "Chassis style",
        "title": "Header title",
        "code": "Module code",
        "seamless_children": "Seamless child cards (no inner border)"
      }
    },
    "header": {
      "section_main": "Section header",
      "style_rule": "Hairline rule (minimal)",
      "style_bar": "Chamfered bar",
      "style_stepped": "Stepped 45° bar",
      "fields": {
        "header_style": "Header style",
        "badge_entity": "Right badge entity",
        "negative": "Inverted bar"
      }
    },
    "tile": {
      "section_main": "Compact tile",
      "section_sub_buttons": "Sub-buttons and mini-indicators",
      "sub_buttons_hint": "Attach quick toggles or secondary indicators to the bottom of the tile.",
      "add_sub_button": "+ Add sub-button",
      "sub_default": "Sub",
      "layout_horizontal": "Horizontal (compact)",
      "layout_vertical": "Vertical (large value)",
      "fields": {
        "layout": "Layout"
      },
      "sub_fields": {
        "entity": "Entity",
        "label": "Short label",
        "icon": "Icon",
        "show_state": "Show state value",
        "active_state": "Active state override",
        "tap_action": "Tap action"
      }
    },
    "status": {
      "section_main": "Focal status and progress",
      "section_action_box": "Interactive action box (optional)",
      "section_footer": "Footer metadata entities",
      "add_footer": "+ Add footer entity",
      "fields": {
        "entity": "Primary value entity",
        "label": "Focal subtitle / label",
        "status_entity": "Status badge entity",
        "status_default": "Default badge text",
        "action_header": "Action box header",
        "action_text": "Action button text (leave empty to hide)",
        "action_tap_action": "Action button tap behavior"
      }
    },
    "controls": {
      "section_main": "Control deck layout",
      "section_items": "Buttons and toggles",
      "add_item": "+ Add control",
      "default_label": "CMD",
      "fields": {
        "columns": "Columns (0 = auto-fit)",
        "compact": "Compact buttons",
        "bordered": "Outer chassis border"
      },
      "item_fields": {
        "entity": "Entity (optional)",
        "label": "Button label",
        "icon": "Icon",
        "jp": "JP micro-glyph",
        "show_state": "Show state",
        "active_state": "Active state override",
        "tap_action": "Tap action",
        "hold_action": "Hold action"
      }
    },
    "panel": {
      "section_general": "Telemetry panel",
      "section_items": "Panel items",
      "items_hint": "Mix numeric bars, clean text/value readouts, status flags, and inline action buttons.",
      "archetype_ordnance": "Mil-Spec Ordnance (octagonal + DataMatrix)",
      "archetype_manifest": "Thermal Logistics Manifest (label + barcode)",
      "archetype_hex_matrix": "Swiss Hex Matrix (2/3 grid + hex memory)",
      "archetype_alert_legacy": "Alert Frame (legacy — use Monochrome Status for new cards)",
      "fields": {
        "archetype": "Visual archetype",
        "status_entity": "Header status entity",
        "status_default": "Default status badge",
        "hero_entity": "Highlight (hero) entity",
        "hero_label": "Highlight label"
      },
      "item": {
        "kind": "Item type",
        "kind_bar": "Numeric bar / gauge",
        "kind_value": "Value / text readout (no bar)",
        "kind_flag": "Status flag pill",
        "kind_action": "Inline action button",
        "add": "+ Add item",
        "default_label": "ITEM"
      }
    }
  }
}
```

## Descripció de tots els camps

| Bloc | On apareix | Funció |
| --- | --- | --- |
| `meta.*` | Cercador «Afegeix targeta» de HA | Nom i descripció curta de cadascuna de les 6 targetes (`frame`, `header`, `tile`, `status`, `controls`, `panel`). |
| `card.*` | Runtime de les targetes | Capçalera d’acció per defecte, text d’estat buit de la botonera i missatges d’error de `setConfig`. |
| `editor.common.*` | Tots els editors | Seccions plegables (`section_aesthetics`, `section_alerts`, `section_interactions`), desplegables compartits de xamflans/barres i etiquetes de camps comuns (`editor.common.fields.*`). |
| `editor.rules.*` | Editors de `status`, `tile` i `panel` | Llista de regles visuals d’estat: operadors (`op_*`) i camps (`entity`, `op`, `value`, `label`, `invert`, `subtext`, `jp`). |
| `editor.frame.*` | Editor de `mc-frame-card` | Estils de xassís (`stepped`, `ordnance`, `manifest`), integració de targetes filles i fallback JSON. |
| `editor.header.*` | Editor de `mc-header-card` | Estils de capçalera (`rule`, `bar`, `stepped`) i camps propis (`badge_entity`, `negative`). |
| `editor.tile.*` | Editor de `mc-tile-card` | Disposició (`horizontal`, `vertical`) i sub-botons interactius (`sub_fields.*`). |
| `editor.status.*` | Editor de `mc-status-card` | Entitat principal, insígnia d’estat, caixa d’acció clicable i peu de metadades. |
| `editor.controls.*` | Editor de `mc-controls-card` | Columnes, mode compacte, vora exterior i camps de cada control (`item_fields.*`). |
| `editor.panel.*` | Editor de `mc-panel-card` | Arquetips densos (`ordnance`, `manifest`, `hex-matrix`) i tipus d’elements unificats (`bar`, `value`, `flag`, `action`). |

## Consells de traducció

1. **Mantén les etiquetes concises:** molts camps van en graelles de 2 o 3 columnes dins `<ha-form>`. Evita frases llargues que forcin salts de línia dins el modal de Home Assistant.
2. **Respecta els termes propis i els codis tècnics:** mantén sense traduir noms de marca (`4Xlabs`, `4Xsample`), formats estàndard (`Code 128B`, `DataMatrix`, `SVG`, `JSON`, `px`, `45°`) i noms d’arquetips (`Ordnance`, `Manifest`, `Swiss Hex Matrix`) o afegeix-hi només una explicació breu entre parèntesis.
3. **Etiquetes industrials dins la targeta:** els rètols tècnics fixos del llenguatge visual (`STATUS`, `HEX.MEM`, `XOR CHK`, `FLAGS`) no són al JSON intencionadament perquè formen part de l’estètica tècnica monocroma.
4. **Coherència amb Home Assistant:** fa servir la mateixa terminologia que la interfície oficial de Home Assistant en l’idioma destí per a conceptes com *entitat*, *acció* o *targeta*.
5. **No deixis cap cadena buida:** les proves comproven que cada clau existeix i conté text no buit. Si un terme no té equivalent natural, conserva la versió anglesa curta.
6. **Codificació UTF-8 neta:** desa el fitxer en UTF-8 sense BOM i evita començar o acabar valors amb espais superflus.

## Verificació i resolució d’incidències

- **Error `Key mismatch in src/locales/<codi>.json`:** indica que falta una clau o n’hi ha una de sobrant respecte a `en.json`. Compara les claus o parteix d’una còpia fresca de `en.json`.
- **Error `Empty translation`:** alguna clau té `""` o només espais; omple-la abans de compilar.
- **L’idioma no apareix a Home Assistant després de compilar:** confirma que has executat `npm run build` (que regenera `dist/4xlabs-monochrome-cards.js`) i refresca la memòria cau del navegador (`Ctrl+Shift+R`).

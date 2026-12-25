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

Copia aquest esquelet dins `src/locales/<codi>.json` i substitueix els textos en anglès per la traducció del nou idioma:

```json
{
  "meta": {
    "panel_card_name": "4Xlabs Monochrome Cyberpunk Panel",
    "panel_card_description": "Modular monochrome card (Ordnance, Manifest, Swiss Hex Matrix, and Alert Frame) with 45-degree chamfers, live DataMatrix, Code 128B barcode, and rotating hex bytes.",
    "frame_card_name": "4Xlabs Monochrome Cyberpunk Frame",
    "frame_card_description": "Industrial 45-degree chamfered chassis wrapper with stepped header, registration marks, rotating hex footer, and Code 128B barcode for any Home Assistant card."
  },
  "card": {
    "action_default_header": "ACTION",
    "invalid_panel_config": "A valid configuration object is required for mc-panel-card.",
    "invalid_frame_config": "A valid configuration object is required for mc-frame-card."
  },
  "editor": {
    "common": {
      "chamfer_auto": "Automatic (by archetype)",
      "chamfer_oct": "Octagonal (4 corners 45°)",
      "chamfer_asym": "Asymmetric (top-right / bottom-left)",
      "chamfer_asym_rev": "Reverse asymmetric (top-left / bottom-right)",
      "chamfer_step": "Single top-right notch",
      "chamfer_rect": "Straight (0px)",
      "json_array_error": "Must be a JSON array of card objects.",
      "json_parse_error": "JSON error:"
    },
    "panel": {
      "section_general": "General settings and visual style",
      "section_metrics": "Metrics",
      "section_flags": "Binary flags",
      "archetype_ordnance": "Mil-Spec Ordnance (octagonal + DataMatrix)",
      "archetype_manifest": "Thermal Logistics Manifest (label + barcode)",
      "archetype_hex_matrix": "Swiss Hex Matrix (2/3 grid + hex memory)",
      "archetype_alert": "Alert Frame (stepped 45° header + crosshairs)",
      "fields": {
        "archetype": "Visual archetype",
        "title": "Title / Identifier",
        "code": "Technical code",
        "subtitle": "Subtitle",
        "jp_tag": "Japanese micro-glyph (e.g. 機密 / 出荷)",
        "chamfer": "45° chamfer style",
        "chamfer_size": "Chamfer size (px)",
        "hero_entity": "Hero entity",
        "hero_label": "Hero label",
        "status_entity": "Online/offline status entity",
        "lock_entity": "Lock state entity",
        "activity_entity": "Activity / running app entity",
        "alert_entity": "Alert / reboot entity",
        "negative_header": "Inverted header",
        "hatch_bands": "45° diagonal hatch bands",
        "hex_dump": "Rotating hex byte array",
        "datamatrix": "Live 2D DataMatrix SVG",
        "barcode": "Adaptive Code 128B barcode",
        "jp_glyphs": "1980s Japanese micro-glyphs",
        "registration_marks": "Registration crosshairs (+)",
        "signature": "4Xsample signature",
        "action_header": "Action box header (Alert)",
        "action_text": "Action box text (Alert)",
        "tap_action": "Tap action",
        "hold_action": "Hold action"
      },
      "metric": {
        "code": "Code",
        "label": "Label",
        "jp": "JP glyph",
        "entity": "Entity",
        "secondary_entity": "Secondary entity (e.g. °C)",
        "min": "Min",
        "max": "Max",
        "alert_above": "Alert >=",
        "add": "+ Add metric",
        "remove": "Remove metric",
        "default_label": "METRIC"
      },
      "flag": {
        "label": "Label (3-4 chars)",
        "entity": "Switch / binary entity",
        "add": "+ Add flag",
        "remove": "Remove flag"
      }
    },
    "frame": {
      "section_chassis": "Monochrome Cyberpunk chassis",
      "section_children": "Cards inside chassis",
      "style_stepped": "Stepped 45° (industrial chassis)",
      "style_ordnance": "Mil-Spec Octagonal",
      "style_manifest": "Asymmetric Thermal Label",
      "fallback_hint": "Fallback editor outside Home Assistant (HA loads the native visual card picker).",
      "fields": {
        "frame_style": "Chassis style",
        "title": "Header title",
        "code": "Module code",
        "jp_tag": "Japanese micro-glyph",
        "chamfer": "45° chamfer",
        "negative_header": "Inverted header",
        "hatch_bands": "45° diagonal hatch bands",
        "hex_dump": "Rotating hex footer",
        "barcode": "Code 128B barcode SVG",
        "registration_marks": "Registration crosshairs (+)",
        "signature": "4Xsample signature",
        "seamless_children": "Seamless child cards (no inner border)"
      }
    }
  }
}
```

## Descripció de tots els camps

### Bloc `meta` (cercador «Afegeix targeta» de Home Assistant)

| Clau | On apareix | Funció |
| --- | --- | --- |
| `meta.panel_card_name` | Selector de targetes | Nom visible de `mc-panel-card`. |
| `meta.panel_card_description` | Selector de targetes | Descripció curta sota el nom de `mc-panel-card`. |
| `meta.frame_card_name` | Selector de targetes | Nom visible de `mc-frame-card`. |
| `meta.frame_card_description` | Selector de targetes | Descripció curta sota el nom de `mc-frame-card`. |

### Bloc `card` (runtime de les targetes)

| Clau | On apareix | Funció |
| --- | --- | --- |
| `card.action_default_header` | Arquetip `alert` | Capçalera per defecte de la caixa d’acció quan `action_header` és buit (en majúscules). |
| `card.invalid_panel_config` | Error de configuració | Missatge llançat per `setConfig` si la configuració de `mc-panel-card` no és un objecte. |
| `card.invalid_frame_config` | Error de configuració | Missatge llançat per `setConfig` si la configuració de `mc-frame-card` no és un objecte. |

### Bloc `editor.common` (compartit entre tots dos editors)

| Clau | On apareix | Funció |
| --- | --- | --- |
| `editor.common.chamfer_auto` | Desplegable de xamflà | Opció que selecciona el xamflà per defecte de cada arquetip. |
| `editor.common.chamfer_oct` | Desplegable de xamflà | Xamflà octogonal simètric als quatre cantons. |
| `editor.common.chamfer_asym` | Desplegable de xamflà | Xamflà asimètric superior dret i inferior esquerre. |
| `editor.common.chamfer_asym_rev` | Desplegable de xamflà | Xamflà asimètric invers (superior esquerre i inferior dret). |
| `editor.common.chamfer_step` | Desplegable de xamflà | Tall únic a 45° al cantó superior dret. |
| `editor.common.chamfer_rect` | Desplegable de xamflà | Marc rectangular recte de `0px`. |
| `editor.common.json_array_error` | Fallback JSON | Missatge d’error si el camp de targetes filles no és un array. |
| `editor.common.json_parse_error` | Fallback JSON | Prefix del missatge d’error de sintaxi JSON. |

### Bloc `editor.panel` (editor visual de `mc-panel-card`)

| Clau | On apareix | Funció |
| --- | --- | --- |
| `editor.panel.section_general` | Capçalera de secció | Títol del bloc principal de formulari. |
| `editor.panel.section_metrics` | Capçalera de secció | Títol de la llista de mètriques (seguit del comptador `(N)`). |
| `editor.panel.section_flags` | Capçalera de secció | Títol de la llista de flags binaris (seguit del comptador `(N)`). |
| `editor.panel.archetype_*` | Desplegable `archetype` | Etiquetes descriptives dels quatre arquetips (`ordnance`, `manifest`, `hex-matrix`, `alert`). |
| `editor.panel.fields.*` | Formulari `ha-form` | Etiquetes de tots els selectors d’entitats, camps de text, commutadors booleans i accions de `mc-panel-card`. |
| `editor.panel.metric.*` | Files de mètriques | Etiquetes d’entrada (`code`, `label`, `jp`, `entity`, `secondary_entity`, `min`, `max`, `alert_above`), botons `add` / `remove` i etiqueta per defecte `default_label` en afegir una fila nova. |
| `editor.panel.flag.*` | Files de flags binaris | Etiquetes de `label`, `entity` i botons `add` / `remove`. |

### Bloc `editor.frame` (editor visual de `mc-frame-card`)

| Clau | On apareix | Funció |
| --- | --- | --- |
| `editor.frame.section_chassis` | Capçalera de secció | Títol del bloc de configuració del xassís. |
| `editor.frame.section_children` | Capçalera de secció | Títol del bloc on es munta l’editor natiu de targetes filles. |
| `editor.frame.style_*` | Desplegable `frame_style` | Etiquetes dels tres estils de xassís (`stepped`, `ordnance`, `manifest`). |
| `editor.frame.fallback_hint` | Fallback fora de HA | Text informatiu quan l’editor s’obre sense el runtime de Home Assistant. |
| `editor.frame.fields.*` | Formulari `ha-form` | Etiquetes dels camps i commutadors del xassís (incloent `seamless_children`). |

## Consells de traducció

1. **Mantén les etiquetes breus:** el diàleg d’edició de targetes de Home Assistant sovint mostra dos o tres camps per fila (`ed-grid-2`, `ed-grid-3` i `ha-form` en graella). Apunta a **2–4 paraules** per camp per evitar talls o salts de línia molestos en pantalles mòbils.
2. **No tradueixis identificadors tècnics ni noms propis:** conserva intactes termes com `4Xlabs`, `4Xsample`, `DataMatrix`, `Code 128B`, `SVG`, `JSON`, `HEX`, `mc-panel-card`, `mc-frame-card` i les unitats (`px`, `°C`, `45°`).
3. **No tradueixis mai les claus JSON ni els valors interns:** només es tradueixen els valors de cadena; els noms de clau (`archetype`, `ordnance`, `stepped`...) són part del contracte de configuració.
4. **Respecta els glifs d’exemple i operadors:** mantén exemples curts com `機密 / 出荷`, `(px)`, `(+)` o `>=` perquè donen pistes visuals immediates sobre el format esperat.
5. **Conserva el to tècnic i directe:** evita adjectius innecessaris; prioritza precisió funcional (per exemple, «Capçalera en negatiu» o «Inverted header» abans que descripcions llargues).
6. **Els rètols industrials dins les targetes no es tradueixen:** etiquetes curtes com `STATUS`, `NOMINAL`, `OFFLINE`, `HEX.MEM`, `XOR CHK` i `FLAGS` formen part de l’estètica tècnica universal de la variant (si un usuari vol canviar els textos d’estat, pot sobreescriure’ls per configuració amb `status_nominal`, `status_offline`, `status_locked`).

## Verificació i resolució d’incidències

- **Clau que falta o sobra:** `npm test` executa la prova de paritat d’idiomes i falla indicant exactament quin fitxer i quina clau divergeixen respecte a `src/locales/en.json`.
- **L’editor continua sortint en anglès:** comprova que has recompilat (`npm run build`) i recarregat el navegador (`Ctrl+F5`), i que el nom del fitxer coincideix amb el codi ISO en minúscules que retorna `hass.locale.language` (ex. `ca.json`, `es.json`, `fr.json`).

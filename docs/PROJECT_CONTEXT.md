# Context de treball

## Estat actual

Branca `main` (sobre base `0.2.0`, pendent de nova etiqueta de release) actualitzada amb la **família completa de 6 targetes especialitzades** (`mc-frame-card`, `mc-header-card`, `mc-tile-card`, `mc-status-card`, `mc-controls-card` i `mc-panel-card` refactoritzada i agnòstica de domini), nucli compartit d’editors in-place sense pèrdua de focus (`src/core/editor-base.js`) amb selectors natius de Home Assistant arreu i seccions `expandable`, motor de regles visuals multi-entitat (`src/core/rules.js`), suport natiu de Home Assistant Sections (`getGridOptions()`), traduccions `ca`/`en` completes, 14 proves unitàries, validador de contracte/higiene i previsualitzacions renderitzades amb Chromium en mode fòsfor verd i paper tèrmic B/N.

## Següent increment

- Validar en viu les 6 targetes i els seus editors visuals sobre dashboards reals de Home Assistant (incloent el cas de l’inversor solar a `mc-status-card` i l’assecadora).
- Decidir quan etiquetar la pròxima release (`v0.3.0`) un cop validada l’experiència real d’ús.
- **Exploració pendent (via soft de variables CSS per a controls fills):** provar la propagació dins `mc-frame-card` de variables CSS heretables de forma a `0px` (`--ha-border-radius-sm`, `--ha-border-radius-md`, `--ha-border-radius-lg`, `--ha-border-radius-pill`, `--control-border-radius`, `--mdc-shape-small`, `--mdc-shape-medium`, `--chip-border-radius`) perquè els botons i xips de targetes natives i compatibles perdin l’arrodoniment *pill* automàticament.

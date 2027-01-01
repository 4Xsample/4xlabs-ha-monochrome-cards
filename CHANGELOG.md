# Registre de canvis (Changelog)

Tots els canvis rellevants del paquet **4Xlabs Monochrome Cyberpunk Cards** es documenten en aquest fitxer.
El workflow de GitHub Actions extreu automàticament la secció de cada etiqueta `v*` com a release notes per a GitHub i HACS.

## [v0.3.0-rc.1] - 2027-01-01

### Afegit
- Camp `detall` (`minimal` / `standard` / `full`) com a primer camp de l'editor de totes les targetes: governa només els ornaments (bytes hex, bandes diagonals, micro-glifs, signatura, xamflà, DataMatrix, codi de barres i marques de registre) amb un mapa únic per targeta (`src/core/detail.js`). Si `detall` no hi és, el comportament és l'actual.
- Guia `docs/reference/tria-de-targeta.md` («Quina targeta trio per a què») amb una frase d'orientació als editors de Tile i Status.
- Estat buit «Sel·lecciona una entitat» a les targetes acabat d'afegir (Tile, Status i Panel).
- Proves del motor de detall i dels àlies de regles.

### Canviat
- Els editors mostren a dalt només l'essencial (entitat, etiqueta, detall i barra) i pleguen la resta en seccions. Els interruptors d'ornaments queden plegats a *Ornaments (avançat)* i fan d'override sobre `detall`.
- `tap_action` per defecte `more-info` quan hi ha entitat principal (Panel inclòs).
- Llegibilitat mínima de 10px als textos de contingut; `--dim` queda reservat per a metadades.
- Acceptades les dues claus de regles visuals (`rules` i `status_rules`) a totes les targetes i editors.

- Família ampliada a **6 targetes especialitzades** dins el mateix bundle HACS:
  - `custom:mc-status-card`: targeta d'estat focal i alerta amb capçalera esglaonada a 45°, barra de progrés integrada, motor de regles visuals multi-entitat, caixa d'acció clicable real i peu de metadades.
  - `custom:mc-tile-card`: targeta compacta d'1 entitat amb barra tèrmica opcional, sub-botons interactius i inversió en negatiu.
  - `custom:mc-header-card`: capçalera i separador industrial d'1 fila (`rule`, `bar`, `stepped`) amb insígnia d'entitat en viu.
  - `custom:mc-controls-card`: botonera xamfranada per a commutadors, scripts, escenes i accions ràpides amb estat actiu en negatiu.
- Motor compartit de regles visuals (`src/core/rules.js`) amb operadors `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `contains`, `truthy`, `falsy`, suport multi-entitat i inversió en negatiu sense Jinja ni YAML.
- Nucli compartit d'editors in-place (`src/core/editor-base.js`) amb `McFormHost` i `McRepeatableList` basats en `<ha-form>` persistent per a totes les llistes repetibles.
- Suport natiu de Home Assistant **Sections** (`getGridOptions()`) a totes sis targetes.

### Canviat
- Refactorització de `custom:mc-panel-card` cap a un model agnòstic de domini amb capçalera genèrica (`subtitle_entity`, `status_entity`, `status_rules`), elements tipats unificats (`bar`, `value`, `flag`, `action`), stubs neutres sense referències de workstation i retrocompatibilitat automàtica amb configuracions `v0.2.0`.
- Seccions d'estètica i ornaments plegables (`expandable`) als editors visuals, mostrant només els ornaments que cada targeta o arquetip renderitza realment.
- Traduccions (`ca`, `en`), guia de traduccions i referència de targetes actualitzades per a les 6 targetes.

### Corregit
- Eliminada la pèrdua de focus en escriure als editors visuals (els formularis s'actualitzen in-place sense destruir el DOM).
- Substituïts tots els camps d'entitat manuals en llistes per selectors natius de Home Assistant amb cerca i autocompletat.
- Anàlisi numèrica estricta per evitar truncar cadenes no numèriques que comencen per dígits (com durades `00:42` o dates `2026-12-26`).

## [v0.2.0] - 2026-12-25

### Afegit
- Suport d'internacionalització (`i18n`) amb fitxers d'idioma independents en **català (`ca`)** i **anglès (`en`, idioma per defecte i reserva)** a `src/locales/`.
- Detecció automàtica de l'idioma actiu de Home Assistant (`hass.locale.language` / `hass.language`) amb actualització en viu als editors visuals quan canvia l'idioma.
- Incrustació automàtica dels fitxers `src/locales/*.json` al bundle únic `dist/4xlabs-monochrome-cards.js` durant `npm run build` (zero peticions HTTP externes a runtime).
- Guia de traduccions a `docs/guides/translations.md` amb plantilla JSON completa, descripció de cada camp i consells de traducció.
- Proves unitàries de resolució d'idiomes i paritat estricta de claus entre tots els fitxers de `src/locales/`.

### Canviat
- Els editors visuals de `mc-panel-card` i `mc-frame-card`, les metadades del selector de targetes i els missatges d'error utilitzen el motor `i18n` en lloc de textos fixos en català.
- Les etiquetes industrials dins la targeta (`STATUS`, `NOMINAL`, `OFFLINE`, `FLAGS`, `HEX.MEM`, `XOR CHK`) es mantenen en anglès tècnic.

## [v0.1.3] - 2026-12-25

### Canviat
- El codi de barres Code 128B s'estira de punta a punta de la targeta mantenint proporcions llegibles per escàner i zona silenciosa lateral reduïda.

## [v0.1.2] - 2026-12-25

### Afegit
- Codificador real de codi de barres **Code 128B** en SVG adaptatiu segons l'amplada disponible de la targeta.
- Visor d'arrays de bytes hex rotatius amb càlcul de checksum XOR en viu.

### Corregit
- Compensació geomètrica exacta del filet paral·lel a 45° a la capçalera esglaonada de `mc-frame-card` i `mc-panel-card` per mantenir separació perpendicular constant.

## [v0.1.1] - 2026-12-25

### Afegit
- Selector i editor visual natiu de targetes filles dins `mc-frame-card` (amb mode `seamless_children` per integrar targetes de tercers sense doble vora).

### Corregit
- Angle exacte de 45° a la capçalera esglaonada (`stepped`) independentment de la relació d'aspecte de la targeta.
- Eliminació de referències internes de maquinari als editors i a la documentació pública.

## [v0.1.0] - 2026-12-25

### Afegit
- Llançament inicial del paquet de targetes **4Xlabs Monochrome Cyberpunk Cards** en un únic bundle ES sense dependències (`dist/4xlabs-monochrome-cards.js`) compatible amb HACS.
- Targeta `custom:mc-panel-card` amb 4 arquetips (`ordnance`, `manifest`, `hex-matrix`, `alert`), xamflans a 45°, blocs en negatiu, DataMatrix 2D SVG, micro-glifs japonesos dels 80 i integració de tokens `--mc-*` / tema de Home Assistant.
- Targeta embolcall `custom:mc-frame-card` (`stepped`, `ordnance`, `manifest`) per encabir qualsevol targeta de Home Assistant dins un xassís monocrom.
- Editors visuals amb `ha-form`, proves unitàries i validador automàtic d'integritat.

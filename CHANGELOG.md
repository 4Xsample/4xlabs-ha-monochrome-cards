# Registre de canvis (Changelog)

Tots els canvis rellevants del paquet **4Xlabs Monochrome Cyberpunk Cards** es documenten en aquest fitxer.
El workflow de GitHub Actions extreu automàticament la secció de cada etiqueta `v*` com a release notes per a GitHub i HACS.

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

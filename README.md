# 4Xlabs Monochrome Cyberpunk Cards — Targetes Lovelace monocromes per a Home Assistant

Un paquet de targetes personalitzades per a Home Assistant que implementa la variant **Monochrome Cyberpunk** de la identitat visual de 4Xlabs: xamflans reals a 45° amb doble vora contínua, retícula suïssa estricta, blocs en negatiu, micro-glifs japonesos dels 80, barres de tacs tèrmics, codis de barres SVG, DataMatrix 2D i arrays de bytes hex generats en temps real a partir de les entitats de Home Assistant.

![Previsualització dels quatre arquetips i del xassís embolcallant en mode fòsfor verd amb dades sintètiques](docs/screenshots/01-archetypes-phosphor.png)

![Previsualització dels mateixos arquetips en mode paper tèrmic blanc i negre amb dades sintètiques](docs/screenshots/02-archetypes-thermal.png)

Inclou dues targetes amb editor visual natiu (**`custom:mc-panel-card`** i **`custom:mc-frame-card`**) compilades en un únic mòdul ES sense dependències externes (`dist/4xlabs-monochrome-cards.js`). S’adapten automàticament al tema actiu de Home Assistant llegint els tokens `--mc-*` (exposats per `4xlabs-homeassistant-theme`) o les variables natives del tema (`--primary-color`, `--ha-card-background`, `--text-primary-color`).

## Estat del projecte

- **Maduresa:** projecte mantingut (primera versió verificada localment).
- **Versió interna:** `0.2.0`.
- **Funciona:** targeta `mc-panel-card` (4 arquetips: `ordnance`, `manifest`, `hex-matrix`, `alert`), targeta embolcall `mc-frame-card` (`stepped` a 45° exactes amb filet paral·lel compensat, `ordnance`, `manifest`, amb mode `seamless_children`), codi de barres Code 128B adaptatiu a l’amplada, visors hex rotatius, internacionalització automàtica (`ca` i `en`, amb reserva en anglès), editors visuals natius (incloent selector i editor de targetes filles a `mc-frame-card`), disseny responsiu amb `@container`, proves unitàries, validador d’integritat i previsualitzacions renderitzades amb Chromium.
- **Pendent:** verificació en viu de la instal·lació via HACS des del mirror públic de GitHub sobre una instància de Home Assistant 2026.12.

## Instal·lació i execució ràpida

Per compilar, validar i generar les previsualitzacions localment (Node.js >= 20, sense dependències npm):

```sh
npm run build
npm test
npm run preview
```

Per instal·lar a Home Assistant via HACS (Plugin) o manualment amb `/local/4xlabs-monochrome-cards.js`, consulta la [guia d’instal·lació](docs/guides/install.md).

## Documentació

1. [Guia d’instal·lació i configuració](docs/guides/install.md) — instal·lació via HACS, instal·lació manual i ús de l’editor visual.
2. [Guia de traduccions i creació d’idiomes](docs/guides/translations.md) — plantilla JSON, descripció de tots els camps i consells per afegir idiomes nous.
3. [Referència de targetes i opcions](docs/reference/cards-reference.md) — paràmetres, arquetips, tokens `--mc-*` i exemples YAML de `mc-panel-card` i `mc-frame-card`.
4. [Decisions de disseny](docs/decision-log.md) — separació respecte al tema, Web Components sense dependències i estratègia d’idiomes, xamflans i editors.
5. [Registre de canvis](CHANGELOG.md) — històric de versions i notes de llançament usades per GitHub Releases i HACS.
6. [Fonts i referències](docs/SOURCES.md) — identitat visual 4Xlabs, API de Lovelace Custom Cards i HACS.
7. [Context de treball](docs/PROJECT_CONTEXT.md) — estat actual i següents passos.

## Estructura del repositori

```text
.
├── AGENTS.md
├── CHANGELOG.md
├── LICENSE
├── README.md
├── hacs.json
├── package.json
├── dist/
│   └── 4xlabs-monochrome-cards.js
├── scripts/
│   ├── build.mjs
│   ├── build-preview.mjs
│   └── extract-release-notes.mjs
├── src/
│   ├── core/            # Telemetria, i18n, codificació hex, SVG i accions HA
│   ├── locales/         # Fitxers d’idioma (ca.json, en.json)
│   ├── cards/           # mc-panel-card i mc-frame-card
│   ├── editors/         # Editors visuals amb ha-form
│   └── index.js
├── tests/
│   ├── core.test.mjs
│   └── validate.mjs
└── docs/
    ├── PROJECT_CONTEXT.md
    ├── SOURCES.md
    ├── decision-log.md
    ├── guides/
    │   ├── install.md
    │   └── translations.md
    ├── reference/cards-reference.md
    └── screenshots/
```

## Llicència i crèdits

Codi: MIT. Identitat visual i signatura `4Xsample`: 4Xlabs / Jordi Rossell.

# 4Xlabs Monochrome Cyberpunk Cards — Targetes Lovelace monocromes per a Home Assistant

Un paquet de **6 targetes especialitzades** per a Home Assistant que implementa la variant **Monochrome Cyberpunk** de la identitat visual de 4Xlabs: xamflans reals a 45° amb doble vora contínua, retícula suïssa estricta, blocs en negatiu, micro-glifs japonesos dels 80, barres de tacs tèrmics, codis de barres Code 128B SVG, DataMatrix 2D i arrays de bytes hex rotatius.

![Previsualització de la família de 6 targetes en mode fòsfor verd amb dades sintètiques](docs/screenshots/01-archetypes-phosphor.png)

![Previsualització de la família de 6 targetes en mode paper tèrmic blanc i negre amb dades sintètiques](docs/screenshots/02-archetypes-thermal.png)

Totes sis targetes es compilen en un únic mòdul ES sense dependències externes (`dist/4xlabs-monochrome-cards.js`), inclouen editors visuals natius amb selectors de Home Assistant (sense pèrdua de focus), implementen `getGridOptions()` per a **Sections** i s’adapten automàticament al tema actiu llegint els tokens `--mc-*` (exposats per `4xlabs-homeassistant-theme`) o les variables natives del tema (`--primary-color`, `--ha-card-background`, `--text-primary-color`).

## Targetes incloses

- **`custom:mc-frame-card`** — Xassís embolcallant a 45° (`stepped`, `ordnance`, `manifest`) per encapsular qualsevol targeta nativa o de tercers amb editor visual de targetes filles i mode `seamless_children`.
- **`custom:mc-header-card`** — Capçalera i separador industrial d’1 fila (`rule`, `bar`, `stepped`) amb codi de sector i insígnia opcional d’entitat en viu.
- **`custom:mc-tile-card`** — Targeta compacta per a 1 entitat amb barra tèrmica opcional, sub-botons interactius i inversió en negatiu per regles d’alerta.
- **`custom:mc-status-card`** — Targeta d’estat focal i alerta amb capçalera esglaonada a 45°, barra de progrés integrada, motor de regles visuals multi-entitat, botó d’acció clicable i peu de metadades.
- **`custom:mc-controls-card`** — Botonera xamfranada de commutadors, scripts, escenes i accions ràpides amb estat actiu en negatiu.
- **`custom:mc-panel-card`** — Panell de telemetria multi-entitat agnòstic de domini (`ordnance`, `manifest`, `hex-matrix`) amb elements tipats (`bar`, `value`, `flag`, `action`), DataMatrix viu, Code 128B i retrocompatibilitat amb configuracions `v0.2.0`.

## Estat del projecte

- **Maduresa:** projecte mantingut i verificat localment. Hi ha una beta oberta a la branca `beta/detall-usabilitat` (MR !1 cap a `main`) amb el nivell de detall `detall`, l'editor reorganitzat i el paquet d'usabilitat, pendent de validació.
- **Versió de release actual:** `0.3.0` (release candidate `v0.3.0-rc.1`; família completa de 6 targetes, nivell de detall `detall` i editors reorganitzats integrats a `main`).
- **Funciona:** totes 6 targetes i 6 editors visuals in-place, motor de regles visuals multi-entitat, `getGridOptions()`, internacionalització automàtica (`ca` i `en`, amb reserva en anglès), codi de barres Code 128B adaptatiu, visors hex rotatius, 14 proves unitàries, validador d’integritat i previsualitzacions renderitzades amb Chromium.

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
3. [Referència de targetes i opcions](docs/reference/cards-reference.md) — paràmetres, regles visuals, tokens `--mc-*` i exemples YAML de les 6 targetes.
4. [Quina targeta trio per a què](docs/reference/tria-de-targeta.md) — guia curta per triar targeta segons el cas i nivell de detall `detall`.
5. [Decisions de disseny](docs/decision-log.md) — separació respecte al tema, família de targetes especialitzades, editors in-place, motor de regles i nivell de detall.
6. [Registre de canvis](CHANGELOG.md) — històric de versions i notes de llançament usades per GitHub Releases i HACS.
7. [Fonts i referències](docs/SOURCES.md) — identitat visual 4Xlabs, API de Lovelace Custom Cards i HACS.
8. [Context de treball](docs/PROJECT_CONTEXT.md) — estat actual i següents passos.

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
│   ├── core/            # i18n, telemetria, regles visuals, SVG, accions i editor base
│   ├── locales/         # Fitxers d’idioma (ca.json, en.json)
│   ├── cards/           # 6 targetes: frame, header, tile, status, controls, panel
│   ├── editors/         # 6 editors visuals in-place amb ha-form natiu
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
    ├── reference/
    │   ├── cards-reference.md
    │   └── tria-de-targeta.md
    └── screenshots/
```

## Llicència i crèdits

Codi: MIT. Identitat visual i signatura `4Xsample`: 4Xlabs / Jordi Rossell.

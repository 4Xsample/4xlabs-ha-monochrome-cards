# Decisions de disseny

## 2026-12-25 · Repositori separat del tema natiu (Arquitectura en 2 capes)

- **Estat:** adoptada.
- **Context:** a HACS un repositori només pot ser o bé **Theme** o bé **Dashboard/Plugin**, mai tots dos alhora. A més, el tema `4xlabs-homeassistant-theme` manté el compromís de no incloure JavaScript ni `card-mod`.
- **Opcions considerades:** injectar CSS complex via `card-mod-theme`, distribuir plantilles YAML de `button-card`, o crear un paquet de Web Components propis separat.
- **Decisió:** mantenir el tema 100% natiu a `4xlabs-homeassistant-theme` (exposant tokens `--mc-*`) i crear aquest repositori dedicat amb targetes custom i editors visuals.
- **Conseqüències:** instal·lació neta via HACS, reutilització en qualsevol dashboard sense copiar YAML llarg i manteniment independent de cadascuna de les capes.

## 2026-12-25 · Web Components purs sense dependències en temps d’execució

- **Estat:** adoptada.
- **Context:** moltes targetes de HACS empaqueten versions pròpies de Lit que augmenten la mida del bundle o introdueixen conflictes entre versions.
- **Opcions considerades:** Lit + Rollup/Vite amb dependències npm, o `HTMLElement` + Shadow DOM natiu amb compilador propi de 40 línies.
- **Decisió:** implementar `mc-panel-card`, `mc-frame-card` i els seus editors en ES modules purs amb zero dependències en temps d’execució i proves amb `node:test`.
- **Conseqüències:** compilació instantània i reproduïble sense xarxa, zero risc de cadena de subministrament i compatibilitat directa amb `<ha-form>` de Home Assistant.

## 2026-12-25 · Doble contenidor `clip-path` per a xamflans a 45°

- **Estat:** adoptada.
- **Context:** aplicar `border` i `clip-path: polygon(...)` al mateix node HTML retalla la vora en les diagonals.
- **Decisió:** emprar un contenidor exterior pintat amb `var(--ink)` i `padding` igual al gruix de la vora, que envolta un contenidor interior amb el polígon retallat en `var(--paper)`.
- **Conseqüències:** vora contínua i nítida sobre tots els xamflans sense recórrer a `filter: drop-shadow` ni imatges de fons.

## 2026-12-25 · Internacionalització per fitxers JSON incrustats al bundle

- **Estat:** adoptada (`v0.2.0`).
- **Context:** la distribució via HACS empaqueta el plugin en un únic fitxer JS (`dist/4xlabs-monochrome-cards.js`); carregar JSON d’idiomes per `fetch` en temps d’execució depèn de rutes fràgils entre HACS i `/local/`.
- **Decisió:** mantenir fitxers d’idioma independents a `src/locales/*.json` (`ca.json` i `en.json` com a reserva universal), incrustar-los automàticament al bundle des de `scripts/build.mjs` i llegir `hass.locale.language` a `src/core/i18n.js`, amb prova automàtica de paritat de claus.
- **Conseqüències:** afegir un idioma nou és només crear un JSON i recompilar; zero peticions HTTP addicionals i cap traducció incompleta possible sense fer fallar `npm test`.

## 2026-12-26 · Família de 6 targetes especialitzades sobre nucli compartit

- **Estat:** adoptada.
- **Context:** concentrar quatre formats visuals i un esquema centrat en monitorització de PC dins una sola `mc-panel-card` generava editors llargs amb toggles inactius (ex. `barcode` o `datamatrix` en mode `alert`) i dificultava casos quotidians (inversors solars, electrodomèstics, clima, controls).
- **Opcions considerades:** ampliar `mc-panel-card` amb més camps condicionals, replicar 15+ targetes per domini (estil Mushroom clàssic), o dissenyar una família petita i ortogonal recolzada en `mc-frame-card` per a targetes de tercers.
- **Decisió:** organitzar el paquet en 6 targetes especialitzades dins del mateix bundle HACS (`mc-frame-card`, `mc-header-card`, `mc-tile-card`, `mc-status-card`, `mc-controls-card` i `mc-panel-card` refactoritzada i agnòstica de domini), totes amb `getGridOptions()` per a HA Sections i stubs neutres.
- **Conseqüències:** editors curts i obvis, composabilitat directa a Sections o dins `mc-frame-card`, i retrocompatibilitat mantinguda amb les configuracions `v0.2.0` de `mc-panel-card`.

## 2026-12-26 · Editors in-place amb `<ha-form>` persistent i motor de regles visuals

- **Estat:** adoptada.
- **Context:** reescriure `shadowRoot.innerHTML` dins `setConfig()` destruïa `<ha-form>` en cada pulsació i feia perdre el focus; a més, les llistes repetibles usaven `<input>` plans sense selector d’entitats, i la inversió en negatiu o canvi d’etiqueta requeria lògica rígida de PC.
- **Decisió:** introduir `src/core/editor-base.js` (`McBaseCardEditor`, `McFormHost`, `McRepeatableList` amb `<ha-form>` persistent per fila i seccions `expandable` dinàmiques) i `src/core/rules.js` (motor de regles visuals per estat/operador amb suport multi-entitat i `parseStrictNumber` per no truncar durades ni dates).
- **Conseqüències:** zero pèrdua de focus en escriure, autocompletat natiu d’entitats/icones/accions a totes les llistes i alertes/estats visuals sense Jinja ni YAML.

## 2027-01-01 · Nivell de detall (`detall`) i paquet d'usabilitat (beta)

- **Estat:** adoptada en beta (`beta/detall-usabilitat`), pendent de validació de Jordi.
- **Context:** la direcció del debat entre @rusty, @rams i @bauhaus demanava reduir la densitat d'ornaments per a ús quotidià sense perdre l'estètica 4Xlabs ni trencar configuracions existents.
- **Opcions considerades:** afegir un toggle per ornament a cada targeta (sis còpies del mateix estat), fusionar Tile i Status, o un nivell de detall compartit amb overrides.
- **Decisió:** afegir `detall: minimal | standard | full` com a primer camp de l'editor, resolt amb un mapa únic d'ornaments per targeta (`src/core/detail.js`). El nivell només governa ornaments; retícula, tokens de color, tipografia, jerarquia i regla de traç queden intactes. Els toggles individuals queden dins *Ornaments (avançat)* i fan d'override. Si `detall` no hi és, res no canvia. A més: àlies `rules`/`status_rules`, estat buit «Sel·lecciona una entitat», `tap_action` `more-info` per defecte quan hi ha entitat principal, i llegibilitat mínima de 10px reservant `--dim` per a metadades.
- **Fora d'abast:** fusionar Tile i Status, unificar `hatch_band`/`hatch_bands` o el xamflà, i cap targeta nova.
- **Conseqüències:** els editors mostren només l'essencial a dalt i pleguen la resta en seccions; la guia [Quina targeta trio per a què](reference/tria-de-targeta.md) explica quina targeta triar. Retrocompatibilitat total amb les configuracions anteriors.

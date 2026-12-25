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

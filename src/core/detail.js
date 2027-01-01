/**
 * Nivell de detall compartit (`detall`: minimal / standard / full).
 *
 * El nivell governa NOMÉS els ornaments d'una targeta (bytes hex, bandes
 * diagonals, micro-glifs, signatura, xamflà, DataMatrix, codi de barres i
 * marques de registre). Mai no toca la retícula, els tokens de color, la
 * tipografia, la jerarquia títol/valor/estat ni la regla de traç.
 *
 * Retrocompatibilitat: si `detall` no hi és o val `standard`, no s'aplica cap
 * canvi i la targeta es comporta exactament com abans.
 */

export const DETAIL_LEVELS = Object.freeze(["minimal", "standard", "full"]);

export const DETAIL_PRESETS = Object.freeze({
  minimal: Object.freeze({
    hex_dump: false,
    hatch_bands: false,
    hatch_band: false,
    jp_glyphs: false,
    signature: false,
    chamfer: "rect",
    datamatrix: false,
    barcode: false,
    registration_marks: false,
  }),
  standard: Object.freeze({}),
  full: Object.freeze({
    hex_dump: true,
    hatch_bands: true,
    hatch_band: true,
    jp_glyphs: true,
    signature: true,
    datamatrix: true,
    barcode: true,
    registration_marks: true,
  }),
});

/**
 * Mapa únic d'ornaments que entén cada targeta. Aquí és on viu el "mapa de
 * booleans per targeta" per no repetir sis vegades les mateixes claus.
 */
export const CARD_ORNAMENTS = Object.freeze({
  "mc-tile-card": Object.freeze({ hatch_band: true, jp_glyphs: true, chamfer: true }),
  "mc-status-card": Object.freeze({
    hatch_bands: true,
    registration_marks: true,
    hex_dump: true,
    jp_glyphs: true,
    signature: true,
  }),
  "mc-header-card": Object.freeze({ hatch_band: true, jp_glyphs: true, chamfer: true }),
  "mc-controls-card": Object.freeze({ hatch_bands: true, jp_glyphs: true, chamfer: true }),
  "mc-frame-card": Object.freeze({
    chamfer: true,
    hatch_bands: true,
    hex_dump: true,
    barcode: true,
    registration_marks: true,
    signature: true,
    jp_glyphs: true,
  }),
  "mc-panel-card": Object.freeze({
    chamfer: true,
    hatch_bands: true,
    hex_dump: true,
    datamatrix: true,
    barcode: true,
    jp_glyphs: true,
    signature: true,
    registration_marks: true,
  }),
});

/**
 * Aplica el preset `detall` sobre la configuració ja fusionada amb els valors
 * per defecte. Un ornament escrit explícitament pel usuari (present a
 * `rawConfig`) sempre guanya: és l'override dels toggles avançats.
 *
 * @param {string} cardId  Tipus de targeta (p. ex. "mc-tile-card").
 * @param {object} rawConfig  Configuració original rebuda a setConfig.
 * @param {object} mergedConfig  Configuració amb els valors per defecte.
 * @returns {object} La mateixa `mergedConfig`, amb els ornaments resolts.
 */
export function applyDetailPreset(cardId, rawConfig, mergedConfig) {
  const level = rawConfig?.detall;
  const preset = DETAIL_PRESETS[level];
  if (!preset || level === "standard") return mergedConfig;
  const accepted = CARD_ORNAMENTS[cardId] || {};
  for (const [key, value] of Object.entries(preset)) {
    if (!accepted[key]) continue;
    if (rawConfig && rawConfig[key] !== undefined) continue;
    mergedConfig[key] = value;
  }
  return mergedConfig;
}

export function isValidDetail(value) {
  return DETAIL_LEVELS.includes(value);
}

# Referència de targetes — 4Xlabs Monochrome Cyberpunk Cards

Data de verificació: **26 de desembre de 2026**.

**Índex:** [Tokens CSS compatibilitzats](#tokens-css-compatibilitzats) · [Nivell de detall](#nivell-de-detall-detall) · [Motor de regles visuals](#motor-de-regles-visuals) · [`custom:mc-frame-card`](#custommc-frame-card) · [`custom:mc-header-card`](#custommc-header-card) · [`custom:mc-tile-card`](#custommc-tile-card) · [`custom:mc-status-card`](#custommc-status-card) · [`custom:mc-controls-card`](#custommc-controls-card) · [`custom:mc-panel-card`](#custommc-panel-card) · [Accions i Sections](#accions-i-sections)

## Tokens CSS compatibilitzats

Totes sis targetes hereten els colors del tema actiu de Home Assistant amb la precedència següent (cap color fix al codi):

| Variable interna | Prioritat 1 (tema 4Xlabs) | Fallback estàndard HA |
| --- | --- | --- |
| `--ink` | `--mc-ink` | `--primary-color` |
| `--paper` | `--mc-paper` | `--ha-card-background`, `--card-background-color` |
| `--inv` | `--mc-ink-inverted` | `--text-primary-color`, `--primary-background-color` |
| `--rule` | `--mc-rule` | `color-mix(in srgb, var(--ink) 45%, transparent)` |
| `--ghost` | `--mc-ghost` | `color-mix(in srgb, var(--ink) 24%, transparent)` |
| `--faint` | `--mc-faint` | `color-mix(in srgb, var(--ink) 10%, transparent)` |

## Nivell de detall (`detall`)

Totes sis targetes accepten `detall: minimal | standard | full`. Governa només els ornaments (bytes hex, `hatch_band`/`hatch_bands`, `jp_glyphs`, `signature`, `chamfer`, `datamatrix`, `barcode` i `registration_marks`); la retícula, els tokens de color, la tipografia, la jerarquia títol/valor/estat i la regla de traç sempre queden visibles. Si `detall` no apareix a la configuració, la targeta es comporta exactament com abans. Els booleans individuals escrits a la configuració fan d'override sobre el preset.

Per triar entre targetes, consulta [Quina targeta trio per a què](tria-de-targeta.md).

## Motor de regles visuals

Les targetes `mc-status-card`, `mc-tile-card` i `mc-panel-card` comparteixen un motor de regles visuals (`status_rules` o `rules`) configurable des de l'editor visual sense YAML ni Jinja. Les regles s'avaluen de dalt a baix i guanya la primera coincidència.

| Clau | Tipus | Descripció |
| --- | --- | --- |
| `entity` | string | Entitat opcional a avaluar (si es deixa buida, avalua l'entitat d'estat o principal de la targeta). |
| `attribute` | string | Atribut opcional de l'entitat. |
| `op` | string | Operador: `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `contains`, `truthy`, `falsy`. |
| `value` | string / number | Valor de comparació (no cal per `truthy` ni `falsy`). |
| `label` | string | Text de la insígnia o etiqueta quan es compleix la regla. |
| `subtext` | string | Subtítol dinàmic opcional (`mc-status-card` / `mc-tile-card`). |
| `jp` | string | Micro-glif japonès opcional per a aquesta regla. |
| `invert` | boolean | Si és `true`, inverteix el bloc en negatiu monocrom (alerta visual). |

---

## `custom:mc-frame-card`

Targeta embolcall que encapsula qualsevol targeta nativa o de HACS dins un xassís Monochrome Cyberpunk.

| Clau | Tipus | Per defecte | Descripció |
| --- | --- | --- | --- |
| `frame_style` | string | `stepped` | `stepped` (capçalera esglaonada a 45° + mossegades laterals), `ordnance` o `manifest`. |
| `chamfer` | string | `auto` | Estil de xamflà (`auto`, `oct`, `asym`, `asym-rev`, `step`, `rect`). |
| `title` / `code` / `jp_tag` | string | `MODULE` / `MOD.01` | Textos de capçalera. |
| `negative_header` | boolean | `true` | Inverteix la capçalera (`ordnance` / `manifest`). |
| `hatch_bands` | boolean | `true` | Banda diagonal sota la capçalera. |
| `hex_dump` | boolean | `true` | Mostra l'array de bytes hex rotatiu i el checksum al peu. |
| `barcode` | boolean | `false` | Codi de barres 1D Code 128B SVG adaptatiu al peu. |
| `registration_marks` | boolean | `true` | Marques `+` exteriors (`stepped`). |
| `signature` | boolean | `false` | Signatura vectorial `4Xsample` al peu. |
| `seamless_children` | boolean | `true` | Fa transparent el fons i posa a `0px` la vora de les targetes filles. |
| `cards` | list | `[]` | Targetes filles de HA (editable amb el selector visual natiu de HA). |

---

## `custom:mc-header-card`

Capçalera i separador industrial d'1 fila per estructurar vistes en Home Assistant Sections o Masonry.

| Clau | Tipus | Per defecte | Descripció |
| --- | --- | --- | --- |
| `header_style` | string | `rule` | `rule` (línia prima), `bar` (barra xamfranada) o `stepped` (esglaonada 45°). |
| `title` | string | `SECTOR 01` | Títol principal de secció. |
| `code` / `jp_tag` | string | `""` | Codi de sector i micro-glif opcional. |
| `subtitle` / `subtitle_entity` | string | `""` | Subtítol estàtic o entitat en viu. |
| `badge_entity` | string | `""` | Entitat mostrada com a insígnia xamfranada a la dreta. |
| `icon` | string | `""` | Icona opcional (`mdi:...`). |
| `negative` | boolean | `false` | Inverteix el fons (mode `bar`). |
| `hatch_band` | boolean | `false` | Franja diagonal 45° sota la capçalera. |
| `tap_action` | object | `{ action: none }` | Acció opcional en tocar la capçalera. |

---

## `custom:mc-tile-card`

Targeta compacta del dia a dia per a 1 entitat principal, amb barra tèrmica opcional, sub-botons interactius i regles d'inversió en negatiu.

| Clau | Tipus | Per defecte | Descripció |
| --- | --- | --- | --- |
| `entity` | string | `""` | Entitat principal (selector natiu de HA). |
| `name` / `code` / `icon` | string | `""` | Nom visible (per defecte `friendly_name`), codi curt i icona. |
| `layout` | string | `horizontal` | `horizontal` (compacte) o `vertical` (valor destacat). |
| `secondary_entity` / `subtitle` | string | `""` | Entitat secundària (ex. humitat, temps restant) o text curt. |
| `show_bar` / `bar_style` | boolean / string | `false` / `ticks` | Barra de progrés (`ticks` o `solid`) amb rang `min`/`max`. |
| `invert_when_on` | boolean | `false` | Inverteix tota la targeta en negatiu quan l'entitat està activa. |
| `alert_above` / `alert_below` / `alert_state` | number / string | `""` | Dreceres d'alerta per invertir la targeta. |
| `sub_buttons` | list | `[]` | Llista de `{ entity, label, icon, show_state, active_state, tap_action }` al peu de la targeta. |
| `rules` | list | `[]` | Regles visuals d'estat/inversió. |
| `tap_action` / `hold_action` | object | `more-info` / `none` | Interaccions sobre la targeta. |

### Exemple YAML

```yaml
type: custom:mc-tile-card
entity: sensor.room_temperature
name: ESTUDI
code: CLM.01
secondary_entity: sensor.room_humidity
show_bar: true
bar_style: ticks
min: 14
max: 32
sub_buttons:
  - entity: switch.studio_light
    label: LLUM
  - entity: switch.studio_fan
    label: VENT
```

---

## `custom:mc-status-card`

Targeta d'estat focal i alerta amb capçalera esglaonada a 45°, marques de registre `+`, barra de progrés integrada, regles visuals multi-entitat, botó d'acció interactiu i peu de metadades.

| Clau | Tipus | Per defecte | Descripció |
| --- | --- | --- | --- |
| `title` / `code` | string | `SYSTEM STATUS` / `STS.01` | Capçalera esglaonada a 45°. |
| `entity` | string | `""` | Entitat central destacada (número o text). |
| `label` / `icon` | string | `""` | Etiqueta focal i icona opcional. |
| `show_bar` / `bar_style` / `min` / `max` | boolean / string / number | `true` / `ticks` / `0` / `100` | Barra de progrés vinculada directament a `entity`. |
| `status_entity` / `status_default` | string | `""` / `NOMINAL` | Entitat d'estat per a la insígnia superior i text de reserva. |
| `status_rules` | list | `[]` | Regles visuals (poden avaluar `status_entity`, `entity` o entitats diferents per regla). |
| `alert_below` / `alert_above` / `alert_state` | number / string | `""` | Inverteix l'escenari central en negatiu en complir el llindar o estat. |
| `action_header` / `action_text` / `action_tap_action` | string / object | `""` | Botó d'acció clicable independent (s'amaga si `action_text` és buit). |
| `footer_entities` | list | `[]` | Entitats `{ entity, label, decimals, unit }` a la franja tècnica inferior. |
| `hatch_bands` / `registration_marks` / `hex_dump` / `jp_glyphs` / `signature` | boolean | — | Ornaments reals suportats per aquesta targeta. |

### Exemple YAML (inversor solar amb SoC i estats de càrrega/xarxa)

```yaml
type: custom:mc-status-card
title: INVERSOR SOLAR
code: PWR.01
entity: sensor.inverter_battery_soc
label: BATERIA SoC
show_bar: true
bar_style: ticks
min: 0
max: 100
alert_below: 20
status_rules:
  - entity: sensor.inverter_battery_power
    op: gt
    value: "50"
    label: CÀRREGA
  - entity: sensor.inverter_battery_power
    op: lt
    value: "-50"
    label: DESCÀRREGA
  - entity: sensor.inverter_grid_power
    op: gt
    value: "50"
    label: IMPORT
  - entity: sensor.inverter_grid_power
    op: lt
    value: "-50"
    label: EXPORT
footer_entities:
  - entity: sensor.inverter_pv_power
    label: PV
    decimals: 0
  - entity: sensor.inverter_grid_power
    label: XARXA
    decimals: 0
```

---

## `custom:mc-controls-card`

Botonera compacta de commutadors, scripts, escenes o accions ràpides amb blocs xamfranats que s'inverteixen en negatiu quan l'entitat està activa.

| Clau | Tipus | Per defecte | Descripció |
| --- | --- | --- | --- |
| `title` / `code` | string | `CONTROLS` / `CTL.01` | Capçalera opcional (si `title` és buit, s'amaga). |
| `columns` | number | `2` | Nombre de columnes (`0` per ajust automàtic). |
| `compact` | boolean | `false` | Redueix el farcit vertical dels botons. |
| `bordered` | boolean | `true` | Mostra o amaga el xassís exterior (útil dins `mc-frame-card` o pop-ups). |
| `controls` | list | `[]` | Llista de `{ entity, label, icon, jp, show_state, active_state, tap_action, hold_action }`. |

---

## `custom:mc-panel-card`

Panell de telemetria multi-entitat agnòstic de domini amb 3 arquetips densos (`ordnance`, `manifest`, `hex-matrix`) i retrocompatibilitat amb configuracions `v0.2.0` (`metrics`, `flags` i arquetip heretat `alert`).

### Paràmetres principals

| Clau | Tipus | Per defecte | Descripció |
| --- | --- | --- | --- |
| `archetype` | string | `ordnance` | `ordnance`, `manifest` o `hex-matrix`. |
| `title` / `code` | string | `TELEMETRY` / `PNL.01` | Títol i identificador breu. |
| `subtitle` / `subtitle_entity` | string | `""` | Subtítol estàtic o entitat en viu. |
| `status_entity` / `status_default` / `status_rules` | string / list | `""` / `NOMINAL` / `[]` | Estat de capçalera genèric conduït per entitat o regles visuals. |
| `hero_entity` / `hero_label` | string | `""` | Entitat destacada opcional. |
| `items` | list | `[]` | Llista unificada d'elements tipats (`bar`, `value`, `flag`, `action`). |
| `tap_action` / `hold_action` | object | `{ action: none }` | Accions globals de la targeta. |

### Tipus d'element dins `items`

- **`bar`:** indicador numèric amb barra o tacs tèrmics (`min`, `max`, `secondary_entity`, `alert_above`, `alert_below`).
- **`value`:** lectura neta de número o text sense barra (tarifes, durades `00:42`, estats textuals, `alert_state`).
- **`flag`:** pastilla compacta d'estat binari al peu o lateral.
- **`action`:** botó xamfranat clicable integrat dins el panell (`icon`, `tap_action`).

---

## Accions i Sections

- Totes sis targetes implementen `getGridOptions()` i `getCardSize()` per integrar-se nativament en vistes **Sections** (graella de 12 columnes) i **Masonry**.
- El suport de `navigate` amb hash (`#...`) dispara `HashChangeEvent` perquè funcioni directament amb pop-ups de Bubble Card.
- La pulsació llarga (`hold_action`) s'activa a `500 ms` i cancel·la automàticament el toc curt i el menú contextual.
- Els valors textuals que comencen amb dígits (com durades `00:42` o dates `2026-12-26`) es tracten estrictament com a text sense truncar-los.

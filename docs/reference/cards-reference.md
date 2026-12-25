# Referència de targetes — 4Xlabs Monochrome Cyberpunk Cards

Data de verificació: **25 de desembre de 2026** (v0.1.1).

**Índex:** [Tokens CSS compatibilitzats](#tokens-css-compatibilitzats) · [`custom:mc-panel-card`](#custommc-panel-card) · [Arquetips de `mc-panel-card`](#arquetips-de-mc-panel-card) · [`custom:mc-frame-card`](#custommc-frame-card) · [Accions i interacció](#accions-i-interacció) · [Notes d’ús](#notes-dús)

## Tokens CSS compatibilitzats

Totes dues targetes hereten els colors del tema actiu de Home Assistant amb la precedència següent (cap color fix al codi):

| Variable interna | Prioritat 1 (tema 4Xlabs) | Fallback estàndard HA |
| --- | --- | --- |
| `--ink` | `--mc-ink` | `--primary-color` |
| `--paper` | `--mc-paper` | `--ha-card-background`, `--card-background-color` |
| `--inv` | `--mc-ink-inverted` | `--text-primary-color`, `--primary-background-color` |
| `--rule` | `--mc-rule` | `color-mix(in srgb, var(--ink) 45%, transparent)` |
| `--ghost` | `--mc-ghost` | `color-mix(in srgb, var(--ink) 24%, transparent)` |
| `--faint` | `--mc-faint` | `color-mix(in srgb, var(--ink) 10%, transparent)` |

## `custom:mc-panel-card`

Targeta de telemetria i estat amb editor visual natiu.

### Paràmetres principals

| Clau | Tipus | Per defecte | Descripció |
| --- | --- | --- | --- |
| `archetype` | string | `ordnance` | `ordnance`, `manifest`, `hex-matrix` o `alert`. |
| `chamfer` | string | `auto` | `auto`, `oct`, `asym`, `asym-rev`, `step` o `rect`. |
| `chamfer_size` | number | `14` | Mida del xamflà a 45° en píxels (`4–28`). |
| `title` | string | `4X-UNIT` | Matrícula principal en majúscules. |
| `subtitle` | string | `""` | Subtítol o codi de lot. |
| `code` | string | `SPEC-01` | Identificador tècnic breu. |
| `jp_tag` | string | `""` | Micro-glif japonès a la capçalera (ex. `機密`, `出荷`). |
| `hero_entity` | string | `""` | Entitat destacada (p. ex. potència PSU o bateria). |
| `hero_label` | string | `OUTPUT` | Etiqueta del bloc hero. |
| `hero_sub_entities` | list | `[]` | Llista `{ label, entity, unit }` sota el valor hero (`manifest`). |
| `status_entity` | string | `""` | Entitat online/offline (`binary_sensor` / `switch`). |
| `lock_entity` | string | `""` | Entitat de bloqueig. |
| `activity_entity` | string | `""` | Entitat d’activitat o aplicació en curs. |
| `alert_entity` | string | `""` | Entitat d’alerta o atribut `needs_restart: true`. |
| `metrics` | list | `[]` | Llista de mètriques (vegeu taula inferior). |
| `flags` | list | `[]` | Llista de `{ label, entity }` per a flags binaris quadrats. |
| `footer_entities` | list | `[]` | Llista `{ label, entity, decimals }` al peu. |
| `negative_header` | boolean | `false` | Força capçalera invertida (`true` per defecte a `manifest`). |
| `hatch_bands` | boolean | `true` | Bandes diagonals a 45°. |
| `hex_dump` | boolean | `true` | Mostra l’array de bytes hex vius i el checksum XOR. |
| `datamatrix` | boolean | `true` | DataMatrix 2D SVG viu (`ordnance`). |
| `barcode` | boolean | `true` | Codi de barres 1D SVG (`manifest`). |
| `jp_glyphs` | boolean | `true` | Activa o oculta els micro-glifs japonesos. |
| `registration_marks` | boolean | `true` | Marques `+` exteriors i interiors (`alert`). |
| `signature` | boolean | `false` | Mostra la signatura vectorial `4Xsample` (`true` a `alert`). |
| `action_header` | string | `ACCIÓ` | Capçalera de la caixa d’acció (`alert`). |
| `action_text` | string | `""` | Text de la caixa d’acció amb `>>` (`alert`). |
| `tap_action` / `hold_action` | object | `{ action: none }` | Accions HA (`navigate`, `more-info`, `toggle`, `perform-action`, `url`, `none`). |

### Estructura de cada entrada a `metrics`

| Clau | Tipus | Descripció |
| --- | --- | --- |
| `entity` | string | Entitat numèrica principal. |
| `code` | string | Codi curt (ex. `CPU.01`). |
| `label` | string | Etiqueta visible (ex. `CPU`). |
| `jp` | string | Micro-glif opcional (ex. `演算`, `描画`, `記憶`, `容量`). |
| `secondary_entity` | string | Entitat secundària mostrada al costat (ex. temperatura). |
| `min` / `max` | number | Rang de normalització per a barres (`0`–`100` per defecte). |
| `decimals` | number | Nombre de decimals (`0` per defecte). |
| `alert_above` / `alert_below` | number | Llindar que inverteix la cel·la en negatiu monocrom. |
| `secondary_alert_above` | number | Llindar sobre l’entitat secundària per invertir la cel·la. |

## Arquetips de `mc-panel-card`

- **`ordnance`:** marc octogonal doble de `2px`, bandes diagonals de precaució, bloc hero invertit, **DataMatrix 2D** viu, graella de cel·les amb byte `0x..` i checksum XOR al peu.
- **`manifest`:** xamflans asimètrics (`asym`), capçalera invertida massissa estil etiqueta logística, tacs tèrmics discrets, franja de dump hex i **codi de barres 1D SVG** de punta a punta.
- **`hex-matrix`:** xamflans oposats (`asym-rev`), retícula suïssa `2/3 + 1/3`, barres de 20 tacs verticals, **matriu de memòria hex `00..0C`** amb checksum XOR i flags binaris quadrats.
- **`alert`:** marques `+` exteriors i interiors, **capçalera esglaonada a 45° amb filet paral·lel**, panell central octogonal amb mossegades trapezoïdals laterals, caixa d’acció opcional i peu invertit amb signatura `4Xsample`.

### Exemple YAML

```yaml
type: custom:mc-panel-card
archetype: ordnance
title: NODE-01
subtitle: LOT 4X-WORKSTATION
code: ORD-01
jp_tag: 機密仕様
status_entity: binary_sensor.node01_lwt
hero_entity: sensor.node01_psu_power
hero_label: OUTPUT
metrics:
  - code: CPU.01
    label: CPU
    jp: 演算
    entity: sensor.node01_cpu_usage
    secondary_entity: sensor.node01_cpu_temp
    alert_above: 85
  - code: MEM.02
    label: RAM
    jp: 記憶
    entity: sensor.node01_memory_usage
    alert_above: 90
flags:
  - label: DCK
    entity: switch.node01_docker
  - label: K3S
    entity: switch.node01_k3s
tap_action:
  action: navigate
  navigation_path: "#node01-stats"
hold_action:
  action: navigate
  navigation_path: "#node01-control"
```

## `custom:mc-frame-card`

Targeta embolcall que encapsula qualsevol targeta nativa o de HACS dins un xassís Monochrome Cyberpunk.

| Clau | Tipus | Per defecte | Descripció |
| --- | --- | --- | --- |
| `frame_style` | string | `stepped` | `stepped` (capçalera esglaonada a 45° + mossegades laterals), `ordnance` o `manifest`. |
| `chamfer` | string | `auto` | Estil de xamflà (`auto`, `oct`, `asym`, `step`, `rect`). |
| `title` / `code` / `jp_tag` | string | `MODULE` / `MOD.01` | Textos de capçalera. |
| `negative_header` | boolean | `true` | Inverteix la capçalera (`ordnance` / `manifest`). |
| `hatch_bands` | boolean | `true` | Banda diagonal sota la capçalera. |
| `hex_dump` | boolean | `true` | Mostra bytes hex vius i checksum al peu. |
| `hex_entities` | list | `[]` | Llista d’entitats que alimenten els bytes hex del peu. |
| `barcode` | boolean | `false` | Afegeix un codi de barres SVG al peu. |
| `registration_marks` | boolean | `true` | Marques `+` exteriors (`stepped`). |
| `signature` | boolean | `false` | Signatura vectorial `4Xsample` al peu. |
| `seamless_children` | boolean | `true` | Fa transparent el fons i posa a `0px` la vora de les targetes filles per evitar doble caixa. |
| `cards` | list | `[]` | Llista de configuracions de targetes filles de HA (editable visualment dins l’editor de la targeta). |

### Exemple YAML

```yaml
type: custom:mc-frame-card
frame_style: stepped
title: THERMAL GRAPH
code: FRM-01
jp_tag: 監視
barcode: true
signature: true
hex_entities:
  - sensor.node01_cpu_usage
  - sensor.node01_psu_power
cards:
  - type: entities
    entities:
      - sensor.node01_cpu_usage
      - sensor.node01_psu_power
```

## Accions i interacció

- El suport de `navigate` amb hash (`#...`) dispara `HashChangeEvent` perquè funcioni directament amb pop-ups de Bubble Card.
- La pulsació llarga (`hold_action`) s’activa a `500 ms` i cancel·la automàticament el toc curt i el menú contextual.

## Notes d’ús

- Les targetes declaren `container-type: inline-size` i reflueixen automàticament sota `370px` d’amplada per evitar text solapat en columnes estretes.
- Si una entitat està en estat `unavailable` o `unknown`, el valor es mostra com `—` i el byte hex corresponent cau de manera segura a `00`.

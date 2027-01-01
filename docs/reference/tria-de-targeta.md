# Quina targeta trio per a què

Guia ràpida per triar la targeta adequada segons el cas d'ús, entre les sis de la família Monochrome Cyberpunk (`mc-frame-card`, `mc-header-card`, `mc-tile-card`, `mc-status-card`, `mc-controls-card` i `mc-panel-card`), i per entendre el nivell de detall `detall`.
Estat: **beta** (`beta/detall-usabilitat`, MR !1).
Data de verificació: **1 de gener de 2027**.

| Si vols… | Tria | Per què |
| --- | --- | --- |
| Un **estat** amb icona i una disposició compacta (horitzontal o vertical) | `custom:mc-tile-card` | Capçalera curta, valor gran, barra opcional i sub-botons. El nivell `detall` hi controla franja diagonal, micro-glifs i xamflà. |
| Una **mesura** amb barra de progrés i alertes | `custom:mc-status-card` | Estat focal a dalt, barra tèrmica o contínua, llindars d'alerta, regles visuals i caixa d'acció. |
| Una **capçalera** o separador de secció | `custom:mc-header-card` | Línia, barra xamfranada o esglaó a 45° amb insígnia d'entitat en viu. |
| Una **botonera** de commutadors, scripts o escenes | `custom:mc-controls-card` | Graella de botons xamfranats amb estat actiu en negatiu i estat opcional. |
| Un **panell de telemetria** multi-entitat | `custom:mc-panel-card` | Diverses barres, lectures, flags i accions en un sol bloc (Ordnance, Manifest o Hex Matrix). |
| **Embolcallar** una targeta de tercers | `custom:mc-frame-card` | Xassís amb capçalera esglaonada, marques de registre i peu hex; admet targetes filles. |

## Regla pràctica

- **Tile** = una entitat, estat i icona. És la targeta del dia a dia.
- **Status** = una mesura, barra i alerta. És la targeta de monitoring.
- Si dubtes entre Tile i Status: si necessites barra i llindars, Status; si només vols veure un estat amb icona, Tile.

## Nivell de detall (`detall`)

Totes les targetes accepten `detall: minimal | standard | full` com a primer camp de l'editor.

- `minimal` — només llegibilitat: apaga bytes hex, bandes diagonals, micro-glifs, signatura, xamflans i altres ornaments.
- `standard` — comportament per defecte (idèntic a les configuracions anteriors).
- `full` — encén tots els ornaments disponibles de la targeta.

El nivell mai no toca la retícula, els tokens de color, la tipografia, la jerarquia títol/valor/estat ni la regla de traç, que sempre queden visibles. Els interruptors individuals d'ornaments, dins *Ornaments (avançat)*, fan d'override sobre el nivell triat. Si `detall` no apareix a la configuració, la targeta es comporta exactament com abans.

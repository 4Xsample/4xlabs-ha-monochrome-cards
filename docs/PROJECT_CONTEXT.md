# Context de treball

## Estat actual

Versió `0.2.0` implementada, compilada a `dist/4xlabs-monochrome-cards.js`, verificada amb proves unitàries (`node:test`, incloent validació round-trip de Code 128B, hex rotatiu i paritat d’idiomes `ca`/`en`), validador de contracte/higiene i previsualitzacions renderitzades amb Chromium en mode fòsfor verd i en mode paper tèrmic B/N. Inclou internacionalització automàtica amb guia de traduccions, filet paral·lel compensat a 45° exactes (`4 × (√2 − 1)`), codi de barres Code 128B d’amplada completa, editor visual natiu de targetes filles dins `mc-frame-card` i integració `seamless_children`.

## Següent increment

- Provar en viu la integració de targetes filles heterogènies dins `mc-frame-card` en mòbil i escriptori.
- **Exploració pendent (via soft de variables CSS per a controls fills):** provar la propagació dins `mc-frame-card` de variables CSS heretables de forma a `0px` (`--ha-border-radius-sm`, `--ha-border-radius-md`, `--ha-border-radius-lg`, `--ha-border-radius-pill`, `--control-border-radius`, `--mdc-shape-small`, `--mdc-shape-medium`, `--chip-border-radius`) perquè els botons i xips de targetes natives i compatibles perdin l’arrodoniment *pill* automàticament. Es descarta la injecció agressiva d’estils dins el Shadow DOM de targetes de tercers per evitar trencar icones circulars o actualitzacions externes.

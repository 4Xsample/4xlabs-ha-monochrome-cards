# Context de treball

## Estat actual

Versió `0.1.3` implementada, compilada a `dist/4xlabs-monochrome-cards.js`, verificada amb proves unitàries (`node:test`, incloent validació round-trip de Code 128B i hex rotatiu), validador de contracte/higiene i previsualitzacions renderitzades amb Chromium en mode fòsfor verd i en mode paper tèrmic B/N. Inclou filet paral·lel compensat a 45° exactes (`4 × (√2 − 1)`), codi de barres Code 128B d’amplada completa, editor visual natiu de targetes filles dins `mc-frame-card` i integració `seamless_children`.

## Següent increment

- Provar en viu la instal·lació via HACS i la integració de targetes filles heterogènies dins `mc-frame-card` en mòbil i escriptori.

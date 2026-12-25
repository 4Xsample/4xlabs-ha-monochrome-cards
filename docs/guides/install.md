# Guia d’instal·lació i ús

## 1. Instal·lació via HACS (recomanat)

1. Obre **HACS** → menú de tres punts → **Custom repositories**.
2. Afegeix la URL pública del mirror de GitHub (`https://github.com/4Xsample/4xlabs-ha-monochrome-cards`) i selecciona el tipus **Dashboard** (o **Plugin**).
3. Instal·la **4Xlabs Monochrome Cyberpunk Cards** i recarrega el navegador quan HACS ho demani.
4. Opcional però recomanat: instal·la també el tema germà **4Xlabs** (`4xlabs-homeassistant-theme`) i selecciona **4Xlabs Monochrome Cyberpunk** (mode fosc per fòsfor verd o mode clar per paper tèrmic B/N).

## 2. Instal·lació manual

1. Compila o descarrega `dist/4xlabs-monochrome-cards.js`.
2. Copia el fitxer a `/config/www/4xlabs-monochrome-cards.js`.
3. A Home Assistant: **Configuració → Taulers → menú de tres punts → Recursos → Afegeix recurs**:
   - URL: `/local/4xlabs-monochrome-cards.js`
   - Tipus: **Mòdul JavaScript**
4. Fes una recàrrega completa del navegador (`Ctrl+F5`).

## 3. Afegir una targeta amb l’editor visual

1. Entra en mode d’edició a qualsevol vista del dashboard i prem **Afegeix targeta**.
2. Cerca **4Xlabs Monochrome Cyberpunk Panel** (`mc-panel-card`) o **4Xlabs Monochrome Cyberpunk Frame** (`mc-frame-card`).
3. Tria l’arquetip, el xamflà, les entitats i els commutadors visuals directament des del formulari natiu (`ha-form`).
4. Afegeix o elimina mètriques i flags binaris des de les seccions inferiors de l’editor.

## 4. Verificació

- Comprova que la targeta apareix a la previsualització de l’editor en temps real en canviar entre `ordnance`, `manifest`, `hex-matrix` i `alert`.
- Comprova que en canviar de tema de Home Assistant (p. ex. de **4Xlabs Monochrome Cyberpunk** fosc a clar), tots els elements vectorials (barcodes, DataMatrix, xamflans i signatura) inverteixen la paleta automàticament.

## 5. Resolució d’incidències

- **La targeta no apareix al selector:** comprova que el recurs està registrat com a **Mòdul JavaScript** i buida la memòria cau del navegador.
- **Els colors no canvien en canviar de tema:** verifica que no hi ha estils `card-mod` externs sobreescrivint `--mc-ink` o `--primary-color`.
- **La vista prèvia de les targetes filles a `mc-frame-card` queda buida:** assegura’t que `cards` conté configuracions JSON/YAML vàlides amb el camp `type`.

# Desenvolupament de 4xlabs-ha-monochrome-cards

- Consulta els estàndards locals de desenvolupament i documentació (`~/Documents/standards/README.md`) abans d’introduir canvis estructurals.
- Mantén el codi font modular a `src/` sense dependències externes en temps d’execució i sense colors hex/rgb fixos dins les targetes.
- Després de modificar `src/`, regenera sempre `dist/4xlabs-monochrome-cards.js` amb `npm run build` i valida amb `npm test` i `git diff --check`.
- Mantén tot el repositori 100% *public-safe*: zero IPs privades del homelab, dominis interns, tokens ni rutes locals d’operador.

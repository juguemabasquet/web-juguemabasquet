# Correccions de seguretat (auditoria 2026-12)

Pas 6 de [`auditoria-seguretat.md`](auditoria-seguretat.md). Els detalls de les troballes són fora del repo
(`~/security-audit-skill/web-juguemabasquet/run-1/`). Aquest pla només diu què es canvia, no com s'explota.

## Comprovació prèvia (pas 4)

- **Capçaleres de producció** (`curl -I https://juguemabasquet.org/`, 2026-12-01): només `server: Netlify` i
  `strict-transport-security`. No hi ha `Content-Security-Policy` ni `X-Frame-Options`, així que res no
  mitiga la troballa de la botiga. Cal arreglar-la al codi.
- **Validació en local** (2026-12-01): reproduïda sobre `main` amb un navegador headless (Playwright, fitxers
  servits des del disc, sense xarxa). Amb el canvi de la PR 1, les mateixes proves ja no la reprodueixen.

## PR 1 — Botiga (prioritària) · branca `millora/seguretat-botiga`

Fitxer: `assets/js/botiga.js`.

1. **Número de comanda**: acceptar-lo només si té el format que genera `genOrderNumber`
   (`JAB-AAAAMMDD-NNNN` o `JAB-PRE-AAAAMMDD-NNNN`):
   - a `handleSuccessRedirect`, abans de guardar-lo i de mostrar-lo;
   - a `loadLastOrders`, descartant les entrades guardades que no el compleixin (així es netegen els
     navegadors que ja en tinguin alguna).
2. **`renderLastOrder`**: construir la llista amb `document.createElement` + `textContent` i el botó «pagat»
   amb `addEventListener`, en lloc de concatenar HTML a `innerHTML` i fer servir `onclick` inline.
3. **Carret** (`renderCart`, `renderCheckoutSummary`): el mateix canvi a DOM (`textContent` +
   `addEventListener`) per a les línies del carret. Avui no és explotable per si sol, però amplifica qualsevol
   altra injecció.

**Estat**: fusionada (PR #30). 24 comprovacions automàtiques i prova manual en local. Falta una comanda real
de prova a producció.

**Proves en local** (`npm run dev`):
- Flux normal: afegir productes, `+`/`−`/treure, fer una comanda de prova i comprovar que surt el número i que
  «pagat» l'esborra. En català, castellà i anglès (canvi d'idioma amb la llista visible).
- Prova de regressió: amb un valor de `num` que no tingui el format, no s'ha de guardar res a
  `localStorage` ni s'ha de crear cap element nou a la llista.

## PR 2 — Enduriment · branca `millora/seguretat-enduriment`

1. **`_headers` de Netlify** a l'arrel:
   - `X-Frame-Options: SAMEORIGIN` i `Content-Security-Policy: frame-ancestors 'self'`;
   - `X-Content-Type-Options: nosniff` i `Referrer-Policy: strict-origin-when-cross-origin`.
   - Una CSP completa (`script-src`) **no** encara: hi ha ~97 `onclick` inline, GTM i Instagram. Es pot
     afegir més endavant com a `Content-Security-Policy-Report-Only` per veure què trencaria.
2. **SRI de `leaflet.markercluster@1.5.3`** (2 CSS + 1 JS a `index.html`), com ja té Leaflet.
3. **`window.open(..., '_blank')` → `'noopener,noreferrer'`** a `index.html` (≈17 llocs).
4. **`assets/js/swipe-back.js`**: comparar l'origen amb `new URL(document.referrer).origin` en lloc del prefix.
5. **`.gitignore`**: afegir `.env*`, `*.pem`, `*.key` i `images/`.

**Estat**: fet a `millora/seguretat-enduriment`. Comprovat amb un navegador headless: markercluster carrega amb SRI
(hashos iguals a unpkg i jsDelivr) i les finestres obertes amb `noopener` no tenen `window.opener`. Les
capçaleres de `_headers` només es poden comprovar després del desplegament (`curl -I`).

## Més endavant (sense PR ara)

- **`map.js` / `informe-modal.js`**: escapar les dades de les pistes abans d'activar `CONFIG.SHEET_CSV_URL` o
  qualsevol font externa. Mentre les dades vinguin de `pistes.json` del repo, no és urgent.
- **`form-minimap.js`**: generar `codi_pistes` amb `JSON.stringify` o treure'l.
- **Número de comanda**: només 4 xifres aleatòries per dia. En conciliar Bizum, creuar número, nom i import, i
  revisar el preu de cada comanda contra la llista de preus (el total el calcula el navegador).
- **`web-juguemabasquet-main.zip` a l'historial** (commit `5861202`): només cal reescriure l'historial si alguna
  imatge es va treure per privacitat. Decisió dels organitzadors.
- **`live-server`**: canviar-lo per una alternativa mantinguda (només afecta el desenvolupament).
- **`map.js` `geocodeAdreca`**: codi mort, es pot esborrar.

## Ordre i tancament

1. PR 1, que inclou aquest pla. Es fusiona i es comprova a producció que la botiga funciona.
2. PR 2, que s'ha de provar després del desplegament de Netlify (`curl -I` per veure les capçaleres noves).
3. Resum públic a `docs/auditoria-seguretat-2026-12.md` (pas 5), un cop fusionada la PR 1.

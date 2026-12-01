# Auditoria de seguretat — desembre de 2026

Resum públic de l'auditoria del codi d'aquest repo. El pla és a
[`planes/auditoria-seguretat.md`](planes/auditoria-seguretat.md) i les correccions a
[`planes/correccions-seguretat.md`](planes/correccions-seguretat.md).

## Abast i mètode

- **Eina**: l'skill `security-audit` de Cloudflare (commit `c1c8a8c`), perfil `quick`: una sola passada de
  revisió amb subagents i verificació independent de cada troballa.
- **Codi revisat**: `main` a `534a055`, tots els fitxers versionats.
- **Sense proves contra producció**: només revisió del codi. La troballa principal es va reproduir després en
  local, amb un navegador headless sense xarxa.
- **Límits**: és una primera passada. Una passada `quick` no garanteix cobertura completa.

## Resultat

| Tipus | Quantitat | Estat |
|---|---|---|
| Vulnerabilitat | 1 | Corregida (PR #30) |
| Candidata descartada | 1 | No cal canvi |
| Notes d'enduriment | 15 | 5 aplicades (PR #31), la resta anotades |

El web no té backend, ni comptes d'usuari, ni secrets al repo o a l'historial. La superfície d'atac és el
navegador de qui el visita.

### Vulnerabilitat corregida: injecció a la botiga

Un enllaç manipulat podia fer que la llista de «comandes pendents de pagament» de la botiga executés codi a la
pàgina, i quedava guardat al navegador de la víctima. El número de comanda arribava a la pàgina sense validar i
es pintava com a HTML.

**Correcció** (PR #30, `assets/js/botiga.js`):
- només s'accepta el format de número que genera la botiga mateixa;
- les entrades guardades que no el compleixen s'esborren;
- la llista, el carret i el resum es construeixen amb l'API del DOM (`textContent`, `addEventListener`) en
  lloc d'`innerHTML` i `onclick` inline.

No hi ha indicis que s'hagi fet servir.

### Candidata descartada

Els preus i el total de la comanda els calcula el navegador. No es considera una vulnerabilitat, perquè només
afecta la comanda de qui la fa. Igualment, l'equip ha de comprovar cada comanda amb la llista de preus abans de
fer l'enviament.

### Enduriment aplicat (PR #31)

- Capçaleres de Netlify (`_headers`): anti-iframe (`X-Frame-Options`, `frame-ancestors`), `nosniff` i
  `Referrer-Policy`. Comprovades a producció l'1 de desembre de 2026.
- SRI per a `leaflet.markercluster` (ja el tenia Leaflet).
- `noopener,noreferrer` als enllaços externs oberts amb `window.open`.
- `swipe-back.js` compara el referrer per origen.
- `.gitignore`: fitxers de secrets i la carpeta local `images/`.

### Pendent

- **CSP completa** (`script-src`): cal treure abans els `onclick` inline de les pàgines. Es pot començar amb
  `Content-Security-Policy-Report-Only`.
- **Dades del mapa**: escapar-les abans de connectar `CONFIG.SHEET_CSV_URL` o qualsevol font externa.
- **`form-minimap.js`**: generar `codi_pistes` amb `JSON.stringify`.
- **Número de comanda**: té poca aleatorietat. En conciliar Bizum, creuar número, nom i import.
- **Historial**: `web-juguemabasquet-main.zip` (commit `5861202`) conté imatges esborrades després. Només cal
  reescriure l'historial si alguna es va treure per privacitat.
- **Desenvolupament**: substituir `live-server` i esborrar el codi mort `geocodeAdreca` de `map.js`.

## Properes auditories

Per tornar-la a passar, cal seguir el pla. La sortida va fora del repo, a una carpeta nova (`run-2`) que fa
servir l'execució anterior com a punt de partida. Es recomana fer-ho després de canvis grans a la botiga o als
formularis.

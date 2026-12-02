# Plan: nou Torneig 3x3 en una altra pista — Can Dragó, 19/12/2026

Es basa en el Torneig 3x3 Carmelites 2026:

- **Obertura** (PR #12, commits `3638311`, `10560aa`, `4f8ae05`): pàgina de l'esdeveniment `events/3x3-carmelites-2026/index.html` (cartell, detalls, premis, botó a la inscripció), formulari `inscripcio.html` (Netlify Forms, Bizum, menors/tutors, reglament en modal, CA/EN/ES), targeta "Inscripcions obertes" a Activitats i banner taronja fix a la portada.
- **Tancament** (PR #21, commit `0902a6e`): fora el banner, la pàgina passa a galeria + crònica i el formulari es guarda com a plantilla a `events/_template-inscripcio-3x3.html`.

## Decisions

| # | Tema | Carmelites (anterior) | Can Dragó (nou) |
|---|------|-----------------------|-----------------|
| D1 | Pista | Pista Miqui Forniés · Carrer del Mar 47, Badalona | Complex Esportiu Can Dragó, Barcelona · enllaç de Maps: https://maps.app.goo.gl/LNzmNGzV5Y7c3d4w9 |
| D2 | Data i terminis | 19/09/2026 10:00 · límit 14/09 · confirmació 17/09 | **19/12/2026, 16:00–21:00** · **límit: 19/12 a les 12:00** · l'organització confirma la plaça per correu |
| D3 | Preu i pagament | 15 € per jugador · Bizum 614 936 429 | **5 € per jugador, en efectiu el dia del torneig** (sense Bizum) |
| D4 | Format i places | 16 equips · grups · fases Or/Plata | Equips mixtos, **sense límit d'equips**, **un sol guanyador** (format de partits per definir segons els inscrits) |
| D5 | Premi i cartell | Premis per fases · cartell DINA3 | **Premi: el que es recapti amb les inscripcions** · cartell encara no fet (es posa un espai provisional) |
| D6 | Control d'inscripcions | Netlify Forms + correu + panell | **Opció B reduïda**: com a Carmelites + tancament automàtic del formulari a la data límit (sense llista pública ni interruptor de places) |
| D7 | Slug | `events/3x3-carmelites-2026/` | `events/3x3-can-drago-2026/` |
| D8 | Banner a la portada | Sí | **No** (la portada té el destacat automàtic del pòdcast); només targeta a Activitats |

Com que no hi ha límit de places i el premi depèn de la recaptació, es treuen del reglament els grups, les fases Or/Plata i "subjecte a disponibilitat de places".

## Canvis previstos

1. **Pàgina de l'esdeveniment** `events/<slug>/index.html`: a partir de la versió oberta del 3x3 (`git show 0902a6e~1:events/3x3-carmelites-2026/index.html`), canviant pista, enllaç de Maps, data, premis, cartell i textos CA/EN/ES.
2. **Formulari** `events/<slug>/inscripcio.html`: còpia de `events/_template-inscripcio-3x3.html` seguint les instruccions de la capçalera:
   - `name` i `form-name` nous (p. ex. `inscripcio-3x3-<pista>-2027`) perquè les inscripcions no es barregin amb les anteriors al panell de Netlify.
   - `action` cap a la nova ruta (`?inscrit=1` per al missatge d'èxit).
   - Pista, data, preu, Bizum, condicions i reglament (inclòs al modal) actualitzats en els tres idiomes.
3. **Portada** `index.html`: només una targeta nova a Activitats (`data-status="soon"`, badge "Inscripcions obertes"), sense banner (D8). Claus i18n a `assets/js/i18n.js`.
4. **Control d'inscripcions** (segons D6, opcions a la secció següent).
5. **Seguretat**: aplicar `docs/seguretat-comprovacions-manuals.md` al formulari nou (notificacions només a l'associació, honeypot/antispam, esborrar enviaments vells quan s'acabi).
6. **Tancament** (després del torneig): el mateix procés que el PR #21.

## Control d'inscripcions (D6)

Netlify Forms guarda els enviaments però no pot tancar el formulari tot sol (la web és estàtica). Decidit:

- Correu a l'associació per cada inscripció i llista al panell de Netlify (descarregable en CSV), com a Carmelites. El pagament es cobra en efectiu el mateix dia.
- **Tancament automàtic**: el formulari té la data límit en un atribut (`data-tancament="2026-12-19T12:00:00+01:00"`); un petit script amaga el formulari i mostra "Inscripcions tancades" a partir d'aquell moment. El botó de la pàgina de l'esdeveniment fa el mateix.
- És un tancament a la web, no al servidor: algú que enviï el formulari a mà després de l'hora encara arribaria al panell. Es pot ignorar o desactivar el formulari a Netlify si cal.

Descartat: llista pública d'equips, interruptor de places (no hi ha límit) i automatització amb Google Sheets.

## Estat (02/12/2026)

Fet a la branca `feature/3x3-can-drago-2026` (sense commit encara):

- `events/3x3-can-drago-2026/index.html`: pàgina de l'esdeveniment amb el cartell (ampliable) i el botó d'inscripció, que es desactiva sol a la data límit.
- Cartell: `assets/events/cartell-3x3-can-drago-desembre.webp` i `.png` (1414 px d'ample, com el de Carmelites), a partir de `Cartel A3 · v2 (foto)@2x.png`.
- `events/3x3-can-drago-2026/inscripcio.html`: formulari `inscripcio-3x3-can-drago-2026`, que es tanca sol el 19/12 a les 12:00. Qui torna de fer la inscripció (`?inscrit=1`) veu el missatge d'èxit encara que ja hagi passat l'hora.
- `index.html` + `assets/js/i18n.js`: targeta a Activitats (`act3x3cd.*`) amb el cartell.

Pendent:

- Hora exacta del torneig (ara posa "Tarda").
- Cartell: diu "Plazas limitadas" (la web diu sense límit d'equips), porta `[Gimnasio Can Dragó]` entre claudàtors i el QR s'ha de comprovar que porti a la pàgina de l'esdeveniment.
- Netlify, després del primer desplegament: comprovar que apareix el formulari `inscripcio-3x3-can-drago-2026` i que les notificacions per correu hi arriben (`docs/seguretat-comprovacions-manuals.md`).
- Provar-ho al navegador (no s'ha pogut fer en local): pàgina, formulari, tancament amb una data passada i targeta de la portada.

### Cartell dels organitzadors (02/12/2026)

Es substitueix el cartell per `Flyer_A5_info.pdf` (retallat a la mida final, sense marques d'impremta). Les dades del cartell manen i s'han passat a la web:

- Nom: **Christmas Fire · Torneig 3x3**. Organitza HOOP Streetball Community amb Eurofitness i l'Ajuntament de Barcelona.
- Lloc: **Eurofitness Can Dragó**, Barcelona.
- Horari: **16:00 – 21:00 h**.
- Inscripció: **5 € per jugador**.
- **Màxim 16 equips** (substitueix "sense límit"): per ordre d'inscripció i pagament. El formulari no es tanca sol en arribar a 16; si s'omple abans del 19/12 cal avançar `data-tancament` a les dues pàgines.
- Premi: pot per a l'equip guanyador.

### Pagament (02/12/2026)

**No hi ha Bizum**: es paga en efectiu (5 € per jugador) el dia del torneig, abans del primer partit. El formulari ja no demana pagar en inscriure's; l'organització confirma la plaça per correu, i les places (màxim 16) van per ordre d'inscripció.

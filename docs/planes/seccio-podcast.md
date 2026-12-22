# Pla: secció del pòdcast «Juguem al Temps» i reorganització del bento

## Objectiu

El pòdcast ja té tres episodis (12/11, 26/11 i 17/12) i cada vegada més gent vol participar-hi. Fins ara només surt com una activitat més del timeline d'Activitats. Volem:

- una secció pròpia del pòdcast, amb el seu timeline d'episodis;
- que el pòdcast ocupi la targeta gran (2×2) del bento, amb una il·lustració animada;
- que Activitats passi a una targeta 1×1, al lloc que deixa el Mapa en encongir-se.

## Decisions (consensuades el 10/12/2026)

1. **La targeta Activitats 1×1 només porta text**, sense cartell. Continua sent automàtica (pròxima, celebrada fa ≤ 3 dies o última activitat), en versió compacta.
2. **Formulari «Vols participar?»** amb Netlify Forms, a la secció del pòdcast.
3. **La secció va dins `index.html`** (`#podcast`), com les altres. Cada episodi, un cop celebrat, té la seva pàgina de crònica a `events/podcast-juguem-al-temps-epN-2026/`, com fins ara.
4. **No hi ha enllaços del programa sencer:** Spotify i YouTube només van a cada episodi celebrat.
5. **Els pòdcasts surten del timeline d'Activitats** i passen a un timeline propi a la secció `#podcast`. Activitats es queda amb la resta d'actes.

## Distribució del bento (escriptori)

```
Ara                                   Proposta
┌─────────┬──────┬──────┐             ┌─────────┬──────┬──────┐
│         │QUISOM│ENTREV│             │         │QUISOM│ENTREV│
│DESTACAT ├──────┴──────┤             │ PÒDCAST ├──────┼──────┤
│ (2×2)   │ MAPA (2×1)  │             │  (2×2)  │ MAPA │ACTIV.│
├────┬────┼──────┬──────┤             ├────┬────┼──────┬──────┤
│ARX │ENT │COLAB │XARX  │             │ARX │ENT │COLAB │XARX  │
└────┴────┴──────┴──────┘             └────┴────┴──────┴──────┘
```

- `assets/css/styles.css:2340-2347`: la graella es manté de 4×3. El Mapa passa de `2 / 3 / 3 / 5` a `2 / 3 / 3 / 4` i Activitats ocupa `2 / 4 / 3 / 5`.
- Les posicions, que ara van per `nth-child`, passen a anar per classes (`.bento-podcast`, `.bento-activitats`, `.bento-mapa`…) perquè no depenguin de l'ordre del DOM.
- Mòbil (`styles.css:2501-2541`): ordre Pòdcast, Activitats, Mapa, Qui som… El Pòdcast ocupa tot l'ample i Activitats i Mapa van de costat, en 2 columnes.

## Canvis

### 1. Timeline del pòdcast

- Els tres `acts-item` del pòdcast surten de `#activitats` (`index.html:423`, `:468`, `:490`) i passen a `#podcast`. Es manté el mateix markup (`acts-item`, `data-date`, `data-status`, claus `act.podcastN.*`), per reaprofitar els estils i no duplicar traduccions.
- Activitats es queda amb el 3x3 Can Dragó (19/12) com a pròxima i amb les activitats celebrades.
- Episodi pròxim: obre el seu modal (ara `podcast3-modal`). Episodi celebrat: enllaça a la seva crònica, amb els botons Spotify i YouTube de l'episodi.
- Les pàgines de crònica (ep. 1 i ep. 2) guanyen un enllaç «← Tots els episodis» cap a `../../index.html#podcast`. Ja funciona sense canvis, perquè `navigation.js:52` obre la secció del hash.

### 2. `bento-destacat.js` per a dues targetes

- La lògica de tria (`triaActivitat`) passa a rebre el selector del timeline: `#activitats .acts-item` per a la targeta Activitats i `#podcast .acts-item` per a la targeta Pòdcast.
- **Activitats 1×1:** eyebrow «Activitats», etiqueta Pròxima/Celebrada/Última, títol (com a màxim 3 línies, retallat amb `line-clamp`) i data. Sense imatge. El clic obre la secció Activitats.
- **Pòdcast 2×2:** il·lustració animada, nom «Juguem al Temps», «Pròxim episodi» (o «Últim episodi») amb convidat i data, i dues sortides: «Veure episodis →» (`showSection('podcast')`) i «Vols participar? →» (obre la secció i hi baixa fins al formulari).
- El text estàtic de les dues targetes ja duu el contingut d'avui, perquè es vegin bé sense JS.
- Cal mantenir el paràmetre `?avui=` per provar.

### 3. Il·lustració animada

Partim del canvas de referència (pilota amb cascos que hi cauen a sobre): la pilota fa de cap del micròfon, sobre un peu de micro amb base, i els cascos baixen i hi encaixen. La imatge de l'estudi (micro vintage amb cascos) serveix de referència de composició.

- **SVG inline + animació CSS**, sense imatges ni llibreries, nítid a qualsevol mida. No cal tocar el CSP de `_headers`.
- Colors del web: pilota taronja `#FF6A1A`, fons fosc com el de la targeta destacada actual, cascos en blanc trencat i ones taronja quan els cascos toquen la pilota.
- Moviment: els cascos cauen i reboten una sola vegada en carregar la pàgina. Després queden només les ones, suaus, i al hover els cascos fan un petit rebot. Amb `prefers-reduced-motion` la imatge es queda quieta, amb els cascos posats.
- Primer es fa en una pàgina de prova al scratchpad i es valida aquí abans de muntar-la al bento.

### 4. Secció `#podcast`

1. **Capçalera:** «Juguem al Temps» i una frase (pòdcast gravat en directe al Temps Mort amb veus del bàsquet de Badalona).
2. **Timeline d'episodis:** el de l'apartat 1, del més nou al més antic.
3. **Vols participar?:** formulari Netlify `podcast-participa`, amb honeypot i els mateixos estils que el formulari del peu (`footer-form-*`). Camps: nom, email o telèfon, tipus de participació (vull ser convidat/da · vull proposar algú · vull col·laborar en el pòdcast) i missatge. Text d'avís de privacitat igual que els altres formularis. Després d'enviar, mateix comportament que els formularis existents.
4. Traduccions CA/EN/ES a `assets/js/i18n.js`: `podcast.*`, `bento.podcast.*` i `bento.activitats.*`.
5. A la navegació (menú i menú mòbil), un enllaç «Pòdcast» si n'hi ha per a les altres seccions.

## Fitxers

- `index.html`: bento (131-228), els tres items del pòdcast moguts a la nova secció `#podcast`, formulari
- `assets/css/styles.css`: graella del bento, targetes Pòdcast i Activitats, il·lustració i secció
- `assets/js/bento-destacat.js`: tria parametritzada i dues targetes
- `assets/js/i18n.js`: claus noves
- `events/podcast-juguem-al-temps-ep1-2026/index.html` i `ep2`: enllaç «← Tots els episodis»
- `events/_template.html` (o un comentari a la capçalera): recordar que els episodis del pòdcast van al timeline de `#podcast`
- `CLAUDE.md`: mapa de temes

## Verificació

1. `npm run dev`: revisar en CA/EN/ES a 1440×900, 1024 i 390×844.
2. `?avui=2026-12-10` (Pòdcast: pròxim ep. 3; Activitats: pròxim 3x3 Can Dragó), `?avui=2026-12-19` (ep. 3 celebrat) i `?avui=2027-01-15` (últim episodi i última activitat).
3. Amb `prefers-reduced-motion` activat, la il·lustració es queda quieta.
4. Amb JS desactivat, les dues targetes es veuen bé amb el contingut estàtic.
5. `index.html#podcast` obre la secció; l'enllaç des de les cròniques hi porta.
6. Formulari: un enviament de prova en un deploy preview de Netlify arriba al panell de Forms.

## Estat (10/12/2026, branca `feature/seccio-podcast`)

Fet:

- Il·lustració animada validada i muntada al bento (SVG inline a `index.html`, estils i animació a `styles.css`, bloc «Bento Pòdcast»).
- Bento reorganitzat: Pòdcast 2×2, Mapa i Activitats 1×1 (Activitats en vermell, degradat de `#D7263D` a `#B51C34` amb una lluentor taronja a la cantonada, i Col·laboradors en verd blavós, perquè no hi hagi tres targetes fosques: només el Pòdcast és negre). Les posicions van per classe i l'ordre del DOM és el de mòbil.
- `bento-destacat.js` alimenta les dues targetes. Els títols dels episodis (`act.podcastN.h4`) s'han escurçat a «Episodi N amb …», perquè dins la secció i a la targeta ja es veu que és el pòdcast.
- Secció `#podcast` amb el timeline dels tres episodis i el formulari `podcast-participa` (`assets/js/podcast-form.js`).
- Enllaç «Pòdcast» al menú, al menú mòbil i al peu. Les cròniques de l'ep. 1 i l'ep. 2 tenen «← Tots els episodis» cap a `index.html#podcast`.
- Canvi respecte al pla: la capçalera de la secció no porta la il·lustració, per no duplicar l'SVG.
- A la mateixa branca: activitat de Nadal amb l'AAVV Canyadó (20/12, modal `nadal-modal`, cartell `assets/events/cartell-activitat-nadal-canyado-2026.jpg`).

### Foto en lloc del dibuix (10/12/2026, branca `feature/podcast-foto-bento`)

- La targeta del pòdcast fa servir una foto (micròfon i pilota, composició feta a Canva) en lloc de l'SVG: `assets/podcast/micro-pilota.webp`, 1000 px, 122 KB, amb el micro opac i la pilota al 33 %. Es van descartar dues versions: una perquè la pilota duia la marca d'aigua d'Unsplash+ (imatge de pagament) i una altra perquè el micro era semitransparent.
- La foto surt per l'esquerra i per baix i es fon amb el negre amb una `mask-image` radial. A ≤1100 px s'ajusta a l'alçada i a ≤600 px va centrada a dalt.
- Es mantenen dues ones taronja (CSS, sense SVG) que surten de darrere la pilota; amb `prefers-reduced-motion` no es mostren.
- La imatge és decorativa (`alt=""`): el text de la targeta ja diu què és.
- L'SVG animat dels cascos queda a l'historial (commit `9e29d02`) per si s'hi vol tornar.

### Episodi 4 (22/12/2026, branca `feature/podcast-ep4`)

- Ep. 4 amb Xavi Duatis, dimecres 30/12/2026 a les 20:30 al Temps Mort: item «Pròxima» al capdamunt del timeline de `#podcast`, modal `podcast4-modal` (`assets/js/podcast4-modal.js`), cartell `assets/events/cartell-podcast-juguem-al-temps-ep4-xavi-duatis.jpg` i claus `act.podcast4.*`. El cartell només diu l'hora d'inici; s'ha posat 20:30–21:30 com els altres.
- El text estàtic de la targeta 2×2 del bento ja és el de l'ep. 4.
- L'ep. 3 passa a «Celebrada», però manté el seu modal fins que tingui crònica.
- Per afegir el pròxim episodi: copiar l'item i el modal de l'últim «Pròxima», afegir el seu id als selectors `#podcastN-modal*` de `styles.css` (bloc de modals, línies 456-533) i les claus `act.podcastN.*` en CA/EN/ES.

## Pendent

- Provar el formulari en un deploy preview de Netlify i comprovar que arriba al panell de Forms (cal activar-ne les notificacions per correu).
- Crònica de l'ep. 3 (17/12) com les anteriors: l'item del timeline passa d'obrir el modal a enllaçar a `events/podcast-juguem-al-temps-ep3-2026/`.
- En tancar l'ep. 4 (30/12): crònica i item a «Celebrada».

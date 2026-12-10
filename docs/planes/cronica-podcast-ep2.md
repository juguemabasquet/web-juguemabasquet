# Plan: tancar el pòdcast «Juguem al Temps» · Episodi 2 (26/11/2026)

Segueix el patró del tancament de l'episodi 1 (`docs/planes/cronica-podcast-ep1.md`, commits `1557ff2` i `8f1b5ad`). Convidada: Rebeca Cotano, capitana de l'equip femení de la Penya.

## Decisions

- L'entrevista es presenta com a feta per Juguem a Bàsquet, sense nomenar l'entrevistador.
- La crònica esmenta el ram de flors per a la Rebeca.
- Les fotos porten descripcions genèriques, sense noms de les persones.
- L'episodi ja està publicat, així que la pàgina surt directament amb els enllaços (sense la fase "Molt aviat a Spotify i YouTube").

## Canvis

1. **Pàgina de crònica** `events/podcast-juguem-al-temps-ep2-2026/index.html`, a partir de la de l'ep. 1: cartell ampliable, badge "Celebrada", títol "Episodi 2", data, Temps Mort (Maps), crònica, galeria amb lightbox i traduccions CA/EN/ES.
2. **Bloc "Escolta l'episodi"**: portada local `assets/events/podcast-ep2-youtube-portada.webp` (miniatura del vídeo `KS9ZrGAmKcs`) amb botó de play que obre youtube.com en una pestanya nova, i botons de Spotify (`0gszBGna5g77N9FG1wb4QL`) i YouTube. No s'incrusta res de YouTube.
3. **Fotos** a `assets/events/`, en `.webp` i totes en format ample a la galeria: `podcast-ep2-selfie-grup` (la primera), `podcast-ep2-conversa-public`, `podcast-ep2-conversa-microfon`, `podcast-ep2-foto-ram`.
4. **Inici (`index.html`)**: la targeta de l'ep. 2 passa a "Celebrada", es mou entre les celebrades per data i enllaça a la pàgina ("Escolta l'episodi →"); s'elimina el modal de l'ep. 2 (`podcast2-modal.js`, el seu HTML i els selectors `#podcast2-…` de `assets/css/styles.css`); el fallback estàtic del destacat del bento passa a l'ep. 3.

## Pendent

- Res, de moment. Si arriben més fotos o detalls de la conversa, es poden afegir a la galeria i a la crònica.

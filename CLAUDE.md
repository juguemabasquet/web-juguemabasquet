# Juguem a Bàsquet · web — índex per orientar-se

Web estàtica de l'associació (HTML + CSS + JS, sense framework), desplegada a Netlify. Formularis amb Netlify Forms.

## Com orientar-se

No llegeixis tots els documents. Busca el tema al mapa de sota i obre només el fitxer i l'apartat indicats. Per a la història d'un canvi, `git log --oneline --grep=<paraula>` sol ser el camí més curt.

## Mapa de temes

| Tema | On mirar |
|------|----------|
| Instal·lar, servidor local, flux de branques i PR | `README.md` |
| Estructura de fitxers | `README.md` § Estructura del projecte |
| Pàgines d'esdeveniment (crear-ne una) | `events/_template.html`; exemples a `events/<slug>/index.html` |
| Torneig 3x3: formulari d'inscripció | `events/_template-inscripcio-3x3.html` (instruccions a la capçalera) |
| Torneig 3x3 Carmelites 2026 (obertura i tancament) | PR #12 i PR #21 (commit `0902a6e`); `FUTURES_FEATURES.md` § 3 |
| Torneig 3x3 Can Dragó (ajornat; reobrir-lo amb data nova) | `docs/planes/torneig-3x3-nova-pista.md` § Ajornament |
| Tancar un esdeveniment (galeria + crònica) | `docs/planes/cronica-podcast-ep1.md`; `FUTURES_FEATURES.md` § 3 |
| Pòdcast «Juguem al Temps»: crònica de l'ep. 2 (Rebeca Cotano) | `docs/planes/cronica-podcast-ep2.md` |
| Portada (bento, destacat automàtic) | `docs/planes/evolucion-portada-bento.md` |
| Pòdcast: secció `#podcast`, timeline d'episodis, formulari «Vols participar?» i targeta 2×2 del bento | `docs/planes/seccio-podcast.md`; un episodi nou va al timeline de `#podcast`, no al d'Activitats |
| Mapa i inventari de pistes | `docs/planes/inventari-pistes.md`; dades a `assets/data/pistes.json` i `pistes-pendents.json` |
| Entrevistes (pàgina nova) | `entrevistes/_template.html` |
| Traduccions CA/EN/ES | `assets/js/i18n.js` (portada); les pàgines d'esdeveniment porten les seves claus dins el mateix HTML |
| Seguretat: resum públic de l'auditoria | `docs/auditoria-seguretat-2026-12.md` |
| Seguretat: com es va fer l'auditoria i les correccions | `docs/planes/auditoria-seguretat.md`, `docs/planes/correccions-seguretat.md`, `docs/planes/auditoria-seguretat-run2.md` |
| Seguretat: comprovacions a mà (Netlify, formularis, GitHub, domini) | `docs/seguretat-comprovacions-manuals.md` |
| Capçaleres HTTP (CSP, etc.) | `_headers` |

## Estat del projecte

- Feina en curs i pendent: els plans de `docs/planes/` (cada un té el seu apartat d'estat o de pendents).
- `FUTURES_FEATURES.md` recull idees antigues; els tres punts que hi ha ja es van fer al commit `0902a6e`.
- Seguretat pendent: `docs/auditoria-seguretat-2026-12.md` § Pendent.

## Convencions dels documents

- Documents en català (algun pla antic en castellà).
- Plans a `docs/planes/<tema>.md`; altres documents a `docs/`.
- Els plans comencen per objectiu o context, després decisions, canvis i estat o pendents. Les referències al codi van com a `fitxer:línia` o amb el hash del commit.
- Commits i PR en anglès; branques `feature/…`, `millora/…`, `docs/…`.

## Mantenir aquest índex

Quan es crea, es mou o s'amplia un document, actualitza el mapa de temes i, si cal, l'estat del projecte en el mateix canvi.

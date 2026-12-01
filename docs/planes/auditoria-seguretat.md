# Auditoria de seguretat amb `security-audit` (Cloudflare)

## Objectiu

Passar l'skill `security-audit` de Cloudflare (`~/TDI/proyectos/REPOS/GITHUB/skills/security-audit-skill`,
commit `c1c8a8c`) sobre aquest repo i obtenir un informe de vulnerabilitats verificades, sense tocar el codi.
Les correccions aniran en un pla i una PR a part, un cop revisat l'informe.

L'skill no depèn de Cloudflare: és una auditoria del codi font que fa servir subagents. Que la web estigui a
Netlify (amb DNS a Wix) no hi afecta.

## Decisions

- **Mode**: *full audit* (les sis fases: reconeixement → caça → validació → `findings.json` → verificació → informe).
- **Perfil**: `quick`. És un web estàtic petit (~200 fitxers, ~10k línies de codi propi), sense backend ni
  autenticació. Si l'informe deixa forats rellevants, es fa una segona passada `standard` (les passades se sumen).
- **Pressupost**: màxim **20 invocacions d'agent** (4 de reconeixement, ~8-10 caçadors, 1 crític, i la resta
  per a verificadors).
- **Directori de sortida**: `~/security-audit-skill/web-juguemabasquet/run-1`, fora del repo, que és el que
  l'skill fa per defecte. Al repo només hi arriba el resum final (vegeu el pas 5).
- **Versió revisada**: `534a055` (`main`). Queda fora de l'abast la carpeta `images/`, que no està versionada.
- **Res en viu**: l'skill prohibeix provar `juguemabasquet.org`. Tot el que depengui de Netlify (capçaleres,
  redireccions, formularis) es queda com a `needs_validation`.
- **No s'executa codi del repo**: no tenim un sandbox d'SO com el que demana l'skill. Les troballes que
  necessitin executar-se es queden com a `needs_validation`, amb un pla per validar-les.

## Superfície prevista

Orientativa. La fase de reconeixement és la que la fixa de debò.

| Zona | Fitxers | Fitxer complementari de l'skill |
|---|---|---|
| Injecció al DOM (`innerHTML`, traduccions, dades JSON) | `assets/js/i18n.js`, `map.js`, `botiga.js`, `bento-*.js`, modals | `CLIENT-SIDE.md` |
| Formularis i enviaments | `events/_template-inscripcio-3x3.html`, `form-minimap.js`, `index.html` | `CLIENT-SIDE.md`, `WEB-PROTOCOL-AND-AUTH.md` |
| Dependències externes sense SRI | Leaflet i markercluster des d'`unpkg.com` | `SUPPLY-CHAIN-AND-RELEASE.md` |
| Desplegament | no hi ha `netlify.toml` ni `_headers` al repo | `CLOUD-AND-DEPLOYMENT.md` |
| Dades publicades | `transparencia/`, `assets/documents/`, `assets/data/pistes.json` | `DATA-ISOLATION-AND-LIFECYCLE.md` |

## Passos

1. **Fer visible l'skill a Claude Code**. Ara mateix no està instal·lat. Opció recomanada: un enllaç simbòlic
   que segueixi el clon local:
   `ln -s ~/TDI/proyectos/REPOS/GITHUB/skills/security-audit-skill/skills/security-audit ~/.claude/skills/security-audit`
   Després cal reiniciar la sessió perquè el carregui.
   Alternativa: `npx skills add https://github.com/cloudflare/security-audit-skill --skill security-audit --global`.
2. **Comprovar els requisits**: Node per als validadors (`validate-findings.cjs`,
   `validate-coverage-ledger.cjs`) i passar-ne els tests (`node --test`).
3. **Llançar l'auditoria** des de l'arrel del repo, amb el perfil, el pressupost i el directori d'aquest pla:
   > fes una auditoria de seguretat d'aquest codebase, perfil quick, pressupost 20 agents,
   > sortida a ~/security-audit-skill/web-juguemabasquet/run-1
4. **Revisar l'informe** (`REPORT.md`, `FINDINGS-DETAIL.md`, `NEEDS-VALIDATION.md`) junts:
   - les `confirmed`, per prioritzar-les;
   - les `needs_validation` de Netlify, per comprovar-les a mà al panell de Netlify o amb les capçaleres de
     producció (això ho fem nosaltres; no forma part de l'auditoria).
5. **Deixar-ne constància al repo**: un resum a `docs/auditoria-seguretat-2026-12.md`, sense detalls explotables
   de les troballes que encara no estiguin arreglades.
6. **Pla de correccions** a `docs/planes/`, i després una branca i una PR, seguint el workflow del README.

## Estat (2026-12-01)

- **Fets**: passos 1-3. No ha calgut instal·lar l'skill: es va seguir el `SKILL.md` a mà. L'auditoria `quick` va
  acabar sencera, amb 11 dels 20 agents, i els dos validadors de l'skill passen.
  Els resultats són a `~/security-audit-skill/web-juguemabasquet/run-1/`: `REPORT.md`, `NEEDS-VALIDATION.md`,
  `findings.json` i `coverage-ledger.json`.
- **Resultat**:
  - Cap troballa `confirmed`. Sense sandbox no se'n pot confirmar cap.
  - **1 troballa a la botiga pendent de validar, prioritària.** Els detalls només són a `NEEDS-VALIDATION.md`,
    fora del repo, i no s'han de copiar aquí mentre no estigui arreglada.
  - 1 candidata rebutjada.
  - 15 notes d'enduriment: capçaleres i CSP, SRI de markercluster, `noopener`, `.gitignore`…
- **Passos 4-6**:
  - [x] Pas 4: troballa de la botiga reproduïda en local (navegador headless, sense xarxa) sobre `534a055`.
    Producció no té CSP ni `X-Frame-Options`, així que res no la mitigava.
  - [x] Pas 5: resum a [`../auditoria-seguretat-2026-12.md`](../auditoria-seguretat-2026-12.md).
  - [x] Pas 6: [`correccions-seguretat.md`](correccions-seguretat.md). PR #30 (botiga) i PR #31 (enduriment)
    fusionades i desplegades; capçaleres comprovades a producció l'1 de desembre de 2026.

## Riscos i limitacions

- **Cobertura parcial**: amb el perfil `quick`, l'informe s'ha de llegir com una primera passada.
- **Cost**: unes 20 invocacions de subagent consumeixen força tokens.
- **Defense-in-depth**: és probable que moltes coses de "bones pràctiques" (CSP, SRI) surtin com a
  `rejected` o com a notes d'enduriment i no com a vulnerabilitats. És el que l'skill fa expressament. Si les
  volem aplicar igualment, aniran al pla de correccions.

Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

# Revue du lot 3 : ci (branche ci/workflows, commit 84142be)

## Findings

1. Conformité au plan : complète. Les deux workflows portent Node 22, `permissions: contents: read`, `push` limité à main, `pull_request`, `workflow_dispatch`, `concurrency` et le cache npm (`cache-dependency-path` propre à chaque paquet). Aucun filtre `paths` ne subsiste. Les jobs s'appellent `backend` et `frontend`. `tsc --noEmit` passe après `hardhat compile`, un ordre nécessaire puisque `typechain-types` est généré. Le script `lint` est retiré : eslint ne figurait pas dans les devDependencies, et aucune référence ne reste hors de `docs/aidd/PLAN-RETENU.md`. Le diff se limite aux 4 fichiers de « Files to touch », rien hors périmètre. Le commit porte le trailer `Co-Authored-By: Claude Sonnet 5.5`.
2. Sûreté des workflows : conforme. L'événement est `pull_request` (pas `_target`). Aucune expression `${{ }}` dans un `run:` : seulement `github.workflow` et `github.ref`, dans la clé de concurrence. Jeton en lecture seule, aucun secret, aucune action tierce, checkout et setup-node épinglés en `@v4`. Durcissement facultatif, non bloquant : `persist-credentials: false` sur checkout, sinon le jeton (en lecture seule) reste dans `.git/config` pendant `npm ci`.
3. Non bloquant : `cancel-in-progress: true` vaut aussi pour main (groupe `…-refs/heads/main`). Deux fusions rapprochées, par exemple le revert d'urgence prévu par les règles de fusion, ou un `workflow_dispatch` sur main annulent le run main en cours. Le commit intermédiaire reste alors « cancelled », sans verdict propre. Le run suivant teste un sur-ensemble. Option : `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`.
4. Non bloquant : la suppression des `paths` est requise, pas seulement tolérée. Un check requis filtré resterait en attente au lot 11, et la PR de doc du lot 4 n'aurait aucune CI. Coût : toute PR, Dependabot comprises, lance les deux jobs (environ 30 s et 1 min 40 d'après `gh run list`). Le doublon push et pull_request constaté sur `fix/security` disparaît.
5. Non bloquant : l'import change la source des adresses, pas seulement le chemin. `frontend/constants/mocks.sepolia.ts` n'a jamais été suivi par git : c'était la sortie de `1-deploy.mocks.sepolia.ts`. Le script 2 lisait donc les mocks que le script 1 venait de déployer ; il lit désormais les adresses commitées en 2025. Les trois noms et les types (chaînes) sont identiques, et seul `mUSDC` est utilisé. Le reste du script est inchangé (trésorerie `0x88FF…` codée en dur, écriture de `vault.sepolia.ts`). C'est cohérent avec le lot 7, qui réutilise le registre et l'oracle existants. Deux points pour le lot 7. D'abord, le script s'exécute désormais sans le script 1, avec la trésorerie exposée : ne pas le lancer avant sa réécriture. Ensuite, le `tsc` du backend dépend maintenant de `frontend/constants/index.ts`, et un import `@/` ajouté dans ce fichier le casserait.
6. Affirmations non prouvées à ce stade : « Node 22 dans les journaux » et « une seule exécution par job » (PLAN, Tests / Checks) ne se vérifient qu'après le push. Alice doit les contrôler sur la PR avant de fusionner. Mineur : `node-version: 22` suit la dernière 22.x, et le README annonce encore « Node.js 18+ » (sujet du lot 10).

## Test evidence

Worktree détaché sur 84142be : installation neuve, sans `node_modules`, `typechain-types` ni `.env`. Node v24.13.1 et npm 11.8.0 en local, faute de Node 22 (écart consigné). Hardhat n'émet aucun avertissement sur la version de Node.
- Backend, dans l'ordre de la CI : `npm ci` rc 0 ; `npx hardhat compile` rc 0 (31 fichiers Solidity, 92 typings) ; `npx tsc --noEmit` rc 0, sortie vide ; `npx hardhat test` rc 0, « 92 passing » ; `npx prettier --check .` rc 0, « All matched files use Prettier code style! ».
- Preuve négative : avec la version main du script, `npx tsc --noEmit` rend rc 2 et `TS2307 Cannot find module '../../frontend/constants/mocks.sepolia'`. La nouvelle étape attrape donc bien la casse. Le fichier a été restauré ensuite.
- Frontend : `npm ci` rc 0 ; `npx prettier --check .` rc 0 ; `npm run build` rc 0 (Next.js 15.5.29, 9 pages statiques, aucun avertissement).
- YAML : js-yaml parse les deux fichiers (rc 0). On y lit : `on` = push.branches [main], pull_request, workflow_dispatch ; `permissions.contents` = read ; `concurrency` présent ; jobs [backend] et [frontend] ; setup-node {22, npm, `<paquet>/package-lock.json`}. `npx prettier --check ../.github/workflows` rc 0.
- Gate de secrets du plan (`git grep -lE`) sur ci/workflows : 0 fichier. La branche est absente de origin (`ls-remote` vide), et main = origin/main = 395fc7c.

## Verdict

**Verdict**: APPROVE

Tous les points du plan sont présents et vérifiés localement : aucun écart bloquant, aucun secret, rien hors périmètre. Les constats 3 à 6 sont des recommandations ou des contrôles à faire sur la PR.

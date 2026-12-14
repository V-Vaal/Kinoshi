Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

Lot 13, `chore(deps)` : suivi Dependabot. Branche `chore/dependabot-suivi`, commit d29d41d, tour 1. Quatre fichiers, +7/-6.

## Findings

**Bloquant (1) : il porte sur l'exactitude de la trace publique, pas sur un gain de sécurité.** Deux phrases sont fausses : « le seul correctif compatible restant » (PLAN, Goal) et « non corrigeable sans version majeure » (message de commit).
- La #34 porte deux mises à jour : lodash 4.18.1, et `diff` 5.2.0 vers 5.2.2. La copie `node_modules/diff` 5.2.0 est dans la plage de GHSA-73rr-hh4g-fpgx (>=5.0.0 <5.2.2), et mocha la déclare en `^5.2.0`. Sur une copie du lockfile de la branche, `npx npm@10 update diff --package-lock-only` ne change que cette entrée, sans override. `npm audit fix` sans `--force` fait de même, et passe en plus hardhat-chai-matchers de 2.0.9 à 2.1.2, qui ne porte aucune alerte GitHub.
- Ce bump ne fermerait aucune alerte : la #295 reste ouverte à cause de la copie `diff` 7.0.0 du mocha de hardhat (`^7.0.0`), corrigée seulement en 8.0.3. L'ERESOLVE de la #34 est réel, et le décompte des alertes du plan tient.

**Remède, au choix de l'exécutant.**
- (a) Appliquer le bump. Dans backend/, lancer `npx --yes npm@10 update diff --package-lock-only`, relancer les contrôles du back, puis le mentionner dans le PLAN et dans le message de squash.
- (b) Ne pas l'appliquer, et remplacer mot pour mot les phrases suivantes. Goal du PLAN : « appliquer un seul correctif, lodash du backend par override ; les autres alertes n'ont pas de correctif, ou exigent une version majeure ou un override que ce lot exclut ». Message de squash : « Les autres PR Dependabot ouvertes sont déjà appliquées sur main ou exigent une version majeure ; seule la partie diff de la #34 (5.2.0 vers 5.2.2) serait applicable, sans fermer d'alerte. » Commentaire de fermeture de la #34 : « lodash est appliqué par override au lot 13. hardhat-ignition 3 exige Hardhat 3 (ERESOLVE en CI). diff 5.2.0 vers 5.2.2 est possible dans la plage, mais l'alerte #295 resterait ouverte : la copie 7.0.0 sous le mocha de hardhat (^7.0.0) n'est corrigée qu'en 8.0.3. »

**Conforme au plan.**
- Diff : l'override `lodash: ^4.18.1` est le seul ajout à `backend/package.json`, et le plancher de wagmi passe de `^2.15.6` à `^2.19.5`. Dans les lockfiles, seules changent l'entrée `node_modules/lodash` (back) et la plage wagmi de la racine (front). Hors de ces deux points, les dictionnaires `packages` de main et de la branche sont identiques entrée par entrée : le front résout exactement l'arbre de main.
- Le lockfile front de main contenait déjà wagmi 2.19.5, @metamask/sdk 0.33.1 et @metamask/sdk-communication-layer 0.33.1.
- lodash 4.18.1 : publiée le 01/04/2026, `latest`, non dépréciée, et le sha512 du lockfile est celui du registre. Elle doit fermer les alertes #13 (moyenne, corrigée en 4.17.23) et #46 (haute, corrigée en 4.18.0). `npm@10 ls lodash --all` sort en 0 avec une seule copie, 4.18.1, marquée « overridden » sous ignition-core, qui épingle `4.17.21` en exact. Le dépôt n'a aucun module ignition. Les listes de fichiers de 4.17.21 et 4.18.1 ne diffèrent que par le retrait de `flake.nix`, `flake.lock` et `release.md`. Les contenus n'ont pas été comparés : 4.18 modifie du code (correctifs de `_.template` et `_.unset`).
- PR de bot : les versions cibles de #15 à #18, #21, #22, #26 à #28, #29 et #30 sont toutes dans le lockfile de main. Pour #34, la CI confirme l'ERESOLVE : hardhat-ignition 3.1.11 exige hardhat-verify ^3, la racine a 2.1.4.

**Non bloquants.**
- #33 ne touche pas que postcss : Dependabot y passe next en 16.5.1 et wagmi en ^3.7.12. Sa CI frontend échoue en ERESOLVE (rainbowkit 2.2.11 exige wagmi ^2.9.0), et ses previews Vercel aussi. Le dire en la fermant. next 15.5.29 épingle bien postcss en `8.4.31`.
- #31 (Next 16) a sa CI et ses previews vertes sur sa base. Sa fermeture est un choix de périmètre, et c'est la seule voie, dans le périmètre du plan (qui exclut l'override de postcss), pour les 4 alertes postcss, dont 2 hautes. Le relevé des alertes doit le présenter ainsi, et non comme « non corrigeable ». Même remarque pour ws du front (2 hautes) : la copie 8.18.0, épinglée en exact par des copies imbriquées de viem, relèverait d'un override dans la majeure 8, comme lodash (non testé).
- Autorisation. Le prompt de lancement, le plan et le HANDOFF n'autorisent que la fermeture des #9 à #14, et le HANDOFF (lot 6) classe #15 et la suite « hors autorisation ». Le critère de fin « Aucune PR Dependabot ouverte » va dans le sens du lot, mais ne vaut pas autorisation. Il faut l'obtenir et la noter avant l'étape 4.
- Aucune autre alerte n'a de correctif dans la plage de ses parents, vérifié copie par copie contre les plages des GHSA. Côté front, `npm audit fix` sans `--force` ne corrige aucune copie signalée. Attendu après fusion : 26 alertes ouvertes, dont 8 hautes.
- Aucun secret : le diff ne contient que des versions et des empreintes, et le gate de secrets est vide.

## Test evidence
Toutes les vérifications ont tourné sur un instantané propre (`git archive d29d41d`, identique à l'arbre du commit, sans `.env`), sous Node 24.13.1 et npm 10.9.11. Le passage en Node 22 sera confirmé par la CI après le push.
- Back : `npm@10 ci` : 0. `hardhat compile` : 34 fichiers. `tsc --noEmit` : 0. `hardhat test` : « 105 passing ». `hardhat coverage` : « All files 100 | 82.26 | 100 | 100 ». prettier 2.8.8 : « All matched files use Prettier code style! », une fois écarté `coverage.json` (généré par la couverture et absent de `.prettierignore`, défaut antérieur au lot).
- Front : `npm@10 ci` : 0 (installe wagmi 2.19.5, @metamask/sdk 0.33.1, sdk-communication-layer 0.33.1, next 15.5.29). Prettier OK. Lint : 0 erreur, 30 avertissements. `tsc --noEmit` : 0. Build : 0, 6 routes.
- E2E (`npm run test:e2e`) : « 1 passed (38.6s) » au premier essai. Les ports 8545 et 3100 sont libérés ensuite.
- `npm@10 install --package-lock-only` sur la branche : lockfiles back et front identiques octet pour octet.
- `gh pr checks` : CI verte sur #15 à #28 et sur #31 ; #29 et #30 rouges (« Missing: zod@3.25.76 from lock file ») ; #33 en ERESOLVE (wagmi 3), #34 en ERESOLVE (hardhat-verify).

## Verdict
**Verdict**: CHANGES_REQUESTED

Un seul bloquant : deux phrases de la trace (« le seul correctif compatible restant », « non corrigeable sans version majeure ») sont fausses à cause de `diff` dans la #34. Le code du lot est sain et tous les contrôles passent. Le remède (a) ou (b) suffit pour un APPROVE.

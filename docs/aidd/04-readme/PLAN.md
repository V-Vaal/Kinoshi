# Plan lot 4 : docs, retirer les affirmations fausses du README

## Goal
Que le README ne dise plus rien de faux : le dépôt peut être lu à tout moment, et la réécriture complète n'arrive qu'au lot 10.

## Scope
- README.md : retirer « TDD », remplacer « Couverture de code > 90% » par les chiffres mesurés, remplacer « Code review obligatoire » par deux lignes sur l'expérience AIDD-Flow avec un lien vers `docs/aidd/`, retirer « Mainnet prévu », remplacer la section Contribution passe-partout et la section Licence sans fichier.

## Out-of-scope
- Réécriture complète du README, fusion des README.sepolia.md, SECURITY.md (lot 10). Les autres affirmations non vérifiées (NatSpec, versioning, protections) seront traitées par la réécriture du lot 10.

## Files to touch
- `README.md`.

## Steps
1. Éditer les cinq passages. 2. Vérifier les chiffres de couverture sur main (hardhat coverage). 3. Revue indépendante, PR, CI et preview.

## Tests / Checks
- `npx hardhat coverage` sur main : 92 tests, 100 % des lignes, 80,33 % des branches (les chiffres écrits dans le README).
- Le lien `docs/aidd/` existe. CI `backend` et `frontend` verts (une PR de documentation déclenche bien la CI depuis le lot 3).

## Rollback
`git revert` du squash.

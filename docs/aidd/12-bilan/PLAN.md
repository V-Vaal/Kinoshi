# Plan lot 12 : bilan de l'expérience (docs/aidd/BILAN.md)

## Goal
Un bilan factuel de l'expérience AIDD-Flow, dont chaque affirmation se vérifie dans les PR, les REVIEW archivés ou sur GitHub et Sepolia, sans enjoliver.

## Scope
- `docs/aidd/BILAN.md` : lots fusionnés avec leur PR, mesures (tests, couverture, alertes), revue indépendante (refus par lot et défauts attrapés, erreurs des revues elles-mêmes), règles d'arrêt déclenchées, retours arrière et incidents, interventions humaines, ce qui n'est pas fait, limites de l'expérience énoncées comme hypothèses, état de fin de chantier.
- Construit à partir du journal d'exécution, des REVIEW archivés et de l'état de GitHub relevé en fin de chantier (PR ouvertes, alertes, exécutions de CI).

## Out-of-scope
Protection de `main` (dernière action du chantier, après la fusion de ce lot), toute modification de code, traitement des PR Dependabot ouvertes.

## Files to touch
`docs/aidd/BILAN.md`.

## Steps
1. Relever l'état de GitHub : PR ouvertes, alertes par gravité, CI de `main`, exécutions Dependabot ; rejouer l'E2E contre `main` ; gate de secrets.
2. Rédiger le bilan, retirer toute phrase qui ne se vérifie pas.
3. Revue indépendante sur un seul critère : tout ce qui est affirmé se vérifie.

## Tests / Checks
- Chaque chiffre et chaque fait du bilan est recoupé avec `gh`, `git log` et les REVIEW ; gate de secrets à 0 ; aucun tiret cadratin.

## Rollback
`git revert` du squash.

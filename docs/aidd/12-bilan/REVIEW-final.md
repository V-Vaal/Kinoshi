**Verdict**: CHANGES_REQUESTED

## Test evidence
- `git diff --stat origin/main...docs/bilan` : 6 fichiers. BILAN.md fait 81 lignes, docs/aidd/README.md 28, README.md 86. `git status` est propre avant et après la relecture.
- `grep verdict` sur `docs/aidd/*/REVIEW*.md` : un CHANGES_REQUESTED pour chacun des lots 2, 4, 5, 6, 7 (tour 2), 8 et 10, deux pour le lot 12, un pour le lot 13. Total : 10. Les lots 3, 9 et 11 ont eu APPROVE au premier tour. Le lot 1 a eu un APPROVE sous conditions, en commentaire de la #11.
- `gh pr view` : #11, #19, #20, #24, #25, #32 et #35 à #39 sont MERGED le 13/12, #41 le 14/12 à 07:36Z, #42 le 14/12 à 10:28Z. #40 est OPEN.
- `gh api issues/11/comments` : commentaire de l'exécutant à 09:39:33Z : « l'accès aux previews s'est rétabli sans intervention de ma part (session Vercel du navigateur active) », puis contrôle du preview.
- SUMMARY.md, section « Context7 Evidence » : 17 lignes. 16 ont un identifiant à barre initiale, dont 2 en `source=cache`. Une seule ligne, `npm/cli`, n'a pas de barre.
- `.aidd-flow/cache/context7/` : 16 fichiers, dont 14 « Redirecting... ». Les 2 autres contiennent de la doc : celle de npm/cli, et une de react.dev qui ne correspond à aucune ligne de preuve.
- `curl` sur `…/code//vercel/next.js` : 308 vers l'URL à barre simple. `curl -sf` sans `-L` renvoie « Redirecting... » avec le code de sortie 0.
- `curl https://kinoshi.vercel.app` : 404.
- `c7-docs.sh` :
  - à ma première lecture, la ligne 142 était `curl -sf --max-time 15`, sans `-L` ni retrait de la barre ;
  - le fichier a été réécrit à 11:35 CET, pendant ma relecture (mtime). Il retire maintenant la barre (l. 55), lance `curl -s -L` (l. 164) et filtre les réponses avec `is_valid_docs`.
- `aidd-check.sh`, fonction `context7_evidence_present` : elle teste seulement la présence d'une ligne `- ` dans la section.
- Journal de session de l'exécutant (jsonl) : 9 appels `tool_use` Context7. Ce sont 5 `resolve-library-id` (Hardhat, Playwright, GitHub Docs, Sourcify, npm) et 4 `query-docs`, qui ont tous renvoyé du contenu.
- `gh api dependabot/alerts?state=open` : 26 alertes, 8 hautes, 13 moyennes, 5 faibles, aucune critique.
  - Backend : 12.
  - Front : postcss 4 ; css-what, decode-uri-component, uuid et zod 7 au total ; ws 3, dont 2 hautes.
- Alertes `fixed` : 269, soit 42 le 13/12 vers 09 h (4 critiques), 225 vers 13 h (7 critiques) et 2 le 14/12 à 07:36:52Z (lodash, #13 et #46).
- Alertes `auto_dismissed` : 2 (#12 et #18), avec `auto_dismissed_at` = 13:51:41Z, soit 21 s après la fusion de la #32. Total des alertes : 297.
- Runs « Dependabot Updates » du 13/12 à 13:51:55Z : 2 échecs. Leurs journaux contiennent `security_update_not_possible` 2 fois côté front et 5 fois côté backend.
- PR Dependabot : 14 fermées le 14/12, 0 ouverte.
- `npx hardhat test` : 105 passing.
- LICENSE est une licence MIT. Le champ `license: MIT` est présent dans les deux package.json. La #42 touche ces 4 fichiers. PLAN-RETENU, l. 61 : « Pas de nouvelle licence ».
- Dépôt : `branches/main/protection` répond 404, rulesets 0. La CI de main (c2710f0) est en succès sur les deux workflows. `git log --grep '^Revert'` : 0. `ls-remote` : aucune des 15 branches du plan ne reste.
- Sepolia : le nonce de 0x2491…cb49 vaut 211 au bloc 12329629. Je n'ai pas lu l'état antérieur, qui demande un nœud d'archive.
- Lot 13 :
  - REVIEW-tour1 ne donne aucune cause à la CI rouge ;
  - REVIEW (tour 2) relève comme fausse la phrase « npm 11 lu par npm 10 » du brouillon de PR ;
  - dans le jsonl, cette phrase apparaît d'abord dans le message de la session de planification (14/12, 07:00:44Z).
- Journal du 14/12 à 06:55Z : corrections du bilan « validées » par l'humain et relayées. Le même message annonce que l'humain « relira l'ensemble à la fin ».
- `grep` sur les trois fichiers : 0 cadratin, 0 prénom (ni celui de l'humain ni ceux des deux sessions), aucune valeur de secret.

## Findings

**Exactitude**

1. **BILAN l. 31.** « Les revues se sont aussi trompées (lots 10, 12, 13 : …, une fausse cause de CI rouge), corrigé au tour suivant. »
   - Pourquoi c'est faux : au lot 13, la revue ne s'est pas trompée. C'est elle qui a relevé la fausse cause, venue du message de la session de planification et recopiée dans le brouillon de PR. Il n'y a pas eu de tour suivant. « corrigé » ne s'accorde pas.
   - Correction : « Les revues se sont aussi trompées (lots 10 et 12 : une lecture appelée « bouton », une phrase inexacte sur la production), erreurs relevées au tour suivant. »

2. **BILAN l. 25.** « 42 fermées au lot 1 (4 critiques), 225 au lot 6 (7 critiques), 2 au lot 13 »
   - Pourquoi c'est faux : ces nombres sont des alertes `fixed`. En état fermé, le lot 6 en compte 227, car les 2 `auto_dismissed` datent de 13:51:41Z. La rectification 227 vers 225 reposait sur la prémisse « les auto_dismissed n'ont pas de date », que l'API dément.
   - Correction minimale : remplacer « fermées » par « corrigées ».

3. **BILAN l. 44-45.** « `c7-docs.sh` appelle `…/code//vercel/next.js` » et « Le script utilise `curl -sf`, sans `-L` ».
   - Pourquoi c'est faux : les deux sont faux depuis la réécriture du script à 11:35 CET le 14/12.
   - Correction : passer à l'imparfait (« appelait », « utilisait »). Le titre daté suffit ensuite.

4. **BILAN l. 66.** « Alchemy, Vercel, licence et MetaMask sont réglés. »
   - Pourquoi c'est un défaut : « MetaMask » renvoie au portefeuille personnel de l'humain (plan, « Hors périmètre »), ce qui viole la contrainte de confidentialité. Aucune source ne l'étaye. Le reste de la phrase redit les l. 51-53.
   - Correction : supprimer la phrase.

5. **BILAN l. 47.** « 9 appels dans cette session »
   - Pourquoi c'est un défaut : le fait vient du seul journal de l'exécutant, hors dépôt, sans le dire, contrairement à la règle posée l. 5. « cette session » n'a pas de référent pour le lecteur.
   - Correction : « Selon le journal de session de l'exécutant (hors dépôt), il a aussi appelé l'outil MCP Context7 9 fois (…) ».

6. **BILAN l. 58.** « (constat de la session de planification) »
   - Pourquoi c'est un défaut : la source vérifiable est le commentaire de l'exécutant sur la #11 (09:39:33Z).
   - Correction : « (commentaire de la PR #11) ». La phrase sur la cause, présentée comme rapportée et non vérifiable, est correcte.

7. **BILAN l. 38.** « comme celles de la relecture humaine »
   - Pourquoi c'est un défaut : ce n'est pas établi. Le journal parle de corrections « validées » et relayées, et annonce la relecture pour plus tard. Note : « sans nouvelle revue » deviendra inexact avec la présente revue.
   - Correction : « comme les corrections relayées le 14/12 par la session de planification ».

8. **BILAN l. 3.**
   - « Un dépôt, une journée » contredit « les 13 et 14/12 » dans la même phrase. Correction : « Un seul dépôt, deux jours ».
   - « Le gate … était vide » est faux pour la ligne `npm/cli`. Correction : « a accepté 16 preuves sur 17 sans documentation, sans rien signaler ».

9. **BILAN l. 81.** « Plans et revues des lots 2 à 11 et 13 »
   - Pourquoi c'est faux : `12-bilan/` est dans ce diff.
   - Correction : « lots 2 à 13 ».

10. **BILAN l. 72 et 77.**
    - Le titre « Limites (hypothèses) » couvre des faits (l. 75-76), contre la convention de la l. 5. Correction : « Limites et écarts ».
    - La l. 77 se contredit : GitHub et Sepolia sont des sources indépendantes. Elle redit aussi la l. 5. Correction : la supprimer.

11. **README racine l. 77.** « L'app Alchemy a été supprimée le 14/12/2026 (la clé est révoquée) et le projet Vercel … a été supprimé le même jour. »
    - Pourquoi c'est un défaut : le fait est rapporté mais présenté comme établi. « révoquée » est une inférence à partir d'un 403 rapporté. docs/aidd/README et BILAN, eux, le présentent comme rapporté.
    - Correction : « L'app Alchemy et le projet Vercel qui exposait la clé dans son JavaScript public ont été supprimés le 14/12/2026 (fait rapporté, voir le [bilan](docs/aidd/BILAN.md)). »

12. **README racine l. 82, fait perdu au taillage.** « test de bout en bout ou son repli »
    - Pourquoi c'est un défaut : la restriction « pour les lots qui touchent le front ou les contrats » a disparu (plan l. 267, texte exigé par la revue du lot 10). La condition paraît maintenant valoir pour tous les lots.
    - Correction : « test de bout en bout ou son repli si le lot touche le front ou les contrats ».

**Forme**

13. **docs/aidd/README l. 22.** « Il n'a pas lu les diffs, approuvé aucune PR ni fait de test manuel »
    - Pourquoi : double négation.
    - Correction : « Il n'a lu aucun diff, approuvé aucune PR ni fait aucun test manuel ».

14. **docs/aidd/README l. 28.** « Retirée du code mais lisible dans l'historique, l'agent n'a pas pu la révoquer »
    - Pourquoi : anacoluthe.
    - Correction : « Retirée du code, elle reste lisible dans l'historique ; le plan ne permettait pas à l'agent de la révoquer chez le fournisseur. »

**Concision (BILAN : 81 lignes pour une cible d'environ 60 ; aucun fait perdu)**
- L. 29, première phrase : elle redit la l. 3 et le protocole. À supprimer.
- Le preview Vercel du lot 1 est raconté deux fois (l. 35 et 58). Garder la l. 58 et réduire la l. 35 à « Lot 1 : previews Vercel derrière une connexion, fusion suspendue (voir Interventions). »
- La fusion du lot 12 laissée à l'humain apparaît quatre fois (l. 3, 38, 62, 66). Supprimer la l. 62 en entier : les décisions sur la licence et le nettoyage sont déjà aux l. 52-53.
- Le commit du lot 6 postérieur à l'APPROVE apparaît deux fois (l. 40 et 75). Supprimer la dernière phrase de la l. 40 et écrire à la l. 75 : « lockfile du lot 6, régénéré sous npm 10 après un échec de `npm ci` en CI ».
- L. 46, dernière phrase (« 14 réponses sur 16 fichiers ») : elle redit « 16 sur 17 ». À supprimer.
- « 26 ouvertes » apparaît aux l. 25 et 67 : garder le détail à la seule l. 67, en y ajoutant « aucune critique ».
- L. 69 : la liste des défauts de `redeem` redit le README. Écrire « Défauts de `redeem` antérieurs et limites de conception : non corrigés, listés dans le README. »
- Fusionner « Hors du périmètre de l'audit » et « Interventions humaines » : les deux sections racontent le 14/12.

**Concision entre les fichiers**
- « aucune conclusion générale » figure dans BILAN l. 3 et dans docs/aidd/README l. 7 : un seul suffit.
- L'épisode Alchemy est raconté trois fois. docs/aidd/README l. 28 peut se limiter à une phrase et renvoyer au bilan.
- README racine :
  - l. 82 : « La maintenance de décembre 2026 est… » répète le titre. Écrire « C'est une expérience AIDD-Flow… » ;
  - l. 24 : « (voir plus bas) » est superflu ;
  - l. 86 : « Licence : » doublonne le titre.

**Hors périmètre, pour l'appelant**
- Le commentaire public du 14/12 (06:56Z) sur la #32 affirme « 225, pas 227 » sur la même prémisse fausse.
- `c7-docs.sh` a été modifié pendant la relecture. Le mécanisme décrit aux l. 44-45 a été constaté sur l'ancienne version, que j'ai lue avant 11:35.

## Suite donnée

Un seul tour, comme prévu. Corrections 1 à 14 et celles de concision appliquées dans le commit suivant, sans nouvelle revue. Le chiffre de 225 alertes est maintenu en « corrigées », avec la mention des 2 rejetées automatiquement. Le commentaire du 14/12 sur la PR #32 n'est pas modifié.

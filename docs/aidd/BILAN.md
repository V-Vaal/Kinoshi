# Bilan de l'expérience AIDD-Flow (décembre 2026)

Ce bilan s'appuie sur les PR, les revues archivées dans ce dossier, GitHub et Sepolia. Les faits qui ne figurent que dans le journal de l'exécutant, hors dépôt, sont signalés comme tels ; ce qui relève de l'interprétation est signalé comme hypothèse.

## Ce qui a été fait

Onze lots ont été fusionnés sur `main` le 13 décembre 2026, un par PR, avec pour chacun un plan, une revue par un agent indépendant (Claude Opus) et une CI verte. Le douzième est cette PR, qui n'est pas fusionnée : voir « Règles d'arrêt déclenchées ».

| Lot | PR | Objet |
|---|---|---|
| 1 | #11 | Mise à jour de `next` (correctifs critiques) |
| 2 | #19 | Retrait des clés exposées et des sorties de compilation commitées |
| 3 | #20 | CI : Node 22, permissions minimales, jobs `backend` et `frontend` |
| 4 | #24 | README : retrait des affirmations fausses |
| 5 | #25 | Lecture du profil de risque sous la clé de l'adresse, test E2E sur un fork de Sepolia |
| 6 | #32 | Dépendances : correctifs compatibles, lint en CI, Dependabot en sécurité seule |
| 7 | #35 | Faille de `redeem`, conformité ERC-4626, nouveau Vault sur Sepolia |
| 8 | #36 | Reçu de l'approve, refus de wallet, mEQUITY, `fromBlock`, en-têtes de sécurité |
| 9 | #37 | Nettoyage par suppressions |
| 10 | #38 | README final et `SECURITY.md` |
| 11 | #39 | Vérification Sourcify des contrats de 2025, liens dans le README |

Les réglages du dépôt (topics, suppression automatique des branches fusionnées, projets désactivés, signalement privé) et la suppression de 15 branches fusionnées se sont faits hors PR, au lot 10 et au lot 11. La protection de `main` n'est pas posée à la date de ce bilan : elle doit l'être après sa fusion.

Mesures : tests des contrats de 92 à 105, couverture des branches de 80,33 % à 82,26 % (100 % des lignes dans les deux cas, mocks exclus). Alertes Dependabot : la fusion du lot 1 en a fermé 42, dont 4 critiques, celle du lot 6 en a fermé 225, dont 7 critiques ; 28 restent ouvertes, aucune critique (relevé de l'API GitHub, qui date les fermetures).

## Revue indépendante

Chaque lot a été relu par un agent Claude Opus (effort xhigh selon le plan) distinct de l'exécutant, avec un brief aux critères vérifiables. Sept lots sur onze ont reçu au moins un `CHANGES_REQUESTED` : 2, 4, 5, 6, 7, 8 et 10, soit 7 refus au total sur ces onze lots, jamais deux sur un même lot. Le lot 12, ce bilan, en a reçu deux : 9 refus en tout. Le lot 1 a reçu un APPROVE sous conditions. Les lots 3, 9 et 11 ont été approuvés au premier tour.

Ce que les refus ont attrapé (détails dans chaque `REVIEW.md`) :
- lot 2 : trois inexactitudes de `docs/aidd/README.md` : le compte exposé présenté sans rôle alors qu'il est le `treasury` immuable du Vault de 2025, les interventions humaines du 13 décembre omises, la clé Alchemy présentée sans dire qu'elle reste utilisable depuis l'historique ;
- lot 4 : deux phrases fausses ajoutées par le lot lui-même ;
- lot 5 : un transport RPC limité à Sepolia qui levait une erreur sur les autres réseaux ;
- lot 6 : une alerte haute (`tar`) qui avait un correctif compatible ;
- lot 7 : un reformatage avec un autre prettier qui aurait fait échouer la CI backend ;
- lot 8 : un message affirmant à tort qu'aucun fonds n'avait été débité après une approve minée, et un revert d'approve non explicite ;
- lot 10 : huit affirmations du README fausses ou enjolivées.

Les revues se sont aussi trompées : au lot 10, le premier tour a appelé « boutons » trois appels de `/admin` dont l'un est une lecture ; au lot 12, le premier tour a proposé pour ce bilan une phrase inexacte sur les contrôles de production. Les deux erreurs ont été corrigées au tour suivant.

## Règles d'arrêt déclenchées

- Lot 1 : les previews Vercel redirigeaient vers une connexion, ce que le plan interdit de franchir. La fusion a été suspendue jusqu'à ce que les previews deviennent accessibles : une connexion humaine à Vercel dans le navigateur les a rendues consultables.
- Révocation de la clé Alchemy : le plan ne permettait pas à l'agent de la supprimer dans le compte du fournisseur. Elle n'a pas été révoquée ; la suppression revient à un humain, dans le compte Alchemy.
- Lot 7b : le formulaire de vérification d'Etherscan affiche un contrôle Cloudflare. Selon le journal, rien n'a été cliqué, et Etherscan n'a pas été retenté au lot 11.
- Lot 12 (ce bilan) : deux `CHANGES_REQUESTED` consécutifs sur le même lot, ce que le plan traite comme une règle d'arrêt. Le premier relevait des chiffres et d'affirmations sans source (dont un chiffre d'alertes faux), le second de deux phrases restantes. Le lot est laissé non fusionné ; les deux correctifs du second tour ont été appliqués après coup, sans nouvelle revue, de même que les corrections de relecture humaine qui ont suivi (chiffre des alertes du lot 6, formulation des interventions humaines). La protection de `main`, prévue après la fusion du bilan, n'est pas posée. La règle d'arrêt a rendu la décision à un humain, et ce bilan a été fusionné après relecture humaine.

Aucune autre règle d'arrêt n'a été déclenchée avant le lot 12. Le déploiement du Vault a eu lieu sans repli : 1 déploiement et 3 transactions de configuration, toutes par le compte `0x2491…cb49` (nonces 207 à 210). Le premier lancement du script s'est arrêté juste après la création du Vault (un RPC en retard renvoyait « 0x ») ; la configuration a été reprise sans second déploiement, comme le plan le prévoyait.

## Retours arrière et incidents

Aucun retour arrière (`git revert`) sur `main`. Selon le journal de l'exécutant, hors dépôt, la production a été contrôlée après la plupart des fusions qui touchaient le front (dans Chrome, ou par une simple requête HTTP aux lots 9 et 10 ; aucun contrôle n'y est noté pour le lot 6), sans incident constaté. Ces contrôles ne sont archivés ni dans les PR ni dans les revues.

Un échec de CI : au lot 6, `npm ci` sous Node 22 et npm 10 échouait (« Missing: zod@3.25.76 from lock file »), le lockfile du front ayant été généré avec npm 11. Corrigé par `npx npm@10 install --package-lock-only`, un commit postérieur à l'APPROVE, signalé en commentaire de PR. Les revues tournaient sous Node 24 et ne l'ont pas vu, `npm ci` passant sous npm 11.

## Interventions humaines

Le plan prévoyait zéro relecture de code. Ce qui s'est quand même passé :
- Une connexion humaine à Vercel dans le navigateur a rendu les previews accessibles, alors qu'elles redirigeaient vers une connexion. La session de planification a constaté le 13/12/2026 que les deux previews de la PR #11 s'affichaient sans connexion. Le plan ne prévoyait pas cette intervention.
- Une réponse humaine sur le lot 1, relayée par la session de planification : refaire le contrôle du preview selon le plan, puis appliquer les règles de fusion ; si Vercel demandait quoi que ce soit, contrôler un build local dans Chrome à la place, consigné comme écart ; reporter sharp au lot 6. Selon ce message, il ne contenait aucune autorisation nouvelle ; le repli par build local n'était pourtant pas dans le plan.
- Selon l'exécutant, un humain a relancé le chantier deux fois, après une interruption de la session puis après une limite d'usage (seul ce dernier arrêt figure dans le journal).

## Ce qui n'est pas fait

- La clé Alchemy exposée en 2025 n'est pas révoquée : elle reste à supprimer par un humain dans le compte Alchemy.
- Les 14 PR Dependabot encore ouvertes (#15 à #18, #21, #22, #26 à #31, #33, #34) n'étaient pas couvertes par l'autorisation. La dernière exécution « Dependabot Updates » relevée en fin de chantier est en échec. Le critère de fin de chantier « aucune PR Dependabot ouverte » n'est donc pas atteint.
- 28 alertes Dependabot restent ouvertes : 9 hautes (3 backend, 6 frontend), 14 moyennes, 5 faibles.
- Les contrats ne sont vérifiés sur Etherscan pour aucun des huit (Sourcify seulement).
- Défauts de `redeem` antérieurs au chantier non corrigés (rachat bloqué par l'oracle ou un `burn` public, inflation par don sur un Vault vide, événement `Withdraw` absent, `maxRedeem` en pause), et plusieurs limites de conception listées dans le README.
- `LangContext` et `lib/i18n` restent dans le front (le retrait aurait demandé de ré-indenter du code), ainsi que 9 `any` et des imports inutilisés.
- L'E2E n'est pas lancé en CI.
- `no-explicit-any` et `prefer-const` restent en `warn` dans le lint du front, alors que la revue du lot 6 demandait de les repasser en `error` après le lot 9.

## Limites de l'expérience (hypothèses)

- Le plan, l'exécution et la revue viennent de la même famille de modèles. Rien ne permet de dire que les revues auraient attrapé ce qu'un relecteur humain aurait attrapé, ni l'inverse. Les 7 refus montrent que la revue indépendante trouve des défauts, pas qu'elle les trouve tous.
- Les revues vérifient ce que leur brief leur demande de vérifier. Un défaut hors brief n'a de chances d'être vu que si le Reviewer sort du cadre. Plusieurs défauts antérieurs de `redeem` n'ont été vus que parce que la revue du lot 7 les a cherchés.
- Les règles de fusion se sont appliquées à un seul dépôt, sur une journée, avec un plan écrit à l'avance. Ce bilan ne permet pas de conclure sur d'autres projets ou d'autres durées.
- Chaque fusion avait une CI verte et une revue APPROVE, mais trois PR ont reçu après l'APPROVE un commit fusionné sans nouvelle revue : le lockfile régénéré du lot 6, la phrase de README que la revue du lot 10 posait comme condition, une précision du README au lot 11. La CI ne contient pas l'E2E, et la revue d'un lot n'a regardé que ce lot.
- Les vérifications locales ont tourné sous Node 24 au lieu de Node 22 (indisponible), écart consigné dans les revues ; la CI tourne en Node 22.
- Le gate E2E s'est écarté du plan : le fork passe par la passerelle publique de Tenderly (publicnode n'est pas un nœud d'archive), le navigateur est le Chrome du système, et le retrait porte sur 60 USDC au lieu du bouton « Max ». Il a aussi échoué de façon isolée à la connexion du wallet, cause non établie (10 passes sur 11 au lot 6, première passe en échec au lot 8).
- Le journal d'exécution est tenu par l'exécutant lui-même. Les chiffres cités ici ont été recoupés avec GitHub (PR, alertes, exécutions de CI) et Sepolia, pas avec une source indépendante du chantier.

## État de fin de chantier

CI verte sur `main` (backend et frontend). Le gate de secrets (`git grep` sur les clés privées et les URL de clé d'API, hors JSON) ne trouve aucun fichier. Le scénario E2E passe contre `main`. Plans et revues des lots 2 à 11 sont dans les dossiers numérotés de ce répertoire ; la revue du lot 1 est un commentaire de la PR #11.

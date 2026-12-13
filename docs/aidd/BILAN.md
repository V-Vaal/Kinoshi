# Bilan de l'expérience AIDD-Flow (décembre 2026)

Ce bilan se limite à ce qui se vérifie dans les PR, les `REVIEW.md` archivés dans ce dossier ou sur GitHub et sur Sepolia. Ce qui relève de l'interprétation est signalé comme hypothèse.

## Ce qui a été fait

Onze lots ont été fusionnés sur `main` le 13 décembre 2026, un par PR, avec pour chacun un plan, une revue par un agent indépendant (Claude Opus) et une CI verte. Le douzième est cette PR.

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

Les réglages du dépôt (topics, suppression automatique des branches fusionnées, projets désactivés, signalement privé) et la suppression de 15 branches fusionnées se sont faits hors PR, au lot 10 et au lot 11. La protection de `main` est posée après la fusion de ce bilan.

Mesures : tests des contrats de 92 à 105, couverture des branches de 80,33 % à 82,26 % (100 % des lignes dans les deux cas, mocks exclus). Alertes Dependabot ouvertes : 203 avant le lot 6 (dont 6 critiques), 28 depuis, aucune critique.

## Revue indépendante

Chaque lot a été relu par un agent Claude Opus (effort xhigh) distinct de l'exécutant, avec un brief fermé et des critères vérifiables. Sept lots sur onze ont reçu au moins un `CHANGES_REQUESTED` : 2, 4, 5, 6, 7, 8 et 10, soit 7 refus au total, jamais deux sur un même lot. Le lot 1 a reçu un APPROVE sous conditions. Les lots 3, 9 et 11 ont été approuvés au premier tour.

Ce que les refus ont attrapé (détails dans chaque `REVIEW.md`) :
- lot 2 : une description du compte exposé inexacte ;
- lot 4 : deux phrases fausses ajoutées par le lot lui-même ;
- lot 5 : un transport RPC limité à Sepolia qui levait une erreur sur les autres réseaux ;
- lot 6 : une alerte haute (`tar`) qui avait un correctif compatible ;
- lot 7 : un reformatage avec un autre prettier qui aurait fait échouer la CI backend ;
- lot 8 : un message affirmant à tort qu'aucun fonds n'avait été débité après une approve minée, et un revert d'approve non explicite ;
- lot 10 : huit affirmations du README fausses ou enjolivées.

Les revues se sont aussi trompées : le brief du lot 7 annonçait 3 immuables au lieu de 5, et la revue du lot 10 a appelé « boutons » trois appels dont l'un est une lecture. Dans les deux cas l'erreur a été corrigée au tour suivant.

## Règles d'arrêt déclenchées

- Lot 1 : les previews Vercel redirigeaient vers une connexion, ce que le plan interdit de franchir. La fusion a été suspendue jusqu'à ce que les previews deviennent accessibles par la session du navigateur de Val.
- Révocation de la clé Alchemy : l'application n'offre que « Rotate API key » et « Delete App ». Elle n'a pas été révoquée.
- Lot 7b : le formulaire de vérification d'Etherscan affiche un contrôle Cloudflare. Rien n'a été cliqué, et Etherscan n'a pas été retenté au lot 11.

Aucune autre règle d'arrêt n'a été déclenchée. Le déploiement du Vault a eu lieu sans repli : 1 déploiement et 3 transactions de configuration, toutes par le compte `0x2491…cb49` (nonces 207 à 210).

## Retours arrière et incidents

Aucun retour arrière (`revert`) et aucun incident de production constaté. Après chaque fusion qui touchait le front, la production a été contrôlée dans Chrome ou par requête (accueil, `/portefeuille` sans wallet, console sans erreur d'application).

Un échec de CI : au lot 6, `npm ci` sous Node 22 et npm 10 échouait (« Missing: zod@3.25.76 from lock file »), le lockfile du front ayant été généré avec npm 11. Corrigé par `npx npm@10 install --package-lock-only`, un commit postérieur à l'APPROVE, signalé en commentaire de PR. Les revues tournaient sous Node 24 et n'auraient pas vu ce défaut.

## Interventions humaines

Le plan prévoyait zéro relecture de code. Ce qui s'est quand même passé :
- Val s'est connecté à Vercel dans Chrome le 13 décembre, ce qui a débloqué les previews (non prévu par le plan).
- Une réponse de Val sur le lot 1, relayée par la session de planification, a précisé la marche à suivre pour le contrôle du preview. Elle ne contenait aucune autorisation nouvelle.
- Val a relancé le chantier après une interruption de la session (« Continue le chantier ») et après une limite d'usage (« Ok, reprends »).
- Les vérifications locales ont tourné sous Node 24 au lieu de Node 22 (Node 22 indisponible), écart consigné dans les revues.
- Le garde-fou de l'outil a bloqué la suppression des fichiers de `.aidd-flow/cache/`, qui restent à supprimer à la main.

## Ce qui n'est pas fait

- La clé Alchemy exposée en 2025 n'est pas révoquée.
- Les 14 PR Dependabot encore ouvertes (#15 à #18, #21, #22, #26 à #31, #33, #34) n'étaient pas couvertes par l'autorisation. La dernière exécution « Dependabot Updates » relevée en fin de chantier est en échec. Le critère de fin de chantier « aucune PR Dependabot ouverte » n'est donc pas atteint.
- 28 alertes Dependabot restent ouvertes : 9 hautes (3 backend, 6 frontend), 14 moyennes, 5 faibles.
- Les contrats ne sont vérifiés sur Etherscan pour aucun des huit (Sourcify seulement).
- Défauts de `redeem` antérieurs au chantier non corrigés (rachat bloqué par l'oracle ou un `burn` public, inflation par don sur un Vault vide, événement `Withdraw` absent, `maxRedeem` en pause), et plusieurs limites de conception listées dans le README.
- `LangContext` et `lib/i18n` restent dans le front (le retrait aurait demandé de ré-indenter du code), ainsi que 9 `any` et des imports devenus inutiles.
- L'E2E n'est pas lancé en CI.

## Limites de l'expérience (hypothèses)

- Le plan, l'exécution et la revue viennent de la même famille de modèles. Rien ne permet de dire que les revues auraient attrapé ce qu'un relecteur humain aurait attrapé, ni l'inverse. Les 7 refus montrent que la revue indépendante trouve des défauts, pas qu'elle les trouve tous.
- Les revues vérifient ce que leur brief leur demande de vérifier. Un défaut hors brief n'a de chances d'être vu que si le Reviewer sort du cadre. Plusieurs défauts antérieurs de `redeem` n'ont été vus que parce que la revue du lot 7 les a cherchés.
- Les règles de fusion se sont appliquées à un seul dépôt, sur une journée, avec un plan écrit à l'avance. Ce bilan ne permet pas de conclure sur d'autres projets ou d'autres durées.
- La fusion automatique n'a rien fusionné qu'une CI verte et une revue APPROVE n'aient validé, mais la CI ne contient pas l'E2E, et la revue d'un lot n'a regardé que ce lot.
- Le journal d'exécution est tenu par l'exécutant lui-même. Les chiffres cités ici ont été recoupés avec GitHub (PR, alertes, exécutions de CI) et Sepolia, pas avec une source indépendante du chantier.

## État de fin de chantier

CI verte sur `main` (backend et frontend). Le gate de secrets (`git grep` sur les clés privées et les URL de clé d'API, hors JSON) ne trouve aucun fichier. Le scénario E2E passe contre `main`. Plans et revues de chaque lot sont dans les dossiers numérotés de ce répertoire.

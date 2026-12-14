# Bilan de l'expérience AIDD-Flow (décembre 2026)

**En bref.** Maintenance du Vault Kinoshi en 13 lots les 13 et 14/12/2026, sans relecture humaine pendant l'exécution : un plan par lot, une revue par un Claude Opus neuf, fusion par l'agent exécutant (Claude Sonnet). Les lots 1 à 11 et 13 sont fusionnés ; le lot 12 (ce bilan) a été arrêté par une règle d'arrêt (deux refus de revue), puis laissé à la lecture et à la fusion d'un humain. La revue a trouvé des défauts réels (10 refus) et s'est aussi trompée. Le gate de documentation Context7 du harness était vide, sans que rien le signale. Un dépôt, une journée : aucune conclusion générale.

Sources : PR, revues archivées ici, GitHub, Sepolia. Les faits tirés du seul journal de l'exécutant (hors dépôt) sont signalés ; l'interprétation est signalée comme hypothèse.

## Ce qui a été fait

| Lot | PR | Objet |
|---|---|---|
| 1 | #11 | `next` (correctifs critiques) |
| 2 | #19 | Retrait des clés exposées et des sorties de compilation commitées |
| 3 | #20 | CI : Node 22, permissions minimales, jobs `backend` et `frontend` |
| 4 | #24 | README : retrait des affirmations fausses |
| 5 | #25 | Profil de risque lu sous la clé de l'adresse, E2E sur fork de Sepolia |
| 6 | #32 | Dépendances compatibles, lint en CI, Dependabot en sécurité seule |
| 7 | #35 | Faille de `redeem`, conformité ERC-4626, nouveau Vault sur Sepolia |
| 8 | #36 | Reçu de l'approve, refus de wallet, mEQUITY, `fromBlock`, en-têtes de sécurité |
| 9 | #37 | Nettoyage par suppressions |
| 10 | #38 | README final et `SECURITY.md` |
| 11 | #39 | Vérification Sourcify des contrats de 2025 |
| 12 | #40 | Ce bilan |
| 13 | #41 | Suivi Dependabot : override `lodash` du backend, plancher `wagmi`, 14 PR de bot fermées |

Tests des contrats : de 92 à 105 ; couverture des branches : de 80,33 % à 82,26 %. Alertes Dependabot (API GitHub, 14/12) : 42 fermées au lot 1 (4 critiques), 225 au lot 6 (7 critiques), 2 au lot 13 ; 26 restent ouvertes, aucune critique. Hors PR : réglages du dépôt et suppression de 15 branches fusionnées (lots 10 et 11).

## Revue indépendante

Chaque lot a été relu par un Claude Opus (effort xhigh) distinct de l'exécutant. Sept lots sur les onze premiers (2, 4, 5, 6, 7, 8, 10) ont reçu un `CHANGES_REQUESTED`, jamais deux ; le lot 12 en a reçu deux, le lot 13 un : 10 refus en tout. Le lot 1 a eu un APPROVE sous conditions ; les lots 3, 9 et 11 ont été approuvés d'emblée, le 13 au second tour.

Ce que les refus ont attrapé : des inexactitudes de documentation (lot 2 : trois, lot 4 : deux, lot 10 : huit, lot 13 : deux), un transport RPC qui levait une erreur hors Sepolia (lot 5), une alerte haute qui avait un correctif compatible (6), un reformatage qui aurait cassé la CI backend (7), un message disant à tort qu'aucun fonds n'était débité après une approve minée (8). Les revues se sont aussi trompées (lots 10, 12, 13 : une lecture appelée « bouton », une phrase inexacte sur la production, une fausse cause de CI rouge), corrigé au tour suivant.

## Règles d'arrêt déclenchées

- Lot 1 : les previews Vercel redirigeaient vers une connexion, que le plan interdit de franchir ; fusion suspendue.
- Clé Alchemy : le plan ne permettait pas à l'agent de la supprimer chez le fournisseur.
- Lot 7b : Etherscan affiche un contrôle Cloudflare ; rien n'a été cliqué (selon le journal) et Etherscan n'a pas été retenté.
- Lot 12 : deux `CHANGES_REQUESTED` consécutifs. Les corrections ont ensuite été appliquées sans nouvelle revue, comme celles de la relecture humaine et l'ajout du lot 13.

Aucune autre règle d'arrêt avant le lot 12. Le Vault a été déployé sans repli : 1 déploiement et 3 transactions de configuration, toutes par `0x2491…cb49` (nonces 207 à 210) ; un RPC en retard a interrompu le premier lancement, repris sans second déploiement. Aucun `git revert` sur `main`. Selon le journal, la production a été contrôlée après la plupart des fusions touchant le front, sans incident (contrôles non archivés). Au lot 6, `npm ci` a échoué en CI (lockfile généré sous npm 11, CI sous npm 10) ; corrigé par un commit postérieur à l'APPROVE.

## Défaut du gate Context7 (constaté le 14/12)

- Avec un identifiant commençant par `/`, `c7-docs.sh` appelle `…/code//vercel/next.js` et le serveur répond 308 (reproduit le 14/12 : `curl -s -o /dev/null -w '%{http_code}' 'https://context7.com/api/v2/docs/code//vercel/next.js?tokens=10'`).
- Le script utilise `curl -sf`, sans `-L` : un 308 n'est pas une erreur, donc « Redirecting... » est mis en cache et `source=network` est inscrit dans `SUMMARY.md`. `aidd-check.sh` teste la présence d'une ligne de preuve, pas son contenu.
- Sur 17 lignes de preuve, 16 avaient un identifiant à barre et ont reçu « Redirecting... ». Seule la dernière (`npm/cli`, sans barre, lot 13) a obtenu de la documentation. Le cache local compte 14 réponses « Redirecting... » sur 16 fichiers.
- En parallèle, l'exécutant a consulté l'outil MCP Context7 : 9 appels dans cette session (Hardhat, Playwright, documentation GitHub, Sourcify, npm), dont 4 requêtes de documentation qui ont renvoyé du contenu. Ces appels ne laissent aucune ligne dans `SUMMARY.md`.

## Hors du périmètre de l'audit (dépôt seul)

- Selon la session de planification, le projet Vercel `kinoshi` servait dans son JavaScript public la clé Alchemy compromise, via `NEXT_PUBLIC_RPC_URL_SEPOLIA`, définie depuis juillet 2025. Les deux projets Vercel stockaient aussi des clés privées et des clés d'API, qu'aucun commit n'a lues et qui n'étaient donc pas dans les bundles.
- Le 14/12, à la demande d'un humain, la session de planification a supprimé le projet `kinoshi` (kinoshi.vercel.app répond 404, vérifié par l'exécutant), retiré de `kinoshi.io` les variables inutilisées (il reste `NEXT_PUBLIC_CHAIN_ENV` et `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`) et supprimé l'app Alchemy (la clé renvoie 403 « App is inactive »). L'exécutant n'a vérifié que le 404.
- Licence MIT ajoutée (PR #42) par décision humaine, hors cadre initial : le plan disait « pas de nouvelle licence ».

## Interventions humaines

Le plan prévoyait zéro relecture de code. S'y sont ajoutés :
- Les previews du lot 1 sont devenues accessibles le 13/12 (constat de la session de planification). La cause rapportée est une connexion humaine à Vercel dans le navigateur, non vérifiable depuis le dépôt.
- Une réponse humaine sur le lot 1, relayée par la session de planification : refaire le contrôle du preview, puis appliquer les règles de fusion ; sinon contrôler un build local dans Chrome, consigné comme écart (ce repli n'était pas dans le plan) ; reporter sharp au lot 6.
- Selon l'exécutant, deux relances du chantier (après une interruption de session, puis une limite d'usage ; seule la seconde figure au journal).
- Après le rapport de fin : autorisation du lot 13 et délégation des arbitrages restants à la session de planification (Claude Opus), dans le cadre du plan. Restent à l'humain : secrets, argent et transactions, suppressions hors listes, tout ce qui sort du dépôt.
- Le 14/12 : décisions sur la licence et le nettoyage Vercel et Alchemy (ci-dessus) ; la lecture et la fusion de ce bilan sont laissées à un humain.

## Ce qui n'est pas fait

- Reste à faire par un humain : la protection de `main`, après la fusion de la #40. Alchemy, Vercel, licence et MetaMask sont réglés.
- 26 alertes ouvertes (8 hautes, 13 moyennes, 5 faibles), sans correctif compatible avec les dépendances parentes ; les exécutions « Dependabot Updates » en échec signalent `security_update_not_possible` (2 occurrences côté front, 5 côté backend, journaux du 13/12 relevés par l'exécutant). `postcss` (4) est épinglé par `next` 15.5.29 ; le backend (12, outillage Hardhat jamais déployé) exigerait des versions majeures, `hardhat-ignition` 3 étant en conflit avec `hardhat-verify` 2 ; `css-what`, `decode-uri-component`, `uuid`, `zod` (7) sont imbriqués sous RainbowKit, WalletConnect, MetaMask SDK et viem ; `ws` du front (3, dont 2 hautes) relèverait d'un override non testé.
- Aucun contrat vérifié sur Etherscan (Sourcify seulement).
- Défauts de `redeem` antérieurs non corrigés (rachat bloqué par l'oracle ou un `burn` public, inflation par don sur un Vault vide, événement `Withdraw` absent, `maxRedeem` en pause) et limites de conception listées dans le README.
- `LangContext` et `lib/i18n` restent dans le front, ainsi que 9 `any` et des imports inutilisés ; `no-explicit-any` et `prefer-const` restent en `warn` ; l'E2E n'est pas lancé en CI.

## Limites (hypothèses)

- Plan, exécution et revue viennent de la même famille de modèles : rien ne dit si un relecteur humain aurait trouvé plus ou moins. Les refus montrent que la revue trouve des défauts, pas tous. Elle ne vérifie que ce que son brief demande : les défauts anciens de `redeem` n'ont été vus que parce que la revue du lot 7 les cherchait.
- Trois PR ont reçu après l'APPROVE un commit fusionné sans nouvelle revue (lockfile du lot 6, phrases de README aux lots 10 et 11).
- Vérifications locales sous Node 24 au lieu de Node 22. Le gate E2E s'est écarté du plan (fork via Tenderly, Chrome du système, retrait de 60 USDC) et a échoué une fois à la connexion du wallet, cause non établie.
- Le journal est tenu par l'exécutant lui-même ; les chiffres ont été recoupés avec GitHub et Sepolia, pas avec une source indépendante.

## État de fin de chantier

CI verte sur `main`, gate de secrets sans résultat, scénario E2E vert contre `main`. Plans et revues des lots 2 à 11 et 13 sont dans les dossiers numérotés ; la revue du lot 1 est un commentaire de la PR #11.

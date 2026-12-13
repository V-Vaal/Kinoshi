# Maintenance de décembre 2026 : une expérience AIDD-Flow sans relecture humaine

Le projet date de 2025 et n'a pas été construit avec AIDD-Flow. La remise en état de décembre 2026 est menée comme une expérience, décrite ici sans l'enjoliver.

## AIDD-Flow et sa règle habituelle

AIDD-Flow est un cadre de travail avec un agent IA : un plan écrit avant le code, une revue, des preuves de vérification, et une règle de fond : **un humain relit et approuve chaque fusion**.

## L'hypothèse testée

Un cadre fixé à l'avance par un humain, plus une revue IA indépendante de l'agent qui écrit le code, peuvent-ils remplacer la relecture humaine sur une maintenance bornée ? Ici, aucune relecture humaine n'a lieu pendant l'exécution. C'est un seul cas, petit : il ne permet aucune conclusion générale.

## Le protocole

Le cadre complet est dans [`PLAN-RETENU.md`](PLAN-RETENU.md), copie du plan figée au lancement. Seuls les chemins locaux et un fragment de clé d'API y sont masqués (`[masqué]`).

- **Rôles et modèles.** Plan et audit : Claude Opus (effort xhigh). Implémentation, vérifications, pull requests et fusions : Claude Sonnet (effort high). Revue de chaque lot : un sous-agent Claude Opus (effort xhigh), au contexte neuf, distinct de l'exécutant. Règles de décision : fixées par un humain dans le plan.
- **Boucle par lot.** Un plan court, l'implémentation sur une branche, la revue indépendante (un second tour au plus), l'archivage du plan et de la revue dans `docs/aidd/NN-sujet/`, puis une pull request par sujet.
- **Gates automatiques.** Tests et couverture, CI GitHub, déploiement de prévisualisation, contrôle du rendu dans le navigateur, test de bout en bout à partir du lot 5, et les vérifications du harness AIDD-Flow (validation du plan, de la revue, preuve de documentation).
- **Règles de fusion.** Fusion en squash, seulement avec un verdict APPROVE, tous les checks verts, la prévisualisation en succès, le test de bout en bout du lot vert (ou son repli) et les gates du harness passés.
- **Règles d'arrêt.** Le lot reste non fusionné et le blocage est consigné s'il y a deux demandes de modifications sur le même lot, une CI rouge après deux corrections, une régression non résolue, une demande de connexion, un captcha ou un second facteur, un nouveau secret, un besoin d'argent ou de mainnet, ou toute action hors du périmètre autorisé.
- **Retour arrière.** Si la production casse après une fusion, l'agent ouvre et fusionne un `git revert`, et le lot est considéré comme bloqué.

## Ce que l'humain a fait, et n'a pas fait

Il a validé l'audit, tranché les arbitrages les 08 et 09/12/2026, fixé les règles et les autorisations limitées à ce chantier. Il n'a pas lu les diffs, n'a approuvé aucune pull request et n'a fait aucun test manuel pendant l'exécution. Il est toutefois intervenu à deux reprises le 13/12/2026, pendant l'exécution, ce que le plan n'avait pas prévu : il s'est connecté à Vercel dans le navigateur, ce qui a débloqué les prévisualisations protégées, puis il a répondu à une question de l'agent sur le lot 1 (refaire le contrôle de la prévisualisation selon le plan, puis appliquer les règles de fusion). Ces deux interventions sont détaillées dans le bilan.

## Incident de sécurité

Une clé privée de test était en clair dans `backend/scripts/mintMUSDC.ts` depuis le 21/07/2025. Son compte n'a aucun rôle d'administration sur les contrats déployés et n'a aucune activité sur le mainnet. Il reste le `treasury` immuable du Vault déployé en 2025, qui reçoit les frais de sortie et les parts d'amorçage ; ce Vault est vide. Le compte est abandonné. Le fichier est supprimé du code, mais l'historique n'est pas réécrit : la clé y reste lisible et est considérée comme compromise.

Une clé d'API Alchemy figurait aussi dans quelques fichiers. Elle est retirée du code, mais elle reste lisible dans l'historique, donc utilisable tant qu'elle n'est pas révoquée. Elle n'est pas révoquée à la date de cette pull request : le tableau de bord du fournisseur ne propose que la rotation ou la suppression de l'application entière, ce que le plan ne permettait pas à l'agent. La révocation revient au propriétaire du dépôt.

## Bilan

Un bilan factuel, écrit à la fin du chantier, sera ajouté dans `docs/aidd/BILAN.md`.

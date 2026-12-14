# Maintenance de décembre 2026 : une expérience AIDD-Flow sans relecture humaine

Le projet date de 2025 et n'a pas été construit avec AIDD-Flow. Sa remise en état de décembre 2026 est une expérience, décrite ici sans l'enjoliver. Le résultat est dans [`BILAN.md`](BILAN.md).

## Hypothèse

AIDD-Flow est un cadre de travail avec un agent IA : plan écrit avant le code, revue, preuves de vérification, et une règle de fond : **un humain relit et approuve chaque fusion**. L'expérience teste si un cadre fixé à l'avance par un humain, plus une revue IA indépendante de l'agent qui code, peuvent remplacer cette relecture sur une maintenance bornée. Un seul cas, petit : aucune conclusion générale.

## Protocole

Le cadre complet est dans [`PLAN-RETENU.md`](PLAN-RETENU.md), copie du plan figée au lancement (seuls les chemins locaux et un fragment de clé d'API y sont masqués).

- **Rôles.** Plan et audit : Claude Opus (effort xhigh). Implémentation, vérifications, PR et fusions : Claude Sonnet (effort high). Revue de chaque lot : un sous-agent Claude Opus (xhigh) au contexte neuf. Règles de décision : fixées par un humain dans le plan.
- **Boucle par lot.** Plan court, implémentation sur une branche, revue (un second tour au plus), archivage du plan et de la revue dans `docs/aidd/NN-sujet/`, une PR par sujet.
- **Gates.** Tests et couverture, CI, prévisualisation, contrôle du rendu dans le navigateur, test de bout en bout dès le lot 5, vérifications du harness AIDD-Flow (plan, revue, preuve de documentation).
- **Fusion.** En squash, avec un APPROVE, tous les checks verts, la prévisualisation en succès, le test de bout en bout du lot vert (ou son repli) et les gates du harness passés.
- **Arrêt.** Le lot reste non fusionné et le blocage est consigné en cas de deux demandes de modifications sur un même lot, de CI rouge après deux corrections, de régression non résolue, de connexion, captcha ou second facteur demandé, de nouveau secret, de besoin d'argent ou de mainnet, ou d'action hors périmètre.
- **Retour arrière.** Si la production casse, l'agent fusionne un `git revert` et le lot est considéré comme bloqué.

## Rôle de l'humain

Un humain a validé l'audit, tranché les arbitrages les 08 et 09/12/2026 et fixé les règles et autorisations. Il n'a pas lu les diffs, approuvé aucune PR ni fait de test manuel pendant l'exécution. Des interventions non prévues ont eu lieu (connexion Vercel rapportée, réponse sur le lot 1, relances, lot 13, nettoyage du 14/12) : elles sont détaillées dans le bilan.

## Incident de sécurité

Une clé privée de test était en clair dans `backend/scripts/mintMUSDC.ts` depuis le 21/07/2025. Son compte n'a aucun rôle d'administration sur les contrats déployés et aucune activité sur le mainnet. Il reste le `treasury` immuable du Vault de 2025, qui reçoit les frais de sortie et les parts d'amorçage ; ce Vault est vide. Le compte est abandonné. Le fichier est supprimé, mais l'historique n'est pas réécrit : la clé y reste lisible et est considérée comme compromise.

Une clé d'API Alchemy figurait aussi dans quelques fichiers. Retirée du code mais lisible dans l'historique, elle n'a pu être révoquée par l'agent, que le plan n'autorisait pas à agir chez le fournisseur. Le 14/12/2026, à la demande d'un humain, la session de planification a supprimé l'app Alchemy (fait rapporté, non vérifié par l'exécutant ; détails dans le bilan).

Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

Lot 10, `docs` : README final et SECURITY.md. Branche `docs/readme-final`, non poussée. Tour 1 sur d0c6fed, tour 2 sur ef9f6f5 (un commit de plus). Checklist générale appliquée.

## Findings

**Tour 1 (d0c6fed) : CHANGES_REQUESTED.** Les points suivants ont été vérifiés et sont exacts :
- les 9 adresses, identiques à `constants/index.ts`, ont du code sur Sepolia ;
- le bloc 12329585, l'`exact_match` Sourcify, l'ancien Vault de 2025 et les 50 bps ;
- les 105 tests, 100 % des lignes et 82,26 % des branches ;
- les versions, les mocks publics, les défauts de `redeem`, l'historique de sécurité, les liens et les badges ;
- aucun secret.

Huit affirmations restaient à corriger : (1) le bilan annoncé ; (2) la « fusion automatique si la CI passe » ; (3) la cause de la panne de `hardhat verify` ; (4) le pitch « selon un profil de risque » ; (5) la protection attribuée à `AccessControl` seul ; (6) les limites connues incomplètes : admin, `redeem` qui minte l'USDC, oracle, doublons, événements, optimizer ; (7) la légende des captures ; (8) `deploy:sepolia` présenté comme générique.

**Tour 2 (ef9f6f5) : les huit corrections sont présentes et fidèles.**
- Texte demandé, mot pour mot, aux l. 6 (pitch), 12 (légende), 57 (script réservé à `0x2491…cb49`) et 69 à 72 (`AccessControl` et `Ownable`, puces « Admin » et « Conception de démonstration », `hardhat verify`).
- Le paragraphe AIDD-Flow (l. 82), reformulé, garde toutes les conditions de fusion, le bilan au futur et la phrase sur 2025.
- Un ajout non demandé est exact : le minimum de retrait de 50 USDC (`MINIMUM_WITHDRAWAL`).
- Le texte est cohérent : « brûle les actifs tokenisés » (architecture) et la limite « minte l'USDC » se complètent ; le pitch, le Statut et l'étape 2 concordent.
- 86 lignes, sans tiret cadratin ni tic.

**Note sur la l. 69, non bloquante, à corriger avant la fusion.** L'erreur vient de la note de cette revue au tour 1 : `treasuryBalance` n'est pas un bouton mais une lecture. Elle échoue en silence et affiche 0, ce qui laisse « Transférer » désactivé.
- Texte actuel : « Trois boutons de `/admin` appellent des fonctions absentes des ABI (`toggleTokenStatus`, `withdrawTreasury`, `treasuryBalance`) et ne peuvent pas fonctionner. »
- Remplacer par : « Trois appels de `/admin` visent des fonctions absentes des ABI (`toggleTokenStatus`, `withdrawTreasury`, `treasuryBalance`) : l'activation d'un token et le transfert de trésorerie ne peuvent pas fonctionner, et le solde de trésorerie affiche toujours 0. »

**SECURITY.md.** Il renvoie à « Report a vulnerability », mais le signalement privé GitHub est désactivé (`enabled: false` au tour 1). Il faut l'activer avant la fusion (réglage autorisé au lot 11) ; sinon, la PR doit le dire.

**Autres notes, non bloquantes.** `hardhat verify` se trouve dans la puce « Front ». Déposer un peu plus de 50 USDC éviterait qu'un arrondi place la position sous le minimum de retrait (non démontré). L'ancien Vault, vide, n'est pas en pause. Le README racine n'est pas couvert par le prettier de la CI. Les commits portent une ligne `Claude-Session`, que les squashs précédents ont omise.

## Test evidence

**Avant (d0c6fed)** : 84 lignes, huit affirmations inexactes (tour 1).

**Après (ef9f6f5)** : `git diff --stat d0c6fed..ef9f6f5` donne `README.md | 16 +++++++++-------` (86 lignes) ; `git diff --name-status main...ef9f6f5` liste les 9 fichiers de PLAN.md ; gate de secrets : 0 fichier ; les lignes ajoutées ne contiennent ni fragment de la clé Alchemy, ni valeur hexadécimale de 64 caractères, ni chemin local, ni tiret cadratin ; prettier front et back : « All matched files use Prettier code style! » (côté back, hors `coverage.json`, généré et ignoré par git) ; `git status` propre.

Seul README.md a changé, donc les résultats du tour 1 restent valables : « 105 passing », « All files | 100 | 82.26 | 100 | 100 », `tsc` 0, `npm run dev` en HTTP 200, lectures sur Sepolia et Sourcify.

## Verdict

**Verdict**: APPROVE

Conditions de fusion : appliquer le remplacement de la l. 69 (« Trois appels… ») ; activer le signalement privé GitHub, ou le dire dans la PR ; appliquer les autres règles du plan.

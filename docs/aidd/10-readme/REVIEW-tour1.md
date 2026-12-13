Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

Lot 10, `docs` : README final et SECURITY.md. Branche `docs/readme-final`, non poussée, un commit (d0c6fed) au-dessus de main 337a54d. Checklist générale appliquée. Chaque affirmation vérifiable du README et de SECURITY.md a été confrontée au code, à la chaîne (lecture seule) et à `docs/aidd/`.

## Findings

**Exact.** Les 9 adresses sont identiques, caractère par caractère, à `frontend/constants/index.ts`, et ont du code sur Sepolia. Le bloc 12329585 est celui de la création du Vault (reçu de la transaction et Sourcify). Le Vault est en `exact_match` sur Sourcify, et `0xE175…1c1f` est bien l'adresse de 2025 (cb4d475, `treasury` 0x88FF…). Frais de sortie : 50 bps on-chain. Tests et couverture : 105 tests, 100 % des lignes, 82,26 % des branches. Les mocks ont un `mint` et un `burn` publics. Le seuil de 50 USDC, l'approve suivie du dépôt et le bouton « Obtenir 1000 USDC (test) » sont exacts, de même que les versions (0.8.28, OZ 5.6.1, Next 15.5.29, wagmi 2.19.5, viem 2.58.13, Tailwind 4.3.5) et le revert de `withdraw` et `mint`. Les défauts de `redeem` et du front listés existent bien. L'historique de sécurité est conforme à `docs/aidd/` : la clé Alchemy « reste à révoquer », sans enjolivement. Liens internes, badges (workflows présents, « passing ») et lien vers la PR #35 : OK. Rien d'exact ni d'utile n'est perdu avec les README.sepolia.md (faucet Chainlink et chainId repris), et seules les archives `docs/aidd/` les citent encore. Fichiers du diff : ceux de PLAN.md.

**Bloquants (texte exact à remplacer dans README.md) :**
1. L. 80 : « Plans, revues et bilan sont dans [`docs/aidd/`](docs/aidd/). » est faux, car `BILAN.md` n'existe pas encore. C'est le défaut corrigé au lot 4, qui réapparaît. Remplacer par : « Plans et revues sont dans [`docs/aidd/`](docs/aidd/) ; le bilan y sera ajouté à la fin du chantier. »
2. L. 80 : « une fusion automatique si la CI passe » ne correspond pas aux règles de fusion du plan. Remplacer par : « une fusion décidée par l'agent exécutant selon des règles fixées à l'avance : revue APPROVE, CI et prévisualisation vertes, test de bout en bout (ou son repli) pour les lots qui touchent le front ou les contrats, gates AIDD-Flow passés ».
3. L. 70 : « `hardhat verify` ne fonctionne plus (API Etherscan v1 supprimée) » est faux. Dès qu'une clé est fournie, hardhat-verify 2.1.4 passe par l'API Etherscan v2 (paramètre `chainid`). Ce qui a été supprimé, c'est l'API v1 de Sourcify, qu'il appelle (réponse 404 « API v1 is removed »). Remplacer par : « `hardhat verify` ne vérifie plus sur Sourcify (hardhat-verify 2.1.4 appelle son API v1, supprimée) ; sur Etherscan, il demande une clé d'API (non testé) ».
4. L. 6, la phrase est enjolivée sur deux points. Le profil de risque ne change rien : seule la stratégie « Équilibrée » existe, avec une allocation fixe de 20/15/35/30 lue on-chain. Et l'USDC déposé n'est pas réparti : il reste dans le Vault, qui minte des mocks. Remplacer « qui répartit les dépôts en USDC entre quatre actifs réels tokenisés (or, bitcoin, obligations, actions) selon un profil de risque » par : « qui, pour chaque dépôt en USDC, crée l'équivalent en quatre actifs réels tokenisés simulés (or, bitcoin, obligations, actions) selon une allocation fixée par l'administrateur (un profil de risque est demandé, mais seule la stratégie « Équilibrée » existe) ».
5. L. 69 : la protection « par les rôles `AccessControl` » ne vaut que pour le Vault. `/admin` écrit aussi via `MockPriceFeed.setPrice` et `TokenRegistry.registerToken`, qui sont en `onlyOwner`. Remplacer la phrase par : « Les écritures restent protégées on-chain : rôles `AccessControl` sur le Vault, `Ownable` sur le TokenRegistry et le MockPriceFeed. »
6. Limites connues incomplètes. Or SECURITY.md affirme que « les failles connues et non corrigées » y figurent, et le plan (lot 10 et audit) demande de lister les limites non corrigées. Ajouter deux puces après la l. 68, dont chaque point a été vérifié dans le code :
   - « - Admin : un seul compte (EOA), sans timelock ; `accrueManagementFee` n'a pas de plafond (l'admin peut créer autant de parts qu'il veut, une fois par jour) ; `setAllocations` accepte les doublons ; `setFeeReceiver` et `setTokenActive` n'émettent pas d'événement. »
   - « - Conception de démonstration : `redeem` minte l'USDC versé au lieu de rendre les dépôts, qui restent dans le Vault hors de `totalAssets` ; l'oracle n'a pas de date de fraîcheur ; l'optimizer du compilateur est désactivé. »
7. L. 12, la légende ne correspond pas aux captures. La deuxième (capture 03 de l'E2E) est prise à l'arrivée sur la page, avant toute transaction : ses « ... » viennent du chargement. « Aucun actif RWA trouvé » n'apparaît que sur la troisième. Remplacer par : « Captures prises par le test E2E : la deuxième à l'arrivée sur la page, pendant le chargement des soldes (« ... ») ; la troisième juste après le dépôt, avant le rafraîchissement des données (« Aucun actif RWA trouvé », valeur « ... »). »
8. L. 57 : « Déployer un Vault corrigé : `cd backend && npm run deploy:sepolia` (script de redéploiement de décembre 2026, décrit dans son en-tête). » promet un déploiement générique. Or le script recopie la configuration de l'ancien Vault et refuse tout autre signataire que `0x2491…cb49`. Remplacer par : « `npm run deploy:sepolia` (dans `backend/`) est le script du redéploiement de décembre 2026, réservé au compte administrateur `0x2491…cb49` : il recopie la configuration de l'ancien Vault et ne sert pas à un déploiement générique. »

**Non bloquants :**
- SECURITY.md renvoie à « Report a vulnerability », mais le signalement privé est désactivé (`enabled: false`). C'est une précondition du lot 11, déjà prévue : sans elle, le canal annoncé n'existe pas.
- `/admin` appelle `toggleTokenStatus`, `withdrawTreasury` et `treasuryBalance`, absentes des ABI : ces boutons ne peuvent pas fonctionner.
- Le front impose aussi un minimum de 50 USDC au retrait, que le README ne mentionne pas.
- Un `burn` public peut bloquer tout rachat, pas seulement le rachat total.
- L'en-tête de `3-verify-deployment.ts` cite un script absent.
- L'ancien Vault, vide, n'est pas en pause.
- Le README racine n'est pas au format prettier (hors CI).
- Le commit porte une ligne `Claude-Session`, que les squashs précédents ont omise.

## Test evidence

Avant (main 337a54d) et après (branche d0c6fed), dans un worktree neuf, en Node 24 en local (la CI tourne en Node 22 ; écart déjà consigné).
- README : 150 lignes avant, 84 après. `deploy:sepolia` visait `scripts/deploy.sepolia.ts`, absent ; il vise maintenant `scripts/2-deploy.vault.sepolia.ts`, présent.
- Gate de secrets : 0 fichier avant comme après. Lignes ajoutées : aucun fragment de la clé Alchemy, aucune valeur hexadécimale de 64 caractères, aucun chemin local, aucun tiret cadratin ; rien de tel non plus dans les PNG.
- Backend : `npm ci` OK ; « 105 passing » ; couverture « All files | 100 | 82.26 | 100 | 100 » (mocks exclus par `.solcover.js`) ; `tsc --noEmit` 0 ; prettier OK, hors `coverage.json` (généré, ignoré par git).
- Frontend : `npm ci` OK ; `cp .env.example .env.local` OK (le fichier ne contient aucun secret) ; prettier « All matched files use Prettier code style! » ; `npm run dev` : Next 15.5.29 prêt, `/` et `/portefeuille` en HTTP 200 ; `npm run copy-abis` échoue sur un mauvais chemin, alors que `cd backend && npm run copyabis` copie 8 ABI identiques.
- Sepolia (lecture seule) :
  - code présent aux 9 adresses ;
  - reçu de création du Vault : bloc 12329585, `contractAddress` = Vault, émetteur 0x2491… ;
  - Sourcify v2 : `exact_match` ; les 8 autres adresses en 404 ; Etherscan répond 403 aux requêtes automatisées, donc le statut « non vérifié » est repris de la PR #35 ;
  - nouveau Vault : `exitFeeBps` 50, `managementFeeBps` 100, `treasury` 0x2491…, `totalSupply` 0 ;
  - ancien Vault : 0x88FF… n'a aucun rôle admin.
- Captures : 3 PNG lisibles, 960 px de large, de 63 à 107 Ko.

## Verdict

**Verdict**: CHANGES_REQUESTED

Huit affirmations de README.md à corriger, chacune par un remplacement de texte (points 1 à 8). Aucun secret, aucun lien interne cassé, et le diff est conforme à PLAN.md. Après correction, relancer le gate de secrets.

Plan exécuté tel quel par l'agent, figé le 13/12/2026. Seules modifications : les masquages signalés `[masqué]`.

# Kinoshi : remise en état de vitrine (exécution autonome par Alice)

## Contexte

Kinoshi (github.com/V-Vaal/Kinoshi, clone local `[masqué]`) est un dépôt vitrine public, lu entre autres par des ingénieurs en sécurité. Le dépôt n'a pas bougé depuis juillet 2025. État au 08/12/2026, au moment de valider le plan : Alice n'a encore rien fait (pas de `.aidd-flow/`, pas de branche, seules les PR #9 à #14 sont ouvertes). Le but est d'obtenir un dépôt sûr, honnête et lisible en cinq minutes, sans refonte ni réécriture de l'historique, avec une trace de méthode par PR : un plan, une revue indépendante et des preuves.

**Ce plan est exécuté de bout en bout par Alice** : une session Claude Sonnet en effort high, sans aucune intervention de Val. Alice décide seule à l'aide des règles ci-dessous. Si une règle d'arrêt se déclenche, Alice contourne le lot bloqué si c'est possible et le signale dans le rapport final.

## Une expérience assumée, documentée publiquement

AIDD-Flow repose sur une revue humaine obligatoire avant chaque fusion. Cette maintenance teste volontairement une variante : **aucune relecture humaine pendant l'exécution**. La revue et la décision de fusion sont automatisées, dans un cadre fixé à l'avance par un humain.

Ce cadre, c'est ce plan :
- un audit, puis des arbitrages tranchés par Val les 08 et 09/12/2026 ;
- des règles de fusion, d'arrêt et de retour en arrière ;
- des autorisations limitées ;
- un relecteur IA indépendant de l'exécutant ;
- des gates automatiques : tests, E2E, CI, gates AIDD-Flow.

**L'humain intervient avant, pas pendant.** Il faut le dire partout, sans l'enjoliver ni le minimiser :
- `docs/aidd/README.md` :
  - ce qu'est AIDD-Flow et sa règle habituelle, la revue humaine ;
  - l'hypothèse testée ici : un cadre humain préalable plus une revue IA indépendante peuvent-ils remplacer la relecture humaine sur une maintenance bornée ?
  - le protocole : rôles et modèles, gates, règles ;
  - ce que l'humain a fait (audit validé, arbitrages, autorisations) et ce qu'il n'a pas fait (ni lecture des diffs, ni approbation des PR, ni tests manuels) ;
  - le lien vers le bilan.
- `docs/aidd/PLAN-RETENU.md` : **copie conforme de ce plan**, figée au moment du lancement. C'est le cadre complet : audit, décisions, règles, lots, brief du Reviewer et prompt de lancement.
  - En tête : « Plan exécuté tel quel par l'agent, figé le <date de lancement>. Seules modifications : les masquages signalés `[masqué]` ».
  - Masquages autorisés, et rien d'autre : les chemins absolus locaux (`~/…`, `/home/…`) et le fragment de la clé Alchemy.
  - Le contrôle se fait par `diff` entre l'original et la copie, qui ne doit montrer que ces masquages. Le Reviewer du lot 2 le vérifie.
  - Ce fichier remplace un AUDIT et un CADRE séparés : on évite les doublons.
- `docs/aidd/BILAN.md`, écrit à la fin et factuel :
  - lots fusionnés, bloqués et repliés ;
  - nombre de CHANGES_REQUESTED et ce qu'ils ont attrapé ;
  - règles d'arrêt déclenchées ;
  - reverts éventuels ;
  - incidents de production ;
  - alertes avant et après ;
  - limites de l'expérience : ce qu'un relecteur humain aurait pu vérifier en plus, formulé comme une hypothèse, jamais comme un résultat.

  Il n'en tire aucune conclusion générale : il s'agit d'un seul cas, petit.
- Chaque PR commence par la ligne « Maintenance expérimentale AIDD-Flow sans relecture humaine, voir `docs/aidd/` ». Chaque REVIEW porte l'en-tête des rôles.
- Dans le README du dépôt, deux lignes : maintenance de décembre 2026 menée comme cette expérience, avec un lien vers `docs/aidd/`.

## Décisions de Val (08/12/2026) et règles fixes

- La trace de méthode est commitée dans `docs/aidd/`, la mention `Co-Authored-By: Claude` est conservée, et une PR de nettoyage mécanique du front est prévue.
- Contrats : on **corrige, on teste, puis on redéploie le seul Vault sur Sepolia** avec le compte de déploiement décrit ci-dessous. Si aucune clé de signature n'est disponible au moment du lot 7, on bascule automatiquement sur le **repli** : correctif fusionné sans redéploiement, déploiement répété sur un fork local, et un README qui dit que le Vault en ligne date de 2025.
- **Compte de déploiement.** Le fichier `[masqué]` a été créé par Val le 09/12/2026.
  - Git l'ignore (`.gitignore:1:.env*`, vérifié) et Alice ne le modifie pas.
  - `W_A_T` contient l'**adresse** `0x24911A219dD7800432eFd7CA879d588f7412cb49` :
    - environ 1 ETH de Sepolia, nonce 207 ;
    - aucune activité sur le mainnet, Base, Arbitrum, Optimism ni Polygon (vérifié) ;
    - admin actuel du Vault et propriétaire du TokenRegistry.
  - `DEPLOYER_PRIVATE_KEY` a été ajoutée par Val. Le 09/12, l'adresse qui en est dérivée a été contrôlée sans afficher la clé : c'est bien `W_A_T`.
  - Au début du lot 7, Alice refait ce contrôle (adresse dérivée et solde de plus de 0,05 ETH, rien d'autre affiché). S'il échoue, c'est le repli.
- **Pas de réécriture de l'historique.** La clé exposée est considérée comme compromise : le fichier est supprimé, et l'incident est raconté sobrement.
- On reste sur Next 15.x. Jamais de `npm audit fix --force`. Les alertes restantes sont listées et justifiées : on ne vise pas zéro.
- Fusions en squash. Une PR par sujet. Pas de nouvelle licence. Un lien n'est présenté comme « code vérifié » que si c'est vrai.
- Alice ne lit ni n'affiche aucun secret : ni `.env`, ni clé dans une page web, ni clé dans un journal. Elle n'en saisit aucun dans un champ et ne crée aucune clé d'API.
  - Seule exception : `DEPLOYER_PRIVATE_KEY` est transmise à Hardhat par variable d'environnement, au moment de la commande, sans être affichée. Pas de `echo`, pas de `set -x`, pas de journal qui la contienne, et jamais copiée dans `backend/.env` ni dans un fichier suivi par git.
- **Confidentialité de tout ce qui est public** (commits, fichiers commités, PR, commentaires) :
  - aucune information personnelle ou professionnelle sur Val en dehors de ce dépôt ;
  - aucune anecdote d'outillage (par exemple le wrapper `rtk`) ;
  - seulement les faits techniques du dépôt.
- **Ce que Val autorise d'avance, pour ce chantier uniquement** (l'autorisation est répétée dans le prompt de lancement, qui reste la source qui fait foi) :
  - pousser des branches, ouvrir des PR, publier des commentaires de PR ;
  - fusionner en squash, et donc redéployer kinoshiio.vercel.app ;
  - fermer les PR Dependabot #9 à #14 ;
  - supprimer les fichiers et les branches **listés dans ce plan**, et seulement ceux-là ;
  - révoquer la clé Alchemy `[masqué]…` dans le tableau de bord Alchemy, via Chrome ;
  - avec `DEPLOYER_PRIVATE_KEY`, déployer le Vault corrigé sur Sepolia et le configurer (allocations, frais, destinataire des frais) ;
  - vérifier le code des contrats sur Sourcify, et sur Etherscan par son formulaire web via Chrome ;
  - modifier les réglages du dépôt GitHub listés au lot 11 ;
  - revenir en arrière (revert) si la production casse.

## Audit du 08/12/2026 (lecture seule, vérifié)

**Secrets (le plus grave)**
- **Clé privée en clair** dans `backend/scripts/mintMUSDC.ts:10-11`, publique depuis le 21/07/2025 (commit 1875d0a). Elle contrôle le compte `0x88FF1addA3981367e6Da1f64E5f5e8b1c61Fd8bA`.
  - On-chain : ce compte n'a **aucun rôle** sur les contrats. Le Vault et le TokenRegistry sont administrés par `0x2491…cb49`, dont la clé n'est pas dans le dépôt.
  - Mainnet : nonce 0 et solde nul. Sepolia : 0,05 ETH de test.
  - Ce compte est le `treasury` immuable du Vault déployé.
  - Un premier contrôle de secrets l'avait manqué, parce que le wrapper `rtk grep` masquait des résultats. Ce point reste dans `PLAN-RETENU.md` (copie conforme), mais il ne doit être repris nulle part ailleurs.
  - Un second balayage complet de l'historique, avec `/usr/bin/grep`, a cherché les clés hexadécimales de 64 caractères, les mnémoniques, les variables `*_KEY=` et les fichiers `.env*`. **Aucun autre secret.** L'ancien `.env.example` était vide.
- **Clé Alchemy en clair** dans `mintMUSDC.ts` et dans trois fichiers morts du front (`frontend/utils/client.ts`, `frontend/lib/wagmi.sepolia.ts`, `frontend/constants/index.sepolia.ts`).

**Contrat `backend/contracts/Vault.sol` (déployé sur Sepolia, vide : totalAssets et totalSupply valent 0)**
- **Faille réelle** : `redeem(shares, receiver, owner)` (l. 281) brûle les parts de `owner` sans `_spendAllowance`. N'importe qui peut racheter les parts d'un autre à son profit. Aucun test ne le couvre.
- `mint()` d'ERC-4626 n'est pas surchargé : il contourne la pause, le contrôle du montant et l'allocation. `maxWithdraw` ne reflète pas que `withdraw` est désactivé, et `previewRedeem` ignore les frais de sortie. Le contrat n'est donc pas conforme à ERC-4626.
- Limites à documenter, car les corriger demanderait une refonte :
  - inflation possible par don (`totalAssets` repose sur des `balanceOf`, et les mocks ont un `mint` public) ;
  - `accrueManagementFee` sans plafond ;
  - `setAllocations` sans contrôle des doublons ;
  - `redeem` qui *minte* l'actif, ce qui n'est possible qu'avec des mocks ;
  - oracle sans fraîcheur ;
  - un seul EOA admin, sans timelock ;
  - événements manquants sur `setFeeReceiver`, `setAdmin` et `setTokenActive` ;
  - optimizer annoncé mais désactivé ;
  - mocks permissifs : `mint` et `burn` sont publics.
- Tests : 92 passent. Couverture : 100 % des lignes, 80,33 % des branches. Les tests dits de « sécurité » (front-running, réentrance) ne démontrent rien.

**Front `frontend/`**
- **Bug très probablement bloquant en production** : `AuthGuard.tsx:24`, `shared/Header.tsx:19` et `StrategySelector.tsx:53` lisent `localStorage['kinoshi-risk-profile']`, alors que le profil est écrit sous `kinoshi-risk-profile-<adresse>` depuis le refactor b9b8bb3 du 19/07/2025. Or `/portefeuille`, protégé par `requireProfile`, contient le dépôt, le retrait et le mint de mUSDC. Un nouveau visiteur ne peut donc pas utiliser l'application.
- mEQUITY a l'adresse de mBONDS dans `constants/index.ts`. La vraie adresse, lue on-chain, est `0xEaB742DAF3cCcd542e6608893AEf5AE1BCE760a3`.
- Fiabilité des transactions :
  - `approve` est suivi d'un `setTimeout(2000)` au lieu d'attendre le reçu (`SimpleDepositForm.tsx:329`) ;
  - le refus dans le wallet n'est pas géré ;
  - le mapping d'erreurs attend le format ethers, que viem ne produit pas ;
  - `fromBlock: 'earliest'` sur RPC public (`useVaultUserEvents.ts:61-77`) ;
  - aucun transport RPC configurable (`RainbowKitAndWagmiProvider.tsx`).
- `next.config.ts` est vide : aucun en-tête de sécurité.
- Code mort :
  - composants : `Dashboard`, `Alert`, `shared/Footer`, `shared/NotConnected` ;
  - hooks : `useUserInvestmentStats`, `useVaultAnomaly` ;
  - coquilles `ui/` (`dialog`, `select`, `slider`, `textarea`, `tooltip`) ;
  - `context/LangContext.tsx` et `lib/i18n/`, qui contient « Welcome to OneToken », reste d'un autre projet ;
  - config et scripts : `lib/config.ts`, `.eslintrc.json` en doublon du flat config, `scripts/copyabis.sh` ;
  - dépendances non importées : `@radix-ui/react-dialog`, `-separator`, `-tooltip`, `-slider`, `valtio`, `dotenv`, `tw-animate-css` ;
  - bloc sans effet `SimpleDepositForm.tsx:134-186`.
- Bruit :
  - logs de debug avec emojis, surtout dans `useUserPortfolio.ts` (13) et `useVaultUserEvents.ts` (5) ;
  - commentaires de process (« ✅ PHASE 1 ») ;
  - 9 `any` dans `useVaultUserEvents.ts`.

**Dépendances et CI**
- next 15.3.3 en production : 4 RCE critiques, dont GHSA-9qr9-h5gf-34mp. La #11 (next 15.5.29 et sharp 0.35.5) les corrige toutes. La #12 ne suffit pas.
- 227 alertes ouvertes. Les échecs Dependabot du front relèvent de la tenue de registre. Côté back, `ws` est verrouillé par Hardhat.
- CI :
  - en Node 18 (fin de vie) ;
  - déclenchée deux fois par PR ;
  - sans `permissions` ;
  - filtrée par chemins ;
  - aucune exécution visible sur main.

  La #14 casse en Node 18.
- Backend :
  - `tsc` donne 1 erreur (`scripts/2-deploy.vault.sepolia.ts:10` importe un module absent) ;
  - `npm run lint` est cassé ;
  - `deploy:sepolia` pointe vers un fichier absent ;
  - `addadmin.ts` est vide, `deploymUSDC.ts` est obsolète ;
  - `backend/bin/` contient 6 Mo de sorties de compilation commitées.

**Dépôt**
- README générique et en partie faux : « Code review obligatoire », « > 90 % », « TDD », « Mainnet prévu », section Contribution passe-partout, Licence sans fichier.
- Trois `README.sepolia.md` obsolètes et redondants. `scripts/setup-sepolia.sh` et `scripts/update-addresses.sh` sont obsolètes.
- `.gitignore` (`.env*`) ignore aussi `.env.example`.
- Réglages GitHub : pas de topics, `delete_branch_on_merge` désactivé, main non protégée. Les contrats déployés ne sont pas vérifiés sur Sourcify.
- 15 branches entièrement fusionnées. Deux projets Vercel (kinoshi et kinoshi.io) déploient le même dépôt.

## Organisation de l'exécution

| Rôle AIDD-Flow | Qui |
|---|---|
| Architect (audit, plan) | Claude Opus, effort xhigh (session de planification, terminée) |
| Editor (implémentation, vérifications, PR, fusion) | **Alice**, Claude Sonnet, effort high |
| Reviewer (revue de chaque lot) | sous-agent Claude Opus en effort xhigh, lancé par Alice, un par lot, avec un contexte neuf |
| Règles de décision | fixées par Val dans ce plan, appliquées par Alice ; pas de relecture humaine |

**Boucle par lot**
1. **Plan.** Alice écrit `.aidd-flow/aidd/work/PLAN.md`, en dix à vingt lignes. Gate : `validate-plan.sh`.
2. **Implémentation.** Branche `<type>/<sujet>` partant de main à jour. Implémentation et vérifications du lot. Gate : `aidd-check.sh`.
3. **Revue.** Alice lance l'agent Reviewer (`model: opus`, `effort: xhigh`) avec le brief type de la fin du plan. Le Reviewer écrit lui-même `REVIEW.md`. En cas de CHANGES_REQUESTED, Alice corrige puis relance **le même** agent avec SendMessage. Au deuxième CHANGES_REQUESTED sur un même lot, c'est une règle d'arrêt.
4. **Archivage.** Gate : `review-check.sh`. Alice copie PLAN et REVIEW dans `docs/aidd/NN-sujet/`, sur la branche, dans un commit à part.
5. **Push et PR.** Alice pousse et ouvre la PR : une quinzaine de lignes, avec un lien vers `docs/aidd/NN-sujet/`.
6. **Fusion.** Alice attend la CI et le preview Vercel, puis applique les règles de fusion.

**Règles de fusion.** Alice fusionne en squash seulement si toutes ces conditions sont réunies :
- verdict APPROVE ;
- tous les checks déclenchés sont verts ;
- preview Vercel en succès ;
- E2E du lot vert (ou le repli prévu) ;
- gates AIDD-Flow passés.

**Après chaque fusion qui touche le front :**
- attendre le déploiement de production (statut du déploiement via `gh api repos/V-Vaal/Kinoshi/deployments`) ;
- contrôler la production dans Chrome : kinoshiio.vercel.app répond, l'accueil s'affiche, et la console ne montre aucune erreur nouvelle ;
- si la production casse, ouvrir immédiatement une PR de `git revert` et la fusionner, puis considérer le lot comme bloqué.

**Règles d'arrêt.** Le lot est bloqué : Alice le laisse non fusionné, écrit le blocage dans `HANDOFF.md`, et passe aux lots qui ne dépendent pas de lui. Les cas :
- deux CHANGES_REQUESTED sur le même lot ;
- CI rouge après deux tentatives de correction ;
- régression E2E non résolue ;
- captcha, 2FA, demande de connexion ou de mot de passe dans Chrome ;
- découverte d'un nouveau secret (ne pas l'afficher, le signaler) ;
- besoin d'argent, du mainnet, ou d'une clé privée autre que `DEPLOYER_PRIVATE_KEY` ;
- toute transaction Sepolia signée qui ne fait pas partie du lot 7b ;
- suppression d'un fichier ou d'une branche qui n'est pas listé dans ce plan ;
- action hors du périmètre autorisé.

**Honnêteté de la trace.**
- L'en-tête de chaque REVIEW indique : « Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine ».
- `docs/aidd/README.md` présente ce pipeline tel quel.
- Les commits portent `Co-Authored-By: Claude`.

**Rapport final.** `.aidd-flow/aidd/work/HANDOFF.md`, puis le message de fin d'Alice : ce qui est fusionné, ce qui est bloqué et pourquoi, les alertes restantes, et la liste des actions qui reviennent à Val.

## Harness AIDD-Flow (pièges relevés)

- Installation : `bash [masqué] [masqué]`, puis ajouter `.aidd-flow/` et `AGENTS.md` à `.git/info/exclude`.
- **Vider ensuite `.aidd-flow/aidd/work/`** (garder `.gitkeep`) **et `.aidd-flow/cache/`**. L'export recopie des artefacts factices, dont une REVIEW déjà à APPROVE, ce qui ferait passer les gates à tort.
- Écrire `**Domain**: web3` dans `.aidd-flow/aidd/memory/techContext.md`.
- PLAN : titres exacts, en anglais : `## Goal`, `## Scope`, `## Out-of-scope`, `## Files to touch`, `## Steps`, `## Tests / Checks`, `## Rollback`. Le contenu est en français. Pas d'INTAKE.
- REVIEW : `## Verdict` suivi de `**Verdict**: APPROVE|CHANGES_REQUESTED`, et une section `## Test evidence` non vide.
- `aidd-check.sh` ne lance aucun test (pas de `package.json` à la racine) : les preuves sont collées dans la REVIEW. Il exige une preuve Context7 dans `SUMMARY.md`, via `bash .aidd-flow/scripts/c7-docs.sh --library <id> --topic <t>` sur la bibliothèque du lot.
- **Ne jamais lancer `aidd-finish.sh`** : il fait un `git add -A` qui embarquerait `AGENTS.md`.
- Pour chercher dans le code, utiliser `git grep` ou `/usr/bin/grep`, jamais `rtk grep`.
- **Gate de secrets, déjà validé** : `git grep -lE '0x[0-9a-fA-F]{64}|alchemy\.com/v2/' -- ':!*.json'`. Les fichiers JSON sont exclus parce que les ABI et le bytecode contiennent des hexadécimaux de 64 caractères. Le 08/12, cette commande trouve exactement 4 fichiers : `backend/scripts/mintMUSDC.ts`, `frontend/constants/index.sepolia.ts`, `frontend/lib/wagmi.sepolia.ts`, `frontend/utils/client.ts`.
  - Avant le lot 2, la relancer pour vérifier qu'elle trouve toujours ces 4 fichiers. Si elle n'en trouve pas 4, l'outil est défaillant : règle d'arrêt.
  - Après le lot 2, elle doit trouver 0 fichier.
  - Ne jamais afficher le contenu des lignes trouvées : seulement les noms de fichiers.

## Lots, dans l'ordre

**Prépa (sans PR)**
- Installer le harness.
- **Révoquer la clé Alchemy `[masqué]…` dans Chrome**, après deux contrôles. Si l'un des deux est positif, ne pas révoquer et signaler dans le rapport.
  - Aucun autre projet de `[masqué]` ne référence la clé. Commande à utiliser, qui n'affiche que les noms de fichiers : `/usr/bin/grep -rl --exclude-dir=node_modules --exclude-dir=.git '[masqué]' [masqué]`. Ne doivent sortir que des fichiers de `[masqué]`.
  - Le tableau de bord ne montre pas de trafic récent sur l'application.

  Ensuite, **supprimer la clé** plutôt que la régénérer, pour qu'aucun nouveau secret ne s'affiche. Si la seule option est de supprimer toute l'application, s'arrêter et signaler. Si une confirmation par mot de passe ou par 2FA apparaît, c'est une règle d'arrêt pour cette action seulement. Ce n'est pas bloquant pour la suite.
- Ne pas toucher au compte `0x88FF…`, ni l'utiliser.

**1. Fusionner la #11 (PR de bot : next 15.5.29 et sharp 0.35.5)**
- Le Reviewer relit le changelog de Next entre 15.3.3 et 15.5.29, ainsi que le diff du lockfile. Sa revue est publiée en commentaire de la PR, il n'y a pas de dossier `docs/aidd/` pour ce lot.
- Gate : CI et preview verts, plus un contrôle du preview dans Chrome (pages rendues, fenêtre de connexion qui s'ouvre, console sans erreur nouvelle). L'E2E n'existe pas encore.
- Fusion en squash, puis fermer la #12, remplacée par la #11. Ce lot est urgent.

**2. `fix(security)` : secrets et fichiers indus**
- Supprimer `backend/scripts/mintMUSDC.ts`, ainsi que `frontend/utils/client.ts`, `frontend/lib/wagmi.sepolia.ts`, `frontend/constants/index.sepolia.ts` et `frontend/lib/config.ts`.
- Avant de supprimer, faire un `git grep` des importeurs (chemin relatif et alias `@/`), qui doit être vide. Le build doit être vert après la suppression.
- Ajouter `backend/.env.example` et `frontend/.env.example`, et une exception `!.env.example` dans `.gitignore`.
- `git rm -r backend/bin`, et ajouter `bin/` au `.gitignore`.
- Commiter `docs/aidd/README.md` et `docs/aidd/PLAN-RETENU.md` (voir la section sur l'expérience). Le README de `docs/aidd/` raconte l'incident de la clé sobrement, en trois lignes : exposée, sans rôle, compte abandonné, clé Alchemy révoquée.
- Vérification : le gate de secrets (section Harness) trouve 4 fichiers avant le lot et 0 après.

**3. `ci`** (avant le lot README : tant que les filtres `paths` existent, une PR qui ne touche que la doc ne déclenche aucune CI)
Dans les deux workflows :
- Node 22 ;
- `permissions: contents: read` ;
- `push` sur main et `pull_request` ;
- suppression des filtres `paths` ;
- `concurrency` ;
- `workflow_dispatch` ;
- cache npm.

Renommer les jobs en `backend` et `frontend` (aujourd'hui `test` et `frontend-check`) : ces noms servent aux checks requis du lot 11. Backend : corriger l'import cassé de `scripts/2-deploy.vault.sepolia.ts`, puis ajouter `npx tsc --noEmit`. Retirer le script `lint`, qui est cassé.

**4. `docs` : retirer les affirmations fausses du README**
Retirer ou corriger « Code review obligatoire », « > 90 % » (remplacé par les chiffres réels), « TDD », « Mainnet prévu », Contribution et Licence. À la place de « Code review obligatoire », mettre les deux lignes sur l'expérience, avec un lien vers `docs/aidd/`. Petit correctif rapide : le dépôt peut être lu à tout moment.

**5. `fix(front)` et `test(e2e)` : clé du profil et test bout en bout**
- **Harness E2E**, à vérifier avec Context7 avant d'écrire :
  - Playwright dans `frontend/e2e/` ;
  - un nœud Hardhat qui **forke Sepolia** depuis un RPC public sans clé (`https://ethereum-sepolia-rpc.publicnode.com`), avec `chainId` 11155111, pour garder les adresses déployées ;
  - un wallet simulé injecté dans la page (fournisseur EIP-1193 ou EIP-6963 relié au nœud local, avec un compte Hardhat déverrouillé). Préférer une bibliothèque maintenue, sinon un petit shim ;
  - le front lancé en local avec `NEXT_PUBLIC_RPC_URL_SEPOLIA=http://127.0.0.1:8545`.

  Cela demande un transport configurable dans `RainbowKitAndWagmiProvider.tsx` : `transports: { [sepolia.id]: http(process.env.NEXT_PUBLIC_RPC_URL_SEPOLIA) }`, qui retombe sur le RPC public si la variable est absente.
- **Un seul scénario** : connexion, profil de risque, accès à `/portefeuille`, mint de mUSDC, dépôt, retrait, avec un contrôle des soldes. Captures Playwright à chaque étape, dans `frontend/e2e/screenshots/`, hors git, et réutilisées au lot 10.
- Lancer le scénario sur main **avant** le correctif, pour qu'il échoue sur `/portefeuille` et démontre le bug. Corriger ensuite la clé (lire `kinoshi-risk-profile-<adresse en minuscules>` dans `AuthGuard`, `Header` et `StrategySelector`). Le scénario passe alors au vert.
- Script `npm run test:e2e`, documenté. Il n'est pas lancé en CI : un fork par RPC public y serait trop instable, et la PR le dit.
- **Fork neuf à chaque exécution**, sur le dernier bloc, jamais sur un bloc figé. Le RPC public n'est pas un nœud d'archive : des erreurs du type `missing trie node`, `header not found` ou `state unavailable` viennent du fork, pas du code. Dans ce cas, relancer un fork neuf, sans compter cette tentative dans la limite de temps.
- **Limite de temps** : si le wallet simulé ne fonctionne pas après trois approches, utiliser le repli. Le repli est un script Hardhat sur le fork (mint, approve, deposit, redeem via les contrats déployés, avec contrôle des soldes) plus le contrôle Chrome du preview. Le correctif de la clé passe quand même, vérifié en lisant le code et par le Reviewer.
- **À partir de ce lot, le gate E2E (ou son repli) est obligatoire pour toute PR qui touche le front ou les contrats.**

**6. `chore(deps)`**
- Front :
  - `npm audit fix` ;
  - `eslint-config-next` passé en 15.5.29 ;
  - le script `lint` passe de `next lint` à `eslint .` ;
  - suppression de `.eslintrc.json` ;
  - lint ajouté à la CI s'il passe.
- Back : `npm audit fix`, et un `overrides` sur `ws` si nécessaire.
- Ajouter `.github/dependabot.yml` :
  - npm pour `/frontend` et `/backend` ;
  - `open-pull-requests-limit: 0` ;
  - un groupe `applies-to: security-updates`.

  Syntaxe confirmée dans la doc GitHub.
- La PR liste les versions des dépendances directes qui ont bougé, et les alertes restantes avec leur justification.
- Fermer #9, #10, #13 et #14.
- Gate : E2E.

**7. `fix(contracts)` : faille de `redeem`, conformité ERC-4626 et redéploiement du Vault**

*7a. Code (première revue)*
- **Tests qui démontrent les défauts, commités d'abord, en rouge** :
  - un tiers rachète les parts d'un autre sans allowance ;
  - `mint()` contourne la pause et l'allocation.
- **Correctifs, minimaux** :
  - `_spendAllowance(owner, msg.sender, shares)` dans `redeem` quand l'appelant n'est pas `owner` ;
  - `mint` qui revert, sur le modèle de `withdraw` ;
  - `maxMint` et `maxWithdraw` qui renvoient 0 ;
  - `previewRedeem` nette des frais de sortie.
- Tests au vert. Couverture remesurée et reportée dans la PR.
- **Script de déploiement** `scripts/2-deploy.vault.sepolia.ts`, réparé : il déploie le seul Vault et lit le reste sur la chaîne.
  - Constructeur : `asset` = mUSDC, `registry` et `oracle` existants, et `treasury` = `0x2491…cb49`, une adresse saine, à la place du `0x88FF…` exposé.
  - Configuration recopiée **depuis l'ancien Vault, lue on-chain** : `getAllocations()`, frais de sortie et de gestion, destinataire des frais.
  - Avant d'écrire le script, vérifier dans `Vault.sol` et `scripts/deploy.ts` s'il faut un autre câblage (rôle à accorder, enregistrement dans le registre). Les `mint` et `burn` des mocks sont publics.
  - Le script affiche l'adresse déployée et écrit les adresses dans un fichier JSON hors git. Il n'affiche aucun secret.
- **Répétition sur un fork local de Sepolia** : on se fait passer pour `0x2491…` (`hardhat_impersonateAccount`), on déploie, on configure, puis on rejoue le scénario E2E contre ce Vault, avec l'adresse passée par variable d'environnement.
- Revue du Reviewer, qui doit rendre APPROVE avant tout déploiement réel.

*7b. Déploiement réel (seulement si la clé est disponible, sinon c'est le repli)*
- Vérifier la clé : `DEPLOYER_PRIVATE_KEY` correspond à `W_A_T` et le solde dépasse 0,05 ETH. Le script de contrôle n'affiche que l'adresse et le solde.
- Commande, depuis `backend/` :
  `PRIVATE_KEY="$(sed -n 's/^DEPLOYER_PRIVATE_KEY=//p' ../.env)" RPC_URL_SEPOLIA=https://ethereum-sepolia-rpc.publicnode.com npx hardhat run scripts/2-deploy.vault.sepolia.ts --network sepolia`.
  - Un seul essai.
  - En cas d'échec en cours de route (Vault déployé mais configuration incomplète), relancer seulement la configuration manquante. Pas de second déploiement.
- Contrôle on-chain en lecture : rôles admin sur `0x2491…`, allocations et frais identiques à l'ancien Vault, `paused` à false.
- Vérification du code sur Sourcify avec hardhat-verify (sans clé), puis sur Etherscan par le formulaire web dans Chrome si aucun captcha n'apparaît.
- Commit sur la même branche :
  - nouvelle adresse dans `frontend/constants/index.ts` ;
  - ABI mise à jour par `copyabis` ;
  - adresse et lien de vérification dans la PR.
- L'ancien Vault (`0xE175…1c1f`) est mentionné comme abandonné, à cause de la faille de `redeem`.
- Seconde revue : SendMessage au même Reviewer, sur le diff d'adresse et d'ABI et sur les preuves on-chain.
- Gate : tests Hardhat, E2E sur un fork neuf (qui contient le nouveau Vault), puis contrôle du preview dans Chrome.

*Repli (pas de clé)* : on fusionne 7a seul. `frontend/constants/index.ts` garde l'adresse de 2025. La PR et le README disent que le correctif n'est pas déployé. Le rapport final explique à Val comment ajouter la clé et lancer 7b plus tard.

**8. `fix(front)` : fiabilité et en-têtes**
- Adresse de mEQUITY.
- Attendre le reçu de l'`approve` (`waitForTransactionReceipt`).
- Message clair en cas de refus dans le wallet.
- `fromBlock` fixé au bloc de déploiement.
- En-têtes de sécurité dans `next.config.ts` : `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. Pas de CSP, qui pourrait casser les connecteurs de wallet ; la PR le dit.
- Gate : E2E. Dans Chrome, contrôler aussi les en-têtes de réponse du preview.

**9. `refactor(front)` et `chore` : nettoyage mécanique**
- Supprimer :
  - le code mort et les dépendances listés dans l'audit ;
  - les logs de debug (on garde les `console.error` des `catch`) ;
  - les commentaires de process ;
  - le bloc sans effet de `SimpleDepositForm` ;
  - `scripts/setup-sepolia.sh` et `scripts/update-addresses.sh` à la racine, `backend/scripts/addadmin.ts`, `backend/scripts/deploymUSDC.ts`, `frontend/scripts/copyabis.sh` et le README de `frontend/scripts`.
- Le diff ne doit contenir que des suppressions. Le Reviewer le vérifie explicitement.
- Gate : build, lint et E2E.

**10. `docs` : README final et SECURITY.md**
- README d'environ 100 lignes, en français :
  - pitch ;
  - lien vers la démo et trois captures (PNG optimisées, prises par l'E2E et commitées dans `docs/images/`) ;
  - statut honnête (projet de formation Alyra 2025, testnet, non audité) ;
  - architecture ;
  - contrats Sepolia ;
  - « Tester sur Sepolia » : faucet, mint de mUSDC, dépôt, retrait ;
  - lancement en local et `npm run test:e2e` ;
  - tests, couverture et badges CI ;
  - **Limites connues** : celles qui ne sont pas corrigées, plus des droits d'admin contrôlés seulement côté client ;
  - **Historique de sécurité**, en deux lignes : clé de test exposée en 2025, sans rôle admin, compte abandonné ; faille de `redeem` corrigée en décembre 2026 et Vault redéployé à une nouvelle adresse, l'ancienne étant abandonnée. Version repli : corrigée dans le code, pas redéployée. Voir la PR ;
  - deux lignes sur la maintenance de décembre 2026 : une expérience AIDD-Flow sans relecture humaine, dans un cadre fixé à l'avance, voir `docs/aidd/`. Le projet de 2025 n'a pas été construit avec AIDD-Flow, et le README ne le prétend pas.
- Fusionner les trois `README.sepolia.md` dans le README, puis les supprimer.
- Corriger le script `deploy:sepolia`.
- `SECURITY.md` de cinq lignes : projet de formation, signalement par le canal privé de GitHub.

**11. Vérification des contrats et réglages du dépôt**
- **Sourcify (sans clé)** : le nouveau Vault est déjà vérifié au lot 7b. Vérifier les autres contrats déployés en 2025 (TokenRegistry, MockPriceFeed, les cinq mocks), avec les sources et réglages du commit de déploiement de juillet 2025.
  - Si le bytecode ne correspond pas, abandonner pour le contrat concerné.
  - Sur Etherscan, utiliser le formulaire « Verify and Publish » via Chrome (Standard JSON Input), sans clé d'API.
  - Au premier captcha, c'est une règle d'arrêt pour cette action.
  - Le README est mis à jour avec les liens réellement vérifiés.
- **Réglages GitHub via `gh api`** :
  - topics `erc-4626`, `solidity`, `hardhat`, `nextjs`, `wagmi` ;
  - `delete_branch_on_merge` activé ;
  - `has_projects` désactivé ;
  - « Private vulnerability reporting » activé ;
  - protection de main : PR obligatoire **sans approbation requise** (une approbation bloquerait les fusions), et checks CI `backend` et `frontend` requis.

  La protection s'applique en dernier, une fois toutes les PR fusionnées.
- **Branches** : supprimer ces 15 branches, toutes entièrement fusionnées. Revérifier avec `git merge-base --is-ancestor` juste avant de supprimer.
  - `feature/admin-oracle-editor`, `feature/admin-parameters`, `feature/admin-treasury`, `feature/deposit-allocation`, `feature/gestion-unauthorized`, `feature/mint-mockusdc`, `feature/strategy-selector`, `feature/user-dashboard`, `feature/user-withdraw` ;
  - `routes-front`, `refacto-front`, `route-investir`, `backup/refact`, `refacto-global`, `refact`.

**12. `docs(aidd)` : bilan de l'expérience**
`docs/aidd/BILAN.md`, construit à partir de `HANDOFF.md`, des REVIEW et de l'état de GitHub. Le Reviewer le relit sur un seul critère : tout ce qu'il affirme doit se vérifier dans les PR, les REVIEW ou sur la chaîne. Le lot est fusionné selon les mêmes règles que les autres. La protection de main (lot 11) est la **toute dernière action** du chantier, après cette fusion.

**Hors périmètre, à signaler à Val dans le rapport final**
- Retirer le compte `0x88FF…` de MetaMask s'il y est importé.
- Choisir lequel des deux projets Vercel garder : la suppression d'un projet n'est pas autorisée.
- En cas de repli au lot 7 : ajouter `DEPLOYER_PRIVATE_KEY` au `.env` puis lancer 7b. Le script est prêt et a été répété sur le fork.
- Licence, si Val en veut une.

## Vérification

- **Par lot, en local en Node 22.**
  - Front : `npm ci && npx prettier --check . && npm run lint && npm run build`.
  - Back : `npm ci && npx tsc --noEmit && npx hardhat test && npx hardhat coverage && npx prettier --check .`.
- **E2E à partir du lot 5.** `npm run test:e2e` sur un fork local de Sepolia, ou le repli prévu.
- **Par PR.** CI verte et preview Vercel en succès, puis contrôle du preview dans Chrome.
- **Après chaque fusion qui touche le front.** Contrôle de la production dans Chrome.
- **Fin de chantier.**
  - Aucune PR Dependabot ouverte, et dernière exécution Dependabot Updates en succès.
  - CI verte sur main.
  - `git grep` des secrets vide.
  - Zéro alerte critique, les alertes hautes restantes listées.
  - Le scénario E2E passe contre main.
  - Nouveau Vault déployé, configuré comme l'ancien, vérifié sur Sourcify et utilisé par la production. En cas de repli, le rapport le dit.
  - Gates AIDD-Flow passés pour chaque lot.
  - `git status` ne montre jamais `.aidd-flow/` ni `AGENTS.md`.

## Brief type du Reviewer (sous-agent Opus, effort xhigh)

> Tu relis le lot NN de Kinoshi (`[masqué]`), branche `<branche>`. Lis la section du lot NN dans `[masqué]`, `.aidd-flow/aidd/work/PLAN.md`, puis le diff `git diff main...<branche>`. Applique `.aidd-flow/aidd/review/review-checklist-web3.md` et `review-checklist-general.md`, là où c'est pertinent. Relance toi-même les vérifications du lot et colle les résultats. Signale les écarts au plan, les régressions, les secrets, les changements hors périmètre et les affirmations non prouvées dans la doc. Il n'y aura pas de relecture humaine après toi : sois exigeant, mais ne bloque pas pour des goûts personnels. Écris `.aidd-flow/aidd/work/REVIEW.md` en français, en 40 lignes au plus, avec l'en-tête des rôles, `## Findings`, `## Test evidence` et `## Verdict` (`**Verdict**: APPROVE` ou `CHANGES_REQUESTED`). Ne modifie aucun autre fichier. Ne pousse rien.

## Prompt de lancement d'Alice (à coller par Val dans la session Alice)

> Exécute de bout en bout, sans me consulter, le plan `[masqué]`, en commençant par la préparation puis le lot 1. Pour chaque lot, fais relire par un sous-agent Opus en effort xhigh, avec le brief type du plan. Pour ce chantier uniquement, je t'autorise d'avance, sans me redemander :
> - à pousser des branches, ouvrir des PR, publier des commentaires de PR et fusionner en squash selon les règles du plan, ce qui redéploie kinoshiio.vercel.app ;
> - à fermer les PR Dependabot #9 à #14 ;
> - à supprimer les fichiers et les 15 branches listés dans le plan, et rien d'autre ;
> - à utiliser `DEPLOYER_PRIVATE_KEY` de `[masqué]` pour déployer et configurer le Vault corrigé sur Sepolia, en la passant à Hardhat par variable d'environnement, sans jamais l'afficher ni la copier ;
> - à révoquer la clé Alchemy `[masqué]…` via Chrome ;
> - à soumettre la vérification des contrats sur Sourcify et Etherscan ;
> - à modifier les réglages du dépôt listés au lot 11 ;
> - à faire un revert si la production casse.
>
> Ces autorisations remplacent, pour ce chantier, ma règle générale de validation avant publication et avant suppression. Ce chantier est une expérience volontaire d'AIDD-Flow sans relecture humaine, dans le cadre fixé par ce plan : documente-la publiquement comme le plan le prévoit, sans l'enjoliver. Tu ne lis, n'affiches et ne saisis jamais aucun secret. Tu appliques les règles d'arrêt du plan. À la fin, tu me fais le rapport prévu.

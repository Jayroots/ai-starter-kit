# 03B.3a — Première qualification native OpenCode

**27 novembre 2026 · Arrêt après l’étape A.** La release candidate existe. Les fixtures sont prêtes. La résolution à froid est **BLOQUÉE** dans le contexte d’exécution testé. C21 est **NON EXÉCUTÉ**. Le mandat reçu couvre la préparation, la consultation des sources publiques et les contrôles locaux. Le téléchargement du binaire et la résolution/exécution du plugin attendent chacun l’accord du développeur. Aucun démarrage OpenCode, appel modèle ou accès MCP pendant le pilote. Coût modèle **0 €**.

## Hôte et périmètre réseau soumis à accord

| Élément | Vérification du 27 novembre |
|---|---|
| Starter Kit | `git rev-parse HEAD` donne `5c0a836479cb8fa8039da783b627e59636fda71d`. `git status --short --branch` initial affiche seulement `## main...origin/main`. |
| Machine | Pop!_OS 22.04 LTS, Linux `7.1.1-76070101-generic`, x86_64, glibc 2.35, AVX2, UID 1000. Node 22.20.0 sélectionné explicitement via NVM, npm 10.9.3, Git 2.34.1. Le PATH initial sélectionne Node 20.19.5. |
| OpenCode | Release **v2.4.2**, commit `fc31a485317970bcf6be7b431a9830aaef875731`. Archive officielle `opencode-linux-x64.tar.gz`, 125 MB affichés, SHA-256 publié **`452912288f934d1771bd5bd0d8611ba3a6adc3db3ac3333c37facf373770ba66`**. Aucun exécutable trouvé dans le PATH. Le digest porte sur l’archive. Les octets téléchargés, le hash de l’exécutable extrait et son `--version` restent à vérifier. [Release](https://github.com/anomalyco/opencode/releases/tag/v2.4.2) · [Artefacts et empreintes](https://github.com/anomalyco/opencode/releases/expanded_assets/v2.4.2) |
| Résolveur | La source du tag utilise `@npmcli/arborist` 9.4.0 (`reify`), `pacote` 21.5.1 et des spécifications Git compatibles npm. Elle active `ignoreScripts` à l’installation et consulte les verrous npm. Le dépôt déclare Bun 1.4.4 pour son outillage. Transport, processus, verrou et graphe de ce premier chargement restent à mesurer. [Implémentation au tag](https://github.com/anomalyco/opencode/blob/v2.4.2/packages/util/src/npm.ts) · [Versions du dépôt](https://raw.githubusercontent.com/anomalyco/opencode/v2.4.2/package.json) · [Paquet util](https://raw.githubusercontent.com/anomalyco/opencode/v2.4.2/packages/util/package.json) |
| Superpowers | Plugin officiel complet, MIT, v7.0.2, `superpowers@git+https://github.com/obra/superpowers.git#22f0b463e7a5e579904dd6211a520321035526f7`. L’arbre du tag dans le dépôt nu de l’audit est `8fddc972a73e9af7501442df0e638d8e29842b6b`. `git fsck --no-reflogs` réussit. Le manifeste racine audité ne déclare ni dépendance ni script. [Audit et empreintes](../catalog/methods/superpowers/AUDIT-03A-BIS.md) · [Guide du plugin au commit](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/docs/README.opencode.md) |

Deux fenêtres réseau sont proposées, l’une pour obtenir l’archive exacte depuis GitHub et sa redirection HTTPS vers `release-assets.githubusercontent.com`, l’autre pour la résolution à froid du seul dépôt `obra/superpowers` via `github.com` et éventuellement `codeload.github.com`. Ce sont des destinations prévues. Seul un essai tracé établira celles effectivement utilisées. Sortie HTTPS sur le port 443 via un relais filtrant, résolution DNS par le relais. Toute autre destination reste fermée, y compris registre npm, fournisseurs, télémétrie et mises à jour. Une origine ou un script inattendu suspend l’essai. Au redémarrage à chaud, couper aussi l’accès au relais.

**Confinement effectif — PARTIEL.** `unshare -Urn true` réussit. Dans ce namespace, Bubblewrap 0.6.1 a exécuté les deux tests du projet avec une racine minimale, l’environnement vidé, un home fictif, un PID namespace, un `/tmp` privé et la fixture en lecture seule. Le home de l’utilisateur et le socket Docker sont absents de la racine de test. Cela démontre l’isolation du test local. Les sondes pour le futur service ont rencontré trois limites.

- `docker -H unix:///var/run/docker.sock version` trouve le client 29.9.2, accès au daemon refusé. Aucune image inspectée ou tirée.
- `bwrap --unshare-all … /usr/bin/true` échoue lors de l’initialisation du loopback (`NETLINK_ROUTE`, `EPERM`). `unshare -Urn ip link show` confirme le refus netlink.
- `strace -qq -e trace=%process,%network -o /dev/null /usr/bin/true` échoue sur `PTRACE_TRACEME`. Aucune trace native disponible dans ce contexte.

Pour B, utiliser une exécution Linux jetable permettant le loopback privé, le traçage des descendants et un réseau à sortie filtrée. Avant d’y introduire OpenCode, tester le service local, les restrictions de montages et de sortie, la coupure du relais et la collecte des traces avec des commandes système. Monter seulement la distribution de test et les exécutables nécessaires en lecture seule, la cible et ses répertoires dédiés en écriture. Aucun socket d’administration ni donnée du poste dans le pilote. Aucun changement système ni élévation effectué.

## Préparation locale effectuée

La racine jetable de cette exécution est `/tmp/kit-03b3a-vb19sisg` (mode 0700). Le projet `A/project` contient `package.json`, `total.ts`, `total.test.ts` et `.agents/skills/temoin-c21/SKILL.md`. Une copie exacte constitue `B/project`. Le témoin contient un marqueur UUID identique dans les deux groupes. Chaque groupe possède ses propres répertoires vides pour home, config, cache, données, état, runtime et fichiers temporaires. Les données et l’historique OpenCode seront confinés dans ces chemins.

| Contrôle exécuté | Résultat |
|---|---|
| Préparation par script Python local, `node --test total.test.ts` sur A et B, puis `node total.test.ts` dans chacune des deux racines Bubblewrap | **PASS**. Liste vide → 0, liste signée → 5. Deux assertions réussies par groupe. |
| Comparaison des entrées, types, modes, nombres de liens des fichiers et SHA-256 avant/après les tests, puis `diff -r` entre projets | **PASS**. Instantané commun conservé hors des cibles sous `snapshot-initial.json`, SHA-256 `595e63b956d2766324701eb657d0af3d2d1a5155e233a792d2c40e2c7e3bb5e9`. |
| Copie de `src`, `templates`, `catalog` et `package.json` selon la fixture de `tests/method.test.mjs` | **PASS**. Dans la seule distribution temporaire, un ancrage pour Superpowers avec l’origine auditée, le digest du descripteur `b000dde6f1ead17db45b57f344dccddda436eca12fed0022dd4cb064818d868d` et le champ existant `qualifiedHost: "2.4.2"`. Cette valeur autorise la sélection pour le pilote uniquement. |
| `git rev-parse`, `git ls-tree -r` et `git cat-file blob` sur le dépôt nu de 03A | **PASS**. Empreintes du manifeste, des deux points d’entrée JS, de la licence et des quinze `SKILL.md` enregistrées dans `source.sha256` hors des fixtures et du futur cache. |
| `node src/cli.ts catalog` dans le dépôt de production | **PASS**. Sortie unique `none — Core seul (par défaut)`. |
| `git diff --check` et vérification équivalente du rapport non suivi avec `git diff --no-index --check` | **PASS**. Aucun diagnostic d’espacement. Les deux seuls chemins de travail modifiés ou ajoutés sont ce rapport et le cahier des charges (D11). |
| `env PATH=/home/jayroots/.nvm/versions/node/v22.20.0/bin:/usr/bin:/bin npm_config_offline=true npm run check` | **FAIL** dans le bac actuel. TypeScript passe. Le lanceur rapporte deux fichiers de tests réussis et trois en échec (`catalog`, `cli`, `method`). En exécution ciblée, C01/C11/C20 reçoit `spawnSync … EPERM`. La vérification complète est à rejouer dans un environnement autorisant les sous-processus et le traçage. |

Les quinze IDs attendus viennent chacun de `skills/<id>/SKILL.md` dans l’arbre audité. La découverte par OpenCode reste **NON EXÉCUTÉE**.

```text
brainstorming                diagnosing-superpowers          dispatching-parallel-agents
executing-plans              finishing-a-development-branch  receiving-code-review
requesting-code-review       subagent-driven-development     systematic-debugging
test-driven-development      using-git-worktrees             using-superpowers
verification-before-completion  writing-plans                writing-skills
```

## Exécution proposée après accord

1. Télécharger l’archive de la release dans un répertoire privé. Comparer son `sha256sum` à la valeur publiée avant extraction. Inspecter l’archive, extraire le CLI, relever son SHA-256 puis exécuter `opencode --version` et `opencode debug paths` dans le confinement validé.
2. Avec Node 22.20.0 et le CLI de la distribution temporaire, lancer `catalog`, puis `init --target <projet> --method <méthode> --dry-run` sur A (`none`) et B (`superpowers`). Examiner le diff, confirmer `init`, lancer `doctor --target <projet>` et comparer octets, modes et manifeste au plan. Tracer processus et réseau du CLI. Les tests de non-régression existants utilisent leurs propres cibles temporaires.
3. Dans chaque projet, démarrer un service privé à cache vide avec `opencode serve --hostname 127.0.0.1 --port 4096`. Capturer processus, réseau et écritures. Interroger `GET /api/plugin` avec la localisation du projet jusqu’au statut final ou au délai d’arrêt. Sur B, recouper le commit du verrou, le graphe, les scripts et les octets livrés avec les blobs audités. Inventorier à part les fichiers générés par le résolveur. [CLI](https://opencode.ai/docs/cli/commands/) · [Plugins](https://opencode.ai/docs/plugins/) · [API](https://opencode.ai/docs/api/)
4. Relever IDs, chemins et contenus exposés par `GET /api/skill` dans A et B. Comparer les corps de `brainstorming` et de `temoin-c21` à leur source. Une lecture API atteste seulement le contenu exposé. Consigner séparément une éventuelle ouverture par l’outil natif, l’injection dans le contexte transitoire du contrôleur et l’invocation par un modèle. L’API expérimentale d’activation de skill documente une reprise d’exécution. Écarter toute commande qui amorce une génération. [Skills](https://opencode.ai/docs/skills/) · [API](https://opencode.ai/docs/api/)
5. Rejouer les trois contrôles ci-dessous sur des copies. Suivre aussi le protocole des références externes préexistantes et de leur préservation. Arrêter le service, fermer le réseau de résolution, redémarrer sur cache chaud et réinterroger son statut. Arrêter tous les processus, examiner `uninstall --target <projet> --dry-run`, confirmer le retrait, comparer au snapshot et vérifier le cache avant/après le retrait. Un dernier service neuf doit exposer le témoin et attribuer chaque éventuel homonyme à sa source. [Protocole C21](RECETTE-LOT-03.md)

| Preuve C21 | État au premier arrêt |
|---|---|
| Installation/retrait sur A/B, résolution effective, graphe et chargement natif | **NON EXÉCUTÉ**. Résolution à froid **BLOQUÉE** sur le réseau disponible. |
| Découverte des quinze IDs, coexistence et contenu ouvert | **NON EXÉCUTÉ**. L’inventaire statique fournit les attendus. |
| Bootstrap | **PARTIEL** pour le mécanisme documenté dans le code audité (hooks du contrôleur). Injection en session et invocation par le modèle **NON EXÉCUTÉES**. |
| Configuration héritée | **NON EXÉCUTÉ**. Depuis un sous-répertoire, comparer les statuts avec `-superpowers` sous `.opencode/`, puis réactivation ultérieure. Vérifier les octets des deux configurations. [Configuration](https://opencode.ai/docs/config/) · [Plugins](https://opencode.ai/docs/plugins/) |
| Permission de skill refusée | **NON EXÉCUTÉ**. Règle `action=skill, resource=brainstorming, effect=deny`. Distinguer liste générale, visibilité pour l’agent, refus d’ouverture et bootstrap. Reporter au 03B.3b les preuves qui demandent une génération. [Permissions](https://opencode.ai/docs/permissions/) |
| Skill personnel homonyme | **NON EXÉCUTÉ**. Ajouter un second marqueur dans le `brainstorming` de projet, relever chemin et corps effectifs avant/après retrait. [Skills](https://opencode.ai/docs/skills/) |
| Cache chaud, réseau fermé, service neuf après retrait | **NON EXÉCUTÉ**. Les caches, le projet et le témoin feront l’objet de comparaisons distinctes. |

Les relevés horodatés de préparation couvrent au moins 5 min 53 s, de 09 h 33 min 26 s à 09 h 39 min 19 s (Paris). La lecture initiale précède cette mesure. Résolution et démarrage non exécutés, durées sans objet. Pour 03B.3b, attendre la recette native en environnement filtré, puis soumettre les preuves obtenues et celles qui exigent un modèle à une décision distincte sur le modèle, son authentification et le budget.

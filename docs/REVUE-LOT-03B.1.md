# 03B.1 — Catalogue déclaratif et rendu OpenCode

**Prêt pour revue humaine le 27 novembre 2026.** Sur Linux x86_64 et Node 22.20.0, les 25 tests de référence et les 15 tests ajoutés passent. La seule sélection distribuée est `none`. La validation architecturale 03A bis couvre le développement et les fixtures. L’approbation de production du plugin officiel reste une décision distincte.

## Démonstration

```console
$ node src/cli.ts catalog
none — Core seul (par défaut)
```

Dans la recette isolée, le rendu du candidat v7.0.2 (MIT) désigne `opencode.json` et fournit exactement les octets UTF-8 suivants, avec un LF final. Le test compare la chaîne entière.

```json
{
  "plugins": [
    "superpowers@git+https://github.com/obra/superpowers.git#22f0b463e7a5e579904dd6211a520321035526f7"
  ]
}
```

## Diff et responsabilités

Branche `main`, HEAD initial et final `989dd9b29c6ea53b628f5d2dffc454f319542d70`. Initialement, seul `docs/BRIEF-LOT-03B.md` était non suivi. Il appartient au propriétaire et reste tel que fourni. Le diff de travail comprend les fichiers suivants. Rien n’est indexé.

| État | Fichiers | Changement |
|---|---|---|
| Modifié | `src/cli.ts` | Aide et routage de la commande sans argument. Chargement des modules à la demande pour que le catalogue puisse fonctionner sans lire le template du Core. Les appels historiques de planification, confirmation et application sont conservés. |
| Ajouté | `src/catalog.ts` | Ancrages distribués, validation fermée, lecture bornée et affichage des sélections. La liste d’approbations de production est vide. |
| Ajouté | `catalog/methods/superpowers/descriptor.json` | Données du candidat de l’audit, sans copie des skills ni code amont. Les deux audits restent consultables à côté du descripteur. |
| Ajouté | `src/adapters/opencode/adapter.ts` | Fonction pure à partir d’une méthode validée. Le module choisit le nom de fichier, la clé JSON, la syntaxe Git et la sérialisation. Il retourne le texte en mémoire. |
| Modifié / ajouté | `tests/cli.test.mjs`, `tests/fixtures/lot02/installations.json` | Six cycles à partir d’installations figées du format 2. Le format 1 est couvert par B15 et sa fixture existante. |
| Ajouté | `tests/catalog.test.mjs`, `tests/fixtures/atelier/descriptor.json` | Ancrages propres aux tests, lectures hostiles, deux rendus, exercice du vrai CLI en lecture seule et trace des appels système. |
| Modifié | `package.json` | Le script de test inclut la nouvelle suite. Même verrou et mêmes dépendances. |
| Modifié / ajouté | `README.md`, `docs/ROADMAP.md`, `docs/REVUE-LOT-03B.1.md` | Commande disponible, statut du candidat, avancement et preuves de revue. |

Le Core conserve le consentement, les écritures, le diagnostic et le retrait. Il n’importe aucun adaptateur. Le catalogue part de la liste distribuée des triplets **ID, URL exacte, SHA-256 du descripteur brut**. Il ne découvre aucun fichier par parcours de répertoire. Le projet courant, l’environnement et les options CLI ne peuvent fournir une autre racine. Une entrée déposée à côté des méthodes distribuées est ignorée. L’empreinte couvre également les espaces et fins de ligne. Celle du descripteur candidat est `b000dde6f1ead17db45b57f344dccddda436eca12fed0022dd4cb064818d868d`.

Pour une entrée approuvée, le lecteur accepte au plus 4 096 octets et 64 entrées par liste. Il contrôle les répertoires depuis la racine du kit, puis le type, les liens, les permissions et l’identité du fichier ouvert. Il refuse notamment les chemins indirects, les répertoires du kit inscriptibles par le groupe ou par tous et les fichiers exécutables. Un futur déploiement contenant des approbations devra fournir ces permissions. La distribution et ses ancêtres externes relèvent de l’administrateur. Un processus capable de remplacer le code du kit peut remplacer sa liste de confiance. Celle-ci ne constitue pas une signature de distribution.

La méthode fictive `atelier` utilise le paquet `atelier-plugin`, une autre origine, une autre licence et un autre SHA via le même adaptateur. Pour un deuxième assistant, il faudrait qualifier son dialecte et sa découverte, étendre explicitement la validation du catalogue et ajouter une fonction de rendu dédiée. L’intégration future dans le Core devrait sélectionner cette fonction lors du plan et fournir les observations propres à l’hôte au diagnostic. Le consentement, les opérations de fichiers et la propriété restent du ressort du Core. La fixture de méthode apporte une preuve sur le seul rendu OpenCode.

## Contrôles exécutés

Les commandes Node et npm ci-dessous ont utilisé le binaire local de Node 22.20.0. Les cibles d’installation des tests étaient des répertoires temporaires. Les dépendances de développement étaient déjà présentes.

| Commande ou contrôle | Résultat observé |
|---|---|
| `git rev-parse HEAD`, `git status --short --branch`, `git diff 943a43d5862c29aa6eaa59d4e01674c49217fe29 HEAD -- src templates tests package.json` | Base conforme. Diff vide entre les deux commits pour ces chemins. |
| `npm run check` avant les changements, puis `node --test tests/cli.test.mjs` | TypeScript OK. Le premier lanceur de tests échoue en bac à sable. Le diagnostic ciblé montre `spawnSync … EPERM`. Avec les sous-processus locaux autorisés, **25 réussis, 0 échec, 0 ignoré**. Les deux traces historiques passent. |
| `git archive 943a43d5862c29aa6eaa59d4e01674c49217fe29 src/resource.ts package.json templates` | Extraction temporaire. Le module historique a servi à figer les octets installés et les manifestes, y compris les cinq variantes de bloc. La suite relit le JSON figé sans exécuter Git ni recalculer ces octets depuis le template courant. |
| `node --test --test-name-pattern=C16 tests/cli.test.mjs` | **6/6** après autorisation des sous-processus de test. |
| `node --test tests/catalog.test.mjs`, `npm run typecheck` | Validation développée par incréments. Les tests ont d’abord signalé les fonctions absentes, puis vérifié le contrat, les refus et les deux références attendues. |
| `strace -f -qq -e trace=%network,%process …/node src/cli.ts catalog` | Un seul `execve`, celui de Node, des threads `CLONE_THREAD` et des sorties. Aucun appel système réseau observé dans cette exécution. |
| `node --test --test-name-pattern='C19\|refus technique' tests/catalog.test.mjs` | Le premier harnais utilisait des sockets Unix pour les flux standard. Une exécution intermédiaire du contrôle complet a donné **38 réussis, 1 échec C19** sur `getsockname(0, AF_UNIX)`. Avec les flux sur fichiers locaux, le contrôle strict passe. Le test C20 a ensuite révélé un chemin privé en cas de module manquant. Le CLI retourne désormais un refus expurgé. |
| `npm run check` final avec `npm_config_offline=true` | `tsc --noEmit` réussi puis **40 tests réussis, 0 échec, 0 ignoré, 0 annulé**. Cette exécution comprend la trace automatisée `strace -ff -qq -e trace=%network,%process`, cache vide, et le test C20 corrigé. |
| `node src/cli.ts catalog`, `git diff --check`, `git status --short --branch` | Sortie reproduite plus haut. Contrôle du diff suivi et des nouveaux fichiers du jalon sans anomalie de blancs. Arbre de travail présenté dans le tableau des fichiers. |

## Statut de la recette

| Critères | Statut | Preuve et portée |
|---|---|---|
| A01–A16, B01–B20 | PASS | Suite historique complète avant et après changement, y compris les traces des cycles fichier et bloc. |
| C01 | PASS | Vrai CLI dans un répertoire temporaire en mode 0555, sans droit d’écriture Node, sans agent dans le PATH et sans lecture autorisée du projet. Seul `none` est affiché. L’affichage d’une liste non vide est testé avec la racine de fixture. |
| C11 | PASS | Structure et mécanisme fermés, ID réservé, traversée, doublon, source substituée, URL avec identifiants, champ exécutable et empreinte divergente refusés. Les fichiers adjacents n’accordent aucune autorité. |
| C13 | PARTIEL | Catalogue uniquement. Tests à 4 096 et 4 097 octets, liens, FIFO, répertoire en place d’un fichier, ancêtre lié ou inscriptible et modes dangereux. Les chemins d’installation du mode A restent à exercer. |
| C16 | PASS | Format 1 canonique et six installations du format 2. Diagnostic, idempotence, retrait exact. Les six tests vérifient aussi inode et ctime au diagnostic et à la réinstallation. À rejouer après intégration. |
| C17 | PARTIEL | Autre méthode et autre paquet validés et rendus avec le même code. Plan, diagnostic et retrait d’une méthode restent à exercer. |
| C18 | PASS | Descripteur du candidat comparé à l’empreinte indépendante de recette, version, licence et rendu complet au SHA exact. Deux appels donnent les mêmes octets. Branches, tags seuls et sources substituées refusés. |
| C19 | PARTIEL | Pour `catalog`, trace système à cache vide, un seul exécutable et zéro appel système réseau avec flux sur fichiers. Les traces A15 et B17 couvrent le réseau historique. Le cycle intégré A/C reste ouvert. |
| C20 | PARTIEL | Aide, sortie de production, succès 0, entrée invalide 2 et refus technique 1 sans chemin privé. Les commandes du cycle avec méthode restent à exercer. |
| C23 | PARTIEL | TypeScript et les 40 tests du périmètre passent. La suite d’intégration 03B.2 reste à exécuter. |
| C02–C10, C12, C14–C15 | NON EXÉCUTÉ | Manifeste v3, parcours de sélection, mutation native, interruptions et retrait avec méthode relèvent de 03B.2. |
| C21, C22 | NON EXÉCUTÉ | Zéro session OpenCode, résolution de paquet, exécution de plugin ou appel modèle. Version d’hôte, comportement, temps de session, tokens et coût mesuré : N/D. |

## Décision attendue

Valider le 03B.1 avant d’autoriser un travail sur le 03B.2. Le candidat reste en dehors de la liste de production. L’audit statique porte sur la source épinglée. Le paquet effectivement résolu, les droits du JavaScript, la découverte, le chargement et l’invocation devront faire l’objet d’autorisations et de preuves distinctes. Les livrables de ce jalon restent dans l’arbre de travail pour la revue.

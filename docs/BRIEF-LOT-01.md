# Brief Codex — Lot 01 : Core minimal local

## Mission

Créer le premier incrément logiciel du nouveau dépôt, sans reprendre le code de l'ancien par défaut. Lire `AGENTS.md`, le cahier des charges et la roadmap. Le présent document est la seule autorisation d'implémentation. Le projet historique est `https://github.com/Jayroots/ai-starter-kit-old` (lecture seule si accessible). Il contient des idées utiles : séparation plan/application, tests pilotes, détection des collisions, retrait conservateur. Ne pas reproduire toute son architecture.

## 1. Objectif et périmètre

Un développeur peut, à partir d'un clone local, prévisualiser, installer et retirer un AGENTS.md minimal sur une cible sans instructions existantes. Le Core reste neutre : aucun workflow ni skill installé. Un projet avec AGENTS.md personnel est reconnu et laissé intact ; le raccordement sera le lot 02. Sans autre ressource à installer au lot 01, ne rien créer dans ce cas, expliquer le refus/non-raccordement. Ne pas analyser ni modifier le code applicatif.

## 2. Avant de coder

- Confirmer qu'il s'agit du nouveau dépôt ; examiner Git et les fichiers présents. Ne rien effacer pour le rendre vide.
- Vérifier `node --version`, Git et la disponibilité des outils de développement. Node 22.18+ avec syntaxe TypeScript effaçable est le socle proposé ; fixer la plage supportée et documenter le runtime testé. Utiliser TypeScript strict, ESM, `node:test` ; aucune dépendance d'exécution. TypeScript est une dépendance de développement ; lockfile et `npm ci` seulement si autorisé, pas de téléchargement implicite à l'exécution.
- Présenter un plan court et la stratégie de propriété/retrait/reprise ; signaler toute contradiction ou contrainte majeure. Les choix du brief sont des propositions de mise en œuvre : demander validation si changement structurant nécessaire.

## 3. Structure minimale indicative

```text
AGENTS.md                    # instructions de contribution (fourni)
README.md                    # parcours réel et prérequis
package.json
package-lock.json            # si dépendance de dev résolue avec accord
tsconfig.json
.gitignore
src/
  cli.ts                     # arguments, affichage, confirmation
  installer.ts               # plan, application, diagnostic, retrait
  manifest.ts                # état et validation (si séparation utile)
templates/
  AGENTS.md                  # instructions installées chez le client
tests/                      # tests isolés
docs/                        # documents de cadrage fournis
```

Ne pas créer de répertoires `providers`, `adapters`, `workflows`, `catalog`, `agents`, `mcp` vides. Factoriser une fonction de sécurité des chemins si la réutilisation le justifie. Pas de classes, injection de dépendances ou interface générique sans nécessité. Les noms des fichiers peuvent varier si les responsabilités restent simples.

## 4. Contrat CLI

Exécution depuis le clone du kit, avec la cible explicite distincte du kit :

```sh
node src/cli.ts --help
node src/cli.ts init --target ../mon-projet --dry-run
node src/cli.ts init --target ../mon-projet
node src/cli.ts doctor --target ../mon-projet
node src/cli.ts uninstall --target ../mon-projet --dry-run
node src/cli.ts uninstall --target ../mon-projet
```

`init` et `uninstall` affichent toujours le plan avant modification et demandent confirmation explicite (non par défaut, saisie interrompue = refus). Au lot 01, pas de `--yes` : en automatisation, le test peut simuler une réponse explicite après aperçu ; aucune écriture sans approbation. Ne pas rendre le mode batch ou CI obligatoire. Le mode `--dry-run` et `doctor` ne modifient aucun fichier. Erreur claire et statut non nul pour une opération refusée en raison d'un conflit ou d'un état invalide ; refus volontaire sans changement clairement indiqué. Documenter les codes retenus.

Le plan liste les chemins relatifs, actions, fichiers personnels conservés, divergences et éventuelles suppressions. Montrer le contenu du nouveau AGENTS.md, ou une prévisualisation lisible et exacte. L'application revalide le plan et l'état concerné juste avant chaque mutation. Pas de réseau, modèle, package installé globalement, modification Git ou sous-processus tiers à l'exécution.

## 5. Ressources du Core

Cible sans AGENTS.md, installation réussie :

```text
mon-projet/
  AGENTS.md
  .ai-starter-kit/
    manifest.json
```

AGENTS.md installé : 5 à 10 lignes utiles, aucune référence à un fichier absent. Invariants proposés : respecter conventions et périmètre du projet ; protéger secrets/données ; faire approuver les opérations sensibles ; vérifier les résultats avant d'annoncer la fin ; signaler limites et vérifications non effectuées. Ne pas imposer brainstorming, TDD ou planification systématique. Pas d'information projet inventée. Ce fichier est distinct de l'AGENTS.md de contribution au kit.

Le profil `developer` est implicite : aucun questionnaire, fichier de profil ou `--profile` au lot 01. Le mode local sécurisé est unique : pas de drapeau `internal` ni de configuration OpenAI. Aucun dossier skills, instructions détaillées ou workflow vide. Le manifeste JSON suffit à stocker l'état nécessaire ; pas de config dupliquée.

## 6. Propriété et cycle de vie

Approche minimale proposée : manifeste versionné contenant format, version du kit, état et liste des ressources effectivement créées (chemin relatif, empreinte SHA-256, provenance interne). Pour ce lot, seules les destinations fixes AGENTS.md et métadonnées internes sont admises. Ne jamais suivre arbitrairement des chemins extraits d'un manifeste. Valider forme, version, entrées et empreintes contre les ressources connues. Un manifeste inconnu/altéré ou un dossier `.ai-starter-kit` personnel sans état reconnu bloque toute mutation. Un état ancien n'est pas une installation vide.

- `init` : cible existante, explicite, distincte du kit, racine non dangereuse ; refuser collisions, symlinks/jonctions et chemins qui sortent de la cible. Vérifier les parents et l'identité de la cible. Créer sans écraser (`wx` ou équivalent). Si AGENTS.md existait même à contenu identique, ne jamais le prendre en charge. Réinstallation intacte = aucune écriture.
- `doctor` : distinguer non installé, intact, manquant, divergent, AGENTS.md personnel non raccordé, état incomplet/invalide. Ne pas réparer automatiquement. N'affirmer aucune compatibilité agent.
- `uninstall` : prévisualiser précisément le retrait, revalider après accord ; retirer uniquement les ressources déclarées et dont le contenu correspond au plan et à l'état reconnu. Préserver toute divergence ou fichier inconnu ; conserver les métadonnées utiles au diagnostic. Ne pas supprimer récursivement. Retirer uniquement les dossiers gérés vides, sans effacer de contenu personnel.

Limite importante : un hash de contenu n'est pas une preuve d'identité ou de propriété exclusive. Un remplacement à l'identique peut être indétectable. Ne pas présenter le retrait comme garanti dans ce cas ; l'approbation explicite du retrait doit le rendre visible. Si l'état de propriété est incertain, ne pas supprimer et signaler. Si une preuve plus forte est nécessaire (comme les liens physiques du précédent kit), proposer une décision distincte avant d'ajouter cette complexité. Ne jamais supprimer un fichier personnel uniquement parce que ses octets correspondent au template sans installation reconnue.

Concurrence/interruption : adopter une stratégie simple et documentée (p. ex. verrou exclusif et état en cours, avec création exclusive et retrait vérifié). Refuser de reprendre aveuglément un état partiel. En cas d'échec, revenir en arrière uniquement pour les ressources effectivement créées et toujours reconnues ; sinon signaler l'état incomplet et préserver les fichiers. Tester au moins un échec partiel et une concurrence/collision. Ne pas promettre une transaction atomique multi-fichiers ou une défense absolue contre un processus hostile ayant les mêmes droits. Cible de recette = checkout local privé au repos.

## 7. Tests d'acceptation (obligatoires)

Utiliser des dossiers temporaires isolés, jamais un vrai projet. Exécuter le CLI réel en intégration ; couvrir la logique pure lorsque utile. Comparer les instantanés des octets avant/après et vérifier les codes de sortie.

| ID | Scénario | Attendu |
|---|---|---|
| A01 | Cible neuve, dry-run | Plan exact, zéro écriture. |
| A02 | Refus / EOF | Aucun changement. |
| A03 | Accord sur cible neuve | AGENTS.md et manifeste seuls ; aucune ressource méthodologique. |
| A04 | Réinstallation | Octets inchangés, aucune réécriture inutile. |
| A05 | Projet existant avec AGENTS.md et skills personnels | Aucun fichier modifié ou revendiqué ; message lot 02/non raccordé. |
| A06 | AGENTS.md personnel identique au template | Non géré, non supprimé. |
| A07 | Doctor sur intact, manquant, divergent, non installé | États exacts, zéro écriture. |
| A08 | Uninstall dry-run puis accord | Instantané initial retrouvé sur cible propre ; retrait annoncé. |
| A09 | AGENTS.md modifié après installation | Préservé ; divergence signalée et état conservé. |
| A10 | Fichier ajouté dans un dossier géré | Préservé ; aucun retrait récursif. |
| A11 | Cible ou destination symlink/jonction, cible kit, chemin dangereux | Refus sans écriture hors cible. |
| A12 | Manifeste incohérent / ancien / destination injectée, dossier réservé personnel | Refus de mutation et diagnostic. |
| A13 | Modification entre aperçu et application | Refus du plan périmé. |
| A14 | Erreur partielle et verrou/concurrence | Aucun écrasement, état explicable, reprise sûre ou refus documenté. |
| A15 | Exécution hors réseau | Aucune tentative de connexion ; test isolé ou instrumentation locale, sinon limite signalée. |
| A16 | CLI erreurs, help, cible absente | Sortie claire, codes documentés. |

Pilote fictif neuf : React/TypeScript avec package.json et App.tsx ; pilote fictif existant : Java/Spring Boot avec pom.xml, AGENTS.md et skill personnel. Ne pas compiler ces applications fictives : tester la préservation de leurs fichiers. Les tests lot 01 n'établissent pas que le modèle respecte AGENTS.md.

## 8. Documentation et livraison

README court : prérequis, six commandes, aperçu, distinction entre instructions du kit et du projet, fonctionnement local, limites et retrait. Documenter version supportée et plateforme réellement testée ; conserver un exemple Windows et un exemple Unix si vérifiés, sinon indiquer non testé. Définir `npm test`, `npm run typecheck` et `npm run check` (ou équivalents simples) ; aucun build requis pour lancer le CLI TypeScript effaçable. Exécuter les contrôles disponibles sans installation non autorisée.

Ordre : (1) état initial et plan, (2) squelette + tests, (3) plan et template, (4) installation/manifeste, (5) diagnostic/retrait, (6) sécurité et pilotes, (7) README et restitution. Petits changements, tests après chaque partie. Ne pas écrire les lots suivants.

Restitution : fichiers créés/modifiés, choix et hypothèses, commandes/résultats de tests réellement exécutés, tests non exécutés et raisons, démonstration de parcours, limites de propriété et reprise, écarts au brief et recommandation lot 02. Pas de commit/push/PR sans accord. Attendre la validation humaine après restitution.

## 9. Definition of Done

Le lot est accepté uniquement si les critères ci-dessus sont démontrés ou si les écarts sont explicitement soumis à validation. Le kit reste local, neutre, sans dépendances d'exécution et sans ressources inutiles. Aucun fichier existant n'est écrasé. Les instructions existantes ne sont pas modifiées au lot 01. Le cycle d'une cible propre est réversible, les divergences sont préservées, les limites sont honnêtement documentées. S'arrêter ici.

# AI Starter Kit

Le lot 01 installe des instructions minimales dans un projet local. Il utilise Node **22.x à partir de 22.18.0**, depuis le clone du kit, sans build ni dépendance d’exécution. La recette a été exécutée sous Linux x86_64 avec Node 22.20.0. Windows et macOS restent à tester.

## Essayer sur une cible temporaire

Exécuter ces commandes depuis la racine du kit, dans un shell Unix. La cible doit être un répertoire existant, distinct du clone. Aux deux invites, lire le plan puis saisir `oui` suivi d’Entrée pour l’appliquer. Une réponse vide, toute autre réponse ou une fin de flux avant la fin de la ligne annule l’opération.

```sh
node --version
cible=$(mktemp -d)
node src/cli.ts --help
node src/cli.ts init --target "$cible" --dry-run
node src/cli.ts init --target "$cible"
node src/cli.ts doctor --target "$cible"
node src/cli.ts uninstall --target "$cible" --dry-run
node src/cli.ts uninstall --target "$cible"
rmdir "$cible"
```

L’aperçu affiche les chemins concernés et le contenu exact du nouvel `AGENTS.md`. Après confirmation, la cible contient `AGENTS.md` et `.ai-starter-kit/manifest.json`. Le diagnostic affiche `intact`. Une nouvelle installation sur cet état conserve tous les octets. Après le retrait, le dernier `rmdir` vérifie que la cible de démonstration est vide.

Le fichier [AGENTS.md du kit](AGENTS.md) guide les contributions au dépôt. Le [modèle installé](templates/AGENTS.md) porte les instructions du projet cible. Le Core laisse au développeur le choix de sa méthode et de son agent. Il fonctionne hors ligne, sans modèle, sans lancement d’agent et sans inspection du code applicatif.

## Diagnostic et retrait

| État observé par `doctor` | Effet |
| --- | --- |
| Non installé | `init` propose la création. |
| AGENTS.md personnel non raccordé | Le projet conserve ses instructions et ses skills, y compris si les instructions sont identiques au modèle. Le raccordement relève du lot 02. |
| Intact | `uninstall` propose le retrait des deux fichiers et du répertoire vide. |
| AGENTS.md manquant ou divergent | L’état reste en place pour examen. |
| Manifeste invalide, dossier réservé personnel, verrou ou fichier inconnu | Les mutations sont bloquées. Le plan signale les éléments à conserver. |

Codes de sortie du CLI : **0** pour un succès, un état ordinaire, une opération inutile ou une annulation volontaire ; **1** pour un conflit, un diagnostic dégradé, un plan périmé ou une erreur d’accès ; **2** pour une syntaxe invalide. `doctor` reconnaît les instructions personnelles avec le code 0 ; une demande d’installation ou de retrait dans ce cas renvoie 1. `doctor` et les aperçus sont en lecture seule.

### Propriété et interruptions

Le manifeste décrit la version du format, celle du kit, l’état installé, le chemin, la provenance et l’empreinte SHA-256 de la ressource. Ce lot reconnaît uniquement la représentation exacte produite par cette version et compare les octets du fichier au modèle local. Un manifeste ancien ou réécrit, même simplement reformaté, demande un examen manuel. Toutes les destinations sont fixées dans le Core.

**Un remplacement à contenu identique peut être indétectable.** L’accord au retrait autorise aussi la suppression de ce remplacement. Le manifeste est local et non signé. Une copie intégrale de l’état et de la ressource peut être reconnue comme installée.

L’installation réserve le répertoire par création exclusive, crée les instructions puis écrit le manifeste en dernier. Le retrait prend un verrou exclusif temporaire et se termine par la suppression du répertoire vide. Chaque mutation est précédée d’une nouvelle inspection de la cible, des entrées, des identités locales et du contenu attendu. Le CLI refuse notamment les liens symboliques sur les chemins contrôlés, le clone, ses ancêtres et descendants, le répertoire personnel lui-même et les racines sensibles.

Après une interruption, lancer `doctor`, vérifier qu’aucune opération n’est encore active, puis examiner les fichiers restants avec la personne responsable du projet. Un répertoire réservé sans manifeste peut aussi être personnel. Le Core préserve les traces et exige une résolution manuelle avant une nouvelle installation. Il n’effectue ni réparation automatique ni suppression récursive. Le périmètre testé est un checkout local privé au repos. Plusieurs écritures successives ne forment pas une transaction atomique et un processus concurrent ayant les mêmes droits peut intervenir entre une vérification et une mutation.

## Vérifier le lot

`npm test` exécute les tests d’intégration avec `node:test` sur des dossiers temporaires. Ils couvrent A01 à A16 du [brief](docs/BRIEF-LOT-01.md), dont les pilotes fictifs React/TypeScript et Java/Spring Boot. Le cas A15 utilise `strace` s’il est disponible et autorisé, sinon il est signalé comme ignoré. Ces tests portent sur le CLI ; la lecture et l’application des instructions par un agent restent à évaluer.

`npm run typecheck` contrôle le TypeScript strict. `npm run check` enchaîne ce contrôle et les tests. Le contrôle de types requiert les versions de développement déclarées dans [package.json](package.json). La recette a utilisé les copies déjà présentes localement. Aucun paquet n’a été installé et aucun lockfile n’a été généré pour ce lot.

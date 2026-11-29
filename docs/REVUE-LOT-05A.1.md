# Revue du lot 05A.1 — qualification Graphify, 27 novembre 2026

## Diff de l’avenant

| Document | Changement |
|---|---|
| [Cahier des charges](CAHIER-DES-CHARGES.md) | Conservation de D01 à D11 et ajout de D12 à D21. L’ancienne mention « propriété du projet à clarifier » et l’exemple sous `.ai-starter-kit/instructions/` sont remplacés conformément à D17. Le projet conserve son document de contexte au retrait. |
| [Roadmap](ROADMAP.md) | L’ancien 05A se déroule en deux temps, qualification puis bootstrap. Le questionnaire passe de l’ancien 06 au 06A immédiatement après le bootstrap. Le second assistant relève de 06B. La Preview précède les enrichissements de la V1 complète. Le premier essai AST avance de 05C à 05A.1. |
| [README](../README.md) | Le parcours utilisable avec le Core seul est distingué des jalons Preview. Le statut de Superpowers tient compte du pilote OpenCode et de la recette du projet pilote interrompue. |
| [Registre de recette](REGISTRE-RECETTE-MANUELLE.md) | Historique du projet pilote conservé. Deux entrées en attente permettront de référencer les recettes Graphify et bootstrap après exécution. |

## Bilan final du lot 05A.1

**POC technique clos et validé avec réserves expérimentales.** Graphify et CodeGraph sont candidats pour la cartographie AST. Le choix reste ouvert. Sur les deux fixtures, il construit un graphe local sans modèle et permet de retrouver des fichiers et des relations. Sur Spring, les appels inférés doivent être vérifiés dans le code. Les mesures de construction, de consultation et d’actualisation figurent ci-dessous.

| Mécanisme | Décision pour la Preview |
|---|---|
| Installation native spécifique à OpenCode | **NO-GO définitif.** La version testée ajoute un hook automatique et modifie le fichier AGENTS.md géré par le Core. |
| Skill générique officiel en portée projet | Installation et retrait vérifiés, découverte par OpenCode observée, empreintes d’AGENTS.md et du manifeste préservées. La qualification en session modèle se poursuit en parallèle, comme la recette du projet pilote. Elle ne bloque ni le bootstrap ni la Preview. |

**Réserve expérimentale.** Zen a interrompu le premier témoin avec HTTP 429 avant toute réponse ou utilisation d’outil. La pertinence des réponses, les fichiers lus et les appels d’outils sur des tâches abouties, le temps de réponse, les tokens d’entrée et de sortie, le contexte, le cache et le quota restant n’ont pas pu être mesurés. L’activation du skill, le respect du mode de consultation et la réutilisation du graphe en nouvelle session modèle restent à vérifier.

**Périmètre retenu pour la suite.** Le bootstrap standard doit fonctionner entièrement sans Graphify. Après qualification comportementale concluante et validation humaine, l’intégration envisagée se limite à une installation externe facultative documentée, à la construction explicite du graphe par le développeur et à son exploitation par l’assistant. Les commandes éprouvées sont `graphify install --platform agents --project`, `graphify update .` et, pour retirer le skill, `graphify agents uninstall --project`. Le futur skill `project-bootstrap` pourra consulter des artefacts Graphify s’ils existent, si leur consultation est autorisée et s’ils sont suffisamment à jour. Cet usage reste à qualifier.

Le périmètre exclut le développement d’un adaptateur Graphify, l’installation de Python par le CLI, tout fork du skill officiel et toute intégration d’ECC ou de CodeGraph. À la clôture, la décision de suivi ouvre 05C par un mini-POC comparatif Graphify / CodeGraph, indépendant de la reprise de la recette Zen. Les fixtures et mesures ci-dessous serviront de référence. Le retour sur la lourdeur documentaire de Graphify reste à vérifier.

## Distribution et installation

Essai sous Linux x86_64, dépôt `6128b6b`, Node 22.20.0 et OpenCode 2.4.1. Le Python système 3.10.12 est inférieur au minimum requis (3.11.5, jusqu’à 3.14 inclus). Le wheel officiel `graphifyy==0.9.121` fournit la commande `graphify`. Empreinte SHA-256 vérifiée contre PyPI : `7a6a10c2e3a11709e5d9c8d01f03a97752f7f42b832a7c517c0181abed3c8e16`. Le dépôt est publié par Graphify-Labs. Le NOTICE crédite Safi Shamsi et les contributeurs. Le wheel contient LICENSE (Apache-2.0), NOTICE et LICENSE-MIT pour les portions historiques. Une redistribution devra conserver les mentions applicables et examiner les licences des dépendances. [Dépôt officiel](https://github.com/Graphify-Labs/graphify) · [Distribution testée](https://pypi.org/project/graphifyy/0.9.121/)

uv 0.13.10 et le wheel ont été téléchargés avec contrôle d’empreinte. uv a téléchargé CPython 3.12.16 (33,1 Mio annoncés). Installation isolée à partir de wheels uniquement : 31 paquets, résolution en 0,60 s, préparation en 5,35 s, venv d’environ 176 Mo. Les dépendances comprennent NetworkX, NumPy, RapidFuzz, PyYAML, Tree-sitter 0.25.2 et 25 grammaires, dont JavaScript 0.25.0 et Java 0.23.5. Aucun extra de modèle nécessaire. Une fois Python en place, une seule commande construit le graphe initial. L’installation à froid exige des téléchargements approuvés ou une distribution préparée hors ligne.

## Résultats sur les deux pilotes

Les [sources fictives](../tests/fixtures/graphify-05a1/sources.json) fixent les relations attendues. Les applications servent de corpus syntaxiques et n’ont pas été compilées. Une passe chronométrée par opération, sur la même machine, processus CLI neuf à chaque invocation. Les durées incluent le démarrage de Python. Les deux rapports de construction indiquent zéro token en entrée et en sortie. L’ordre React puis Spring peut favoriser le second par le cache système.

| Observation | React / Vite | Java / Spring Boot |
|---|---:|---:|
| Construction initiale, cache AST projet vide | 0,95 s | 0,26 s |
| Nœuds / relations | 21 / 34 | 21 / 26 |
| Taille de graph.json / GRAPH_REPORT.md / graph.html (octets) | 11 921 / 2 025 / 36 076 | 14 689 / 1 912 / 37 229 |
| Consultation du graphe préconstruit, `query Catalog --budget 300` | 0,13 s | 0,11 s |
| Taille de la réponse CLI (octets) | 2 817 | 1 374 |

**React.** Les imports relient `main.jsx` à `App.jsx`, puis à `CatalogPage.jsx`. La requête retrouve l’appel de `itemLabel` à la ligne 4 de la page. Le point d’entrée figure comme fichier malgré l’avertissement « aucun symbole » : le rendu est au niveau du module. Aucun nœud ne représente le chemin HTTP `/catalog`. Pour le vérifier, la carte conduit à `App.jsx`. La réponse contient 11 nœuds et 19 relations. Le CLI estime sa sortie à environ 780 tokens malgré le budget demandé de 300.

**Spring Boot.** Le graphe rattache `main` à la classe de démarrage et retrouve les références typées Controller → Service → Repository, y compris les constructeurs. Les deux appels de méthodes sont marqués `INFERRED`. La présence de `GetMapping` ne suffit à prouver ni l’URL ni le câblage Spring à l’exécution. Le scanner a ignoré `application.properties`. La requête affiche huit des seize nœuds trouvés et cite les trois fichiers Java utiles. La couverture des projets multimodules et des appels dynamiques reste ouverte.

**Graphe périmé.** Après renommage de la méthode Java `label` en `labelUpdated` et de son appel, `explain labelUpdated` ne trouve aucun nœud. Une actualisation explicite de 0,52 s réextrait les deux fichiers modifiés sur quatre. La même consultation retrouve ensuite la déclaration ligne 5 et l’appel inféré ligne 7. Aucun observateur de fichiers n’a été activé.

## OpenCode et réversibilité

| Essai en projet temporaire | Observation |
|---|---|
| `graphify install --platform opencode --project` | Écrit le skill, huit références, un marqueur de version et `.opencode/plugins/graphify.js`. Ajoute 14 lignes à la copie du template AGENTS.md. Le plugin enregistre `execute.before` et préfixe la première commande shell de la session par un rappel quand le graphe existe. L’essai d’installation s’est arrêté avant chargement du hook. |
| Installation native sur un Core installé par le vrai CLI | `doctor` renvoie 1 et désigne AGENTS.md divergent. Après `graphify opencode uninstall --project`, l’empreinte d’origine est restaurée et `doctor` indique « intact ». Le Core se retire. Deux répertoires vides subsistent sous .opencode. Le retrait sans `--project` laissait aussi le skill dans cette version. |
| `graphify install --platform agents --project` | La distribution officielle installe uniquement le skill, ses huit références et son marqueur sous .agents. Aucun hook observé. Le Core reste intact. Après retrait par `graphify agents uninstall --project` puis retrait du Core, la cible de cet essai est vide. |
| Découverte de la variante générique | Avec un service privé chaud, `GET /api/skill` ciblant explicitement la fixture Git retourne l’ID graphify, son chemin de projet et un corps identique au skill installé (espaces de bord ignorés). La liste à froid était vide et l’endpoint expérimental de lecture du fichier a répondu 404. Le service de recette a été arrêté. [Découverte OpenCode](https://opencode.ai/docs/skills/) |

## Complément en session OpenCode Zen

**Essai du 27 novembre 2026.** OpenCode 2.4.1, même modèle prévu pour chaque session : `opencode/deepseek-v4.1-flash-free`, référencé au tarif gratuit. A et B reprenaient exactement les onze fichiers fictifs React et Spring. B ajoutait le skill générique 0.9.121 et un graphe AST préconstruit de 42 nœuds et 60 relations. Le corps du skill installé est identique octet pour octet à celui du wheel. [Modèles et tarifs OpenCode](https://opencode.ai/docs/console/models/)

Chaque session disposait d’un home vierge distinct. Bubblewrap présentait la fixture en lecture seule sous `/project`, les outils et bibliothèques, sans monter le dépôt du kit, le projet pilote, un projet client ou le home personnel. Aucun AGENTS.md, manifeste du Core, MCP ou plugin sur les cibles modèle. Les permissions de recette autorisaient la lecture, la recherche locale, le skill graphify et les commandes de consultation `query`, `explain`, `path`. Le contrôle du vrai Core a eu lieu sur une troisième cible hors de ces montages.

| Tâche prévue, même consigne dans A et B | A — sources seules | B — skill et graphe |
|---|---|---|
| React : identifier l’URL du catalogue et la chaîne de fichiers et fonctions depuis le démarrage | **Interrompue.** Session créée, un événement de début d’étape, puis HTTP 429 `provider.free-limit`. | Non lancée après la réponse de quota. |
| Spring : identifier l’URL, les classes et méthodes appelées et le mécanisme d’injection | Non lancée. | Non lancée. Cette nouvelle session devait réutiliser le même graphe. |

Commande du témoin : `opencode run --standalone --format json --model opencode/deepseek-v4.1-flash-free "<consigne>"`. Chaque consigne demandait de citer les sources et, si disponible, d’activer explicitement le skill puis de consulter uniquement le graphe existant. Le CLI a terminé avec le code 1 en **1,37 s**, délai de refus compris. La trace de la session témoin contient zéro réponse et zéro appel d’outil. Aucun fichier source lu par un outil du modèle. Le fournisseur a indiqué `retryAfterMs=33485000` (9 h 18 min 5 s), au-delà des 30 minutes allouées. Aucun relevé de tokens, de cache ou de quota restant. La pertinence des réponses et l’économie de lectures restent inconnues.

**Comportement du skill.** Sa découverte et son contenu exposé par OpenCode sont établis dans le tableau précédent. Son texte prévoit une extraction sémantique pour certains documents, images ou PDF lors d’une construction complète. Le scénario autorisé limitait le shell aux consultations et interdisait la délégation. Le refus du fournisseur est survenu avant toute invocation. L’activation effective, les éventuelles tentatives d’action incompatible, la non-activation intempestive et la réutilisation dans une seconde session modèle restent à observer.

**Contrôles locaux terminés après le refus.** Deux processus CLI avec des homes neufs distincts ont exécuté `graphify query Catalog --depth 1 --budget 250` sur le même graphe en lecture seule. Sorties identiques et SHA-256 du graphe conservé. Sur la cible Core hors session, les empreintes d’AGENTS.md **et** de `.ai-starter-kit/manifest.json` sont restées identiques après installation puis après retrait du skill générique. Les deux appels à `doctor` ont déclaré le fichier intact. Après retrait du Core, la cible était vide.

## Sécurité et périmètre

Les commandes Graphify ont travaillé avec un home temporaire, un environnement vidé des clés fournisseur et des fixtures isolées du projet pilote. Une construction React à froid a été répétée sous `strace -f -e trace=network -e inject=connect:error=ENETUNREACH`. Zéro appel système réseau dans la trace, graphe construit. La portée de cette observation est la commande AST et cette fixture. L’installation des paquets a utilisé le réseau. Le HTML produit référence un script sur unpkg.com et n’a pas été ouvert. La consultation du JSON local et du rapport Markdown suffit au POC.

Un faux secret dans .env, un fichier sous node_modules et un fichier explicitement exclu par .graphifyignore sont absents des graphes testés. Sur React, un lien de fichier vers un témoin JavaScript hors cible n’apparaît pas non plus. Les caches, rapports et graphes peuvent révéler chemins, symboles, appels et dépendances. Garder les sorties du POC hors Git. La politique de partage d’un projet réel et le comportement face à d’autres types de liens restent à qualifier.

## Reproduction courte

Sur une cible temporaire, avec cache, Python et home réservés à l’essai, les opérations exécutées étaient les suivantes (chemins temporaires abrégés). Les fixtures sont matérialisées avec un retour à la ligne final par fichier.

```sh
uv --no-config venv --python 3.12 "$atelier/venv"
uv --no-config pip install --only-binary :all: --python "$atelier/venv/bin/python" "$wheel_verifie"
# Depuis la racine du kit, avec atelier pointant vers un répertoire temporaire vide de projets
python3 - "$atelier" <<'PYTHON'
import json, pathlib, sys
root = pathlib.Path(sys.argv[1])
for name, source in json.loads(pathlib.Path("tests/fixtures/graphify-05a1/sources.json").read_text()).items():
    target = root / name
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open("x") as stream:
        stream.write(source + "\n")
PYTHON
# Dans chaque fixture, avec le venv dans PATH et le home temporaire
graphify update .
graphify query Catalog --budget 300
# Dans la fixture Spring après renommage de la méthode et de son appel
graphify update .
graphify explain labelUpdated
```

Pour reproduire le contrôle OpenCode sur la variante générique, installer en portée projet, interroger le service privé chaud avec `GET /api/skill?location%5Bdirectory%5D=<fixture>`, puis retirer avec la même portée. Les temps de consultation ci-dessus ont été mesurés avant installation des skills.

**Contrôles du kit.** `npm run check` sous Node 22.20.0 a réussi hors confinement sur les cibles temporaires des tests : TypeScript et 73 tests réussis, aucun ignoré. La première tentative confinée avait signalé trois fichiers de tests en échec sans détailler les assertions. La recette du projet pilote / Superpowers conserve son statut interrompu. Le suivi de la recette comportementale Graphify figure dans le [registre de recette](REGISTRE-RECETTE-MANUELLE.md).

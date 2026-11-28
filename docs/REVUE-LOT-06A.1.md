# Revue 06A.1 — Questionnaire interactif et recommandations locales

Le questionnaire est disponible avec `ai-kit toolbox --target .` ou depuis le clone avec `node src/cli.ts toolbox --target CHEMIN`. Il fonctionne avant le bootstrap et avant l’installation du Core. La synthèse reste modifiable jusqu’à la validation finale. [Design et règles de recommandation](DESIGN-LOT-06A.md)

## Vérifications effectuées

**Contrôle final.** `npm run check` a terminé avec le code 0 sous Node 22.20.0. TypeScript a passé `tsc --noEmit`. Sur 93 tests, 93 ont réussi, avec 0 échec, 0 annulation, 0 test ignoré et 0 en attente. Durée du lanceur de tests : 29,952 s. Le lot ajoute 10 tests de dialogue, 4 tests de recommandation et 1 test dans la distribution de recette isolée.

- Référence avant modification sous Node 22.20.0 sur Linux, TypeScript et 78 tests réussis. Le sandbox refusant les sous-processus de test avec `EPERM`, le contrôle de référence a été exécuté avec l’autorisation de lancer les fixtures et strace.
- Les tests du dialogue couvrent les trois familles de projets, les technologies inconnues, les corrections, le refus d’une proposition, les choix multiples, le texte libre, la taille maximale, les caractères de contrôle, l’annulation et les fins de flux. Ils comparent l’arborescence et les octets avant et après. Le test du format historique 1 et les tests existants des formats 2 et 3 exercent la reconnaissance du Core.
- Dans la distribution temporaire de test, le choix explicite d’`atelier` qualifiée pour OpenCode 2.0.7 conduit à la commande d’aperçu correspondante. Retirer la qualification de cette distribution retire la méthode du questionnaire. Les règles de recommandation testent aussi le mode guidé, le choix Core uniquement, un autre assistant et un réseau restreint.
- Une exécution complète sous `strace -f -e trace=%network,%process,openat` sur la fixture React équipée a montré un seul `execve` (Node), ses threads, et aucun appel réseau. Les ouvertures dans la cible portaient sur le dossier géré, le manifeste, AGENTS.md et package.json, en lecture seule.
- Sur un pseudo-terminal piloté à la première invite, l’envoi de Ctrl+C puis, dans une autre session, de Ctrl+D a produit « Questionnaire annulé. Aucune modification. » avec un code de retour 0. Les cinq recettes en terminal, leurs durées, nombres d’invites et comparaisons de fichiers figurent dans le [registre de recette](REGISTRE-RECETTE-MANUELLE.md#questionnaire-06a1--27-et-28-novembre-2026).

## Extrait du terminal avant l’itération UX

Sur la fixture React, sélectionner « Intermédiaire » et confirmer le type existant a affiché les lignes suivantes.

```text
Indices détectés — version déclarée si connue et source locale
1. nodejs — package.json
2. react — 18 dans package.json
3. vite — 5 dans package.json
4. javascript — src/main.jsx
Technologies à retenir [Entrée = toutes, 0 = aucune, ou numéros] >
```

Après confirmation par Entrée, sélection des besoins 1 et 4 et choix d’OpenCode en contexte client, extrait de la synthèse obtenue :

```text
Technologies confirmées — nodejs, react, vite, javascript
Besoins prioritaires — Comprendre un projet existant · Corriger des bugs et écrire des tests
Assistant — OpenCode · Intermédiaire · Professionnel / client
Installation observée — Core absent.
Disponible en production — Core
Recommandation — Core seul. Le Core fournit les instructions de base, indépendantes de l’assistant.
Bootstrap facultatif pour documenter les conventions du projet, après installation du Core.
Non couverts par une ressource dédiée — Corriger des bugs et écrire des tests
```

## Reproduire sur trois cibles temporaires

Depuis le clone dans un shell Unix, utiliser Node 22.x à partir de 22.18.0. Les commandes suivantes créent des cibles de recette indépendantes, y compris les marqueurs utilisés par la détection. Les réponses se saisissent dans le terminal.

```sh
node --version
npm run check
atelier=$(mktemp -d)
mkdir -p "$atelier/neuf" "$atelier/react/src" "$atelier/spring/src/main/java"
printf '%s\n' '{"dependencies":{"react":"18","vite":"5"}}' > "$atelier/react/package.json"
touch "$atelier/react/src/main.jsx"
printf '%s\n' 'Conventions personnelles de recette' > "$atelier/react/AGENTS.md"
printf '%s\n' '<project><parent><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-parent</artifactId><version>3.4.0</version></parent></project>' > "$atelier/spring/pom.xml"
node src/cli.ts toolbox --target "$atelier/neuf"
node src/cli.ts toolbox --target "$atelier/react"
node src/cli.ts toolbox --target "$atelier/spring"
```

1. Sur le projet neuf, choisir le niveau débutant et déclarer une technologie envisagée. Vérifier que sa provenance reste visible et que le bootstrap est proposé pour plus tard.
2. Sur React, choisir le niveau intermédiaire. Confirmer les technologies, cocher la compréhension du projet et les tests, puis le contexte professionnel. Revenir aux besoins depuis la synthèse et vérifier le résultat du nouveau choix.
3. Sur Spring, choisir le niveau avancé et « Découvrir les méthodes expérimentales ». Sélectionner OpenCode et le réseau client restreint. Écarter le bootstrap depuis le menu et examiner les commandes restantes.

Pour exercer le Core installé, le préparer **sur la fixture React** avec la commande existante. Examiner le diff et saisir `oui`. Annuler le premier questionnaire avec Ctrl+C, puis terminer le second et vérifier l’état.

```sh
node src/cli.ts init --target "$atelier/react" --dry-run
node src/cli.ts init --target "$atelier/react"
node src/cli.ts toolbox --target "$atelier/react"
node src/cli.ts toolbox --target "$atelier/react"
node src/cli.ts doctor --target "$atelier/react"
```

## Limites et décision attendue

La production distribue le Core seul. Les technologies et besoins libres précisent la synthèse, sans créer de ressources. La détection hérite des limites du bootstrap sur les monorepos et les conventions non standard. Le kit qualifie techniquement OpenCode. Un autre assistant nécessite sa propre vérification. L’activation du skill de bootstrap et la qualité d’un contexte produit par un modèle restent suivies dans la recette 05A.2.

La revue humaine porte sur le vocabulaire, la facilité des corrections, la pertinence des recommandations et la durée du parcours. Le 06A.2 attend la validation de ce lot et une instruction distincte. Les approbations de production et la création de skills techniques conservent leurs circuits de décision.

## Itération UX — navigation clavier

Contrôle final sous Node 22.20.0 : `npm run check` réussit, TypeScript et 94 tests sur 94, aucun échec, aucune annulation, aucun test ignoré. La fixture au manifeste inconnu termine le questionnaire avec une installation non vérifiée, une seule commande proposée (doctor) et des fichiers identiques.

Clack Prompts 1.9.0 est épinglé dans le clone, avec ses types TypeScript. Le paquet exige Node ≥ 20.12.0. Le lockfile contient cinq dépendances transitives de production, toutes MIT comme Clack Prompts. Installation effectuée sans scripts, audit npm de production à zéro vulnérabilité signalée au moment du contrôle. Une mise à jour de ce code exécuté localement demande de revérifier le lockfile. Le raccourci npm a été recréé avec cache et préfixe temporaires hors ligne, puis `ai-kit catalog` a affiché le Core seul. [Documentation Clack](https://bomb.sh/docs/clack/packages/prompts/) · [Dépôt officiel](https://github.com/bombshell-dev/clack)

Sur React/Vite, après avoir décoché la compréhension du projet depuis « Modifier mes réponses », voici la transcription de la mise à jour en terminal texte de 42 colonnes.

```text
Proposition actualisée
Mon projet
Projet — existant (confirmé)
Technologies confirmées — nodejs, react, vite
Besoins prioritaires — Structurer mes développements
Assistant — OpenCode · Intermédiaire · Personnel
```

Le menu permet ensuite de valider, modifier, personnaliser ou annuler. Lancer les commandes des trois fixtures ci-dessus dans un terminal après préparation des dépendances du clone. Essayer aussi `NO_COLOR=1` et réduire la largeur de la fenêtre. [Résultats des recettes clavier](REGISTRE-RECETTE-MANUELLE.md#itération-ux-du-questionnaire)

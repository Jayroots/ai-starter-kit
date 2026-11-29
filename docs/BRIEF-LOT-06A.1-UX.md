# LOT 06A.1 UX — Amélioration de l'expérience développeur

## 1. Contexte

Le lot 06A.1 est fonctionnel : 93 tests réussis, questionnaire local, recommandations déterministes, fonctionnement hors ligne et absence de modification des projets hôtes.

Les recettes humaines ont néanmoins montré plusieurs défauts :

- Interface trop textuelle et peu engageante.
- Informations trop verbeuses.
- Navigation par numéros peu ergonomique.
- Synthèse intégralement répétée après chaque correction.
- Questions insuffisamment adaptées au type de projet.
- Questionnaire inaccessible lorsque le manifeste existant est invalide.

L'UX/DX est une exigence prioritaire de la V1.

## 2. Objectif

Transformer le questionnaire actuel en un assistant de configuration agréable, moderne, rapide et pédagogique.

Conserver les fonctionnalités, les décisions métier et les protections existantes.

## 3. Choix technique validé

Utiliser la bibliothèque officielle `@clack/prompts` pour améliorer l'interface interactive.

Documentation :
- https://github.com/bombshell-dev/clack
- https://bomb.sh/docs/clack/packages/prompts/

Avant intégration, vérifier :

- Version stable compatible avec Node.js 22.
- Licence, dépendances transitives et risques de sécurité.
- Compatibilité TypeScript.
- Conséquences sur l'installation et la distribution du Starter Kit.

Épingler la version retenue et maintenir le lockfile.

Clack constitue une exception validée au principe d'absence de dépendance d'exécution. Ne pas ajouter d'autres dépendances directes sans justification.

Conserver un fonctionnement hors ligne après installation des dépendances.

Les commandes historiques doivent rester utilisables sans chargement de Clack. Prévoir un chargement ciblé pour toolbox.

Conserver autant que possible le parcours textuel existant pour les environnements sans terminal interactif et les tests automatisés.

Ne pas créer de framework d'interface générique.

## 4. Améliorations graphiques

Prévoir :

- Un en-tête identifiable AI STARTER KIT.
- Des titres courts et une progression par étapes.
- Une palette sobre et cohérente.
- Une navigation avec les flèches.
- Une sélection multiple avec la touche Espace.
- Une validation avec Entrée.
- Des indications clavier discrètes.
- Des symboles distinguant les ressources disponibles, recommandées et expérimentales.
- Une synthèse finale compacte.

Le terminal doit rester lisible sans couleur et sur une largeur réduite.

Respecter NO_COLOR et les capacités du terminal.

Éviter les animations décoratives, les effets inutiles et les grands logos ASCII.

## 5. Simplification du questionnaire

Réduire la quantité de texte sans supprimer les informations indispensables.

Adapter les explications au niveau de maîtrise de l'IA.

Éviter de répéter les informations déjà connues.

### Projet et technologies

- Présenter les technologies détectées sous forme de sélection multiple préremplie.
- Permettre de les confirmer rapidement.
- Permettre leur correction et l'ajout de technologies libres.
- Conserver la distinction entre technologies détectées, déclarées et envisagées.

### Besoins

Adapter les choix au type de projet.

Sur un projet neuf, ne pas proposer « Comprendre un projet existant ».

Proposer notamment :

- Structurer mes développements.
- Améliorer la qualité du code.
- Développer des fonctionnalités.
- Corriger des bugs et écrire des tests.
- Autre besoin.

Sur un projet existant, conserver la possibilité de sélectionner la compréhension du projet.

### Méthodes

Présenter les choix simplement.

Expliquer les limitations du catalogue actuel une seule fois lorsque cela est pertinent.

Superpowers reste expérimental et non sélectionnable en production.

### Assistant et environnement

Conserver les choix actuels, mais raccourcir les explications.

Regrouper les avertissements de sécurité pertinents dans la synthèse.

Ne supprimer aucun garde-fou.

## 6. Synthèse et corrections

Organiser la synthèse en quatre parties :

1. Mon projet.
2. Ma toolbox recommandée.
3. Mes besoins non couverts et avertissements utiles.
4. Prochaines étapes.

Exemple indicatif :

    ◆ Votre toolbox

    Projet neuf · Angular / Java / Spring Boot
    OpenCode · Intermédiaire

    ✓ Core — recommandé
    ✓ Bootstrap — facultatif
    ◇ Superpowers — expérimental

    Skills techniques : catalogue à venir.

    ❯ Valider ma proposition
      Modifier mes réponses
      Personnaliser les ressources
      Annuler

Ne pas réafficher inutilement toutes les informations après une modification.

Préremplir les réponses précédentes lors d'une correction.

La validation finale termine uniquement le questionnaire. Elle ne déclenche aucune installation.

Les prochaines commandes doivent correspondre à la cible et aux choix réellement retenus.

## 7. Cas des manifestes invalides

La recette sur le projet pilote a révélé :

    invalide : manifeste inconnu ou altéré

Ne pas supposer la cause de cette erreur.

Étudier la possibilité de permettre le questionnaire en mode diagnostic, même lorsque le manifeste est invalide, à condition que la lecture de la cible reste sûre.

Dans ce mode :

- Afficher clairement l'anomalie.
- Ne pas considérer l'installation comme valide.
- Ne proposer aucune opération d'installation tant que le problème subsiste.
- Orienter vers doctor.
- Ne modifier, supprimer ou migrer aucun fichier.

Si cette évolution nécessite un affaiblissement des protections existantes, conserver le blocage et documenter la limitation.

Reproduire ce scénario avec une fixture.

Ne pas modifier le projet pilote.

## 8. Architecture

Réutiliser les modules existants :

- src/toolbox.ts
- src/recommendations.ts
- src/project-facts.ts
- src/cli.ts
- src/catalog.ts
- src/installer.ts

Limiter les modifications à la présentation, au dialogue et aux adaptations fonctionnelles nécessaires.

Conserver la séparation entre l'interface et les recommandations.

Ne pas refondre l'installateur, le manifeste ou le catalogue.

## 9. Tests et critères d'acceptation

Maintenir la couverture existante et adapter les tests d'interface si nécessaire, sans affaiblir les assertions métier.

Vérifier :

- Navigation clavier dans un pseudo-terminal.
- Sélections simples et multiples.
- Correction des réponses avec valeurs précédentes.
- Annulation, Ctrl+C et fin de flux.
- Fonctionnement sans couleur.
- Comportement sans terminal interactif.
- Terminal étroit.
- Questions adaptées aux projets neufs et existants.
- Synthèse cohérente après correction.
- Manifeste invalide.
- Absence d'écriture dans les projets hôtes.
- Fonctionnement hors ligne après préparation des dépendances.
- Absence de régression des autres commandes.

Exécuter npm run check.

Réaliser une recette sur un projet neuf et deux fixtures React/Vite et Java/Spring Boot.

Fournir des captures du terminal ou des transcriptions représentatives.

Ne pas prétendre avoir validé la qualité de l'UX à la place du développeur.

## 10. Documentation

Mettre à jour de manière ciblée :

- README.md, notamment les éventuels nouveaux prérequis d'installation.
- docs/DESIGN-LOT-06A.md.
- docs/REVUE-LOT-06A.1.md.
- docs/REGISTRE-RECETTE-MANUELLE.md.

Ne pas multiplier les documents inutilement.

## 11. Hors périmètre

- Application de la toolbox (06A.2).
- Catalogue de skills techniques (04B).
- Graphify et CodeGraph.
- MCP.
- Nouveaux assistants.
- Stockage des réponses.
- Modification des approbations de Superpowers.

## 12. Restitution

Présenter les changements, la dépendance retenue, les résultats des tests, un aperçu réel du nouveau questionnaire, les limitations et les commandes de recette humaine.

Arrêt pour validation utilisateur.

Aucun commit ni push automatique.
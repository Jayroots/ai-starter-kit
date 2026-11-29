# AI Starter Kit — Brief LOT 05A.1
## Qualification de Graphify pour le bootstrap projet

### 1. Contexte

Nous poursuivons le développement incrémental du repository `ai-starter-kit`.

Dernier état de référence connu :
- Lots 01 à 03C réalisés.
- 73 tests réussis lors du dernier bilan.
- CLI Node/TypeScript local et déterministe.
- Core indépendant des assistants.
- OpenCode premier assistant de qualification.
- Superpowers officiel en expérimentation.
- Manifeste v3 avec compatibilité historique.
- Méthode `none` par défaut en production.

La recette manuelle du projet pilote avec Superpowers reste ouverte, mais ne bloque pas ce lot.

Lire les instructions du repository, le cahier des charges, la roadmap et les dernières revues avant toute intervention. Vérifier l'état réel de Git et des tests.

### 2. Objectif

Évaluer Graphify comme solution officielle de cartographie structurelle et de support AST pour les projets logiciels existants.

Nous souhaitons permettre à un assistant IA de disposer rapidement d'une représentation exploitable de l'architecture, de mieux cibler ses explorations et de réutiliser cette connaissance entre plusieurs sessions.

Nous ne souhaitons pas développer notre propre moteur AST ou moteur de graphe lorsqu'une solution existante répond au besoin.

Sources de départ :
- https://github.com/Graphify-Labs/graphify
- Documentation officielle Graphify et intégration OpenCode.
- https://opencode.ai/docs/skills/
- https://agentskills.io/specification

Vérifier les sources actuelles et ne pas supposer que les commandes ou capacités décrites précédemment sont toujours valides.

### 3. Décisions validées

- Réaliser un POC Graphify avant le bootstrap complet.
- Utiliser la distribution officielle, sans fork ni réécriture de ses skills.
- Privilégier une analyse AST locale.
- Prévoir une intégration facultative dans le lot 05A.2 si le POC est concluant.
- Ne pas intégrer ECC.
- Ne pas intégrer CodeGraph dans ce lot.
- Ne pas utiliser de Cloud, de MCP Graphify, de hooks automatiques ou d'analyse sémantique exhaustive.
- Préserver un fonctionnement complet du Starter Kit sans Graphify.
- Limiter la complexité et les dépendances du Core.

### 4. Étape A — Audit technique

Identifier et documenter :

- Repository officiel et mainteneurs.
- Version stable ou révision immuable retenue.
- Licence et conditions de redistribution.
- Nom exact du package officiel.
- Versions Python nécessaires.
- Dépendances directes et composants tiers.
- Langages et extensions effectivement supportés.
- Mécanismes AST utilisés.
- Intégration officielle OpenCode.
- Commandes de construction, interrogation et actualisation du graphe.
- Distinction entre analyse structurelle et analyse sémantique.
- Éventuels appels réseau, téléchargements, télémétrie et appels LLM.
- Fichiers créés ou modifiés par l'installation.
- Portée locale, projet ou globale de la configuration.
- Modalités de retrait.

Distinguer systématiquement les capacités documentées des capacités réellement testées.

Ne pas utiliser un installateur distant exécuté directement sans audit et autorisation.

### 5. Étape B — Environnement expérimental

Créer un environnement isolé et réversible.

Ne pas ajouter Graphify aux dépendances Node du Starter Kit.

Utiliser un environnement Python isolé si nécessaire, après vérification du mécanisme officiel.

Ne pas modifier les configurations globales ou personnelles du développeur.

Ne pas modifier le projet pilote original, ses branches, ses sessions OpenCode ou la distribution temporaire utilisée pour la recette Superpowers.

Utiliser une copie isolée du projet ou un projet de test représentatif.

Préparer deux pilotes :

1. React/Vite, avec JSX ou TypeScript selon les fixtures disponibles.
2. Java/Spring Boot, avec contrôleurs, services, repositories et configuration.

Utiliser uniquement du code de test ou des données dont l'analyse est autorisée.

Ne pas transférer de code vers un service externe non approuvé.

### 6. Étape C — Construction du graphe

Tester le mécanisme officiel permettant une analyse structurelle locale, sans appel LLM pour cette phase.

Si aucun mode correspondant exactement à cette exigence n'existe, documenter le blocage et ne pas contourner la limitation sans validation.

Examiner les artefacts effectivement produits, notamment :

- Graphe structuré.
- Rapport d'architecture.
- Visualisation HTML si disponible.
- Informations sur les modules et dépendances.
- Métadonnées permettant d'identifier les sources analysées.

Vérifier les relations sur des exemples dont la structure réelle est connue.

Exemples React :
- Point d'entrée de l'application.
- Navigation et routes.
- Imports entre composants.
- Dépendances entre modules.

Exemples Spring Boot :
- Point d'entrée.
- Relations Controller / Service / Repository.
- Imports et dépendances entre classes.
- Limites éventuelles concernant l'injection de dépendances, les annotations et les appels dynamiques.

Ne pas considérer un graphe syntaxiquement valide comme une preuve de compréhension correcte de l'architecture.

Identifier les relations absentes, incorrectes ou seulement inférées.

### 7. Étape D — Qualification OpenCode

Tester le mécanisme d'intégration officiel de Graphify dans OpenCode.

Vérifier séparément :

- Installation ou disponibilité du skill.
- Découverte effective par OpenCode.
- Activation sur demande explicite.
- Consultation du rapport.
- Interrogation ciblée du graphe.
- Capacité à retrouver les fichiers sources pertinents.
- Réutilisation dans une nouvelle session.
- Absence d'activation non souhaitée.

Vérifier que Graphify peut coexister avec le Core et les méthodes sans imposer sa propre méthodologie de développement.

Si l'installation native modifie AGENTS.md ou un autre fichier existant, relever précisément les changements et les éventuels conflits avec notre manifeste.

Ne pas autoriser un écrasement silencieux.

### 8. Étape E — Comparaison fonctionnelle

Effectuer une comparaison courte sur des tâches identiques, dans des sessions distinctes.

Conditions :

A. OpenCode sans Graphify.

B. OpenCode avec Graphify et graphe préconstruit.

Conserver le même assistant, le même modèle, les mêmes permissions et des instructions comparables.

Exemples de tâches :

- Présenter l'architecture du projet.
- Identifier les fichiers concernés par une évolution fonctionnelle.
- Expliquer les relations entre plusieurs composants.

Relever lorsque disponible :

- Exactitude des réponses.
- Fichiers sources lus.
- Appels d'outils.
- Temps de construction du graphe.
- Temps de réponse.
- Tokens entrants et sortants.
- Volume du contexte.
- Taille des artefacts.
- Coût de l'actualisation.

Séparer le coût initial d'indexation du coût des consultations ultérieures.

Distinguer tokens cumulés, contexte courant, cache et quota fournisseur.

Si une métrique est indisponible, le signaler. Ne pas inventer de valeur.

Ce POC ne constitue pas une campagne statistique ni une preuve générale de gain de productivité.

### 9. Étape F — Sécurité et cycle de vie

Vérifier :

- Absence d'appels externes pendant l'indexation structurelle, dans la mesure où elle peut être observée ou contrôlée.
- Exclusion des secrets, fichiers sensibles, dépendances générées et répertoires volumineux.
- Respect des exclusions réellement supportées.
- Comportement face aux liens symboliques et chemins hors cible.
- Contenu sensible potentiellement présent dans les rapports et graphes.
- Politique de partage Git des artefacts.
- Actualisation après modification d'un fichier.
- Comportement en présence d'un graphe obsolète.
- Retrait de l'installation expérimentale.
- Préservation des fichiers appartenant au projet.

Ne pas assimiler analyse locale à confidentialité garantie : le contenu consulté par OpenCode peut être transmis au fournisseur du modèle selon sa configuration.

### 10. Critères de décision

Recommander GO uniquement si :

- Une version officielle identifiable peut être installée de manière approuvée.
- Le mode AST local est utilisable sans appel LLM.
- L'intégration OpenCode fonctionne dans le périmètre testé.
- Les résultats structurels apportent une valeur observable.
- Les modifications du projet sont maîtrisables.
- Les contraintes de sécurité sont compatibles avec la Preview.
- Le retrait et l'actualisation sont suffisamment simples.
- L'intégration ne nécessite pas une refonte du Core.

Un résultat partiel sur un langage doit être présenté explicitement.

Si Graphify est trop complexe, incompatible ou insuffisamment maîtrisé, recommander NO-GO ou report, puis poursuivre le bootstrap minimal.

Limiter le POC à environ deux heures de travail effectif. Signaler les obstacles avant de prolonger significativement l'expérimentation.

### 11. Livrables

Créer :

- `docs/BRIEF-LOT-05A.1.md`
- `docs/REVUE-LOT-05A.1.md`

La revue doit contenir :

1. Sources, versions et licences.
2. Environnement et commandes réellement utilisées.
3. Résultats React et Spring Boot.
4. Résultats OpenCode.
5. Comparaison avec et sans Graphify.
6. Sécurité, installation et retrait.
7. Limites et vérifications non réalisées.
8. Recommandation GO / NO-GO.
9. Proposition minimale d'intégration pour 05A.2.

Conserver uniquement les fixtures et scripts de reproduction utiles et non sensibles.

Ne pas committer les environnements Python, caches, graphes clients, secrets ou artefacts volumineux.

Mettre à jour le cahier des charges et la roadmap selon l'avenant documentaire transmis séparément.

### 12. Garde-fous

- Aucun changement fonctionnel du CLI de production.
- Aucune intégration Graphify définitive.
- Aucun moteur AST maison.
- Aucun orchestrateur multi-agent.
- Aucun ajout ECC ou CodeGraph.
- Aucun changement de format du manifeste.
- Aucun lancement du lot 05A.2 sans validation humaine.
- Aucun commit ou push sans accord explicite.

Exécuter les vérifications existantes du repository et fournir le bilan final, les fichiers modifiés, les commandes de reproduction et les décisions restant à prendre.
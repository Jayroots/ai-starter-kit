# BRIEF D'IMPLÉMENTATION — LOT 06A.1
## AI Starter Kit — Questionnaire interactif et recommandations locales

## 1. Contexte

Le repository AI Starter Kit dispose déjà d'un Core minimal, d'un CLI Node.js/TypeScript, d'un installateur déterministe, d'un manifeste v3 compatible avec les installations historiques, d'un catalogue de méthodes, d'un adaptateur OpenCode et d'un bootstrap projet.

Les lots 01 à 03C sont réalisés. Le POC Graphify 05A.1 est clos avec réserves expérimentales. Le bootstrap 05A.2 est techniquement validé.

La découverte du skill project-bootstrap est vérifiée avec OpenCode 2.4.1. Son activation effective par le modèle et la qualité du contexte généré restent à qualifier.

Ces réserves ne bloquent pas le 06A.

La priorité est de disposer rapidement d'une V1 Preview utilisable, simple et agréable pour les développeurs.

## 2. Travail préalable obligatoire

Avant toute modification :

- Examiner l'état Git et les éventuelles modifications locales.
- Lire AGENTS.md, README.md, docs/CAHIER-DES-CHARGES.md et docs/ROADMAP.md.
- Lire docs/DESIGN-LOT-05A.md, docs/REVUE-LOT-05A.2.md et docs/REGISTRE-RECETTE-MANUELLE.md.
- Examiner les modules existants et leurs tests.
- Exécuter la vérification de référence avec npm run check.
- Identifier les composants réutilisables.
- Signaler toute contradiction importante entre ce brief et l'état réel du repository.

Ne pas modifier ni supprimer les travaux locaux du développeur.

## 3. Décisions architecturales validées

- Nouvelle commande : `ai-kit toolbox --target .`
- Conservation des commandes existantes et de leurs comportements.
- Questionnaire interactif avec les API natives Node.js, notamment node:readline.
- Aucun ajout de dépendance d'exécution.
- Recommandations déterministes, locales, explicables et modifiables.
- Réutilisation de src/project-facts.ts.
- Réutilisation du catalogue de méthodes existant.
- Aucun nouveau stockage de profil.
- Bootstrap recommandé selon le contexte, jamais obligatoire pour accéder au questionnaire.
- Core seul par défaut.
- Superpowers reste expérimental tant qu'une décision humaine n'autorise pas son passage en production.
- Création et qualification des skills techniques reportées au lot 04B.
- Aucune orchestration multi-agents.

## 4. Découpage du lot 06A

### 06A.1 — Périmètre de cette implémentation

Questionnaire, détection, recommandations, personnalisation de la proposition, synthèse et orientation vers les commandes existantes.

Le parcours est entièrement en lecture seule vis-à-vis du projet hôte.

### 06A.2 — Hors périmètre immédiat

Raccordement de la toolbox à l'installateur existant, confirmation des modifications, prise en compte des installations existantes et qualification du parcours complet.

Ne pas implémenter le 06A.2 sans validation humaine du 06A.1.

Le lot 04B sera traité rapidement après le 06A afin d'enrichir le catalogue avec des skills techniques approuvés.

## 5. Objectifs fonctionnels

Permettre au développeur de :

- Comprendre ce que propose le Starter Kit.
- Identifier les informations déjà connues sur son projet.
- Confirmer, corriger ou compléter ces informations.
- Exprimer ses besoins et ses préférences.
- Examiner une toolbox recommandée.
- Modifier ou refuser les propositions facultatives.
- Comprendre ce qui est disponible, expérimental ou non couvert.
- Connaître les prochaines étapes concrètes.

Ne pas donner l'impression que des ressources inexistantes sont disponibles ou installées.

## 6. Parcours CLI

La commande doit fonctionner depuis un projet cible :

`ai-kit toolbox --target .`

Et directement depuis le clone :

`node src/cli.ts toolbox --target CHEMIN`

Ajouter la commande à l'aide du CLI.

Conserver la cible explicite obligatoire.

### Étape 1 — Introduction et diagnostic local

Présenter brièvement le rôle du questionnaire.

Indiquer qu'aucune modification du projet ne sera effectuée.

Valider le chemin de la cible avec le mécanisme existant.

Utiliser le diagnostic existant pour identifier le Core installé, absent ou divergent.

Réutiliser detectProjectFacts pour identifier les technologies, leurs versions déclarées, leurs sources et les éventuels avertissements.

Ne pas ajouter d'analyseur de code ou de mécanisme de détection parallèle.

### Étape 2 — Niveau de maîtrise de l'IA

Proposer :

1. Débutant : découvre les assistants IA et les bonnes pratiques.
2. Intermédiaire : utilise déjà l'IA pour coder et souhaite mieux la guider.
3. Avancé : maîtrise les assistants, les skills et les outils associés.

Adapter les explications à ce niveau.

Ne pas créer de profils persistants ni imposer une méthode selon ce seul critère.

### Étape 3 — Projet et technologies

Présenter le type de projet détecté, avec ses limites.

Permettre de confirmer ou corriger le type de projet : neuf, existant ou indéterminé.

Présenter les technologies détectées de manière lisible, sans répétitions inutiles.

Conserver la distinction entre :

- Faits détectés et leurs sources.
- Informations corrigées ou déclarées par le développeur.
- Technologies envisagées sur un projet neuf.

Ne pas transformer une déclaration utilisateur en fait détecté.

Permettre de compléter les technologies en texte libre et de ne pas répondre si elles sont inconnues.

Ne pas demander de ressaisir les technologies déjà détectées.

### Étape 4 — Besoins

Permettre une sélection multiple parmi :

1. Comprendre un projet existant.
2. Structurer mes développements.
3. Améliorer la qualité du code.
4. Corriger des bugs et écrire des tests.
5. Développer de nouvelles fonctionnalités.
6. Autre besoin.

Permettre une réponse libre facultative.

Les besoins libres ne doivent pas entraîner l'invention de ressources ou de recommandations prétendument qualifiées.

Si aucun élément du catalogue ne répond au besoin, le signaler clairement.

### Étape 5 — Préférences méthodologiques

Proposer :

- Me laisser guider.
- Core uniquement.
- Découvrir les méthodes expérimentales.
- Autres méthodes de production effectivement approuvées, si le catalogue en contient.

Utiliser productionCatalog() comme source d'autorité pour les méthodes sélectionnables en production.

La présence d'un descripteur dans le repository ne constitue pas une autorisation de production.

Superpowers peut être présenté à titre informatif avec son statut expérimental, mais ne doit pas apparaître dans une sélection installable en production tant que son approbation n'est pas acquise.

Ne jamais modifier productionApprovals pour rendre le questionnaire plus attractif.

Respecter le choix explicite du développeur.

### Étape 6 — Assistant utilisé

Proposer :

- OpenCode.
- Autre assistant.
- Je ne sais pas encore.

Préciser qu'OpenCode est l'assistant de référence actuellement qualifié techniquement.

Ne pas présenter les autres assistants comme incompatibles par principe, mais indiquer que leur compatibilité spécifique reste à vérifier.

Le Core reste indépendant de l'assistant.

### Étape 7 — Contraintes de l'environnement

Proposer un choix simple permettant d'identifier un projet personnel, professionnel/client ou soumis à des restrictions de réseau.

Ce choix sert uniquement à adapter les avertissements et recommandations.

Il ne vaut jamais autorisation d'accès à un modèle, à un réseau ou à des données confidentielles.

Ne demander aucun secret, identifiant client ou renseignement personnel inutile.

### Étape 8 — Synthèse

Présenter une synthèse lisible contenant :

- Type de projet.
- Technologies confirmées ou déclarées.
- Besoins prioritaires.
- Méthode recommandée et justification.
- Assistant sélectionné.
- Ressources disponibles.
- Ressources expérimentales éventuelles.
- Besoins non couverts.
- Avertissements utiles.
- Prochaines commandes à exécuter.

Distinguer explicitement ce qui est déjà installé, ce qui est recommandé et ce qui est simplement présenté à titre informatif.

Permettre de revoir les choix avant de terminer.

Prévoir un mécanisme simple de retour ou de correction des réponses, sans développer un moteur générique de navigation.

Ne pas afficher inutilement toutes les méthodes futures ou indisponibles.

## 7. Règles de recommandation

Implémenter une fonction déterministe indépendante du terminal.

Règles minimales :

- Le Core constitue la base recommandée.
- Si un Core intact existe déjà, indiquer qu'il est déjà installé.
- Si le diagnostic révèle une divergence, orienter vers doctor et sa résolution. Ne pas proposer une réinstallation forcée.
- Un projet existant peut bénéficier du bootstrap.
- Pour un projet neuf, recommander le bootstrap lorsque les informations utiles seront disponibles.
- Si le développeur souhaite structurer sa démarche, présenter une méthode approuvée lorsqu'elle est pertinente et compatible.
- En l'absence de méthode de production adaptée, conserver le Core.
- Superpowers peut être présenté séparément comme candidat expérimental.
- Le niveau débutant adapte principalement les explications.
- Les contraintes professionnelles entraînent des rappels de sécurité adaptés.
- Aucun skill technique ne doit être inventé à partir d'une technologie détectée.
- Aucun score de pertinence complexe.

Ne pas générer une fausse personnalisation lorsque toutes les configurations installables sont identiques.

Prévoir des tests avec des méthodes approuvées fictives en utilisant les mécanismes de test existants, afin de vérifier que l'ajout ultérieur de méthodes n'impose pas une réécriture du questionnaire.

Ne pas ajouter ces fixtures au catalogue de production.

## 8. Architecture attendue

Réutiliser notamment :

- src/cli.ts
- src/project-facts.ts
- src/catalog.ts
- src/installer.ts, pour le diagnostic en lecture seule
- src/manifest.ts, indirectement via les mécanismes existants
- src/bootstrap.ts, pour comprendre et référencer le parcours existant
- src/paths.ts

Nouveaux fichiers envisagés :

- src/toolbox.ts : orchestration du questionnaire et affichage.
- src/recommendations.ts : logique de recommandation pure.
- tests/toolbox.test.mjs : tests fonctionnels du questionnaire.
- tests/recommendations.test.mjs : tests unitaires.

Ces noms sont indicatifs. Une organisation plus simple est acceptable si elle conserve la séparation entre interaction et logique de recommandation.

Ne pas introduire de framework de formulaires, de moteur de règles générique, de système de plugins maison ni d'abstraction multi-agents.

Ne pas dupliquer le catalogue ou les métadonnées des méthodes.

L'extension aux skills techniques devra être possible ultérieurement, mais ne pas créer dès maintenant un système de descripteurs, un installateur de skills ou une nouvelle structure de catalogue sans besoin concret.

## 9. Gestion des entrées et annulations

Utiliser les API natives Node.js compatibles avec la version supportée par le projet.

Prévoir :

- Choix numérotés et réponses libres.
- Valeurs par défaut explicites lorsque cela est utile.
- Validation des réponses.
- Messages d'erreur compréhensibles.
- Possibilité de corriger une réponse.
- Annulation propre.
- Gestion de Ctrl+C et de la fin de flux stdin.
- Fermeture systématique de l'interface de lecture.
- Entrées bornées à des tailles raisonnables.
- Neutralisation des caractères de contrôle susceptibles d'altérer l'affichage du terminal.

Le lecteur actuel utilisé par les confirmations d'installation ne doit pas être modifié inutilement. Il est spécialisé dans les réponses courtes.

Prévoir une méthode simple permettant les tests automatisés avec des entrées simulées.

Ne jamais interpréter une réponse libre comme une commande shell.

Ne jamais considérer une fin de flux ou une réponse ambiguë comme une validation.

## 10. Gestion des projets existants

Le questionnaire doit fonctionner sur :

- Une cible neuve.
- Un projet existant sans Core.
- Un projet disposant d'un AGENTS.md personnel.
- Un projet équipé du Core.
- Une installation historique reconnue.
- Un projet dont les technologies sont inconnues.

En cas de divergence du Core ou de diagnostic bloquant, afficher clairement le problème et les prochaines étapes autorisées.

Ne pas corriger automatiquement les fichiers.

Ne pas modifier AGENTS.md, le manifeste, opencode.json ou le document de contexte.

Ne pas lire directement un manifeste non validé pour en déduire une installation fiable.

Ne pas lancer de migration de méthode.

## 11. Stockage

Toutes les réponses restent en mémoire pendant le questionnaire.

Ne créer aucun fichier profile.json, toolbox.json, cache ou historique utilisateur.

Ne pas modifier le format du manifeste.

Ne pas persister les technologies déclarées par le développeur.

Le document de contexte projet reste sous la responsabilité du projet hôte et du parcours bootstrap.

## 12. Sécurité et garde-fous

Le questionnaire doit fonctionner entièrement hors ligne.

Interdictions :

- Appel à un modèle distant.
- Appel réseau.
- Téléchargement de ressources.
- Exécution d'OpenCode.
- Exécution de plugin.
- Installation de MCP.
- Installation de skills.
- Installation automatique du Core.
- Modification des approbations du catalogue.
- Modification de fichiers du projet hôte.
- Exploration supplémentaire non nécessaire du code source.
- Lecture de secrets ou de fichiers d'environnement sensibles.

Conserver les protections existantes de validation des chemins, des fichiers et du catalogue.

Ne pas assouplir les garde-fous de sécurité pour faciliter les tests.

Ne pas utiliser de projet client réel.

Ne pas modifier le projet pilote original.

## 13. UX/DX

L'expérience doit rester pédagogique, professionnelle et rapide.

Présenter les questions par étapes avec des titres courts.

Expliquer les concepts lorsque cela aide réellement le développeur à choisir.

Utiliser les couleurs uniquement si le terminal s'y prête ; le parcours doit rester lisible sans couleur.

Ne pas implémenter artisanalement une interface complexe à navigation par flèches.

Éviter les questions redondantes.

Ne pas confondre le niveau en développement logiciel et le niveau de maîtrise de l'IA.

Cible UX proposée : terminer un parcours standard en environ trois minutes, à mesurer lors de la recette manuelle, sans en faire une promesse de performance.

## 14. Tests automatisés

Réutiliser node:test et les conventions existantes.

Couvrir au minimum :

### Détection et questionnaire

- Projet neuf sans technologie détectable.
- Projet React/Vite fictif.
- Projet Java/Spring Boot fictif.
- Projet existant avec technologies inconnues.
- Confirmation du type de projet.
- Correction du type de projet.
- Confirmation des technologies détectées.
- Correction et ajout de technologies.
- Technologies envisagées sur un projet neuf.
- Besoins multiples.
- Réponse libre facultative.
- Absence de réponse facultative.

### Recommandations

- Core seul par défaut.
- Core déjà installé.
- Respect du choix Core uniquement.
- Adaptation des explications au niveau de maîtrise.
- Recommandation du bootstrap selon le contexte.
- Méthode fictive approuvée effectivement sélectionnable.
- Méthode expérimentale non sélectionnable en production.
- Compatibilité avec l'assistant choisi.
- Besoin sans ressource approuvée.
- Contraintes professionnelles et hors ligne.

### Robustesse

- Réponse invalide puis correction.
- Retour et modification d'une sélection.
- Annulation volontaire.
- EOF prématuré.
- Interruption.
- Cible inexistante ou invalide.
- Entrées excessives ou caractères de contrôle.
- Diagnostic bloquant traité sans modification.

### Non-régression

- Commandes existantes inchangées.
- Installations historiques toujours reconnues.
- Catalogue de production toujours conforme aux approbations existantes.
- Aucune modification du projet cible, y compris après un questionnaire complet.
- Répétition du questionnaire sans effet de bord.

Comparer les états des fichiers avant et après les scénarios sensibles en réutilisant autant que possible les conventions de snapshot existantes.

Exécuter npm run check.

Ne pas supprimer, ignorer ou affaiblir un test existant pour obtenir un résultat positif.

## 15. Recettes manuelles

Exercer le parcours depuis un véritable terminal sur trois cibles fictives :

1. Projet neuf, développeur débutant.
2. React/Vite existant, développeur intermédiaire.
3. Java/Spring Boot existant, développeur avancé.

Tester également une annulation et une relance sur un projet déjà équipé du Core.

Documenter :

- Nombre de questions réellement posées.
- Durée observée.
- Lisibilité du parcours.
- Pertinence et limites des recommandations.
- Manipulations nécessaires.
- État des fichiers avant et après.

Ne pas inventer de résultats UX. Distinguer les vérifications effectuées par l'agent des observations qui nécessitent une recette humaine.

## 16. Documentation

Créer :

- docs/DESIGN-LOT-06A.md : design et décisions validées, distinction 06A.1 / 06A.2.
- docs/BRIEF-LOT-06A.1.md : présent brief.
- docs/REVUE-LOT-06A.1.md : bilan de réalisation et de vérification.

Mettre à jour de manière ciblée :

- README.md : commande, utilisation et limites actuelles.
- docs/ROADMAP.md : découpage du 06A et report explicite des skills techniques au 04B.
- docs/CAHIER-DES-CHARGES.md : nouvelles décisions validées si nécessaire.
- docs/REGISTRE-RECETTE-MANUELLE.md : résultats effectivement observés et recettes humaines restantes.

Préserver les décisions précédentes et l'historique des recettes.

Le 04B doit suivre rapidement le 06A ; l'ordre exact vis-à-vis des autres travaux indépendants reste à confirmer. Ne pas supprimer les autres objectifs de la V1.

## 17. Critères de clôture du 06A.1

Le jalon est prêt pour revue lorsque :

- La commande toolbox est utilisable.
- Le questionnaire est adaptatif et compréhensible.
- Les faits existants sont réutilisés.
- Les recommandations sont déterministes et justifiées.
- Les propositions facultatives peuvent être revues.
- Les statuts des ressources sont exacts.
- Le parcours fonctionne sans modèle ni réseau.
- Aucune écriture n'est effectuée dans les projets hôtes.
- Les tests existants et nouveaux passent.
- Les limites du catalogue actuel sont transparentes.
- La documentation est à jour.
- Aucun développement du 06A.2 ou du 04B n'a été anticipé.

## 18. Restitution attendue

À la fin de l'implémentation, fournir :

1. Résumé des changements.
2. Fichiers créés et modifiés.
3. Décisions techniques prises et justifications.
4. Résultats exacts des tests.
5. Exemple réel de sortie du CLI.
6. Résultats des recettes manuelles effectivement exécutées.
7. Limitations et points restant à valider.
8. Commandes précises permettant au développeur de tester.
9. État Git.
10. Proposition de message de commit.

Ne pas effectuer de commit ni de push sans demande explicite.

Arrêt obligatoire après le 06A.1 pour validation humaine.

Ne pas commencer le 06A.2.
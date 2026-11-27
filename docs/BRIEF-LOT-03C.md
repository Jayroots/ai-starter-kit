# BRIEF D'IMPLÉMENTATION — LOT 03C
## AI Starter Kit — Consolidation documentaire et améliorations DX

### 1. Contexte

Repository : https://github.com/Jayroots/ai-starter-kit

Dernier commit distant connu : `7ec9d2ffac2815633162fb1fa5e6162958fc8043`.

Les lots 01 à 03B.3b sont réalisés dans leur périmètre. Le Core est opérationnel. Superpowers reste expérimental et sa qualification fonctionnelle se poursuit indépendamment.

Le développeur a validé la réorganisation des priorités de la V1.

Les délais sont courts. Privilégier les améliorations directement utilisables, sans refactoring massif, sans abstraction spéculative et sans nouvelle dépendance injustifiée.

Principe directeur :

**Privilégier les usages courants, préserver l'existant et signaler les exceptions plutôt que chercher à toutes les automatiser.**

### 2. Vérifications préalables

Avant toute modification :

- Vérifier la branche, HEAD et l'état de l'arbre de travail.
- Préserver les modifications locales éventuelles.
- Lire les instructions du repository.
- Consulter les documents existants, notamment ROADMAP.md, CAHIER-DES-CHARGES.md, RECETTE-LOT-03.md et les revues 03B.2, 03B.3a et 03B.3b.
- Examiner le CLI, les templates, les mécanismes de reconnaissance des ressources historiques et les tests associés.
- Lire le contexte de reprise et les observations de recette manuelle transmis par le développeur.
- Vérifier la version de Node et exécuter `npm run check` pour établir l'état initial.

Ne pas corriger automatiquement des problèmes préexistants hors périmètre.

### 3. Objectifs du lot

Le lot comporte deux parties :

- 03C.1 : consolidation documentaire et améliorations DX.
- 03C.2 : améliorations minimales du Core, sous réserve de rétrocompatibilité.

Ces parties peuvent être livrées indépendamment si la seconde présente une difficulté structurante.

### 4. Consolidation documentaire

#### 4.1. Créer docs/REGISTRE-RECETTE-MANUELLE.md

Consolider les observations issues des essais sur Anna.

Le document doit contenir :

- Le contexte et les conditions de recette.
- Les résultats Core seul et Core + Superpowers.
- Les mesures de consommation disponibles.
- Les limites de comparaison.
- Les améliorations identifiées.
- Les décisions prises et les sujets restant ouverts.
- Les références vers les rapports existants.

Conserver les identifiants DX01–DX09, CTX01–CTX17, METH01–METH06, CORE01–CORE02, SEC01 et TOOL01.

Regrouper les observations similaires sans perdre leur traçabilité.

Pour chaque amélioration, indiquer :

- Identifiant.
- Problème observé.
- Amélioration envisagée.
- Priorité.
- Statut.
- Lot de rattachement, si décidé.

Statuts simples : à étudier, planifié, réalisé, reporté, écarté.

Distinguer les observations, les hypothèses et les décisions validées.

Ne pas présenter les statistiques arrondies d'Anna comme un benchmark scientifique.

Ne pas attribuer l'épuisement du quota à Superpowers seul.

La recette Superpowers sur Anna reste inachevée.

Les rapports existants demeurent les sources de référence pour les qualifications précédentes. Ne pas recopier intégralement leur contenu.

#### 4.2. Actualiser docs/ROADMAP.md

Préserver les numéros et l'historique des lots existants.

Nouvel ordre de priorité validé :

1. 03C — Consolidation documentaire, CLI et Core.
2. 05A — Bootstrap intelligent des projets existants.
3. 05B — Observabilité des tokens et gestion du contexte.
4. 05C — Cartographie avancée et POC AST.
5. 04 — Skills techniques et méthodes complémentaires.
6. 06 — Compatibilité et onboarding.
7. 07 — MCP d'entreprise.
8. 08 — Qualification finale V1.

Les lots 04, 06 et 07 peuvent être ajustés ou découpés selon les besoins concrets des projets cibles.

Le lot 03B.3c se poursuit en parallèle et ne bloque pas les autres lots.

Mettre à jour la règle de passage entre lots pour refléter cette exception explicitement validée.

Ne pas déclarer Superpowers qualifié pour la production.

Conserver la V2 comme orientation future.

#### 4.3. Actualiser docs/CAHIER-DES-CHARGES.md

Ajouter uniquement les orientations structurantes manquantes :

- Observation de la consommation de tokens et du contexte.
- Exploitation prioritaire des métriques natives des assistants.
- Exploration ciblée des repositories.
- Distinction entre volume cumulé, contexte courant, cache, coût financier et quota fournisseur.
- Priorité aux usages courants et aux incréments proportionnés.

Ne pas dupliquer la roadmap ou le registre dans le cahier des charges.

#### 4.4. Autres documents

Créer `docs/BRIEF-LOT-03C.md` à partir du présent brief.

Mettre à jour le README uniquement pour documenter les changements réellement livrés.

Ne pas réécrire les anciens briefs, audits ou rapports de recette.

### 5. Simplification du CLI

#### 5.1. Commande courte

Introduire un point d'entrée CLI nommé `ai-kit`, en privilégiant le mécanisme `bin` de package.json.

Vérifier au préalable les conventions officielles npm et la compatibilité avec Node 22 et l'exécution TypeScript actuelle.

Retenir une solution locale, simple et compatible avec une distribution Git approuvée.

Parcours attendu :

```bash
ai-kit --help
ai-kit catalog
ai-kit init --target .
ai-kit init --target . --method none
ai-kit doctor --target .
ai-kit uninstall --target .
```

Conserver intégralement les commandes historiques :

```bash
node src/cli.ts --help
node src/cli.ts catalog
node src/cli.ts init --target CHEMIN
node src/cli.ts doctor --target CHEMIN
node src/cli.ts uninstall --target CHEMIN
```

Le paramètre `--target` reste obligatoire.

Ne pas imposer de publication npm, de compilation supplémentaire ou de nouvelle dépendance d'exécution sans nécessité démontrée.

Ne pas installer automatiquement le CLI globalement sur le poste du développeur.

Documenter et tester le parcours retenu dans un environnement isolé.

#### 5.2. Lisibilité des sorties

Améliorer les sorties humaines du CLI :

- Identifier clairement la cible.
- Afficher la méthode sélectionnée.
- Distinguer les fichiers créés, modifiés et conservés.
- Rendre les conflits compréhensibles.
- Afficher un résumé de l'opération.
- Indiquer les actions suivantes utiles.

Introduire une option `--verbose` pour les détails techniques facultatifs, notamment le manifeste JSON complet.

Attention : les informations indispensables à la compréhension du plan, au consentement et à la sécurité doivent rester visibles sans `--verbose`.

Préserver les diffs nécessaires à l'accord explicite.

Ne pas modifier les formats de fichiers persistés uniquement pour améliorer l'affichage.

Conserver les codes de sortie existants.

#### 5.3. Diagnostics

Améliorer en priorité les messages d'erreur réellement rencontrés lors des recettes.

Distinguer :

- Installation absente.
- Installation intacte.
- Installation divergente.
- Méthode non approuvée.
- Configuration native présente.
- Chargement ou activation non vérifiés.
- Permissions ou accès incompatibles.

Ne pas présenter une référence native présente comme une preuve de chargement effectif.

Après une installation réussie, indiquer comment ouvrir l'assistant dans le bon projet lorsque celui-ci est connu.

Ne pas lancer automatiquement l'assistant.

### 6. Investigation des permissions Linux 775

Reproduire le blocage rencontré sur Anna avec une cible de recette temporaire.

Identifier :

- Le contrôle exact responsable du refus.
- Le risque couvert par ce contrôle.
- La différence entre une cible privée et une cible réellement partagée.
- Les conséquences éventuelles d'un assouplissement.

Améliorer le diagnostic si possible.

Ne pas modifier automatiquement les permissions de la cible.

Ne pas supprimer ni affaiblir le contrôle de sécurité dans ce lot sans validation humaine spécifique.

Documenter le résultat et proposer une correction séparée si nécessaire.

### 7. Améliorations minimales du Core

Examiner l'ajout de ces trois principes :

- Obtenir un accord explicite avant de substituer une solution qui modifie substantiellement le résultat attendu.
- Lors de modifications partagées ou globales, vérifier les effets indirects sur les fonctionnalités existantes.
- Explorer le projet de manière ciblée ; éviter la lecture exhaustive des fichiers volumineux, binaires, générés ou non pertinents pour la tâche.

Adapter légèrement leur formulation si cela permet de rester cohérent avec le template actuel.

Ne pas introduire de workflow obligatoire.

Ne pas rendre Superpowers nécessaire.

Ne pas ajouter de procédure détaillée de brainstorming ou de planification au Core.

#### Rétrocompatibilité impérative

Le système actuel reconnaît des ressources canoniques et des empreintes historiques.

Avant de modifier `templates/AGENTS.md`, vérifier les conséquences sur :

- Les installations historiques v1 et v2.
- Les installations v3 déjà réalisées.
- Les variantes fichier et bloc.
- Le diagnostic.
- L'idempotence.
- Le retrait contrôlé.
- Les instructions spécifiques aux méthodologies.

Préserver la reconnaissance et le retrait des installations antérieures.

Ne pas réécrire automatiquement les AGENTS.md déjà installés.

Si cette évolution nécessite une migration importante ou une refonte du manifeste, reporter la partie 03C.2 et présenter le problème.

Ne pas bloquer la livraison de 03C.1.

### 8. Fichiers potentiellement concernés

Documentation :

```text
docs/REGISTRE-RECETTE-MANUELLE.md
docs/ROADMAP.md
docs/CAHIER-DES-CHARGES.md
docs/BRIEF-LOT-03C.md
README.md
```

Implémentation :

```text
package.json
package-lock.json
src/cli.ts
src/installer.ts
templates/AGENTS.md
tests/
```

Cette liste est indicative. Examiner les responsabilités existantes avant modification.

Ne pas modifier le moteur d'installation, le manifeste ou les adaptateurs sans raison directement liée aux objectifs du lot.

### 9. Tests et critères d'acceptation

- DX-A01 : la commande courte fonctionne dans un environnement isolé.
- DX-A02 : les commandes historiques restent fonctionnelles.
- DX-A03 : les sorties standards sont lisibles et les détails facultatifs accessibles.
- DX-A04 : les aperçus, diffs, confirmations et codes de sortie sont préservés.
- DX-A05 : la prochaine action utile est indiquée.
- DX-A06 : le cas Linux 775 est reproduit et expliqué.
- CORE-A01 : le Core reste court et indépendant des méthodologies.
- CORE-A02 : les installations historiques restent diagnostiquées et désinstallables si le template évolue.
- REG-A01 : le contrôle TypeScript et la suite automatisée complète réussissent.
- REG-A02 : aucune dépendance d'exécution supplémentaire injustifiée.
- DOC-A01 : le registre conserve toutes les observations et leurs identifiants.
- DOC-A02 : la roadmap reflète les décisions validées sans altérer l'historique.

Ajouter uniquement les tests nécessaires aux changements réalisés.

Effectuer une démonstration locale sur une cible neuve et une cible avec AGENTS.md personnel.

Tester l'annulation, le dry-run, l'installation, doctor et le retrait.

Aucune campagne de sessions IA supplémentaire n'est demandée pour ce lot.

### 10. Hors périmètre

- Bootstrap projet.
- AST et cartographie avancée.
- Observabilité automatique des tokens.
- Questionnaire interactif complet.
- Nouveaux skills techniques.
- Nouveaux MCP.
- Qualification finale de Superpowers.
- Nouveau système de migration.
- Orchestration multi-agents.
- Refonte complète du CLI.

Ne pas modifier le projet Anna, ses branches, ses sessions OpenCode ou sa distribution temporaire.

### 11. Livrable final attendu

Présenter un rapport de fin de lot comprenant :

- État initial du repository.
- Résumé des changements.
- Fichiers modifiés et justification.
- Décisions techniques prises.
- Démonstration des nouvelles commandes.
- Résultats des tests avant et après.
- Critères d'acceptation satisfaits ou non.
- Résultat de l'investigation Linux 775.
- Conséquences sur la rétrocompatibilité.
- Limites et sujets reportés.
- Actions éventuellement nécessaires du développeur.

Exécuter `git diff --check`.

Ne pas effectuer de commit ou de push sans validation du développeur.

Ne pas commencer le lot 05A.

Attendre la revue humaine du lot 03C.
# AI Starter Kit — Roadmap incrémentale

Les numéros ci-dessous repartent de zéro pour le nouveau dépôt. L'ancien découpage est historique. Chaque lot demande un brief et une validation humaine. Le suivi expérimental 03B.3c avance en parallèle et sa clôture ne conditionne pas les lots suivants.

## V1 — Socle mono-agent et utilisable en entreprise

**État au 27 novembre 2026.** Lots 01 et 02 validés et committés. L’audit 03A est conservé au commit `3cffc81`. L’architecture 03A bis est validée. Le jalon catalogue/rendu 03B.1 a été validé au commit `74477b1`. Le 03B.2 a livré le cycle Core avec manifeste v3. La production propose uniquement `none`. Le pilote natif 03B.3a est validé dans son périmètre sans modèle (C21 partiel). Le 03B.3b est terminé après six sessions. Le refus du skill est observé, C21 reste partiel. [Bilan du pilote](REVUE-LOT-03B.3b.md) La prise en main manuelle précède le dimensionnement du 03B.3c. La campagne de 36 sessions est reportée. La recette Anna reste ouverte. [Registre manuel](REGISTRE-RECETTE-MANUELLE.md) · [Dossier de décision](DESIGN-LOT-03A-BIS.md) · [Revue 03B.1](REVUE-LOT-03B.1.md) · [Revue 03B.2](REVUE-LOT-03B.2.md)

La finalisation éditoriale du README V1 est prévue en fin de V1 : guide rapide, schémas, arborescence, aperçus du terminal et dépannage.

| Lot | Objectif et livrable | Critère de passage | Hors lot |
|---|---|---|---|
| 01 — Core minimal | CLI local `init`, `doctor`, `uninstall`, AGENTS.md minimal sur cible sans fichier, aperçu, manifeste et retrait contrôlé. | Cycle complet sur cibles fictives ; refus sûr des collisions ; AGENTS.md existant intact. | Packs, modèle, bootstrap, modification de fichiers personnels. |
| 02 — Raccordement projet existant | Diff et ajout minimal explicitement accepté dans AGENTS.md personnel ; suivi du bloc ; retrait conservateur. | Pas de doublon, refus inchangé, modifications hors bloc préservées, interruption/divergence gérées. | Fusion automatique et réécriture des instructions du projet. |
| 03 — Catalogue et première intégration | Auditer Superpowers officiel intégral. Proposer un catalogue local approuvé et une configuration native de projet au commit exact, avec Core seul par défaut. | Revue du design 03A bis avant 03B, réversibilité et non-régression du CLI, puis preuve séparée de chargement, coexistence et comportement dans OpenCode. | Fork systématique, autres méthodes, lancement de l’agent par le CLI, résolution ou exécution tierce implicite. |
| 03C — Consolidation documentaire, CLI et Core | Consolider Anna, simplifier la commande et les diagnostics, examiner trois principes courts. | Cycle CLI isolé et retrait des installations historiques. | Migration du manifeste, assouplissement des permissions. |
| 05A — Bootstrap des projets existants | Repérer stack, points d’entrée, commandes, tests et conventions par exploration ciblée. | Le projet peut vérifier les faits et corriger le contexte produit localement. | Inventaire exhaustif. |
| 05B — Observabilité des tokens et du contexte | Étudier les métriques natives disponibles, d’abord avec OpenCode. | Mesures par phase avec leur source, leur précision et leurs limites. | Passerelle LLM et budgets automatiques. |
| 05C — Cartographie avancée et POC AST | Évaluer un langage et un cas d’usage concret. | Valeur démontrée face à une exploration simple. | AST universel. |
| 04 — Packs suivants et skills techniques | Auditer puis intégrer séparément Ponytail, Matt Pocock, Spec Kit si compatibles ; sélection distincte de skills techniques. Chaque intégration = sous-lot validable. | Chaque pack a sa propre méthode ; aucune fuite de skills d'un autre pack ; dépendances et limites explicites ; provenance. | Forcer les quatre à être identiques ; promettre un pack si non portable/licenciable. |
| 06 — Compatibilité et onboarding | Choix guidé court et recommandations déterministes à partir des faits du bootstrap. Recette second agent (Pi proposé), adaptateur minimal uniquement si nécessaire ; documentation VS Code/IntelliJ/CLI ; configuration et modèle séparés. Étudier reconfiguration sûre selon retours. | Matrice versionnée, tests de découverte et comportement, parcours reproductible, non-régression. | Support déclaré universel ; installer des extensions globales sans accord. |
| 07 — MCP d'entreprise | Sous-lots : recherche web approuvée (Brave ou Tavily à examiner), Context7, BDD lecture seule, Jira/Confluence/Xray là où présents. | Revue par serveur, droits minimaux, configuration par client, secrets hors Git, approbation actions sensibles, tests isolés et audit. | Écriture BDD, accès client réel non autorisé, activation globale automatique. |
| 08 — Personnalisation facultative et recette V1 | Étudier la valeur d'une recommandation IA en comparaison de la sélection locale ; OpenAI sur données fictives approuvées si justifié. Évaluation complète sur projets pilotes. | Mesures documentées de pertinence, contexte/tokens, temps, qualité, sécurité, désinstallation, compatibilité ; aucun gain affirmé sans mesure. | Modèle obligatoire, transfert de données client non approuvé. |

Le lot 05 historique (bootstrap et contexte) est réparti entre 05A, 05B et 05C. Les lots 04, 06 et 07 pourront être découpés selon les besoins des projets cibles.

Le lot 03 introduit la recette OpenCode dès le premier pack utile ; le lot 06 l'élargit. Si la personnalisation IA n'apporte pas de valeur mesurable, ne pas l'implémenter. Les MCP requis chez un client ne signifient pas que chaque développeur doit les activer partout. La configuration spécifique et les permissions restent soumises à la politique du client.

### Avant chaque lot

1. Identifier le problème concret et le résultat observable.
2. Vérifier les sources officielles, versions et licences utiles ; distinguer standard et comportement d'un agent.
3. Comparer les options si une décision structurante est requise. Choisir la plus simple, obtenir validation avant développement.
4. Rédiger un brief court : objectif, périmètre, fichiers/interfaces, scénarios, garde-fous, critères de fin, non-objectifs.
5. Implémenter par petits changements ; exécuter les tests pertinents ; faire une démonstration locale et rapporter les limites. Validation humaine avant le lot suivant, avec l’exception 03B.3c décrite ci-dessus.

## V2 — Orientation seulement, à préciser plus tard

But potentiel : coordonner plusieurs rôles/agents pour des tâches où le mono-agent atteint ses limites. Les cas possibles (analyse, développement, revue indépendante) ne sont pas des fonctionnalités approuvées. Mesurer le coût en tokens, la qualité et les risques de coordination avant de concevoir. Étudier séparation des responsabilités, contrats d'entrée/sortie, contrôle des accès, validation humaine, traçabilité, concurrence et isolation des écritures.

Ne créer en V1 ni orchestrateur, ni protocole inter-agent, ni gestionnaire de rôles, ni abstraction de bus. Les ressources Markdown, le catalogue et la séparation plan/application sont des points d'évolution suffisants pour commencer. Le design V2 sera établi après retour V1 et réception des besoins complémentaires.

## Points non tranchés (non bloquants pour le lot 01)

- Source exacte et périmètre de Ponytail ; sélection des pratiques Matt Pocock ; ordre définitif des packs.
- Plateformes à homologuer, contraintes des postes clients, versions des agents, politique réseau/télémétrie et distribution.
- Garantie de propriété requise par les clients (manifeste conservateur ou mécanisme plus fort), politique de partage Git des ressources installées et gestion de la copie d'un projet.
- Cas d'usage AST et langages ; périmètre précis des MCP, permissions, besoins V2.
- Mise à jour en place : ne pas la promettre avant un design/test de migration ; au départ, retrait contrôlé puis nouvelle installation si aucune divergence.

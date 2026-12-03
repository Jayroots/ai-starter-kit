# AI Starter Kit — Roadmap incrémentale

Les numéros ci-dessous repartent de zéro pour le nouveau dépôt. L'ancien découpage est historique. Chaque lot demande un brief et une validation humaine. Les recettes comportementales du projet pilote (03B.3c), Graphify (05A.1) et bootstrap (05A.2) avancent en parallèle. La recette du bootstrap ne bloque pas le développement de 06A.

## V1 Preview — validée sous Linux x86_64 le 29 novembre 2026

**État au 29 novembre 2026.** Le socle fonctionnel des lots 01 à 03C est réalisé. Lots 01 et 02 validés et committés. L’audit 03A est conservé au commit `3cffc81`. L’architecture 03A bis est validée. Le jalon catalogue/rendu 03B.1 a été validé au commit `74477b1`. Le 03B.2 a livré le cycle Core avec manifeste v3. À ce jalon, la production proposait uniquement `none`. Le pilote natif 03B.3a est validé dans son périmètre sans modèle (C21 partiel). Le 03B.3b est terminé après six sessions. Le refus du skill est observé, C21 reste partiel. [Bilan du pilote](REVUE-LOT-03B.3b.md) La prise en main manuelle précède le dimensionnement du 03B.3c. La campagne de 36 sessions est reportée. Le suivi du pilote 03B.3c figure au registre. [Registre manuel](REGISTRE-RECETTE-MANUELLE.md) · [Dossier de décision](DESIGN-LOT-03A-BIS.md) · [Revue 03B.1](REVUE-LOT-03B.1.md) · [Revue 03B.2](REVUE-LOT-03B.2.md)

La finalisation éditoriale du README V1 est prévue en fin de V1 : guide rapide, schémas, arborescence, aperçus du terminal et dépannage.

| Lot | Objectif et livrable | Critère de passage | Hors lot |
|---|---|---|---|
| 01 — Core minimal | CLI local `init`, `doctor`, `uninstall`, AGENTS.md minimal sur cible sans fichier, aperçu, manifeste et retrait contrôlé. | Cycle complet sur cibles fictives ; refus sûr des collisions ; AGENTS.md existant intact. | Packs, modèle, bootstrap, modification de fichiers personnels. |
| 02 — Raccordement projet existant | Diff et ajout minimal explicitement accepté dans AGENTS.md personnel ; suivi du bloc ; retrait conservateur. | Pas de doublon, refus inchangé, modifications hors bloc préservées, interruption/divergence gérées. | Fusion automatique et réécriture des instructions du projet. |
| 03 — Catalogue et première intégration | Auditer Superpowers officiel intégral. Proposer un catalogue local approuvé et une configuration native de projet au commit exact, avec Core seul par défaut. | Revue du design 03A bis avant 03B, réversibilité et non-régression du CLI, puis preuve séparée de chargement, coexistence et comportement dans OpenCode. | Fork systématique, autres méthodes, lancement de l’agent par le CLI, résolution ou exécution tierce implicite. |
| 03C — Consolidation documentaire, CLI et Core | Consolider les observations du projet pilote, simplifier la commande et les diagnostics, examiner trois principes courts. | Cycle CLI isolé et retrait des installations historiques. | Migration du manifeste, assouplissement des permissions. |
| 05A.1 — Qualification Graphify | POC technique clos avec réserves. AST local vérifié sur React/Vite et Java/Spring Boot. | NO-GO définitif pour l’installation native OpenCode en Preview. Skill générique officiel découvert, qualification en session modèle encore ouverte. | Intégration en production, Cloud, MCP Graphify, hooks automatiques et analyse sémantique exhaustive. |
| 05A.2 — Bootstrap intelligent | Bootstrap standard validé techniquement, avec réserve sur la recette comportementale. Détection locale des technologies et versions déclarées. Le skill interne `project-bootstrap` guide l’assistant hôte pour documenter les conventions. | Contexte corrigé et validé par le développeur, conservé après retrait. Parcours complet sans Graphify. | Adaptateur Graphify, installation de Python par le CLI, fork du skill officiel, intégrations ECC et CodeGraph. |
| 06A.1 — Questionnaire et recommandations locales | Questionnaire autonome en lecture seule, indices sourcés, proposition révisable et prochaines commandes. Bootstrap facultatif. | Implémenté et exercé sur trois projets fictifs, en attente de validation humaine. [Revue 06A.1](REVUE-LOT-06A.1.md) | Application de la sélection, skills techniques. |
| 06A.2 — Application de la toolbox | Raccorder la sélection à l’installateur, examiner l’état existant et confirmer les modifications. | Parcours exercé sur cibles temporaires neuve et existante, avec annulation, relance et préparation facultative du bootstrap. Application du Core confirmée sur le projet pilote à `06f8158`. Recette sur projet neuf à conduire après stabilisation. | Création de skills et qualification du second assistant. |
| Recette et prise en main Preview | Exercer le parcours court, du bootstrap à la sélection, et documenter son utilisation. | Parcours reproductible et limites observées consignées. | Campagne complète de qualification V1. |

Superpowers est promu en E.3. Graphify et CodeGraph sont candidats pour la cartographie AST. Le choix reste ouvert. Le témoin Zen a été interrompu par un HTTP 429 avant toute réponse. La recette comportementale reste ouverte sans bloquer 05A.2. [Bilan 05A.1](REVUE-LOT-05A.1.md) · [Registre de recette](REGISTRE-RECETTE-MANUELLE.md)

Après qualification complète du skill générique et validation humaine, le seul parcours envisagé est une installation externe facultative documentée, suivie d’une construction explicite du graphe et de sa consultation par l’assistant. Pour 05A.2, le bootstrap fonctionne entièrement sans Graphify ni CodeGraph. Aucun outil de graphe installé par défaut et aucune abstraction ou interface générique de moteur de graphe à développer à ce stade. Tout raccordement spécifique de Graphify ou de CodeGraph est reporté après le mini-POC comparatif 05C.

### Stabilisation de la Preview après la recette pilote

La première recette sur projet existant ouvre une phase de stabilisation à partir de `06f8158`. Le registre conserve les preuves et leurs limites. Les identifiants REC-001 à REC-055 servent au suivi, y compris pour les observations positives. [Registre](REGISTRE-RECETTE-MANUELLE.md) · [Backlog](backlog-correctifs-v1-preview.md) · [Contexte de reprise](contexte-stabilisation-v1-preview.md)

L’ordre proposé est A (installation et Quick Start), B (bootstrap), C (UX), D (contexte), avec E pour la qualification transverse. Le correctif A fournit un lanceur utilisateur Linux lié au runtime compatible, une cible courante et un Quick Start. **Correctif A terminé le 29 novembre 2026** après validation dans un nouveau terminal sur le poste Linux du développeur. [Recette et limites](REGISTRE-RECETTE-MANUELLE.md) [Brief A](brief-correctif-a.md)

**Correctif B validé sur le projet pilote sous Linux le 29 novembre 2026.** Lancement interactif, activation du skill, accord avant écriture et isolation entre sessions confirmés avec et sans service partagé. Le projet pilote conserve Node 20. Les réserves de qualification figurent dans la [recette du projet pilote](REGISTRE-RECETTE-MANUELLE.md#correctif-b--recette-du-projet-pilote-sous-linux).

**Correctif D — contexte projet.** D.1 validé sur les scénarios architecture et outils de test. D.2 validé, recette de création clôturée sous OpenCode sur copie anonymisée du projet pilote. D.3 terminé sur les deux scénarios. Le contexte court a été découvert spontanément en architecture. Clôture de D proposée à la revue humaine. [Comparaison A/B/C](REGISTRE-RECETTE-MANUELLE.md#d3--comparaison-abc-sur-le-projet-pilote) [Recette D.2](REGISTRE-RECETTE-MANUELLE.md#d2--recette-opencode-sur-copie-anonymisée) E conserve la qualification des méthodes persistantes et REC-027. [Mesures D.1 et recette D.2](backlog-correctifs-v1-preview.md#correctif-d--contexte-projet)

**Décision de stabilisation du 29 novembre.** Le développeur confirme A à D sur le projet pilote. E.1 a qualifié la persistance des méthodes et traité REC-027 sur fixture Linux. E.1 est validé par le développeur. [Preuves E.1](REGISTRE-RECETTE-MANUELLE.md#e1--qualification-des-méthodes-et-rec-027)

**W2 — Installation multiplateforme.** Design W2.1 validé puis implémenté (W2.2) : installateur commun `install.mjs`, points d'entrée `install.sh` (Linux, macOS, Git Bash) et `install.cmd` (Windows, PowerShell), lanceurs `ai-kit` et `ai-kit.cmd` dans `~/.local/bin`, réutilisation d'un Node 22.x existant à partir de 22.18.0 (PATH puis nvm, nvm facultatif, `--runtime`/`AI_KIT_NODE` pour un chemin explicite), PATH utilisateur Windows modifié par consentement explicite via le registre HKCU sans `setx` ni droits administrateur, traçabilité par marqueur, désinstallation limitée aux éléments gérés. Tests automatisés (C01–C21) verts sous Windows avec Node 22.20.0. À la clôture de W2, la recette humaine et le lancement natif restaient à qualifier. Consolidation W2.2a : diffusion WM_SETTINGCHANGE native (PowerShell présent sur Windows, sans nouvelle dépendance), échappement des caractères interprétés par CMD/Bash dans les lanceurs, protections et traçabilité du marqueur PATH (liens, fichiers étrangers, repli sur échec partiel), amorçage de la désinstallation avec n'importe quel Node disponible.

**W4 — stabilisation avant merge.** Le développeur rapporte une recette Windows W3 largement réussie. W4 renforce la préservation des fichiers, le retrait du PATH et la résolution d’OpenCode. Le développeur a validé `ai-kit bootstrap --launch` pour partager le lancement natif avec la toolbox. Pour les nouvelles installations, le runtime reste épinglé et l’utilisateur ou l’IT configure le PATH. Seul le retrait des anciennes entrées tracées conserve un accès au registre Windows. La non-régression Linux et les validations Windows encore requises figurent au registre. [Recette W4](REGISTRE-RECETTE-MANUELLE.md#w4--stabilisation-avant-merge)

La recette manuelle W4 est close sous Pop!_OS sur `9e6e64a`, du lanceur global au retrait des deux projets. macOS reste à qualifier. [Recette Linux sur Pop!_OS](REGISTRE-RECETTE-MANUELLE.md#clôture-linux-sur-pop_os)

**W4.3 — recette Windows.** Clôturée le 2 décembre 2026 sur le poste du développeur : typecheck et 167 tests sous Node 22.20.0 (158 réussites, 0 échec, 9 exclusions), installation sous PowerShell puis réinstallation sous Git Bash sans réécriture, runtime épinglé 22.20.0 et empreintes des lanceurs conservés sur un Node développeur 22.13.1, configuration manuelle du PATH sans droits administrateur, cycle projet réversible et confirmations en majuscules validés. La non-régression Linux finale reste attendue avant merge. [Recette W4.3](REGISTRE-RECETTE-MANUELLE.md#w43--recette-windows)

**W5 — consolidation documentaire.** README et guide technique actualisés pour la diffusion interne GitLab, en s'appuyant sur les fonctionnalités implémentées et les recettes réalisées : Quick Start court avec prérequis, configuration manuelle du PATH et configuration du modèle pour OpenCode ; guide technique Windows (runtime épinglé, `opencode.cmd`, désinstallation globale) ; limites et sécurité explicitées. [README](../README.md) · [Guide technique](GUIDE-TECHNIQUE.md)

| Étape | Périmètre |
|---|---|
| E.2 | Recette automatisée terminée sur projet neuf Linux et validation humaine acquise sur le projet pilote. [Résultats et procédure](REGISTRE-RECETTE-MANUELLE.md#e2--recette-finale-sur-projet-neuf) |
| E.3 | Finalisation de la V1 Preview : Core seul ou Superpowers officiel dans la distribution normale. E.3 clôturé le 29 novembre 2026 après validation humaine sur le projet pilote. V1 Preview validée sous Linux x86_64. |
| F | Priorité après validation Preview : enrichissement du catalogue, Ponytail, Matt Pocock et skills complémentaires à Superpowers |
| G | Skills spécialisés par technologie et besoin |
| H | Contribution des experts internes |
| I | Intégrations MCP |
| J | Étude Graphify, CodeGraph et AST |
| K | Support d’autres assistants |

## V1 complète — enrichissement progressif

Les anciens numéros ci-dessous conservent les dossiers techniques et leurs critères de passage. La séquence F à K ci-dessus fixe les priorités après la Preview.

| Lot | Objectif et livrable | Critère de passage | Hors lot |
|---|---|---|---|
| 05B — Observabilité des tokens et du contexte | Étudier les métriques natives disponibles, d’abord avec OpenCode. | Mesures par phase avec leur source, leur précision et leurs limites. | Passerelle LLM et budgets automatiques. |
| 04A — Méthodes et intégrations officielles complémentaires | Auditer séparément Ponytail, les pratiques de Matt Pocock et GitHub Spec Kit. | Provenance, compatibilité, dépendances et limites vérifiées pour chaque intégration. | Pack imposé ou mélange de méthodes. |
| 04B — Skills techniques et contributions internes | Ouvrir le catalogue aux skills techniques et métier proposés par les experts internes. | Ressources approuvées, sélection indépendante de la méthode. | Génération automatique de skills exigée. |
| 07 — MCP d'entreprise | Sous-lots : recherche web approuvée (Brave ou Tavily à examiner), Context7, BDD lecture seule, Jira/Confluence/Xray là où présents. | Revue par serveur, droits minimaux, configuration par client, secrets hors Git, approbation actions sensibles, tests isolés et audit. | Écriture BDD, accès client réel non autorisé, activation globale automatique. |
| 06B — Second assistant et onboarding | Qualifier un second assistant (Pi candidat) avec une adaptation minimale si nécessaire, documenter VS Code, IntelliJ et le CLI, étudier la reconfiguration selon les retours. | Matrice versionnée, découverte et comportement vérifiés, parcours reproductible. | Support universel et extensions globales installées sans accord. |
| 08 — Qualification complète, documentation et bilan V1 | Étudier la valeur d'une recommandation IA en comparaison de la sélection locale ; OpenAI sur données fictives approuvées si justifié. Évaluation complète sur projets pilotes, documentation finale et bilan. | Mesures documentées de pertinence, contexte/tokens, temps, qualité, sécurité, désinstallation, compatibilité ; aucun gain affirmé sans mesure. | Modèle obligatoire, transfert de données client non approuvé. |

**05C — Cartographie avancée et support AST.** Le lot débutera par un mini-POC comparant Graphify et [CodeGraph](https://github.com/colbymchenry/codegraph) sur les fixtures React/Vite et Java/Spring Boot de 05A.1. Reprendre les mesures de construction, de consultation, d’actualisation, de taille des artefacts et d’exactitude des relations. Examiner également la charge de gestion documentaire signalée pour Graphify, qui reste une hypothèse. Ce travail reprend après validation de la Preview. Ses résultats orienteront la suite de 05C sur les projets complexes.

Le lot 05 historique se répartit entre bootstrap, observabilité et cartographie. OpenCode est le premier assistant de recette. Si la personnalisation IA n'apporte pas de valeur mesurable, ne pas l'implémenter. Les MCP requis chez un client ne signifient pas que chaque développeur doit les activer partout. La configuration spécifique et les permissions restent soumises à la politique du client.

### Avant chaque lot

1. Identifier le problème concret et le résultat observable.
2. Vérifier les sources officielles, versions et licences utiles ; distinguer standard et comportement d'un agent.
3. Comparer les options si une décision structurante est requise. Choisir la plus simple, obtenir validation avant développement.
4. Rédiger un brief court : objectif, périmètre, fichiers/interfaces, scénarios, garde-fous, critères de fin, non-objectifs.
5. Implémenter par petits changements ; exécuter les tests pertinents ; faire une démonstration locale et rapporter les limites. Validation humaine avant le lot suivant, avec les suivis expérimentaux parallèles décrits ci-dessus.

## V2 — Orientation seulement, à préciser plus tard

La V2 réserve l’orchestration multi-agents, la génération de skills par IA et l’automatisation de workflows complexes à une étude ultérieure. But potentiel : coordonner plusieurs rôles/agents pour des tâches où le mono-agent atteint ses limites. Les cas possibles (analyse, développement, revue indépendante) ne sont pas des fonctionnalités approuvées. Mesurer le coût en tokens, la qualité et les risques de coordination avant de concevoir. Étudier séparation des responsabilités, contrats d'entrée/sortie, contrôle des accès, validation humaine, traçabilité, concurrence et isolation des écritures.

Ne créer en V1 ni orchestrateur, ni protocole inter-agent, ni gestionnaire de rôles, ni abstraction de bus. Les ressources Markdown, le catalogue et la séparation plan/application sont des points d'évolution suffisants pour commencer. Le design V2 sera établi après retour V1 et réception des besoins complémentaires.

## Points non tranchés (non bloquants pour le lot 01)

- Source exacte et périmètre de Ponytail ; sélection des pratiques Matt Pocock ; ordre définitif des packs.
- Plateformes à homologuer, contraintes des postes clients, versions des agents, politique réseau/télémétrie et distribution.
- Garantie de propriété requise par les clients (manifeste conservateur ou mécanisme plus fort), politique de partage Git des ressources installées et gestion de la copie d'un projet.
- Cas d'usage AST et langages ; périmètre précis des MCP, permissions, besoins V2.
- Mise à jour en place : ne pas la promettre avant un design/test de migration ; au départ, retrait contrôlé puis nouvelle installation si aucune divergence.

# AI Starter Kit — Avenant au brief du lot 03

## 1. Décision architecturale

À la suite de la revue du jalon 03A, nous faisons évoluer notre stratégie d'intégration des méthodologies.

Nouveau principe directeur :

**Intégrer les solutions officielles autant que possible, les adapter uniquement lorsque c'est réellement nécessaire.**

Le Starter Kit doit être un framework d'intégration, de personnalisation et de sécurisation de solutions éprouvées, et non un mainteneur systématique de versions dérivées.

Cet avenant prévaut sur les dispositions contradictoires du BRIEF-LOT-03.md.

Les lots 01 et 02 restent validés.

Le travail d'audit 03A reste acquis et doit être conservé.

Ne pas démarrer l'ancien design 03B.

## 2. Nouvelle architecture cible

Séparer les responsabilités suivantes :

- Core : installation, configuration, catalogue, diagnostic, sécurité et désinstallation.
- Méthodologies : solutions officielles sélectionnées par le développeur.
- Skills spécialisés : compétences techniques ou métier sélectionnées indépendamment.
- Contexte projet : architecture, conventions et documentation.
- MCP : accès aux outils externes approuvés.
- Rôles et orchestration : extension V2, hors périmètre actuel.

Le Core doit rester indépendant des méthodologies et des assistants.

Le choix d'une méthodologie ne doit pas empêcher l'ajout ultérieur de skills techniques ou métier.

## 3. Abandon de l'adaptation systématique

Ne pas implémenter les cinq skills Superpowers réécrits proposés au jalon 03A.

Ne pas maintenir de fork du contenu Superpowers en production.

Conserver les textes proposés dans l'historique de l'audit et documenter qu'ils ne sont plus la stratégie retenue.

Privilégier le plugin officiel complet et ses ressources originales.

Une adaptation éventuelle ne pourra être proposée que pour un problème démontré de compatibilité, de sécurité ou d'efficacité, après comparaison et validation humaine.

## 4. Nouveau jalon 03A bis

Avant toute modification du Core, réaliser un audit complémentaire de l'intégration native Superpowers.

Repository :

https://github.com/obra/superpowers

Référence candidate déjà auditée :

- Release : v7.0.2
- Commit : 22f0b463e7a5e579904dd6211a520321035526f7
- Licence : MIT

Documentation :

https://github.com/obra/superpowers/blob/v7.0.2/docs/README.opencode.md

https://opencode.ai/docs/plugins/

https://opencode.ai/docs/config/

https://opencode.ai/docs/permissions/

https://opencode.ai/docs/skills/

Conserver cette révision comme candidate afin de capitaliser sur le premier audit.

Ne pas changer de version sans justification.

### Travaux attendus

1. Étudier les points d'entrée du plugin officiel.
2. Auditer son code exécutable, ses hooks, scripts, dépendances et ressources accessibles.
3. Identifier les scripts d'installation éventuels et les dépendances transitives réellement résolues.
4. Identifier les accès aux fichiers, processus, réseau, données sensibles et opérations Git.
5. Distinguer les actions exécutées directement par le plugin de celles demandées à l'assistant.
6. Étudier les permissions et le confinement effectifs.
7. Étudier la configuration projet OpenCode et ses mécanismes de découverte.
8. Vérifier la coexistence avec les skills complémentaires.
9. Étudier les conflits avec un plugin Superpowers déjà présent.
10. Définir les modalités de désactivation et de retrait.
11. Vérifier les modalités d'installation locale d'une version officielle préapprouvée.
12. Identifier les risques et les incompatibilités avec les contraintes client.

Le premier audit portait principalement sur les cinq skills candidats et leurs dépendances. Il ne constitue pas à lui seul une approbation du plugin complet.

Aucun accès réseau, téléchargement ou lancement de code externe sans autorisation ciblée.

Ne pas activer le plugin dans la session Codex chargée de l'audit.

## 5. Stratégie d'intégration privilégiée

Étudier trois possibilités :

A. Référence native vers une version officielle épinglée, résolue par OpenCode après autorisation.

B. Référence locale vers une copie officielle préapprouvée.

C. Core seul, sans méthodologie configurée.

Privilégier A et C pour la première implémentation si les risques sont acceptables.

Documenter B comme possibilité future, sauf nécessité démontrée.

Le CLI doit rester déterministe, sans modèle et sans téléchargement ni exécution implicite de code tiers.

Distinguer l'installation de la configuration par le CLI du téléchargement et du chargement effectifs par OpenCode.

Ne pas prétendre que la première activation native est hors réseau.

## 6. Catalogue déclaratif

Conserver le principe d'un catalogue déclaratif.

Le contrat doit distinguer :

- Identifiant et nature de la ressource.
- Provenance officielle.
- Version et commit épinglés.
- Licence.
- Compatibilité avec les assistants.
- Mécanisme d'intégration.
- Contraintes de sécurité.
- État d'audit.

Étudier les mécanismes futurs suivants :

- native-plugin
- skills
- native-cli

N'implémenter dans le lot 03 que le mécanisme réellement nécessaire pour Superpowers.

Ne pas créer de moteur universel de plugins.

Ne pas autoriser l'exécution de commandes arbitraires provenant d'un descripteur.

Ne pas implémenter Ponytail, Matt Pocock ou Spec Kit dans ce lot.

Conserver une racine de confiance locale pour les descripteurs approuvés.

## 7. Interface CLI

Conserver autant que possible :

```bash
node src/cli.ts catalog
node src/cli.ts init --target ../mon-projet --method none
node src/cli.ts init --target ../mon-projet --method superpowers
node src/cli.ts doctor --target ../mon-projet
node src/cli.ts uninstall --target ../mon-projet
```

Étudier une option de sélection explicite de l'assistant, par exemple `--agent opencode`, uniquement si elle est nécessaire.

Ne pas imposer de dépendance à OpenCode pour utiliser le Core seul.

Conserver les prévisualisations et le consentement explicite.

## 8. Configuration de l'assistant

Préférer une configuration projet à une installation globale.

Sur une cible dépourvue de configuration OpenCode, étudier la création d'un fichier minimal géré par le kit.

En présence d'une configuration OpenCode préexistante :

- Ne pas l'écraser.
- Ne pas la fusionner automatiquement.
- Détecter les conflits connus.
- Présenter le raccordement nécessaire.
- Proposer une intégration manuelle explicitement acceptée.
- Ne pas revendiquer la propriété des modifications personnelles.

Une intégration non effectuée doit apparaître comme telle dans le diagnostic.

Ne pas configurer de modèle ou de fournisseur imposé.

Ne pas modifier les paramètres de permissions du client sans approbation.

## 9. Manifeste et propriété

Adapter la proposition de manifeste format 3 à la nouvelle architecture.

Préserver exactement la compatibilité des formats historiques 1 et 2.

Distinguer :

- Méthodologie sélectionnée.
- Version approuvée.
- Ressources effectivement créées par le kit.
- Configuration native présente.
- Activation vérifiée ou non vérifiée.

La présence d'une configuration ne prouve pas que le plugin est chargé.

Un plugin préexistant ou installé globalement ne devient pas une ressource appartenant au Starter Kit.

La désinstallation doit retirer uniquement les fichiers appartenant au kit.

Ne jamais supprimer aveuglément les caches de plugins, les installations globales ou les configurations personnelles.

L'option none signifie qu'aucune méthode n'est configurée par le kit. Elle ne garantit pas l'absence de plugins externes ou globaux.

## 10. Activation proportionnée

Conserver les skills et le bootstrap officiels Superpowers.

Étudier une courte instruction de niveau AGENTS.md demandant de ne pas déclencher de workflow formel pour les questions simples et les micro-corrections.

Pour les tâches complexes, conserver la rigueur méthodologique officielle.

Ne pas modifier les textes originaux pour atteindre cet objectif.

Mesurer l'efficacité de ce guidage avant d'envisager une adaptation.

Distinguer le guidage probabiliste des permissions déterministes.

Les sous-agents éventuellement employés par Superpowers sont des fonctionnalités natives, pas une implémentation de notre orchestrateur V2.

## 11. Maintenance et mises à jour

Épingler les versions approuvées à des commits exacts.

Ne pas utiliser latest pour une installation contrôlée.

Documenter le processus de mise à jour :

1. Identifier la nouvelle release.
2. Analyser les différences.
3. Auditer les nouveaux comportements.
4. Vérifier la licence et les dépendances.
5. Tester la compatibilité.
6. Obtenir une approbation humaine.
7. Mettre à jour le catalogue.

Ne pas développer de commande d'update automatique dans ce lot.

Ne pas introduire de migration silencieuse des projets installés.

## 12. Sécurité client

La sécurité du plugin exécutable doit être évaluée séparément de celle des fichiers Markdown.

Ne pas considérer les permissions de l'assistant comme une preuve suffisante de confinement du plugin.

Interdire les activations non autorisées.

Ne jamais tester sur de vraies données client.

Si la politique client interdit le plugin, préserver le fonctionnement du Core seul.

Ne pas contourner les restrictions de l'environnement.

## 13. Révision des tests

Conserver les critères de non-régression A01–A16 et B01–B20.

Réviser les critères C01–C23 dont les hypothèses reposaient sur les cinq skills adaptés.

Prévoir notamment :

- Catalogue en lecture seule.
- Sélection de la méthodologie.
- Installation de configuration native.
- Préservation des configurations existantes.
- Refus sans écriture.
- Validation des descripteurs.
- Référence officielle épinglée.
- Refus des sources non approuvées.
- Détection des divergences.
- Réversibilité.
- Compatibilité historique.
- Absence de téléchargement ou d'exécution par le CLI.
- Gestion des interruptions.
- Extensibilité démontrée par une fixture fictive.
- Chargement réel du plugin officiel dans OpenCode.
- Coexistence avec un skill personnel témoin.
- Absence de suppression de ressources externes lors du retrait.

Distinguer les tests déterministes du CLI, les vérifications d'intégration native et les essais comportementaux.

## 14. Recette comportementale

Comparer dans un environnement fictif isolé :

A. Core seul.

B. Core et Superpowers officiel, avec instruction d'activation proportionnée.

Si nécessaire, ajouter un groupe de diagnostic utilisant Superpowers officiel sans cette instruction afin de mesurer son effet.

Mesurer :

- Découverte et chargement effectifs.
- Activation des skills.
- Qualité des résultats.
- Respect des permissions.
- Tests exécutés.
- Nombre d'appels aux outils.
- Temps.
- Tokens.
- Coût.

Évaluer spécifiquement les tâches simples et les fonctionnalités complexes.

Ne pas garantir que Superpowers officiel consomme moins de tokens ou fournit de meilleurs résultats sans mesure.

Commencer par un smoke test.

La version exacte d'OpenCode, le modèle OpenAI et le budget devront être approuvés séparément.

## 15. Préparation des futurs lots

Préserver la capacité conceptuelle à intégrer :

- Ponytail.
- Matt Pocock Skills.
- GitHub Spec Kit.
- Skills techniques et métier.
- Skills internes à l'entreprise.
- MCP.
- Contexte projet.
- Rôles d'agents futurs.

Ne pas les implémenter maintenant.

Les profils futurs pourront être des recommandations ou des sélections de skills, sans imposer une nouvelle hiérarchie de profils dans le Core.

## 16. Documentation

Mettre à jour les décisions concernées du cahier des charges et de la roadmap.

Conserver l'audit 03A.

Compléter le brief du lot 03 avec cet avenant.

Réviser le protocole de recette.

Documenter les différences entre :

- Sélection d'une méthode.
- Configuration.
- Installation native.
- Activation.
- Diagnostic.
- Désinstallation.

## 17. Livrables du jalon 03A bis

Restituer :

1. Audit complémentaire du plugin officiel.
2. Inventaire des dépendances et actions exécutables.
3. Analyse des risques.
4. Comparaison des modes d'intégration.
5. Recommandation argumentée.
6. Contrat déclaratif minimal révisé.
7. Design de configuration OpenCode.
8. Design du manifeste et du cycle de vie.
9. Critères d'acceptation révisés.
10. Plan d'implémentation 03B.
11. Protocole de recette.
12. Blocages et décisions restant à valider.

Ne pas modifier le Core à ce stade.

Ne pas implémenter 03B avant validation humaine explicite du jalon 03A bis.

Aucun commit, push ou PR sans autorisation.

Ne pas commencer le lot 04.
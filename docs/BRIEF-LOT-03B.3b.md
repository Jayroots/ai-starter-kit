# AI Starter Kit — Lot 03B.3b : premiers tests comportementaux

## Objectif

Le lot 03B.3a est validé dans son périmètre sans modèle. La qualification C21 reste PARTIELLE.

Nous souhaitons maintenant vérifier le comportement réel d'OpenCode avec et sans Superpowers, avant une recette fonctionnelle manuelle par le développeur.

Priorités : simplicité, sécurité, maintenabilité et économie de tokens.

## 1. Contexte et références

Lire AGENTS.md et les sections pertinentes des documents suivants :

- docs/REVUE-LOT-03B.3a.md
- docs/BRIEF-LOT-03B.md
- docs/RECETTE-LOT-03.md

Réutiliser les fixtures, le binaire, les caches vérifiés, les mécanismes de confinement et les preuves du lot précédent.

Ne pas reproduire les audits et qualifications déjà effectués si leurs conditions restent identiques.

Aucun refactoring du Core prévu.

## 2. Configuration

- OpenCode v2.4.2.
- Superpowers v7.0.2, commit `22f0b463e7a5e579904dd6211a520321035526f7`.
- Fournisseur OpenAI via abonnement ChatGPT.
- Modèle cible : GPT-6.1 Sol, effort Medium, sous réserve de disponibilité.
- Même modèle et mêmes paramètres pour les comparaisons.
- Budget financier supplémentaire : 0 €.
- Six sessions de test maximum.
- Aucun MCP, aucune donnée client.
- Catalogue de production inchangé : `none`.

Le fournisseur reste une configuration de l'assistant hôte, indépendante du Starter Kit. Préserver la future compatibilité avec le modèle souverain de l'entreprise.

## 3. Authentification

Utiliser le mécanisme officiel de connexion ChatGPT proposé par OpenCode.

Sources :

- https://opencode.ai/docs/providers/
- https://opencode.ai/docs/cli/providers/
- https://opencode.ai/docs/models/

Identifier les commandes exactes et les destinations réseau nécessaires à l'authentification et à l'inférence.

Adapter uniquement le périmètre réseau du pilote.

Ne pas récupérer les identifiants de Codex ou du poste, ne pas lire les secrets d'une autre session, ne pas demander de clé API.

Fournir au développeur les commandes nécessaires pour se connecter depuis un terminal utilisant l'environnement isolé de recette.

**Arrêt obligatoire avant authentification et génération :** présenter les destinations, le stockage des identifiants, le modèle prévu et les conditions de consommation du quota.

Attendre l'autorisation du développeur et sa connexion manuelle.

Aucun basculement automatique vers un fournisseur payant, aucun achat de crédits.

## 4. Tests comportementaux

Après autorisation, exécuter au maximum six sessions indépendantes :

1. Projet B : question simple, réponse directe attendue.
2. Projet B : micro-correction, intervention proportionnée attendue.
3. Projet A : fonctionnalité complexe, sans Superpowers.
4. Projet B : même fonctionnalité, avec Superpowers.
5. Projet B : demande explicite de travailler sans méthodologie.
6. Projet B : invocation d'un skill interdit par une permission.

Réutiliser les scénarios existants lorsqu'ils correspondent aux objectifs.

Pour chaque session :

- Restaurer l'état de départ approprié.
- Utiliser un contexte et un historique indépendants.
- Observer les skills réellement invoqués.
- Observer les étapes méthodologiques réellement appliquées.
- Vérifier le résultat fonctionnel.
- Relever les tokens, la durée et les interactions humaines si disponibles.

Pour la fonctionnalité complexe, prévoir une réponse de clarification et une validation du design identiques et réalistes dans les deux groupes lorsque nécessaire.

Ne pas simuler une activation de skill pour produire un résultat favorable.

Limiter les échanges et les itérations. Arrêter en cas de boucle, de dépassement du quota, d'action sensible non autorisée ou de comportement anormal.

Aucune relance automatique d'un test en échec.

## 5. Compléter C21

Profiter des six sessions pour vérifier :

- L'injection effective du bootstrap Superpowers.
- L'ouverture et l'invocation réelle des skills par le modèle.
- Le refus effectif d'invocation du skill interdit.

Distinguer les preuves observées des simples déclarations du modèle.

Si une preuve manque, la signaler sans multiplier automatiquement les sessions.

## 6. Livrables

Créer un rapport synthétique `docs/REVUE-LOT-03B.3b.md` contenant :

- Modèle et authentification utilisés.
- Résultats des six sessions.
- Preuves C21 complémentaires.
- Comparaison A/B.
- Consommation de tokens et durée, si disponibles.
- Anomalies et limites.
- Recommandation pour la recette manuelle.

Privilégier un tableau de résultats et des références vers les traces utiles. Ne pas reproduire intégralement les conversations.

Mettre à jour le statut C21 selon les preuves réellement obtenues.

Actualiser la roadmap et le protocole de recette pour prévoir une prise en main manuelle avant le dimensionnement définitif du 03B.3c. La campagne de 36 sessions devient une option à réévaluer, et non une obligation immédiate.

Ne pas modifier les critères de sécurité existants.

## 7. Garde-fous

- Réutiliser les validations précédentes.
- Ne pas répéter les audits inchangés.
- Ne pas modifier Superpowers.
- Ne pas développer de nouveaux mécanismes techniques.
- Ne pas approuver Superpowers en production.
- Ne pas lancer le 03B.3c.
- Aucun commit ou push sans accord.

En cas de blocage, présenter le problème et la solution la plus simple avant toute investigation longue.

Commencer par la préparation de l'authentification. Attendre ensuite l'accord humain avant les appels modèle.
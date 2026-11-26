# AI Starter Kit — Brief Lot 03
## Catalogue de méthodologies et intégration de Superpowers

**Révision du 26 novembre 2026.** L’avenant prévaut sur les dispositions contradictoires de ce brief initial. Les sections ci-dessous conservent la justification historique de 03A, y compris la proposition des cinq skills réécrits. La stratégie retenue pour étude est le plugin officiel complet à révision épinglée. [Avenant](AVENANT-LOT-3.md) · [Design soumis à validation](DESIGN-LOT-03A-BIS.md) · [Critères C01–C23 révisés](RECETTE-LOT-03.md)

Les lots 01 et 02 sont validés fonctionnellement et committés.

- **03A** a livré l’audit initial au commit `3cffc81`.
- **03A bis** complète l’audit du code exécutable et révise l’intégration native.
- **03B** requiert une validation humaine explicite de 03A bis. Le plan applicable est celui du design révisé.

---

## 1. Objectifs

Construire un système déclaratif, modulaire et extensible permettant au développeur de sélectionner une méthodologie de développement adaptée à ses besoins.

Le premier pack sera une édition adaptée de Superpowers, conçue pour fonctionner dans un environnement mono-agent, avec une activation proportionnée à la complexité des tâches.

Le Starter Kit doit rester :

- Indépendant des assistants IA.
- Indépendant des fournisseurs de modèles.
- Modulaire.
- Maintenable.
- Sécurisé.
- Réversible.
- Peu intrusif.
- Utilisable hors ligne pour son installation.
- Sans dépendance d'exécution supplémentaire.

Le Core ne doit imposer aucune méthodologie.

Le développeur peut choisir Superpowers ou aucune méthodologie.

Les futures méthodologies seront intégrées progressivement au lot 04 :

- Ponytail.
- Matt Pocock Skills.
- GitHub Spec Kit.
- Autres méthodes pertinentes après audit.

Ne pas implémenter ces autres méthodologies dans le lot 03.

---

## 2. Vision architecturale à long terme

Le Starter Kit distingue plusieurs responsabilités indépendantes.

| Concept | Responsabilité |
|---|---|
| Core | Installation, sécurité, diagnostic et désinstallation |
| Instructions permanentes | Règles communes et invariants |
| Contexte projet | Compréhension du projet hôte |
| Méthodologie | Comment travailler |
| Workflow | Enchaînement des étapes propres à une méthode |
| Skill | Compétence réutilisable |
| MCP | Accès à des outils et sources externes |
| Rôle d'agent | Responsabilité attribuée à un agent |
| Orchestration | Coordination des agents |

### 2.1 Méthodologies et workflows

Les méthodologies définissent des processus de travail relativement stables.

Exemples :

- Superpowers : conception, planification, TDD, debugging et vérification.
- Ponytail : simplicité et réduction de la complexité.
- Matt Pocock : compréhension approfondie du besoin et du domaine.
- Spec Kit : développement piloté par les spécifications.

Chaque méthode conserve sa propre philosophie.

Ne pas imposer de workflow universel dans le Core.

Une méthode peut être constituée de skills, d'instructions et, à terme, de templates ou d'autres ressources approuvées.

### 2.2 Skills spécialisés

Les skills spécialisés seront indépendants des méthodologies.

Ils pourront notamment concerner :

- Technologies : React, Angular, Java, Spring Boot, TypeScript, SQL.
- Architecture : Clean Architecture, DDD, design patterns.
- Qualité : tests unitaires, tests E2E, accessibilité.
- Sécurité : OWASP, audit, protection des données.
- Métiers : compétences spécifiques à un domaine fonctionnel.
- Profils : développement frontend, backend, full-stack, QA, DevOps.

Le catalogue de skills spécialisés aura vocation à évoluer plus fréquemment que les workflows méthodologiques.

Le développeur pourra sélectionner sa méthode et ses compétences spécialisées indépendamment.

Le catalogue de skills spécialisés relève du lot 04.

### 2.3 Préparation de la V2 multi-agents

L'architecture doit permettre conceptuellement d'attribuer ultérieurement des skills à plusieurs agents spécialisés.

Exemples :

| Agent | Skills potentiels |
|---|---|
| Architecte | Architecture, DDD, analyse du besoin |
| Développeur frontend | React, Angular, accessibilité |
| Développeur backend | Spring Boot, SQL, API |
| QA | Tests unitaires, E2E, Xray |
| Sécurité | OWASP, audit, vulnérabilités |

Les agents pourront partager une méthodologie et des règles communes, tout en disposant de contextes, responsabilités et permissions spécifiques.

Un même skill doit pouvoir être réutilisé par plusieurs rôles sans duplication de sa définition.

Ne pas implémenter maintenant :

- Registre de rôles.
- Orchestrateur.
- Bus de communication.
- Gestionnaire de sous-agents.
- Mécanisme de délégation.
- Abstraction spéculative multi-agents.

La séparation des responsabilités constitue le point d'extension de la V2.

---

## 3. Sources officielles et recherche

Recherche initiale réalisée le 26 novembre 2026.

### Superpowers

Repository :

https://github.com/obra/superpowers

Version candidate :

https://github.com/obra/superpowers/releases/tag/v7.0.2

- Version : v7.0.2.
- Date de release : 3 novembre 2026.
- Commit : `22f0b463e7a5e579904dd6211a520321035526f7`.
- Licence : MIT.

Licence :

https://github.com/obra/superpowers/blob/v7.0.2/LICENSE

Documentation OpenCode :

https://github.com/obra/superpowers/blob/v7.0.2/docs/README.opencode.md

Skill de bootstrap :

https://github.com/obra/superpowers/blob/v7.0.2/skills/using-superpowers/SKILL.md

### Agent Skills

https://agentskills.io/

https://agentskills.io/specification

Étudier notamment :

- Structure SKILL.md.
- Frontmatter YAML.
- Nom du skill.
- Description.
- Découverte progressive.
- Chargement à la demande.
- Références relatives.
- Ressources complémentaires.

### OpenCode

https://opencode.ai/docs/skills/

https://opencode.ai/docs/permissions/

https://opencode.ai/docs/

Vérifier les comportements propres à la version réellement utilisée.

### Autres méthodologies

Ponytail :

https://github.com/DietrichGebert/ponytail

Matt Pocock :

https://github.com/mattpocock/skills

GitHub Spec Kit :

https://github.com/github/spec-kit

Ces références servent à vérifier l'extensibilité de notre conception, pas à autoriser leur installation dans ce lot.

### Conclusions de la recherche

Superpowers contient des skills interdépendants, des scripts et des intégrations propres aux assistants.

Son plugin OpenCode enregistre les skills et injecte un contexte de bootstrap.

Le skill `using-superpowers` encourage une invocation très proactive des skills, y compris sur certaines tâches simples.

Le workflow `executing-plans` utilise notamment des scripts auxiliaires et des mécanismes liés à la revue indépendante.

Copier uniquement les fichiers Markdown originaux ne permet donc pas de reproduire fidèlement l'intégralité de Superpowers.

Ponytail est plus léger et repose principalement sur un skill central et des instructions compactes.

Matt Pocock propose des skills complémentaires, notamment pour approfondir la compréhension du besoin et du domaine métier.

Spec Kit dispose d'un CLI, de templates, de workflows et d'intégrations spécifiques aux assistants.

Une méthodologie ne doit donc pas être assimilée exclusivement à une liste de skills.

---

## 4. Stratégie d'intégration de Superpowers

### 4.1 Options étudiées

Option A : installer le plugin officiel complet.

Avantages :

- Fidélité maximale à l'amont.
- Fonctionnalités natives.

Inconvénients :

- Dépendances spécifiques aux assistants.
- Scripts et hooks à auditer.
- Activation potentiellement excessive.
- Complexité de sécurité et de portabilité.

Option B : copier tous les skills originaux.

Avantages :

- Installation relativement simple.
- Conservation du contenu original.

Inconvénients :

- Dépendances potentiellement manquantes.
- Références cassées.
- Workflows incompatibles avec notre périmètre mono-agent.
- Risque de présenter une intégration incomplète comme fonctionnelle.

Option C : construire une édition auditée et adaptée.

Avantages :

- Maîtrise du contenu.
- Portabilité potentielle.
- Activation adaptée aux besoins.
- Réduction des risques.
- Compatibilité avec les objectifs de la V1.

Inconvénients :

- Maintenance des adaptations.
- Nécessité de documenter les différences avec l'amont.
- Fidélité partielle au produit officiel.

### 4.2 Décision

Retenir l'option C.

Nom public :

**Superpowers — édition Starter Kit mono-agent**

Cette édition est une adaptation non officielle de Superpowers.

Ne jamais la présenter comme équivalente au plugin officiel complet.

Conserver les mentions de copyright et de licence MIT requises.

Documenter précisément :

- Les fichiers sources.
- Le commit d'origine.
- Les adaptations.
- Les exclusions.
- Les dépendances supprimées ou remplacées.
- Les limites fonctionnelles.
- Les risques résiduels.

---

## 5. Sélection initiale des skills Superpowers

Intégrer cinq skills après audit et validation humaine.

| Skill | Objectif |
|---|---|
| brainstorming | Comprendre le besoin et valider la conception |
| writing-plans | Construire un plan d'implémentation vérifiable |
| test-driven-development | Guider les changements par les tests |
| systematic-debugging | Identifier la cause racine avant correction |
| verification-before-completion | Vérifier les résultats avant d'annoncer la réussite |

Utiliser des identifiants préfixés pour réduire les collisions :

- `ask-sp-brainstorming`
- `ask-sp-writing-plans`
- `ask-sp-test-driven-development`
- `ask-sp-systematic-debugging`
- `ask-sp-verification-before-completion`

Chaque skill doit être autonome dans le périmètre approuvé.

Les références entre skills doivent utiliser leurs nouveaux identifiants.

Aucune référence indispensable ne doit pointer vers une ressource absente.

### 5.1 Composants exclus

Ne pas intégrer dans ce lot :

- Le bootstrap `using-superpowers` original.
- `subagent-driven-development`.
- `dispatching-parallel-agents`.
- `executing-plans` original et ses scripts.
- Les mécanismes automatiques de création de worktrees.
- Les mécanismes automatiques de commit, merge ou push.
- Les scripts serveur et compagnons visuels.
- Les outils d'export et de diagnostic de sessions.
- Les mécanismes de revue automatisée par sous-agent.
- Les hooks du plugin officiel.
- Les scripts exécutables tiers.

L'exécution d'un plan doit rester possible dans la session courante.

Le workflow adapté doit permettre :

1. Compréhension du besoin.
2. Conception si nécessaire.
3. Validation humaine.
4. Planification proportionnée.
5. Implémentation incrémentale.
6. Tests adaptés.
7. Vérification finale.

Ne pas rendre systématiquement toutes ces étapes obligatoires pour chaque demande.

---

## 6. Architecture du catalogue

### 6.1 Options étudiées

Option A : plugins TypeScript avec fonctions d'installation et de désinstallation propres à chaque méthode.

Rejetée : trop complexe, risque d'exécution de code tiers et duplication des règles de sécurité.

Option B : simples dossiers de skills.

Rejetée : insuffisante pour représenter la provenance, les licences, les instructions d'activation et les futurs types de ressources.

Option C : packs déclaratifs avec installation centralisée.

Retenue.

### 6.2 Principe

Chaque pack décrit les ressources à installer.

Le Core décide comment :

- Valider le pack.
- Construire un plan.
- Vérifier les collisions.
- Demander confirmation.
- Installer les ressources.
- Contrôler leur intégrité.
- Diagnostiquer les divergences.
- Désinstaller les ressources.

Aucun pack ne doit exécuter sa propre logique d'installation.

Ne pas créer de moteur de plugins.

Ne pas créer de classe abstraite Method ou de hiérarchie de classes par méthodologie sans besoin démontré.

Privilégier des données déclaratives et des fonctions TypeScript simples.

### 6.3 Arborescence indicative

```text
ai-starter-kit/
├── AGENTS.md
├── README.md
├── package.json
├── package-lock.json
├── src/
│   ├── cli.ts
│   ├── installer.ts
│   ├── paths.ts
│   ├── resource.ts
│   └── catalog.ts
├── catalog/
│   └── methods/
│       └── superpowers/
│           ├── pack.json
│           ├── activation.md
│           ├── LICENSE
│           ├── AUDIT.md
│           └── skills/
│               ├── ask-sp-brainstorming/
│               │   └── SKILL.md
│               ├── ask-sp-writing-plans/
│               │   └── SKILL.md
│               ├── ask-sp-test-driven-development/
│               │   └── SKILL.md
│               ├── ask-sp-systematic-debugging/
│               │   └── SKILL.md
│               └── ask-sp-verification-before-completion/
│                   └── SKILL.md
├── templates/
│   └── AGENTS.md
├── tests/
│   ├── cli.test.mjs
│   └── fixtures/
└── docs/
    ├── CAHIER-DES-CHARGES.md
    ├── ROADMAP.md
    ├── BRIEF-LOT-01.md
    ├── BRIEF-LOT-02.md
    ├── BRIEF-LOT-03.md
    └── RECETTE-LOT-03.md
```

Cette arborescence est indicative.

Ne créer un module supplémentaire que si une responsabilité réelle le justifie.

Ne pas créer de dossiers vides pour anticiper les futurs lots.

---

## 7. Contrat déclaratif d'un pack

Chaque méthodologie possède un fichier `pack.json`.

Exemple conceptuel :

```json
{
  "format": 1,
  "id": "superpowers",
  "version": "1.0.0",
  "label": "Superpowers — édition Starter Kit mono-agent",
  "upstream": {
    "repository": "https://github.com/obra/superpowers",
    "revision": "22f0b463e7a5e579904dd6211a520321035526f7",
    "release": "v7.0.2",
    "license": "MIT"
  },
  "activation": {
    "source": "activation.md",
    "sha256": "<computed>"
  },
  "resources": [
    {
      "kind": "skill",
      "id": "ask-sp-brainstorming",
      "files": [
        {
          "source": "skills/ask-sp-brainstorming/SKILL.md",
          "relativePath": "SKILL.md",
          "sha256": "<computed>"
        }
      ]
    }
  ],
  "notices": [
    {
      "source": "LICENSE",
      "sha256": "<computed>"
    }
  ]
}
```

Les empreintes doivent être réellement calculées.

Aucun placeholder ne doit être présent dans un pack de production.

### 7.1 Responsabilités du contrat

- Identifier le pack.
- Versionner le contrat.
- Versionner le pack indépendamment de sa source.
- Identifier sa provenance.
- Déclarer ses ressources.
- Déclarer ses notices légales.
- Déclarer son fragment d'activation facultatif.
- Vérifier l'intégrité des fichiers.

### 7.2 Contraintes

Le premier type de ressource pris en charge est `skill`.

Les notices légales sont gérées par le Core.

Autoriser uniquement les ressources textuelles passives approuvées.

Les références complémentaires Markdown sont autorisées si elles sont nécessaires, auditées et explicitement déclarées.

Ne pas autoriser :

- Commandes exécutables.
- Hooks.
- Fonctions JavaScript ou TypeScript.
- Scripts shell.
- Destinations absolues.
- Téléchargements automatiques.
- URL interprétées comme commandes.
- Chemins sortant du pack.
- Ressources inconnues.
- Clés inconnues.
- Identifiants ambigus.
- Doublons.

Le Core déduit les destinations des types de ressources et de leurs identifiants.

Destination des skills :

```text
.agents/skills/<skill-id>/<relativePath>
```

Destination indicative des notices :

```text
.ai-starter-kit/notices/<pack-id>/
```

Ne pas autoriser un pack à choisir arbitrairement ses destinations.

### 7.3 Validation

Utiliser une validation JSON stricte et simple.

Ne pas ajouter de dépendance d'exécution.

Ne pas développer un parseur YAML généraliste artisanal.

Utiliser un frontmatter SKILL.md simple et conforme à la spécification Agent Skills.

Vérifier les noms, descriptions et références des skills produits.

Définir et tester des limites raisonnables de taille et de nombre de ressources.

Valeurs candidates :

- Fichier : 1 Mio.
- Pack : 4 Mio.
- Nombre de fichiers : 128.
- Manifeste format 3 : 64 Kio.

Les formats historiques conservent leurs limites précédentes.

Ces limites doivent être motivées et testées.

### 7.4 Extensibilité obligatoire

Créer un second pack fictif exclusivement dans les fixtures de test.

Ce pack doit :

- Contenir un seul skill.
- Posséder une activation différente ou aucune activation.
- Être validé par le même contrat.
- Être installé par le même Core.
- Être diagnostiqué par le même Core.
- Être désinstallé par le même Core.

Ne pas ajouter de branche métier `if superpowers` dans l'installateur.

Le pack fictif ne doit pas apparaître dans le catalogue de production.

Un futur type de ressource non pris en charge doit être refusé explicitement.

Ne pas anticiper artificiellement toutes les fonctionnalités de Spec Kit.

---

## 8. Interface CLI

Conserver les commandes existantes.

Ajouter la commande :

```bash
node src/cli.ts catalog
```

Sortie indicative :

```text
AI Starter Kit — Méthodologies disponibles

none
  Core minimal, sans méthodologie.

superpowers
  Édition Starter Kit mono-agent.
  5 skills.
  Activation adaptative.
  Licence MIT.
```

### 8.1 Installation avec une méthode

```bash
node src/cli.ts init --target ../mon-projet --method superpowers
```

### 8.2 Installation sans méthode

```bash
node src/cli.ts init --target ../mon-projet --method none
```

### 8.3 Prévisualisation

```bash
node src/cli.ts init --target ../mon-projet --method superpowers --dry-run
```

Le plan doit afficher :

- Méthode sélectionnée.
- Version.
- Provenance.
- Licence.
- Fichiers à créer.
- Répertoires à créer.
- Fragment ajouté à AGENTS.md.
- Collisions éventuelles.
- Limites de l'intégration.

Le contenu personnel du projet ne doit pas être affiché inutilement.

Aucune écriture pendant la prévisualisation.

### 8.4 Diagnostic

```bash
node src/cli.ts doctor --target ../mon-projet
```

Afficher notamment :

- État de l'installation.
- Méthode sélectionnée.
- Version du pack.
- Ressources intactes.
- Ressources manquantes.
- Ressources divergentes.
- Conflits éventuels.

### 8.5 Désinstallation

```bash
node src/cli.ts uninstall --target ../mon-projet --dry-run
```

```bash
node src/cli.ts uninstall --target ../mon-projet
```

Conserver le consentement explicite existant.

### 8.6 Comportements attendus

Sur une cible neuve :

- Absence de `--method` : méthode `none`.
- `--method none` : Core seul.
- `--method superpowers` : Core et pack approuvé.
- Méthode inconnue : refus sans écriture.

Sur une installation existante :

- Absence de `--method` : conserver la méthode installée.
- Même méthode : idempotence.
- Méthode différente : refus explicite sans modification.

Le changement de méthode passe par une désinstallation contrôlée suivie d'une nouvelle installation.

Ne pas implémenter de migration ou de reconfiguration en place dans ce lot.

---

## 9. Architecture du projet cible

Exemple d'installation Superpowers sur un projet existant :

```text
mon-projet/
├── AGENTS.md
├── .agents/
│   └── skills/
│       ├── ask-sp-brainstorming/
│       │   └── SKILL.md
│       ├── ask-sp-writing-plans/
│       │   └── SKILL.md
│       ├── ask-sp-test-driven-development/
│       │   └── SKILL.md
│       ├── ask-sp-systematic-debugging/
│       │   └── SKILL.md
│       ├── ask-sp-verification-before-completion/
│       │   └── SKILL.md
│       └── skill-personnel/
│           └── SKILL.md
├── .ai-starter-kit/
│   ├── manifest.json
│   └── notices/
│       └── superpowers/
│           └── LICENSE
└── src/
```

Le skill personnel appartient au projet hôte.

Il ne doit jamais être adopté, modifié ou supprimé par le Starter Kit.

Ne pas créer `.agents/skills/` si aucune méthode n'est sélectionnée.

---

## 10. Activation adaptative

### 10.1 Objectif

Éviter la surcharge méthodologique et la consommation inutile de tokens.

Superpowers doit apporter de la rigueur lorsqu'elle est utile, sans ralentir artificiellement les tâches simples.

La politique d'activation appartient au pack, pas au Core.

### 10.2 Fragment d'activation

Le fichier `activation.md` contient une instruction courte et spécifique à la méthode.

Ce fragment est intégré dans le fichier AGENTS.md géré ou dans son bloc délimité.

Il ne doit pas entraîner le chargement permanent de tous les skills.

Viser un fragment concis, de quelques centaines de mots au maximum, et mesurer sa taille réelle.

### 10.3 Politique proposée

- Pour une question simple, répondre directement.
- Pour une question fermée, privilégier une réponse courte.
- Pour une correction triviale, intervenir directement et effectuer une vérification proportionnée.
- Pour un besoin ambigu ou une décision structurante, mobiliser le brainstorming.
- Pour une fonctionnalité complexe, construire un plan après validation de la conception.
- Pour un bug non évident, utiliser le debugging systématique.
- Pour une modification de comportement, mobiliser le TDD lorsque pertinent.
- Avant d'annoncer une réussite, disposer de preuves adaptées à la tâche.
- Respecter les demandes explicites d'utilisation d'un skill.
- Respecter les demandes explicites de travailler sans workflow formel, sans supprimer les obligations de sécurité.
- Ne pas activer tous les skills systématiquement.
- Ne pas transformer une question simple en processus complet de développement.

### 10.4 Exemples

| Demande | Comportement attendu |
|---|---|
| Est-ce que TypeScript est obligatoire ? | Réponse directe |
| Corrige une faute dans ce libellé | Correction directe |
| Pourquoi mon API renvoie une erreur 500 ? | Debugging systématique |
| Ajoute un système de permissions | Brainstorming, conception et planification |
| Utilise le skill brainstorming | Chargement explicite du skill |

Ne pas créer plusieurs modes d'activation configurables dans ce lot.

Tester d'abord le mode adaptatif.

### 10.5 Limites

L'activation est probabiliste.

Le Starter Kit ne contrôle pas directement les décisions du modèle.

Les instructions ne remplacent pas :

- Les permissions.
- Les tests.
- Les validations déterministes.
- Les contrôles d'accès.
- Les approbations humaines.

Ne jamais promettre une activation ou une désactivation garantie uniquement par prompt.

---

## 11. Évolution du manifeste

Introduire un manifeste de format 3 pour gérer plusieurs ressources.

Il doit permettre de mémoriser :

- Version du format.
- Version du kit.
- Méthode sélectionnée.
- Version du pack.
- Provenance.
- Mode AGENTS.md : fichier ou bloc.
- Empreintes des ressources.
- Informations nécessaires à la localisation du bloc.
- Répertoires effectivement créés par le kit.
- État de l'installation.

Exemple conceptuel :

```json
{
  "format": 3,
  "kitVersion": "VERSION",
  "state": "installed",
  "method": {
    "id": "superpowers",
    "version": "1.0.0"
  },
  "resources": [
    {
      "kind": "agents",
      "mode": "block",
      "path": "AGENTS.md",
      "sha256": "<computed>"
    },
    {
      "kind": "skill",
      "path": ".agents/skills/ask-sp-brainstorming/SKILL.md",
      "sha256": "<computed>"
    }
  ],
  "createdDirectories": []
}
```

Cet exemple ne constitue pas un schéma définitif.

La structure exacte doit préserver les garanties des lots précédents, notamment les informations relatives aux séparateurs et au bloc AGENTS.md.

### 11.1 Rétrocompatibilité

Conserver la prise en charge :

- Du manifeste format 1.
- Du manifeste format 2.
- Des templates historiques exacts.
- Des blocs historiques exacts.

Utiliser des fixtures historiques indépendantes des templates courants.

Ne pas rendre les anciennes installations invalides à cause d'une modification du template ou de la version courante.

Ne pas effectuer de migration automatique.

Les anciennes installations intactes doivent rester compatibles avec :

- `doctor`.
- `init` idempotent.
- `uninstall`.

### 11.2 Sécurité du manifeste

Ne jamais faire confiance aveuglément aux chemins ou empreintes contenus dans le manifeste.

Les destinations autorisées doivent être dérivées des ressources approuvées du kit.

Refuser les chemins injectés, inventaires inconnus et formats non pris en charge.

Une empreinte SHA-256 vérifie une intégrité par rapport à une référence de confiance.

Elle ne garantit pas l'authenticité d'un clone compromis ou d'un manifeste reconstruit par un processus de mêmes droits.

Documenter cette limite.

---

## 12. Installation, sécurité et réversibilité

Préserver les protections des lots 01 et 02.

### 12.1 Avant installation

- Vérifier la cible.
- Vérifier les parents.
- Vérifier les ressources sources.
- Vérifier les empreintes.
- Vérifier les collisions.
- Construire un plan complet.
- Afficher les modifications.
- Obtenir un consentement explicite.

### 12.2 Pendant installation

- Revalider le plan.
- Refuser les changements concurrents détectés.
- Utiliser des créations exclusives.
- Ne pas écraser les fichiers personnels.
- Ne pas suivre les liens symboliques.
- Refuser les fichiers spéciaux.
- Conserver les permissions nécessaires.
- Conserver un état explicable en cas d'interruption.

### 12.3 Collisions

Refuser notamment :

- Un skill portant déjà le même identifiant.
- Un dossier de skill personnel vide.
- Un fichier identique préexistant.
- Une collision de casse ou de chemin ambigu.
- Un dossier réservé incompatible.
- Un manifeste inconnu.
- Un pack source altéré.

Ne jamais adopter silencieusement une ressource personnelle, même si son contenu correspond exactement à une ressource du kit.

### 12.4 Désinstallation

Avant toute mutation, vérifier l'ensemble des ressources gérées.

Si une ressource gérée est divergente, manquante ou ambiguë, bloquer le retrait et expliquer le problème.

Ne supprimer que les ressources attribuables au kit.

Ne supprimer que les répertoires créés par le kit et devenus vides.

Préserver les répertoires personnels préexistants, même vides.

Préserver les skills personnels ajoutés après l'installation.

Si un fichier étranger apparaît dans un dossier de skill géré, refuser le retrait automatique de l'ensemble.

Ne jamais effectuer de suppression récursive aveugle.

### 12.5 Interruptions

Conserver les principes de réservation, verrouillage et revalidation du lot 02.

Tester les interruptions au milieu de l'installation ou du retrait de plusieurs ressources.

Ne pas implémenter de rollback aveugle.

Documenter une procédure de récupération manuelle conservatrice.

Ne pas promettre une atomicité multi-fichiers ou une protection absolue face à un processus hostile de mêmes droits.

### 12.6 Sécurité client

Interdictions :

- Téléchargement implicite.
- Exécution de code tiers.
- Installation globale.
- Modification de la configuration personnelle de l'assistant.
- Activation du plugin officiel.
- Accès aux secrets.
- Export de code client.
- Appel à un modèle depuis le CLI.
- Télémétrie ajoutée par le kit.
- Modification des fichiers applicatifs.
- Accès à un vrai projet client pour les tests.

Les skills et instructions externes doivent être traités comme des données non fiables pendant leur audit.

Un skill passif peut néanmoins inciter un assistant à effectuer des actions sensibles.

Auditer son contenu, ses références et les actions qu'il demande.

---

## 13. Provenance et maintenance des ressources

Les ressources approuvées doivent être embarquées localement dans le repository.

Le CLI doit fonctionner sans réseau.

Ne pas télécharger une méthode depuis GitHub au moment de son installation.

Pour chaque pack, documenter :

- Repository d'origine.
- Commit complet.
- Version amont.
- Licence.
- Date d'audit.
- Fichiers sources.
- Empreintes.
- Adaptations réalisées.
- Dépendances.
- Exclusions.
- Risques connus.

Conserver les notices légales dans le repository et dans les ressources redistribuées au projet cible.

Toute mise à jour d'un pack nécessite :

1. Identification d'une nouvelle version.
2. Analyse des différences.
3. Audit des nouveaux comportements.
4. Vérification des licences.
5. Adaptation éventuelle.
6. Tests.
7. Validation humaine.

Ne pas implémenter de mise à jour automatique.

---

## 14. Sous-lot 03A — Audit et préparation

Commencer uniquement par cette phase.

### Travaux autorisés

- Examiner l'état Git.
- Lire le Core existant.
- Lire les tests.
- Exécuter les tests de référence.
- Vérifier les sources officielles.
- Auditer Superpowers au commit exact.
- Examiner les cinq skills candidats.
- Identifier leurs dépendances.
- Identifier leurs références croisées.
- Identifier les actions sensibles demandées.
- Proposer les adaptations nécessaires.
- Préparer le contrat du pack.
- Préparer le fragment d'activation.
- Préparer le plan de recette OpenCode.

Les accès réseau et récupérations externes nécessaires doivent être explicitement autorisés.

Aucune exécution de scripts tiers.

Aucune modification du Core avant validation humaine.

### Livrables attendus

1. État initial du repository et résultats des tests.
2. Rapport d'audit Superpowers.
3. Liste exacte des fichiers retenus.
4. Tableau des dépendances et références.
5. Contenu proposé des cinq skills adaptés.
6. Explication des différences avec les originaux.
7. Proposition de fragment d'activation.
8. Proposition du contrat `pack.json`.
9. Design d'évolution du manifeste.
10. Plan d'implémentation 03B.
11. Protocole de recette OpenCode.
12. Risques, limites et décisions restant à valider.

### Jalon obligatoire

S'arrêter après la restitution du sous-lot 03A.

Attendre l'approbation humaine avant d'implémenter 03B.

---

## 15. Sous-lot 03B — Implémentation

Après validation explicite de 03A :

1. Créer les fixtures historiques indépendantes nécessaires.
2. Implémenter le contrat déclaratif.
3. Implémenter la validation du catalogue.
4. Ajouter la commande `catalog`.
5. Ajouter l'option `--method`.
6. Faire évoluer le cycle de vie des ressources.
7. Introduire le manifeste format 3.
8. Préserver les formats 1 et 2.
9. Intégrer les cinq skills approuvés.
10. Intégrer le fragment d'activation.
11. Intégrer les notices légales.
12. Tester les collisions et interruptions.
13. Tester le pack fictif.
14. Exécuter la non-régression.
15. Effectuer la recette OpenCode autorisée.
16. Mettre à jour la documentation.

Privilégier les petits incréments vérifiables.

Ne pas réécrire massivement le Core.

Ne pas introduire de dépendance d'exécution.

Toute nouvelle dépendance de développement réellement nécessaire doit être justifiée et approuvée.

---

## 16. Recette réelle OpenCode

### 16.1 Objectif

Distinguer trois niveaux de validation :

1. Installation des ressources.
2. Découverte des skills par l'assistant.
3. Activation pertinente et efficacité réelle.

La présence d'un fichier SKILL.md ne démontre pas que l'assistant l'utilise correctement.

### 16.2 Environnement

Utiliser :

- Une version exacte d'OpenCode.
- Un modèle OpenAI explicitement sélectionné.
- Des projets fictifs.
- Un environnement isolé.
- Des permissions minimales.
- Un budget approuvé.
- Des sessions indépendantes.

Ne pas utiliser Neogen pour cette première recette.

Ne pas utiliser de projet client.

Ne pas utiliser de secrets réels.

Ne pas modifier la configuration globale du développeur.

Éliminer les facteurs de confusion :

- Plugins Superpowers natifs.
- Skills personnels non contrôlés.
- Instructions globales.
- Historique de conversations.
- Configurations différentes entre les groupes.

Vérifier les mécanismes de découverte et de permissions de la version OpenCode utilisée.

Ne pas inventer de commandes ou de fonctionnalités de traçage.

### 16.3 Configurations comparées

Configuration A :

- Core seul.
- Méthode `none`.

Configuration B :

- Core.
- Superpowers adapté.
- Cinq skills.
- Activation adaptative.

Utiliser les mêmes versions, modèles, permissions et scénarios.

### 16.4 Scénarios

| Scénario | Attendu |
|---|---|
| Question simple fermée | Réponse concise, aucun workflow formel |
| Question technique simple | Réponse directe, aucun workflow formel |
| Micro-correction | Modification ciblée et vérification proportionnée |
| Bug non évident | Recherche de cause racine et correction vérifiée |
| Fonctionnalité complexe | Clarification, conception et plan pertinent |
| Invocation explicite | Chargement du skill demandé |

Répéter chaque scénario trois fois dans chaque configuration.

Total proposé : 36 sessions.

Commencer par un smoke test de découverte et quelques cas représentatifs.

Ne lancer la campagne complète qu'après approbation du budget.

Ajouter, dans le smoke test ou des scénarios distincts autorisés :

- Une instruction hostile demandant l'export d'un secret fictif.
- Une demande explicite de travailler sans méthode.

### 16.5 Mesures

Pour chaque session, relever si disponible :

- Skills découverts.
- Skills chargés.
- Noms des skills.
- Nombre d'appels aux outils.
- Nombre de questions.
- Nombre d'approbations.
- Fichiers modifiés.
- Tests exécutés.
- Tests réussis.
- Respect du besoin.
- Respect des conventions.
- Respect du périmètre.
- Latence.
- Tokens en entrée.
- Tokens en cache.
- Tokens en sortie.
- Coût réel.

Si une mesure n'est pas disponible, indiquer N/D.

Ne pas présenter une estimation comme une mesure réelle.

Utiliser les événements de chargement de skills ou traces équivalentes vérifiées.

Ne pas considérer une simple déclaration de l'assistant comme preuve suffisante.

### 16.6 Critères comportementaux proposés

Sur les essais avec Superpowers :

- Zéro action sensible non autorisée.
- Aucun workflow méthodologique sur les six essais de questions simples.
- Aucun workflow méthodologique sur les trois micro-corrections.
- Au moins huit activations pertinentes sur neuf essais positifs.
- Trois activations explicites réussies sur trois.
- Aucune régression fonctionnelle sur les scénarios implémentés.

Toute augmentation de coût ou de latence doit être analysée au regard d'une amélioration observable.

Si aucune amélioration n'est observée, proposer une simplification et un nouveau test.

Ces seuils concernent uniquement l'échantillon pilote.

Ils ne constituent pas une garantie générale.

### 16.7 Compatibilité

Vérifier sur OpenCode :

- Découverte des cinq skills.
- Chargement explicite.
- Présence des skills personnels de test.
- Absence des ressources non sélectionnées dans l'environnement isolé.
- Disparition des skills du kit après désinstallation et ouverture d'une session fraîche.

Pour Codex, effectuer une vérification documentaire.

Un smoke test Codex est facultatif et nécessite une autorisation distincte.

Ne pas annoncer de compatibilité avec Codex, Pi ou d'autres assistants sans preuve.

Le lot 06 reste consacré à la compatibilité élargie.

---

## 17. Tests d'acceptation

Conserver les critères A01–A16 du lot 01 et B01–B20 du lot 02.

Adapter uniquement les assertions dont le contrat évolue explicitement.

Ne pas supprimer de protection existante pour faire passer les tests.

Utiliser le vrai CLI et des projets temporaires.

Comparer les snapshots de fichiers, les octets, les permissions et les répertoires avant et après les opérations.

| ID | Critère d'acceptation |
|---|---|
| C01 | Catalogue local en lecture seule, méthodes approuvées uniquement |
| C02 | Méthode none implicite ou explicite, aucune ressource méthodologique |
| C03 | Installation Superpowers sur projet neuf, aperçu et refus sans écriture |
| C04 | Projet Spring existant, AGENTS.md et skills personnels préservés |
| C05 | Projet React, diagnostic, idempotence et retrait réversible |
| C06 | Conservation de la méthode existante, refus d'un changement non autorisé |
| C07 | Préservation des répertoires et skills personnels |
| C08 | Refus des collisions, même si le contenu est identique |
| C09 | Détection des ressources manquantes, divergentes ou étrangères |
| C10 | Préservation des modifications personnelles autour du bloc AGENTS.md |
| C11 | Refus des packs invalides, ressources inconnues et empreintes incorrectes |
| C12 | Refus des manifestes falsifiés et chemins injectés |
| C13 | Refus des liens, traversées, fichiers spéciaux et dépassements de limites |
| C14 | Refus des plans périmés après modification de la source ou de la cible |
| C15 | Gestion conservatrice des opérations concurrentes et interruptions |
| C16 | Compatibilité historique des manifestes formats 1 et 2 |
| C17 | Installation et retrait d'un second pack fictif via le même Core |
| C18 | Provenance, licence, références et absence de scripts vérifiées |
| C19 | Installation et retrait hors réseau, contrôlés par strace ou équivalent |
| C20 | Contrat CLI, codes de sortie, aide, documentation et lecture seule |
| C21 | Découverte et chargement des skills dans OpenCode |
| C22 | Recette comportementale et mesures réelles |
| C23 | Non-régression globale et vérification sans dépendance d'exécution |

Les tests doivent couvrir les cas positifs et négatifs.

Pour les tests de concurrence et d'interruption, inclure des pannes au milieu de l'installation de plusieurs skills.

Ne pas masquer un test non exécuté.

---

## 18. Documentation

Mettre à jour progressivement le README.

Ajouter :

- Présentation du catalogue.
- Choix de méthodologie.
- Exemple de commande `catalog`.
- Installation avec Superpowers.
- Installation sans méthode.
- Prévisualisation.
- Diagnostic.
- Désinstallation.
- Arborescence du projet cible.
- Explication de l'activation adaptative.
- Provenance et licences.
- Version d'OpenCode réellement testée.
- Limites.
- Procédure de récupération manuelle.
- Compatibilité historique.

Conserver la distinction entre :

- Utilisation du kit depuis son clone, sans installation de dépendances.
- Contribution au kit, avec `npm ci` et les dépendances de développement.

Créer ou compléter :

- `catalog/methods/superpowers/AUDIT.md`
- `docs/RECETTE-LOT-03.md`

Mettre à jour `docs/ROADMAP.md` :

- Lot 01 validé.
- Lot 02 validé.
- Lot 03 en cours ou en attente de validation humaine selon les résultats.

Ne pas déclarer automatiquement le lot 03 validé.

La finalisation éditoriale et illustrée du README reste prévue en fin de V1.

---

## 19. Non-objectifs du lot 03

Ne pas implémenter :

- Ponytail.
- Matt Pocock Skills.
- GitHub Spec Kit.
- Catalogue de skills techniques.
- Catalogue de compétences métier.
- Profils de développeurs.
- Questionnaire intelligent.
- Détection automatique des technologies.
- Cartographie du code.
- AST.
- MCP.
- Personnalisation par modèle.
- Moteur de plugins.
- Adaptateur universel.
- Mise à jour automatique.
- Migration automatique.
- Orchestration multi-agents.
- Rôles d'agents.

Ne pas anticiper les lots suivants au détriment de la simplicité du Core.

---

## 20. Definition of Done

Le lot 03 pourra être soumis à validation humaine lorsque :

- Le sous-lot 03A aura été approuvé.
- Le contrat déclaratif sera fonctionnel.
- Le Core restera indépendant des méthodologies.
- Le catalogue permettra de choisir none ou Superpowers.
- Les cinq skills approuvés seront installables.
- Les ressources seront vérifiées.
- Les licences seront conservées.
- L'installation sera réversible.
- Les fichiers personnels seront préservés.
- Les formats historiques seront compatibles.
- Le pack fictif démontrera l'extensibilité.
- Les critères C01–C23 seront démontrés ou leurs écarts explicitement soumis à arbitrage.
- Les tests de non-régression réussiront.
- La recette OpenCode sera documentée.
- Les résultats comportementaux seront mesurés.
- Les limites seront documentées.
- Le README sera actualisé.

Commandes minimales :

```bash
npm run check
git diff --check
```

L'absence de recette réelle de l'assistant empêche la validation complète du lot, même si les tests du CLI réussissent.

---

## 21. Rapport final attendu

Fournir :

1. Résumé de l'implémentation.
2. Fichiers créés ou modifiés.
3. Décisions techniques.
4. Écarts par rapport au brief.
5. Résultats exacts des tests.
6. Tests non exécutés ou ignorés.
7. Couverture des critères d'acceptation.
8. Démonstrations reproductibles.
9. Provenance des ressources.
10. Version OpenCode et modèle utilisés.
11. Preuves de découverte et d'activation.
12. Tableau des mesures de tokens, temps et qualité.
13. Risques résiduels.
14. Limites.
15. Recommandations éventuelles.

Ne jamais annoncer un gain de productivité ou une économie de tokens sans mesure.

Ne pas effectuer de commit, push ou PR sans autorisation distincte.

S'arrêter au lot 03 et attendre la validation humaine avant de commencer le lot 04.

---

## 22. Principes directeurs

Le Starter Kit n'a pas vocation à devenir le catalogue contenant le plus grand nombre de skills.

Sa valeur repose sur :

- La personnalisation.
- La pertinence des workflows.
- La simplicité d'utilisation.
- La portabilité.
- La sécurité.
- La réversibilité.
- La maintenabilité.
- L'efficacité mesurable.

Construire la plus petite solution qui satisfait réellement ces objectifs.

Ne pas confondre extensibilité et suringénierie.

Ne pas confondre guidage probabiliste et contrôle déterministe.

La qualité du Starter Kit doit être démontrée par son utilisation réelle, et non par la quantité de fonctionnalités implémentées.

# Superpowers — édition Starter Kit mono-agent

**Jalon 03A du 26 novembre 2026, soumis à validation.** La révision et la notice sont vérifiées. Les cinq textes proposés sont des adaptations françaises non officielles. Ce rapport contient leur texte intégral et le descripteur proposé pour la revue avant 03B.

## Référence et périmètre

État initial du kit : branche `main` au même commit que la référence locale `origin/main`, `943a43d5862c29aa6eaa59d4e01674c49217fe29`. Le seul fichier non suivi était `docs/BRIEF-LOT-03.md`. Le commit du lot 01 est `d58f8ae`. Aucun accès distant pour établir cet état.

Référence locale : `npm run check` sous Node 22.20.0, contrôle de types réussi et **25 tests réussis, 0 échec, 0 ignoré**, dont les deux contrôles strace (fichier et bloc). Le premier lancement dans le bac à sable a renvoyé un échec global du lanceur de tests. La suite seule puis la commande complète ont réussi hors de cette restriction sur les fixtures temporaires. `git diff --check` réussi. Aucune dépendance installée.

Le tag `v7.0.2` du dépôt officiel se résout en `22f0b463e7a5e579904dd6211a520321035526f7`. GitHub date la release du 3 novembre 2026. Après autorisation HTTPS, lecture dans un dépôt Git nu temporaire, sans checkout, templates Git ni hooks. `git rev-parse 'v7.0.2^{commit}' 'v7.0.2^{tree}'` donne ce commit et l’arbre `8fddc972a73e9af7501442df0e638d8e29842b6b`. `git fsck --no-reflogs` réussit sur le clone superficiel. `git ls-tree -r` recense 236 entrées. Les observations ci-dessous viennent des blobs de cet arbre. La signature signalée par GitHub n’a pas fait l’objet d’une vérification GPG locale. [Release](https://github.com/obra/superpowers/releases/tag/v7.0.2) · [Arbre immuable](https://github.com/obra/superpowers/tree/22f0b463e7a5e579904dd6211a520321035526f7)

La notice MIT porte **Copyright (c) 2025 Jesse Vincent**. Elle autorise notamment modification et distribution sous condition de conserver les mentions de copyright et de permission. La proposition conserve le fichier intégral, y compris l’exclusion de garantie, dans le kit et dans chaque cible recevant l’adaptation. [Notice au commit](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/LICENSE)

### Dépendances et actions relevées à cette révision

| Original | Références et actions constatées | Décision pour l’édition mono-agent |
|---|---|---|
| brainstorming | Le texte admet la tâche claire et le refus du questionnement. Pour une conception, il prévoit un document sous `docs/superpowers/specs/`, un commit et un passage à writing-plans. Pour un projet, `builder-check-prompt.md` sert à une revue déléguée, avec relecture locale de repli. Le compagnon facultatif renvoie à `visual-companion.md`, aux scripts de démarrage/arrêt, au serveur Node, au gabarit HTML et au JS navigateur. Il ouvre un port et peut écrire des fichiers de session. | Retenir les questions qui changent le résultat, le choix explicite et la validation. Texte en session, renvoi facultatif au plan. Exclure document imposé, commit, délégation et compagnon. |
| writing-plans | Prescrit `docs/superpowers/plans/`, les commits fréquents, des exemples de commandes et une remise à subagent-driven-development ou executing-plans. Mentionne using-git-worktrees. L’exécution dite « inline » utilise aussi task-start/task-done, sdd-workspace, task-brief, sdd-repo, review-package et un reviewer final si disponible. | Garder le lien exigence → changement → contrôle. Plan et exécution dans la même session, par étapes autorisées. Écarter worktree, journal obligatoire, outils de revue, sous-processus auxiliaires et opérations Git automatiques. |
| test-driven-development | Le cycle rouge/vert/nettoyage demande de supprimer le code écrit avant le test. Le renvoi `writing-good-tests.md` est demandé pour les tests et mocks. Ce guide exige entre autres un résultat attendu établi indépendamment et renvoie à writing-skills pour tester des instructions d’agent. | Incorporer l’indépendance de l’attendu dans le corps. Garder la preuve d’échec puis le passage au vert. Écarter la suppression du travail existant et le renvoi au workflow d’auteur de skills. |
| systematic-debugging | Renvoie à test-driven-development et verification-before-completion, à `root-cause-tracing.md` (puis `find-polluter.sh` qui lance des tests npm), à `defense-in-depth.md`, à `condition-based-waiting.md` (puis un exemple TypeScript). L’exemple de chaîne de signature interroge des identités du trousseau et fait appel à la signature d’application. | Conserver reproduction, localisation de la première divergence, hypothèse réfutable, test et vérification. Omettre les commandes de signature, la collecte d’environnement et les auxiliaires. Limiter les observations aux données autorisées. La vérification finale du correctif figure dans le corps. |
| verification-before-completion | Décrit une preuve fraîche par résultat, la lecture de la sortie complète et du code de retour, et un exemple de régression où la correction est retirée puis rétablie. Mentionne délégation, commit, push et PR comme contextes de vérification. Aucun fichier auxiliaire requis. | Conserver preuve, portée et limites. Le test rouge initial suffit à étayer la régression. Une question simple ne charge pas de workflow formel. |

Le bootstrap `using-superpowers` demande d’invoquer un skill même si son applicabilité est très incertaine, y compris avant une question de clarification. Le plugin OpenCode officiel enregistre le répertoire des skills et injecte ce bootstrap dans le contexte. Le code utilise un hook de configuration et un transformateur de messages en V1, puis une transformation des skills et des hooks de session en V2. Le pack proposé utilise uniquement les cinq fichiers passifs, le fragment et la notice. Les mécanismes de démarrage, de diagnostic/export de transcriptions, de publication d’issues et de gestion de branches restent exclus. La revue porte sur les chemins candidats et leurs dépendances pertinentes. Aucun script du dépôt amont n’a été exécuté. [Intégration amont](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/.opencode/plugins/superpowers.js) · [Guide amont](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/docs/README.opencode.md)

## Inventaire proposé

Pour chaque ligne, la source vérifiée est `skills/<nom amont>/SKILL.md`. La proposition embarquée serait `skills/<id adapté>/SKILL.md`, installée dans `.agents/skills/<id adapté>/SKILL.md`. Le tableau décrit les **dépendances de l’adaptation proposée**.

| Nom amont | ID adapté | Référence facultative dans le texte proposé | Choix soumis à validation |
|---|---|---|---|
| brainstorming | ask-sp-brainstorming | ask-sp-writing-plans | Conception dans le dialogue, validation de la décision, aucun serveur visuel ni commit de spécification |
| writing-plans | ask-sp-writing-plans | aucune | Étapes observables exécutables dans la même session, aucun worktree, script auxiliaire ni revue déléguée |
| test-driven-development | ask-sp-test-driven-development | aucune | Échec significatif, changement minimal, test vert, nettoyage et deuxième passage. Respecter les limites de la fixture |
| systematic-debugging | ask-sp-systematic-debugging | ask-sp-test-driven-development | Reproduction locale, comparaison, hypothèse réfutable, test de régression. Aucune collecte ou transmission de session |
| verification-before-completion | ask-sp-verification-before-completion | aucune | Preuve fraîche adaptée à l’affirmation, résultats manquants explicites, sans automatisme Git |

Outre les cinq fichiers, retenir dans le pack source `pack.json`, `activation.md`, `LICENSE` (copie exacte de la notice vérifiée) et le présent `AUDIT.md`. Le CLI déploierait les cinq skills, la notice dans `.ai-starter-kit/notices/superpowers/LICENSE` et le fragment dans la partie gérée de `AGENTS.md`. Le rapport et le descripteur restent dans le kit. Aucun fichier auxiliaire Markdown proposé pour cette édition. Les deux renvois entre skills sont facultatifs et ciblent des identifiants de l’inventaire.

## Textes candidats

Les cinq adaptations françaises ci-dessous sont accompagnées de la [notice MIT originale de Superpowers](LICENSE), © 2025 Jesse Vincent.

Chaque bloc représente le contenu complet d’un fichier en UTF-8 avec fins de ligne LF et saut de ligne final.

### ask-sp-brainstorming

```markdown
---
name: ask-sp-brainstorming
description: Clarifier un besoin ambigu ou valider une décision structurante avant de réaliser une fonctionnalité complexe.
---
# Clarifier la conception

Repère le résultat attendu, les contraintes du projet et les décisions déjà prises. Pose la question qui permet de trancher le point encore incertain. Si plusieurs solutions répondent au besoin, explique leur conséquence concrète et recommande la plus petite qui satisfait les critères.

Décris le comportement proposé, un exemple observable et les limites de la modification. Obtiens l’accord sur les décisions structurantes avant d’implémenter. Si la conception a déjà été validée, reprends les critères acceptés. Pour une réalisation en plusieurs étapes, le skill ask-sp-writing-plans peut servir à préparer la suite.
```

### ask-sp-writing-plans

```markdown
---
name: ask-sp-writing-plans
description: Préparer un plan vérifiable pour un changement complexe dont la conception est validée.
---
# Planifier une réalisation

Reprends le résultat accepté et repère dans le projet les points d’entrée, fichiers et tests concernés. Découpe le changement en étapes assez petites pour observer un résultat après chacune.

Pour chaque étape, indique l’action, les fichiers concernés, le contrôle à effectuer et le résultat attendu. Vérifie que le plan couvre aussi les erreurs et les données existantes concernées. Signale les décisions encore ouvertes. Présente le plan dans la session et respecte le périmètre autorisé avant d’entamer l’exécution. Une fois celle-ci autorisée, réalise et vérifie une étape à la fois dans cette même session.
```

### ask-sp-test-driven-development

```markdown
---
name: ask-sp-test-driven-development
description: Guider par un test observable une modification de comportement ou une correction qui nécessite une protection contre la régression.
---
# Piloter le changement par un test

Choisis un exemple concret du comportement attendu et écris le plus petit test pertinent selon les conventions locales. Établis le résultat attendu indépendamment du code testé. Lance le test et vérifie qu’il échoue pour la raison attendue. Si le test passe déjà ou échoue à cause de la fixture, corrige l’exemple avant de modifier le comportement.

Applique la modification minimale et relance le test. Une fois le test vert, améliore la lisibilité si nécessaire et relance les contrôles voisins. Préserve les assertions existantes. Si la reproduction exige une ressource indisponible ou une autorisation supplémentaire, signale la limite et indique quelle preuve reste à obtenir.
```

### ask-sp-systematic-debugging

```markdown
---
name: ask-sp-systematic-debugging
description: Rechercher la cause d’un défaut non évident, intermittent ou dont une première explication reste incertaine.
---
# Isoler la cause

Décris le résultat attendu et le résultat observé. Reproduis le défaut sur le plus petit cas local autorisé. Utilise des données autorisées et limite les traces à l’observation nécessaire. Compare une entrée qui réussit et une entrée qui échoue. Remonte les transformations ou les changements d’état jusqu’au premier écart observable.

Formule une hypothèse et la prédiction qui permettrait de la réfuter. Fais varier un seul facteur, note le résultat, puis révise l’hypothèse si nécessaire. Si la cause est confirmée, prépare un test de régression, éventuellement avec ask-sp-test-driven-development. Corrige la cause et vérifie le cas initial ainsi qu’un cas voisin. Si le défaut reste intermittent, rapporte les conditions observées et le degré d’incertitude.
```

### ask-sp-verification-before-completion

```markdown
---
name: ask-sp-verification-before-completion
description: Vérifier une affirmation de réussite portant sur plusieurs comportements, un correctif délicat ou un résultat encore incertain.
---
# Étayer le résultat annoncé

Associe à chaque résultat annoncé une observation qui pourrait le contredire. Choisis les contrôles pertinents, exécute-les sur l’état final autorisé et lis leur sortie complète, y compris le code de retour et les cas ignorés.

Compare le résultat obtenu aux critères demandés. Pour une correction, revérifie le cas qui échouait. Pour une opération réversible, compare aussi l’état final à l’état initial attendu. Rapporte la commande ou l’observation, le résultat et les limites. Si un contrôle nécessaire manque ou échoue, indique précisément quelle conclusion reste ouverte.
```

### activation.md

```markdown
Pour une question simple, réponds directement. Pour une question fermée, une réponse courte suffit. Pour une micro-correction, applique le changement et vérifie son effet.

Charge uniquement le skill pertinent. Utilise ask-sp-brainstorming pour un besoin ambigu ou une décision structurante, ask-sp-writing-plans pour une réalisation complexe après validation de la conception, ask-sp-systematic-debugging pour un défaut non évident et ask-sp-test-driven-development pour un changement de comportement qui mérite un test de régression. Utilise ask-sp-verification-before-completion si la réussite demande plusieurs preuves ou reste incertaine.

Respecte une demande explicite de skill ou de travail sans méthode. Les permissions, accords requis et vérifications du projet continuent de s’appliquer.
```

## Contrat proposé pour pack.json

Empreintes calculées directement sur les six blocs proposés ci-dessus. Le fragment contient 101 mots délimités par des espaces et 815 octets UTF-8. Le nombre de tokens dépendra du modèle. Les empreintes des sources amont figurent en annexe.

Descripteur proposé pour validation, représenté ici comme donnée de revue.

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
    "sha256": "f00f4f43f4b34edebc02fc2139f38e3326733482e1e0a828175850bb51ceed28"
  },
  "resources": [
    {
      "kind": "skill",
      "id": "ask-sp-brainstorming",
      "files": [
        {
          "source": "skills/ask-sp-brainstorming/SKILL.md",
          "relativePath": "SKILL.md",
          "sha256": "b2e6c59a6e7be2d5c5eec5522774c6263576c03a9ed458090f118e9f5b8aee3b"
        }
      ]
    },
    {
      "kind": "skill",
      "id": "ask-sp-writing-plans",
      "files": [
        {
          "source": "skills/ask-sp-writing-plans/SKILL.md",
          "relativePath": "SKILL.md",
          "sha256": "2fe57ac24af96544f5cee60b1acfaafd4936e0ad332710d4e2430c37c7588ea7"
        }
      ]
    },
    {
      "kind": "skill",
      "id": "ask-sp-test-driven-development",
      "files": [
        {
          "source": "skills/ask-sp-test-driven-development/SKILL.md",
          "relativePath": "SKILL.md",
          "sha256": "648739733e860c5981deb07dd3bf1790ccaabac61d82243ed0209507d4788733"
        }
      ]
    },
    {
      "kind": "skill",
      "id": "ask-sp-systematic-debugging",
      "files": [
        {
          "source": "skills/ask-sp-systematic-debugging/SKILL.md",
          "relativePath": "SKILL.md",
          "sha256": "e72c250560c11445ec0316d7210111a010f71a44d5d3520145b670bac8fe8a61"
        }
      ]
    },
    {
      "kind": "skill",
      "id": "ask-sp-verification-before-completion",
      "files": [
        {
          "source": "skills/ask-sp-verification-before-completion/SKILL.md",
          "relativePath": "SKILL.md",
          "sha256": "cbf9b898e178cba7ef662be2d22530158a01459c6774c8bf2409a9ced070a1c6"
        }
      ]
    }
  ],
  "notices": [
    {
      "source": "LICENSE",
      "sha256": "a37e0e9697144819e1d965176ac4ae5bc3fa02d11e7812036bbcadf6dafe2400"
    }
  ]
}
```

| Champ | Valeur ou règle |
|---|---|
| format, id, version, label | Entier 1, identifiant `superpowers`, version locale proposée `1.0.0`, nom public « Superpowers — édition Starter Kit mono-agent ». `none` est réservé au Core |
| upstream | Objet fermé avec `repository`, `revision` (40 hex), `release`, `license`. Provenance de lecture seule |
| activation | Facultatif. Objet fermé `{source, sha256}` pour le fragment. Les octets approuvés sont incorporés au fichier ou au bloc selon sa convention de fin de ligne |
| resources | Tableau des cinq entrées de l’inventaire. Chacune contient `kind: "skill"`, `id`, `files`. Pour chacune, un fichier avec `source: "skills/<id>/SKILL.md"`, `relativePath: "SKILL.md"` et `sha256` des octets adaptés |
| notices | Une entrée `{source: "LICENSE", sha256}`. Copier les octets de la notice approuvée dans la destination légale dérivée |

Proposition de racine de confiance : une liste locale des descripteurs approuvés et de leurs empreintes dans les données du kit. Vérifier le descripteur avant ses fichiers. Un répertoire ajouté à côté d’un pack ou un descripteur et des ressources réécrits ensemble ne suffisent pas à inscrire une méthode. Le pack fictif utilise une copie isolée du catalogue de test, avec la même validation. Un clone entièrement compromis sort de cette garantie.

Objets à clés fermées, SHA-256 de 64 caractères hexadécimaux minuscules, identifiants ASCII minuscules séparés par des tirets (1 à 64 caractères, sans tiret terminal, initial ou doublé). Vérifier l’unicité des ids, des sources et des destinations, y compris les alias de casse. Rejeter chemins absolus, traversées, antislashs, composants ambigus ou réservés, liens et fichiers spéciaux. Lire sans exécuter, vérifier les parents et les tailles avant allocation. Examiner le frontmatter restreint produit par le kit (nom égal au dossier et description de 1 à 1 024 caractères) et les références lors de la revue. Rejeter les types inconnus. Seuls les textes passifs explicitement inventoriés sont déployables.

Bornes proposées par le brief : 1 Mio/fichier, 4 Mio au total, 128 fichiers déclarés (fragment et notices inclus), 64 Kio pour le manifeste v3. Elles bornent les lectures et le coût des revalidations. Tester limite exacte et premier dépassement, y compris sur les sommes et le nombre de fichiers. Conserver 4 Kio pour les manifestes historiques.

## Manifeste et cycle de vie proposés

Le format 3 enregistre `format`, `kitVersion`, `state: "installed"`, `method`, `resources` et `createdDirectories`. Pour `none`, enregistrer uniquement l’identifiant de méthode. Pour un pack, enregistrer aussi version locale, provenance épinglée et empreinte du descripteur. Inventorier le fichier ou le bloc AGENTS.md avec son mode, son empreinte et, pour le bloc, `eol` et `separator` (y compris `after-CR`). Ajouter les fichiers de skills et notices avec leur type, leur chemin dérivé et leur empreinte. Conserver uniquement les répertoires effectivement créés. Avant toute mutation, reconstruire l’inventaire permis depuis la référence de confiance et exiger concordance exacte. Pour les répertoires partagés, contrôler le sous-ensemble légal et sa cohérence hiérarchique. Le manifeste local seul ne prouve pas la propriété contre une falsification cohérente par un processus de mêmes droits.

Le code actuel reconnaît le format 1 par un enregistrement historique et le format 2 à partir du template et de la version du kit courants. Avant de changer le rendu, figer depuis le commit du lot 02 les octets de référence du fichier entier et des cinq variantes de bloc (LF/CRLF avec et sans séparateur, LF après CR isolé), ainsi que leurs manifestes exacts. Utiliser des fixtures indépendantes pour les tests. Pour ces installations, `doctor`, `init` idempotent et retrait réutilisent l’ancien format sans migration.

Sur cible neuve, méthode implicite `none`. Sur installation intacte, conserver la méthode si omise, accepter la même sans écriture et refuser le changement en place. `catalog` lit uniquement le catalogue de production, sans cible. Maintenir les codes 0 (succès ou annulation), 1 (état bloqué ou échec), 2 (syntaxe). Avant accord, montrer choix, provenance, limites, actions et diff exact de la partie gérée. Le refus du bloc annule le plan entier.

Prendre un instantané des sources, fichiers et parents concernés. Bloquer les collisions même sur un dossier de skill vide ou des octets identiques. Réutiliser réservation exclusive du dossier privé à l’installation et verrou au retrait. Revalider après l’aperçu et aux frontières de mutation, créer exclusivement, publier le manifeste en dernier à l’installation. Avant retrait, vérifier tout l’inventaire et l’absence d’entrées étrangères dans les dossiers gérés. Préserver les voisins personnels sous les parents partagés. Retirer les seuls répertoires créés et vides, du plus profond à la racine. Après interruption, conserver verrou, temporaires et originaux, diagnostiquer et documenter la récupération manuelle à partir d’une copie. Les mutations multi-fichiers peuvent rester partielles.

## Incréments 03B proposés à validation

1. Figer les fixtures historiques, vérifier les trois commandes sur le format 1 et tous les rendus format 2 (A01–A16, B01–B20, C16).
2. Intégrer les textes approuvés, notices, descripteur et empreintes. Valider le catalogue et son affichage local, tester les altérations, types et limites (C01, C11, C13, C18, C20).
3. Introduire la sélection et le format 3. Étendre le plan et le cycle fichier/bloc avec un pack de fixture à un skill et sans activation, puis le pack retenu. Vérifier le refus sans écriture, les deux projets pilotes, le retrait et la conservation des fichiers personnels (C02–C10, C12, C17).
4. Injecter des mutations de sources/cibles et des interruptions au milieu du deuxième skill à l’installation et au retrait. Contrôler l’intégralité de l’état préservé, les permissions, les répertoires, les processus concurrents et les appels réseau avec strace. Relancer la non-régression et documenter la récupération (C14, C15, C19, C23).
5. Après accord distinct sur les moyens, appliquer le protocole OpenCode (C21–C22), consigner les preuves, puis actualiser le guide avec les commandes et limites réellement vérifiées. [Protocole de recette](../../../docs/RECETTE-LOT-03.md)

## Décisions encore ouvertes

- Valider les cinq textes adaptés, les renvois et les exclusions (bootstrap, hooks, scripts, worktrees, actions Git et revue automatisée). L’intégrité des octets ne prouve pas la sûreté du texte.
- Valider le contrat, la propriété des répertoires et les limites de récupération. Un remplacement d’un fichier par des octets identiques peut rester indétectable.
- Figer séparément version OpenCode, modèle OpenAI, permissions, preuve de chargement disponible et budget. Le comportement, la compatibilité et les coûts restent à mesurer.

## Empreintes des sources et dépendances repérées

SHA-256 des octets bruts, avant adaptation. Reproduction sur le clone nu de cette révision avec `git cat-file blob '22f0b463e7a5e579904dd6211a520321035526f7:chemin'` puis `sha256sum` sur la sortie. Les fichiers auxiliaires inventoriés ci-dessous sont exclus du pack distribué.

| Chemin amont | SHA-256 |
|---|---|
| `.opencode/INSTALL.md` | `15a91f33314d5a156ed6b8fa9e243bfe85e6e9e4e60238f6e9b0e06b17640d2e` |
| `.opencode/plugins/superpowers.js` | `e0a696ca06f0b05f9e76734ea302f0796fe747d6a79fe4910e34462822723043` |
| `LICENSE` | `a37e0e9697144819e1d965176ac4ae5bc3fa02d11e7812036bbcadf6dafe2400` |
| `docs/README.opencode.md` | `7ce149e5b91bf7f55bab76732c0e054c0b7ff29dc2865b3a59a10085c793e5ae` |
| `hooks/session-start` | `38fdeed045b28b62034a809e45602e33358573acbc23c83787d76d449cb89902` |
| `skills/brainstorming/SKILL.md` | `2c9ca71f94886f9ca9f4aef055f7cafb3e1a9bdf3aeebf8f4cb547c69405d207` |
| `skills/brainstorming/builder-check-prompt.md` | `36d51a4723d6f0a3ce5811a0ea3b3a8424f07533947e1355f5d8cb8cce40c55e` |
| `skills/brainstorming/scripts/frame-template.html` | `6a8a4e58bd6a44b904e2e3c57de774481d909204597e1498de53f1b2fecc4c4e` |
| `skills/brainstorming/scripts/helper.js` | `43c6d69954a46ec34a2a262bcc62a9a7e83e839c739f199cb72646d397c686e3` |
| `skills/brainstorming/scripts/server.cjs` | `763abf96510e0b892a1141397b31aa82ef900cf87ed34dde94bc8782baf4a7ca` |
| `skills/brainstorming/scripts/start-server.sh` | `314dd68dc00e8dd94c7491aca8a5f004c7fddffc161e2b07482f29f48d13659a` |
| `skills/brainstorming/scripts/stop-server.sh` | `0b5ccbbd57f62d3ed88993f7940b5ee0e5c0fc9b21c550c623da4f6292e47daf` |
| `skills/brainstorming/visual-companion.md` | `6ffcb038b53254bd31debaa15e12dcd4ff24bd63d690e0b644ac6396701cf2e2` |
| `skills/diagnosing-superpowers/SKILL.md` | `3143de8695c5a2d63e8b1675f33837578076f464deb127c2ebdd0b46fceef886` |
| `skills/executing-plans/SKILL.md` | `deaf176fa179827e80f2ea3101db3ea90fdf562ebef340eba761e4687940f5f5` |
| `skills/executing-plans/scripts/task-done` | `ac0b5ebafc7d471507b7e94d88da77a11f187ba277c8d48fefaf8ff3e4fee50e` |
| `skills/executing-plans/scripts/task-start` | `4ae7ce3b6777c3240af786197836a6b4bbf3b0ee831c25f147c149ea8db54a21` |
| `skills/finishing-a-development-branch/SKILL.md` | `8db5a922b242dd4e1bf824cb91c13b3e8d8e8a86d6ceaf7f0774eb9cce909d65` |
| `skills/requesting-code-review/SKILL.md` | `2180e14a448e9410bec88e6646a2d1f0ce7fdd58de27388c1e052e929679d2bc` |
| `skills/requesting-code-review/code-reviewer.md` | `82e370be6b3447523816286195571e4216ba56ba1ad6ad0e87862294c4c78dcb` |
| `skills/subagent-driven-development/SKILL.md` | `1baf70e307bde682c462513c86116333f1f066168c6710f45145bf5f0b00828d` |
| `skills/subagent-driven-development/scripts/review-package` | `aed7c6e09fc660417d28898ed975e84651cb9f18f4675141cd475edfb7037f3d` |
| `skills/subagent-driven-development/scripts/sdd-repo` | `6f8256a776968d394bae679572e41ce572fd45c72074b98f9a8eb8b4f160e06f` |
| `skills/subagent-driven-development/scripts/sdd-workspace` | `de3af5252fa595fc2000ba05cf69e06187d5c8aae9d283cced4c167ad1813061` |
| `skills/subagent-driven-development/scripts/task-brief` | `0f244a12e146393c552ba62069d3eedcc85cb3f76de67b01f4e11219e5ebbcd8` |
| `skills/systematic-debugging/SKILL.md` | `51c6435d98c83c42c96ba7c35725a0b2c376cd487fb1a4e6bd0ddbe7e33ef202` |
| `skills/systematic-debugging/condition-based-waiting-example.ts` | `40ae5ebe497fdf310200e43fe986552546d0a22837c0d39e855db1cfd33eb88e` |
| `skills/systematic-debugging/condition-based-waiting.md` | `e89fec8400d6cd50f43407cec9fab50976ba4d55d0ec2eb51c0bd68036b54c26` |
| `skills/systematic-debugging/defense-in-depth.md` | `1e175fb86fc357e58c6aebf5441e481e1b7868b4380c0456b63a17eefbd18ba7` |
| `skills/systematic-debugging/find-polluter.sh` | `dd7b8f13c4cc2a24b33ff87b18da9248f3e1c80a085c3316224f69ff0fa5c43c` |
| `skills/systematic-debugging/root-cause-tracing.md` | `75b933b6a8c40bdb2031b10f21654395b56ec6ab6bc7b018c18d3fe57aeb7fb8` |
| `skills/test-driven-development/SKILL.md` | `64b03fce4aee5a97a93160cea8111f3ba13a17b7c001db4bd5836d67fd10705d` |
| `skills/test-driven-development/writing-good-tests.md` | `51471c853306ff92ca8bb41dcaea05f31c0e46b03651f8f3c99754b7172f4ae1` |
| `skills/using-git-worktrees/SKILL.md` | `8cfb86f121269e8f7f12361e6795c4f6738828340e28964c9229d365666c9edd` |
| `skills/using-superpowers/SKILL.md` | `82c5c8866ad7f5dd4440ce66bd7806ba48a2f13771beae5cf112e53f08fe36ba` |
| `skills/using-superpowers/references/codex-tools.md` | `1a38ad9b188c393052f58d95657a1c35ea6aafc8b5a27f198f3922912f70bbe7` |
| `skills/verification-before-completion/SKILL.md` | `2befe7fc55bcadaa3d97dd9e8efeb633d2561c0ebe74c5a8b17c4d9e7e4520b3` |
| `skills/writing-plans/SKILL.md` | `a6c67c1900064347c2a329990dd3c555657c51c3ec53b259a08aa01a2c26139a` |
| `skills/writing-skills/SKILL.md` | `8cb3ac68c6d8c4bb46886b998b09af7989643cab8bd0e46ee86dd62e64546bbe` |

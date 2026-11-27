# 03B.2 — Intégration au Core et manifeste v3

Revue du 27 novembre 2026. Branche `main`, HEAD de départ `74477b1608e1959fb115d6a7dfda70a54b154386`, arbre initial propre et aligné sur `origin/main` d’après les références locales. Le catalogue de production propose uniquement `none`. Les parcours natifs ci-dessous utilisent le vrai CLI dans des distributions temporaires. La qualification `2.0.7` inscrite dans ces copies est une donnée synthétique.

## Démonstration

Sur une cible temporaire vide, les commandes suivantes ont été exécutées avec Node 22.20.0. Le chemin est abrégé en `$cible`.

```console
$ node src/cli.ts catalog
none — Core seul (par défaut)
$ node src/cli.ts init --target "$cible" --method superpowers --dry-run
Opération refusée. Méthode inconnue ou non approuvée.
$ node src/cli.ts init --target "$cible" --method none --dry-run
$ node src/cli.ts init --target "$cible" --method none
$ node src/cli.ts doctor --target "$cible"
Cible "$cible" — AGENTS.md intact (fichier)
Méthode : none (Core seul).
Aucune modification.
$ node src/cli.ts init --target "$cible"
$ node src/cli.ts uninstall --target "$cible" --dry-run
$ node src/cli.ts uninstall --target "$cible"
```

Le refus renvoie 1. Les deux mutations confirmées par `oui`, les aperçus et le second `init` renvoient 0. La cible finale est vide.

Dans une autre copie temporaire, le descripteur officiel a été relié à une approbation de recette épinglée. Après `init --method superpowers --dry-run`, la cible était vide. Après `init --method superpowers` et confirmation, `doctor` indiquait « Référence native présente (gérée). opencode.json — référence exacte observée » et « Chargement non vérifié. Activation non vérifiée. ». Le retrait confirmé a rendu la cible vide. Voici le contenu JSON du manifeste observé, remis en forme pour la lecture.

```json
{
  "format": 3,
  "kitVersion": "0.1.0",
  "state": "installed",
  "mode": "file",
  "method": {
    "id": "superpowers",
    "repository": "https://github.com/obra/superpowers",
    "release": "v7.0.2",
    "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
    "license": "MIT",
    "descriptorSha256": "b000dde6f1ead17db45b57f344dccddda436eca12fed0022dd4cb064818d868d"
  },
  "native": {"choice": "created", "agent": "opencode", "configDialect": "v2"},
  "resources": [
    {
      "path": "AGENTS.md",
      "sha256": "0cfde08e992c7a133d25cfba962893000b67db0dc54138ae87aa300fc1d26255",
      "source": "templates/AGENTS.md"
    },
    {
      "path": "opencode.json",
      "mode": "file",
      "sha256": "976b10b238134b142e030441355b5450261529db093ae4c1c331cec948afd831",
      "source": "catalog/methods/superpowers/descriptor.json"
    }
  ],
  "createdDirectories": [".ai-starter-kit"]
}
```

Sur le projet Spring de recette, une configuration personnelle lisible conduit à un accord `manuel` suivi du `oui` pour le plan. Un refus à l’une des deux invites conserve l’instantané initial. Après acceptation, seul le bloc de `AGENTS.md` figure dans l’inventaire. L’édition ultérieure du JSON par son propriétaire fait passer le diagnostic d’« en attente » à « présente (externe) ». Le retrait restaure les octets du projet autour du bloc et laisse le JSON au propriétaire.

## Fichiers et décisions d’implémentation

| Fichiers | Rôle dans le jalon |
| --- | --- |
| `src/cli.ts` | Option `--method` propre à `init`, aide, double confirmation du raccordement personnel et erreurs système expurgées. |
| `src/catalog.ts` | Réutilise la validation 03B.1. Conserve séparément l’empreinte des octets vérifiés, l’identité du descripteur et des répertoires de distribution, et la version d’hôte éventuellement qualifiée. Une entrée approuvée sans qualification peut servir à reconnaître et retirer une installation historique. Une nouvelle sélection exige la qualification. La liste distribuée reste vide. |
| `src/adapters/opencode/adapter.ts`, `src/adapters/opencode/observe.ts` | Une syntaxe de référence commune au rendu et au diagnostic. Observation des noms locaux, conflits, JSON strict, identités, limites de lecture et consigne de retrait manuel. Aucune valeur personnelle de la configuration dans la sortie. |
| `src/resource.ts`, `src/manifest.ts` | Fichier/bloc, variantes historiques figées, construction et reconnaissance canonique du v3. Le texte expérimental est choisi à la frontière de rendu des instructions pour Superpowers uniquement. Le Core peut posséder une ressource indépendamment d’une méthode. |
| `src/installer.ts`, `src/inspect-file.ts`, `src/paths.ts` | Planification, vérification de l’inventaire, contrôle partagé des fichiers ouverts, revalidation des identités y compris les ancêtres de la cible, réservation et retrait. Le fichier natif géré est créé après les instructions et retiré après prise du verrou, avant le retrait des instructions. |
| `tests/cli.test.mjs`, `tests/catalog.test.mjs` | Assertions v3 pour les installations neuves. L’ancien cas d’usage invalide `init --method superpowers` est remplacé par les usages encore invalides. Une sélection non approuvée par la production est désormais testée comme refus technique sur le vrai CLI. |
| `tests/manifest.test.mjs`, `tests/opencode.test.mjs`, `tests/method.test.mjs` | États historiques, limites et altérations, découverte, vrais cycles avec deux méthodes, accords, traces et pannes. La distribution de recette est copiée dans un répertoire temporaire et ses approbations sont substituées dans cette copie uniquement. Les empreintes et références attendues sont figées dans les tests. |
| `package.json` | La commande de test inclut toutes les suites `tests/*.test.mjs`. Mêmes dépendances et même verrou. |
| `README.md`, `docs/ROADMAP.md`, ce rapport | Parcours utilisateur, périmètre de confiance, notice de récupération et décision attendue. |

Les fichiers de catalogue, audits et fixtures des lots précédents sont conservés. Ni les quinze skills officiels ni leur code n’entrent dans les ressources gérées. La fixture `atelier` utilise le même rendu OpenCode avec un autre paquet et une autre source. Pour un deuxième assistant, il faudrait qualifier sa découverte et sa syntaxe, étendre le contrat fermé du catalogue et sélectionner explicitement son adaptateur à la frontière de planification et de reconnaissance. Ce second assistant reste hors recette.

## Commandes et preuves

Environnement de référence utilisé pour le résultat final : Linux x86_64, Node 22.20.0, dépendances de développement présentes. Cibles et identités de recette temporaires.

| Commande ou observation | Résultat |
| --- | --- |
| `git rev-parse HEAD`, `git status --short --branch` | SHA attendu, état initial propre. Même HEAD à la remise, changements du tableau ci-dessus dans l’arbre de travail, rien d’indexé. |
| `npm run check` avant modification | Le shell utilisait Node 20.19.5. TypeScript passait, le lanceur ne reconnaissait pas les modules TypeScript. Le premier essai sous Node 22 en bac à sable échouait également au lancement des suites. Avec Node 22.20.0 et les sous-processus locaux autorisés, TypeScript et **40/40 tests** passent, aucun ignoré. |
| `node --test --test-name-pattern=A03 tests/cli.test.mjs` avant intégration | L’assertion sur le nouveau format échouait avec la valeur 2. |
| `npm run check` pendant l’intégration | **44/65 réussis, 21 échecs**, sous umask `0002`. Un contrôle trop strict refusait entre autres les fixtures historiques et les fichiers personnels inscriptibles par le groupe. Après correction et conservation des contrôles spécifiques aux sources natives, **65/65 réussis**. |
| Contrôles ciblés C06 et C09 sur le vrai CLI | Les tests ont détecté deux cas corrigés : le retrait après perte de qualification d’une source encore approuvée, et la référence déplacée sous un nom de configuration externe alors que le fichier géré manque. |
| `node tests/opencode.test.mjs` pendant la vérification C13 | La limite de découverte était appliquée, mais deux diagnostics ne localisaient pas le chemin fixe en cause. La sortie désigne désormais ce chemin sans publier le nom ni le contenu d’une entrée personnelle. |
| `env PATH=/home/jayroots/.nvm/versions/node/v22.20.0/bin:/usr/bin:/bin npm_config_offline=true npm run check` final | TypeScript réussi. **70 tests réussis, 0 échec, 0 ignoré, 0 annulé**. Les douze commandes C19 ont été tracées. |
| `strace -ff -qq -e trace=%network,%process` exécuté par C19 | Les 12 invocations couvrent, pour chacun des modes A et C, `catalog`, aperçu d’init, init confirmé, doctor, aperçu du retrait et retrait confirmé. Cache temporaire vide, PATH vide pour le CLI, entrées/sorties sur fichiers. Un seul `execve` de Node par invocation, uniquement des créations de threads Node et sorties admises, zéro appel système réseau et zéro processus enfant observés. Les témoins hors cible sont intacts. |
| `node src/cli.ts --help`, `catalog`, cycles montrés plus haut, `git diff --check` | Démonstrations sur cibles jetables et vérification des blancs. Contrôle complémentaire des nouveaux fichiers avant remise. |

## Recette déterministe

| Critères | Statut | Preuves et portée |
| --- | --- | --- |
| A01–A16 | PASS | Suite historique du vrai CLI, aperçus, consentement, cycle fichier, entrées hostiles, concurrence, interruption, trace et codes de sortie. |
| B01–B20 | PASS | Cycle bloc, permissions, BOM et fins de ligne, octets adjacents, marqueurs, réservations et pannes de publication. |
| C01, C11, C18 | PASS | Catalogue en lecture seule, vrai CLI avec catalogue vide et non vide, racines de confiance distinctes, empreintes et rendus exacts, rejets de données non autorisées. |
| C02, C03, C05, C06 | PASS | Core neuf implicite et explicite, absence de config native en mode C, aperçu et refus, projet React, sélection conservée et changement refusé, idempotence et retrait. |
| C04, C07, C08 | PASS | Projet Spring, permissions et octets personnels, double consentement, quatre emplacements, absence d’adoption, doublons, alias, SHA différent, vieux liens et homonymes. Témoins de skills, configuration globale, copie, cache et artefacts du projet. |
| C09, C10 | PASS | Intégrité de chaque ressource et référence observable, y compris config déplacée ; bloc à séparateurs LF/CRLF, CR isolé, BOM et éditions autour du bloc. |
| C12, C13 | PASS | Refus des inventaires non canoniques et entrées personnelles injectées, chemins liés, FIFO, liens multiples, permissions et plafonds. Limites de 4 et 64 Kio pour le manifeste, 1 Mio pour chaque configuration native, 1 024 noms par répertoire de découverte. |
| C14 | PASS | Plan rendu périmé par une modification du fichier, de la cible, de son parent, d’une source de découverte ou du descripteur. Comprend le remplacement à octets identiques du descripteur et l’édition entre aperçu manuel et confirmation. |
| C15 | PASS | Installations et retraits concurrents avec réservation exclusive. Pannes injectées avant/après réservation, écriture et publication du bloc, création/remplissage du JSON et du manifeste, retrait des ressources, verrou et dossier. États partiels bloqués au diagnostic et à la reprise automatique. Portée limitée aux entrelacements exercés. |
| C16 | PASS | Format 1 et six états du format 2 issus des fixtures figées : fichier, blocs LF/CRLF avec/sans séparateur, LF après CR. Idempotence, diagnostic, intégrité et retrait sans migration. |
| C17 | PASS | Cycle complet de la méthode fictive `atelier` sur le même dialecte avec paquet, source et commit distincts. |
| C19, C20 | PASS | Traces de processus et réseau ci-dessus, aide et codes 0/1/2, absence des valeurs personnelles témoins dans les sorties. |
| C23 | PASS | TypeScript strict et suite déterministe complète ; aucun ajout de dépendance d’exécution. |
| C21, C22 | NON EXÉCUTÉ | Zéro session OpenCode, résolution de paquet, chargement de plugin ou appel modèle. Version réelle, comportement, coûts et tokens : N/D. Jalon 03B.3. |

## Limites et décision humaine

- **Propriété.** Le manifeste local ne porte pas de signature. Le retrait exige une représentation recalculée depuis la distribution et l’intégrité des ressources. Un état entièrement reconstruit ou copié à l’identique, y compris un choix `created` cohérent avec des octets personnels identiques, est indiscernable d’une vraie installation. Une future révision de catalogue doit conserver les références nécessaires au retrait des versions déjà déployées.
- **Concurrence.** La création exclusive protège un nom encore libre. Une séquence de vérification, déplacement ou suppression par chemin laisse une fenêtre face à un autre processus doté des mêmes droits. Les tests valident des interruptions de processus et les courses exercées entre CLI. Il n’y a ni transaction multifichier ni garantie de durabilité après une panne électrique. L’arbitrage est d’accepter un checkout privé au repos pour ce pilote ou d’exiger une isolation OS plus forte avant usage partagé.
- **Récupération.** Après un incident, garder l’hôte arrêté, lancer `doctor`, inspecter la réservation ou le verrou et les éventuels temporaires. Un JSON natif même partiel peut être présent avant le manifeste. Le propriétaire décide de la récupération à partir des octets et des permissions vérifiés. [Procédure de reprise](../README.md#interruption-et-reprise-manuelle)
- **Visibilité.** Le diagnostic inspecte les emplacements de projet connus et les noms de découverte immédiats. JSONC avec commentaires, substitutions et sources en concurrence suspendent le nouveau raccordement. Les parents, les sources globales, les surcharges, l’état d’un service et le code réellement exécuté relèvent de contrôles distincts. La recette est limitée au système Linux utilisé ; les ACL, attributs étendus et autres plateformes restent hors preuve.
- **Décision attendue.** Examiner l’architecture, les choix de propriété et ces limites, puis valider ou amender le 03B.2. L’inscription de Superpowers en production exige une décision distincte. Un éventuel 03B.3 demandera une autorisation explicite portant sur le binaire, la résolution, le réseau et le confinement, puis une autorisation modèle et budget. Aucun commit, push ou PR pour cette remise.

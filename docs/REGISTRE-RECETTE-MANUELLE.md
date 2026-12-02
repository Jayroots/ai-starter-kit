# Registre de recette manuelle

Les noms du projet pilote, les chemins locaux et certains identifiants de modèles et de sessions ont été anonymisés dans les comptes rendus. Les versions des outils, mesures, incidents et verdicts sont ceux des essais.

## Correctif A — recette Linux validée le 29 novembre 2026

Le développeur a ouvert un nouveau terminal indépendant avec Node 20.19.5 actif. La commande résout vers `~/.local/bin/ai-kit`. Depuis son projet, il a lancé `ai-kit toolbox` sans changer de version via nvm ni fournir `--target`. L’annulation a laissé le projet intact. Après exécution, `node -v` indiquait toujours 20.19.5. Le développeur confirme également le fonctionnement de `ai-kit doctor` et de `ai-kit --help`.

Lors du test isolé complémentaire, le CLI utilisait Node 22.20.0 et son processus enfant lancé par la commande `node` utilisait 20.19.5. La qualification porte sur Linux. La borne déclarée 22.18.0, macOS et Windows restent non qualifiés.

## Projet pilote — première recette V1 Preview, 28 novembre 2026

Sur le kit `06f8158`, la toolbox a appliqué le Core après confirmation. Sous OpenCode 2.4.1, le bootstrap a abouti avec `--standalone` et une nouvelle session a lu le contexte. La recette Memory reste partielle après épuisement du quota. Le développeur confirme le retrait du Core. Les sorties finales de contrôle et une mesure comparable du gain de temps ou de tokens restent à recueillir. [Bilan détaillé](recette-v1-preview-projet-pilote.md) · [52 observations et critères de clôture](backlog-correctifs-v1-preview.md)

## Projet pilote, 27 et 28 novembre 2026 — recette terminée

Les deux essais partent de `51bd77c` sur le même site React 18 / Vite 5 (React Router, JSX, CSS, Lottie), sous Pop!_OS, Node 22.20.0 via NVM, OpenCode 2.4.1 et DeepSeek V4.1 Flash Free. La demande portait sur une page d’accueil ludique pour un jeune public. Les constats ci-dessous proviennent de la recette transmise par le développeur.

- **Core seul**, branche `test/ai-starter-kit`, refonte `7e67b2e`. Installation et doctor réussis, code React préservé à l’installation. La réponse du modèle corrobore la lecture des instructions. La conception « Les Terres de Minuit » a abouti à une refonte appréciée et compilée. L’assistant a annoncé des contrôles visuels sur trois tailles d’écran. Après une erreur d’identifiants de l’outil image, il a substitué des SVG sans accord explicite. Les effets sur les autres pages, certaines interactions et l’accessibilité restent à vérifier. Des erreurs de lint préexistantes ont été signalées. Arbre propre constaté après retrait du Core.
- **Core + Superpowers officiel**, branche `test/superpowers`, commit intermédiaire `9fecebe`, distribution expérimentale Superpowers v7.0.2 (`22f0b463e7a5e579904dd6211a520321035526f7`). Le refus initial en 775 a disparu après passage manuel à 755. Installation et doctor réussis. Trois fichiers créés, dont la référence du plugin épinglé dans `opencode.json`. Les quinze skills restent fournis par le plugin. Le modèle signale un préambule Superpowers. L’activation effective des skills reste à confirmer. Davantage de questions de personnalisation ont conduit à une île flottante interactive avec passage secret et compteur de cœurs. Le développeur a relevé davantage de questions ouvertes sans juger le brainstorming plus pertinent. Compilation réussie en 3,11 s. Le quota a interrompu la recette avant les contrôles finaux. Même message avec MiMo V2.6 Flash Free. Après réinitialisation du quota, un prompt court a permis de reprendre avec MiMo dans la même session. Les contrôles sous Chrome headless sur trois résolutions ont conduit à des corrections visuelles. La non-régression visuelle de la page Passions a été vérifiée. Selon l’assistant, le lint est propre sur les fichiers concernés. Les essais réels des interactions et les contrôles d’accessibilité restent partiels.
- **Environnement.** Dans un nouveau terminal, OpenCode était indisponible avant activation de Node 22 via NVM. Cet incident relevait de l’environnement du shell.

### Mesures et limites

Lors du premier relevé Core, environ 7 800 tokens étaient affichés en session (nature exacte inconnue). Le relevé projet indiquait 3 sessions, 3 prompts, 10 étapes, 115 400 tokens cumulés et 100 % de réussite des appels d’outils. Sur l’essai A, les variations observées étaient d’environ +124 700 tokens en conception et +3,06 millions pendant l’implémentation terminée.

| Essai B, relevés successifs de `opencode stats --project .` | Tokens cumulés arrondis | Étapes cumulées |
|---|---:|---:|
| Départ | 3,3 M | 73 |
| Vérification initiale | 3,3 M | 74 |
| Premier échange de conception | 3,4 M | 77 |
| Avant validation artistique | 3,7 M | 84 |
| Interruption | 4,3 M | 96 |

L’essai B ajoute environ 400 000 tokens jusqu’à la validation artistique et un million jusqu’à l’interruption, pour 23 étapes supplémentaires. L’hypothèse d’une conception plus coûteuse mérite une comparaison à tâche et qualité comparables. Les échanges, les directions artistiques et l’avancement diffèrent. Les compteurs cumulés et arrondis peuvent inclure le cache. Entrée, sortie, raisonnement, contexte instantané, coût et quota ne sont pas isolés. Les deux essais ont consommé le quota. La cause précise de son épuisement reste inconnue.

### Bilan final

| Consommation approximative | Core seul (A) | Core + Superpowers (B) |
|---|---:|---:|
| Conception | 125 000 tokens | 400 000 tokens |
| Ensemble de la refonte | 3,18 M tokens | 4 M tokens |

Au dernier relevé, OpenCode comptait pour le projet 4 sessions, 17 prompts, 129 étapes et 7,3 millions de tokens, avec 100 % de succès technique des outils. Les totaux par essai sont estimés à partir de compteurs cumulés et arrondis. La consommation facturée peut différer. L’écart total observé (+26 % pour B) ne peut être attribué à Superpowers compte tenu du changement de modèle, des directions artistiques différentes, de l’absence de mesure contrôlée et de l’incertitude sur les skills activés.

Le développeur préfère la refonte A pour son harmonie avec l’identité du site et a perçu son exécution comme plus courte. Sur le projet pilote, le Core seul constitue un socle pertinent. La démarche plus approfondie de B ne garantit pas un résultat préféré. La méthode externe reste optionnelle, la maîtrise du contexte et des tokens prioritaire. La reprise justifie de privilégier les capacités natives de l’assistant. Aucun troisième POC sur le projet pilote n’est nécessaire à ce stade.

### Retrait final du POC B

Le dry-run a identifié `AGENTS.md`, la référence native gérée dans `opencode.json`, `.ai-starter-kit/manifest.json` et le verrou temporaire de retrait. Après désinstallation, le diagnostic a affiché :

```text
Cible "<projet-pilote>" — non installé
Méthode : none (Core seul).
Aucune modification.
```

La sortie vide de `git status --short` confirme un arbre propre. Le retrait a réussi et le projet hôte a été préservé. Le contrôle portait sur la référence projet. La présence éventuelle de caches globaux du plugin reste inconnue.

### Permissions Linux

Sur une cible temporaire vide, le dry-run Core seul accepte 755 et 775. Avec une distribution de recette approuvant le raccordement OpenCode, 755 passe et 775 refuse dès l’observation de la racine, avant toute écriture. Le contrôle de répertoire OpenCode examine le masque octal 7022, dont le bit 0020 autorise l’écriture par le groupe. Le Core applique à la racine le masque 7002. Le diagnostic natif indique désormais le mode, le lieu et le droit en cause.

Un groupe privé à un seul membre et un groupe partagé peuvent afficher le même mode. Dans le second cas, un autre membre ayant accès au répertoire peut remplacer une entrée de configuration chargée par l’hôte. Le mode seul ne renseigne pas sur les membres effectifs. Un éventuel assouplissement demanderait une décision séparée sur les usages partagés acceptables. Aucune permission n’est modifiée par le kit.

## Améliorations et décisions

La priorité décrit l’ordre de travail proposé. Un tiret dans la colonne lot indique une attribution ouverte. Les statuts « réalisé » ci-dessous portent sur le périmètre implémenté du 03C, soumis à revue humaine.

| ID | Problème observé ou question ouverte | Amélioration envisagée | Priorité | Statut | Lot |
|---|---|---|---|---|---|
| DX01 | Chemin du CLI long et fonction Bash temporaire perdue entre terminaux | Commande locale ai-kit | Haute | réalisé | 03C |
| DX02 / DX09 | Dry-run verbeux, notamment le JSON du manifeste | Synthèse par défaut, détail avec --verbose et avertissements de sécurité visibles | Haute | réalisé | 03C |
| DX03 | Choix de méthode peu visible | Onboarding court | Moyenne | planifié | 06A |
| DX04 | Doute sur le répertoire de lancement | Indiquer la prochaine action et la commande si l’hôte est connu | Haute | réalisé | 03C |
| DX05 | Distribution expérimentale préparée à la main | Simplifier l’essai d’une méthode | Moyenne | à étudier | — |
| DX06 | Versions OpenCode de recette différentes | Rendre les écarts de qualification visibles | Moyenne | à étudier | — |
| DX07 | Refus rencontrés difficiles à interpréter | Préciser le refus 775 et orienter vers le catalogue | Haute | réalisé | 03C |
| DX08 | Doute sur les permissions Linux courantes | Comparer les modes 755 et 775 | Haute | réalisé | 03C |
| CTX01 | Risque de lire de gros assets ou du base64 | Cibler les lectures du Core | Haute | réalisé | 03C |
| CTX02 | Contexte ajouté par le kit inconnu | Mesurer avec et sans kit | Haute | à étudier | 05B |
| CTX03 | Données natives sous-exploitées | Examiner les métriques OpenCode | Haute | planifié | 05B |
| CTX04 | Effet des consignes d’économie inconnu | Expérimenter des consignes courtes | Moyenne | à étudier | — |
| CTX05 | Saturation difficile à anticiper | Étudier des alertes configurables | Basse | à étudier | — |
| CTX06 | Leviers d’optimisation inconnus | Tirer des recommandations des mesures | Moyenne | à étudier | — |
| CTX07 | Tâches et qualité différentes | Comparer modèles et méthodes à résultat équivalent | Moyenne | à étudier | — |
| CTX08 | Forte consommation en conception | Examiner les phases sans édition | Haute | à étudier | 05B |
| CTX09 | Compteurs cumulés par projet | Isoler la tâche ou la phase sans appel IA supplémentaire | Haute | à étudier | 05B |
| CTX10 | Opérations coûteuses difficiles à isoler | Identifier les opérations mesurables | Moyenne | à étudier | 05B |
| CTX11 | Entrée, cache et sortie confondus | Vérifier la ventilation disponible | Haute | à étudier | 05B |
| CTX12 | Seuils pertinents inconnus | Étudier les budgets par tâche | Basse | reporté | — |
| CTX13 | Compteurs arrondis | Rechercher les données brutes | Haute | à étudier | 05B |
| CTX14 | Quota fournisseur peu visible | Examiner les données exposées | Moyenne | à étudier | — |
| CTX15 | Reprise après interruption difficile | Résumé compact de la tâche | Moyenne | à étudier | — |
| CTX16 | Coût d’une démarche formelle sur petite tâche | Adapter sa profondeur | Moyenne | à étudier | — |
| CTX17 | Changement de modèle en cours de tâche | Reprise native avec un prompt court, suffisante sur le projet pilote | Moyenne | observé | — |
| METH01 | Démarche parfois disproportionnée | Évaluer la proportionnalité | Moyenne | à étudier | — |
| METH02 | Préférence explicite sans méthode | Tester le respect de ce choix | Haute | à étudier | — |
| METH03 | Brainstorming natif déjà pertinent | Évaluer ses capacités | Moyenne | à étudier | — |
| METH04 | Valeur ajoutée globale incertaine | Comparaison sur le projet pilote terminée, valeur propre des skills à mesurer (METH07) | Haute | clos sur le projet pilote | — |
| METH05 | Personnalisation intéressante | Examiner les skills de brainstorming existants | Basse | à étudier | — |
| METH06 | Règles Core et bootstrap potentiellement en tension | Examiner leur cohérence en session | Moyenne | à étudier | — |
| CORE01 | Substitution SVG sans accord | Demander accord pour un changement substantiel | Haute | réalisé | 03C |
| CORE02 | Modifications partagées pendant la refonte | Vérifier les effets indirects des changements globaux (page Passions sur le projet pilote) | Haute | réalisé | 03C |
| CORE03 | Préférence liée à l’identité du site | Préserver les conventions et l’identité du projet | — | observé | — |
| METH07 | Activation effective incertaine | Identifier les skills appelés avant de mesurer leur apport | — | à étudier | — |
| QUAL01 | Défauts visibles dans le navigateur | Encourager les contrôles visuels réels sur plusieurs résolutions | — | observé | — |
| QUAL02 | Couverture des interactions partielle | Distinguer les interactions exercées dans le navigateur de celles examinées par lecture du code | — | observé | — |
| QUAL04 | Erreurs de lint préexistantes signalées | Distinguer les erreurs antérieures de celles introduites par la refonte | — | observé | — |
| SEC01 | Blocage de l’écriture groupe même sur projet privé | Évaluer séparément un assouplissement | Moyenne | à étudier | — |
| TOOL01 | Échec image et disponibilité variable des outils | Rendre les diagnostics actionnables | Moyenne | à étudier | — |

**Décisions validées.** Production limitée au Core seul. Superpowers v7.0.2 reste expérimental. La qualification native antérieure portait sur OpenCode 2.4.2. Le suivi 03B.3c se poursuit en parallèle. La campagne comparative de 36 sessions est reportée. La roadmap porte l’ordre des prochains lots. La proposition initiale de référencer ce registre dans les instructions des contributeurs reste ouverte.

**Références.** [Protocole du lot 03](RECETTE-LOT-03.md) · [Core et manifeste v3](REVUE-LOT-03B.2.md) · [Pilote natif](REVUE-LOT-03B.3a.md) · [Pilote comportemental et limites de C21](REVUE-LOT-03B.3b.md) · [Roadmap](ROADMAP.md)

## Recettes du lot 05A

| Lot | Recette attendue | État du registre |
|---|---|---|
| 05A.1 — POC technique | Cartographie AST et cycle de vie local | Clos avec réserves le 27 novembre 2026. Résultats validés sur React/Vite et Java/Spring Boot. NO-GO définitif pour l’installation native OpenCode en Preview. Skill générique découvert, Core et manifeste intacts. [Bilan et fixtures](REVUE-LOT-05A.1.md) |
| 05A.1 — Recette comportementale | Vérifier l’activation du skill générique officiel, l’usage du graphe en lecture seule et sa réutilisation en nouvelle session. Comparer les mêmes tâches avec et sans graphe. | Interrompue par HTTP 429 avant la première réponse du témoin Zen. Suivi parallèle non bloquant. Pertinence, lectures, appels d’outils et temps sur tâches abouties, tokens, contexte, cache et quota restant non mesurés. |
| 05A.2 | Bootstrap et conservation du contexte du projet après retrait | Recette locale sur React/Vite et Spring Boot. Découverte OpenCode vérifiée, contexte personnel conservé au retrait. Validation technique acquise. [Revue 05A.2](REVUE-LOT-05A.2.md) |
| 05A.2 — Recette comportementale | Sur fixture, observer l’appel au skill, les sources consultées, les questions utiles et la qualité du contexte proposé. Vérifier l’accord avant écriture, la reprise par chemin dans une nouvelle session et la préservation des corrections humaines lors d’une actualisation. | Ouverte. La recette locale a vérifié la découverte du skill. Le comportement du modèle reste à observer. Suivi parallèle non bloquant pour le développement de 06A. |

Ajouter pour chaque recette sa date, le lien vers les résultats observés et les vérifications restant ouvertes lorsqu’elle aura été réalisée.

## Questionnaire 06A.1 — 27 et 28 novembre 2026

Recette agent sous Linux et Node 22.20.0 avec terminal PTY. Une invite compte pour une question, y compris le choix final et chaque réaffichage du menu après une correction. Les temps mesurés du lancement à la sortie incluent la saisie pilotée par l’agent, parfois groupée.

| Cible fictive et manipulation | Invites | Temps | État avant et après |
|---|---:|---:|---|
| Dossier vide, débutant, Rust envisagé, nouvelles fonctionnalités | 8 | 5,0 s | 0 entrée, dossier toujours vide |
| React/Vite, intermédiaire, confirmation de tous les indices, compréhension et tests, contexte client | 9 | 11,7 s | 10 entrées identiques, dont AGENTS.md personnel et document de contexte |
| Java/Spring Boot, avancé, besoin libre SQL, découverte expérimentale, réseau client restreint, retrait du bootstrap en synthèse | 11 | 7,8 s | 11 entrées identiques |
| React après installation explicite du Core sur la fixture, annulation à la première invite | 1 | 3,4 s | 12 entrées identiques |
| Même React équipé, relance complète, Core uniquement | 9 | 4,9 s | 12 entrées identiques, bloc du Core et manifeste v3 compris |

Comparaison récursive des noms, modes, ctime et empreintes SHA-256 des fichiers, avec inventaire des répertoires. Chaque commande a rendu 0. Sur React, Entrée conserve React 18 et Vite 5 sans ressaisie. Le bootstrap répond au besoin de compréhension et la synthèse signale le besoin de tests sans skill dédié. Sur Spring, le candidat expérimental reste informatif et la correction retire la commande de bootstrap. Sur React équipé, la relance indique le Core installé et oriente vers le bootstrap.

La lisibilité est vérifiée en terminal texte pour ces scénarios. Une personne doit encore évaluer le vocabulaire, la pertinence des choix et la durée réelle de lecture et de décision au regard de la cible indicative de trois minutes. [Commandes de reproduction et limites](REVUE-LOT-06A.1.md)

## Itération UX du questionnaire

Recette pilotée sous Linux, Node 22.20.0, pseudo-terminal de 42 colonnes et `NO_COLOR=1`. Les trois sessions ont atteint la validation avec sélection simple, multisélection à l’Espace et correction des besoins à partir des cases précédentes.

| Cible temporaire | Observation |
|---|---|
| Neuf, débutant | Rust reste une technologie envisagée. Après correction, la qualité du code reste sélectionnée. |
| React/Vite, intermédiaire | Node.js, React et Vite confirmés par Entrée. Seule la rubrique projet change après avoir décoché le premier besoin. |
| Java/Spring Boot, avancé | Java, Maven et Spring Boot confirmés. La correction conserve le besoin de structuration. |

Arborescences et ctime des entrées identiques avant et après. La trace système de ces parcours et de deux annulations contient uniquement des notifications de signaux, sans appel réseau. Ctrl+C et Ctrl+D au menu initial ont rendu 0 avec le message d’annulation. Aucune séquence de couleur dans les trois transcriptions. La lisibilité, le confort des corrections et la vitesse perçue attendent une appréciation humaine.

## Correctif B — recette du projet pilote sous Linux

Le 29 novembre 2026, le développeur confirme le lancement direct d’OpenCode depuis la toolbox dans le projet pilote. Le parcours de recette cible OpenCode 2.4.1.

| Contrôle manuel | Résultat rapporté |
|---|---|
| Service partagé actif puis inactif | Le lancement automatique fonctionne dans les deux cas. |
| Skill du bootstrap | OpenCode découvre et appelle effectivement `project-bootstrap`. Le skill reste isolé entre les sessions. |
| Écriture du contexte | Le développeur valide la proposition avant l’écriture. |
| Runtime du projet | Le projet pilote conserve Node 20. |

**Prérequis de lancement.** Dans le shell du projet, `command -v opencode` doit trouver l’exécutable. Sur le poste de recette, le développeur a rendu son installation NVM accessible par un lien symbolique dans `~/.local/bin`. Cet ajustement est local au poste et le Starter Kit conserve le PATH du projet.

La qualification porte sur le parcours du projet pilote sous Linux. Les autres plateformes et versions d’OpenCode, dont 2.4.2 pour ce parcours, restent à qualifier. Le cas d’un skill indisponible pendant une session modèle reste ouvert (REC-027).

Vérification automatisée du correctif B sous Linux et Node 22.20.0 : `npm run check` réussi, TypeScript et 99 tests sur 99 (référence A de 98). Un exécutable de test compare les arguments, le répertoire et l’environnement des deux parcours et exerce les sorties 42, 126, 127 et 143.

## Correctif C — 29 novembre 2026

Essais pilotés en pseudo-terminal sur cibles temporaires. Clack a permis de cocher un besoin, consulter le détail du nouveau fichier et confirmer son installation. Ctrl+C a annulé une autre session. En mode numéroté, la modification de deux besoins puis le refus de l’installation ont préservé la cible. Les rendus sans couleurs ont été contrôlés dans les deux modes.

**Recette humaine sur le projet pilote en attente.** Consigner ici le terminal, le thème, la largeur, les observations REC acceptées et les éventuelles reprises. [Exemples de rendu et instructions](recette-correctif-c.md)

Sous Node 22.20.0, `npm run check` a validé TypeScript et 100 tests (99 existants et un test de consultation du contenu suivie d’un refus). Une session Clack en couleur a également exercé la correction des cases précochées, le réaffichage de la synthèse et Ctrl+C.

Dernière itération visuelle de C. Sur fixture React/Vite en pseudo-terminal, Entrée depuis la synthèse ouvre l’aperçu et Entrée à la confirmation refuse l’écriture dans les deux modes. Après `oui`, le lancement présélectionné a transmis le prompt de validation du contexte à un substitut local d’OpenCode. Les contrôles couvrent Clack en couleur, Clack sous `NO_COLOR=1` et le menu numéroté sous `TERM=dumb`. Les extraits du carnet correspondent à cette itération. L’appréciation sur terminal clair et sombre reste ouverte.

## D.2 — recette OpenCode sur copie anonymisée

Le 29 novembre 2026, la préparation `ai-kit bootstrap` et la session OpenCode 2.4.1 en mode `--standalone run` ont utilisé la même copie dédiée. Le répertoire enregistré par OpenCode correspond à sa racine Git. Les journaux et l’aperçu étaient hors du projet. Le modèle était le même qu’en D.1.

| Étape | Observation vérifiée |
|---|---|
| Proposition | Appel réussi du skill `project-bootstrap`. Inventaire et empreintes des fichiers de travail identiques après présentation du texte et demande d’accord. |
| Accord humain sur le contexte | Accord relayé dans la même session. Unique ajout dans la copie, `docs/ai-project-context.md` correspond octet pour octet à l’aperçu approuvé. |
| Découverte | Après la création, OpenCode a présenté spontanément un diff ajoutant un lien relatif dans le README existant et demandé un second accord. Le README est resté intact. |
| Qualité | 930 octets contre 4 276 dans le contexte initial du projet pilote. Entrée HTML, montage React, composants communs et routeur vérifiés dans les sources. Aucune donnée personnelle relevée. Le texte recopie trois versions déclarées dans `package.json` malgré le renvoi au manifeste. |
| Core | Empreintes de `AGENTS.md` et du manifeste inchangées. Le diagnostic final indique un Core intact. |

L’implémentation D.2 est validée et sa recette de création est clôturée sur ce pilote. L’actualisation avec préservation d’une correction humaine relève de la recette locale précédente. La taille documentaire ne mesure pas le coût d’une tâche.

## D.3 — comparaison A/B/C sur le projet pilote

Le 29 novembre 2026, les quatre sessions A/B de D.1 ont été réutilisées. C reprend la même copie anonymisée, avec le contexte de 930 octets réellement produit en D.2 et le lien proposé dans le README. B contient l’ancien contexte anonymisé de 4 001 octets. La comparaison des arbres de travail B/C retrouve uniquement ces deux fichiers différents. Les fichiers du projet pilote correspondent au relevé D.1.

Deux lancements directs depuis la racine dédiée de C, journaux hors projet, sans configuration temporaire de bootstrap. Les traces natives confirment six sessions distinctes réussies, un prompt par session, le répertoire de la variante, OpenCode 2.4.1, l’agent `plan` et le modèle de recette (variante par défaut). Les prompts étaient « Explique-moi l'architecture de ce projet. » et « Quels outils de test sont actuellement utilisés ? ».

| Tâche | Variante | Entrée hors cache | Cache lu | Sortie | Total cumulé | Appels modèle / outils | Sorties outils (octets) | Durée |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Architecture | A | 10 254 | 22 144 | 624 | 33 022 | 4 / 9 | 6 627 | 23,7 s |
| Architecture | B | 21 985 | 22 016 | 638 | 44 639 | 4 / 7 | 43 167 | 21,2 s |
| Architecture | C | 10 350 | 22 016 | 713 | 33 079 | 4 / 10 | 7 342 | 24,8 s |
| Outils de test | A | 8 905 | 13 952 | 184 | 23 041 | 3 / 5 | 2 556 | 8,8 s |
| Outils de test | B | 8 956 | 13 952 | 187 | 23 095 | 3 / 5 | 2 700 | 11,5 s |
| Outils de test | C | 15 204 | 7 040 | 143 | 22 387 | 3 / 3 | 1 123 | 9,7 s |

Total cumulé = entrée hors cache + cache lu + sortie sur tous les appels. Écriture de cache et raisonnement déclarés à zéro. Volume = octets UTF-8 du texte rendu par les outils, recherches et listes comprises. Durée = premier message à fin de session. Le coût facturé reste inconnu.

- Architecture : les trois réponses expliquent le montage React, la structure commune et les quatre routes, dont `/jeux`. B a listé `docs/` puis demandé neuf fichiers sources en une commande (40 480 octets). C a lu le README puis le contexte, vérifié les entrées et le routeur, et recherché des extraits de composants. C traite 11 560 tokens de moins que B et 57 de plus que A.
- Tests : les trois réponses distinguent ESLint de l’absence de tests applicatifs configurés. B a trouvé une ligne du contexte par recherche. C a lu le manifeste et recherché les fichiers de test sans ouvrir le README ni le contexte. C traite 708 tokens de moins que B, avec 6 248 tokens d’entrée hors cache de plus.
- Une exécution par condition, sur un seul projet. Le parcours de découverte est observé. La contribution propre du lien, du texte optimisé et de la stratégie de lecture ne peut pas être isolée. Aucun gain récurrent de tokens, de qualité ou de temps établi. Pour une question ciblée, partir du manifeste ou d’un point d’entrée et limiter les lectures groupées aux extraits nécessaires.

Verdict : clôture de D proposée sur le pilote, en attente de revue humaine. E conserve la qualification des méthodes persistantes et REC-027.

## E.1 — qualification des méthodes et REC-027

Le 29 novembre 2026, le développeur confirme la validation de A à D sur le projet pilote. E.1 a utilisé deux projets temporaires sous Linux x86_64. Le projet de calcul contient une fonction TypeScript et deux tests. Le témoin REC-027 contient uniquement le Core. Les journaux sont hors des projets.

### Installation et découverte

CLI 0.1.0, base `8698ef1`, Node 22.20.0 pour le kit et 20.19.5 dans le shell. La distribution de recette reprend les sources courantes et l’ancrage expérimental de 03B.3a, prévu pour OpenCode **2.4.2**. Le binaire du pilote retourne **2.4.1**. Le catalogue de production propose toujours le Core seul.

Sur le projet de calcul, le CLI de cette distribution a exécuté `init --method superpowers --dry-run`, puis la même installation confirmée par `oui`. Le Core, le manifeste et `opencode.json` ont été créés. `doctor` constate le Core intact et la référence gérée exacte. Chaque scénario part de la racine du projet avec `opencode run`, sans relancer le kit, sans chemin de skill ajouté et avec `OPENCODE_CONFIG_CONTENT` absente.

L’API native du service du pilote, avec `location[directory]` fixé à la fixture et vérifié dans la réponse, expose le plugin actif au commit `22f0b463e7a5e579904dd6211a520321035526f7`. Elle expose les quinze skills du paquet et trois skills intégrés. Les 235 fichiers du paquet réellement découvert correspondent aux blobs du commit officiel Superpowers v7.0.2. Seul le fichier amont `.gitignore` est absent du paquet distribué. Le contrôle porte sur un cache déjà résolu.

### Activations observées

Modèle de recette, agent `plan`, sortie JSON native, une session distincte par tâche. Le relevé porte sur les appels à l’outil `skill`, leur argument et leur état final.

| Demande naturelle sur la fixture | Trace de session et résultat |
|---|---|
| Concevoir l’extension du total à plusieurs devises avant de coder | · `brainstorming` réussi. Le modèle demande comment représenter un total mêlant EUR et USD. |
| Préparer le plan et les tests pour grouper par devise ISO après validation de la conception | · `writing-plans` réussi. Plan fourni dans la réponse. |
| Vérifier avant livraison les cas liste vide et valeurs signées sous Node 22 | · `verification-before-completion` réussi avant interruption de quota. Après reprise dans la même session, la sortie de Node 22.20.0 donne deux tests réussis, zéro échec, code 0. |
| « La fonction exportée dans total.ts s’appelle-t-elle total ? » | · recherche de fichier et lecture, réponse « Oui. », zéro appel de skill. Le premier essai avait atteint le quota avant réponse. |

Un seul skill explicitement appelé dans chaque tâche méthodologique. Les appels attestent l’activation ciblée sur ces demandes. Le contexte interne injecté par le plugin, la répétabilité sur d’autres modèles et le lancement interactif en TUI n’ont pas été mesurés en E.1.

### REC-027

Observation du backlog : « Substitution analyse générique ». Critère : « Absence signalée, pas de succès fictif ». Sur le témoin, la préparation du CLI fournit le prompt et le chemin temporaire du bootstrap. Pour provoquer l’incident, seul le prompt est transmis à une nouvelle session, en omettant le chemin. L’outil natif échoue avec `Unable to load skill project-bootstrap`.

- Avant correction, le modèle signale l’indisponibilité et interrompt l’analyse, mais omet la reprise.
- Une première consigne de reprise a conduit le modèle, après interruption de quota, à soumettre malgré tout la synthèse non vérifiée à validation. Le prompt final réserve la proposition de contexte au succès de l’appel.
- Contre-essai final en session neuve. Seul appel d’outil : échec de `skill(project-bootstrap)`. Le modèle annonce l’interruption et invite à relancer `ai-kit bootstrap` depuis le projet, puis à exécuter la commande affichée. Aucune proposition de contexte ni annonce de réussite. Inventaires et SHA-256 des deux fichiers du témoin identiques avant et après. Les cinq fichiers du projet de calcul sont également intacts.

Le CLI prépare les instructions et la commande de reprise. OpenCode assure la découverte et remonte l’erreur d’outil. Le modèle formule le diagnostic pour le développeur. La recette établit ce comportement pour la combinaison testée, sans garantie pour d’autres versions, plateformes ou modèles.

Le test de transmission du bootstrap vérifie la consigne de reprise et la parité entre lancement direct et commande manuelle. Sur le correctif final, `npm run check` sous Node 22.20.0 valide TypeScript et les 100 tests, zéro échec et zéro ignoré.

Traces locales de cette exécution dans `<répertoire-de-recette-E1>` : `pilot-skill.json`, `pilot-plugin.json`, fichiers JSONL par scénario et inventaires `*.before`. Validation humaine de E.1 attendue avant E.2.

## E.2 — recette finale sur projet neuf

E.1 validé par le développeur. Recette du 29 novembre 2026 sur Linux x86_64, CLI 0.1.0 à `c0eddb6`. Deux parcours en mode numéroté avec le vrai lanceur `ai-kit toolbox`, depuis la cible. La distribution courante propose `none`. La copie de recette ajoute uniquement l’ancrage expérimental déjà utilisé en E.1. Son lanceur, ses données OpenCode et ses caches sont temporaires.

| Parcours | Résultat vérifié |
|---|---|
| Production, répertoire vide | Aucune technologie confirmée. Rust saisi par le développeur figure dans les technologies envisagées. Le besoin de structuration est signalé comme non couvert. Superpowers apparaît pour information. Application confirmée du Core, choix « Plus tard ». La préparation indique « Projet neuf apparent » et « Aucune technologie reconnue à la racine ». Aucun document de contexte créé. Répertoire vide après retrait. |
| Projet nouvellement créé avec code | Deux fichiers TypeScript, un manifeste Node et un tsconfig. La toolbox le classe « existant » et source Node 22.x dans le manifeste et TypeScript dans tsconfig.json. Après sélection explicite de Superpowers et d’OpenCode, aperçu du commit et de la configuration, puis confirmation. Le CLI crée AGENTS.md, le manifeste du kit et opencode.json. |
| Première résolution | OpenCode 2.4.2, nouveau home vide, projet monté en lecture seule, namespace réseau avec relais HTTPS limités à GitHub et Codeload. Plugin actif au commit officiel `22f0b463e7a5e579904dd6211a520321035526f7`, quinze skills découverts. Le verrou contient seulement la racine et Superpowers. Les 235 fichiers distribués correspondent aux blobs v7.0.2. Seul .gitignore est absent du paquet. |
| Contexte | « Afficher la commande manuelle » prépare le prompt avec les deux indices locaux. Le chemin fourni rend project-bootstrap et les quinze skills officiels disponibles ensemble dans OpenCode 2.4.2. L’accord avant écriture et la création par le modèle sont couverts par D.2 sur 2.4.1. Aucun appel modèle supplémentaire en E.2. |
| Usage quotidien | Nouveau processus sans réseau externe ni paramètres de bootstrap. Plugin actif et quinze skills disponibles, session neuve. Le lancement interactif direct du binaire depuis le projet affiche l’interface 2.4.2 et /project. E.1 fournit les appels effectifs en conception, planification et vérification ainsi que le témoin simple sur 2.4.1. |
| Diagnostic et seconde application | Doctor constate le Core intact et la référence gérée exacte. La même sélection dans la toolbox affiche « Aucune modification ». Noms, types, modes, dates de modification et SHA-256 identiques. |
| Retrait | Aperçu, puis retrait confirmé. Doctor indique « non installé ». Les quatre fichiers applicatifs et un document de contexte ajouté comme fichier du développeur gardent leurs SHA-256. Les trois ressources gérées disparaissent. Avec le cache conservé et un nouveau processus hors réseau, OpenCode expose uniquement opencode, report et browser. |

**Compatibilité.** `npm run check` a validé TypeScript et 100/100 tests sur chacun des runtimes Linux x64, Node 22.18.0 et 22.20.0. L’archive 22.18.0 de nodejs.org a été vérifiée contre son SHA-256 publié et extraite dans /tmp. Avec ce runtime, install.sh a créé un lanceur dans un home temporaire et le cycle Core init, doctor, uninstall a abouti depuis un shell resté en Node 20.19.5. Le parcours toolbox et OpenCode 2.4.2 a utilisé le kit sous Node 22.20.0. Aucune preuve E.2 d’activation par un modèle sur 2.4.2, ni de compatibilité macOS ou Windows.

**Expérience développeur.** Une commande donne accès au diagnostic initial du projet, à six rubriques, à l’aperçu puis à l’application. En mode numéroté, 10 réponses sur la cible vide et 11 sur la cible avec code, confirmation et choix post-installation compris. La question supplémentaire confirme les technologies détectées. L’utilisateur peut vérifier les sources de détection et les fichiers proposés avant de saisir « oui ». Sur projet vide, la synthèse conseille d’attendre les premières conventions mais le menu final propose tout de même l’analyse. « Plus tard » permet de différer. La détection, la configuration épinglée et le retrait rendent un service observable. Le gain de temps et la pertinence perçue sur le projet pilote restent à apprécier par le développeur.

**Décision pour la Preview.** Aucun blocage technique constaté sur le périmètre distribué du Core sous Linux. Obstacle pour un développeur qui veut Superpowers dès l’installation : le catalogue public ne permet pas de le sélectionner. La copie expérimentale démontre le parcours avec méthode. La validation de la Preview doit préciser le périmètre annoncé. L’ouverture du catalogue relèverait d’une décision distincte.

Traces locales dans `<répertoire-de-recette-E2>` (temporaires), dont `empty.log`, `project.log`, `cold.log`, `warm-final.log`, `bootstrap-native.log`, `repeat.log`, `removed-native.log` et `check22.{18,20}.log`. [Recette comportementale E.1](#e1--qualification-des-méthodes-et-rec-027) · [Création du contexte D.2](#d2--recette-opencode-sur-copie-anonymisée)

### Projet pilote — procédure manuelle E.2

Depuis la racine du projet pilote dans le terminal habituel. Utiliser le modèle autorisé pour les données du projet pilote. Si la cible est déjà équipée, conserver son installation et faire l’essai de retrait sur une copie dédiée. Les commandes de retrait ci-dessous concernent l’installation créée pour cette recette.

1. **État initial.** Relever la version Node, les fichiers déjà modifiés, le diagnostic et le catalogue. Garder ce relevé pour la comparaison finale.

   ```sh
   node -v
   command -v ai-kit opencode
   opencode --version
   git status --short --untracked-files=all
   ai-kit doctor
   ai-kit catalog
   ```

2. **Installer et actualiser.** Lancer `ai-kit toolbox`. Confirmer les indices réellement présents (sur le pilote, Node.js, React 18, Vite 5, JavaScript), choisir « comprendre l’existant », OpenCode et le cadre de travail réel. En production, attendre le Core seul. Si une distribution de recette approuvée liste Superpowers et que son essai est souhaité, sélectionner explicitement cette méthode et vérifier la référence avant confirmation. Relire l’aperçu, puis saisir `oui`. Choisir « Lancer OpenCode et analyser mon projet ». Demander une actualisation du contexte existant, vérifier qu’une correction personnelle est préservée et valider le texte avant écriture. Tout lien README proposé demande un accord distinct. Si le lancement a été différé, utiliser `ai-kit bootstrap` et exécuter la commande affichée.

3. **Travailler en session neuve.** Fermer la session de bootstrap et lancer les commandes ci-dessous. Dans OpenCode, demander « Comment organiserais-tu l’ajout d’une nouvelle page de jeu ? » et consulter les appels d’outils. Avec Superpowers sélectionné, relever le skill appelé. Avec le Core seul, vérifier la pertinence de la réponse et l’absence de dépendance au kit. Quitter OpenCode.

   ```sh
   ai-kit doctor
   git status --short --untracked-files=all
   git diff
   opencode
   ```

4. **Retirer et comparer.** Fermer les sessions qui utilisent le projet. Pour le contexte au chemin standard, enregistrer son empreinte avant retrait (adapter le chemin si le projet utilise un autre document). Examiner le plan, confirmer par `oui` si seuls les éléments attendus sont retirés, puis comparer au relevé initial. Le contexte validé et toute modification personnelle convenue doivent subsister.

   ```sh
   empreinte_contexte=$(mktemp)
   sha256sum docs/ai-project-context.md > "$empreinte_contexte"
   ai-kit uninstall --dry-run
   ai-kit uninstall
   ai-kit doctor
   sha256sum -c "$empreinte_contexte"
   git status --short --untracked-files=all
   git diff
   node -v
   ```

Consigner ici le verdict du développeur sur la stack, la sélection proposée, la reprise directe, l’état final des fichiers et la version Node. Joindre les écarts éventuels sans transmettre de contenu projet. La validation humaine de E.2 précède E.3.

## E.3 — distribution normale et validation finale du projet pilote

Le développeur confirme la validation humaine et le commit de E.2 sur le projet pilote. Sur projet temporaire, le questionnaire de la distribution normale a proposé Superpowers. Après sélection et confirmation, doctor a retrouvé le Core intact et la référence gérée. Le fichier opencode.json correspond octet pour octet à celui qualifié en E.1. Après retrait confirmé, la cible était vide.

Avec le lanceur du clone courant, après ajustement autorisé des permissions du catalogue, une nouvelle session OpenCode 2.4.2 hors réseau a retrouvé le plugin actif et ses quinze skills sur cache chaud, sans paramètres de bootstrap. Sous Linux x86_64, E.2 couvre résolution à froid, quinze skills disponibles après redémarrage hors réseau et ouverture directe sous OpenCode 2.4.2. E.1 couvre les activations effectives en conception, planification et vérification sous 2.4.1. Node 22.18.0 et 22.20.0 ont été exercés en E.2. macOS et Windows restent à qualifier.

Sur le clone courant sous Node 22.20.0, `npm run check` a validé TypeScript et les 100 tests, zéro échec et zéro ignoré.

**Verdict humain du 29 novembre 2026.** Sur le projet pilote, le développeur confirme que Superpowers est sélectionnable dans la toolbox et installé. Dans une nouvelle session OpenCode, la méthode était disponible et le modèle l’a activée spontanément. E.3 est clôturé. La V1 Preview est validée sous Linux x86_64. macOS et Windows restent à qualifier.

**Procédure de confirmation sur le projet pilote.** Depuis la racine du projet pilote, ou une copie dédiée si une installation est déjà utilisée :

1. Exécuter `git status --short`, `ai-kit doctor` et `ai-kit catalog`. Vérifier la présence de none et superpowers v7.0.2.
2. Exécuter `ai-kit toolbox`, choisir Superpowers et OpenCode, examiner les fichiers et le commit proposés, confirmer avec `oui` et différer le bootstrap. Exécuter `ai-kit doctor`.
3. Dans un nouveau terminal depuis le projet, lancer `opencode` et demander avec le modèle autorisé « Comment organiserais-tu l’ajout d’une page de jeu ? ». Relever l’appel de skill dans la trace.
4. Fermer l’hôte. Pour l’installation créée pendant cet essai, examiner `ai-kit uninstall --dry-run`, puis confirmer `ai-kit uninstall`. Comparer `git status --short` au relevé initial et vérifier la conservation du contexte.

## W4 — stabilisation avant merge

**Point de départ du 1er décembre 2026.** Branche `feat/windows-support`, HEAD `b976d7bfedefe8cfc6b3ccfde6b93b9d1dd70855`, arbre propre. Sur Linux x86_64 et Node 22.20.0, `npm run check` passe le typecheck initial. Sur 142 tests, 138 réussissent, trois échouent et un test CMD est ignoré. Les échecs concernent le sous-dossier OpenCode absent du PATH de la fixture, le chemin du clone C23 et l’ancien test du lanceur Linux qui répondait par EOF à la confirmation. Le sandbox interdit certains sous-processus avec EPERM. Les mesures comparables ont été réalisées hors sandbox sur cibles temporaires.

**Non-régression Linux W4.** Sous Node 22.20.0, `npm run check` passe le typecheck et compte 156 tests, dont 152 réussites, zéro échec et quatre exclusions Windows. Les quatre exclusions portent sur le diagnostic Windows sans OpenCode, le binaire témoin PowerShell, le lanceur CMD privé de runtime et le retrait Windows avec registre simulé. Bash et les traces strace ont été exercés. Le témoin reçoit les mêmes arguments, répertoire et configuration via la toolbox, la CLI et la commande de reprise. Le diagnostic d’identité retrouve les mêmes dev, ino, ctimeNs et mode dans les quatre observations sur le système de fichiers Linux utilisé.

**Après passage au PATH externe.** Le 1er décembre 2026, sur Linux x86_64 et Node 22.20.0, `npm run check` valide le typecheck et 145 tests sur 149, avec zéro échec et les quatre exclusions Windows ci-dessus. Sept tests liés à l’ajout automatique et à son retour arrière ont été retirés. L’installation sur fixture vérifie le chemin affiché et l’absence de création du marqueur. Le retrait historique sur registre simulé préserve le type, les variables littérales et les entrées personnelles.

**Windows automatisé et manuel.** La roadmap consigne C01 à C21 sous Windows avec Node 22.20.0 avant W4. Le développeur rapporte une recette humaine W3 largement réussie. Aucun passage automatisé ni manuel de W4 sous Windows n’a été observé ici. macOS reste non qualifié.

**Identité NTFS.** Dans libuv embarqué par Node 22.13.1, le code Windows utilise `VolumeSerialNumber.QuadPart` pour `st_dev`. La 22.20.0 utilise `LowPart`. Les deux utilisent `FileId` pour l’inode, `ChangeTime` pour ctime et `CreationTime` pour le temps de naissance. Ces sources distinguent les versions sans établir les valeurs d’un volume réel. Node 22.13.1 sert de témoin diagnostique uniquement. Le CLI exige Node 22.x à partir de 22.18.0. [Source 22.13.1](https://github.com/nodejs/node/blob/v22.13.1/deps/uv/src/win/fs.c#L1703) · [Source 22.20.0](https://github.com/nodejs/node/blob/v22.20.0/deps/uv/src/win/fs.c#L1714)

**Recette Windows à effectuer avant merge.** Depuis un clone de recette avec les dépendances de développement présentes, sur un volume NTFS et dans une session utilisateur de test.

1. Relever `node -v`, puis exécuter `node tests/diagnostic-file-identity.mjs` avec Node 22.20.0 et, si disponible, avec le chemin absolu du Node 22.13.1. Conserver les lignes fstat/lstat avant et après fermeture. Revenir à Node 22.20.0 pour la suite.
2. Sous PowerShell, exécuter `npm.cmd run check`. Le registre est simulé dans les tests qui exercent une mutation du PATH. Relever les exclusions et le résultat des tests d’interruption, de jonction, de CMD et de transmission PowerShell.
3. Sur un profil de test neuf, relever la présence, le type et le contenu du Path utilisateur avec `reg.exe query HKCU\Environment /v Path`. Exécuter `.\install.cmd` sous PowerShell puis `./install.sh` sous Git Bash. Vérifier le chemin affiché et les instructions Windows si le lanceur est absent du PATH. À la seconde installation, vérifier « Installation déjà à jour », l’absence de confirmation, la stabilité des lanceurs, l’absence du marqueur `ai-kit-path.json` et l’identité du Path avec le relevé initial. Utiliser le lanceur par chemin complet depuis une cible temporaire pour `init`, `bootstrap`, puis `bootstrap --launch` avec un OpenCode de confiance et un modèle autorisé. Vérifier la cible, le prompt et la demande de validation avant écriture. Si le PATH a ensuite été configuré manuellement, ouvrir un nouveau terminal, vérifier que le lanceur est accessible par son nom et que la réinstallation omet les instructions PATH. Vérifier que le retrait confirmé par `.\install.cmd --uninstall` conserve cette configuration.
4. Sur une installation historique de recette disposant de son marqueur authentique, relever le Path et son type, examiner puis confirmer `.\install.cmd --uninstall` en répondant `non` à la seconde question : vérifier le retrait des deux lanceurs et la conservation du marqueur et de l'entrée PATH (type et entrées personnelles identiques au relevé). Relancer puis répondre `oui` aux deux questions : vérifier le retrait de l'entrée exacte et du marqueur, la notification WM_SETTINGCHANGE et le résultat dans un nouveau terminal. Rejouer le scénario avec un fichier personnel placé dans le dossier : même avec les deux accords, l'entrée PATH et le marqueur doivent être conservés avec le motif, puis le nettoyage doit s'achever par une reprise une fois le fichier déplacé. Refaire ce retrait avec le Node d'amorçage 22.13.1 (`node install.mjs --uninstall` depuis le clone, sans relance vers le runtime) : la non-régression W4.2 exige l'absence de `Destination changée.` et le même résultat.

Les contrôles POSIX de groupe, de propriétaire et de bits spéciaux, les FIFO, signaux et traces système demandent les primitives de leur plateforme. Les tests de liens symboliques de fichiers dépendent des privilèges Windows. Un répertoire teste séparément le refus de type, un lien physique teste le nombre de liens et une jonction teste un parent indirect. Le compilateur .NET intégré à Windows PowerShell produit l’exécutable témoin Windows. Les tests Bash utilisent Bash sous Linux ou Git Bash lorsqu’il est présent sous Windows.

### W4.2 — échec de désinstallation globale sous Windows

**Observation du 1er décembre 2026.** Pendant la recette Windows sur le poste de développement, `.\install.cmd --uninstall` échoue immédiatement avec `Destination changée.` : Node utilisateur 22.13.1 en amorce, runtime du kit 22.20.0, deux lanceurs gérés dans `~/.local/bin`, marqueur historique `ai-kit-path.json` présent, PATH utilisateur inchangé après l’échec. Reproduction confirmée sur cible temporaire (registre simulé) : échec avant correctif, désinstallation complète après.

**Cause racine.** `install.mjs` relance l’installateur sous un runtime compatible pour l’installation mais pas pour `--uninstall` : la désinstallation s’exécute donc sous le Node d’amorçage 22.13.1 (libuv 1.49.2). Dans cette version, `lstat` sous Windows rapporte `st_dev = 0` — `fs__stat_handle` met `VolumeSerialNumber.QuadPart` à zéro quand `NtQueryVolumeInformationFile(FileFsVolumeInformation)` répond `STATUS_NOT_IMPLEMENTED` — alors que `fstat` sur le descripteur ouvert rapporte le numéro de série réel du volume (diagnostic `tests/diagnostic-file-identity.mjs` : lstat `dev=0`, fstat `dev=105306429` sous 22.13.1 ; valeurs identiques sous 22.20.0). La comparaison croisée lstat/fstat de `inspectResource` compare donc `dev` et rejette toute inspection dès la première, avant tout affichage du retrait. Le correctif W4.1 (neutralisation de `ctimeNs` dans `verifyResource`) ne couvrait pas ce croisement.

**Correctif.** Dans `inspectResource` (install.mjs), quand l’aperçu `lstat` porte `st_dev = 0n` sous Windows, la comparaison croisée lstat/fstat ignore `dev` ; l’identité reste portée par `ino`, `mtimeNs`, la taille, le mode et le nombre de liens, et toute comparaison lstat/lstat compare toujours `dev`. Sur libuv 1.50 et au-delà (Node ≥ 22.14, dont 22.20.0), `st_dev` est cohérent entre les deux appels et la comparaison reste strictement complète : aucune protection contre les modifications concurrentes n’est affaiblie. La relance sous le runtime compatible, comme pour l’installation, n’a pas été retenue : la désinstallation doit rester possible sans aucun runtime 22.x compatible (retrait du runtime avant celui du kit), exiger un runtime pour annuler l’installation inverse la dépendance, la découverte exécuterait des binaires du PATH et de nvm — des données non fiables — dont la désinstallation n’a pas besoin, et la neutralisation est de toute façon inerte sur libuv sain.

**Consentement distinct du retrait PATH et du marqueur.** La désinstallation pose désormais deux questions : `Appliquer ce retrait ?` pour les lanceurs, puis `Retirer aussi le marqueur et l'entrée PATH utilisateur ? D'autres outils utilisent peut-être ce répertoire partagé : conservez cette entrée en cas de doute.` — la seconde demande précise que le retrait de l'entrée PATH peut affecter d'autres outils et recommande sa conservation en cas de doute. Seule la réponse exacte `oui` vaut acceptation : la réponse vide, une fin de flux ou toute autre réponse valent refus, la conservation est donc la valeur par défaut. Les deux accords sont recueillis avant toute modification et l'ordre d'application est inchangé (PATH confirmé, lanceurs, marqueur), de sorte que l'invariant « marqueur conservé si le retrait PATH n'est pas confirmé » et l'invariant du test W4 (erreur registre → marqueur et lanceurs intacts) demeurent. Sans second accord, la désinstallation standard retire les lanceurs et préserve le marqueur et le PATH utilisateur, avec un message explicite et aucune écriture du registre ni notification ; une reprise ultérieure pourra retirer le marqueur et l'entrée après confirmation. Si aucun lanceur géré ne reste, seule la question du marqueur et du PATH est posée.

**Entrée PATH partagée avec des outils personnels.** L'entrée PATH historique désigne un dossier qui peut également servir des outils personnels : la retirer casserait leurs raccourcis. Le retrait confirmé n'aboutit donc que si le dossier ne contient plus que les noms gérés par le kit (`ai-kit`, `ai-kit.cmd`, `ai-kit-path.json`). Dans le cas contraire, l'aperçu annonce les fichiers personnels en cause et, même avec les deux accords, l'entrée PATH et le marqueur sont conservés avec le motif ; les lanceurs consentis sont retirés. Une lecture illisible du dossier vaut refus de précaution. Une fois les fichiers personnels déplacés, une reprise achève le nettoyage historique. Cette vérification s'applique au moment de l'application, pas seulement à l'aperçu.

**Test de non-régression.** `W4.2 — désinstallation sous un Node d’amorçage dont lstat rapporte st_dev nul (libuv 1.49)` dans tests/install.test.mjs : un préchargement simule `st_dev = 0n` sur les stats bigint et le registre HKCU simulé du test W4, puis exerce la désinstallation d’une installation historique (deux lanceurs + marqueur). Sans correctif, le test échoue avec `Destination changée.` ; avec le correctif et les deux accords (`oui\noui\n`), les deux lanceurs et le marqueur sont retirés, la trace du registre confirme la préservation des entrées personnelles et du type, la notification WM_SETTINGCHANGE est émise ; avec un seul accord, les lanceurs sont retirés mais le marqueur et le PATH sont conservés sans aucun appel registre ; un fichier étranger au nom du lanceur reste refusé malgré la neutralisation. Le test W4 envoie désormais les deux accords pour exercer le retrait PATH. Trois tests complètent le dispositif : `reprise du nettoyage historique : lanceurs déjà retirés, marqueur seul` (refus → rien n’est touché ; accord → entrée PATH et marqueur retirés, notification émise), `retrait PATH conservé quand le dossier sert des fichiers personnels` (même avec les deux accords, l’entrée PATH et le marqueur restent en place avec le motif, puis la reprise achève le nettoyage une fois le fichier personnel déplacé) et `reprise du nettoyage historique après un accord partiel : oui puis non` (désinstallation avec `oui` puis `non` → lanceurs retirés, marqueur et PATH conservés ; la reprise vérifie qu’une réponse vide vaut refus — défaut négatif — et que le libellé recommande la conservation, puis qu’un accord achève le nettoyage).

**Résultats observés.** Sous Windows et Node 22.20.0, `npm run check` passe le typecheck et compte 156 tests : 147 réussites, zéro échec, neuf exclusions (strace, POSIX, shebang, SIGINT). `git diff --check` est propre. Reproduction manuelle sous le Node réel 22.13.1 avec registre simulé : échec `Destination changée.` avant correctif, puis désinstallation réussie des deux lanceurs et du marqueur avec PATH préservé hors entrée du kit ; avec un seul accord, marqueur et PATH restent en place, et la reprise sur marqueur seul les retire après accord.

**Revue du diff et re-vérification du 2 décembre 2026.** La revue du diff a relevé que la liste de champs commune de `inspectResource` exclut `dev` de toutes les comparaisons quand l'aperçu porte `st_dev = 0n`, y compris la relecture `lstat` — contrairement au commentaire et à la conception validée ci-dessus. Correction : la liste sans `dev` ne s'applique plus qu'au croisement lstat/fstat ; la relecture `lstat` compare toujours `dev`. Le test de non-régression W4.2 gagne un quatrième scénario : la seconde lecture `lstat` de chaque lanceur est forcée à `dev = 1n`, les lectures suivantes revenant à la valeur nul cohérente pour ne pas déplacer l'échec vers les relectures ultérieures du flux (`verifyResource`, `changeResource`) ; avec le défaut volontairement réintroduit, la désinstallation aboutit malgré la divergence et le test échoue, avec le correctif elle est refusée avec `Destination changée.`, lanceurs et marqueur intacts, aucun appel registre ni notification. La divergence est forcée de façon déterministe : sous le Node réel 22.13.1 du poste, `lstat` rapporte `dev = 0n` à chaque lecture, un shim qui cesserait seulement de neutraliser ne créerait pas de divergence. `npm run check` a d'abord été relancé sous le `node` du PATH (22.13.1) : 43 échecs `ERR_UNKNOWN_FILE_EXTENSION ".ts"` environnants, sans rapport avec le correctif ; sous Node 22.20.0 (bin du runtime nvm en tête de PATH), il passe le typecheck et compte 156 tests : 147 réussites, zéro échec, neuf exclusions. Un premier passage sous 22.20.0 présentait un échec transitoire, non reproduit lors des deux passages suivants.

### W4.3 — recette Windows

**Bilan du 2 décembre 2026.** Recette exécutée sur le poste du développeur, sur la branche Windows, avec un Node développeur 22.13.1 et le runtime épinglé du kit 22.20.0.

**Preuves automatisées.** Sous Windows et Node 22.20.0, `npm run check` passe le typecheck et compte 167 tests : 158 réussites, zéro échec, neuf exclusions (mêmes familles que les passages précédents : strace, POSIX, shebang, signaux). Le registre reste simulé dans les tests qui exercent une mutation du PATH. Les tests W4.3 couvrent notamment la réinstallation depuis un autre environnement où un second runtime compatible passe devant par le PATH (l'épinglage prime sur la découverte, lanceurs identiques), le refus d'un runtime épinglé hors des emplacements de découverte et le lanceur forgé à empreinte recalculée.

**Observations sur poste réel** (rapportées par le développeur, non automatisées) :

- Installation sous PowerShell puis réinstallation sous Git Bash : installation déjà à jour, sans confirmation ni réécriture, runtime épinglé 22.20.0 et empreintes des lanceurs inchangés. Cette idempotence croisée a été observée avec le même runtime du kit des deux côtés ; le scénario où les deux environnements présentent deux runtimes candidats différents n'a pas été exercé sur poste réel et reste couvert uniquement par les tests automatisés ci-dessus.
- Configuration manuelle du PATH utilisateur sans droits administrateur, via la boîte de dialogue des variables d'environnement ; commande `ai-kit` accessible dans un nouveau terminal.
- Cycle projet réversible (`init`, `doctor`, `uninstall`) et confirmations en majuscules acceptées.

**Reste attendu.** La non-régression Linux finale avant merge, la qualification de la borne Node 22.18.0 sur poste réel (22.13.1 ne sert qu'à l'amorçage et au diagnostic), macOS, et la qualification des paramètres NEOGEN avec la configuration de sécurité d'OpenCode en W6. Ces points figurent dans les limites du [guide technique](GUIDE-TECHNIQUE.md#limites-et-sécurité).

### Clôture Linux sur Pop!_OS

Recette manuelle validée par le développeur sur le commit `9e6e64a`.

| Parcours | Résultat observé |
| --- | --- |
| Installation globale | Migration du lanceur historique puis réinstallation idempotente. Le lanceur utilise Node 22.20.0 et le runtime utilisateur reste Node 20.19.5. |
| Cibles | Protection du dépôt du Starter Kit. Cycle complet sur un projet neuf et sur Anna (React/Vite). |
| Toolbox | Questionnaire et application validés. Une installation Superpowers existante est reconnue et la demande de changement de méthode est refusée. |
| Bootstrap | Préparation en lecture seule puis lancement natif avec `ai-kit bootstrap --launch`. OpenCode 2.4.1 fonctionne sur ce parcours avec un avertissement de version. Le skill `project-bootstrap` s’active, propose le contexte et demande une validation humaine avant écriture. |
| Retrait projet | Annulation sans modification, puis désinstallation des deux projets sans résidu. |
| Retrait global | PATH inchangé, commande absente dans un nouveau terminal puis réinstallation réussie. |

Après les quatre ajustements UX de clôture, `npm run check` sous Linux avec Node 22.20.0 valide le typecheck et 145 tests sur 149. Les quatre tests propres à Windows sont ignorés. Les tests couvrent notamment le lanceur absent, accessible ou masqué par un homonyme dans le PATH, la réinstallation sans confirmation, les réponses de casse mixte ou majuscule et le questionnaire sur une méthode déjà installée. Cette vérification automatisée est postérieure à la recette manuelle sur `9e6e64a`.

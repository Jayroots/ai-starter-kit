# Registre de recette manuelle

## Anna, 27 novembre 2026

Les deux essais partent de `51bd77c` sur le même site React 18 / Vite 5 (React Router, JSX, CSS, Lottie), sous Pop!_OS, Node 22.20.0 via NVM, OpenCode 2.4.1 et DeepSeek V4.1 Flash Free. La demande portait sur une page d’accueil ludique pour un enfant de dix ans. Les constats ci-dessous proviennent de la recette transmise par le développeur.

- **Core seul**, branche `test/ai-starter-kit`, refonte `7e67b2e`. Installation et doctor réussis, code React préservé à l’installation. La réponse du modèle corrobore la lecture des instructions. La conception « Les Terres de Minuit » a abouti à une refonte appréciée et compilée. L’assistant a annoncé des contrôles visuels sur trois tailles d’écran. Après une erreur d’identifiants de l’outil image, il a substitué des SVG sans accord explicite. Les effets sur les autres pages, certaines interactions et l’accessibilité restent à vérifier. Des erreurs de lint préexistantes ont été signalées. Arbre propre constaté après retrait du Core.
- **Core + Superpowers officiel**, branche `test/superpowers`, distribution expérimentale. Le refus initial en 775 a disparu après passage manuel à 755. Installation et doctor réussis. Trois fichiers créés, dont la référence du plugin épinglé dans `opencode.json`. Les quinze skills restent fournis par le plugin. Le modèle signale un préambule Superpowers. La trace d’appel du skill brainstorming reste à examiner. Davantage de questions de personnalisation ont conduit à une île flottante interactive avec passage secret et compteur de cœurs. L’appréciation visuelle reste intermédiaire. Compilation réussie en 3,11 s. Le quota a interrompu la recette avant les contrôles finaux. Même message avec MiMo V2.6 Flash Free. Reprise prévue dans la session existante après le renouvellement annoncé le 28 novembre à 1 h 51. Le commit WIP reste à vérifier par le pilote.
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

### Permissions Linux

Sur une cible temporaire vide, le dry-run Core seul accepte 755 et 775. Avec une distribution de recette approuvant le raccordement OpenCode, 755 passe et 775 refuse dès l’observation de la racine, avant toute écriture. Le contrôle de répertoire OpenCode examine le masque octal 7022, dont le bit 0020 autorise l’écriture par le groupe. Le Core applique à la racine le masque 7002. Le diagnostic natif indique désormais le mode, le lieu et le droit en cause.

Un groupe privé à un seul membre et un groupe partagé peuvent afficher le même mode. Dans le second cas, un autre membre ayant accès au répertoire peut remplacer une entrée de configuration chargée par l’hôte. Le mode seul ne renseigne pas sur les membres effectifs. Un éventuel assouplissement demanderait une décision séparée sur les usages partagés acceptables. Aucune permission n’est modifiée par le kit.

## Améliorations et décisions

La priorité décrit l’ordre de travail proposé. Un tiret dans la colonne lot indique une attribution ouverte. Les statuts « réalisé » ci-dessous portent sur le périmètre implémenté du 03C, soumis à revue humaine.

| ID | Problème observé ou question ouverte | Amélioration envisagée | Priorité | Statut | Lot |
|---|---|---|---|---|---|
| DX01 | Chemin du CLI long depuis le projet | Commande locale ai-kit | Haute | réalisé | 03C |
| DX02 / DX09 | JSON du manifeste encombrant | Détail sur demande avec --verbose | Haute | réalisé | 03C |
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
| CTX17 | Changement de modèle en cours de tâche | Faciliter la continuité de session | Moyenne | à étudier | — |
| METH01 | Démarche parfois disproportionnée | Évaluer la proportionnalité | Moyenne | à étudier | — |
| METH02 | Préférence explicite sans méthode | Tester le respect de ce choix | Haute | à étudier | — |
| METH03 | Brainstorming natif déjà pertinent | Évaluer ses capacités | Moyenne | à étudier | — |
| METH04 | Valeur ajoutée globale incertaine | Terminer la comparaison fonctionnelle | Haute | à étudier | — |
| METH05 | Personnalisation intéressante | Examiner les skills de brainstorming existants | Basse | à étudier | — |
| METH06 | Règles Core et bootstrap potentiellement en tension | Examiner leur cohérence en session | Moyenne | à étudier | — |
| CORE01 | Substitution SVG sans accord | Demander accord pour un changement substantiel | Haute | réalisé | 03C |
| CORE02 | Modifications partagées pendant la refonte | Vérifier les effets indirects | Haute | réalisé | 03C |
| SEC01 | Blocage de l’écriture groupe même sur projet privé | Évaluer séparément un assouplissement | Moyenne | à étudier | — |
| TOOL01 | Échec image et disponibilité variable des outils | Rendre les diagnostics actionnables | Moyenne | à étudier | — |

**Décisions validées.** Production limitée au Core seul. Superpowers v7.0.2 reste expérimental. La qualification native antérieure portait sur OpenCode 2.4.2. Le suivi 03B.3c se poursuit en parallèle. La campagne comparative de 36 sessions est reportée. La roadmap porte l’ordre des prochains lots. La proposition initiale de référencer ce registre dans les instructions des contributeurs reste ouverte.

**Références.** [Protocole du lot 03](RECETTE-LOT-03.md) · [Core et manifeste v3](REVUE-LOT-03B.2.md) · [Pilote natif](REVUE-LOT-03B.3a.md) · [Pilote comportemental et limites de C21](REVUE-LOT-03B.3b.md) · [Roadmap](ROADMAP.md)

## Recettes du lot 05A

| Lot | Recette attendue | État du registre |
|---|---|---|
| 05A.1 — POC technique | Cartographie AST et cycle de vie local | Clos avec réserves le 27 novembre 2026. Résultats validés sur React/Vite et Java/Spring Boot. NO-GO définitif pour l’installation native OpenCode en Preview. Skill générique découvert, Core et manifeste intacts. [Bilan et fixtures](REVUE-LOT-05A.1.md) |
| 05A.1 — Recette comportementale | Vérifier l’activation du skill générique officiel, l’usage du graphe en lecture seule et sa réutilisation en nouvelle session. Comparer les mêmes tâches avec et sans graphe. | Interrompue par HTTP 429 avant la première réponse du témoin Zen. Suivi parallèle non bloquant, comme Anna. Pertinence, lectures, appels d’outils et temps sur tâches abouties, tokens, contexte, cache et quota restant non mesurés. |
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

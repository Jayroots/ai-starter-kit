# Backlog de stabilisation V1 Preview

Les 52 références historiques sont conservées, y compris résultats positifs et doublons. Les priorités et critères ci-dessous sont des propositions à valider, pas des décisions d'implémentation. A/B prioritaires, C/D ensuite, E qualification transverse. Ne pas créer 52 tickets indépendants.

| ID | Observation / action | Lot | Critère de clôture ou preuve |
|---|---|---|---|
| REC-001 | Ancien clone temporaire utilisé par kit | A | Commande officielle pointe vers installation attendue |
| REC-002 | Node 20 incompatible avec lancement testé | A | Prérequis vérifié, erreur actionnable |
| REC-003 | Configuration CLI difficile | A | Installation autonome documentée |
| REC-004 | --target obligatoire et aide générique | A | Cible courante par défaut ; erreurs explicites |
| REC-005 | Installation et commande persistante | A | Nouveau terminal utilisable sans fonction Bash |
| REC-006 | README Quick Start ultra simple | A | Parcours reproductible depuis clone |
| REC-007 | Design terminal à moderniser | C | Rendu lisible, cohérent, testé TTY |
| REC-008 | Formulations techniques | C | Questions compréhensibles sans jargon |
| REC-009 | Core peu explicite | C | Utilité du socle expliquée |
| REC-010 | Superpowers non proposé | E | Vérifier catalogue et expliquer restriction réelle, sans activation forcée |
| REC-011 | OpenCode qualifié techniquement : jargon | C | Formulation utilisateur fidèle aux tests |
| REC-012 | Synthèse orientée technique | C | Ressources présentées par bénéfice |
| REC-013 | Appliquer toolbox trop bas | C | Action principale visible, confirmation conservée |
| REC-014 | Commandes manuelles redondantes | C | Détails disponibles à la demande |
| REC-015 | Statuts ressources ambigus | C | Recommandé/installable/facultatif distingués |
| REC-016 | Aperçu fichiers peu lisible | C | Arborescence claire |
| REC-017 | AGENTS.md affiché systématiquement | C | Détail consultable avant accord, transparence préservée |
| REC-018 | Confirmation hétérogène | C | UX cohérente, refus sûr par défaut |
| REC-019 | Bootstrap non expliqué | B | Bénéfice expliqué avant choix |
| REC-020 | Bootstrap action secondaire | B | Action visible, toujours facultative |
| REC-021 | Commande OpenCode longue | B | Lancement direct proposé, commande manuelle disponible |
| REC-022 | Vite détecté deux fois | B | Synthèse dédupliquée, sources conservées |
| REC-023 | Demande de changer de terminal inutile | B | Message adapté à cwd |
| REC-024 | Action suivante mal identifiable | B | Prochaine action explicite |
| REC-025 | Lancement normal sans skill | B | Parcours bootstrap correct et guidé |
| REC-026 | Skill absent sans standalone | B | Découverte réelle sur version ciblée |
| REC-027 | Substitution analyse générique | E.1 (issue de B) | Absence signalée, pas de succès fictif. Vérifié sur fixture après correction de la consigne de reprise. |
| REC-028 | Fiabilité du contexte | D | Constats sourcés, inconnues explicites |
| REC-029 | Coquilles SKILL.md | D | Texte relu |
| REC-030 | Consultation contexte future | D | Mécanisme explicite à concevoir et tester |
| REC-031 | Vérifier disponibilité skill | B | Qualification réelle ; limite signalée si non vérifiable automatiquement |
| REC-032 | Ajouter standalone au lancement V2 | B | Commande générée et testée |
| REC-033 | Service OpenCode actif | B | Test avec et sans service actif |
| REC-034 | Connaissances durables | D | Séparer contexte et audit ponctuel |
| REC-035 | Contexte trop détaillé | D | Document concis adapté à taille projet |
| REC-036 | Faits vs déductions | D | Sources et hypothèses séparées |
| REC-037 | Informations personnelles inutiles | D | Minimisation des données |
| REC-038 | Coût tokens et valeur du skill | E | Mesures comparables, limites documentées |
| REC-039 | Découverte spontanée du contexte | E | Résultat positif du projet pilote conservé |
| REC-040 | Confusion propriété docs/ | D | Contexte hôte distingué des fichiers gérés |
| REC-041 | Réduction lectures/tokens non démontrée | E | Comparaison contrôlée |
| REC-042 | Découverte contexte fragile | D | Tester découverte sur projet plus complexe |
| REC-043 | Lecture effective contexte | E | Trace Read docs/ai-project-context.md conservée |
| REC-044 | Durée tâche Memory | E | Mesurer durée et coût sans attribution abusive |
| REC-045 | Quota modèle | E | Contrainte externe documentée, reprise prévue |
| REC-046 | Impacts autres pages | E | Vérifications non-régression réelles |
| REC-047 | Respect architecture React | E | Résultat positif observé |
| REC-048 | Pas d'erreur lint dans fichiers modifiés | E | Résultat conservé, baseline manquante signalée |
| REC-049 | Baseline lint/build absente | E | Baseline avant chaque POC |
| REC-050 | Comparaison avec/sans kit | E | Même tâche, modèle, état initial et conditions ; répétitions si possible |
| REC-051 | kit disparaît nouveau terminal | A | Installation persistante vérifiée |
| REC-052 | Gestion Node manuelle | A | Diagnostic clair et procédure simple, pas de modification silencieuse |
| REC-053 | Nouveau terminal sous Node 20, commande npm introuvable sur le poste réel | A | Lanceur utilisateur accessible après réouverture |
| REC-054 | Aide CLI à simplifier | A | Commandes utilisateur visibles, exemples contributeur retirés |
| REC-055 | Runtime du kit indépendant du projet | A | CLI sous Node 22, terminal et enfant du projet sous Node 20 |

## Statut du correctif A au 29 novembre 2026

**Clôturées sur Linux** — REC-001 à REC-006 et REC-051 à REC-055. Les essais isolés couvrent l’installation depuis le clone, les erreurs de cible et de runtime et le retrait du lanceur. Sur le poste du développeur, un nouveau terminal sous Node 20.19.5 retrouve la commande et lance la toolbox dans le projet. [Recette réelle et limites de qualification](REGISTRE-RECETTE-MANUELLE.md)

## Compléments non numérotés
- Vérifier si le choix environnement personnel/client/restreint influence réellement les recommandations ; ne pas présenter une sécurité non implémentée.
- Confirmer tests Memory manuels et preuves finales de désinstallation si disponibles.
- Préserver la navigation Espace pour multisélection et le fallback numéroté.
- Ne pas rendre les futurs skills quotidiens dépendants d'une longue commande de lancement ; conception distincte ultérieure.

## Séquence proposée
A installation/README → B bootstrap → C UX → D contexte. E prépare les mesures dès A et qualifie transversalement. Recette projet neuf puis non-régression du projet pilote avant validation Preview. Reprendre ensuite 04B catalogue, MCP, AST/cartographie, compatibilité. Pas de multi-agents ni de génération automatique de skills dans ce correctif.

**Clôture du correctif B sur le parcours du projet pilote sous Linux.**

- REC-021, REC-025, REC-026, REC-031 à REC-033 clôturées sur ce périmètre. La recette confirme le lancement direct, la découverte et l’appel du skill avec et sans service partagé. Le test automatisé vérifie également la commande manuelle et ses arguments. REC-055, déjà clôturée pour A, est reconfirmée sous Node 20.
- REC-022 clôturée par test automatisé sur cible fictive (une entrée Vite, deux sources).
- REC-019, REC-020, REC-023 et REC-024 implémentées. L’appréciation des libellés, du choix facultatif et des indications selon le répertoire courant ne figure pas dans le retour de recette.
- REC-027 reste ouverte pour le cas où le modèle ne trouve pas le skill. La recette du projet pilote couvre son activation réussie.

Périmètre et résultats détaillés dans la [recette du projet pilote](REGISTRE-RECETTE-MANUELLE.md#correctif-b--recette-du-projet-pilote-sous-linux).

## Correctif C — implémenté, recette visuelle humaine ouverte

| Observations | Changement livré |
|---|---|
| REC-007 à REC-009, REC-011 | Identité V1 Preview, navigation et progression, rôle du Core, formulation du parcours testé avec OpenCode |
| REC-012 à REC-015 | Projet et ressources en synthèse, action d’application mise en avant, commandes de reprise en sortie, distinction entre installation et bootstrap facultatif |
| REC-016 à REC-018 | Chemins relatifs groupés, contenu du nouveau fichier consultable avant accord, refus par défaut |

Les essais en pseudo-terminal vérifient le fonctionnement de ces écrans. Les onze observations attendent la validation visuelle humaine sur le projet pilote. [Extraits et protocole](recette-correctif-c.md)

## Correctif D — contexte projet

**D.1 validé.** Référence pour D.3 sur deux copies anonymisées du projet pilote au même état. A contient le Core seul, B ajoute le contexte anonymisé de 4 001 octets. Quatre sessions indépendantes sous OpenCode 2.4.1, agent `plan`, modèle de recette, une exécution par condition.

| Tâche | Variante | Entrée hors cache | Cache lu | Sortie | Total cumulé | Appels modèle / outils | Durée |
|---|---|---:|---:|---:|---:|---:|---:|
| Architecture | A | 10 254 | 22 144 | 624 | 33 022 | 4 / 9 | 23,7 s |
| Architecture | B | 21 985 | 22 016 | 638 | 44 639 | 4 / 7 | 21,2 s |
| Outils de test | A | 8 905 | 13 952 | 184 | 23 041 | 3 / 5 | 8,8 s |
| Outils de test | B | 8 956 | 13 952 | 187 | 23 095 | 3 / 5 | 11,5 s |

Les totaux additionnent entrée hors cache, cache lu et sortie sur la tâche. Raisonnement déclaré et écriture de cache à zéro. Les deux variantes ont identifié les quatre routes et distingué ESLint des tests applicatifs. Pour l’architecture, B a listé le dossier de documentation et demandé neuf fichiers sources en une commande. Pour les tests, B a trouvé une ligne du contexte par recherche. Ces résultats ne démontrent pas de gain causal. En D.3, comparer aussi l’exactitude et le volume des lectures.

**D.2 validé, recette de création clôturée sur le pilote.** Le skill privilégie les points d’entrée vérifiés, les rubriques facultatives et les renvois aux sources évolutives (REC-028, 034 à 037). Après création, il propose un lien dans le README existant avec accord distinct (REC-030, 040). La découverte sur un projet plus complexe reste ouverte (REC-042).

Recette locale sur deux copies anonymisées du projet pilote. La création a produit 515 octets et sept lignes, contre 4 276 octets pour le contexte d’origine. L’actualisation du contexte antérieur anonymisé a conservé à l’identique une contribution ajoutée pour la recette. Les étapes de proposition, refus du lien et acceptation séparée ont été exercées avec des accords simulés. Les empreintes du Core et le diagnostic sont restés intacts sur les deux copies. Cette recette porte sur l’application locale des instructions. La recette OpenCode a ensuite confirmé sur une copie isolée l’attente de l’accord humain, l’écriture exacte du texte approuvé et la proposition distincte du lien README. Réserve REC-035 : le modèle recopie encore trois versions du manifeste. [Recette de création et contrôles](REGISTRE-RECETTE-MANUELLE.md#d2--recette-opencode-sur-copie-anonymisée)

**D.3 terminé, clôture de D proposée à la revue humaine.** Le contexte optimisé a été lu spontanément pour l’architecture (REC-030, 039, 043). Pour les tests, le manifeste et une recherche ciblée ont suffi. Sur les deux tâches, l’exactitude est comparable entre A, B et C. REC-041 : aucun gain récurrent de consommation démontré. Les méthodes persistantes et REC-027 restent en E. [Mesures A/B/C, cache et limites](REGISTRE-RECETTE-MANUELLE.md#d3--comparaison-abc-sur-le-projet-pilote)

## E.1 — qualification sur fixture Linux

A à D validés sur le projet pilote selon le retour du développeur. E.1 vérifie la découverte persistante des quinze skills et trois activations ciblées sous OpenCode 2.4.1. La question fermée a abouti sans appel de skill. REC-027 est résolue sur le scénario testé. Le CLI fournit la consigne de reprise, l’hôte expose l’erreur et le modèle la restitue. Validation humaine de E.1 attendue avant E.2. [Versions, traces et limites](REGISTRE-RECETTE-MANUELLE.md#e1--qualification-des-méthodes-et-rec-027)

## E.2 — recette finale sur projet neuf

E.1 validé. REC-010 est expliqué et vérifié : le catalogue de production expose le Core seul. Une distribution de recette approuvée permet la sélection effective de Superpowers depuis la toolbox, sa résolution à froid et son retrait propre. Cette restriction bloque la promesse d’un Superpowers installable en production. Aucun changement du catalogue en E.2.

Sur Linux x86_64, la borne Node 22.18.0 passe la suite et le cycle Core. OpenCode 2.4.2 passe la résolution à froid, la découverte des quinze skills et le lancement direct. L’activation par le modèle est attestée sur 2.4.1 en E.1. Sur cible vide, le choix « Plus tard » répond à la proposition d’analyse encore affichée après installation. Point non bloquant. Avant E.3, recueillir le retour du projet pilote sur la préservation des fichiers, le contexte, Node et l’usage quotidien, puis faire valider E.2 et le périmètre annoncé. [Bilan et commandes du projet pilote](REGISTRE-RECETTE-MANUELLE.md#e2--recette-finale-sur-projet-neuf)

## E.3 — promotion de Superpowers

E.2 validé humainement sur le projet pilote et commité selon le développeur. REC-010 résolue dans la distribution normale. Le questionnaire permet de choisir Superpowers ou le Core uniquement. Les filtres d’assistant et de réseau, l’aperçu et la confirmation restent applicables. Le développeur confirme sur le projet pilote la sélection, l’installation et l’activation spontanée en nouvelle session OpenCode. E.3 clôturé et V1 Preview validée sous Linux x86_64 le 29 novembre 2026.

## W4 — stabilisation avant merge

Contre-revue du commit `b976d7b` par rapport à `main`. Les verdicts portent sur le code audité. La recette Windows des corrections est clôturée en W4.3 ; la non-régression Linux finale reste attendue avant merge. [Protocole et résultats W4](REGISTRE-RECETTE-MANUELLE.md#w4--stabilisation-avant-merge)

| Constat | Verdict | Correction ou preuve attendue |
|---|---|---|
| W4-01 | Confirmé | Identité prise sur le descripteur d’écriture. Substitution à octets identiques détectée. Mesures NTFS avant et après fermeture attendues sur les deux versions de Node. |
| W4-02 | Confirmé | Répertoires absolus hors du projet, destination réelle contrôlée et forme npm native complète. Découverte passive. |
| W4-03 | Confirmé | Le mode faisait l’objet d’une neutralisation totale sous Windows. Le mode observé participe de nouveau aux comparaisons. |
| W4-04 | Confirmé | Ressources ordinaires à lien unique, lecture bornée, identité revalidée et publication exclusive. |
| W4-05 | Confirmé | PATH externe pour les nouvelles installations. Le retrait historique conserve la lecture typée, la validation du marqueur, les entrées personnelles et la notification. Vérification du registre réel attendue sur Windows. |
| W4-06 | Confirmé | Résolution de Node par chemin absolu, npm associé au runtime, chemins système pour les outils Windows, expansion retardée désactivée. |
| W4-07 | Confirmé | La limite globale et les sondages de découverte disparaissent. La commande de lancement explicite utilise la même fonction que la toolbox. |
| W4-08 | Confirmé | Exécutables témoins placés dans un PATH isolé. Comparaison des arguments, du répertoire, du code de sortie et de la configuration de session. |
| W4-09 | Confirmé | Correspondance des descripteurs avec les chemins dans les injections. Scénarios après écriture réactivés sur Windows. |
| W4-10 | Confirmé | Rendu des caractères de contrôle et commandes de reprise adaptées au shell. |
| W4-11 | Confirmé pour les limites | Contrôles de liens, de taille et d’empreinte déjà présents. Nouvelle vérification du nom et des parents du catalogue. Documentation de l’ouverture Windows et des ACL du temporaire. |
| W4-12 | Restant à qualifier | Aucun constat portant cet identifiant dans le brief. |
| W4-13 | Confirmé | Réinstallation sans réécriture, vérification de toutes les ressources avant retrait, confirmation et reprise sur erreur. |

**Clôture Linux.** Le développeur a validé la recette Pop!_OS sur `9e6e64a`. Les ajustements issus de la recette masquent les instructions PATH quand le lanceur est accessible, évitent la confirmation de réinstallation à l’identique, acceptent `oui` quelle que soit la casse et orientent vers le retrait manuel en cas de changement de méthode. La qualification Windows W4 reste ouverte. [Recette Linux sur Pop!_OS](REGISTRE-RECETTE-MANUELLE.md#clôture-linux-sur-pop_os)

## W4.3 — recette Windows clôturée

Clôture du 2 décembre 2026 sur le poste du développeur. Les preuves automatisées et les observations sur poste réel sont distinguées dans le [registre](REGISTRE-RECETTE-MANUELLE.md#w43--recette-windows).

- **Automatisé** : typecheck réussi ; 167 tests sous Node 22.20.0, 158 réussites, 0 échec, 9 exclusions.
- **Poste réel** : installation sous PowerShell puis réinstallation sous Git Bash sans réécriture ; conservation du runtime épinglé (Node développeur 22.13.1, runtime du kit 22.20.0) et des empreintes des lanceurs ; configuration manuelle du PATH sans droits administrateur ; cycle projet réversible et confirmations en majuscules validées.

**Restant** : non-régression Linux finale avant merge, borne Node 22.18.0 à exercer sur poste réel, macOS, qualification des paramètres NEOGEN et de la configuration de sécurité d'OpenCode en W6. La consolidation documentaire W5 (README, guide technique, limites) accompagne cette clôture.

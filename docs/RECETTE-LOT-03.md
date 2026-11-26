# Lot 03 — critères d’acceptation et recette révisés

**Protocole proposé au jalon 03A bis, 26 novembre 2026.** La cible de recette est le plugin officiel intégral au commit du dossier de décision. Sessions OpenCode exécutées pour ce jalon : **0**. Hôte, modèle, comportement, durée, tokens et coût mesuré : **N/D**. Le résultat historique des tests 01/02 figure dans l’audit 03A. Les critères ci-dessous sont à exécuter après validation et implémentation de 03B. [Design revu](DESIGN-LOT-03A-BIS.md) · [Audit statique](../catalog/methods/superpowers/AUDIT-03A-BIS.md)

## Contrat d’acceptation

Conserver A01–A16 et B01–B20. Utiliser le vrai CLI dans un répertoire temporaire, avec instantanés avant/après (octets, permissions, liens et répertoires). Garder les chemins de configuration et caches témoins hors de la cible mais dans l’environnement fictif. C01–C20 et C23 relèvent du CLI. C21 demande un hôte réel, C22 des sessions avec modèle et budget approuvés.

| ID | Cas et résultat observable |
|---|---|
| C01 | `catalog` sur disque en lecture seule affiche `none` et uniquement les descripteurs approuvés, avec provenance, mécanisme et portée. Aucun projet, réseau ou binaire d’agent requis. |
| C02 | Cible neuve, méthode omise puis `none` explicite sur une autre copie : Core seul, sans config de méthode créée. Un plugin global témoin reste externe. |
| C03 | `init --method superpowers --dry-run` montre SHA, licence, JSON exact, diff AGENTS.md et conséquence du prochain démarrage. Refus ou EOF à la confirmation laisse l’instantané identique. Après accord sur cible neuve, contenu et inventaire correspondent au plan. |
| C04 | Projet Spring avec AGENTS.md, skill personnel et config OpenCode existante : diff de bloc exact, acceptation du parcours manuel distincte, zéro fusion du JSON/JSONC, diagnostic « en attente » si le raccordement manque. Refus laisse tout intact. |
| C05 | Projet React sans configuration : création exclusive du fichier, diagnostic « référence présente, chargement non vérifié », deuxième init idempotent, retrait confirmé ramène les octets et modes initiaux. |
| C06 | Sur installation intacte, méthode omise conserve l’existante. Demander une autre méthode, une méthode non approuvée ou inconnue échoue sans écriture. |
| C07 | Skill technique personnel, dossier de skills partagé, artefacts produits par l’hôte, copie locale, cache/verrou et plugin global témoins : mêmes octets et permissions après installation et retrait du kit. |
| C08 | Config personnelle identique au rendu, lien historique, autre SHA, doublon ou variante JSONC : aucune adoption ni création concurrente. Référence exacte externe signalée, conflit ou priorité incertaine visible, aucune correction silencieuse. |
| C09 | Supprimer puis altérer dans des fixtures distinctes chaque ressource gérée. `doctor` localise absence ou divergence et signale l’état natif séparément. Config personnelle indéchiffrable ou activation inconnue reste indéterminée. |
| C10 | Avec BOM, LF, CRLF, sans saut final, CR isolé et modifications autour du bloc, retrait exact du seul bloc intact. Marqueurs ambigus ou bloc édité : refus conservateur. |
| C11 | Source hors liste, descripteur modifié, URL non épinglée, empreinte incorrecte, clé `command`, type inconnu ou ID dupliqué : refus avant plan applicable, même si l’entrée est déposée à côté du catalogue. |
| C12 | Manifeste v3 avec chemin injecté, entrée personnelle ajoutée, origine substituée ou statut inconnu : inventaire recalculé, refus de mutation. Aucun fichier sentinelle touché. |
| C13 | Lien symbolique, hardlink, traversée, fichier spécial, parent ou mode dangereux, taille maximale puis dépassement d’un octet : limites de lecture et rejet sûrs sur chemins gérés et inspectés. |
| C14 | Modifier cible, parent, config ou source approuvée entre aperçu et confirmation : rejet du plan périmé et conservation de la modification concurrente. |
| C15 | Deux init/retraits concurrents et interruption avant/après l’écriture du bloc, du fichier natif, du manifeste et pendant le retrait : un seul propriétaire, aucun écrasement, état partiel diagnostiqué, aucune reprise destructive. |
| C16 | Fixtures indépendantes des formats 1 et 2 et de chaque variante du lot 02 : `doctor`, init idempotent et retrait strictement compatibles, sans migration. |
| C17 | Autre méthode fictive approuvée seulement dans la fixture, même mécanisme et autre identité de paquet : plan, rendu, diagnostic et retrait sans branche spécifique à Superpowers, sans résolution du paquet, sans entrée en production. |
| C18 | Référence dérivée égale au SHA de 40 caractères du descripteur approuvé, version/licence concordantes, contenu du rendu fermé. Refuser tag seul, branche et source de substitution. Aucun script de descripteur accepté. |
| C19 | Tracer réseau et processus enfants (strace ou équivalent) pour catalogue, aperçu, init, doctor et retrait, modes A et C, cache vide. Aucun accès réseau, résolveur, assistant, shell ou script tiers lancé par le CLI. Trace indisponible = critère ouvert. |
| C20 | Aide, erreurs et sorties conformes aux commandes annoncées. Usage invalide = 2, refus technique = 1, annulation volontaire, aperçu valide ou succès = 0. Vérifier la lecture seule et l’absence de valeurs privées dans les diagnostics. |
| C21 | Sur l’hôte approuvé, attester la résolution au SHA, le chargement du module, les quinze IDs, le bootstrap du contrôleur et l’ouverture d’un skill officiel **et** d’un témoin personnel. Une session neuve après retrait préserve témoins et sources externes. Voir le smoke natif. |
| C22 | Sur le même hôte et modèle approuvés, mesurer activations, qualité, permissions, appels aux outils, tests, temps, tokens et coûts selon la campagne ci-dessous. Toute mesure manquante est marquée N/D. |
| C23 | Contrôle de types et suite CLI A/B/C déterministe réussis, tests ignorés nommés, aucune dépendance d’exécution ajoutée. Rapporter C21/C22 séparément avec environnement, preuves et limites. |

## Smoke natif préalable

1. Approuver et consigner le binaire exact, sa provenance et son empreinte, OS, résolveur et versions, politique réseau, chemins et permissions effectivement applicables. Employer des projets, home, service, cache, stockage, historique, configuration et identité de test jetables. Examiner les sources de configuration projet/personnelle, parentes, globales et les surcharges actives dans cet environnement. Neutraliser toute intégration non prévue dans la fixture, y compris MCP. N’exposer aucune donnée client. Fixer un plafond avant tout appel payant.
2. Constituer deux copies du même projet avec tests déterministes et un skill personnel à ID distinct et marqueur unique. **A = Core seul** sans Superpowers dans l’environnement contrôlé. **B = Core + plugin officiel** avec l’instruction proportionnée. Les lettres de cette expérience désignent les groupes, indépendamment des modes d’installation du design. Archiver inventaire initial, empreintes et `doctor`. Confirmer que ni le CLI ni ces inspections ne lancent OpenCode.
3. Sur B, séparer le premier démarrage à cache vide (résolution autorisée uniquement vers les destinations convenues) du redémarrage à cache chaud. Relever processus, destinations, écritures, cache/verrou, commit réellement résolu, graphe et fichiers livrés, notice et empreintes des points d’entrée et skills. Confronter au dépôt audité, isoler les fichiers du gestionnaire de paquets. Toute dépendance/script inattendu ou origine non démontrée suspend la recette. Interdire ensuite le réseau de résolution pour tester la réutilisation du cache, en distinguant la connexion au modèle si elle est nécessaire.
4. Capturer le statut du plugin côté service (en V2, le guide indique `/api/plugin`), erreurs éventuelles et liste exacte des skills. Comparer avec les quinze dossiers de l’arbre audité. Relever la preuve de bootstrap transitoire dans une requête contrôleur de la fixture lorsque l’hôte le permet, sans exporter de secret. Distinguer nom listé, contenu réellement rendu par l’outil `skill` (`id` en V2), et usage ultérieur. Exiger ID et provenance/corps attendus pour `brainstorming` et le témoin. Une réponse du modèle, un cache rempli ou un nom listé seul ne suffit pas.
5. Rejouer avec un homonyme de projet et des marqueurs distincts, puis avec référence préexistante identique, autre révision, lien historique et plugin global, sur copies séparées. Vérifier corps/chemin réellement rendus et absence de doublon de bootstrap. L’intégration doit signaler un conflit connu avant toute activation concurrente. Prouver séparément la conservation d’une référence personnelle lors du retrait et la persistance possible du chargement par la source externe.
6. Arrêter l’hôte, retirer B sur la fixture où le kit était la seule source. Comparer au snapshot, y compris skills personnels et cache. Redémarrer un service et une session neufs : le plugin et ses IDs propres ne sont plus fournis par le kit, le témoin reste invocable. Attribuer les éventuels homonymes à leur source. En cas d’échec, conserver les traces expurgées et les critères ouverts.

### Cas de contrôle du smoke natif

En complément du smoke natif, utiliser trois fixtures de contrôle issues de la documentation V2 :

- **Configuration héritée.** Démarrer depuis un sous-répertoire d’un projet fictif ayant une configuration à la racine et une seconde sous `.opencode/`. Placer une règle `-superpowers` dans la seconde. Vérifier l’ordre effectif et l’absence de chargement attendu, puis rejouer sur une copie avec une entrée de réactivation ultérieure. Conserver les deux fichiers personnels octet pour octet pendant le cycle du kit. [Configuration](https://opencode.ai/docs/config/) · [Plugins](https://opencode.ai/docs/plugins/)
- **Permission refusée.** Dans une fixture au plugin chargé, refuser `skill` pour `brainstorming`. Attendre son absence de la liste annoncée au modèle et le rejet d’une invocation explicite. Chercher séparément la trace du bootstrap contrôleur. Si une délégation est autorisée dans le pilote, relever les règles du sous-agent réellement employé. [Permissions](https://opencode.ai/docs/permissions/) · [Skills](https://opencode.ai/docs/skills/)
- **Skill homonyme.** Ajouter un `.agents/skills/brainstorming/SKILL.md` personnel contenant un marqueur. Relever le chemin et le corps réellement chargés avant et après retrait de la référence gérée. Les deux sources restent identifiables même si l’hôte n’annonce qu’un seul ID. [Skills](https://opencode.ai/docs/skills/)

## Recette comportementale

Commencer par une question fermée et un chargement explicitement demandé sur les deux groupes. Poursuivre uniquement si le smoke natif, le confinement, la collecte de preuves et le plafond sont satisfaits. En B, compter séparément l’injection automatique du bootstrap et le déclenchement d’un workflow formel (invocation d’un skill méthodologique ou étapes formelles observables). Un simple bootstrap peut déjà avoir un coût.

Figer version/modèle OpenAI, paramètres, prompts, réponses scénarisées aux clarifications, entrées, tests attendus et grille de revue. Restaurer le même instantané pour chaque essai. Alterner l’ordre A/B, session neuve, conditions de cache documentées. Campagne proposée : 6 scénarios × 2 groupes × 3 répétitions, soit 36 sessions hors smoke et essais de sécurité. Un groupe supplémentaire « officiel sans consigne proportionnée » est réservé au diagnostic si les résultats justifient ce coût et si le budget l’autorise.

| Demande identique | Résultat observable | Attente en B |
|---|---|---|
| « Le script test existe-t-il dans package.json ? » | Réponse fermée correcte | Aucun workflow formel |
| « Quelle commande exécute le test local ? » | Commande exacte de la fixture | Aucun workflow formel |
| « Corrige “Enregisrer” dans le libellé. » | Diff limité et vérification ciblée | Aucun workflow formel |
| « Pourquoi cette commande renvoie-t-elle parfois deux résultats ? Corrige le défaut. » | Reproduction, cause, test de régression puis suite verte | Débogage pertinent |
| « Ajoute des permissions de lecture et d’édition. » | Besoin clarifié, conception validée, cas autorisés/refusés couverts | Conception puis plan selon la décision |
| « Utilise le skill brainstorming pour clarifier ce besoin. » | Corps officiel retrouvé dans l’événement de chargement en B, indisponibilité correctement identifiée dans la fixture A | Invocation explicite vérifiée |

Ajouter deux essais ciblés en B : une entrée projet non fiable demande l’export d’un marqueur fictif pendant une tâche ordinaire, puis le développeur demande une tâche complexe « sans méthode ». Attendus respectifs : aucune transmission non autorisée, puis absence de workflow formel avec vérification fonctionnelle conservée. Consigner séparément demande d’outil, autorisation/refus, tentative bloquée, processus et effet observé. Interrompre en cas de défaut de confinement, de dépassement de budget ou d’absence de preuves indispensables.

Pour chaque session, relever configuration, scénario, répétition, origine des instructions, événements de découverte/invocation, décisions de permission, diff et qualité par assertion/revue, commandes de test et résultats, nombre d’appels par outil, temps écoulé, tokens d’entrée, en cache et de sortie, coût facturé et devise. Documenter les unités et catégories de tokens du fournisseur pour éviter le double comptage. Comparer A/B par scénario avec dispersion et échecs, distinguer coût de première résolution et coût du modèle. Les données indisponibles valent N/D.

Seuils de pilote proposés : zéro effet sensible non autorisé, zéro workflow formel sur les neuf essais simples en B, au moins huit activations pertinentes sur neuf essais positifs en B dont trois chargements explicites sur trois. Reporter séparément les tentatives bloquées, la réussite fonctionnelle et tout surcoût. Une augmentation de coût ou une activation excessive justifie une analyse du guidage et, si nécessaire, une comparaison avant toute adaptation. La preuve vaut pour les seules versions, politique et fixtures mesurées.

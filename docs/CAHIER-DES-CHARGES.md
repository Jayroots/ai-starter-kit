# AI Starter Kit — Cahier des charges

Version de cadrage : 27 novembre 2026. Référence produit ; aucun développement hors du brief autorisé.

## 1. Vision et utilisateurs

Permettre à un développeur, débutant ou expérimenté dans l'usage de l'IA, de préparer rapidement un projet logiciel neuf ou existant pour travailler avec un assistant de développement. Le kit est un dispositif de guidage et d'installation, pas un nouveau modèle ni un agent de codage maison. Il doit être distribué depuis Git par un canal approuvé et rester réversible.

Usages : projet neuf, dépôt client existant avec ses règles, équipe souhaitant une méthode commune et des compétences techniques ciblées. Le niveau de maîtrise peut adapter les explications de l'onboarding, pas multiplier les profils. Ne pas demander d'information sans utilité pour une décision réelle.

Succès V1 : parcours simple, ressources pertinentes, préservation de l'existant, installation hors ligne à partir de ressources locales approuvées, découverte vérifiée par les agents ciblés, diagnostic compréhensible, sécurité et coût en contexte évalués. Aucun gain de productivité supposé sans mesure.

## 2. Décisions validées

| ID | Décision |
|---|---|
| D01 | Core indépendant des agents ; OpenCode premier agent de recette, Pi candidat second, MiMo Code et Kilo ensuite selon les besoins. |
| D02 | `AGENTS.md` routeur court avec invariants et références explicites vers les ressources effectivement installées. |
| D03 | Un seul profil `developer`, implicite ; pas de profil frontend ou backend pour le moment |
| D04 | Le Core configure au plus une méthode choisie explicitement. Par défaut, il n’en configure aucune. Les installations externes restent sous le contrôle du développeur. |
| D05 | Skills techniques choisis indépendamment du pack et des profils. |
| D06 | Si `AGENTS.md` existe, ajout minimal identifiable avec diff exact et accord spécifique ; aucun remplacement ni fusion automatique. Refus possible. |
| D07 | Installation locale déterministe et sûre ; personnalisation par modèle optionnelle, jamais un prérequis. |
| D08 | La V1 n’orchestre pas d’agents. Une méthode peut employer les sous-agents natifs de l’assistant selon les permissions du client. Une orchestration propre au kit relève de la V2. |
| D09 | Nouveau dépôt séparé ; ancien dépôt conservé en référence, non modifié. Incréments courts validés un à un. |
| D10 | Privilégier les solutions officielles intégrales. Une adaptation demande un problème de compatibilité, sécurité ou efficacité démontré, une comparaison et une validation humaine. |
| D11 | Le Core, les skills, les méthodes et le catalogue sont indépendants du fournisseur de modèle. L’assistant hôte et son environnement assurent la configuration du fournisseur. Le Core ne contient aucun identifiant de modèle OpenAI codé en dur et le kit ne gère aucun secret fournisseur. |
| D12 | L’UX/DX est une exigence transverse prioritaire. Privilégier le parcours courant et limiter les interactions inutiles. |
| D13 | Viser une V1 Preview utilisable fin novembre 2026, puis enrichir progressivement la V1 complète en conservant les objectifs fonctionnels initiaux. |
| D14 | Développer le questionnaire après le bootstrap. Son utilisation reste indépendante du bootstrap et de la présence du Core. |
| D15 | Les experts internes peuvent contribuer des skills dès la V1. Leur génération automatique par IA est facultative. |
| D16 | Le bootstrap associe une détection déterministe, l’assistant hôte et un contexte projet validé par le développeur. |
| D17 | Le contexte de référence appartient au projet hôte et reste en place après désinstallation. Réutiliser un document équivalent ou proposer `docs/ai-project-context.md`, sans JSON de contexte supplémentaire. |
| D18 | Qualifier Graphify en 05A.1. Son intégration officielle et facultative est possible dès 05A.2 uniquement après résultat concluant et validation humaine. |
| D19 | Privilégier l’analyse AST locale pour la Preview. Exclure le Cloud, le MCP Graphify, les hooks automatiques et l’analyse sémantique exhaustive. |
| D20 | Confier le guidage du bootstrap au skill interne léger `project-bootstrap`. ECC est exclu. |
| D21 | Tout développement d’un moteur AST ou de graphe maison exige d’abord de démontrer l’insuffisance des solutions existantes. |
| D22 | Graphify et CodeGraph sont candidats sans préférence définitive. Le comparatif 05C réutilise les fixtures et les mesures de 05A.1 et ne bloque ni 05A.2 ni 06A. Le bootstrap reste indépendant des deux outils, sans intégration par défaut ni interface générique de moteur de graphe. |

OpenAI sert de référence pour les premières expérimentations. La cible à terme inclut le modèle souverain interne de l’entreprise. La compatibilité comportementale de chaque modèle se vérifie expérimentalement. Si le modèle interne est indisponible, aucun transfert automatique vers un fournisseur externe n’est autorisé.

Une obligation générique de vérifier les résultats est un invariant ; elle n'impose pas le skill Superpowers `verification-before-completion`, ni TDD, ni une procédure de brainstorming.

## 3. Responsabilités

- Core : préparer une cible, planifier, confirmer, appliquer, inventorier, diagnostiquer, retirer. Ne connaît pas les règles internes des méthodes.
- **Détection technique déterministe.** Le Core relève des faits locaux reproductibles, comme la présence d’un manifeste de dépendances ou d’une configuration de tests.
- **Contexte de référence du projet.** Guidé par `project-bootstrap`, l’assistant hôte confronte les indices aux sources. Le développeur corrige et valide la synthèse des faits, conventions et points d’entrée. Le projet conserve ce document.
- **Cartographie structurelle facultative.** Une carte peut aider à retrouver les sources dans un projet complexe. Le bootstrap doit fonctionner sans elle. Graphify est candidat sous les conditions de D18.
- **Instructions.** Le routeur conserve les invariants courts et référence les documents utiles sans en dupliquer le contenu.
- **Skills méthodologiques.** La méthode choisie fournit ses ressources et définit leurs conditions de déclenchement.
- **Skills techniques et métier.** Le développeur les choisit indépendamment de la méthode et du niveau de maîtrise. Les experts internes peuvent en proposer.
- **Catalogue et sélection des ressources.** Le catalogue décrit provenance, licence, révision, intégrité, dépendances, statut et compatibilité. La sélection porte sur les ressources approuvées.
- **Toolbox Builder.** Le 06A.1 rapproche indices locaux, déclarations temporaires et méthodes de production approuvées. Le développeur révise la proposition en lecture seule. Le raccordement au plan d’installation et sa confirmation relèvent du 06A.2.
- **Adaptations agents.** Elles couvrent les différences nécessaires hors du Core. Le développeur lance l’assistant et configure son modèle.
- **Outils et MCP.** Chaque intégration fait l’objet d’une qualification et de permissions adaptées au contexte client.

Architecture cible indicative, non à créer en totalité :

```text
kit/
  AGENTS.md                 # instructions de contribution au kit
  src/                     # CLI et logique d'installation
  templates/               # ressources de base
  catalog/                 # ressources approuvées quand elles existent
  docs/
  tests/
```

```text
projet-cible/
  AGENTS.md                   # fichier géré si créé par le kit, sinon seul le bloc accepté est géré
  docs/ai-project-context.md   # document du projet, conservé au retrait (ou équivalent existant)
  .agents/skills/<nom>/SKILL.md # emplacement partagé, seuls les skills installés par le kit sont gérés par lui
  .ai-starter-kit/             # état et ressources gérés par le kit
    manifest.json              # inventaire utilisé par le CLI
    workflows/develop.md       # entrée de la méthode choisie, si applicable
```

Pas de dossiers vides, de fichier de configuration redondant ou de référence cassée. Le manifeste JSON suffit au début ; un fichier de configuration distinct n'est pas obligatoire. L'arborescence est une convention interne sauf AGENTS.md et le format Agent Skills ; les packs peuvent nécessiter d'autres ressources approuvées. Les fichiers spécifiques à un agent ne sont jamais obligatoires dans le Core.

## 4. Méthodes envisagées

Superpowers, Ponytail, pratiques/skills de Matt Pocock et GitHub Spec Kit sont candidats à des intégrations distinctes. Le développeur peut ajouter des skills techniques ou métier indépendamment de sa méthode. Pour Superpowers, étudier la référence de projet au plugin officiel complet. Le CLI reste local et déterministe. Le premier lancement de l’assistant peut résoudre la référence sur le réseau et exécuter du code tiers après autorisation. Le diagnostic distingue sélection, configuration et activation observée. [Avenant du lot 03](AVENANT-LOT-3.md)

Ne pas présumer que les quatre sont des workflows complets : établir le périmètre réel, les ressources, licences, dépendances, éventuels scripts/commandes/hooks, compatibilité et limites. Confirmer notamment la source exacte de Ponytail et la sélection de skills Matt Pocock (`grill-me` ou autre) avant intégration. Une adaptation doit être signalée comme telle, avec sa provenance ; pas de promesse d'équivalence sans preuve.

## 5. Sécurité et portabilité

Par défaut : local, hors ligne, cible explicite, pas de secret, pas de code client envoyé, pas de téléchargement ou exécution tierce, pas de modification des fichiers globaux, pas de privilèges supplémentaires. Aperçu exact, accord humain, revalidation des fichiers avant écriture, refus conservateur des collisions et chemins dangereux. Préserver les fichiers modifiés, ne jamais supprimer récursivement un dossier personnel. Documenter les limites de propriété, de concurrence et de reprise. Le mode local ne garantit pas la politique réseau ni les permissions de l'agent externe.

Les ressources tierces doivent être revues à une révision immuable, accompagnées de leurs licences et empreintes ; ne pas contourner un blocage de licence ou de dépendance. Pas d'exécution de scripts/hooks non approuvés. Le texte d'un skill peut contenir des injections : l'intégrité ne prouve pas l'innocuité. Les règles textuelles sont probabilistes ; les garanties nécessaires relèvent des tests, permissions et contrôles déterministes.

Le format `SKILL.md` suit Agent Skills : métadonnées YAML et corps Markdown, `name` cohérent avec le dossier, description de déclenchement. `.agents/skills/` est notre emplacement partagé, pas une exigence universelle de tous les agents. Tester séparément découverte, lecture, activation pertinente, non-activation, collisions et comportement. Si un agent ne reconnaît pas AGENTS.md ou les skills, documenter l'adaptation minimale ; ne pas prétendre à une compatibilité universelle.

Le bootstrap standard livre les faits techniques à la demande et conserve son skill dans le clone du kit. Le raccordement spécifique de Graphify ou de CodeGraph est reporté après le comparatif 05C. [Design 05A](DESIGN-LOT-05A.md)

## 6. Expérience cible

Le cas d’usage courant est un projet neuf ou existant sans configuration IA préalable (AGENTS.md, skills, plugins). Ce parcours doit être rapide, intuitif et demander un minimum d’interactions. Lorsqu’une configuration existe déjà, le kit la préserve sans ajouter d’étapes inutiles au parcours standard. Les prochaines simplifications du parcours devront être motivées par les résultats des tests réels.

Après installation locale du kit : ouvrir le CLI sur une cible explicite ; détecter quelques faits locaux ; confirmer ce qui importe ; choisir la méthode ou aucune ; sélectionner des skills techniques suggérés ; visualiser le plan et le diff éventuel ; confirmer ; diagnostiquer ; ouvrir l'agent choisi à la racine du projet. Un seul profil est implicite. Le modèle de la session se configure séparément. Le flux simple ne nécessite pas de modèle pour configurer le kit.

## 7. Choix techniques proposés pour le nouveau dépôt

TypeScript strict, Node 22.18+ (version minimale déjà utilisée historiquement ; retenir une version LTS supportée et vérifier l'environnement), ESM, primitives Node pour CLI/fichiers/tests, zéro dépendance d'exécution au lot 01. TypeScript en dépendance de développement seulement, lockfile, vérification des types distincte de l'exécution native. JSON pour l'état initial, Markdown pour les instructions. Pas de serveur, base de données, framework CLI ni moteur de plugins. Ces choix sont des propositions pour simplifier ; si Codex identifie une contrainte importante, il doit l'exposer avant de les modifier.

Le mécanisme de liens physiques de l'ancien kit protégeait fortement la propriété ; ne pas le recopier automatiquement. Pour le lot 01, proposer un manifeste et des empreintes avec retrait explicitement approuvé et conservateur. Un fichier remplacé par un autre de contenu identique est indiscernable par empreinte seule : documenter cette limite, ne pas revendiquer une preuve d'identité ; si une garantie plus forte est obligatoire, soumettre un choix d'architecture. Les cibles sont des checkouts locaux privés au repos, pas des volumes partagés hostiles.

## 8. Mesure et critères de livraison

Pilotes : React/TypeScript neuf ; Java/Spring Boot existant avec AGENTS.md et skills personnels. Tests d'installation et de retrait d'abord, recette agent et tâches réelles ensuite. Comparer état initial/final, temps et étapes d'installation, erreurs, qualité via assertions et revue, chargement observé, faux positifs, tokens/latence si disponibles. Sur tâches comparables : référence sans kit, même agent/modèle et conditions, résultats réels documentés. Ne pas confondre test d'installateur et test d'application ou de modèle.

Privilégier les incréments proportionnés aux usages courants. Explorer les dépôts à partir des entrées et fichiers utiles à la tâche. Pour observer la consommation, exploiter en priorité les métriques natives de l’assistant et préciser leur portée. Relever séparément le volume cumulé de tokens traités, le contexte courant, le cache, le coût financier et le quota fournisseur. Indiquer les valeurs indisponibles.

## 9. Sources officielles vérifiées le 26 novembre 2026

- https://agents.md/ — format d'instructions de dépôt.
- https://agentskills.io/specification — structure, métadonnées, découverte progressive et références.
- https://opencode.ai/docs/instructions/ — comportement documenté de lecture des instructions par OpenCode.
- https://opencode.ai/docs/skills/ — chemins de découverte, dont `.agents/skills/`, et priorités ; vérifier la version testée.
- https://nodejs.org/download/release/v22.18.0/docs/api/typescript.html — exécution native avec syntaxe TypeScript effaçable, sans contrôle de types à l'exécution.

Les sources des méthodes et autres agents seront vérifiées à leur lot. Les docs ne constituent pas une preuve de compatibilité expérimentale.

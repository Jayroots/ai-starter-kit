# Lot 03A bis — décision d’intégration soumise à validation

**Proposition du 26 novembre 2026.** Offrir le Core seul par défaut. Pour le premier pilote, proposer le plugin officiel complet sur une seule version approuvée d’OpenCode V2. Le CLI installe une configuration locale explicite. OpenCode prend ensuite en charge la résolution et le chargement sous l’autorité du développeur. Une incompatibilité démontrée pourra justifier une adaptation après comparaison et validation. Les cinq textes de 03A restent consultables dans l’historique du design.

| Livrables de l’avenant | Où les vérifier |
|---|---|
| 1–3. Audit, dépendances/actions et risques | [Audit du code épinglé](../catalog/methods/superpowers/AUDIT-03A-BIS.md) |
| 4–8. Modes, recommandation, contrat, configuration et cycle de vie | Sections suivantes de ce document |
| 9 et 11. Critères C01–C23 et protocole | [Recette CLI, native et comportementale](RECETTE-LOT-03.md) |
| 10 et 12. Plan 03B et décisions ouvertes | Deux dernières sections de ce document |

## Choix du mode d’intégration

| Mode | Travail du CLI | Installation et effets hors CLI | Décision proposée |
|---|---|---|---|
| A — référence Git officielle au commit | Prévisualiser la référence et créer au plus un fichier de configuration OpenCode de projet, ou proposer le raccordement manuel. | Première résolution potentiellement en réseau, cache/verrou de l’hôte, exécution JS dès que la configuration devient effective. Un cache chaud ne prouve pas l’installation hors ligne. | Premier pilote si l’hôte, le réseau, le chargement et les limites du client sont acceptés. Fidélité amont sans fork ni gestionnaire de paquets dans le Core. |
| B — copie locale officielle préapprouvée | Ultérieurement référencer un répertoire absolu fourni par l’administrateur. | Approvisionnement distinct, copie complète avec notice, vérifiée au commit et à l’arbre, lecture seule pour l’hôte, chemin stable. En V2 la racine contient `index.js`, `package.json`, `.opencode/plugins/` et `skills/`. Le guide indique que 2.0.4/2.0.7 rejettent le chemin direct au JS et que `~` n’est pas développé. | Possible pour un client qui refuse la résolution distante et accepte le plugin. Tester à cache vide avec réseau fermé et vérifier les octets et modes réellement lus. Distribution, mise à jour, protection et révocation de la copie demandent un propriétaire. Différer ce mode. |
| C — Core seul (`none`) | Appliquer le parcours local des lots 01/02. | Aucune référence de méthode écrite par le kit. Les plugins et skills personnels ou globaux restent sous le contrôle du client. | Disponible même sans OpenCode, avec réseau fermé ou plugin interdit. |

**Exemple B pour la revue.** Sur une fixture Unix, la forme locale proposée serait `{"plugins":["/opt/approved/superpowers/22f0b463e7a5e579904dd6211a520321035526f7"]}`. Le nom du répertoire ne suffit pas à authentifier son contenu. Avant chargement, comparer l’inventaire, les modes et les octets de la distribution aux blobs de l’arbre approuvé, y compris la notice, le bootstrap, les scripts et les quinze skills. Refuser les ajouts inattendus et les liens sortants. Fournir ensuite cette copie en lecture seule et conserver la preuve de provenance avec la distribution. Retirer la référence de projet laisse la copie sous la responsabilité de son distributeur.

## Contrat déclaratif minimal

Exemple de **candidat**, fourni dans le document pour revue. L’inscription en production exige une décision humaine. Un descripteur ne peut ni s’approuver lui-même ni déterminer une destination d’écriture.

```json
{
  "format": 1,
  "id": "superpowers",
  "kind": "method",
  "upstream": {
    "repository": "https://github.com/obra/superpowers",
    "release": "v7.0.2",
    "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
    "license": "MIT"
  },
  "integration": {
    "mechanism": "native-plugin",
    "agent": "opencode",
    "configDialect": "v2",
    "package": "superpowers"
  },
  "security": {
    "executesHostCode": true,
    "firstResolutionMayUseNetwork": true
  },
  "audit": "reviewed-static"
}
```

- La racine de confiance locale associe ID et empreinte SHA-256 des octets du descripteur approuvé. Elle appartient à la distribution du kit. Le descripteur fournit provenance, révision immuable et contraintes à afficher. La compatibilité déclarée est un dialecte candidat. La matrice de recette associera version exacte, résultat et date. Un statut statique ne vaut pas homologation d’un assistant. Un clone compromis invalide cette racine.
- Valider avant toute planification les clés et types fermés, les IDs simples et uniques, le commit de 40 hexadécimales, la taille bornée, l’empreinte et l’autorisation explicite de la source exacte. Construire la référence à partir du paquet, du dépôt HTTPS approuvé et du commit. Refuser branche, tag seul, `latest`, URL avec identifiants, chemin arbitraire, alias inconnu, champ de commande, hooks ou extensions inconnus. Les règles de sécurité résultent du mécanisme, même si un descripteur tente de les affaiblir. `catalog` liste uniquement les sélections autorisées, plus `none`.
- Un seul rendu `native-plugin` en 03B. La fixture fictive utilise ce rendu avec un autre ID et une racine de confiance de test. Le catalogue ne charge aucun module JavaScript fourni par un descripteur. `skills` pourrait ensuite décrire des contenus techniques/métier ou internes indépendants de la méthode. `native-cli` demanderait une revue spécifique des commandes, entrées et effets (par exemple pour Spec Kit). Ces valeurs sont refusées par le parseur du lot 03. Les sources et mécanismes de Ponytail et Matt Pocock restent à qualifier. Le contexte projet, les accès MCP et l’orchestration V2 ont leurs propres responsabilités.

## Configuration de projet et consentement

Exemple proposé de fichier minimal neuf `opencode.json` à la racine du projet pour le dialecte V2. La syntaxe de la référence suit le guide de v7.0.2. La découverte exacte de ce fichier sur le binaire choisi constitue une condition du pilote.

```json
{
  "plugins": [
    "superpowers@git+https://github.com/obra/superpowers.git#22f0b463e7a5e579904dd6211a520321035526f7"
  ]
}
```

Le guide de cette révision documente la clé singulière `plugin` pour V1 et le répertoire absolu pour B. Choisir un seul dialecte dans le catalogue rend `--agent` superflu dans ce lot. Afficher « OpenCode V2 » et la version qualifiée dans l’aperçu. Ne pas lancer OpenCode pour détecter la version. En cas de version inconnue du développeur ou incompatible, conserver le mode C jusqu’à identification. [Guide amont au commit](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/docs/README.opencode.md)

| Situation lors du plan | Comportement proposé |
|---|---|
| Projet sans configuration applicable connue | Présenter le chemin, le JSON exact, la provenance, la licence et le risque de téléchargement/exécution lors de la prise en compte par l’hôte. Obtenir l’accord pour rendre la référence active au prochain chargement. Réaliser l’opération avec l’hôte arrêté si un service surveille la cible. Création exclusive après revalidation. Aucun modèle, fournisseur, MCP ou permission ajouté. |
| Configuration personnelle du projet (`opencode.json`, variante JSONC, emplacement additionnel connu de la version) | Préserver octets et mode. Montrer uniquement la clé et la référence à raccorder dans le bon dialecte. Après acceptation explicite du parcours manuel, mémoriser la sélection et laisser l’utilisateur réaliser l’édition. Refus du plan = zéro écriture. Une configuration illisible, avec commentaires non pris en charge, substitutions ou plusieurs sources ambiguës donne « à vérifier manuellement ». Ne pas évaluer ses expressions ni afficher ses valeurs sensibles. |
| Référence exacte déjà présente dans un fichier personnel | La signaler comme externe. Ni doublon, ni prise de propriété, même si les octets sont ceux du rendu minimal. Une attestation manuelle ne prouve pas le chargement. |
| Autre révision, branche, alias local, doublon ou ancien lien de plugin/skills | Signaler le chemin ou le type de conflit connu et suspendre le raccordement. Le client arbitre dans sa configuration. Réexaminer le plan ensuite. Aucune purge du cache et aucune migration de liens par le CLI. |
| Sources hors cible | Inspecter dans le périmètre autorisé les noms des configurations et des entrées de découverte de projet (dont `.opencode/plugins`, `.opencode/skills`, `.agents/skills`), sans suivre de lien. Prendre en compte les configurations parentes/globales, services, chemins supplémentaires et surcharges d’environnement dans la pré-vérification humaine du pilote. Le CLI n’explore pas le home ni les secrets pour prouver une absence globale. Sources inaccessibles ou précédence incertaine = visibilité partielle, à lever avant activation. |

Avant de proposer la création de `opencode.json`, inspecter les quatre noms de projet : `opencode.json`, `opencode.jsonc`, `.opencode/opencode.json` et `.opencode/opencode.jsonc`. OpenCode V2 fusionne d’abord les configurations directes des ancêtres, puis celles sous `.opencode/`, du plus éloigné au plus proche dans chaque groupe. Les tableaux `plugins` se cumulent. Les fichiers JS/TS et les paquets immédiatement sous un dossier `.opencode/plugins/` découvert constituent une autre voie de chargement. Un fichier racine neuf ne permet donc pas de déduire la configuration effective. [Configuration](https://opencode.ai/docs/config/) · [Plugins](https://opencode.ai/docs/plugins/)

Si le développeur souhaite désactiver Superpowers tout en conservant son installation, V2 documente l’entrée ordonnée `-superpowers` pour l’ID exporté. Une entrée ultérieure peut le réactiver. Présenter cette option au propriétaire de la configuration en cas de besoin : le CLI n’écrit pas de règle de désactivation dans un fichier personnel. Vérifier le résultat côté service. [Plugins](https://opencode.ai/docs/plugins/)

Pour Superpowers uniquement, soumettre ce texte court dans le fichier ou bloc AGENTS.md déjà géré par le kit, avec le diff et le consentement du lot 02 en présence d’un fichier personnel :

> Réponds directement aux questions simples et traite les micro-corrections sans workflow formel. Pour une tâche complexe, applique la méthode Superpowers officielle. Respecte la demande explicite du développeur de travailler sans méthode.

Ce texte laisse intacts les quinze skills et leur bootstrap. Le coût du bootstrap existe même sans invocation ultérieure. Les contrôles de sécurité reposent sur les permissions de l’hôte et du système. Les sous-agents éventuels sont ceux d’OpenCode. La recette mesure séparément le guidage et ces contrôles.

## Manifeste format 3 et cycle de vie

| Champ proposé | Sémantique et contrôle |
|---|---|
| `format`, `kitVersion`, `state` | Format 3, version du producteur, état final `installed`. Une opération interrompue est diagnostiquée avant toute nouvelle mutation. |
| `method` | `{ "id": "none" }` ou ID, release, commit approuvé et SHA-256 du descripteur. Aucune mise à niveau implicite si le catalogue évolue. Conserver les références de lecture/retrait des versions installées. |
| `native` | Choix effectué à l’installation : aucun, config créée par le kit, ou raccordement personnel/externe. Assistant et dialecte dérivés du descripteur. Un raccordement manuel accepté reste en attente tant que la référence n’est pas constatée. |
| `resources`, `createdDirectories` | Uniquement le fichier ou bloc AGENTS.md et, le cas échéant, le fichier natif **créé**. Mode, origine, empreinte des octets ou du bloc, convention EOL et séparateur conservés. Pour les répertoires, seulement ceux créés pour le kit. Jamais de copie native, de skill personnel, de configuration globale, de cache ou de verrou OpenCode. |
| Observation courante | `doctor` recalcule en lecture seule la présence, l’intégrité et la référence observable : présente-gérée, présente-externe, manquante, divergente, ambiguë ou en attente. Il indique séparément « chargement non vérifié » et « activation non vérifiée ». La recette peut attester un chargement et une invocation **pour une session et une version précises** dans son rapport. Aucun booléen persistant dans le manifeste ne transforme cette observation en garantie permanente. |

1. **Sélection et aperçu.** Sur cible neuve, sans option ou avec `--method none`, Core seul. Sur cible installée, option omise conserve la sélection, même méthode intacte idempotente, changement explicite refusé jusqu’au retrait contrôlé. `catalog`, `doctor`, `--dry-run` et un refus ne modifient aucun octet. L’aperçu distingue le raccordement manuel de la création d’un fichier par le kit.
2. **Application.** Contrôler identité, liens, permissions, tailles et état de la cible et des sources approuvées avant et entre mutations. Valider à nouveau le plan consenti. Réserver le répertoire du kit exclusivement, écrire le fichier ou bloc, créer la configuration en dernier parmi les ressources, publier le manifeste complet en dernier. Un dossier réservé incomplet ou un verrou préexistant bloque la reprise automatique. Sur incident, conserver les éléments observés pour inspection et récupération explicite. Ne jamais relancer l’hôte après une application partielle.
3. **Installation native et activation.** Après contrôle du résultat, le développeur lance ou redémarre l’hôte selon sa politique. La résolution place éventuellement le paquet dans son cache. Le chargement enregistre les hooks, la découverte expose les skills, leur invocation et les actions qui suivent se vérifient en session. Le CLI termine son rôle avant ces étapes.
4. **Désactivation et retrait.** Arrêter la session/service actif. Prévisualiser le retrait de la référence gérée et des seules ressources appartenant au kit, puis exiger confirmation. Recalculer l’inventaire permis depuis la racine de confiance avant de supprimer un octet. Si le fichier natif géré a été personnalisé, bloquer le retrait automatique et montrer la divergence. Si la référence appartient à un fichier personnel, indiquer la ligne à retirer manuellement et sa possible persistance après retrait du Core. Préserver tous les éléments externes, y compris les artefacts de travail produits par la méthode. Retirer le bloc intact en conservant les octets personnels autour. Supprimer uniquement les répertoires créés et vides. Une session neuve doit établir la désactivation effective. Pour passer à `none`, retirer puis réinstaller le Core.
5. **Formats historiques.** Reconnaître exactement les octets du format 1 et ceux du lot 02 au commit `943a43d` (fichier, blocs LF/CRLF avec ou sans séparateur, cas LF après CR). Figer fixtures et empreintes indépendamment du template courant avant de changer le rendu. Lecture, init idempotent et retrait continuent à fonctionner sans migration. Conserver la limite historique de 4 Kio pour ces manifestes, borner le nouveau à 64 Kio et rejeter les versions inconnues. Le manifeste de cible n’autorise jamais à lui seul un chemin ou une suppression. Un remplacement par des octets identiques reste indiscernable par empreinte.

## Plan 03B proposé

| Ordre | Livraison testable, après feu vert |
|---|---|
| 1 | Figer les références et fixtures historiques et exécuter A01–A16, B01–B20, C16 sur des cibles temporaires. |
| 2 | Implémenter `catalog`, la validation de la racine de confiance et le seul rendu `native-plugin` autorisé. Tester le catalogue vide/non approuvé, la fixture, le SHA exact et les entrées hostiles (C01, C11, C13, C17–C18). |
| 3 | Étendre le plan CLI, le consentement, l’inventaire v3, `doctor` et le retrait aux trois situations (Core seul, fichier créé, raccordement personnel). Valider C02–C10, C12, C20 et les permissions et octets personnels. |
| 4 | Vérifier la revalidation, les interruptions à chaque frontière, les courses et l’absence de réseau/processus tiers sur le vrai CLI (C14–C15, C19, C23). Documenter les diagnostics et le parcours depuis le clone. |
| 5 | Après accord distinct sur l’environnement, faire la recette native C21 avec cache vide puis chaud, y compris retrait et skill témoin. Si elle passe, lancer le smoke comportemental C22, puis la campagne plafonnée sur accord. Publier les résultats par version et conserver les N/D. |

**Révision ultérieure du catalogue.** Identifier une nouvelle release, comparer les arbres avec le commit approuvé, auditer changements de hooks, actions, licence et dépendances, refaire les tests de compatibilité puis obtenir l’approbation humaine avant de modifier le catalogue. Pas de commande d’update automatique en 03B. Les projets déjà installés conservent leur révision et un parcours de retrait sûr.

## Décisions attendues et conditions de passage

- **Pour autoriser 03B**, valider la préférence A+C, le report de B, le seul dialecte OpenCode V2 candidat, le contrat fermé, le choix manuel pour toute configuration personnelle, la propriété v3 et le texte AGENTS.md à mesurer. Cette validation permet de développer le CLI et ses tests. L’inscription du candidat au catalogue approuvé doit consigner qui accepte la surface exécutable et sous quelles contraintes.
- **Pour autoriser la première activation** : désigner version exacte et provenance de l’hôte, politique réseau/OS, destinations de résolution et cache autorisés, vérifier la configuration de projet effective et les conflits. Autoriser séparément la résolution et le chargement du plugin au SHA donné sur une fixture jetable. Joindre les preuves d’intégrité du paquet livré et du graphe résolu. Une dépendance inattendue, une origine incertaine ou un client interdisant le code tiers suspend le mode A.
- **Pour autoriser la recette modèle** : fixer modèle OpenAI exact, identifiants de test, enveloppes de temps, tokens et coût, permissions et conservation des traces expurgées. Décider sur mesures si la consigne proportionnée suffit. Les incompatibilités ou surcoûts observés peuvent justifier d’abord C, puis une comparaison de B ou d’une adaptation ciblée selon la cause. Aucun autre lot n’est requis pour cette revue.

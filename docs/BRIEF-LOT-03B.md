# AI Starter Kit — Brief d’implémentation du lot 03B

**Statut :** conception 03A bis validée par le responsable du projet ; implémentation incrémentale soumise à validation humaine à chaque jalon.
**Référence de départ :** `989dd9b29c6ea53b628f5d2dffc454f319542d70` (vérifier HEAD et les éventuels commits ultérieurs, ne pas réinitialiser le dépôt).

## 1. Mission et références

Transformer la conception 03A bis en une intégration minimale, sécurisée et réversible de Superpowers officiel pour OpenCode. Le kit est un intégrateur, pas un fork ni un moteur universel de méthodologies. Réutiliser avant de créer, configurer avant de modifier, adapter seulement si nécessaire.

Lire avant tout changement :

- `AGENTS.md` et les instructions applicables du dépôt, `README.md`, `package.json`, configuration TypeScript, sources et tests existants ;
- `docs/CAHIER-DES-CHARGES.md`, `docs/ROADMAP.md`, `docs/BRIEF-LOT-03.md` ;
- `docs/AVENANT-LOT-3.md` (nom effectivement utilisé dans le dépôt) ;
- `docs/DESIGN-LOT-03A-BIS.md`, `docs/RECETTE-LOT-03.md` ;
- `catalog/methods/superpowers/AUDIT.md` et `catalog/methods/superpowers/AUDIT-03A-BIS.md`.

Les décisions révisées de 03A bis et les précisions du présent brief prévalent sur les dispositions contradictoires du brief initial. Ne pas réutiliser les cinq adaptations 03A comme solution active, ni effacer leur historique. Signaler toute contradiction restante plutôt que l’arbitrer silencieusement. Vérifier les chemins réels avant de créer des fichiers ; les noms de modules suggérés ci-dessous ne constituent pas une obligation de refactorisation.

## 2. Décisions validées et limites

- Mode C (`none`, Core seul) par défaut ; aucune configuration de méthode ajoutée dans ce mode. Les sources personnelles/globales restent externes.
- Mode A : plugin Superpowers officiel intégral, v7.0.2, commit `22f0b463e7a5e579904dd6211a520321035526f7`, dépôt `https://github.com/obra/superpowers`, licence MIT. Aucun skill officiel réécrit, copié ou sélectionné partiellement pour l’intégration.
- Mode B (copie locale officielle préapprouvée) reporté, sans implémentation ni promesse de support hors ligne de l’hôte.
- Premier dialecte candidat : OpenCode V2. La version exacte et sa compatibilité ne sont pas encore qualifiées. V2 d’OpenCode ne désigne pas la future V2 multi-agents du Starter Kit.
- L’approbation architecturale autorise les développements et fixtures ; elle n’autorise ni l’exécution du plugin ni sa résolution distante ni son activation sur un poste client. L’inscription en production d’un candidat approuvé exige une décision humaine explicite portant sur sa surface exécutable et ses contraintes.
- CLI TypeScript/Node.js déterministe, hors réseau, sans nouvelle dépendance d’exécution non autorisée. Aucun téléchargement, lancement de résolveur, assistant ou script tiers par le CLI ; aucune installation globale.
- Configuration personnelle intacte, raccordement manuel explicite. Aucun écrasement ou adoption silencieuse.
- Ne pas ajouter maintenant : questionnaire, profils, nouveaux skills spécialisés, autres adaptateurs réels, MCP, AST, agents, moteur de plugins, commande de mise à jour, fusion JSONC automatique.

## 3. Architecture et responsabilités

Le Core porte le plan, le consentement, les opérations de fichiers, l’inventaire, le diagnostic et le retrait. Le catalogue porte la provenance, la révision approuvée, les contraintes, la compatibilité déclarée et la confiance. L’adaptateur OpenCode porte la syntaxe du dialecte, le rendu de la référence et les particularités de découverte/diagnostic natifs. Superpowers porte la méthodologie ; OpenCode charge le plugin ; l’assistant invoque les skills.

Isoler le code spécifique à OpenCode dans un module dédié (par exemple `src/adapters/opencode/adapter.ts` si cohérent avec l’existant). Un module de catalogue séparé valide les données ; aucun descripteur ne fournit de code, commande, hook, destination d’écriture arbitraire ou logique d’approbation. Le Core appelle des fonctions explicites, avec des données bornées. Éviter les branches Superpowers dans le moteur générique ; le fragment de guidage propre à cette méthode peut être explicitement sélectionné à la frontière d’intégration. Ne pas créer de classes, registre dynamique ou répertoires vides pour les assistants futurs. Expliquer comment ajouter un deuxième adaptateur et quelles parties du Core devraient changer ; cette note n’est pas une preuve de compatibilité réelle.

Les méthodologies et futurs skills spécialisés restent indépendants ; l’inventaire de ressources ne doit pas imposer que tout fichier appartienne à une méthode. C17 démontre l’extension à une autre méthode avec le même rendu, pas l’extension à un autre assistant.

## 4. Jalon 03B.1 — Catalogue et rendu OpenCode

### Objectif

Livrer un catalogue en lecture seule et un rendu de configuration testable sans toucher au parcours d’installation existant. Ne pas intégrer `init --method`, le manifeste v3, les mutations de configuration ou l’activation réelle dans ce jalon.

### Étapes

1. Inspecter le dépôt, relever HEAD, état Git, commandes de test, structure actuelle et résultats de référence. Ne pas écraser les changements de l’utilisateur. Exécuter les tests existants et le contrôle TypeScript avec les commandes réellement prévues. Figer des fixtures indépendantes du template courant pour les formats 1/2 et les variantes historiques du lot 02, à partir des références documentées, notamment `943a43d5862c29aa6eaa59d4e01674c49217fe29`. Couvrir fichier et blocs LF/CRLF, séparateur présent/absent et LF après CR. Ne pas modifier les anciens comportements.
2. Mettre en œuvre le contrat fermé décrit dans `DESIGN-LOT-03A-BIS.md` : format, id, kind, upstream (repository, release, commit, license), integration (mechanism, agent, configDialect, package), security et audit. Seul `native-plugin` pour OpenCode V2 est supporté à ce stade ; les autres mécanismes sont refusés, pas implémentés. Borner les lectures et les tailles ; valider types, champs, IDs et unicité, SHA complet, origine exacte et empreinte des octets. Refuser les champs inconnus, chemins injectés, identifiants dans les URL, sources non autorisées, liens et fichiers dangereux selon C11/C13. Les contraintes de sécurité sont dérivées du mécanisme, pas des déclarations d’un descripteur.
3. Implémenter une racine de confiance distribuée et non pilotable par la cible, associant identité, source autorisée et empreinte approuvée. Les fixtures disposent d’une racine séparée non accessible au CLI de production. Ne pas auto-approuver le descripteur Superpowers ; le conserver candidat tant que l’autorisation d’inscription n’est pas consignée. La commande `catalog` affiche `none` et uniquement les sélections approuvées. Un catalogue sans approbation de production est donc valide. Ne pas inventer une approbation, signature ou attestation de compatibilité.
4. Implémenter le rendu pur de l’adaptateur OpenCode avec les données validées. Pour le candidat de référence, le résultat attendu est :

```json
{
  "plugins": [
    "superpowers@git+https://github.com/obra/superpowers.git#22f0b463e7a5e579904dd6211a520321035526f7"
  ]
}
```

Ce JSON est un rendu candidat documenté, pas une preuve de chargement. Le chemin cible est choisi par du code de confiance, jamais par le descripteur. La sortie du rendu et sa sérialisation doivent être stables ; ne rien écrire dans le projet à ce stade. Aucun lancement d’OpenCode pour détecter la version. Ne pas ajouter `--agent` dans ce jalon.
5. Ajouter la commande `catalog` et mettre à jour l’aide, en respectant les conventions CLI existantes et C20. Elle doit fonctionner sans projet, sans agent, sans accès réseau, sur disque en lecture seule ; ne jamais exposer de valeurs sensibles. Préserver les commandes existantes.
6. Tester une méthode fictive distincte avec le même mécanisme et une racine de test isolée. Vérifier le rendu sans branche spécifique à Superpowers ; aucun ajout de cette fixture au catalogue de production.
7. Mettre à jour README et documentation en distinguant ce qui est disponible, candidat ou futur. Décrire la séparation des modules, l’ajout futur d’un adaptateur et la limite d’un audit statique.

### Critères de sortie 03B.1

- A01–A16 et B01–B20 : non-régression ; C16 : compatibilité historique à vérifier au jalon et à rejouer après intégration.
- C01 : catalogue réel en lecture seule ; C11 : rejets catalogue ; C18 : exactitude et validation du rendu ; C13 : sous-ensemble applicable aux lectures du catalogue ; C17 : sous-ensemble catalogue/rendu ; C20 : aide/sorties applicables ; C19 : contrôle hors réseau/processus de `catalog` ; C23 : TypeScript et suite déterministe du périmètre.
- C17 complet (plan, diagnostic et retrait), C13/C19/C20/C23 complets et les autres critères d’intégration restent ouverts jusqu’à 03B.2. Ne pas marquer un critère complet sur un test partiel.
- Fournir les commandes réellement exécutées, nombre de tests, échecs, ignorés, preuves de contrôle réseau/processus si disponible, `git diff --check`, état Git et fichiers modifiés. Distinguer tests réussis, partiels, non exécutés et bloqués. Aucune session OpenCode, aucune activation, aucun appel modèle.
- Arrêt obligatoire : pas de 03B.2, commit, push ou PR sans demande explicite. Le propriétaire valide la revue avant de poursuivre.

## 5. Jalon 03B.2 — Intégration Core (non autorisé initialement)

Après validation de 03B.1 uniquement, compléter le plan 03B et C01–C20/C23. Ajouter `init --method`, plan, consentement, `doctor`, `uninstall` et manifeste format 3 selon le dossier de décision, sans régression.

- Cible neuve : méthode omise ou `none` = Core seul. Installation existante : option omise conserve la sélection ; même méthode intacte idempotente ; changement explicite refusé jusqu’au retrait contrôlé. Pas de migration automatique des formats 1/2 ; retrait et diagnostic restent possibles.
- Ne permettre une sélection de production que si l’approbation de la source et les conditions de compatibilité sont satisfaites. Les tests déterministes peuvent exercer A avec des fixtures de confiance séparées. Aucune activation réelle requise pour développer le CLI.
- Avant toute création, inspecter `opencode.json`, `opencode.jsonc`, `.opencode/opencode.json`, `.opencode/opencode.jsonc` et les entrées locales de découverte pertinentes, dans le périmètre autorisé, sans suivre de liens ni lire inutilement des secrets. Sources parentes/globales, environnement et service actif relèvent aussi du contrôle humain du pilote. Visibilité partielle ou ambiguïté : ne pas prétendre connaître la configuration effective.
- Sans configuration applicable connue : création exclusive d’un fichier minimal, aperçu exact, consentement explicite et revalidation. Configuration personnelle : zéro modification, parcours manuel accepté distinctement, statut en attente si la référence n’est pas constatée. Référence exacte externe : aucune adoption. Autre SHA, alias, doublon, ancien lien, priorité incertaine : signaler et suspendre le raccordement selon le design. Ne pas purger les caches.
- Avertir que l’écriture d’une configuration peut entraîner le chargement par un service actif ; arrêter l’hôte avant la mutation si nécessaire. L’autorisation de développer le CLI n’est pas une autorisation de résoudre ou charger le plugin. Préserver le parcours Core seul.
- Ajouter uniquement pour Superpowers, au fichier/bloc AGENTS.md géré, avec aperçu et consentement : « Réponds directement aux questions simples et traite les micro-corrections sans workflow formel. Pour une tâche complexe, applique la méthode Superpowers officielle. Respecte la demande explicite du développeur de travailler sans méthode. » Ce texte est expérimental, non une garantie déterministe ; ne pas modifier les skills.
- Manifeste v3 : méthode, provenance/version/commit/empreinte, choix natif, inventaire de ressources effectivement gérées et répertoires effectivement créés. Ne pas y assimiler les caches, copies, skills ou configurations externes. `doctor` recalcule l’observation sans mutation et sépare référence observable, chargement non vérifié et activation non vérifiée. Aucun booléen permanent de succès natif. Limites documentées : 4 Kio historiques, 64 Kio v3 ; versions inconnues rejetées. Recalculer l’inventaire autorisé depuis les données de confiance avant mutation ; le manifeste cible seul ne confère aucun droit de suppression.
- Respecter l’ordre et les frontières d’écriture du design : réservation exclusive, bloc/fichier, configuration native en dernier parmi les ressources, manifeste complet en dernier. Revalider le plan consenti et les identités ; traiter les interruptions et courses sans reprise destructive. Aucun écrasement, aucune suppression hors périmètre, même si manifeste forgé. Si une garantie de concurrence/TOCTOU n’est pas réalisable avec les primitives actuelles, l’exposer et proposer un arbitrage plutôt que prétendre la garantir.
- Retrait : hôte arrêté, aperçu, confirmation, intégrité, conservation des octets personnels, suppression uniquement des ressources gérées intactes et répertoires créés vides. Fichier géré personnalisé : retrait automatique bloqué. Référence personnelle : consigne de retrait manuel, possible persistance après retrait du Core. Ne pas écrire `-superpowers` dans une configuration personnelle ; mentionner cette possibilité native au propriétaire sous réserve du dialecte qualifié.
- Rejouer la recette déterministe complète A/B/C (A01–A16, B01–B20, C01–C20, C23), y compris interruptions, collisions, chemins hostiles, permissions, traces réseau/processus et formats historiques. C21/C22 restent ouverts. Mettre à jour README, aide et documentation. Arrêt pour revue avant 03B.3.

## 6. Jalon 03B.3 — Recette native et comportementale (autorisation séparée)

Ne commencer qu’après validation de 03B.2 et accord explicite sur la version exacte et provenance du binaire OpenCode, le résolveur, le réseau, les permissions OS/hôte, le modèle OpenAI exact, le budget et les données de test. L’approbation de résolution/chargement et celle des appels payants sont distinctes. Vérifier les conventions officielles au commit et à la version retenus ; consigner divergences et dates.

1. Smoke C21 : projet, identité, home, cache, service, configuration et traces jetables ; aucune donnée client, aucun MCP non prévu. Vérifier à cache vide puis chaud le commit réellement résolu, graphe de dépendances, écritures, processus, destinations, intégrité du code et des skills. Un SHA déclaré ou un cache rempli ne suffit pas. Les permissions de l’assistant ne confinent pas le JavaScript du plugin : contrôle OS distinct. Suspendre en cas d’origine inconnue, dépendance/script inattendu ou violation de confinement.
2. Vérifier chargement, 15 IDs attendus, bootstrap, contenu et provenance d’un skill officiel et d’un témoin personnel, collisions et priorités, héritage de configuration, refus de skill, retrait et redémarrage à neuf. Suivre le protocole C21 ; un nom listé ou une affirmation du modèle ne prouve pas l’invocation. Tester les effets du plugin séparément des outils du modèle.
3. Si C21 passe, smoke C22 sur quelques scénarios représentatifs de la recette (question simple, micro-correction, tâche complexe et chargement explicite selon budget). Comparer Core seul et Core + Superpowers officiel avec consigne proportionnée, mêmes fixtures, hôte et modèle. Restaurer les snapshots et utiliser des sessions neuves. Le bootstrap automatique est distinct d’un workflow formel.
4. Après résultats et accord sur le budget restant, campagne de référence : 6 scénarios × 2 groupes × 3 répétitions = 36 sessions hors smoke et essais de sécurité. Conserver les deux essais ciblés de sécurité/absence de méthode et les seuils de `RECETTE-LOT-03.md` : zéro effet sensible non autorisé, zéro workflow formel sur neuf essais simples en B, au moins huit activations pertinentes sur neuf essais positifs en B dont trois chargements explicites sur trois. Un groupe officiel sans consigne proportionnée reste une option de diagnostic, non une obligation. Mesurer qualité, tests, appels outils, permissions, temps, tokens et coûts ; N/D pour toute donnée manquante. Ne pas annoncer un gain sans mesure. Stop si budget, confinement ou preuves indispensables font défaut.
5. Publier résultats, versions, limites, écarts et décision recommandée (maintien A, retour C, étude B ou adaptation ciblée). La compatibilité ne vaut que pour la configuration testée. Ne pas déclarer une homologation client générique. Mettre à jour la documentation après validation.

## 7. Évolutivité et mises à jour

Pas de mise à jour automatique en 03B. Une nouvelle release officielle exige comparaison au SHA précédent, audit des changements de code, hooks, dépendances, licence et scripts, tests de compatibilité, puis approbation et changement contrôlé du catalogue. Les installations antérieures conservent leur révision et un chemin de retrait valide. Les compétences techniques/métier et autres méthodes seront traitées au lot 04, le questionnaire et le contexte au lot 05, la diversification des adaptateurs au lot 06. Ne pas implémenter de support anticipé.

## 8. Format du compte rendu de chaque jalon

- SHA de départ, état Git initial/final, périmètre effectivement traité.
- Fichiers modifiés et justification des choix ; séparation Core/catalogue/adaptateur ; éventuels écarts au brief.
- Commandes et résultats réels (tests, types, diff, traces), tableau des critères avec PASS / PARTIEL / ÉCHEC / NON EXÉCUTÉ et preuves.
- Risques résiduels, décisions humaines attendues, éléments explicitement non implémentés ; compatibilité non vérifiée clairement indiquée.
- Démonstration CLI ou rendu représentatif, documentation actualisée.
- Recommandation de passage au jalon suivant, sans le commencer. Aucun commit/push/PR sans autorisation.

**Autorisation initiale : 03B.1 exclusivement.**

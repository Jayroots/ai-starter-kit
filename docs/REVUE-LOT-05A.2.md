# Lot 05A.2 — Bootstrap standard

**Implémentation prête pour revue humaine.** Le parcours CLI a été exercé sur React/Vite et Java/Spring Boot. OpenCode 2.4.1 découvre le skill interne. La recette autorisée est locale, sans génération distante. L’évaluation d’un contexte rédigé par un modèle reste ouverte.

## Parcours livré

Depuis la cible, `ai-kit bootstrap --target .` vérifie le Core avec le diagnostic existant. Sur une installation intacte, il affiche les faits et la commande de poursuite pour OpenCode. Le développeur choisit quand ouvrir sa session. La demande proposée transmet la synthèse, désigne le skill et exige une validation avant écriture. Un Core absent conduit à une indication pour lancer init. Une divergence du Core bloque le parcours.

Le skill reste dans le clone approuvé. OpenCode reçoit un répertoire de skills pour la session. Cela évite une installation supplémentaire à inventorier ou à retirer dans chaque projet. Le skill guide la réutilisation du contexte existant ou la proposition d’un document Markdown personnalisé. Le CLI ne crée aucun document de contexte. [Instructions du skill](../templates/skills/project-bootstrap/SKILL.md) · [Guide utilisateur](../README.md)

## Recette locale

| Vérification | Résultat observé |
|---|---|
| React/Vite | La synthèse retrouve Node.js via package.json, React déclaré en 18, Vite en 5 et JavaScript via src/main.jsx. |
| Spring Boot | Sur les sources Java fictives enrichies d’un POM minimal, le CLI retrouve Java via src/main/java, Maven et le parent Spring Boot déclaré en 3.4.0 via pom.xml. |
| Cycle sur les deux pilotes | Deux bootstraps successifs ont donné la même sortie. Les empreintes du manifeste, d’AGENTS.md et du contexte témoin sont restées intactes. Le contexte personnel était toujours présent après retrait du Core. |
| Découverte OpenCode | Service privé à home temporaire, fixture Git et option de session imprimée par le CLI. Sur service chaud, GET /api/skill avec localisation explicite retrouve project-bootstrap. Le chemin est celui du clone et le corps correspond au Markdown livré. Vérification répétée après redémarrage du service. |
| Génération et actualisation assistées | Hors de la recette exécutée. Activation par le modèle, questions, qualité de la synthèse, attente effective de validation et réutilisation du document dans une nouvelle session modèle restent à observer. Aucune métrique modèle recueillie. |

Pour reproduire, matérialiser les [sources fictives](../tests/fixtures/graphify-05a1/sources.json) dans deux dossiers temporaires selon la [procédure 05A.1](REVUE-LOT-05A.1.md). Ajouter au pilote Spring un pom.xml minimal déclarant le parent org.springframework.boot / spring-boot-starter-parent en 3.4.0. Depuis le clone, utiliser successivement `node src/cli.ts init --target CHEMIN`, `node src/cli.ts bootstrap --target CHEMIN` puis le retrait confirmé. Le test automatisé reproduit également un cycle sur cible avec contexte personnel.

## Contrat pour 06A et limites

La [fonction detectProjectFacts](../src/project-facts.ts) calcule le type apparent du projet, les indices de technologies avec chemin source et version déclarée simple si disponible, et les avertissements. Une technologie peut avoir plusieurs sources. Un dossier sans marqueur reconnu et contenant des fichiers peut rester indéterminé. Les indices de configuration ne garantissent ni validité du build ni version installée. Les expressions de version complexes, sous-projets de monorepos et conventions non standard demandent une lecture ciblée. Le questionnaire 06A pourra importer cette fonction directement.

Les [tests du parcours](../tests/bootstrap.test.mjs) couvrent notamment l’absence de Core, les données invalides, Gradle Kotlin, les liens, le skill homonyme, le retrait et le bootstrap sur manifeste historique. Le répertoire du clone doit rester accessible à l’hôte. Les réglages personnels de découverte de l’assistant et les versions différentes d’OpenCode peuvent influer sur la sélection effective du skill. Tout raccordement de cartographie attend le comparatif 05C.

**Contrôle final.** Sous Node 22.20.0, `npm run check` a validé TypeScript et 78 tests, dont les cinq nouveaux tests du bootstrap, sans échec ni test ignoré.

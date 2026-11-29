# Recette V1 Preview — Projet pilote

Date : 28 novembre 2026. Starter Kit : `06f8158` (main, origin/main). Projet pilote : `4ce8a03` (main initialement), branche de développement `test/ai-starter-kit`. OpenCode 2.4.1, MiMo-V2.6-Flash Free, Node 22.20.0 pour le CLI. Source : échanges et sorties terminal de la recette, sans inspection indépendante du dépôt.

## Objectif
Tester le parcours réel d'un développeur sur un projet React existant, sans ajouter de fonctionnalités au kit. Vérifier installation, guidage, contexte, évolution réelle et réversibilité. Ne pas confondre fonctionnement et gain de productivité.

## Déroulement et preuves

| Étape | Résultat et preuves | Statut |
|---|---|---|
| 1. Lancement | Fonction Bash `kit` pointait vers `<clone-temporaire>/src/cli.ts`. Node courant 20.19.5 : ERR_UNKNOWN_FILE_EXTENSION. Redéfinition vers le clone réel et Node 22.20.0. `kit toolbox` affiche l'aide ; `kit toolbox --target .` fonctionne. | Validé avec contournements |
| 2. Détection | Projet existant ; Node.js via package.json, React ^18.2.0, Vite ^5.2.0, JavaScript via src/main.jsx ; quatre choix précochés. | Validé |
| 3. Personnalisation | Intermédiaire, comprendre l'existant et développer, me laisser guider, OpenCode, personnel. Core seul recommandé, bootstrap facultatif ; développement non couvert par ressource dédiée. Superpowers non proposé dans cette distribution. | Validé techniquement |
| 4. Application | Aperçu exact d'AGENTS.md et manifeste, confirmation `oui` (refus par défaut). Git : uniquement `.ai-starter-kit/` et `AGENTS.md` non suivis. Doctor : AGENTS.md intact, méthode none. | Validé |
| 5. Bootstrap | Commande avec OPENCODE_CONFIG_CONTENT et chemin externe : skill absent du menu /skills et du modèle. `debug config` liste seulement le dossier global (liste de sources, pas configuration effective). Ajout de `--standalone` : skill visible et appel confirmé dans les outils. Cause interne du service partagé non démontrée. | Validé avec contournement |
| 6. Contexte | Proposition Markdown avant écriture ; accord explicite avec correction node_modules ; création de docs/ai-project-context.md, 86 lignes, 581 mots, 4276 octets. Doctor intact ; Git ne montre que les trois nouveaux éléments attendus. | Validé |
| 7. Nouvelle session | `opencode` normal, même modèle, prompt naturel sans mention du contexte. Trace explicite `Read docs/ai-project-context.md`. 9 lectures, 1 commande, 2 outils affichés, 56,1 s. Confusion du modèle sur la propriété de docs/ et coquille AGOURS.md. | Validé sur ce cas |
| 8. Memory | Branche test/ai-starter-kit. Demande de 6 paires, compteur, victoire, recommencer, responsive. Capture montre page intégrée et cohérente. Quota atteint après 21 min 10 s, sans rapport final. Build réussi ; lint 22 erreurs dans fichiers inchangés. Tests fonctionnels annoncés réussis par le modèle, recette manuelle complète non confirmée. | Partiel |
| 9. Désinstallation | Nouveau terminal : fonction kit perdue, redéfinition avec Node absolu. Dry-run prévoit verrou temporaire, retrait AGENTS.md, manifeste, verrou et dossier vide ; avertissement sur remplacement identique. Utilisateur confirme désinstallation OK ; sorties finales doctor/git/ls non transmises. | Confirmé par utilisateur |

## Comparaison des analyses

Sans skill : 75 s, 2 commandes, 7 lectures, 3 outils ; architecture pertinente mais pas de document formalisé ni commandes de développement. Avec skill : 3 commandes, 9 lectures, 7 outils ; proposition structurée, sources, conventions, commandes, hypothèses, date et révision Git. Durée et tokens non communiqués. Nouvelle session : 56,1 s, 9 lectures, contexte lu. Les prompts et conditions diffèrent : aucun gain causal démontré. Le contexte contient des informations ponctuelles et personnelles inutiles, une formulation contradictoire sur node_modules (correction demandée), des hypothèses à vérifier. Les affirmations techniques du modèle ne sont pas toutes vérifiées indépendamment.

## Évolution Memory

Fichiers modifiés : src/components/globals/NavBar.jsx, src/components/navigation/Router.jsx, src/components/pages/home.css (31 insertions dans fichiers suivis). Nouveaux : src/components/pages/GamesPage.jsx, src/components/pages/games.css. Aucun changement de manifeste de dépendances visible. Build Vite 5.2.2 réussi en 5,15 s ; avertissements eval dans lottie-web et bundle >500 kB. ESLint : Carousel 6, Footer 1, PassionPage 12, main 3 ; aucune erreur dans les fichiers modifiés/créés. Pas de baseline lint avant tâche : caractère préexistant probable, non mesuré. L'assistant annonce un overflow préexistant sur creations et des ajustements de navigation ; non vérifiés indépendamment. La capture confirme le rendu initial, pas le cycle complet du jeu ni le mobile. Ne pas corriger la dette hors périmètre.

## Conclusion et limites

Architecture légère et séparation contexte/propriété prometteuses. La découverte native du skill nécessite un correctif de lancement ; la lecture du contexte est démontrée sur le projet pilote uniquement. Installation persistante, UX et documentation insuffisantes pour diffusion autonome. Pas de preuve de réduction de tokens, de temps ou d'amélioration causale de qualité. Le quota est une contrainte externe. Pas de recette projet neuf à ce stade. Aucun changement du kit ni commit effectué pendant cette capitalisation. Voir backlog pour les 52 observations. Avant diffusion : correctifs, recette projet neuf, non-régression du projet pilote et validation des limites restantes.

# Brief — Correctif A : installation et Quick Start

## Mission et périmètre
Stabiliser l'accès au CLI avant diffusion de la V1 Preview. Références REC-001/002/003/004/005/006/051/052. Base attendue 06f8158 ; vérifier HEAD réel et état Git. Lire AGENTS.md, README, package.json, sources CLI, tests et roadmap existants. Lire les documents de recette/backlog fournis. Les chemins précis autres que src/cli.ts et package.json sont à identifier dans le dépôt, pas à inventer.

## Phase 0 — Diagnostic et design (STOP avant implémentation)
Inspecter le mécanisme d'installation déjà présent, bin npm, scripts, engines, exécution TypeScript, dépendances et README. Reproduire si possible l'installation documentée dans un environnement isolé. Vérifier la documentation officielle Node/npm pour les versions réellement ciblées. Comparer : (1) npm link depuis clone, (2) npm install global depuis clone ou paquet local, (3) lanceur dédié uniquement si les mécanismes natifs ne suffisent pas. Évaluer persistance nouveau terminal, mises à jour, nvm/PATH, désinstallation, portabilité, coût de maintenance. Recommander la solution minimale ; ne pas supposer que npm link survit à un changement de version nvm. Décrire fichiers concernés, prérequis exacts, comportement des commandes et tests. Attendre mon accord explicite avant code. Si un mécanisme existant suffit, préférer documentation et corrections minimales.

## Phase 1 — Après validation du design
- Rendre `ai-kit` accessible durablement dans un nouveau terminal pour l'environnement supporté, sans fonction Bash manuelle. Ne pas installer Node automatiquement, éditer .bashrc, utiliser sudo ou modifier configuration globale sans accord. Expliquer les limites nvm/PATH et la procédure de retrait du CLI lui-même (distincte de uninstall du projet).
- Vérifier les prérequis Node avant le lancement TypeScript si faisable avec le mécanisme retenu ; message actionnable sur version incompatible, sans stack trace brute dans le parcours supporté. Ne pas annoncer Node 20 compatible sans preuve ; Node 22.20.0 est la référence testée, pas nécessairement le minimum.
- Proposer cwd par défaut pour toolbox/init/doctor/bootstrap/uninstall, sous réserve de validation du design. Garder --target explicite et sa sémantique. Ne jamais déduire une autre cible silencieusement ; afficher le chemin résolu et conserver confirmations, dry-run, protections et diagnostics. Argument manquant après --target, option inconnue, cible invalide : erreur claire et code non nul. Ne pas transformer une commande destructive ambiguë en action implicite.
- README : Quick Start en tête, prérequis, installation depuis clone, vérification commande, lancement depuis projet, utilisation quotidienne, retrait du kit du projet et retrait du CLI, dépannage minimal. Exemples réellement testés. Expliquer honnêtement que le bootstrap actuel OpenCode 2.4.1 nécessite le contournement --standalone (correctif B à venir). Ne pas annoncer une fonctionnalité non disponible.
- Mettre à jour roadmap et intégrer les documents de capitalisation selon conventions existantes, sans écraser les documents personnels ni renuméroter REC.

## Hors périmètre
Pas de correctif B (lancement OpenCode, skill), C (refonte UI), D (contexte), catalogue, MCP, AST, multi-agents. Pas de changement de manifestes ou de méthode native sans nécessité validée. Pas de publication npm, dépendance supplémentaire, refactoring large ou commit automatique.

## Tests d'acceptation
1. Installation selon README depuis clone propre, dans environnement isolé ; `ai-kit --help` et `ai-kit catalog` fonctionnent dans un nouveau shell sans fonction/alias ; vérifier chemin réellement utilisé. Tester retrait CLI selon procédure.
2. Node supporté : succès ; version incompatible : diagnostic clair dans le parcours retenu. Documenter précisément les versions et plateformes effectivement testées.
3. Depuis fixture projet neuf et existant, `ai-kit toolbox` cible cwd ; --target explicite fonctionne ; chemin avec espaces ; lancement depuis autre dossier ; erreurs d'arguments et codes de sortie.
4. Pour commandes à cible implicite approuvées, tester dry-run, refus avant écriture, installation, relance idempotente, doctor et uninstall ; préserver AGENTS.md personnel, contexte hôte et fichiers non gérés. Vérifier manifestes historiques supportés et modes Clack/numéroté.
5. Exécuter npm run check sous Node 22.20.0 (baseline rapportée 96 tests, vérifier réelle). Ajouter tests ciblés, ne pas supprimer tests existants pour faire passer la suite. Vérifier README en exécutant ses commandes dans environnement temporaire, sans toucher le projet pilote ni configuration utilisateur réelle.

## Livrable attendu
Après phase 0 : diagnostic, options/compromis, recommandation et questions de validation. Après accord et implémentation : liste des fichiers, décisions, commandes exactes, résultats de tests, exemple réel de Quick Start, limites et risques, git diff --stat et état Git. Aucun commit sans demande. Signaler tout test non exécuté. Ne pas passer au lot B automatiquement.

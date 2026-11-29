# Contexte de reprise — Stabilisation V1 Preview

Archive du 28 novembre 2026, avant les correctifs A à E. Pour reprendre après validation de la Preview, suivre la [roadmap](ROADMAP.md).

## État
- 01–03 Core, installation et méthodes terminés ; Superpowers intégré expérimentalement, non proposé dans la distribution testée (raison à vérifier).
- 05A détection/bootstrap implémentés et qualifiés sur le projet pilote avec contournement.
- 06A.1 questionnaire Clack et fallback numéroté ; 06A.2 application directe, commit `06f8158` sur main/origin/main. Dernière qualification rapportée : 96 tests sous Node 22.20.0.
- Recette du projet pilote le 28/11/2026 : désinstallation confirmée par utilisateur. Lire `recette-v1-preview-projet-pilote.md` et `backlog-correctifs-v1-preview.md` (52 références) avant toute proposition.
- OpenCode 2.4.1 : skill externe absent en mode normal avec OPENCODE_CONFIG_CONTENT, visible et invoqué avec --standalone. Contexte généré puis lu en session normale. Ne pas copier le skill par réflexe. Cause interne non prouvée.
- Memory sur test/ai-starter-kit : build OK, lint 22 erreurs dans fichiers inchangés, quota atteint, tests manuels complets non confirmés. Aucun gain causal de productivité/tokens démontré.

## Décision de séquence
Capitaliser les observations dans Git, stabiliser avant nouvelle recette complète sur projet neuf, puis non-régression du projet pilote. Pas de nouveaux lots fonctionnels avant validation Preview. A installation/README, B bootstrap, C UX, D contexte, E qualification transverse. Ensuite 04B skills techniques, MCP, AST/cartographie (étudier Graphify et CodeGraph), compatibilité. Conserver les objectifs initiaux V1 et la contribution de skills par experts ; génération automatique hors périmètre obligatoire.

## Périmètre initial du correctif A
Commencer par le correctif A. Lire `brief-correctif-a.md`. Vérifier le repository réel, comparer installation native npm (link/install local), lanceur ou autre solution minimale ; privilégier le mécanisme existant si suffisant. Valider le design avant code. Objectif : commande ai-kit persistante, prérequis clairs, cwd par défaut, Quick Start ultra simple. Ne pas changer le bootstrap, les skills ou le design global dans A. Respecter installation idempotente, aucune écriture silencieuse, désinstallation propre, compatibilité des manifestes existants. Vérifier sources officielles et versions avant affirmation de compatibilité.

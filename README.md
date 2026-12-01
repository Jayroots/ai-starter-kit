# AI Starter Kit

Le Starter Kit prépare un projet neuf ou existant pour travailler avec un assistant de développement sous Linux, Windows ou macOS. Le questionnaire propose le Core seul ou le Core avec Superpowers pour OpenCode. Vous examinez les fichiers proposés avant de confirmer leur installation.

## Quick Start

1. **Installer la commande.** Depuis un clone stable, avec Node 22.x à partir de 22.18.0, utilisez la commande de votre terminal.

   | Système et terminal | Commande |
   | --- | --- |
   | Linux ou macOS, depuis Bash ou Zsh | `./install.sh` |
   | Windows, depuis PowerShell ou cmd | `.\install.cmd` |
   | Windows, depuis Git Bash | `./install.sh` |

   Sur un clone neuf, examinez la demande de préparation des dépendances. L’installateur affiche le chemin du lanceur. Si nécessaire, utilisez ce chemin directement ou suivez l’indication de configuration du PATH et ouvrez un nouveau terminal. Le lanceur utilise le Node choisi à l’installation. Votre projet conserve sa version habituelle.

2. **Choisir les ressources.** À la racine du projet, lancez `ai-kit toolbox`. Vérifiez la cible et l’aperçu avant de saisir `oui` (casse indifférente). Si une autre méthode est déjà installée, vous pouvez modifier votre choix ou examiner son retrait manuel.

3. **Vérifier et démarrer.** Utilisez `ai-kit doctor` pour contrôler l’installation. Pour préparer le contexte avec OpenCode, `ai-kit bootstrap` inspecte le projet en lecture seule. `ai-kit bootstrap --launch` ouvre la session. Examinez le contexte proposé avant d’en autoriser l’écriture.

Pour retirer les ressources du projet, examinez `ai-kit uninstall --dry-run`, puis confirmez `ai-kit uninstall`. Pour retirer la commande globale, revenez dans le clone et utilisez le même installateur avec `--uninstall`.

## Sécurité et qualification

Utilisez un clone, un répertoire de lanceurs et un projet dont vous maîtrisez les accès. Superpowers exécute du code dans OpenCode et sa première résolution peut nécessiter le réseau. Choisissez un modèle autorisé à lire le projet. Si vos fichiers portent des permissions spéciales ou des ACL, consultez les limites de préservation avant d’accepter un remplacement. [Guide technique et procédure de reprise](docs/GUIDE-TECHNIQUE.md)

La V1 Preview est qualifiée sous Linux x86_64. La recette W4 sur Pop!_OS a validé le parcours avec OpenCode 2.4.1 malgré l’avertissement de version du kit. La qualification Windows de W4 reste ouverte. macOS reste à qualifier. [Registre de recette](docs/REGISTRE-RECETTE-MANUELLE.md#clôture-linux-sur-pop_os) · [Roadmap](docs/ROADMAP.md)

Le kit est destiné à un usage collaboratif interne à l’entreprise. Toute publication externe requiert son autorisation. Les composants tiers conservent leurs licences et attributions. [Contribuer au kit](AGENTS.md)

# AI Starter Kit

Le Starter Kit prépare un projet neuf ou existant pour travailler avec un assistant de développement sous Linux, Windows ou macOS. Le questionnaire propose le Core seul ou le Core avec Superpowers pour OpenCode. Vous examinez les fichiers proposés avant de confirmer leur installation.

## Quick Start

### Prérequis

- Node **22.x, de 22.18.0 inclus à 23.0.0 exclu**, disponible à l'installation. L'installateur détecte le runtime dans le PATH puis sous nvm, ou accepte un chemin explicite. Le lanceur épingle ce runtime : votre projet conserve sa version habituelle de Node.
- Linux x86_64 ou Windows. macOS n'est pas qualifié. [État de la qualification](docs/REGISTRE-RECETTE-MANUELLE.md)

### 1. Installer la commande

Depuis un clone stable, utilisez la commande de votre terminal.

| Système et terminal | Commande |
| --- | --- |
| Linux ou macOS, depuis Bash ou Zsh | `./install.sh` |
| Windows, depuis PowerShell ou cmd | `.\install.cmd` |
| Windows, depuis Git Bash | `./install.sh` |

Sur un clone neuf, examinez la demande de préparation des dépendances. L'installateur affiche le chemin du lanceur.

### 2. Configurer le PATH (si nécessaire)

La configuration du PATH reste manuelle et ne demande pas de droits administrateur. Si `ai-kit` n'est pas trouvé dans un nouveau terminal, ajoutez au PATH de votre utilisateur le dossier du lanceur affiché par l'installateur. Sous Windows, ouvrez la boîte de dialogue des variables d'environnement avec `rundll32.exe sysdm.cpl,EditEnvironmentVariables` et modifiez la variable `Path` utilisateur. Ouvrez ensuite un nouveau terminal. [Détails et dépannage](docs/GUIDE-TECHNIQUE.md#dépanner-la-commande-installée)

### 3. Équiper le projet

À la racine du projet, lancez `ai-kit toolbox`. Vérifiez la cible et l'aperçu avant de confirmer `oui` (casse indifférente). Si une autre méthode est déjà installée, vous pouvez modifier votre choix ou examiner son retrait manuel.

### 4. Utiliser OpenCode (facultatif)

OpenCode a besoin d'un fournisseur de modèle et d'une clé API issus de votre compte du fournisseur (par exemple NEOGEN), à configurer avant le premier lancement et sans secret en clair dans les fichiers. La procédure figure dans le [guide technique](docs/GUIDE-TECHNIQUE.md#configurer-le-modèle-pour-opencode). Ensuite, `ai-kit bootstrap` prépare le contexte en lecture seule et `ai-kit bootstrap --launch` ouvre la session : examinez le contexte proposé avant d'en autoriser l'écriture.

### 5. Vérifier

`ai-kit doctor` contrôle l'installation.

### Désinstaller

- **Ressources du projet** : examinez `ai-kit uninstall --dry-run`, puis confirmez `ai-kit uninstall`.
- **Commande globale** : revenez dans le clone et utilisez le même installateur avec `--uninstall`.

## Sécurité et qualification

Utilisez un clone, un répertoire de lanceurs et un projet dont vous maîtrisez les accès. Superpowers exécute du code dans OpenCode et sa première résolution peut nécessiter le réseau. Choisissez un modèle autorisé à lire le projet. Si vos fichiers portent des permissions spéciales ou des ACL, consultez les limites de préservation avant d'accepter un remplacement. [Guide technique et procédure de reprise](docs/GUIDE-TECHNIQUE.md)

La V1 Preview est qualifiée sous Linux x86_64. La recette Windows W4.3 a été validée sur le poste du développeur ; la non-régression Linux finale reste attendue avant merge. macOS reste à qualifier. [Registre de recette](docs/REGISTRE-RECETTE-MANUELLE.md) · [Roadmap](docs/ROADMAP.md)

Le kit est destiné à un usage collaboratif interne à l’entreprise. Toute publication externe requiert son autorisation. Les composants tiers conservent leurs licences et attributions. [Contribuer au kit](AGENTS.md)

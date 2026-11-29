# Correctif C — recette visuelle ouverte

Le 29 novembre 2026, le CLI a été exercé sous Linux et Node 22.20.0 dans un pseudo-terminal de 100 colonnes sur des répertoires temporaires. Les extraits ci-dessous proviennent du parcours Clack avec `NO_COLOR=1`. Les déplacements de curseur ont été retirés.

La cible contenait un package.json déclarant React et Vite. Le bandeau et le compteur ont un fond cyan en couleur, et chaque technologie a son propre badge. Le marqueur ● indique la présélection dans les extraits.

Pour voir les couleurs réellement émises sur votre propre thème, exécuter `cat docs/rendu-correctif-c.ansi` depuis le clone. La capture conserve uniquement le texte et les séquences ANSI de style.

## Accueil

```text
 AI STARTER KIT · V1 Preview
Cible "/tmp/kit-c-p5ulhuvr" — non installé
Choisissez les consignes et les outils utiles à votre projet.
Projet existant ·  nodejs   react   vite

Ctrl+C pour quitter

 1/6   Maîtrise des assistants IA
◆  Choix simple · Votre niveau
● Débutant — je découvre les assistants IA (❯)
○ Intermédiaire — je code déjà avec leur aide
○ Avancé — je maîtrise assistants, skills et outils
↑/↓ : naviguer • Entrée : valider
```

## Sélection multiple

```text
 3/6   Besoins prioritaires
◆  Choix multiple · Vos priorités
◻ Comprendre un projet existant (❯)
◻ Structurer mes développements
◻ Améliorer la qualité du code
◻ Corriger des bugs et écrire des tests
◻ Développer de nouvelles fonctionnalités
◻ Autre besoin
↑/↓ : naviguer • Espace : cocher/décocher • Entrée : valider
```

## Synthèse et actions

```text
Synthèse de votre toolbox

▌ Mon projet
Projet — existant (confirmé)
Technologies confirmées — nodejs, react, vite
Besoins prioritaires — Comprendre un projet existant
Assistant — OpenCode · Débutant · Personnel

▌ Ma toolbox recommandée
Installation observée — Core absent.
Installable — Core
◆ Recommandation — Core seul. Le Core fournit les instructions de base, indépendantes de l’assistant.
Core · consignes dans AGENTS.md pour guider votre assistant.
Bootstrap facultatif pour documenter les conventions du projet, après installation du Core.

▌ Prochaines étapes
Aucun fichier modifié par ce questionnaire.
Appliquer ma toolbox ouvre l’aperçu avant confirmation.
◆  Choix simple · Votre choix
● Appliquer ma toolbox (❯)
○ Terminer sans installation
○ Modifier mes réponses
○ Personnaliser les ressources
○ Annuler
↑/↓ : naviguer • Entrée : valider
```

## Installation

```text
Aperçu de l’installation
Cible "/tmp/kit-c-p5ulhuvr" — non installé
Méthode : none (Core seul).
Fichiers à créer
  .ai-starter-kit/manifest.json
  AGENTS.md
Contenu exact de AGENTS.md · saisir « détail » pour le lire.
Saisir oui pour confirmer [non] > oui
Installation terminée. AGENTS.md créé, manifeste créé.
Vous pouvez lancer votre assistant depuis la cible.
OpenCode peut analyser ce projet et proposer un document de contexte. Vous pourrez le corriger avant toute écriture.
◆  Choix simple · Votre prochaine action
● Lancer OpenCode et analyser mon projet (❯)
○ Afficher la commande manuelle
○ Plus tard
↑/↓ : naviguer • Entrée : valider
```

Entrée a ouvert l’aperçu dans les deux modes. Dans des sessions séparées, Entrée à la confirmation a laissé uniquement le package.json initial. Après accord par `oui`, Entrée au menu suivant a lancé un substitut local d’OpenCode qui affichait les arguments reçus. Le prompt contenait bien « Propose le contexte et attends ma validation avant toute écriture. » Ce contrôle porte sur le passage de la consigne. Le comportement du modèle relève de la recette humaine.

Avec `TERM=dumb` en pseudo-terminal, le menu numéroté indiquait `Votre choix [Entrée = 10]` et `Votre prochaine action [Entrée = 3]`. Avec des flux redirigés, le lancement interactif reste indisponible.

## Recette humaine sur le projet pilote

1. Depuis le clone portant le correctif, vérifier que le lanceur utilisé pointe sur cette version. Dans le projet pilote, relever `git status --short` et `ai-kit doctor`, puis lancer `ai-kit toolbox`.
2. Lire l’accueil, vérifier les technologies et les six étapes. Avant la première frappe dans chaque menu, repérer la sélection active, les touches et le type de choix. Cocher puis décocher un besoin avec Espace.
3. En synthèse, modifier les besoins, vérifier les valeurs reprises et personnaliser le bootstrap. Vérifier que « Appliquer ma toolbox » est présélectionné. Repérer le Core installable, la recommandation, les avertissements et l’action principale. Quitter sans installer et comparer l’état Git.
4. Pour tester une écriture, utiliser une **copie temporaire du projet pilote** sans Core installé. Ouvrir l’aperçu, contrôler les chemins et refuser par Entrée. Relancer, consulter le contenu avec `détail` si AGENTS.md doit être créé, puis accepter explicitement avec `oui`. Si AGENTS.md existe déjà, vérifier le diff du bloc personnel. Contrôler le résultat avec `ai-kit doctor`. Vérifier que « Lancer OpenCode et analyser mon projet » est présélectionné. Choisir « Plus tard » ou la commande manuelle et vérifier que la préparation seule laisse OpenCode fermé.
5. Répéter les écrans en thème clair et sombre, avec `NO_COLOR=1 ai-kit toolbox`, puis avec `TERM=dumb ai-kit toolbox`. Consigner le terminal, sa largeur, les défauts de contraste ou de compréhension et les identifiants REC concernés dans le registre.

La clôture dépend du retour humain sur la lisibilité, les libellés et la visibilité de l’action principale.

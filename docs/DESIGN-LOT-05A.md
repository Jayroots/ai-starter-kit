# 05A.2 — Bootstrap standard

1. Vérifier la cible et le Core par le diagnostic existant. Refuser un Core divergent et guider vers init si absent.
2. Calculer à la demande les indices de stack dans les manifestes de premier niveau. Exposer leur provenance, les versions déclarées simples et les limites de lecture dans une fonction indépendante du terminal.
3. Fournir le skill depuis le clone approuvé. Un chemin supplémentaire de découverte pour la session OpenCode évite de modifier la cible, ses skills personnels et les manifestes historiques. L’assistant propose un document puis attend la validation du développeur.
4. Exercer le parcours et le retrait sur des dossiers temporaires, puis vérifier séparément la découverte par OpenCode. Le comparatif de graphes relève de 05C.

## Du clone à la session suivante

Depuis la cible, le développeur exécute la commande OpenCode affichée par le bootstrap. Pour ce processus, le champ `skills` de `OPENCODE_CONFIG_CONTENT` ajoute le chemin absolu du répertoire `templates/skills/` du clone. OpenCode peut ainsi découvrir `project-bootstrap/SKILL.md`. Le paramètre `--prompt` demande l’utilisation du skill et transmet les faits détectés. Si la variable contient déjà une configuration, le CLI affiche le chemin à y ajouter et la demande séparément. Le lancement reste manuel.

Après déplacement du clone, l’ancienne commande désigne un chemin périmé. Relancer le CLI depuis le nouvel emplacement pour obtenir la commande à jour, et recréer le raccourci `ai-kit` s’il pointait vers l’ancien clone. Après suppression, une copie approuvée du kit est nécessaire pour relancer le bootstrap. Le contexte validé reste lisible directement dans le projet.

Dans une nouvelle session ouverte à la racine du projet, le développeur peut demander « Lis docs/ai-project-context.md », ou indiquer le chemin du document équivalent retenu. Ce routage est explicite. Le skill prévoit aussi de proposer un lien depuis le README du projet après création du document et accord distinct du propriétaire. Le bootstrap ne modifie pas AGENTS.md pour rendre ce contexte visible.

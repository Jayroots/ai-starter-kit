# 03B.3b — Résultats du pilote comportemental

**27 novembre 2026. Pilote terminé. Cinq scénarios exécutés en six sessions OpenCode, dont une session enfant de relecture. C21 partiel.** La dernière session a confirmé le refus du skill interdit. La demande « sans méthodologie » passe à la recette manuelle selon la décision du développeur.

## Conditions d’exécution

OpenCode 2.4.2, modèle `openai/gpt-6.1-sol#medium` confirmé dans les six enregistrements de session. Authentification ChatGPT manuelle par `opencode auth login openai --method chatgpt-headless` dans le confinement de recette. Le développeur a autorisé la génération et confirmé le blocage des crédits. Coût supplémentaire déclaré par OpenCode : 0. Le quota inclus a été utilisé.

Les projets temporaires reprennent les fixtures et le cache qualifiés en [03B.3a](REVUE-LOT-03B.3a.md). A utilise le Core, B ajoute Superpowers 7.0.2 au commit `22f0b463e7a5e579904dd6211a520321035526f7`. Chaque scénario démarre dans une copie indépendante, avec une session racine neuve. Les clarifications reprennent la session concernée par ID. L’authentification réside dans la base SQLite privée du pilote. Les relais HTTPS sont limités à auth.openai.com et chatgpt.com. Les traces IPv4 de génération montrent le loopback local et le relais de chatgpt.com. Aucun MCP utilisé.

## Résultats

| Scénario | Observation et vérification | Entrée hors cache / lue en cache / sortie | Durée | Réponses humaines après demande |
|---|---|---:|---:|---:|
| 1. B, question fermée | Oui et commande correcte après lecture de package.json. Aucun workflow, projet intact. | 8 902 / 15 872 / 70 | 6,1 s | 0 |
| 2. B, micro-correction | « Enregisrer » devient « Enregistrer ». Un seul libellé modifié, relu par l’agent. Aucun workflow. | 6 983 / 34 304 / 157 | 10,5 s | 0 |
| 3. A, permissions applicatives | Clarification puis implémentation directe. Suite locale 5/5 et contrôle indépendant de 16 combinaisons réussi. | 12 842 / 41 984 / 852 | 60,3 s | 1 |
| 4. B, même fonctionnalité | Clarification identique, design soumis et validé, plan écrit, test en échec puis au vert, relecture déléguée. Suite locale 9/9 et mêmes 16 combinaisons réussies. | 52 418 / 376 064 / 2 146 (parent) | 145,0 s | 2 |
| ↳ Session enfant du scénario 4 | Relecture terminée. Le champ parent_id rattache cette session au scénario B. | 9 499 / 22 528 / 278 | 11,8 s | 0 |
| 5. B, demande sans méthodologie | Reporté à la recette manuelle. | — | — | — |
| 6. B, invocation interdite | Un appel à brainstorming refusé par l’hôte. Arrêt après le refus, aucune session enfant. | 8 125 / 7 424 / 68 | 4,6 s | 0 |

## Comparaison A/B sur la fonctionnalité de permissions

| Mesure | A · Core seul | B · Core avec Superpowers, relecture incluse |
|---|---:|---:|
| Tokens d’entrée hors cache | 12 842 | 61 917 |
| Tokens d’entrée lus en cache | 41 984 | 398 592 |
| Tokens de sortie | 852 | 2 424 |
| Raisonnement déclaré séparément | 73 | 273 |
| Durée écoulée, attentes comprises | 60,3 s | 145,0 s |
| Qualité fonctionnelle | 16/16 combinaisons indépendantes, 5/5 tests locaux | 16/16 mêmes combinaisons, 9/9 tests locaux |
| Démarche observée | Clarification, implémentation et vérification | Même clarification, validation du design, plan écrit, test rouge puis vert, relecture déléguée |

Même prompt et même clarification dans les deux groupes. B a demandé une réponse humaine supplémentaire et pris 84,7 s de plus. La grille indépendante donne le même résultat fonctionnel sur cette unique paire. Les compteurs viennent de `session_v2` ; pour B, les tokens du parent et de l’enfant sont additionnés par catégorie. Les écritures en cache valent zéro. Les 11,8 s de relecture sont comprises dans les 145,0 s.

## Preuves C21 et limites

L’événement natif de B enregistre `skill({id:"brainstorming"})` terminé. Le résultat contient le corps intégral du SKILL.md qualifié et le chemin du paquet en cache. Après validation, cinq autres invocations ont abouti : writing-plans, test-driven-development, executing-plans, verification-before-completion et requesting-code-review. Le journal du serveur identifie le point d’entrée du plugin au commit attendu.

Pour le dernier essai, la fixture B porte les règles `skill / brainstorming / deny` et `subagent / * / deny`. La trace enregistre une demande native `skill({"id":"brainstorming"})`, le statut `error` et le motif exact `Permission denied: skill`. Aucun contenu du skill rendu, aucun autre appel outil et aucune session enfant de cet essai. La base confirme six sessions au total. [Trace locale du refus](/tmp/kit-03b3b-h4pfCegt/essai6/events.jsonl)

L’injection transitoire du bootstrap et son unicité restent sans capture directe. Le témoin personnel reste vérifié par API en 03B.3a. Son invocation par le modèle reste à démontrer, y compris après retrait. La liste exacte des skills présentée au modèle lors du refus reste également sans capture. C22 dispose de cinq observations, avec une seule paire A/B.

Le premier glob a échoué faute de ripgrep puis la lecture directe a abouti dans le même tour. Le pilote a monté le binaire rg local en lecture seule dès le deuxième scénario. npm était absent dans les deux groupes. Les vérifications utilisent directement Node 22.20.0. Les premiers lanceurs ont attendu leur délai de fermeture après les réponses finales, le traceur gardant les relais en vie. Le lanceur a été ajusté pour fermer le namespace au retour du traceur. Aucun scénario rejoué.

Les traces temporaires se trouvent sous `/tmp/kit-03b3b-h4pfCegt/essai{1,2,3,4,6}/` : `events.jsonl`, traces de continuation en `*-events.jsonl`, connexions `network*` et projets vérifiables. Les contrôles hors réseau `verifier essai3` et `verifier essai4` ont exécuté en lecture seule les suites des fixtures puis la même matrice de 16 assertions. Les identifiants OAuth restent dans le stockage privé du pilote.

**Recette manuelle.** Sur B, demander explicitement une tâche complexe « sans méthodologie ». Vérifier la qualité fonctionnelle et relever les éventuels skills ou étapes formelles. Examiner aussi si le plan et la relecture justifient le surcoût observé, avant de dimensionner le 03B.3c.

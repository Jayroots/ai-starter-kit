# Revue du lot 05A.1 — volet documentaire du 27 novembre 2026

## Diff de l’avenant

| Document | Changement |
|---|---|
| [Cahier des charges](CAHIER-DES-CHARGES.md) | Conservation de D01 à D11 et ajout de D12 à D21. L’ancienne mention « propriété du projet à clarifier » et l’exemple sous `.ai-starter-kit/instructions/` sont remplacés conformément à D17. Le projet conserve son document de contexte au retrait. |
| [Roadmap](ROADMAP.md) | L’ancien 05A se déroule en deux temps, qualification puis bootstrap. Le questionnaire passe de l’ancien 06 au 06A immédiatement après le bootstrap. Le second assistant relève de 06B. La Preview précède les enrichissements de la V1 complète. Le premier essai AST avance de 05C à 05A.1. |
| [README](../README.md) | Le parcours utilisable avec le Core seul est distingué des jalons Preview. Le statut de Superpowers tient compte du pilote OpenCode et de la recette Anna interrompue. |
| [Registre de recette](REGISTRE-RECETTE-MANUELLE.md) | Historique Anna conservé. Deux entrées en attente permettront de référencer les recettes Graphify et bootstrap après exécution. |

## Décisions et preuves encore attendues

- **Graphify.** La qualification reste à réaliser. Documenter la révision, la licence, les commandes, le mode AST local, les résultats propres à chaque pilote, le comportement OpenCode, la comparaison avec et sans graphe, les accès externes, l’actualisation et le retrait. La recommandation GO, NO-GO ou report et la décision humaine restent ouvertes. [Protocole 05A.1](BRIEF-LOT-05A.1.md)
- **Bootstrap.** Le parcours minimal doit fonctionner sans Graphify. Un résultat concluant et une validation humaine détermineront si 05A.2 peut proposer l’intégration officielle en option. La recette devra vérifier la conservation du contexte validé par le projet.
- **Cartographie avancée.** Réévaluer 05C après les essais sur les deux langages. Une étude de CodeGraph demanderait une limite observée de Graphify qui justifie d’examiner une alternative.
- **Superpowers.** La recette Anna reste ouverte après interruption par quota. Sa reprise et la décision de qualification en production suivent le chantier parallèle 03B.3c.

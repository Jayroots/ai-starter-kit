# 06A — Choisir une toolbox locale

Le développeur peut examiner ce que le kit apporte à son projet avant d’installer le Core. La commande `toolbox --target CHEMIN` produit une proposition en mémoire. Le 06A.1 couvre le diagnostic, les questions, la révision et les commandes de poursuite. Le 06A.2 couvrira l’application après aperçu, accord et prise en compte de l’installation existante. [Brief validé](BRIEF-LOT-06A.1.md)

## Diagnostic et dialogue

Le CLI réutilise `targetPath`, le plan de `doctor` et `detectProjectFacts`. Le diagnostic reconnaît les manifestes historiques. Un blocage oriente vers `doctor` et un examen avec le propriétaire. Les technologies sont regroupées par identifiant avec leurs sources et versions déclarées. Les conventions de détection et les limites de lecture sont celles du bootstrap.

Le niveau de maîtrise de l’IA règle les explications. Le développeur confirme le type apparent, retient tout ou partie des indices techniques et peut ajouter une déclaration. Pour un projet neuf, le texte libre décrit les technologies envisagées. Un autre besoin peut être précisé sans citer de données client. Le choix de l’assistant et les contraintes de travail servent à expliquer la compatibilité et les précautions.

Le dialogue charge dynamiquement `@clack/prompts` pour les menus si les deux flux sont des TTY et que le terminal accepte les déplacements de curseur. Les six étapes utilisent les mêmes réponses et règles métier dans les deux modes. Les corrections réutilisent la sélection précédente. En mode clavier, seules les rubriques modifiées de la synthèse sont réaffichées. Sur un projet neuf, le besoin de comprendre un projet existant est écarté.

Un manifeste que le diagnostic ne reconnaît pas autorise la consultation après les contrôles de chemins et de fichiers existants. Son contenu ne fournit aucune information d’installation au questionnaire. La seule prochaine étape est `doctor`. Les autres blocages du diagnostic interrompent le dialogue.

Les champs libres et le parcours numéroté utilisent les flux Node et `node:readline`. Seules les lignes complètes sont prises en compte, avec une limite de 240 unités UTF-16 par réponse. Une entrée contenant des contrôles ou trop longue redemande la saisie. Les réponses libres sont affichées en texte. Le menu final permet de reprendre une rubrique ou de retirer le bootstrap et recalcule la proposition. La fin de flux et Ctrl+C annulent le parcours.

## Règles de décision

| Situation | Proposition |
|---|---|
| Core absent ou déjà installé | Proposer le Core comme base. Sur cible absente de toute installation, indiquer l’aperçu puis la commande interactive. Sur Core intact, rappeler la sélection enregistrée. |
| Besoin de structurer ses développements | En mode guidé, proposer l’unique méthode de production compatible si elle existe. S’il y en a plusieurs, laisser le choix explicite dans le menu. |
| Préférence explicite | Respecter Core uniquement ou la méthode choisie si elle convient à l’assistant et à l’environnement. Signaler une différence avec l’installation existante. |
| OpenCode et projet existant | Proposer le bootstrap pour documenter les conventions. Pour un projet neuf ou indéterminé, préciser à quel moment le lancer. |
| Autre assistant ou réseau restreint | Maintenir le Core indépendant, expliquer la qualification disponible et écarter les méthodes dont la première résolution peut demander le réseau dans un environnement restreint. |
| Besoin technique ou libre | Signaler l’absence de ressource dédiée. Une technologie déclarée ne crée aucun skill. |
| Demande de découverte expérimentale | Situer Superpowers séparément des méthodes approuvées en production. |

La fonction de recommandation reçoit les choix, le catalogue et la sélection installée. Elle se teste sans terminal ni accès disque. Le CLI tire ses méthodes de `productionCatalog()`. Les approbations et les métadonnées qualifiées restent celles du catalogue existant. Les commandes sont construites avec des arguments fixes et, lorsqu’il y a lieu, un identifiant de méthode approuvé.

Les réponses et la proposition durent une session. Le bootstrap conserve son parcours propre. La qualification de skills techniques appartient au lot 04B. [Design du bootstrap](DESIGN-LOT-05A.md) · [Roadmap](ROADMAP.md)

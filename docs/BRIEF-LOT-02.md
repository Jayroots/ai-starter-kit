# Brief Codex — Lot 02 : Intégration aux projets existants

## 1. Mission et état initial

Le lot 01 est validé par le responsable du projet : audit statique favorable, tests et contrôle TypeScript réussis sur son poste, commit effectué. Lire AGENTS.md, docs/CAHIER-DES-CHARGES.md, docs/ROADMAP.md, docs/BRIEF-LOT-01.md et le code actuel. Le présent brief est la seule autorisation d'implémentation du lot 02. Ne pas réimplémenter le lot 01.

Avant de coder, relever le commit de départ, l'état Git, les versions des outils et le résultat des contrôles existants. Vérifier la présence du lockfile et les commandes disponibles. Présenter un plan court, les changements de format du manifeste et les limites. Si une décision structurante s'écarte du présent design, demander validation avant de l'implémenter. Ne pas écraser les modifications locales.

## 2. Objectif et non-objectifs

Permettre l'installation du Core dans un projet possédant déjà un AGENTS.md personnel, avec ajout minimal identifiable, diff exact, consentement explicite, diagnostic, idempotence et retrait conservateur. Le contenu personnel doit être préservé octet pour octet en dehors de la zone gérée.

Conserver le fonctionnement sur les cibles sans AGENTS.md. Aucun skill, workflow, catalogue, MCP, questionnaire, AST, agent, adaptateur, personnalisation IA, appel réseau implicite ou inspection du code applicatif. Aucun nouveau CLI public ni dépendance d'exécution. Pas de refonte générique du moteur.

## 3. Design retenu

### 3.1 Deux modes de propriété

- Fichier entier : AGENTS.md créé par le kit sur une cible qui n'en possédait pas. Conserver les garanties du lot 01.
- Bloc : AGENTS.md préexistant, appartenant toujours au projet. Seule la zone ajoutée par le kit est gérée. Aucun fichier personnel ne doit être revendiqué sur la seule base d'une égalité de contenu.

En mode bloc, ajouter en fin de fichier une section délimitée par deux commentaires HTML sur des lignes dédiées :

```markdown
<!-- BEGIN AI STARTER KIT -->
## AI Starter Kit

- Respecter les conventions locales et le périmètre demandé.
- Protéger les secrets et les données du projet.
- Obtenir un accord explicite avant une opération sensible ou irréversible.
- Vérifier les résultats avant d’annoncer la fin du travail.
- Signaler les limites rencontrées et les vérifications non effectuées.
- Pour une question simple et fermée, répondre brièvement par oui ou non lorsque cela est possible. Ajouter uniquement les nuances indispensables et proposer des précisions si nécessaire. Adapter la longueur de la réponse à la complexité de la demande.
<!-- END AI STARTER KIT -->
```

Conserver les cinq invariants du lot 01 et ajouter le sixième invariant de concision ci-dessus dans AGENTS.md à la racine du kit et templates/AGENTS.md pour les nouvelles installations. Ne jamais sacrifier une alerte de sécurité, une incertitude ou une nuance indispensable à la concision. Ne pas imposer une relance systématique. Conserver le template historique du lot 01 inchangé comme référence de compatibilité ; aucune mise à jour silencieuse des installations existantes. Éviter une duplication maintenue manuellement : dériver le bloc du template actuel ou partager une source simple. Ne pas créer de référence vers une ressource absente. Aucune fusion sémantique ou réécriture du Markdown. Ne pas arbitrer automatiquement d'éventuelles contradictions avec les instructions personnelles ; le développeur examine le diff et peut refuser.

### 3.2 Préservation des octets

Lire et manipuler les octets sans normalisation globale. Supporter UTF-8 valide, avec ou sans BOM, fichiers vides, LF, CRLF, avec ou sans fin de ligne finale. Conserver le BOM et tous les octets d'origine. Choisir une convention déterministe de fins de ligne pour l'ajout (CRLF si fichier exclusivement CRLF, LF sinon), documenter les cas mixtes. Refuser les encodages non pris en charge, les fichiers binaires ou spéciaux, et fixer une limite de taille raisonnable documentée avant lecture. Conserver les permissions du fichier personnel dans le périmètre supporté ; signaler les limites sur les autres métadonnées.

Définir précisément la zone ajoutée, y compris les séparateurs nécessaires avant/après les marqueurs, pour que le cycle sans modification restitue les octets initiaux exactement. En présence d'ajouts personnels après installation, ne supprimer que la zone dont les limites et les octets sont reconnus sans ambiguïté ; ne pas rogner des blancs ou lignes personnelles. En cas d'ambiguïté, refuser et expliquer. Ne pas interpréter comme bloc géré des marqueurs préexistants, même dans un exemple Markdown : refuser conservativement les collisions.

### 3.3 Manifeste

Faire évoluer le manifeste versionné de façon minimale. Pour une nouvelle installation, enregistrer le mode de propriété (par exemple `file` ou `block`), le chemin fixe AGENTS.md, la provenance interne, la version du kit et les informations nécessaires à la vérification de la ressource. Pour le mode bloc, enregistrer l'empreinte SHA-256 de la zone exacte ajoutée, incluant les séparateurs, ainsi que les métadonnées minimales permettant de retrouver ses limites (par exemple convention de fin de ligne et séparateurs). Ne pas stocker une copie complète du fichier client, ni ses instructions, ni de secrets. Ne jamais utiliser un chemin arbitraire extrait du manifeste pour lire, écrire ou supprimer. Valider strictement le schéma, les valeurs autorisées, la version, les empreintes et leur cohérence avec les ressources connues du kit. Ne pas se fier uniquement à une empreinte fournie par un manifeste local modifiable.

Le format 1 du lot 01 doit rester reconnu pour son template et sa version historiques exacts. Conserver une référence connue et testable à ces données si nécessaire. `doctor`, `init` idempotent et `uninstall` doivent fonctionner sur une installation intacte du lot 01, sans migration silencieuse ni réécriture. Les états anciens non reconnus ou altérés restent bloqués. Ne pas construire de moteur générique de migration. Documenter la compatibilité descendante réellement couverte.

## 4. Contrat fonctionnel du CLI

Conserver `init --target CHEMIN [--dry-run]`, `doctor --target CHEMIN`, `uninstall --target CHEMIN [--dry-run]` et `--help`, ainsi que les codes de sortie 0/1/2 documentés au lot 01. Aucun `--yes`.

### init

- Cible sans AGENTS.md : comportement du lot 01.
- AGENTS.md personnel valide et aucun état kit : proposer l'ajout du bloc et la création du manifeste. Afficher un diff lisible exact (format unifié ou équivalent, avec traitement explicite de l'absence de fin de ligne), chemins et actions ; permettre de vérifier les ajouts et l'absence de suppressions personnelles.
- Annulation, EOF, dry-run : aucune mutation.
- Installation reconnue et intacte : aucune réécriture, même après modification personnelle hors bloc en mode bloc.
- Marqueurs présents sans manifeste, dossier réservé personnel, état partiel, incohérent ou altéré : refuser sans mutation.

### doctor

Lecture seule. Distinguer au minimum : non installé, AGENTS.md personnel raccordable, intact (fichier ou bloc), ressource manquante, bloc manquant, bloc divergent, marqueurs dupliqués/malformés, manifeste invalide, état incomplet, contenu inconnu dans dossier géré. Un changement personnel hors zone gérée n'est pas une divergence en mode bloc. Statut clair, code de sortie documenté. Pas de réparation automatique.

### uninstall

En mode fichier : conserver le contrat du lot 01. En mode bloc : afficher le diff exact du retrait et les actions sur les métadonnées. Après accord, retirer uniquement les octets de la zone reconnue et les métadonnées gérées. Ne jamais supprimer AGENTS.md en mode bloc, même s'il était vide avant installation ou si le résultat est vide. Préserver les modifications personnelles avant/après la zone ; refuser les divergences dans la zone, les marqueurs ambigus, les fichiers inconnus ou les états non reconnus. Conserver les éléments nécessaires au diagnostic. Une zone remplacée à l'identique peut être indétectable : avertir avant confirmation, comme au lot 01.

## 5. Sécurité, écritures et reprise

Maintenir les protections du lot 01 : cible explicite, validation des parents, refus des liens symboliques/jonctions, protection des chemins sensibles, création exclusive, aucun effacement récursif, refus des plans périmés. Refuser également les AGENTS.md personnels à liens physiques multiples avant toute modification. Ne pas suivre un fichier spécial ou un chemin injecté. Ne pas afficher de contenu personnel inutile dans les logs ; le diff local peut contenir du contexte strictement nécessaire, jamais transmis à un service externe.

La modification d'un fichier personnel nécessite une stratégie d'écriture sûre, distincte de la simple création du lot 01 : préparer les nouveaux octets dans un fichier temporaire créé exclusivement sur le même système de fichiers, préserver les permissions supportées, contrôler les erreurs d'écriture, puis remplacer le fichier via une opération adaptée à la plateforme testée. Ne pas tronquer directement le fichier personnel. Revalider la cible, l'identité et le contenu du fichier, les marqueurs et l'état des métadonnées après confirmation et juste avant les mutations, y compris le remplacement. Ne jamais appliquer un plan si le fichier a changé depuis l'aperçu, même hors bloc. Ne pas utiliser un remplacement qui écraserait silencieusement un fichier tiers apparu entre les contrôles ; documenter la fenêtre résiduelle TOCTOU et ne pas prétendre la supprimer par de simples vérifications.

Réserver l'opération par création/verrou exclusif ; empêcher deux opérations du kit de s'appliquer simultanément sur la même cible. Installer le manifeste final uniquement après l'écriture réussie de la ressource. Pendant le retrait, conserver un indicateur d'opération en cours jusqu'à la fin. Définir une procédure de reprise manuelle conservatrice pour les interruptions avant/après remplacement, avant/après manifeste et pendant le retrait. Un état partiel doit être détectable et bloquer les mutations. Nettoyer uniquement les temporaires dont la création et l'identité sont certaines ; ne jamais supprimer un fichier inconnu. Aucun rollback aveugle ni copie persistante des instructions personnelles. Ne pas promettre une transaction atomique multi-fichiers, ni une résistance absolue à un processus hostile de mêmes droits, ni la durabilité après coupure électrique sans preuve. Périmètre : checkout local privé au repos, Linux validé ; autres plateformes non garanties tant que non testées.

## 6. Tests d'acceptation

Exécuter le CLI réel dans des dossiers temporaires isolés. Conserver les tests du lot 01 et adapter uniquement les attentes A05/A06 devenues intentionnellement différentes : le fichier personnel n'est jamais revendiqué en mode fichier, dry-run/refus préservent tout, installation confirmée ne gère que le bloc. Ne pas supprimer les assertions de sécurité. Ajouter une fixture historique indépendante du code générateur actuel pour le format 1.

| ID | Scénario | Attendu |
|---|---|---|
| B01 | Projet Java/Spring fictif avec AGENTS.md, pom.xml et skill personnel | Dry-run exact, aucun changement ; accord ajoute uniquement le bloc et le manifeste. |
| B02 | Refus, EOF, réponse incomplète | Zéro mutation. |
| B03 | Réinstallation en mode bloc | Aucun doublon, mêmes octets et pas de réécriture. |
| B04 | Retrait dry-run, refus, puis accord | Diff exact ; retour aux octets et à l'arborescence initiaux. |
| B05 | Ajouts/modifications personnels avant et après le bloc | Doctor intact, init sans écriture ; retrait conserve exactement les octets personnels hors zone. |
| B06 | Bloc modifié ou supprimé, marqueurs inversés, incomplets ou dupliqués | Diagnostic clair, mutations refusées. |
| B07 | Marqueurs préexistants sans manifeste, y compris bloc identique | Aucun fichier revendiqué ni supprimé. |
| B08 | AGENTS.md personnel identique au template lot 01 | Mode bloc uniquement après accord ; désinstallation conserve le fichier initial. |
| B09 | Fichiers vides, BOM UTF-8, LF, CRLF, mixtes, sans fin de ligne, caractères non ASCII | Cycle exact octet pour octet ; aucune normalisation ; fichier personnel jamais supprimé. |
| B10 | Encodage invalide, binaire, taille excessive, symlink, hardlink, fichier spécial, parent lié | Refus sans mutation ; fichiers extérieurs préservés. |
| B11 | Manifeste altéré, chemin injecté, mode incohérent, contenu inconnu du dossier géré | Refus et diagnostic conservateur. |
| B12 | Modification personnelle ou remplacement de la cible entre aperçu et accord, init et retrait | Plan périmé refusé, contenu concurrent préservé. |
| B13 | Deux opérations concurrentes du kit (init/init, retrait/retrait, init/retrait si pertinent) | Aucun écrasement ni doublon ; état final explicable. |
| B14 | Pannes simulées avant/après remplacement et aux étapes critiques du manifeste/retrait | Pas de perte du contenu personnel, état détectable, reprise sûre ou blocage documenté. |
| B15 | Installation historique format 1 intacte et altérée | Intacte : diagnostic, idempotence et retrait sûrs ; altérée : blocage. |
| B16 | Cible sans AGENTS.md | Non-régression du cycle lot 01. |
| B17 | Cycle complet en mode bloc hors réseau | Vérifier avec strace si disponible ; sinon expliciter le test ignoré et sa raison. |
| B18 | Permissions du fichier personnel sur Linux, échec d'écriture/remplacement | Permissions supportées conservées ; aucune troncature ni mutation non approuvée. |
| B19 | Séparateurs modifiés, ajout personnel adjacent aux limites de la zone | Retrait exact si non ambigu, sinon refus conservateur ; aucun octet personnel retiré. |

Ajouter B20 : vérifier la présence du nouvel invariant dans les instructions du kit, le template des nouvelles installations et le bloc installé, sans modification des installations historiques. Ce test vérifie le contenu, pas le comportement probabiliste des agents.

Comparer instantanés avant/après, permissions lorsque pertinentes, codes de sortie et absence de réécriture. Tester les scénarios de collision et d'interruption avec injection de panne ciblée dans les processus de test, pas de mécanisme de panne dans le produit.

## 7. Documentation et expérience développeur

Mettre à jour README.md à chaque lot, sans refonte graphique finale. Distinguer clairement :

- Utilisation depuis le clone : Node 22.x >= 22.18 selon la plage actuelle, aucun npm install requis pour le CLI.
- Contribution au kit : si package-lock.json est présent et cohérent, `npm ci` ; sinon expliquer `npm install` et signaler l'absence du lockfile. L'installation des dépendances de développement est une action réseau potentielle, uniquement dans le clone du kit, jamais sur le projet client. Ne pas télécharger sans autorisation pendant l'implémentation. Conserver le lockfile versionné s'il existe, ne pas le modifier sans nécessité.
- `npm run typecheck`, `npm test`, `npm run check` et dépannage de `tsc: not found`.
- Deux recettes reproductibles : projet sans AGENTS.md et projet avec AGENTS.md personnel, avec exemple de diff, diagnostic et retrait ; utiliser des dossiers temporaires.
- Distinguer AGENTS.md du kit et AGENTS.md cible, fichier entièrement géré et bloc géré. Documenter les états, la compatibilité format 1, les limites de propriété, de concurrence et de plateforme, ainsi qu'une procédure manuelle de récupération prudente.

Actualiser la roadmap : lot 01 validé ; lot 02 implémenté en attente de recette/validation humaine au terme du travail. Ne pas marquer les lots suivants comme réalisés. Conserver le brief lot 01 intact. Prévoir dans la roadmap une finalisation éditoriale du README V1 (schémas, arborescence, aperçus terminal, guide rapide et dépannage), sans produire ces illustrations maintenant.

## 8. Ordre de travail et restitution

1. État initial et plan court, confirmer le modèle de propriété et les limites.
2. Tests de référence et fixtures historiques.
3. Délimitation et manipulation des octets, format de manifeste, plan et diff.
4. Installation, diagnostic et retrait, protections d'écriture et interruptions.
5. Tests de non-régression, tests B01–B20, recette manuelle et documentation.

Restituer les fichiers modifiés, décisions et hypothèses, différences par rapport au lot 01, commandes et sorties réellement exécutées (versions, plateforme, nombres de tests réussis/échoués/ignorés), tests non exécutés, démonstration reproductible, limites et écarts. Fournir un bilan A01–A16 et B01–B20 avec renvoi aux tests. Ne pas confondre présence d'un test et exécution réussie. Ne pas annoncer une compatibilité agent non testée.

## 9. Definition of Done

Le lot est prêt pour validation uniquement si le cycle fichier entier reste fonctionnel, le cycle bloc est réversible, les modifications personnelles sont préservées, les états ambigus sont bloqués, les tests et contrôles disponibles sont exécutés et leurs limites documentées. Le Core reste simple, local, sans dépendances d'exécution, neutre et sans fonctionnalités futures. Ne pas faire de commit, push ou PR sans accord. Ne pas commencer le lot 03. Attendre la validation humaine.

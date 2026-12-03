# Guide technique du Starter Kit

Le kit exige Node **22.x, de 22.18.0 inclus à 23.0.0 exclu**. Il recherche le runtime dans les répertoires absolus du PATH, puis sous nvm lorsque celui-ci est disponible. Vous pouvez désigner explicitement un runtime par son chemin absolu avec `--runtime CHEMIN` ou la variable d’environnement `AI_KIT_NODE`. Si aucun runtime compatible n’est détecté, le kit affiche l’instruction d’installation officielle et ne modifie rien. Sur un clone neuf, confirmez la préparation des dépendances.

## Utiliser le CLI depuis le clone

Le Core propose neuf instructions. Si le projet possède déjà un `AGENTS.md`, le développeur examine le diff avant de décider d’y ajouter un bloc. Les contributeurs trouveront les règles de développement dans l’[AGENTS.md du kit](../AGENTS.md) et les instructions installables dans le [modèle du projet](../templates/AGENTS.md).

Utiliser **Node 22.x à partir de 22.18.0**. Le CLI s’exécute directement, sans build. Les commandes historiques et le questionnaire numéroté fonctionnent sans installation npm. Il travaille hors ligne, sans modèle et sans inspection du code applicatif. Les recettes ont été réalisées sous Linux x86_64 et sous Windows avec Node 22.20.0 ; la borne minimale 22.18.0 reste à exercer sur poste réel. Exécuter les recettes depuis la racine du clone, dans un shell Unix, sur des cibles temporaires. Lire le plan avant de confirmer. La dernière invite accepte **oui**, quelle que soit la casse, puis Entrée. En parcours manuel, une première invite attend **manuel** puis Entrée. Une réponse différente ou incomplète annule toute l’opération.

### Dépanner la commande installée

Les lanceurs se trouvent dans `~/.local/bin` (Linux, macOS, Git Bash) : `ai-kit` pour les shells Unix et `ai-kit.cmd` pour Windows. Ce dossier doit figurer dans le PATH de vos nouveaux terminaux avant toute ancienne commande npm homonyme. Vérifiez avec `type -a ai-kit` sous Unix, `where.exe ai-kit` sous Windows. Pour utiliser directement le lanceur par défaut depuis PowerShell, exécutez `& "$HOME/.local/bin/ai-kit.cmd" toolbox`. Sous Bash ou Zsh, utilisez `"$HOME/.local/bin/ai-kit" toolbox`. Le lanceur conserve le PATH du projet. Un lanceur modifié à la main ou un fichier personnel au même nom est refusé.

Le PATH est configuré par l'utilisateur ou son service informatique. Une entrée configurée manuellement reste sous la responsabilité de son propriétaire ; le retrait global ne vise que l'entrée tracée par le marqueur d'une ancienne installation, voir [la désinstallation globale](#désinstallation-globale-et-nettoyage-du-path-historique).

### Runtime du kit et compatibilité Node

Le kit exige Node **22.x, de 22.18.0 inclus à 23.0.0 exclu** (détection décrite dans l'introduction). Le lanceur épingle le runtime détecté lors de l'installation et l'appelle par chemin absolu : changer de version Node active, par exemple avec nvm, ne modifie pas le runtime du kit, et le projet conserve sa version habituelle. Le terminal, le projet et le kit tournent ainsi sous des Node indépendants.

Si le runtime épinglé disparaît (désinstallation de nvm, changement de poste), le lanceur échoue : relancez l'installateur depuis le clone pour détecter et épingler un runtime compatible, ou désignez-le explicitement avec `--runtime CHEMIN` ou la variable `AI_KIT_NODE`. Si le clone est déplacé, relancez aussi l'installateur depuis son nouvel emplacement.

Qualification : les recettes Linux et Windows ont exercé Node 22.20.0. La borne minimale 22.18.0 n'a pas été validée sur poste réel ; le Node 22.13.1 n'a servi qu'à l'amorçage de l'installateur et au diagnostic d'identité NTFS. [Registre W4.3](REGISTRE-RECETTE-MANUELLE.md#w43--recette-windows)

### Alternative npm

Depuis le clone avec Node 22 compatible, utilisez `npm ci --omit=dev --ignore-scripts` puis `npm install --global --offline --ignore-scripts .`. Retrait dans le même préfixe avec `npm uninstall --global ai-starter-kit`.

Vérifiez `node -v`, `npm prefix -g` et, sous Unix, `command -v ai-kit`. Le dossier `bin` du préfixe doit figurer dans le PATH habituel. Avec nvm, un autre Node peut sélectionner un autre préfixe. Retrouvez la version utilisée pour l’installation ou réinstallez le lien dans le préfixe compatible choisi. Sur un poste restreint, utilisez un préfixe utilisateur autorisé.

Le lien npm suit le contenu du clone. Après un déplacement, refaites l’installation depuis son nouvel emplacement. Après une mise à jour du lockfile, relancez la préparation des dépendances dans le clone. Les cinq commandes de projet prennent le répertoire courant par défaut. Utilisez `--target CHEMIN` pour désigner explicitement un autre dossier.

### Désinstallation globale et nettoyage du PATH historique

Depuis le clone, relancez l'installateur avec `--uninstall` (`.\install.cmd --uninstall` sous Windows, `./install.sh --uninstall` sous Unix). La désinstallation recueille deux accords distincts avant toute modification : le retrait des lanceurs, puis le retrait du marqueur et de l'entrée PATH utilisateur ajoutée par une ancienne installation. Sans second accord, les lanceurs sont retirés et le marqueur comme l'entrée PATH sont conservés ; la conservation est la valeur par défaut.

Le retrait confirmé de l'entrée PATH n'aboutit que si le dossier ne contient plus que les fichiers gérés par le kit. Dans le cas contraire, l'aperçu liste les fichiers personnels en cause et l'entrée reste en place avec le motif ; déplacez-les, puis relancez la désinstallation pour achever le nettoyage. Une entrée PATH configurée manuellement, ou par votre service informatique, n'est jamais retirée : le retrait ne vise que l'entrée tracée par le marqueur. [Recette W4.2](REGISTRE-RECETTE-MANUELLE.md#w42--échec-de-désinstallation-globale-sous-windows)

### Choisir une toolbox pour son projet

Depuis le projet, lancer `ai-kit toolbox`. Depuis le clone, utiliser `node src/cli.ts toolbox --target CHEMIN`. Le questionnaire fonctionne hors ligne, y compris avant l’installation du Core. Il indique l’état du Core et les technologies repérées avec leurs sources.

Pour préparer la navigation clavier, exécuter **dans le clone du kit** `npm ci --ignore-scripts` (ou `npm ci --omit=dev --ignore-scripts` pour l’usage seul). Cette préparation installe les versions du lockfile et peut nécessiter le réseau. Le questionnaire fonctionne ensuite hors ligne. Depuis un autre projet, on peut indiquer le chemin du CLI, par exemple `node ~/DEV/ai-starter-kit/src/cli.ts toolbox --target .`.

Utiliser ↑ et ↓ pour naviguer, Espace pour cocher et Entrée pour confirmer. Les technologies détectées sont précochées. « Modifier mes réponses » reprend les valeurs précédentes. « Personnaliser les ressources » permet de revoir la méthode ou le bootstrap. « Terminer sans installation » affiche les commandes disponibles pour reprendre plus tard. « Appliquer ma toolbox » affiche l’aperçu de l’installateur. Pour un nouvel AGENTS.md, saisir `détail` pour lire son contenu avant de décider. Entrée refuse l’écriture. Saisir `oui` pour confirmer, y compris pour l’ajout du bloc dans un AGENTS.md personnel. Si le Core est déjà intact avec la même sélection, le CLI le signale sans le réinstaller. Avec des flux redirigés, un terminal minimal ou Clack absent, le dialogue propose les numéros. Sur un manifeste inconnu, le questionnaire reste consultable en mode diagnostic et indique uniquement la commande `doctor` pour la suite.

En production, la base proposée est le Core seul. La synthèse explique les besoins couverts par le bootstrap et ceux qui restent sans ressource dédiée. Choisir « superpowers — OpenCode 2.4.2 » pour installer la méthode ou « Core uniquement » pour la décliner. Si le bootstrap est retenu pour OpenCode, choisir « Lancer OpenCode et analyser mon projet » après application pour ouvrir la session dans la cible. Dans un terminal, Entrée ouvre l’aperçu si la sélection est applicable. Si une autre méthode est installée, modifier le choix ou examiner le retrait manuel avant de relancer le questionnaire. Au stade de la confirmation, Entrée refuse et `oui`, quelle que soit la casse, autorise l’écriture. Après installation, le lancement est présélectionné dans un terminal si le kit trouve OpenCode. Avec des flux redirigés, le choix par défaut reste « Plus tard ». « Afficher la commande manuelle » reste disponible, y compris avec des flux redirigés. Les commandes de la synthèse restent disponibles pour un usage manuel. En cas de divergence, examiner `ai-kit doctor`. [Recette sur trois projets fictifs](REVUE-LOT-06A.1.md)

### Préparer ou actualiser le contexte d’un projet

Depuis la racine du projet, après installation du Core, exécuter `ai-kit bootstrap` pour vérifier la cible et lire les indices techniques. Pour ouvrir la session, exécuter **`ai-kit bootstrap --launch`**. Les deux commandes acceptent `--target CHEMIN`. Depuis le clone, utiliser `node src/cli.ts bootstrap --launch --target CHEMIN`. Le choix de lancement dans la toolbox appelle le même code. Utiliser un modèle autorisé à lire le projet.

Le skill propose de réutiliser le document de contexte existant ou de créer `docs/ai-project-context.md`. Relire la proposition et confirmer les corrections utiles avant écriture. Dans une nouvelle session, indiquer ce chemin pour reprendre le travail. Relancer le bootstrap pour une mise à jour. Le contexte appartient au projet et reste en place au retrait du Core. Les indices proviennent de quelques manifestes et chemins conventionnels, sans installation de dépendances ni exécution des scripts du projet.

Le kit recherche OpenCode dans les répertoires absolus du PATH de l’utilisateur. Le projet cible, le répertoire courant et les candidats qui y aboutissent par un lien sont exclus. Les répertoires d’outils et les destinations de leurs liens doivent être maîtrisés par l’utilisateur. Sous Windows, le kit reconnaît `opencode.exe` et le shim npm natif de `@opencode/cli` pointant sur `bin/opencode.exe`. Il lance l’exécutable résolu directement. La préparation et les menus inspectent les fichiers. Le sondage de version intervient après le choix de lancement si la méthode possède une version qualifiée. Une configuration de session personnelle renseignée bloque le lancement automatique. Le mode de préparation indique le chemin du skill et la demande à transmettre manuellement. [Recette du correctif B sur le projet pilote](REGISTRE-RECETTE-MANUELLE.md#correctif-b--recette-du-projet-pilote-sous-linux)

### Configurer le modèle pour OpenCode

OpenCode a besoin d'un fournisseur de modèle et d'une clé API pour fonctionner. Les recettes du kit couvrent la résolution et le lancement d'OpenCode ; la qualification des paramètres NEOGEN et de la configuration de sécurité d'OpenCode reste réservée à W6.

Pour éviter tout secret en clair dans les fichiers, configurez le fournisseur et le modèle par défaut dans le fichier **global** `~/.config/opencode/opencode.json(c)` : OpenCode fusionne ce fichier avec les configurations de projet. Le kit ne possède pas systématiquement le `opencode.json` d'un projet : il n'en crée un que pour la configuration native d'une méthode choisie et préserve les configurations personnelles existantes, qui basculent le raccordement en mode manuel avec octets et mode conservés (voir [Choisir ou conserver une méthode](#choisir-ou-conserver-une-méthode)). Vos réglages de fournisseur dans le fichier global restent de toute façon hors de portée du kit. Dans sa configuration, OpenCode substitue `{env:VARIABLE}` et `{file:CHEMIN}` ; une variable absente ou un fichier manquant devient une chaîne vide. [Variables](https://opencode.ai/docs/config/#variables) · [Emplacements](https://opencode.ai/docs/config/#locations)

La clé API provient de votre compte du fournisseur. Posez-la en variable d'environnement de session (export dans le shell courant), ou recourez à un mécanisme de stockage des secrets approuvé par l'entreprise — jamais en clair dans un fichier de configuration ni dans le dépôt. Pour un fournisseur déjà présent dans le catalogue d'OpenCode, `/connect` puis `/models` suffisent.

Le fournisseur interne NEOGEN se déclare comme fournisseur personnalisé. La [documentation officielle](https://opencode.ai/docs/providers/#custom) décrit chaque champ ; la structure à compléter :

```jsonc title="~/.config/opencode/opencode.jsonc"
{
  "$schema": "https://opencode.ai/config.json",
  "model": "neogen/MODEL",
  "providers": {
    "neogen": {
      "env": ["NEOGEN_API_KEY"],
      "package": "PAQUET",
      "settings": { "baseURL": "URL" },
      "models": { "MODEL": {} },
    },
  },
}
```

**Informations manquantes, à qualifier en W6.** Ni le kit ni ce guide ne fournissent les paramètres NEOGEN. À obtenir auprès du compte ou de la documentation NEOGEN : l'identifiant du fournisseur, l'URL de base de l'API, le paquet d'exécution adapté à son API, les identifiants des modèles disponibles et le nom de la variable d'environnement attendue pour la clé. Aucun de ces paramètres n'a été qualifié en session OpenCode dans les recettes du kit ; leur qualification est reportée à W6, avec la configuration de sécurité d'OpenCode. Ne présentez pas un exemple complété sans les vérifier sur la version d'OpenCode ciblée.

### Consulter le catalogue

Depuis le clone, sans projet cible ni assistant installé :

```console
$ node src/cli.ts catalog
none — Core seul (par défaut)
superpowers — https://github.com/obra/superpowers v7.0.2 @ 22f0b463e7a5e579904dd6211a520321035526f7 (MIT)
  native-plugin · paquet superpowers · projet opencode · dialecte v2
  Audit reviewed-static · exécute du code dans l’hôte · première résolution potentiellement en réseau.
```

Le CLI lit les sélections approuvées par la distribution. `none` signifie que le kit installe uniquement le Core. Les méthodes personnelles ou globales restent sous le contrôle du développeur.

Superpowers officiel v7.0.2 (MIT) est épinglé au commit `22f0b463e7a5e579904dd6211a520321035526f7`. OpenCode exécute le plugin dans son processus. La première résolution peut utiliser le réseau. Sur Linux x86_64, la découverte persistante a été vérifiée sur 2.4.2 et l’activation par le modèle sur 2.4.1. Node 22.18.0 et 22.20.0 ont passé la suite. Windows a été validé en recette manuelle sur le poste du développeur. macOS reste à qualifier. [Registre de recette](REGISTRE-RECETTE-MANUELLE.md)


### Choisir ou conserver une méthode

`init --target CHEMIN [--method ID] [--dry-run]` accepte les sélections affichées par `catalog`. Sur une cible neuve, omettre l’option ou choisir `--method none` installe le Core seul. Sur une installation existante, omettre l’option conserve la méthode et sa révision. Un second `init` intact laisse les fichiers en place. Pour changer de méthode, examiner et confirmer le retrait, puis réinstaller avec le choix voulu. Le code de sortie est 0 pour un aperçu valide, une annulation volontaire ou un succès, 1 pour un refus technique et 2 pour une erreur de syntaxe.

Le parcours avec méthode est exercé dans une **distribution de recette isolée**. Pour une nouvelle sélection, la distribution doit approuver la source exacte, l’empreinte et une version précise de l’hôte. Le CLI affiche la version attendue. Il appartient au développeur de vérifier sa version, les sources parentes ou globales, les surcharges et l’arrêt de tout service susceptible de charger le plugin pendant l’écriture. La version 2.0.7 utilisée comme donnée de test n’a fait l’objet d’aucune session OpenCode. [Revue du jalon 03B.2](REVUE-LOT-03B.2.md)

| Dans le projet | Aperçu, accord et résultat |
| --- | --- |
| Aucun raccordement local connu | L’aperçu montre la référence Git au commit exact, la licence, les octets du JSON et le changement de `AGENTS.md`. Après accord, le CLI réserve son dossier, écrit les instructions, crée exclusivement `opencode.json`, puis écrit le manifeste. |
| Configuration personnelle lisible | Le propriétaire examine le raccordement proposé, saisit `manuel`, puis confirme le plan par `oui`. Le fichier personnel conserve ses octets et son mode. `doctor` indique « en attente » jusqu’à une référence observable. Une référence exacte déjà présente est externe. |
| Autre révision, doublon, homonyme, source ambiguë ou dangereuse | Le raccordement est suspendu. Le propriétaire examine les sources, puis peut demander un nouvel aperçu. Les variantes JSONC contenant des commentaires et les substitutions demandent une vérification manuelle. |
| Retrait d’une méthode | Arrêter l’hôte. Une référence créée par le kit doit être intacte pour autoriser son retrait. Une référence personnelle peut continuer à charger le plugin après le retrait du Core. L’aperçu donne au propriétaire la référence à retirer. |

L’adaptateur examine les quatre noms `opencode.json` / `opencode.jsonc`, à la racine et sous `.opencode/`, ainsi que les entrées locales de plugins et de skills. Il limite chaque configuration à 1 Mio et chaque répertoire de découverte à 1 024 entrées immédiates. Il préserve les fichiers personnels, le cache, les copies et les artefacts de travail. Le diagnostic porte sur les observations locales. Chargement et activation restent à vérifier en session autorisée.

### 1. Projet sans AGENTS.md

```sh
node --version
node src/cli.ts --help
cible=$(mktemp -d)
node src/cli.ts init --target "$cible" --dry-run
node src/cli.ts init --target "$cible"
node src/cli.ts doctor --target "$cible"
node src/cli.ts uninstall --target "$cible" --dry-run
node src/cli.ts uninstall --target "$cible"
rmdir "$cible"
```

L’aperçu affiche le contenu du nouveau fichier. L’accord crée `AGENTS.md` et `.ai-starter-kit/manifest.json`. Le diagnostic donne `intact (fichier)`. Le retrait supprime les deux fichiers et le répertoire géré vide. Le dernier `rmdir` vérifie que la cible est à nouveau vide.

### 2. Projet avec AGENTS.md personnel

```sh
atelier=$(mktemp -d)
cible="$atelier/projet"
mkdir "$cible"
printf 'Notes' > "$cible/AGENTS.md"
cp -p "$cible/AGENTS.md" "$atelier/initial"
node src/cli.ts init --target "$cible" --dry-run
cmp "$atelier/initial" "$cible/AGENTS.md"
node src/cli.ts init --target "$cible"
node src/cli.ts doctor --target "$cible"
node src/cli.ts init --target "$cible"
node src/cli.ts uninstall --target "$cible" --dry-run
node src/cli.ts uninstall --target "$cible"
cmp "$atelier/initial" "$cible/AGENTS.md"
test ! -e "$cible/.ai-starter-kit"
```

Pour `Notes`, le diff commence ainsi (extrait). Chaque ligne signée contient une chaîne JSON. Leur concaténation donne exactement les octets UTF-8 ajoutés ou retirés à l’offset indiqué. Le contenu personnel reste hors de l’affichage.

```text
AGENTS.md, octet 5 (base 0), ajout de 980 octets. Fichier avant opération : sans fin de ligne finale.
+ "\n"
+ "<!-- BEGIN AI STARTER KIT -->\n"
+ "## AI Starter Kit\n"
```

Le diagnostic indique `intact (bloc)`. Le second `init` laisse le fichier et le manifeste en place. L’aperçu du retrait affiche la plage avec le signe `-`. Le dernier `cmp` vérifie également l’absence de saut de ligne après `Notes`. En usage courant, les éditions avant et après le bloc restent possibles. Le retrait conserve ces octets et laisse toujours le fichier personnel en place, même vide.

## Propriété et diagnostic

| État de la cible | Comportement |
| --- | --- |
| Non installé | `init` propose le mode fichier. |
| AGENTS.md personnel raccordable | `init` propose le mode bloc, même pour un fichier identique à un template connu. `uninstall` refuse. |
| Intact (fichier ou bloc) | `init` est idempotent. `uninstall` propose le retrait correspondant au mode. |
| Ressource ou bloc manquant, contenu divergent, marqueurs malformés, dupliqués ou présents sans manifeste | Examiner le fichier et l’aperçu sauvegardé, si disponible. Les mutations sont bloquées. |
| Manifeste invalide, état incomplet, dossier réservé personnel, entrée inconnue | Conserver les fichiers pour examen. La reprise est manuelle. |

`doctor` et `--dry-run` sont en lecture seule. Codes de sortie : **0** pour un état ordinaire, un succès ou une annulation, **1** pour un conflit, un plan périmé, une entrée non prise en charge ou une erreur d’accès, **2** pour une syntaxe invalide.

Le manifeste de **format 3** enregistre la méthode sélectionnée (ou `none`), la provenance et la révision approuvées, le choix natif, les répertoires créés et les ressources gérées. Une entrée de ressource peut appartenir au Core indépendamment de toute méthode. Pour un bloc, l’empreinte couvre la plage exacte, y compris la fin de ligne et le séparateur. Le CLI reconstruit un inventaire canonique à partir des ressources de la distribution, compare les octets du manifeste, puis vérifie les fichiers. Une entrée ajoutée ou un chemin substitué bloque la mutation. Le choix natif est enregistré à l’installation. Chaque diagnostic observe de nouveau les fichiers.

**Compatibilité historique.** Le CLI reconnaît le format 1 canonique du kit 0.1.0 et les états fichier/bloc du format 2 du lot 02. Il reconnaît aussi les manifestes v3 antérieurs au lot 03C, en fichier et en bloc, avec les instructions propres à la méthode quand sa révision figure toujours dans la distribution approuvée. Le diagnostic, l’initialisation idempotente et le retrait utilisent les octets historiques, indépendamment du template courant. L’installation conserve son format jusqu’au retrait confirmé.

**Limites de propriété.** Le manifeste local est non signé. Une copie complète ou une reconstruction cohérente de l’état peut être reconnue. Un remplacement à contenu identique peut être indétectable, y compris pour un séparateur. L’accord au retrait couvre cette limite.

### Octets et permissions

Le plafond est de **1 Mio** pour `AGENTS.md`, bloc compris, et de **64 Kio** pour le manifeste v3. Les formats 1 et 2 gardent leur limite de **4 Kio**. La taille est contrôlée avant la lecture. Le raccordement accepte le texte UTF-8 valide avec ou sans BOM, y compris un fichier vide. Il refuse les octets de contrôle ASCII autres que tabulation, CR et LF, ainsi que les fichiers spéciaux et les liens multiples ou symboliques. Les contrôles du lot 01 sur les parents, le clone et les chemins sensibles s’appliquent toujours.

Tous les octets personnels restent en place autour de la plage gérée. L’ajout utilise CRLF si toutes les fins de ligne existantes sont CRLF, et LF dans les autres cas, notamment les fichiers mixtes. Si la dernière ligne est inachevée, la plage commence par un séparateur. Un fichier vide ou réduit au BOM reçoit directement le marqueur. La fin de ligne du marqueur final appartient au bloc. Un CR personnel terminal est distingué dans le manifeste pour détecter un LF devenu ambigu. Le retrait exige une paire unique de marqueurs, sur des lignes dédiées, avec les octets attendus. Des marqueurs dans un exemple Markdown constituent aussi une collision.

Si `ai-kit catalog` affiche « Lecture du descripteur refusée », vérifier les permissions du clone du kit, de `catalog/methods/superpowers`, de ses dossiers parents dans le clone et de `descriptor.json`. Une distribution accessible en écriture au groupe est refusée. Sur le projet cible, une racine Linux en mode 775 permet le parcours Core seul. Le raccordement OpenCode refuse un projet dont le groupe peut modifier les entrées de la racine. Vérifier les membres du groupe et les conditions de partage avec le propriétaire. Le kit conserve les permissions. [Recette 775](REGISTRE-RECETTE-MANUELLE.md#permissions-linux)

Sous Linux, le remplacement conserve les bits de permissions ordinaires et exige un nouveau fichier de même propriétaire et groupe. Les bits spéciaux sont refusés. L’inode et les horodatages changent au remplacement. La conservation des ACL, attributs étendus et autres métadonnées n’est pas garantie. Windows est décrit ci-dessous ; macOS reste à tester.

**Windows.** Node expose notamment l’attribut lecture seule à travers le mode. Le Core conserve le mode observé dans les comparaisons d’état. Les règles POSIX sur le groupe et les bits spéciaux restent propres à Unix. Sur Windows, les protections comprennent le contrôle du type, des liens, des parents, des tailles et des empreintes. L’identité du fichier créé provient du descripteur utilisé pour écrire. Les lectures sensibles comparent le descripteur et le nom avant et après lecture. Sans `O_NOFOLLOW` ni `O_NONBLOCK`, une substitution peut déjà avoir été suivie ou l’ouverture avoir bloqué avant le contrôle suivant.

Utiliser une distribution, un dossier de lanceurs et un projet dont les accès sont maîtrisés. Le kit ne mesure pas les ACL NTFS. Lors du remplacement d’un `AGENTS.md` personnel, le nouveau fichier est créé dans `.ai-starter-kit`, puis publié par lien physique. Les règles d’héritage à la création du temporaire déterminent ses ACL. Les autorisations explicites de l’original peuvent être perdues. [Droits de fichiers Windows](https://learn.microsoft.com/en-us/windows/win32/fileio/file-security-and-access-rights) · [Liens physiques NTFS](https://learn.microsoft.com/en-us/windows/win32/fileio/hard-links-and-junctions)

**Concurrence.** L’installateur global revérifie les ressources après confirmation et publie le nouveau lanceur par lien exclusif. En cas d’interruption entre deux fichiers, examiner les sorties et les éventuels originaux dans `.ai-kit-*/original` avant de relancer. Le retrait d’une ancienne entrée du PATH Windows utilise des lectures et écritures séparées. Un autre éditeur peut intervenir entre les deux. En cas d’échec au retrait du PATH, le marqueur reste disponible pour la reprise. Un marqueur historique ne précise pas si la valeur Path existait avant l’ajout. Dans ce cas, un retrait qui laisse une valeur vide la conserve.

### Interruption et reprise manuelle

L’installation réserve `.ai-starter-kit/` par création exclusive. Le retrait crée `retrait.lock` dans le dossier géré. Le CLI revalide la cible et l’état prévu entre les mutations. Pour un bloc, il prépare `nouveau.tmp` sur le même système de fichiers, déplace l’original sous un nom temporaire unique, puis publie le nouveau fichier par lien physique exclusif. Si un tiers a occupé le nom `AGENTS.md`, la publication échoue et préserve ce fichier. Les temporaires sont retirés après vérification. En présence d’une méthode, la configuration native gérée est la dernière ressource créée et la première retirée après prise du verrou. Le manifeste complet vient en dernier à l’installation. Pendant le retrait, le verrou puis le dossier réservé vide signalent l’opération jusqu’à sa fin.

Après interruption, garder l’hôte arrêté, arrêter les opérations sur la cible et lancer `doctor`. Confirmer qu’aucun CLI n’est encore actif. Examiner localement les noms, permissions et octets avec le responsable du projet, à partir de l’aperçu ou d’une référence de confiance. Les temporaires peuvent contenir du texte personnel.

| Point d’arrêt | Vérification et reprise |
| --- | --- |
| Avant déplacement | Vérifier que le fichier racine est l’original. Un éventuel `nouveau.tmp` peut être incomplet. |
| Après déplacement, avant publication | Si `AGENTS.md` manque, retrouver l’original sous `original-<identifiant>.tmp`. Vérifier son contenu et ses permissions, puis le remettre en place par création exclusive sur un nom libre. Si le nom est occupé, conserver les deux fichiers et décider avec le projet. |
| Après publication, avant ou pendant l’écriture du manifeste | Comparer le fichier racine au résultat approuvé. Un manifeste absent ou partiel bloque les mutations. Décider manuellement de conserver la version publiée ou de restituer les octets initiaux à partir d’une référence vérifiée. |
| Entre les instructions et le manifeste v3 | Le fichier natif peut manquer, être vide, partiel ou complet. Examiner son origine, son contenu et les autres fichiers avec le responsable. Garder le service arrêté pendant la récupération. |
| Après écriture du manifeste | Un diagnostic intact indique une installation achevée. Toute divergence demande un examen. |
| Pendant le retrait | Examiner le verrou, le fichier racine, les éventuels temporaires et le manifeste. Vérifier les octets personnels attendus avant de terminer le nettoyage. Après suppression du verrou seul, le répertoire réservé vide bloque encore `init`. |

Une fois le contenu personnel vérifié, retirer individuellement les seuls éléments attribués à l’opération avec certitude, puis le dossier géré s’il est vide. Relancer `doctor` avant toute nouvelle demande. Un dossier réservé vide peut aussi appartenir au projet.

Le périmètre testé est un checkout Linux privé au repos. Le nom `AGENTS.md` peut être brièvement absent entre déplacement et publication. Les opérations successives laissent une fenêtre entre contrôle et mutation face à un autre processus de mêmes droits. Les tests d’interruption portent sur le processus. L’atomicité multi-fichiers et la durabilité après coupure électrique ne sont pas garanties.

## Windows

### Configurer le PATH sans droits administrateur

Ouvrez la boîte de dialogue des variables d'environnement de votre utilisateur :

```console
rundll32.exe sysdm.cpl,EditEnvironmentVariables
```

Modifiez la variable `Path` de la section « Variables utilisateur » pour y ajouter le dossier des lanceurs, `%USERPROFILE%\.local\bin` par défaut. Aucune élévation de privilège n'est requise et la variable système reste intacte. Ouvrez un nouveau terminal pour prendre en compte le changement. Une entrée configurée manuellement reste sous la responsabilité de son propriétaire : le kit ne la trace pas et ne la retire pas. [Recette W4.3](REGISTRE-RECETTE-MANUELLE.md#w43--recette-windows)

### Lancer OpenCode quand les scripts sont bloqués

Lorsque OpenCode est installé par npm, celui-ci crée trois shims : `opencode` (shell POSIX), `opencode.cmd` et `opencode.ps1`. Dans PowerShell, la commande `opencode` résout le shim `.ps1` du même dossier ; si la politique d'exécution interdit les scripts, par exemple `Restricted`, son lancement échoue. Appelez explicitement le shim batch, sans modifier la politique d'exécution :

```powershell
opencode.cmd
```

Le kit, lui, reconnaît `opencode.exe` et le shim `opencode.cmd` puis lance l'exécutable résolu directement : `ai-kit bootstrap --launch` n'est pas affecté par la politique d'exécution. [Politique d'exécution PowerShell](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies)

## Limites et sécurité

- **ACL NTFS non vérifiées.** Le kit ne mesure pas les ACL NTFS. Lors du remplacement d'un `AGENTS.md` personnel, les autorisations explicites de l'original peuvent être perdues par héritage des ACL du fichier temporaire. [Octets et permissions](#octets-et-permissions)
- **macOS non qualifié.** Les recettes portent sur Linux x86_64 et Windows.
- **Borne Node 22.18.0.** La borne minimale n'a pas été exercée sur poste réel ; seul Node 22.20.0 a passé les recettes. [Runtime du kit](#runtime-du-kit-et-compatibilité-node)
- **Reconnaissance des lanceurs par empreinte SHA-256.** L'installateur reconnaît ses lanceurs à l'empreinte SHA-256 consignée dans une ligne de commentaire du fichier. Cette empreinte atteste l'intégrité du contenu depuis son écriture, pas son auteur : quiconque peut recalculer un SHA-256. Un lanceur forgé avec une empreinte recalculée est donc reconnu comme géré, mais son runtime épinglé relu n'est pas une donnée de confiance : il n'est exécuté, même par la sonde de découverte, que s'il correspond à un emplacement de découverte existant ; sinon, l'installation exige un choix explicite `--runtime`. [Registre W4.3](REGISTRE-RECETTE-MANUELLE.md#w43--recette-windows)
- **Identité des fichiers sous Windows.** L'inspection d'identité compare des champs du système de fichiers (type, dev, ino, horodatages, taille, mode, liens), sans empreinte de contenu : un remplacement à métadonnées identiques peut être indétectable. Sous un Node d'amorçage antérieur à 22.14 (libuv 1.49), `lstat` rapporte `st_dev` nul sur Windows : la comparaison croisée ignore alors `dev` tout en conservant les autres champs ; sur libuv 1.50 et au-delà, la comparaison reste complète. [W4.2](REGISTRE-RECETTE-MANUELLE.md#w42--échec-de-désinstallation-globale-sous-windows)
- **Régression Linux finale attendue.** La non-régression Linux sur le commit final reste à exécuter avant merge. [Registre W4.3](REGISTRE-RECETTE-MANUELLE.md#w43--recette-windows)
- **Sécurité OpenCode et paramètres NEOGEN.** La qualification de la configuration de sécurité d'OpenCode (permissions, politiques) et celle des paramètres NEOGEN sont réservées à W6.

## Contribuer au kit

Depuis le **clone du kit**, utiliser `npm ci` avec le `package-lock.json` fourni et cohérent pour installer les dépendances de développement. Cette commande peut télécharger des paquets et remplacer `node_modules` dans le clone. Le projet cible n’en a pas besoin.

```sh
npm run typecheck
npm test
npm run check
```

`npm run check` enchaîne les deux contrôles. En cas de `tsc: not found`, vérifier la version de Node, le répertoire courant et la présence des dépendances de développement. Si elles manquent, exécuter `npm ci` dans le clone avec l’accès nécessaire.

Les [tests du CLI](../tests/cli.test.mjs) utilisent des dossiers temporaires pour les critères [A01–A16](BRIEF-LOT-01.md) et [B01–B20](BRIEF-LOT-02.md). Ils incluent une fixture indépendante du format 1 et des pannes injectées uniquement dans les processus de test. Le traçage des deux cycles utilise `strace` lorsqu’il est disponible et autorisé.

Les installations figées du lot 02 couvrent également le format 2 fichier et les cinq variantes de bloc. Les [tests du catalogue](../tests/catalog.test.mjs) vérifient le contrat fermé, les lectures bornées, le rendu de deux méthodes sur un même dialecte et les appels système de `catalog`.

La [recette du cycle avec méthode](../tests/method.test.mjs) utilise le vrai CLI et deux méthodes dans des copies temporaires du kit. Elle exerce les dérives après aperçu, les interruptions et la concurrence, et trace les familles d’appels système réseau et processus des deux modes. [Résultats et limites](REVUE-LOT-03B.2.md)

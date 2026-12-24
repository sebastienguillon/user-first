# Fiche des boutiques, français

Le texte collé dans les tableaux de bord des boutiques, pour la version française de la fiche. Le nom est le `name` de `src/manifest.json`, et le résumé l’`extensionDescription` de `src/_locales/fr/messages.json` : le Chrome Web Store les lit dans chaque version téléversée, tandis qu’addons.mozilla.org garde le texte saisi sur sa fiche ; `pnpm test` vérifie que le résumé ci-dessous est celui de l’extension, dans la limite des 132 caractères du Chrome Web Store. La description et les notes de version sont en texte brut, car le Chrome Web Store n’affiche aucune mise en forme. Elles ne citent aucun site ni aucune marque : le Chrome Web Store considère leurs listes comme du référencement abusif.

## Nom

User First

## Résumé

Vous redonne la main sur les pages web. Active le clic droit sur les sites qui le bloquent, dans les onglets choisis.

## Description

Certains sites bloquent le bouton droit de votre souris : rien ne se passe, ou un message annonce que le clic droit n’est pas disponible. User First vous le rend. Le menu de votre navigateur s’ouvre de nouveau, pour enregistrer une image, copier un lien, traduire une phrase ou faire tout ce qu’il propose d’autre.

Comment l’utiliser. Ouvrez User First depuis la barre d’outils sur la page qui vous bloque, et activez Activer le clic droit. L’effet est immédiat. Si la page était déjà ouverte quand vous avez installé User First, rechargez-la d’abord.

Ce qu’il défait. Les menus que la page annule, sur une image, sur un lien ou partout. Les messages qui surgissent dès que vous appuyez sur le bouton droit. Les mêmes blocages dans les cadres, comme les visionneuses de photos et les lecteurs intégrés à une page.

Il sait se faire oublier. Activer le clic droit est désactivé par défaut. Une fois activé, il le reste dans cet onglet, de page en page, jusqu’à ce que vous le désactiviez ou fermiez l’onglet. Vos autres onglets ne changent pas, et le choix n’est jamais enregistré. Les clics gauches, le défilement et le clavier fonctionnent comme d’habitude. Certaines applications web ont leur propre menu de clic droit : tant que l’interrupteur est activé, celui de votre navigateur s’ouvre à la place.

Ce qu’il ne fait pas. Quand une page couvre une image avec un autre élément, ou l’affiche en arrière-plan, le menu s’ouvre pour ce qui est au-dessus, sans les options propres à l’image. User First ne débloque ni la sélection ni la copie du texte. Pouvoir enregistrer une image ne vous en donne pas les droits : ceux de son auteur s’appliquent toujours.

Le clic droit est le premier outil. User First est fait pour en réunir plusieurs, chacun avec son interrupteur, pour les fonctions du navigateur que les pages web vous retirent. D’autres viendront avec les prochaines versions.

Confidentialité. User First n’a ni serveur, ni statistiques, ni compte, et n’envoie rien nulle part. Il a besoin d’accéder aux sites que vous visitez pour défaire le blocage avant que la page ne le mette en place, et du stockage pour retenir, en mémoire seulement, les onglets où il est activé. Politique de confidentialité : https://sebastienguillon.github.io/user-first/fr/confidentialite.html

User First est un logiciel libre sous licence MIT : https://github.com/sebastienguillon/user-first. Il est en français et en anglais, comme son site, où vous pouvez l’essayer sur une page inventée : https://sebastienguillon.github.io/user-first/fr/

User First est un projet indépendant, sans lien avec les sites où il s’exécute.

## Captures d’écran

Téléversez, dans cet ordre, les images 1280x800 de `store/screenshots/` (`pnpm screenshots` les recrée depuis la page de démonstration du site, un vendeur de voitures inventé dont la page bloque le clic droit) :

1. `fr-1-blocked-1280x800.jpg` : la page qui refuse un clic droit, telle qu’un navigateur sans User First l’affiche.
2. `fr-2-user-first-1280x800.jpg` : le même clic droit avec User First, sa fenêtre activée et le menu du navigateur ouvert.

## Chrome Web Store : fiche

Dans l’onglet Store listing, ajoutez le français aux langues de la fiche, puis collez-y la description ci-dessus et les deux captures françaises. Les autres champs sont communs à toutes les langues : voir `store/listing.en.md`.

## Chrome Web Store : pratiques de confidentialité

Ces champs se remplissent séparément dans le Chrome Developer Dashboard, sous Privacy practices, une seule fois pour toutes les langues : utilisez ce texte ou celui de `store/listing.en.md`. Ils ne sont fournis ni par le ZIP de l’extension ni par la description publique. Collez chaque paragraphe dans le champ correspondant, puis cliquez sur Save Draft avant de soumettre la version. Voir [le guide des champs de confidentialité de Chrome](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy).

### Objectif unique

User First a un seul objectif : rendre à l’utilisateur les fonctions du navigateur que les pages web désactivent. Dans cette version, il s’agit du menu du clic droit, sur les pages qui le bloquent, dans les onglets où l’utilisateur l’active.

### Justification de storage

User First utilise le stockage de session, qui reste en mémoire, pour retenir dans quels onglets l’utilisateur a activé un outil, afin que celui-ci reste activé quand l’onglet change de page. Il contient le numéro de l’onglet et le nom de l’outil, et s’efface à la fermeture de l’onglet ou du navigateur. Rien de ce qui est stocké n’est envoyé nulle part ; User First ne fait aucune requête réseau.

### Justification de l’accès aux sites

Les scripts de contenu de User First s’exécutent sur toutes les pages http et https, et dans leurs cadres, car n’importe quel site peut bloquer le menu du clic droit, et seul un script présent avant ceux de la page peut défaire ce blocage de façon fiable. Ils ne font rien tant que l’utilisateur n’active pas l’outil dans l’onglet. Ils ne transmettent alors plus les événements du bouton droit aux scripts de la page, et le navigateur ouvre son menu. Ils ne lisent ni le contenu de la page, ni les saisies des formulaires, ni les cookies, ni l’historique, et n’envoient aucune donnée de page nulle part.

### Code distant

Sélectionnez « No, I am not using remote code ». Tout le code de User First est dans le paquet de l’extension : deux scripts de contenu, la fenêtre de l’extension et un script d’arrière-plan, qui garde l’état de chaque onglet. Il ne charge rien depuis le réseau et n’exécute aucun code des pages qu’il visite.

### Utilisation des données

Ne cochez aucun type de données : User First n’en collecte aucune. Cochez les trois engagements : aucune donnée n’est vendue ni transférée à des tiers, aucune n’est utilisée ni transférée à des fins sans rapport avec l’objectif unique de l’extension, et aucune n’est utilisée ni transférée pour évaluer la solvabilité ou accorder un prêt.

### URL de la politique de confidentialité

https://sebastienguillon.github.io/user-first/privacy.html

Ce champ n’accepte qu’une adresse pour toutes les langues ; la page anglaise mène à la version française par le lien « Français » en haut de page.

## addons.mozilla.org

Choisissez la langue de la fiche en haut de Edit Product Page : Français prend le texte de ce fichier, English (US) celui de `store/listing.en.md`.

- Résumé : le résumé ci-dessus, seul.
- Description : la description ci-dessus.
- Page d’accueil : https://sebastienguillon.github.io/user-first/fr/
- Site d’assistance : https://sebastienguillon.github.io/user-first/fr/aide.html
- Licence : MIT.
- Politique de confidentialité : non requise, car User First déclare dans son manifeste ne collecter aucune donnée.
- Code source : sélectionnez **No** à « Do You Need to Submit Source Code? » — le code n’est ni regroupé ni minifié, aucune archive des sources n’est demandée.

## Notes de version

Collées dans les notes de version (Release notes) de chaque nouvelle version sur addons.mozilla.org ; le Chrome Web Store n’a pas ce champ.

### 2026.12.24

Première version, avec un outil : Activer le clic droit ouvre le menu de votre navigateur sur les pages qui le bloquent. Il est désactivé par défaut, reste activé dans son onglet de page en page jusqu’à sa fermeture, et n’est jamais enregistré.

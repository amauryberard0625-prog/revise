# Révise+

Appli de révision (leçons, QCM, exercices SQL exécutés pour de vrai, C#), utilisable sur PC et sur téléphone, **même hors connexion**.

## Mettre en ligne (GitHub Pages, gratuit)

1. Sur github.com, crée un dépôt (ex. `revise`), **public**.
2. Dans le dépôt : **Add file → Upload files**, puis glisse **tout le contenu** de ce dossier (pas le dossier lui-même : `index.html` doit être à la racine). Valide avec **Commit changes**.
3. **Settings → Pages** : *Source* = *Deploy from a branch*, *Branch* = `main`, dossier `/ (root)`, **Save**.
4. Après 1 à 2 minutes, l’appli est à l’adresse `https://<ton-pseudo>.github.io/revise/`.

## Installer sur l’appareil

- **Android (Chrome)** : ouvre l’adresse → menu ⋮ → *Ajouter à l’écran d’accueil* / *Installer l’application*.
- **iPhone (Safari)** : bouton Partager → *Sur l’écran d’accueil*.
- **PC (Chrome/Edge)** : icône d’installation dans la barre d’adresse.

Ouvre l’appli une fois connecté : ensuite elle marche sans réseau.

## Mettre à jour

Après toute modification des fichiers, change `VERSION` dans `sw.js` (ex. `revise-v2`) puis renvoie les fichiers sur GitHub. Les appareils récupèrent la nouvelle version à la prochaine ouverture avec du réseau (parfois il faut la rouvrir deux fois).

## Leçons vidéo

Chaque chapitre a une leçon animée, lue à voix haute par la voix française de l’appareil (synthèse vocale, hors ligne). Si l’appareil n’a pas de voix française, la leçon défile avec les sous-titres. Bouton 📖 pour la lire en texte.

## Coffres

Gagnés en finissant des niveaux, l’objectif du jour, les séries de jours, les examens blancs (et parfois au hasard). Ils contiennent de l’XP, des boosts, des gels de série, des avatars, des thèmes, des titres et des cartes astuces. Purement pour le jeu : rien à acheter.

## Progression

Elle est enregistrée sur chaque appareil. Pour la transférer : **Réglages → Copier mon code**, puis **Importer un code** sur l’autre appareil (les deux progressions sont fusionnées).

## Ajouter une matière

Chaque matière est un dossier dans `subjects/` (voir `subjects/bdd/`). Il faut ensuite ajouter ses fichiers dans `index.html` et dans la liste `ASSETS` de `sw.js`. Le plus simple : envoie tes cours à Claude en lui demandant d’ajouter la matière.

## Crédits

Police Nunito (SIL Open Font License) · moteur SQL sql.js (MIT).

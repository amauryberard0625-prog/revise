// Chapitres déjà maîtrisés (révision rapide) : SGBD, MCD (E/A), modèle relationnel
Revise.chapters('bdd', [
{
  id: 'sgbd', title: 'BDD, SGBD & niveaux de modélisation', icon: '🏛️', cm: 'CM1', group: 'acquis',
  desc: 'Définitions, avantages d’un SGBD, client/serveur, MCD → MLD → MPD.',
  lesson: [
    { h: 'BDD vs SGBD', b: '**Base de données** : conteneur d’un grand nombre de données **structurées**, stockées sur un support **permanent**, interrogeable et **partagée** par plusieurs applications.\n**SGBD** : le **logiciel** qui stocke ces données et permet de les lire, écrire, modifier, trier…\nUn SGBD tourne comme un **programme serveur** ; les applications sont des **clients** qui lui envoient des requêtes.', trap: 'Ne confonds pas les deux à l’écrit : MySQL est un SGBD, « ski » ou « championnat » est une base.' },
    { h: 'Pourquoi un SGBD plutôt que des fichiers ?', b: 'À connaître par cœur (3 avantages tombent souvent) :\n- **Indépendance physique** : on modifie sans se soucier du stockage sur disque\n- **Indépendance logique** : mêmes données vues différemment selon l’utilisateur\n- **Cohérence** (contraintes) et **absence de redondance**\n- **Partage** entre utilisateurs, **sécurité** des accès, **résistance aux pannes**\n- Accès **efficace**, utilisable par des non-informaticiens' },
    { h: 'Les 3 niveaux', b: '- **MCD** (conceptuel) : modèle **Entité/Association**, indépendant du système\n- **MLD** (logique) : modèle **relationnel** (tables, clés primaires/étrangères)\n- **MPD** (physique) : implémentation en **SQL** dans un SGBD\nDémarche : Analyse → MCD → MLD → MPD.' }
  ],
  fiche: `## Définitions
- **BDD** : données structurées, persistantes, interrogeables, partagées.
- **SGBD** : logiciel serveur qui gère la BDD (lire, écrire, modifier, trier…). Clients ↔ serveur.
## Avantages d’un SGBD
Indépendance physique · indépendance logique · cohérence (contraintes) · pas de redondance · partage · sécurité · résistance aux pannes · accès efficace.
## Niveaux
MCD (E/A) → MLD (relationnel) → MPD (SQL).
## 4 descripteurs d’un modèle de données
Structure · Intégrité · Manipulation · Recherche.`,
  levels: [
    { title: 'Les essentiels', diff: 1, ex: [
      { t: 'qcm', q: 'MySQL, c’est…', opts: ['Un SGBD', 'Une base de données', 'Un langage de requête', 'Un modèle conceptuel'], a: 0, exp: 'MySQL est le **logiciel** (SGBD). Les bases de données sont ce qu’il gère ; SQL est le langage.', tag: 'sgbd' },
      { t: 'multi', q: 'Lesquels sont des **avantages d’un SGBD** cités en cours ?', opts: ['Indépendance physique des données', 'Absence de redondance', 'Résistance aux pannes', 'Les données sont stockées en mémoire vive uniquement', 'Pas besoin de clé primaire'], a: [0, 1, 2], why: { 3: 'Une BDD est stockée sur un support **permanent**.', 4: 'Au contraire, les clés garantissent l’unicité.' }, tag: 'sgbd' },
      { t: 'match', q: 'Associe chaque niveau à son modèle', pairs: [['MCD', 'Entité / Association'], ['MLD', 'Modèle relationnel'], ['MPD', 'SQL dans un SGBD']], tag: 'couches' },
      { t: 'tf', q: 'Le MCD dépend du SGBD choisi (MySQL, Oracle…).', a: false, exp: 'Le MCD est **indépendant du système** : c’est la vision « utilisateur » des données.', tag: 'couches' },
      { t: 'qcm', q: 'Dans l’architecture client/serveur d’un SGBD, qui accède directement aux fichiers de la base ?', opts: ['Uniquement le programme serveur', 'Chaque application cliente', 'L’utilisateur via l’explorateur de fichiers', 'Le navigateur web'], a: 0, exp: 'Le serveur est **seul responsable** de tous les accès ; les clients n’ont aucune information directe sur la base.', tag: 'sgbd' },
      { t: 'qcm', q: '« Les mêmes données peuvent être vues différemment selon l’utilisateur » : c’est…', opts: ['L’indépendance logique', 'L’indépendance physique', 'La résistance aux pannes', 'La normalisation'], a: 0, exp: 'Indépendance **logique** = vues différentes. Indépendance **physique** = on ne se soucie pas du stockage sur disque.', tag: 'sgbd' }
    ] }
  ]
},
{
  id: 'mcd', title: 'Modèle Entité / Association', icon: '🧩', cm: 'CM1', group: 'acquis',
  desc: 'Entités, associations, propriétés, identifiants, cardinalités, types d’association.',
  lesson: [
    { h: 'Les briques', b: '- **Entité** : objet du monde réel, identifiable, avec une existence propre (rectangle). Son **identifiant** est souligné.\n- **Association** : lien sémantique entre entités, souvent un **verbe** (losange/ellipse). Pas d’identifiant propre. Peut être **cyclique** (une entité reliée à elle-même).\n- **Propriété** : donnée élémentaire, **non calculable**.' },
    { h: 'Cardinalités', b: 'Sur chaque patte : **(min,max)** = combien de fois **une occurrence** de l’entité participe à l’association.\n- 0,1 : au plus une fois\n- 1,1 : exactement une fois\n- 0,N : zéro ou plusieurs\n- 1,N : au moins une fois\nEx : _une voiture est possédée par un et un seul propriétaire_ → côté Voiture : **1,1**. _Un propriétaire possède au moins une voiture_ → côté Propriétaire : **1,N**.', trap: 'On écrit la cardinalité **à côté de l’entité dont on parle** : « une VOITURE est possédée par… » → près de Voiture.' },
    { h: 'Type d’association & conseils', b: 'Type = cardinalités **maximales** des deux côtés : **1:1**, **1:N** ou **N:N**.\nConseils du cours :\n- ne pas surestimer la dimension (ternaire seulement si nécessaire)\n- ne pas mettre sur l’association les attributs des entités\n- pas d’association redondante (déductible par transitivité)\n- se placer au bon niveau du discours' }
  ],
  fiche: `## Vocabulaire
- **Entité** (rectangle, identifiant souligné) · **Association** (verbe, pas d’identifiant) · **Propriété** (élémentaire, non calculée).
- Association **cyclique** : relie une entité à elle-même (ex : article _fait référence à_ article).
## Cardinalités (min,max)
0,1 · 1,1 · 0,N · 1,N — lues du côté de l’entité concernée.
## Type d’association
Avec les **max** : 1:1, 1:N, N:N → décide de la traduction en tables.
## Une propriété sur l’association ?
Seulement si elle dépend des **deux** entités (ex : date d’une location, prix selon le fournisseur).`,
  levels: [
    { title: 'Cardinalités & types', diff: 1, ex: [
      { t: 'qcm', q: '« Un client peut louer une même voiture à différentes dates. » Où mettre la **date de location** ?', opts: ['Sur l’association Louer', 'Dans l’entité Client', 'Dans l’entité Voiture', 'C’est un identifiant de Voiture'], a: 0, exp: 'La date dépend à la fois du client **et** de la voiture : c’est une propriété de l’association.', tag: 'cardinalites' },
      { t: 'qcm', q: 'Association avec **1,1** d’un côté et **0,N** de l’autre : son type est…', opts: ['1:N', '1:1', 'N:N', '0:N'], a: 0, exp: 'On regarde les **max** : 1 et N → 1:N.', tag: 'type-assoc' },
      { t: 'qcm', q: '« Un article peut avoir plusieurs auteurs ; un auteur écrit plusieurs articles. » Type d’association ?', opts: ['N:N', '1:N', '1:1', 'Cyclique'], a: 0, tag: 'type-assoc' },
      { t: 'qcm', q: '« Chaque article contient une liste de références à d’autres articles. » Comment le modéliser ?', opts: ['Une association cyclique sur Article', 'Une nouvelle entité Référence sans lien', 'Un attribut « références » dans Article', 'Une association ternaire'], a: 0, why: { 2: 'Un attribut contenant une liste n’est pas atomique (et c’est un lien entre occurrences).' }, exp: 'Question du DST : association **cyclique** fait_référence (Article — Article).', tag: 'cardinalites' },
      { t: 'tf', q: 'Une propriété calculable (ex : âge à partir de la date de naissance) doit être mise dans l’entité.', a: false, exp: 'Une propriété **ne doit pas être dérivée** (calculable).', tag: 'cardinalites' },
      { t: 'qcm', q: '« Une programmation correspond toujours à un seul spectacle. » Cardinalité côté **Programmation** ?', opts: ['1,1', '0,N', '1,N', '0,1'], a: 0, exp: 'Exactement un spectacle par programmation → 1,1 (écrit à côté de Programmation).', tag: 'cardinalites' },
      { t: 'qcm', q: '« Un spectacle peut être programmé plusieurs fois. » Cardinalité côté **Spectacle** ?', opts: ['1,N (ou 0,N)', '1,1', '0,1', 'N,N'], a: 0, exp: 'Plusieurs fois → max = N. Le min dépend de l’interprétation (un spectacle pas encore programmé ? → 0).', tag: 'cardinalites' }
    ] }
  ]
},
{
  id: 'relationnel', title: 'Modèle relationnel & traduction', icon: '🔑', cm: 'CM2', group: 'acquis',
  desc: 'Tables, clés primaires/étrangères, traduction E/A → relationnel, intégrité référentielle.',
  lesson: [
    { h: 'Vocabulaire', b: 'Une BDD relationnelle = ensemble de **tables** (relations). Colonnes = **attributs** avec un **domaine** (type). Lignes = **tuples**.\nNotation : `Film(idFilm, titre, annee, #idCote)` → clé primaire **soulignée**, clé étrangère précédée de **#**.' },
    { h: 'Traduire un E/A', b: '- **Entité** → table (identifiant → clé primaire)\n- **1:N** → la clé du côté **1** migre en **clé étrangère** dans la table côté **N**\n- **N:N** → **nouvelle table** : clé primaire = les 2 clés étrangères (+ propriétés de l’association)\n- **1:1** → clé étrangère d’un côté (souvent côté 0,1)', code: 'Photo(Num_photo, Stock, #num_expo, #num_photographe)\nVisite(#Num_visiteur, #Num_expo, date_visite)', lang: 'sql', trap: 'Si la même paire peut se répéter (un spécialiste analyse plusieurs fois le même objet), ajoute la **date** dans la clé primaire de la table d’association.' },
    { h: 'Intégrité référentielle', b: 'Une valeur de **clé étrangère** doit correspondre à une **clé primaire existante** dans la table référencée.\n- **Insertion** : impossible d’ajouter un joueur dans l’équipe 99 si l’équipe 99 n’existe pas.\n- **Suppression** d’une équipe qui a des joueurs : selon la règle → **refus**, **cascade** (on supprime ses joueurs), ou **SET NULL**.' }
  ],
  fiche: `## Notation
\`Table(cle, attr, #cleEtrangere)\` — clé primaire soulignée, clé étrangère avec #, domaines précisés (\`int\`, \`varchar(50)\`, \`date\`…).
## Règles de traduction
- Entité → table.
- 1:N → clé du côté « 1 » en # dans la table côté « N ».
- N:N → table d’association : PK = les deux #, + attributs de l’association (+ date si répétition possible).
## Intégrité référentielle
FK ⇒ doit exister comme PK. Insertion : parent d’abord. Suppression du parent : refus / CASCADE / SET NULL.`,
  levels: [
    { title: 'Clés & traduction', diff: 1, ex: [
      { t: 'qcm', q: 'Association **N:N** « Participer » entre Film et Personne. Que devient-elle ?', opts: ['Une table Participation(#idFilm, #idPersonne)', 'Une clé étrangère idPersonne dans Film', 'Une clé étrangère idFilm dans Personne', 'Rien, on la supprime'], a: 0, exp: 'N:N → nouvelle table dont la clé primaire est composée des deux clés étrangères.', tag: 'traduction' },
      { t: 'qcm', q: 'Association **1:N** : un joueur appartient à 1 équipe, une équipe a N joueurs. Traduction ?', opts: ['#idEquipe dans Joueur', '#idJoueur dans Equipe', 'Une table Appartenir', '#idEquipe dans Joueur ET #idJoueur dans Equipe'], a: 0, why: { 1: 'Une équipe a plusieurs joueurs : il faudrait plusieurs valeurs dans une case (pas atomique).' }, tag: 'traduction' },
      { t: 'tf', q: 'Une clé primaire peut contenir la valeur NULL.', a: false, exp: 'Les attributs de la clé ont **toujours** une valeur (unicité + non NULL).', tag: 'cles' },
      { t: 'qcm', q: 'Table Équipe(1, 2, 3). On insère Joueur(50, **#idEquipe = 9**, …). Que se passe-t-il avec l’intégrité référentielle ?', opts: ['Refus : l’équipe 9 n’existe pas', 'Insertion acceptée, l’équipe 9 est créée automatiquement', 'Insertion acceptée avec idEquipe = NULL', 'Le joueur 50 remplace un autre joueur'], a: 0, tag: 'integrite' },
      { t: 'multi', q: 'On supprime une équipe qui a encore des joueurs. Quelles **règles** peut appliquer le SGBD ?', opts: ['Empêcher la suppression', 'Supprimer aussi ses joueurs (cascade)', 'Mettre idEquipe à NULL chez ses joueurs', 'Supprimer toutes les équipes'], a: [0, 1, 2], tag: 'integrite' },
      { t: 'qcm', q: 'Analyse(#id_objet, #matricule, date_analyse, conclusion). Un spécialiste peut analyser **plusieurs fois** le même objet. Clé primaire ?', opts: ['(id_objet, matricule, date_analyse)', '(id_objet, matricule)', '(id_objet)', '(conclusion)'], a: 0, exp: 'Correction du DST : la clé doit contenir la **date**, sinon la même paire ne pourrait apparaître qu’une fois.', tag: 'cles' },
      { t: 'fill', q: 'Complète la notation relationnelle de la table Film (cote = clé étrangère).', code: 'Film(___ int, titre varchar(45), annee int, ___ int)', opts: ['idFilm', '#idCote', 'idCote', '#idFilm'], a: ['idFilm', '#idCote'], tag: 'cles' }
    ] }
  ]
}
]);

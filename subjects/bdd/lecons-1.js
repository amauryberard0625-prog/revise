// Leçons « vidéo » : fondamentaux (SGBD, MCD, relationnel) et normalisation
(function () {
const T = (name, cols, rows, o) => Object.assign({ name, cols, rows }, o || {});

Revise.videos('bdd', {

// ============================================================ SGBD
sgbd: [
  { h: 'C’est quoi une base de données ?', v: { type: 'title', e: '🗄️', t: 'Les bases de données', sub: 'Partir de zéro' },
    say: [
      'Imagine que tu gères un championnat de foot : des équipes, des joueurs, des stades, des matchs.',
      'Au début, tu notes tout dans un tableur. Ça marche… jusqu’à ce que ça grossisse.',
      'Une base de données, c’est un endroit où l’on range beaucoup de données, de façon organisée, pour les retrouver vite et sans erreur.'
    ] },
  { h: 'Le problème du grand tableau',
    v: { type: 'tables', items: [T('Feuille Excel', ['joueur', 'équipe', 'ville de l’équipe'], [['Martin', 'Paris SG', 'Paris'], ['Bernard', 'Paris SG', 'Paris'], ['Diallo', 'Paris SG', 'Paris'], ['Petit', 'Olympique Lyonnais', 'Lyon']], { steps: { 1: { cells: [[0, 2], [1, 2], [2, 2]], rows: [0, 1, 2] }, 2: { rows: [0, 1, 2], cells: [[1, 2]], note: 'Si on corrige une seule ligne… le tableau se contredit !' } } })] },
    say: [
      'Dans un seul grand tableau, on répète les informations.',
      'La ville du Paris SG est recopiée pour chaque joueur de l’équipe.',
      'Si l’équipe déménage, il faut corriger toutes ces lignes. Oublie-en une, et tes données se contredisent : c’est une incohérence.',
      'Et si deux personnes modifient le fichier en même temps ? Ou si l’ordinateur plante pendant l’enregistrement ? Un simple fichier ne sait pas gérer ça.'
    ] },
  { h: 'Base de données et SGBD',
    v: { type: 'boxes', items: [
      { e: '📱', t: 'Appli mobile', at: 3 }, { e: '💻', t: 'Programme C#', at: 3 },
      { link: 'requêtes SQL', l: '', r: '', at: 3 },
      { e: '⚙️', t: 'SGBD', attrs: ['MySQL, Oracle, PostgreSQL…'], at: 1 },
      { e: '🗄️', t: 'Base « championnat »', attrs: ['Equipe', 'Joueur', 'Matchs', 'Stade'], at: 0 }] },
    say: [
      'Il faut distinguer deux choses. La base de données, c’est le contenu : tes données, rangées dans des tables.',
      'Le SGBD, système de gestion de base de données, c’est le logiciel qui gère ce contenu : MySQL, Oracle, PostgreSQL…',
      'Le SGBD stocke les données, et permet de les lire, de les modifier, de les trier, en garantissant qu’elles restent correctes.',
      'Il tourne comme un serveur. Les applications sont ses clients : elles lui envoient des requêtes, et il leur répond.'
    ], note: 'MySQL est un **SGBD**. « championnat » ou « ski » est une **base**.' },
  { h: 'Ce que le SGBD t’apporte',
    v: { type: 'points', items: [
      { e: '👥', t: '**Partage** : plusieurs utilisateurs en même temps' },
      { e: '✅', t: '**Cohérence** : des règles (contraintes) toujours respectées' },
      { e: '🧹', t: '**Pas de redondance** : chaque info stockée une seule fois' },
      { e: '🔐', t: '**Sécurité** : chacun n’accède qu’à ce qu’il a le droit de voir' },
      { e: '🛟', t: '**Résistance aux pannes**' },
      { e: '🧱', t: '**Indépendance physique et logique**' }] },
    say: [
      'Le partage : des centaines d’utilisateurs peuvent travailler en même temps sur les mêmes données.',
      'La cohérence : on définit des règles, par exemple « un joueur doit appartenir à une équipe qui existe ». Le SGBD refuse tout ce qui les viole.',
      'Pas de redondance : chaque information est stockée une seule fois, donc impossible de se contredire.',
      'La sécurité : chaque utilisateur n’a accès qu’à ce qu’il a le droit de voir ou de modifier.',
      'La résistance aux pannes : en cas de plantage, la base revient dans un état correct.',
      'Enfin, l’indépendance : on peut changer la façon dont c’est stocké sur le disque, ou la façon dont un utilisateur voit les données, sans réécrire les programmes.'
    ], note: 'Question classique : « citez 3 avantages d’un SGBD par rapport à des fichiers ».' },
  { h: 'Les 3 niveaux de modélisation',
    v: { type: 'flow', items: ['Analyse : le besoin, en français', 'MCD : le dessin (entités, associations)', 'MLD : les tables et les clés', 'MPD : le code SQL dans MySQL'], steps: { 0: { upto: 0, on: 0 }, 1: { upto: 1, on: 1 }, 2: { upto: 2, on: 2 }, 3: { upto: 3, on: 3 } } },
    say: [
      'Pour construire une base, on part toujours du besoin, décrit en français : c’est l’analyse.',
      'On le traduit en dessin : le modèle conceptuel, ou MCD, avec des entités et des associations. Il ne dépend d’aucun logiciel.',
      'Ce dessin devient des tables avec des clés : c’est le modèle logique, ou MLD, le modèle relationnel.',
      'Et enfin on écrit le code SQL qui crée ces tables dans le SGBD : c’est le modèle physique.'
    ], note: 'Analyse → **MCD** (conceptuel) → **MLD** (logique) → **MPD** (physique, SQL).' }
],

// ============================================================ MCD
mcd: [
  { h: 'Dessiner avant de coder', v: { type: 'title', e: '🧩', t: 'Le modèle Entité / Association', sub: 'le MCD' },
    say: [
      'Avant de créer des tables, on dessine ce qu’on veut stocker. C’est le modèle Entité-Association.',
      'Il sert à comprendre le sujet, à en discuter, sans encore penser à la technique.'
    ] },
  { h: 'L’entité',
    v: { type: 'boxes', items: [{ e: '⚽', t: 'Equipe', attrs: ['idEquipe', 'nom', 'ville'], pk: ['idEquipe'], at: 0 }] },
    say: [
      'Une entité, c’est un type d’objet du monde réel qu’on veut mémoriser : une équipe, un joueur, un stade. On la dessine dans un rectangle.',
      'Chaque entité a des propriétés : le nom, la ville…',
      'Et un identifiant, souligné : une propriété qui distingue chaque élément. Deux équipes ne peuvent pas avoir le même idEquipe.',
      'Une propriété doit être élémentaire et non calculable : on stocke la date de naissance, pas l’âge, qui change tous les ans.'
    ] },
  { h: 'L’association',
    v: { type: 'boxes', items: [{ e: '🏃', t: 'Joueur', attrs: ['idJoueur', 'nom'], pk: ['idJoueur'] }, { link: 'appartient à', at: 0 }, { e: '⚽', t: 'Equipe', attrs: ['idEquipe', 'nom'], pk: ['idEquipe'] }] },
    say: [
      'Une association relie des entités. On la nomme souvent avec un verbe : un joueur appartient à une équipe.',
      'Elle n’a pas d’identifiant à elle : elle est identifiée par les entités qu’elle relie.',
      'Elle peut porter des propriétés : par exemple, le score sur l’association entre une équipe et un match.',
      'Elle peut même relier une entité à elle-même : une personne est mariée à une autre personne. On dit qu’elle est réflexive, ou cyclique.'
    ] },
  { h: 'Les cardinalités',
    v: { type: 'boxes', items: [{ e: '🏃', t: 'Joueur', attrs: ['idJoueur'], pk: ['idJoueur'] }, { link: 'appartient à', l: '1,1', r: '0,n', at: 0 }, { e: '⚽', t: 'Equipe', attrs: ['idEquipe'], pk: ['idEquipe'] }] },
    say: [
      'Sur chaque patte de l’association, on écrit deux nombres : un minimum et un maximum.',
      'Ils répondent à cette question : pour UN élément de cette entité, combien de fois participe-t-il à l’association ?',
      'Un joueur appartient à au moins une, et au plus une équipe : on écrit « un, un » à côté de Joueur.',
      'Une équipe peut avoir zéro joueur, ou plusieurs : on écrit « zéro, n » à côté d’Equipe.'
    ], note: 'La cardinalité s’écrit **à côté de l’entité dont on parle** : « UN joueur appartient à… » → près de Joueur.' },
  { h: 'Les 4 cardinalités possibles',
    v: { type: 'points', items: [{ e: '0,1', t: 'au plus une fois (peut-être jamais)' }, { e: '1,1', t: 'exactement une fois' }, { e: '0,n', t: 'zéro ou plusieurs fois' }, { e: '1,n', t: 'au moins une fois' }] },
    say: [
      'Zéro, un : au plus une fois. Par exemple, une personne a zéro ou un passeport.',
      'Un, un : exactement une fois. Une voiture a un et un seul propriétaire.',
      'Zéro, n : aucune, une ou plusieurs fois. Un client peut n’avoir jamais loué de voiture, ou en avoir loué plein.',
      'Un, n : au moins une fois. Un propriétaire possède au moins une voiture, sinon ce n’est pas un propriétaire.'
    ] },
  { h: 'Le type d’association',
    v: { type: 'points', items: [
      { e: '1:1', t: 'Personne — Passeport : max 1 des deux côtés' },
      { e: '1:N', t: 'Joueur (1,**1**) — Equipe (0,**n**)' },
      { e: 'N:N', t: 'Film (1,**n**) — Acteur (1,**n**)' }] },
    say: [
      'On classe les associations en regardant seulement les maximums des deux côtés.',
      'Un à un : le maximum vaut un des deux côtés.',
      'Un à plusieurs : un d’un côté, n de l’autre. C’est le cas de Joueur et Equipe.',
      'Plusieurs à plusieurs : n des deux côtés. Un film a plusieurs acteurs, et un acteur joue dans plusieurs films. Ce type va compter énormément au moment de créer les tables.'
    ], note: 'Type = les **maximums** : 1:1, 1:N ou N:N.' }
],

// ============================================================ RELATIONNEL
relationnel: [
  { h: 'Du dessin aux tables', v: { type: 'title', e: '🔑', t: 'Le modèle relationnel', sub: 'tables, clés primaires, clés étrangères' },
    say: [
      'Le modèle relationnel, c’est le dessin traduit en tables. C’est ce que les SGBD comme MySQL savent stocker.',
      'Il y a trois mots à connaître, et deux règles de traduction.'
    ] },
  { h: 'Table, colonne, ligne',
    v: { type: 'tables', items: [T('Equipe', ['idEquipe', 'nomEquipe', 'ville'], [[1, 'Paris SG', 'Paris'], [2, 'Olympique Lyonnais', 'Lyon'], [3, 'Olympique de Marseille', 'Marseille']], { pk: [0], steps: { 0: {}, 1: { cols: [1] }, 2: { rows: [1] }, 3: { cols: [0] } } })] },
    say: [
      'Une table, aussi appelée relation, regroupe des données du même type : ici, les équipes.',
      'Chaque colonne est un attribut, avec un type : du texte, un nombre, une date…',
      'Chaque ligne, ou tuple, représente un élément : une équipe précise.',
      'La clé primaire est la colonne qui identifie chaque ligne de façon unique. Ici, idEquipe : deux lignes ne peuvent jamais avoir la même valeur.'
    ] },
  { h: 'La notation à connaître',
    v: { type: 'big', t: 'Joueur(<u>idJoueur</u>, nom, prenom, #idEquipe)', sub: 'souligné = clé primaire · # = clé étrangère' },
    say: [
      'À l’écrit, on décrit une table sur une ligne : son nom, puis ses colonnes entre parenthèses.',
      'La clé primaire est soulignée.',
      'Une clé étrangère est précédée d’un dièse. C’est une colonne qui contient la clé primaire d’une autre table : ici, l’équipe du joueur.'
    ] },
  { h: 'Règle 1 : le un-à-plusieurs',
    v: { type: 'tables', items: [
      T('Equipe', ['idEquipe', 'nomEquipe'], [[1, 'Paris SG'], [2, 'Olympique Lyonnais']], { pk: [0], steps: { 2: { color: { 0: 0, 1: 1 } } } }),
      T('Joueur', ['idJoueur', 'nom', 'idEquipe'], [[1, 'Martin', 1], [2, 'Bernard', 1], [4, 'Caqueret', 2]], { pk: [0], fk: [2], at: 1, steps: { 1: { cols: [2] }, 2: { color: { 0: 0, 1: 0, 2: 1 } } } })] },
    say: [
      'Une équipe a plusieurs joueurs, un joueur a une seule équipe : c’est du un à plusieurs.',
      'La règle : la clé du côté « un » descend, comme clé étrangère, dans la table du côté « plusieurs ». Joueur reçoit donc idEquipe.',
      'Chaque joueur pointe vers son équipe. Martin et Bernard ont la valeur un : ils jouent au Paris SG.',
      'Pourquoi pas l’inverse ? Il faudrait ranger plusieurs joueurs dans une seule case d’Equipe : c’est interdit, une case contient une seule valeur.'
    ] },
  { h: 'Règle 2 : le plusieurs-à-plusieurs',
    v: { type: 'tables', items: [
      T('Film', ['idFilm', 'titre'], [[1, 'Dune Rouge'], [2, 'Midnight Harbor']], { pk: [0] }),
      T('Personne', ['idPersonne', 'nom'], [[1, 'Alba'], [2, 'Sato']], { pk: [0] }),
      T('Participation', ['idFilm', 'idPersonne'], [[1, 1], [1, 2], [2, 1]], { pk: [0, 1], fk: [0, 1], at: 1, steps: { 2: { rows: [0, 1] }, 3: { rows: [0, 2] } } })] },
    say: [
      'Un film a plusieurs personnes, et une personne participe à plusieurs films. Impossible de mettre une simple clé étrangère d’un côté.',
      'On crée donc une nouvelle table, la table d’association, ici Participation.',
      'Elle contient les deux clés étrangères, et chaque ligne est un lien : le film un avec la personne un, le film un avec la personne deux…',
      'Sa clé primaire est le couple des deux clés. Si l’association porte des propriétés, comme un rôle ou une date, elles vont aussi dans cette table.'
    ], note: 'Si le même couple peut se répéter (même client, même voiture, plusieurs fois), ajoute la **date** dans la clé primaire.' },
  { h: 'L’intégrité référentielle',
    v: { type: 'tables', items: [
      T('Equipe', ['idEquipe', 'nomEquipe'], [[1, 'Paris SG'], [2, 'Olympique Lyonnais']], { pk: [0], steps: { 2: { rows: [0], strike: [0], note: 'Supprimer le PSG ? Il a encore des joueurs…' } } }),
      T('Joueur', ['idJoueur', 'nom', 'idEquipe'], [[1, 'Martin', 1], [2, 'Bernard', 1], [30, 'Nouveau', 99]], { pk: [0], fk: [2], steps: { 0: { hide: [2] }, 1: { rows: [2], strike: [2], note: 'Equipe 99 inexistante → refusé' }, 2: { rows: [0, 1], hide: [2] } } })] },
    say: [
      'Une clé étrangère crée une règle : sa valeur doit exister comme clé primaire dans la table visée. C’est l’intégrité référentielle.',
      'Si on essaie d’ajouter un joueur dans l’équipe quatre-vingt-dix-neuf, qui n’existe pas, le SGBD refuse.',
      'Et si on supprime une équipe qui a encore des joueurs ? Selon la règle choisie : soit le SGBD refuse, soit il supprime aussi les joueurs, en cascade, soit il met leur idEquipe à NULL.'
    ] }
],

// ============================================================ NORMALISATION
normalisation: [
  { h: 'Normaliser : ranger sans répéter', v: { type: 'title', e: '🧹', t: 'La normalisation', sub: 'dépendances fonctionnelles · 1FN · 2FN · 3FN' },
    say: [
      'Une table mal conçue répète les mêmes informations. Normaliser, c’est la découper proprement, pour que chaque information soit stockée une seule fois.',
      'On vérifie trois niveaux, appelés formes normales. Chacun est plus exigeant que le précédent.'
    ] },
  { h: 'Le problème : la redondance',
    v: { type: 'tables', items: [T('Resultat', ['NomCours', 'NomEtudiant', 'NomProf', 'VilleEtudiant', 'Note'], [['BDD', 'Léa', 'Dupont', 'Lyon', 15], ['BDD', 'Tom', 'Dupont', 'Paris', 12], ['Java', 'Léa', 'Martin', 'Lyon', 17], ['Java', 'Inès', 'Martin', 'Nice', 9]], { steps: { 1: { cells: [[0, 2], [1, 2], [2, 2], [3, 2]] }, 2: { cells: [[0, 3], [2, 3]] }, 3: { rows: [1], cells: [[1, 2]], note: 'On change le prof de BDD sur une ligne… mais pas l’autre !' }, 4: {} } })] },
    say: [
      'Voici une table de résultats d’examen. Elle a l’air correcte… mais regarde bien.',
      'Le professeur de BDD, Dupont, est écrit sur chaque ligne de BDD.',
      'La ville de Léa aussi est répétée, sur chacune de ses notes.',
      'Si le prof de BDD change et qu’on oublie une ligne, la table dit deux choses différentes : c’est une anomalie de mise à jour.',
      'Autre souci : impossible d’enregistrer un nouveau cours tant qu’aucun étudiant n’a de note. Et si on supprime la dernière note d’un cours, on perd le nom de son prof.'
    ] },
  { h: 'La dépendance fonctionnelle',
    v: { type: 'points', items: [
      { e: '🔎', t: '**A → B** : si je connais A, je connais B (une seule valeur possible)' },
      { e: '✅', t: '`NomCours → NomProf` : un cours a un seul prof' },
      { e: '✅', t: '`NomEtudiant → VilleEtudiant`' },
      { e: '❌', t: '`NomCours → Note` : faux, ça dépend aussi de l’étudiant' },
      { e: '✅', t: '`NomCours, NomEtudiant → Note`' }] },
    say: [
      'Tout repose sur une notion : la dépendance fonctionnelle. On écrit A flèche B quand, si je connais A, je connais forcément B : il n’y a qu’une valeur possible.',
      'NomCours détermine NomProf : dès que je sais que c’est le cours de BDD, je sais que le prof est Dupont.',
      'De même, le nom de l’étudiant détermine sa ville.',
      'Mais le cours ne détermine pas la note : le cours de BDD a plusieurs notes différentes.',
      'Pour connaître une note, il faut le couple : le cours et l’étudiant.'
    ], note: 'Les DF se lisent dans les **phrases de l’énoncé** : « un cours est assuré par un seul professeur » ⇒ NomCours → NomProf.' },
  { h: 'Trouver la clé',
    v: { type: 'tables', items: [T('Resultat', ['NomCours', 'NomEtudiant', 'NomProf', 'VilleEtudiant', 'Note'], [['BDD', 'Léa', 'Dupont', 'Lyon', 15], ['BDD', 'Tom', 'Dupont', 'Paris', 12], ['Java', 'Léa', 'Martin', 'Lyon', 17]], { steps: { 0: { cols: [0, 1] }, 1: { cols: [0, 1] } } })] },
    say: [
      'La clé, c’est le plus petit groupe de colonnes qui détermine toutes les autres.',
      'Ici, avec le cours et l’étudiant, je retrouve le prof, la ville et la note. La clé est donc le couple NomCours, NomEtudiant.'
    ] },
  { h: '1re forme normale : une valeur par case',
    v: { type: 'tables', items: [
      T('Personne ✗', ['NumSS', 'Nom', 'Prenoms'], [[101, 'Durand', 'Jean, Paul'], [102, 'Leroy', 'Anna']], { steps: { 0: { cells: [[0, 2]] } } }),
      { arrow: 'découper', at: 1 },
      T('Personne ✓', ['NumSS', 'Nom'], [[101, 'Durand'], [102, 'Leroy']], { pk: [0], at: 1 }),
      T('PrenomPersonne ✓', ['NumSS', 'Rang', 'Prenom'], [[101, 1, 'Jean'], [101, 2, 'Paul'], [102, 1, 'Anna']], { pk: [0, 1], fk: [0], at: 1 })] },
    say: [
      'Première forme normale : chaque case contient une seule valeur, dite atomique. Ici, la case « Jean, Paul » contient une liste : c’est interdit.',
      'La solution : on sort cette information dans une table à part, avec une ligne par prénom.',
      'Même chose pour une colonne qui contiendrait deux numéros de téléphone, ou une liste d’albums.'
    ] },
  { h: '2e forme normale : dépendre de TOUTE la clé',
    v: { type: 'tables', items: [
      T('Resultat ✗', ['NomCours', 'NomEtudiant', 'NomProf', 'VilleEtudiant', 'Note'], [['BDD', 'Léa', 'Dupont', 'Lyon', 15], ['BDD', 'Tom', 'Dupont', 'Paris', 12]], { steps: { 1: { cols: [0, 2] }, 2: { cols: [1, 3] }, 3: {} } }),
      { arrow: 'découper', at: 3 },
      T('Cours', ['NomCours', 'NomProf'], [['BDD', 'Dupont'], ['Java', 'Martin']], { pk: [0], at: 3 }),
      T('Etudiant', ['NomEtudiant', 'VilleEtudiant'], [['Léa', 'Lyon'], ['Tom', 'Paris']], { pk: [0], at: 3 }),
      T('Resultat', ['NomCours', 'NomEtudiant', 'Note'], [['BDD', 'Léa', 15], ['BDD', 'Tom', 12]], { pk: [0, 1], fk: [0, 1], at: 3 })] },
    say: [
      'Deuxième forme normale : être en première forme normale, et chaque attribut qui n’est pas dans la clé doit dépendre de la clé entière, pas d’un morceau.',
      'NomProf ne dépend que de NomCours, c’est-à-dire d’une moitié de la clé : ça viole la deuxième forme normale.',
      'VilleEtudiant ne dépend que de NomEtudiant : même problème.',
      'On sort chaque morceau dans sa propre table : Cours avec son prof, Etudiant avec sa ville. Et Resultat ne garde que la note, qui dépend bien du couple.'
    ], note: 'Si la clé n’a **qu’un seul attribut**, la table est forcément en 2FN (si elle est en 1FN).' },
  { h: '3e forme normale : pas d’intermédiaire',
    v: { type: 'tables', items: [
      T('Adherent ✗', ['Num', 'Nom', 'Type', 'Cotisation'], [[1, 'Sami', 'Junior', 50], [2, 'Lina', 'Senior', 120], [3, 'Noé', 'Junior', 50]], { pk: [0], steps: { 1: { cols: [2, 3] }, 2: { rows: [0, 2], cols: [2, 3] }, 3: {} } }),
      { arrow: 'découper', at: 3 },
      T('Adherent', ['Num', 'Nom', 'Type'], [[1, 'Sami', 'Junior'], [2, 'Lina', 'Senior'], [3, 'Noé', 'Junior']], { pk: [0], fk: [2], at: 3 }),
      T('TypeAdherent', ['Type', 'Cotisation'], [['Junior', 50], ['Senior', 120]], { pk: [0], at: 3 })] },
    say: [
      'Troisième forme normale : être en deuxième forme normale, et aucun attribut non-clé ne doit dépendre d’un autre attribut non-clé.',
      'Ici, le numéro donne le type, et le type donne la cotisation. La cotisation dépend de la clé, mais en passant par un intermédiaire : c’est une dépendance transitive.',
      'Résultat : la cotisation des juniors est répétée, et si elle augmente, il faut modifier toutes leurs lignes.',
      'On sort le couple Type, Cotisation dans sa table. Adherent garde Type comme clé étrangère, et la cotisation ne se modifie plus qu’à un seul endroit.'
    ] },
  { h: 'La méthode pour l’examen',
    v: { type: 'flow', items: ['Lister les DF à partir des phrases', 'Trouver la clé', '1FN : une valeur par case ?', '2FN : une DF part d’un MORCEAU de clé ?', '3FN : une DF entre deux non-clés ?', 'Découper : chaque déterminant devient la clé d’une table'], steps: { 0: { upto: 1 }, 1: { upto: 4 }, 2: { upto: 5 } } },
    say: [
      'À l’examen : liste d’abord toutes les dépendances fonctionnelles en lisant les phrases de l’énoncé, puis trouve la clé.',
      'Ensuite, vérifie les formes normales une par une : une valeur par case, puis aucune dépendance depuis un morceau de la clé, puis aucune dépendance entre deux colonnes non-clé.',
      'Pour corriger, chaque partie gauche d’une dépendance qui pose problème devient la clé d’une nouvelle table, et reste comme clé étrangère dans la table d’origine.',
      'Pour t’en souvenir : chaque attribut dépend de la clé, de toute la clé, et de rien que la clé.'
    ], note: '« La clé, toute la clé, rien que la clé » = 1FN, 2FN, 3FN.' }
]
});
})();

// Leçons « vidéo » : SQL de base (DDL, DML, SELECT)
(function () {
const T = (name, cols, rows, o) => Object.assign({ name, cols, rows }, o || {});
const JOUEURS = [[1, 1, 'Martin', 'Lucas'], [2, 1, 'Bernard', 'Hugo'], [4, 2, 'Caqueret', 'Maxence'], [5, 2, 'Petit', 'Enzo'], [7, 3, 'Aubameyang', 'Pierre-Emerick'], [22, null, 'Mercier', 'Gabriel']];
const JCOLS = ['idJoueur', 'idEquipe', 'nom', 'prenom'];
const STADES = [[1, 'Parc des Princes', 48000, 75], [2, 'Groupama Stadium', 59000, 65], [3, 'Stade Vélodrome', 67000, 70], [5, 'Stade Salif-Keïta', 3000, 12]];
const SCOLS = ['idStade', 'nom', 'nbPlaces', 'prixBillet'];

Revise.videos('bdd', {

// ============================================================ DDL
ddl: [
  { h: 'Parler au SGBD : le SQL', v: { type: 'title', e: '🏗️', t: 'Créer des tables en SQL', sub: 'CREATE TABLE · types · contraintes · ALTER' },
    say: [
      'Le SQL, c’est le langage qu’on utilise pour parler au SGBD : créer les tables, les remplir, et poser des questions.',
      'C’est un langage déclaratif : tu décris le résultat que tu veux, et le SGBD se débrouille pour l’obtenir.',
      'Chaque instruction se termine par un point-virgule.'
    ] },
  { h: 'Les 4 familles de commandes',
    v: { type: 'points', items: [
      { e: '🏗️', t: '**DDL** (définition) : `CREATE`, `ALTER`, `DROP` → la structure' },
      { e: '✏️', t: '**DML** (manipulation) : `INSERT`, `UPDATE`, `DELETE`, `SELECT` → les données' },
      { e: '🔐', t: '**DCL** (contrôle) : `GRANT`, `REVOKE` → les droits' },
      { e: '💾', t: '**TCL** (transactions) : `COMMIT`, `ROLLBACK`' }] },
    say: [
      'Le DDL, langage de définition, construit la structure : créer, modifier, supprimer des tables.',
      'Le DML, langage de manipulation, travaille sur le contenu : ajouter, modifier, supprimer et lire des lignes.',
      'Le DCL gère les droits des utilisateurs : qui peut lire ou modifier quoi.',
      'Et le TCL valide ou annule un groupe de modifications : COMMIT pour valider, ROLLBACK pour annuler.'
    ], note: 'Piège : `UPDATE` modifie des **données** (DML) ; `ALTER` modifie la **structure** (DDL).' },
  { h: 'CREATE TABLE, ligne par ligne',
    v: { type: 'code', code: 'CREATE TABLE Equipe (\n  idEquipe INT,\n  nomEquipe VARCHAR(50) NOT NULL,\n  ville VARCHAR(30),\n  PRIMARY KEY (idEquipe)\n);', steps: { 0: { show: 1, hl: [1] }, 1: { show: 2, hl: [2] }, 2: { show: 3, hl: [3] }, 3: { show: 4, hl: [4] }, 4: { show: 5, hl: [5] }, 5: { show: 6, hl: [2, 3, 4, 6] } } },
    say: [
      'On écrit CREATE TABLE, le nom de la table, puis on ouvre une parenthèse.',
      'Chaque colonne s’écrit : son nom, puis son type. idEquipe est un nombre entier : INT.',
      'nomEquipe est du texte : VARCHAR, avec entre parenthèses la longueur maximale. NOT NULL rend la valeur obligatoire.',
      'ville est aussi du texte, mais facultatif : on peut la laisser vide.',
      'On termine par la clé primaire : PRIMARY KEY, et la colonne entre parenthèses.',
      'Les éléments sont séparés par des virgules, sauf le dernier. Puis on ferme la parenthèse et on met un point-virgule.'
    ], note: 'Pas de virgule après le **dernier** élément avant la parenthèse fermante.' },
  { h: 'Les types de colonnes',
    v: { type: 'points', items: [
      { e: '🔢', t: '`INT` / `INTEGER` : nombre entier' },
      { e: '💶', t: '`DECIMAL(6,2)` ou `FLOAT` : nombre à virgule' },
      { e: '🔤', t: '`VARCHAR(50)` : texte de 50 caractères max (« String »)' },
      { e: '🔠', t: '`CHAR(10)` : texte de longueur fixe' },
      { e: '📅', t: '`DATE` : `\'2025-03-14\'` · `DATETIME` : date + heure' },
      { e: '🎨', t: '`ENUM(\'rouge\',\'vert\')` : liste de valeurs permises' }] },
    say: [
      'INT pour les nombres entiers : un identifiant, un nombre de places.',
      'DECIMAL ou FLOAT pour les nombres à virgule, comme un prix.',
      'VARCHAR pour du texte de longueur variable. Si l’énoncé dit « de type String », c’est VARCHAR.',
      'CHAR pour du texte de longueur fixe, comme un code postal.',
      'DATE pour une date, écrite année, mois, jour, entre apostrophes. DATETIME ajoute l’heure.',
      'ENUM limite la colonne à une liste de valeurs autorisées.'
    ] },
  { h: 'La clé étrangère',
    v: { type: 'code', code: 'CREATE TABLE Joueur (\n  idJoueur INT,\n  idEquipe INT,\n  nom VARCHAR(50) NOT NULL,\n  PRIMARY KEY (idJoueur),\n  FOREIGN KEY (idEquipe) REFERENCES Equipe(idEquipe)\n);', steps: { 0: { hl: [3] }, 1: { hl: [6] }, 2: { hl: [6] }, 3: { hl: [1, 6] } } },
    say: [
      'Pour relier un joueur à son équipe, on ajoute la colonne idEquipe, du même type que la clé qu’elle désigne.',
      'Puis on déclare : FOREIGN KEY, la colonne entre parenthèses, REFERENCES, la table visée et sa clé primaire.',
      'Désormais, le SGBD refusera tout joueur dont l’équipe n’existe pas.',
      'Conséquence importante : il faut créer Equipe AVANT Joueur, sinon la référence pointe dans le vide. Et pour supprimer les tables, on fait l’inverse.'
    ], note: 'Ordre de création : tables **référencées d’abord** (Equipe, puis Joueur). Suppression : ordre **inverse**.' },
  { h: 'Une table d’association',
    v: { type: 'code', code: 'CREATE TABLE Participation (\n  idFilm INT,\n  idPersonne INT,\n  idRole INT,\n  PRIMARY KEY (idFilm, idPersonne, idRole),\n  FOREIGN KEY (idFilm) REFERENCES Film(idFilm),\n  FOREIGN KEY (idPersonne) REFERENCES Personne(idPersonne),\n  FOREIGN KEY (idRole) REFERENCES Role(idRole)\n);', steps: { 0: { hl: [2, 3, 4] }, 1: { hl: [5] }, 2: { hl: [6, 7, 8] } } },
    say: [
      'Pour une association plusieurs-à-plusieurs, la table contient les clés des tables qu’elle relie.',
      'Sa clé primaire est composée de plusieurs colonnes : on les liste toutes dans un seul PRIMARY KEY, séparées par des virgules.',
      'Et chacune de ces colonnes est aussi une clé étrangère : un FOREIGN KEY par colonne.'
    ] },
  { h: 'Les contraintes',
    v: { type: 'code', code: 'CREATE TABLE Benevole (\n  id INT PRIMARY KEY,\n  nom VARCHAR(30) NOT NULL,\n  email VARCHAR(80) UNIQUE,\n  age INT DEFAULT 18,\n  CHECK (age >= 18)\n);', steps: { 0: { hl: [2] }, 1: { hl: [3] }, 2: { hl: [4] }, 3: { hl: [5] }, 4: { hl: [6] } } },
    say: [
      'On peut aussi écrire PRIMARY KEY directement après une colonne, quand la clé n’a qu’une seule colonne.',
      'NOT NULL : la valeur est obligatoire.',
      'UNIQUE : deux lignes ne peuvent pas avoir la même valeur, par exemple le même email.',
      'DEFAULT : la valeur utilisée si on n’en donne pas.',
      'CHECK : une condition que chaque ligne doit respecter. Ici, interdit d’avoir moins de dix-huit ans.'
    ] },
  { h: 'Modifier ou supprimer une table',
    v: { type: 'code', code: 'ALTER TABLE Equipe ADD budget DECIMAL(12,2);\nALTER TABLE Equipe DROP COLUMN siteWeb;\nALTER TABLE Equipe MODIFY ville VARCHAR(60);\nALTER TABLE Equipe ADD CONSTRAINT ck CHECK (budget > 0);\nDROP TABLE IF EXISTS Equipe;', steps: { 0: { hl: [1] }, 1: { hl: [2] }, 2: { hl: [3] }, 3: { hl: [4] }, 4: { hl: [5] } } },
    say: [
      'Pour changer une table qui existe déjà, on utilise ALTER TABLE. ADD ajoute une colonne, avec son type.',
      'DROP COLUMN supprime une colonne et toutes ses valeurs.',
      'MODIFY change le type d’une colonne, en MySQL.',
      'ADD CONSTRAINT ajoute une contrainte, avec un nom, ce qui permet de la supprimer plus tard.',
      'Enfin, DROP TABLE supprime la table entière. IF EXISTS évite une erreur si elle n’existe pas.'
    ] }
],

// ============================================================ DML
dml: [
  { h: 'Remplir et modifier les données', v: { type: 'title', e: '✏️', t: 'INSERT · UPDATE · DELETE', sub: 'travailler sur les lignes' },
    say: [
      'Les tables sont créées. Maintenant, on va les remplir, corriger des valeurs, et supprimer des lignes.',
      'Trois commandes : INSERT pour ajouter, UPDATE pour modifier, DELETE pour supprimer.'
    ] },
  { h: 'INSERT : ajouter une ligne',
    v: { type: 'tables', col: true, items: [
      { code: "INSERT INTO Equipe (idEquipe, nomEquipe, ville)\nVALUES (9, 'Stade Rennais', 'Rennes');", steps: { 0: { hl: [1] }, 1: { hl: [2] } } },
      T('Equipe', ['idEquipe', 'nomEquipe', 'ville'], [[1, 'Paris SG', 'Paris'], [2, 'Olympique Lyonnais', 'Lyon'], [9, 'Stade Rennais', 'Rennes']], { pk: [0], steps: { 0: { hide: [2] }, 1: { rows: [2], dim: false } } })] },
    say: [
      'INSERT INTO, le nom de la table, puis entre parenthèses la liste des colonnes qu’on remplit.',
      'Ensuite VALUES, et les valeurs dans le même ordre que les colonnes. La ligne apparaît dans la table.',
      'Le texte et les dates s’écrivent entre apostrophes. Les nombres, sans apostrophes.',
      'Une colonne qu’on ne cite pas reçoit NULL, ou sa valeur par défaut.'
    ], note: 'Sans liste de colonnes, il faut donner **toutes** les valeurs, dans l’ordre exact de la table. Une apostrophe dans un texte se double : `\'Chef d\'\'oeuvre\'`.' },
  { h: 'UPDATE : modifier des valeurs',
    v: { type: 'tables', col: true, items: [
      { code: 'UPDATE Stade\nSET prixBillet = prixBillet + 5\nWHERE nbPlaces > 50000;', steps: { 0: { hl: [1] }, 1: { hl: [3] }, 2: { hl: [2] } } },
      T('Stade', SCOLS, STADES, { pk: [0], steps: { 1: { rows: [1, 2] }, 2: { rows: [1, 2], cells: [[1, 3], [2, 3]], note: '65 → 70 et 70 → 75' } } })] },
    say: [
      'UPDATE, le nom de la table, puis SET et la nouvelle valeur.',
      'WHERE choisit les lignes concernées : ici, les stades de plus de cinquante mille places.',
      'Et SET peut faire un calcul à partir de l’ancienne valeur : le prix augmente de cinq euros, seulement sur ces lignes.'
    ], note: 'Plusieurs colonnes : **un seul** SET, séparées par des virgules : `SET a = 1, b = 2` (pas AND).' },
  { h: 'Le piège : oublier le WHERE',
    v: { type: 'compare', bad: { t: 'Sans WHERE', code: "UPDATE Stade SET prixBillet = 10;", r: '→ TOUS les stades passent à 10 €' }, good: { t: 'Avec WHERE', code: "UPDATE Stade SET prixBillet = 10\nWHERE idStade = 5;", r: '→ seulement le stade 5' }, at: { bad: 0, good: 1 } },
    say: [
      'Attention : sans WHERE, UPDATE modifie TOUTES les lignes de la table. Et il n’y a pas de bouton annuler.',
      'Avec WHERE, tu cibles précisément les lignes voulues, en général grâce à la clé primaire.'
    ] },
  { h: 'DELETE : supprimer des lignes',
    v: { type: 'tables', col: true, items: [
      { code: "DELETE FROM Joueur\nWHERE idEquipe IS NULL;" },
      T('Joueur', JCOLS, JOUEURS, { pk: [0], fk: [1], steps: { 1: { rows: [5], strike: [5] } } })] },
    say: [
      'DELETE FROM, la table, et WHERE pour choisir les lignes à supprimer.',
      'Ici, on supprime les joueurs sans équipe. Là encore, sans WHERE, la table entière est vidée.',
      'Et si une ligne est référencée ailleurs, par exemple une équipe qui a encore des joueurs, le SGBD peut refuser la suppression : c’est l’intégrité référentielle.'
    ] },
  { h: 'Une valeur prise dans une autre table',
    v: { type: 'code', code: "INSERT INTO Film (idFilm, titre, annee, idCote)\nVALUES (5, 'MARIA', 2025,\n        (SELECT idCote FROM Cote WHERE libelle = 'Bon'));", steps: { 0: { hl: [1, 2] }, 1: { hl: [3] } } },
    say: [
      'Parfois, l’énoncé donne un libellé, comme la cote « Bon », mais la table attend un identifiant.',
      'On peut alors écrire une petite requête entre parenthèses à la place de la valeur : elle va chercher l’identifiant de la cote « Bon ».',
      'L’autre solution : regarder d’abord le contenu de la table Cote, et écrire directement le bon numéro.'
    ] }
],

// ============================================================ SELECT
select: [
  { h: 'Interroger la base', v: { type: 'title', e: '🔎', t: 'SELECT', sub: 'la commande la plus importante du partiel' },
    say: [
      'SELECT sert à poser une question à la base. C’est la commande que tu utiliseras le plus, et l’essentiel du partiel.',
      'Le résultat d’un SELECT est toujours une nouvelle table, affichée à l’écran.'
    ] },
  { h: 'FROM puis SELECT',
    v: { type: 'tables', items: [
      { code: 'SELECT nom, prenom\nFROM Joueur;', steps: { 0: { hl: [2] }, 1: { hl: [1] }, 2: {} } },
      T('Joueur', JCOLS, JOUEURS, { pk: [0], steps: { 1: { cols: [2, 3] } } }),
      { arrow: 'résultat', at: 2 },
      T('', ['nom', 'prenom'], JOUEURS.map(r => [r[2], r[3]]), { at: 2 })] },
    say: [
      'Une requête se lit dans un ordre précis. D’abord FROM : de quelle table je pars ? Ici, Joueur.',
      'Puis SELECT : quelles colonnes je garde ? On appelle ça la projection.',
      'Le résultat contient toutes les lignes, mais seulement ces deux colonnes, dans l’ordre demandé.'
    ], note: '`SELECT *` = toutes les colonnes. À l’examen, renvoie **exactement** les colonnes demandées, dans l’ordre.' },
  { h: 'WHERE : filtrer les lignes',
    v: { type: 'tables', items: [
      { code: 'SELECT nom, prenom\nFROM Joueur\nWHERE idEquipe = 1;', steps: { 0: { hl: [3] }, 2: {} } },
      T('Joueur', JCOLS, JOUEURS, { pk: [0], steps: { 0: { rows: [0, 1], cells: [[0, 1], [1, 1]] }, 2: { rows: [0, 1], cols: [2, 3] } } }),
      { arrow: 'résultat', at: 2 },
      T('', ['nom', 'prenom'], [['Martin', 'Lucas'], ['Bernard', 'Hugo']], { at: 2 })] },
    say: [
      'WHERE garde seulement les lignes qui vérifient une condition. C’est la sélection.',
      'Le SGBD teste la condition ligne par ligne : idEquipe vaut-il un ? Oui pour Martin et Bernard, non pour les autres.',
      'Puis il applique le SELECT sur les lignes gardées.'
    ] },
  { h: 'Écrire une condition',
    v: { type: 'points', items: [
      { e: '⚖️', t: '`=  <>  <  >  <=  >=`' },
      { e: '🔗', t: '`AND`, `OR`, `NOT` — mets des parenthèses !' },
      { e: '📏', t: '`BETWEEN 2000 AND 2010` (bornes incluses)' },
      { e: '📋', t: '`ville IN (\'Paris\', \'Lyon\')`' },
      { e: '❓', t: '`IS NULL` / `IS NOT NULL`' }] },
    say: [
      'Les comparaisons classiques : égal, différent, plus petit, plus grand.',
      'On combine avec AND, les deux conditions vraies, ou OR, au moins une. AND passe avant OR : mets des parenthèses pour éviter les surprises.',
      'BETWEEN teste un intervalle, et les deux bornes sont incluses.',
      'IN teste l’appartenance à une liste de valeurs.',
      'Et pour les valeurs manquantes, il y a IS NULL. On va voir pourquoi juste après.'
    ] },
  { h: 'Le cas spécial de NULL',
    v: { type: 'compare', bad: { t: '= NULL', code: 'SELECT nom FROM Joueur\nWHERE idEquipe = NULL;', r: '→ 0 ligne, toujours' }, good: { t: 'IS NULL', code: 'SELECT nom FROM Joueur\nWHERE idEquipe IS NULL;', r: '→ Mercier' }, at: { bad: 1, good: 2 } },
    say: [
      'NULL veut dire : valeur inconnue, ou absente. Ce n’est pas zéro, et ce n’est pas un texte vide.',
      'Comparer quelque chose à une valeur inconnue donne… inconnu. Donc « égal NULL » n’est jamais vrai, et la requête ne renvoie rien.',
      'La bonne écriture est IS NULL, ou IS NOT NULL pour l’inverse.'
    ] },
  { h: 'LIKE : chercher dans un texte',
    v: { type: 'tables', items: [
      { code: "SELECT nomEquipe FROM Equipe\nWHERE nomEquipe LIKE '%Football%';" },
      T('Equipe', ['idEquipe', 'nomEquipe'], [[1, 'Paris SG'], [5, 'Cergy-Pontoise Football Club'], [6, 'Red Star Football Club'], [7, 'Football Club de Nantes']], { steps: { 1: { rows: [1, 2, 3] } } })] },
    say: [
      'LIKE compare un texte à un modèle. Le symbole pourcent remplace n’importe quelle suite de caractères, même vide.',
      'Pourcent Football pourcent veut dire : contient « Football », n’importe où. Trois équipes correspondent.',
      'Football pourcent : commence par Football. Pourcent Club : finit par Club.',
      'Et le tiret bas remplace exactement un caractère.'
    ] },
  { h: 'Trier, dédoublonner, limiter',
    v: { type: 'code', code: 'SELECT nom, prixBillet FROM Stade\nORDER BY prixBillet DESC\nLIMIT 3;\n\nSELECT DISTINCT ville FROM Equipe;', steps: { 0: { hl: [2] }, 1: { hl: [2] }, 2: { hl: [3] }, 3: { hl: [5] } } },
    say: [
      'ORDER BY trie le résultat. Par défaut c’est croissant, ASC. DESC trie en décroissant, du plus grand au plus petit.',
      'On peut trier sur plusieurs colonnes : d’abord la première, puis la deuxième en cas d’égalité.',
      'LIMIT garde seulement les premières lignes. Avec un tri décroissant, LIMIT trois donne le top trois.',
      'DISTINCT supprime les lignes en double dans le résultat.'
    ] },
  { h: 'L’ordre d’écriture',
    v: { type: 'flow', items: ['SELECT colonnes', 'FROM table', 'WHERE condition sur les lignes', 'ORDER BY tri', 'LIMIT nombre'] },
    say: [
      'Retiens l’ordre dans lequel on écrit les clauses : SELECT, FROM, WHERE, ORDER BY, LIMIT. On ne peut pas les mélanger.',
      'Et avant d’écrire une requête, regarde le contenu des tables : un SELECT étoile sur chaque table t’évite beaucoup d’erreurs.'
    ] }
]
});
})();

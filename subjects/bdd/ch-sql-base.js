// SQL de base (CM3) : DDL, DML, SELECT
const TI = (t) => `SELECT lower(name) AS colonne, CASE WHEN upper(type) LIKE '%INT%' THEN 'INT' WHEN upper(type) LIKE '%CHAR%' OR upper(type) LIKE '%TEXT%' THEN 'TXT' WHEN upper(type) LIKE '%DATE%' THEN 'DATE' WHEN upper(type) LIKE '%FLOAT%' OR upper(type) LIKE '%DEC%' OR upper(type) LIKE '%REAL%' OR upper(type) LIKE '%DOUBLE%' THEN 'NUM' ELSE upper(type) END AS type, pk AS cle_primaire FROM pragma_table_info('${t}') ORDER BY cid`;
const FK = (t) => `SELECT lower("from") AS colonne, lower("table") AS reference_table, lower("to") AS reference_colonne FROM pragma_foreign_key_list('${t}') ORDER BY 1`;
Revise.chapters('bdd', [
{
  id: 'ddl', title: 'Créer & modifier des tables (DDL)', icon: '🏗️', cm: 'CM3', hot: true,
  desc: 'CREATE TABLE, types, contraintes, ALTER TABLE, DROP. Les 4 familles de commandes SQL.',
  lesson: [
    { h: 'Les 4 familles de SQL', b: '- **DDL** (définition) : `CREATE`, `ALTER`, `DROP`\n- **DML** (manipulation) : `INSERT`, `UPDATE`, `DELETE`, `SELECT`\n- **DCL** (contrôle) : `GRANT`, `REVOKE`\n- **TCL** (transactions) : `COMMIT`, `ROLLBACK`\nSQL est **déclaratif** : tu dis _ce que_ tu veux, le SGBD décide _comment_. Chaque instruction finit par `;`.' },
    { h: 'CREATE TABLE', b: 'Colonnes `nom TYPE [contraintes]`, puis les contraintes de table. Virgule entre chaque élément.', code: 'CREATE TABLE Client (\n  numC INTEGER,\n  nom VARCHAR(20) NOT NULL,\n  numPermis VARCHAR(10) NOT NULL,\n  ville VARCHAR(20),\n  PRIMARY KEY (numC)\n);\n\nCREATE TABLE Location (\n  numC INTEGER,\n  immat VARCHAR(10),\n  dateLoc DATE,\n  PRIMARY KEY (numC, immat, dateLoc),\n  FOREIGN KEY (numC) REFERENCES Client(numC),\n  FOREIGN KEY (immat) REFERENCES Voiture(immat)\n);', trap: '**Ordre de création** : crée d’abord les tables référencées (Client, Voiture) puis Location. Et pas de virgule après la dernière ligne !' },
    { h: 'Types & contraintes', b: 'Types : `INT`/`INTEGER`, `FLOAT`, `DECIMAL(18,2)`, `VARCHAR(n)` (texte = « String »), `CHAR(n)`, `DATE`, `DATETIME`, `ENUM(\'rouge\',\'vert\')`.\nContraintes :\n- `NOT NULL` : valeur obligatoire\n- `UNIQUE` : pas deux fois la même valeur\n- `DEFAULT 18` : valeur si on n’en donne pas\n- `CHECK (Age >= 18)` : condition à respecter\n- `PRIMARY KEY (…)` / `FOREIGN KEY (col) REFERENCES T(col)`' },
    { h: 'ALTER TABLE & DROP', b: '', code: 'ALTER TABLE Employes ADD Adresse VARCHAR(100);     -- ajouter\nALTER TABLE Employes DROP COLUMN Age;              -- supprimer\nALTER TABLE Employes MODIFY Age DATE;              -- modifier (MySQL)\nALTER TABLE Employes ADD CONSTRAINT ageC CHECK (Age >= 18);\nALTER TABLE Employes DROP CONSTRAINT ageC;\n\nDESC Employes;                 -- décrire (MySQL)\nDROP TABLE IF EXISTS Employes; -- supprimer la table', b2: '`IF EXISTS` / `IF NOT EXISTS` : un **warning** au lieu d’une erreur.' }
  ],
  fiche: `## Familles
DDL : CREATE, ALTER, DROP · DML : INSERT, UPDATE, DELETE, SELECT · DCL : GRANT, REVOKE · TCL : COMMIT, ROLLBACK
## Squelette CREATE TABLE
\`\`\`sql
CREATE TABLE Participation (
  idFilm INT,
  idPersonne INT,
  idRole INT,
  PRIMARY KEY (idFilm, idPersonne, idRole),
  FOREIGN KEY (idFilm) REFERENCES Film(idFilm),
  FOREIGN KEY (idPersonne) REFERENCES Personne(idPersonne),
  FOREIGN KEY (idRole) REFERENCES Role(idRole)
);
\`\`\`
## Contraintes
NOT NULL · UNIQUE · DEFAULT v · CHECK (cond) · PRIMARY KEY · FOREIGN KEY … REFERENCES …
## ALTER TABLE
ADD col type · DROP COLUMN col · MODIFY col type · ADD CONSTRAINT nom … · DROP CONSTRAINT nom
## À ne pas oublier
- Tables référencées créées **avant** ; suppression dans l’ordre **inverse**.
- « String » ⇒ \`VARCHAR(n)\`.
- Mots-clés en MAJUSCULES si l’énoncé le demande (Schooding !).`,
  levels: [
    { title: 'Les commandes', diff: 1, ex: [
      { t: 'match', q: 'Associe chaque famille à ses commandes', pairs: [['DDL', 'CREATE, ALTER, DROP'], ['DML', 'INSERT, UPDATE, DELETE, SELECT'], ['DCL', 'GRANT, REVOKE'], ['TCL', 'COMMIT, ROLLBACK']], tag: 'sql-cat' },
      { t: 'qcm', q: 'Pour **ajouter une colonne** à une table existante, on utilise…', opts: ['`ALTER TABLE … ADD`', '`UPDATE … SET`', '`INSERT INTO … COLUMN`', '`CREATE COLUMN`'], a: 0, why: { 1: 'UPDATE modifie des **valeurs** (DML), pas la structure.' }, tag: 'alter' },
      { t: 'qcm', q: 'Le type à utiliser pour « une colonne de type **String** » en SQL :', opts: ['`VARCHAR(100)`', '`STRING`', '`TEXT[]`', '`CHARACTER STRING`'], a: 0, tag: 'types' },
      { t: 'tf', q: 'SQL est un langage déclaratif : on décrit le résultat voulu, pas l’algorithme pour l’obtenir.', a: true, tag: 'sql-cat' },
      { t: 'qcm', q: 'Quelle contrainte empêche deux employés d’avoir le même `Nom` (sans en faire la clé primaire) ?', opts: ['`UNIQUE`', '`NOT NULL`', '`DEFAULT`', '`CHECK`'], a: 0, tag: 'contraintes' },
      { t: 'qcm', q: 'Que fait `DROP TABLE IF EXISTS Client;` si la table n’existe pas ?', opts: ['Un simple warning, pas d’erreur', 'Une erreur bloquante', 'Il crée la table', 'Il vide toutes les tables'], a: 0, tag: 'alter' },
      { t: 'qcm', q: 'Différence entre `NULL` et une chaîne vide ?', opts: ['NULL = valeur inconnue / absente', 'Aucune', 'NULL = 0', 'NULL = « null » en texte'], a: 0, exp: 'Le cours : NULL n’est pas « pas de données », il représente des données **non connues**.', tag: 'null' }
    ] },
    { title: 'CREATE TABLE', diff: 2, ex: [
      { t: 'fill', q: 'Complète la création de la table Employes.', code: 'CREATE TABLE Employes (\n  Id INT ___,\n  Nom VARCHAR(20) NOT NULL,\n  Age INT ___ 18,\n  Salaire DECIMAL(18, 2),\n  ___ (Id)\n);', opts: ['NOT NULL', 'DEFAULT', 'PRIMARY KEY', 'FOREIGN KEY', 'UNIQUE KEY', 'CHECK'], a: ['NOT NULL', 'DEFAULT', 'PRIMARY KEY'], tag: 'create' },
      { t: 'order', q: 'Reconstitue la déclaration de clé étrangère de Joueur vers Equipe', tokens: ['FOREIGN KEY', '(idEquipe)', 'REFERENCES', 'Equipe', '(idEquipe)'], distract: ['PRIMARY KEY', 'ON'], tag: 'create' },
      { t: 'qcm', q: 'On veut créer `Equipe` et `Joueur` (Joueur a `#idEquipe`). Dans quel ordre ?', opts: ['Equipe, puis Joueur', 'Joueur, puis Equipe', 'Peu importe', 'Les deux dans le même CREATE'], a: 0, exp: 'La table référencée doit exister avant qu’une clé étrangère pointe vers elle.', tag: 'ordre-creation' },
      { t: 'qcm', q: 'Où est l’erreur ?', code: 'CREATE TABLE Stade (\n  idStade INTEGER,\n  nom VARCHAR(50),\n  prixBillet FLOAT,\n  PRIMARY KEY (idStade),\n);', opts: ['La virgule après PRIMARY KEY (idStade)', 'FLOAT n’existe pas', 'Il faut PRIMARY KEY idStade sans parenthèses', 'Aucune erreur'], a: 0, tag: 'create' },
      { t: 'qcm', q: 'Table d’association `Exercer(#idSer, #idMed)`. Comment déclarer sa clé primaire ?', opts: ['`PRIMARY KEY (idSer, idMed)`', '`PRIMARY KEY (idSer), PRIMARY KEY (idMed)`', '`idSer INT PRIMARY KEY, idMed INT PRIMARY KEY`', 'Pas de clé primaire'], a: 0, why: { 1: 'Une table n’a qu’**une** clé primaire (éventuellement composée).', 2: 'Idem : deux PRIMARY KEY = erreur.' }, tag: 'create' },
      { t: 'sql', db: 'foot', q: 'Crée la table **Arbitre**(<u>idArbitre</u> INTEGER, nom VARCHAR(50) **obligatoire**, prenom VARCHAR(50), dateNaissance DATE).', sol: 'CREATE TABLE Arbitre (\n  idArbitre INTEGER,\n  nom VARCHAR(50) NOT NULL,\n  prenom VARCHAR(50),\n  dateNaissance DATE,\n  PRIMARY KEY (idArbitre)\n);', check: [TI('Arbitre'), "SELECT lower(name), \"notnull\" FROM pragma_table_info('Arbitre') ORDER BY cid"], hints: ['Squelette : `CREATE TABLE Arbitre ( … , PRIMARY KEY (idArbitre) );`', '« obligatoire » = `NOT NULL`.'], tag: 'create' },
      { t: 'sql', db: 'foot', q: 'Crée la table d’association **Arbitrer**(<u>#idMatch</u>, <u>#idArbitre</u>, fonction VARCHAR(30)) : clé primaire composée et deux clés étrangères (vers Matchs et Arbitre). La table Arbitre existe déjà.', setup: 'CREATE TABLE Arbitre (idArbitre INTEGER PRIMARY KEY, nom VARCHAR(50) NOT NULL, prenom VARCHAR(50), dateNaissance DATE);', sol: 'CREATE TABLE Arbitrer (\n  idMatch INTEGER,\n  idArbitre INTEGER,\n  fonction VARCHAR(30),\n  PRIMARY KEY (idMatch, idArbitre),\n  FOREIGN KEY (idMatch) REFERENCES Matchs(idMatch),\n  FOREIGN KEY (idArbitre) REFERENCES Arbitre(idArbitre)\n);', check: [TI('Arbitrer'), FK('Arbitrer')], hints: ['Une seule clause `PRIMARY KEY (idMatch, idArbitre)`.', 'Puis `FOREIGN KEY (idMatch) REFERENCES Matchs(idMatch)` et pareil pour l’arbitre.'], tag: 'create' }
    ] },
    { title: 'ALTER, DROP & contraintes', diff: 3, ex: [
      { t: 'qcm', q: 'Rendre la colonne `Salaire` obligatoire sur la table **déjà créée** (MySQL) :', opts: ['`ALTER TABLE Employes MODIFY Salaire DECIMAL(18,2) NOT NULL;`', '`UPDATE Employes SET Salaire NOT NULL;`', '`ALTER TABLE Employes ADD NOT NULL Salaire;`', '`CREATE TABLE Employes (Salaire NOT NULL);`'], a: 0, optsCode: true, tag: 'alter' },
      { t: 'fill', q: 'Ajoute une contrainte nommée `ageContrainte` : âge ≥ 18.', code: 'ALTER TABLE Employes ___ ageContrainte ___ (Age >= 18);', opts: ['ADD CONSTRAINT', 'CHECK', 'MODIFY', 'WHERE', 'DEFAULT'], a: ['ADD CONSTRAINT', 'CHECK'], tag: 'contraintes' },
      { t: 'qcm', q: 'Différence entre `DELETE FROM Client;` et `DROP TABLE Client;` ?', opts: ['DELETE vide les lignes, DROP supprime aussi la structure', 'Aucune', 'DROP vide les lignes, DELETE supprime la table', 'DELETE est interdit sans WHERE'], a: 0, tag: 'delete' },
      { t: 'tf', q: 'On peut supprimer la table `Equipe` alors que `Joueur` a une clé étrangère qui la référence.', a: false, exp: 'L’intégrité référentielle l’empêche : supprime d’abord Joueur (ou la contrainte).', tag: 'ordre-creation' },
      { t: 'sql', db: 'foot', q: 'Ajoute à la table **Equipe** une colonne `budget` de type DECIMAL(12,2).', sol: 'ALTER TABLE Equipe ADD budget DECIMAL(12,2);', check: [TI('Equipe')], hints: ['`ALTER TABLE … ADD nomColonne TYPE;`'], tag: 'alter' },
      { t: 'sql', db: 'foot', q: 'Supprime la colonne `siteWeb` de la table **Equipe**.', sol: 'ALTER TABLE Equipe DROP COLUMN siteWeb;', check: [TI('Equipe')], hints: ['`ALTER TABLE … DROP COLUMN …;`'], tag: 'alter' },
      { t: 'sql', db: 'loc', q: 'Crée la table **Benevole**(<u>id</u> INT, nom VARCHAR(30) non nul, age INT) où l’âge doit être **au moins 18** (CHECK) et vaut **18 par défaut**.', sol: 'CREATE TABLE Benevole (\n  id INT,\n  nom VARCHAR(30) NOT NULL,\n  age INT DEFAULT 18 CHECK (age >= 18),\n  PRIMARY KEY (id)\n);', check: [TI('Benevole'), "INSERT INTO Benevole (id, nom) VALUES (1,'Ana'); SELECT id, nom, age FROM Benevole", "INSERT INTO Benevole VALUES (2,'Tom',15); SELECT 'accepté'", "INSERT INTO Benevole (id, age) VALUES (3, 30); SELECT 'accepté'"], checkHint: 'On teste ta table : une insertion sans âge doit donner 18, un âge de 15 doit être refusé, un nom absent doit être refusé.', hints: ['`age INT DEFAULT 18 CHECK (age >= 18)`', 'N’oublie pas `NOT NULL` sur nom et la clé primaire.'], tag: 'contraintes' }
    ] }
  ]
},
{
  id: 'dml', title: 'Insérer, modifier, supprimer (DML)', icon: '✏️', cm: 'CM3', hot: true,
  desc: 'INSERT INTO, UPDATE … SET … WHERE, DELETE FROM … WHERE.',
  lesson: [
    { h: 'INSERT', b: '', code: "INSERT INTO Proprietaire (numP, email, ville)\nVALUES (123, 'durand@gmail.com', 'Paris');\n\n-- colonnes non citées = NULL (ou DEFAULT)\nINSERT INTO Proprietaire (numP, email) VALUES (124, 'jean@gmail.com');\n\n-- sans liste : TOUTES les colonnes, dans l'ordre de la table\nINSERT INTO Cote VALUES (6, 'Culte');", trap: 'Textes et dates entre **apostrophes** `\'…\'`. Une apostrophe dans le texte se double : `\'Chef d\'\'oeuvre\'`.' },
    { h: 'UPDATE', b: '', code: "UPDATE Client\nSET numPermis = '7589', ville = 'Lyon'\nWHERE nom = 'Delon';\n\n-- calcul à partir de l'ancienne valeur\nUPDATE Stade SET prixBillet = prixBillet * 1.1 WHERE nbPlaces > 40000;", trap: '**Sans WHERE, TOUTES les lignes sont modifiées.** Plusieurs colonnes : séparées par des virgules après un seul `SET` (pas `AND` !).' },
    { h: 'DELETE', b: '', code: "DELETE FROM Voiture WHERE immat = '56AA46';\n\nDELETE FROM Client;   -- vide TOUTE la table !", b2: 'Si une autre table référence la ligne (clé étrangère), la suppression peut être **refusée** : intégrité référentielle.' },
    { h: 'Valeur venant d’une autre table', b: 'Pour insérer « la cote **Bon** » sans connaître son id, on peut utiliser une sous-requête :', code: "INSERT INTO Film (idFilm, titre, annee, pays, idCote)\nVALUES (5, 'MARIA', 2025, 'US',\n        (SELECT idCote FROM Cote WHERE libelle = 'Bon'));" }
  ],
  fiche: `## INSERT
\`\`\`sql
INSERT INTO T (c1, c2) VALUES (v1, v2);
INSERT INTO T VALUES (toutes, les, colonnes);
\`\`\`
## UPDATE
\`\`\`sql
UPDATE T SET c1 = v1, c2 = v2 WHERE condition;
\`\`\`
## DELETE
\`\`\`sql
DELETE FROM T WHERE condition;
\`\`\`
## Pièges
- Pas de WHERE ⇒ toutes les lignes.
- \`SET a = 1 AND b = 2\` ✗ → \`SET a = 1, b = 2\` ✓
- Clé étrangère : la ligne référencée doit exister (insertion) ; suppression d’un parent référencé ⇒ refus/cascade.
- Textes entre apostrophes, apostrophe interne doublée.`,
  levels: [
    { title: 'Les bases', diff: 1, ex: [
      { t: 'qcm', q: 'Que fait `DELETE FROM Client;` ?', opts: ['Supprime toutes les lignes de Client', 'Supprime la table Client', 'Erreur : WHERE obligatoire', 'Supprime la dernière ligne'], a: 0, tag: 'delete' },
      { t: 'order', q: 'Reconstitue : passer la ville du client Delon à Lyon', tokens: ['UPDATE', 'Client', 'SET', "ville = 'Lyon'", 'WHERE', "nom = 'Delon'"], distract: ['FROM', 'INTO'], tag: 'update' },
      { t: 'qcm', q: 'Quelle requête modifie **deux** colonnes correctement ?', opts: ["UPDATE Client SET numPermis = '7589', ville = 'Lyon' WHERE nom = 'Delon';", "UPDATE Client SET numPermis = '7589' AND ville = 'Lyon' WHERE nom = 'Delon';", "UPDATE Client SET numPermis = '7589' SET ville = 'Lyon' WHERE nom = 'Delon';", "UPDATE Client (numPermis, ville) VALUES ('7589','Lyon');"], a: 0, optsCode: true, why: { 1: 'Avec AND, MySQL calcule une expression booléenne : résultat faux sans erreur visible !' }, tag: 'update' },
      { t: 'fill', q: 'Complète l’insertion.', code: "___ Proprietaire (numP, email, ville)\n___ (125, 'ines@mail.fr', 'Lyon');", opts: ['INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'INSERT'], a: ['INSERT INTO', 'VALUES'], tag: 'insert' },
      { t: 'qcm', q: '`INSERT INTO Proprietaire (numP, email) VALUES (124, \'jean@gmail.com\');` — que vaut `ville` pour cette ligne ?', opts: ['NULL (ou sa valeur DEFAULT)', 'Une chaîne vide', 'Erreur', 'La ville du propriétaire précédent'], a: 0, tag: 'insert' },
      { t: 'sql', db: 'loc', q: 'Le client **Delon** change de permis et déménage : passe son `numPermis` à **\'7589\'** et sa ville à **\'Lyon\'**.', sol: "UPDATE Client SET numPermis = '7589', ville = 'Lyon' WHERE nom = 'Delon';", check: ['SELECT * FROM Client ORDER BY numC'], hints: ['`UPDATE Client SET … , … WHERE nom = \'Delon\';`'], tag: 'update' },
      { t: 'sql', db: 'loc', q: 'Supprime la voiture immatriculée **11AB22**.', sol: "DELETE FROM Voiture WHERE immat = '11AB22';", check: ['SELECT immat FROM Voiture ORDER BY immat'], tag: 'delete' }
    ] },
    { title: 'Avec calculs et conditions', diff: 2, ex: [
      { t: 'qcm', q: 'Augmenter de 10 % le prix des billets des stades de plus de 40 000 places :', opts: ['UPDATE Stade SET prixBillet = prixBillet * 1.1 WHERE nbPlaces > 40000;', 'UPDATE Stade SET prixBillet + 10% WHERE nbPlaces > 40000;', 'UPDATE Stade prixBillet = prixBillet * 1.1 IF nbPlaces > 40000;', 'ALTER TABLE Stade SET prixBillet = prixBillet * 1.1;'], a: 0, optsCode: true, tag: 'update' },
      { t: 'tf', q: 'Si on supprime l’équipe 1 (qui a des joueurs et des matchs), le SGBD peut refuser la suppression.', a: true, exp: 'Intégrité référentielle : Joueur.idEquipe et Matchs.idEquipe1/2 référencent l’équipe 1.', tag: 'integrite' },
      { t: 'sql', db: 'foot', q: 'Augmente de **10 %** le prix du billet des stades de **plus de 40 000** places.', sol: 'UPDATE Stade SET prixBillet = prixBillet * 1.1 WHERE nbPlaces > 40000;', check: ['SELECT idStade, prixBillet FROM Stade ORDER BY idStade'], tag: 'update' },
      { t: 'sql', db: 'foot', q: 'Programme un nouveau match : idMatch **18**, au stade **7**, le **2027-03-01**, entre l’équipe **7** (équipe 1) et l’équipe **8** (équipe 2). Les scores et billets ne sont pas encore connus.', sol: "INSERT INTO Matchs (idMatch, idStade, dateMatch, idEquipe1, idEquipe2) VALUES (18, 7, '2027-03-01', 7, 8);", check: ['SELECT * FROM Matchs ORDER BY idMatch'], hints: ['Liste les colonnes que tu remplis : les autres seront NULL.', "La date s’écrit entre apostrophes : '2027-03-01'."], tag: 'insert' },
      { t: 'sql', db: 'foot', q: 'Les matchs non joués sont annulés : supprime tous les matchs dont le **score n’est pas renseigné**.', sol: 'DELETE FROM Matchs WHERE scoreEquipe1 IS NULL;', check: ['SELECT idMatch FROM Matchs ORDER BY idMatch'], hints: ['Teste l’absence de valeur avec `IS NULL` (jamais `= NULL`).'], tag: 'null' },
      { t: 'sql', db: 'loc', q: 'Ajoute le client n°**6** : **Diop Awa**, permis **\'4242\'**, ville **\'Cergy\'** (adresse inconnue).', sol: "INSERT INTO Client (numC, nom, prenom, numPermis, ville) VALUES (6, 'Diop', 'Awa', '4242', 'Cergy');", check: ['SELECT * FROM Client ORDER BY numC'], tag: 'insert' }
    ] }
  ]
},
{
  id: 'select', title: 'SELECT : filtrer et trier', icon: '🔎', cm: 'CM3', hot: true,
  desc: 'SELECT, DISTINCT, WHERE, AND/OR, BETWEEN, IN, LIKE, IS NULL, ORDER BY, LIMIT.',
  lesson: [
    { h: 'La base', b: '', code: "SELECT marque, modele        -- projection : les colonnes voulues\nFROM Voiture                 -- la table\nWHERE couleur = 'blanc'      -- sélection : les lignes voulues\nORDER BY achatA DESC;        -- tri (ASC par défaut)\n\nSELECT * FROM Voiture;             -- toutes les colonnes\nSELECT DISTINCT marque FROM Voiture; -- sans doublons", trap: 'Si l’énoncé demande « les titres », renvoie **seulement** la colonne titre, pas `*` : à l’examen, le résultat est comparé colonne par colonne.' },
    { h: 'Conditions', b: '- Comparaison : `=  <>  !=  <  >  <=  >=`\n- `AND`, `OR`, `NOT` (AND prioritaire → parenthèses !)\n- `BETWEEN 2000 AND 2010` (bornes **incluses**)\n- `IN (\'Paris\', \'Lyon\')`\n- `IS NULL` / `IS NOT NULL`', code: "SELECT marque, modele FROM Voiture WHERE places = 2 AND achatA >= 2010;\nSELECT * FROM Matchs WHERE scoreEquipe1 IS NULL;   -- pas encore joués\nSELECT * FROM Matchs WHERE scoreEquipe1 = scoreEquipe2; -- matchs nuls", trap: '`WHERE col = NULL` ne renvoie **jamais** rien. Toujours `IS NULL`.' },
    { h: 'LIKE', b: '- `%` : 0, 1 ou plusieurs caractères\n- `_` : exactement 1 caractère', code: "WHERE nomEquipe LIKE 'Football%'   -- commence par\nWHERE nomEquipe LIKE '%Club'       -- finit par\nWHERE nomEquipe LIKE '%Lyon%'      -- contient\nWHERE immat LIKE '__AA%'           -- 3e et 4e caractères = AA" },
    { h: 'Trier et limiter', b: '', code: 'SELECT nom, prenom FROM Joueur ORDER BY dateNaissance DESC;  -- du plus jeune au plus vieux\nSELECT nom, prixBillet FROM Stade ORDER BY prixBillet DESC LIMIT 3; -- top 3', b2: 'Ordre des clauses : `SELECT … FROM … WHERE … ORDER BY … LIMIT …`' }
  ],
  fiche: `## Squelette
\`\`\`sql
SELECT [DISTINCT] colonnes
FROM table
WHERE conditions
ORDER BY col [ASC|DESC]
LIMIT n;
\`\`\`
## Opérateurs
= <> != < > <= >= · AND OR NOT · BETWEEN a AND b (inclus) · IN (…) · LIKE · IS [NOT] NULL
## LIKE
% = n caractères · _ = 1 caractère · « commence par X » ⇒ \`LIKE 'X%'\`
## Pièges
- \`= NULL\` ⇒ toujours faux → \`IS NULL\`.
- AND avant OR : \`WHERE a OR b AND c\` = \`a OR (b AND c)\`.
- Pas de \`*\` quand on demande des colonnes précises.
- Matchs non joués : scores \`IS NULL\`. Match nul : \`scoreEquipe1 = scoreEquipe2\`.`,
  levels: [
    { title: 'Projection & WHERE', diff: 1, ex: [
      { t: 'order', q: 'Reconstitue : les marques des voitures blanches', tokens: ['SELECT', 'marque', 'FROM', 'Voiture', 'WHERE', "couleur = 'blanc'"], distract: ['HAVING', 'GROUP BY'], tag: 'select' },
      { t: 'qcm', q: 'Afficher **chaque marque une seule fois** :', opts: ['SELECT DISTINCT marque FROM Voiture;', 'SELECT UNIQUE marque FROM Voiture;', 'SELECT marque FROM Voiture ONCE;', 'SELECT marque FROM DISTINCT Voiture;'], a: 0, optsCode: true, tag: 'distinct' },
      { t: 'qcm', q: 'Les voitures achetées **entre 2000 et 2010 inclus** :', opts: ['WHERE achatA BETWEEN 2000 AND 2010', 'WHERE achatA > 2000 AND achatA < 2010', 'WHERE achatA IN (2000, 2010)', 'WHERE achatA BETWEEN (2000, 2010)'], a: 0, why: { 1: '> et < excluent les bornes 2000 et 2010.', 2: 'IN ne garde que 2000 et 2010 exactement.' }, tag: 'where' },
      { t: 'qcm', q: 'Combien de lignes renvoie la requête ?', code: "SELECT immat FROM Voiture WHERE couleur = 'blanc';", db: 'loc', show: ['SELECT immat, marque, couleur FROM Voiture'], verify: "SELECT COUNT(*) FROM Voiture WHERE couleur = 'blanc'", opts: ['3', '2', '4', '7'], a: 0, tag: 'where' },
      { t: 'tf', q: '`SELECT nom FROM Joueur` et `SELECT * FROM Joueur` renvoient le même nombre de lignes.', a: true, exp: 'La projection choisit les **colonnes**, pas les lignes.', tag: 'select' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom** et la **ville** de tous les stades.', sol: 'SELECT nom, ville FROM Stade;', tag: 'select' },
      { t: 'sql', db: 'loc', q: 'Affiche la **marque** et le **modèle** des voitures à **2 places** achetées **à partir de 2010**.', sol: 'SELECT marque, modele FROM Voiture WHERE places = 2 AND achatA >= 2010;', tag: 'where' },
      { t: 'sql', db: 'loc', q: 'Affiche les **marques** de voitures, **sans doublon**.', sol: 'SELECT DISTINCT marque FROM Voiture;', tag: 'distinct' }
    ] },
    { title: 'LIKE, IN, NULL, tri', diff: 2, ex: [
      { t: 'qcm', q: 'Les équipes dont le nom **commence** par « Football » :', opts: ["WHERE nomEquipe LIKE 'Football%'", "WHERE nomEquipe LIKE '%Football'", "WHERE nomEquipe = 'Football%'", "WHERE nomEquipe LIKE 'Football_'"], a: 0, why: { 1: 'Ça, c’est « finit par Football ».', 2: 'Avec =, le % est un caractère comme un autre.', 3: '_ = un seul caractère après « Football ».' }, tag: 'like' },
      { t: 'qcm', q: 'Les matchs **pas encore joués** (scores non renseignés) :', opts: ['WHERE scoreEquipe1 IS NULL', 'WHERE scoreEquipe1 = NULL', 'WHERE scoreEquipe1 = 0', "WHERE scoreEquipe1 = ''"], a: 0, why: { 1: '= NULL est toujours faux : 0 ligne.', 2: '0, c’est un vrai score (0 but).' }, tag: 'null' },
      { t: 'fill', q: 'Joueurs du plus jeune au plus âgé.', code: 'SELECT nom, prenom FROM Joueur\n___ dateNaissance ___;', opts: ['ORDER BY', 'DESC', 'ASC', 'GROUP BY', 'SORT BY'], a: ['ORDER BY', 'DESC'], exp: 'Plus jeune = date de naissance la plus **récente** = la plus grande ⇒ DESC.', tag: 'order' },
      { t: 'qcm', q: 'Quels stades renvoie `WHERE ville IN (\'Paris\', \'Lyon\')` ?', opts: ['Ceux de Paris ou de Lyon', 'Ceux de Paris et de Lyon à la fois', 'Ceux dont la ville contient Paris ou Lyon', 'Aucun'], a: 0, tag: 'where' },
      { t: 'qcm', q: 'Combien de lignes ?', code: "SELECT nomEquipe FROM Equipe WHERE nomEquipe LIKE '%Football Club%';", db: 'foot', show: ['SELECT idEquipe, nomEquipe FROM Equipe'], verify: "SELECT COUNT(*) FROM Equipe WHERE nomEquipe LIKE '%Football Club%'", opts: ['2', '4', '3', '0'], a: 1, exp: '`%…%` = « contient », n’importe où : au début (Football Club de Nantes, Football Club Créteil) comme à la fin (Cergy-Pontoise…, Red Star…). Total : 4.', tag: 'like' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom** des équipes qui **n’ont pas de site web** renseigné.', sol: 'SELECT nomEquipe FROM Equipe WHERE siteWeb IS NULL;', tag: 'null' },
      { t: 'sql', db: 'foot', q: 'Affiche **nom, prénom, date de naissance** des joueurs nés **à partir du 1er janvier 2000**, du **plus jeune au plus âgé**.', sol: "SELECT nom, prenom, dateNaissance FROM Joueur WHERE dateNaissance >= '2000-01-01' ORDER BY dateNaissance DESC;", ordered: true, hints: ["Les dates se comparent comme des textes 'AAAA-MM-JJ' : `>= '2000-01-01'`.", 'Plus jeune d’abord = date la plus grande d’abord ⇒ `DESC`.'], tag: 'order' },
      { t: 'sql', db: 'foot', q: 'Affiche **tout** sur les stades situés à **Paris, Lyon ou Marseille**.', sol: "SELECT * FROM Stade WHERE ville IN ('Paris', 'Lyon', 'Marseille');", tag: 'where' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom** et le **prix du billet** des **3 stades les plus chers**, du plus cher au moins cher.', sol: 'SELECT nom, prixBillet FROM Stade ORDER BY prixBillet DESC LIMIT 3;', ordered: true, hints: ['Trie par prix décroissant puis garde 3 lignes : `LIMIT 3`.'], tag: 'limit' }
    ] },
    { title: 'Pièges classiques', diff: 3, ex: [
      { t: 'qcm', q: 'Que renvoie cette requête ?', code: "SELECT * FROM Voiture\nWHERE marque = 'Renault' OR marque = 'Fiat' AND couleur = 'blanc';", opts: ['Toutes les Renault + les Fiat blanches', 'Seulement les Renault et Fiat blanches', 'Rien', 'Une erreur'], a: 0, exp: 'AND est prioritaire : `Renault OR (Fiat AND blanc)`. Pour « Renault ou Fiat, blanches » : `(marque = \'Renault\' OR marque = \'Fiat\') AND couleur = \'blanc\'`.', tag: 'where' },
      { t: 'qcm', q: 'Quelles immatriculations correspondent à `LIKE \'__AA%\'` ?', opts: ['56AA46', 'AA5646', '5AA646', 'AA'], a: 0, exp: '`_` = exactement 1 caractère : deux caractères quelconques puis « AA ».', tag: 'like' },
      { t: 'qcm', q: 'Combien de lignes renvoie la requête ?', code: 'SELECT idMatch FROM Matchs WHERE scoreEquipe1 = scoreEquipe2;', db: 'foot', show: ['SELECT idMatch, scoreEquipe1, scoreEquipe2 FROM Matchs'], verify: 'SELECT COUNT(*) FROM Matchs WHERE scoreEquipe1 = scoreEquipe2', opts: ['5', '8', '0', '3'], a: 0, exp: 'Les matchs 15, 16, 17 (NULL = NULL) ne sont **pas** comptés : comparer avec NULL donne « inconnu », jamais vrai.', tag: 'null' },
      { t: 'tf', q: '`SELECT … ORDER BY prix DESC WHERE ville = \'Paris\';` est valide.', a: false, exp: 'ORDER BY vient **après** WHERE.', tag: 'ordre-clauses' },
      { t: 'sql', db: 'loc', q: 'Affiche **immat, marque, couleur** des voitures **Renault ou Fiat** qui sont **blanches**.', sol: "SELECT immat, marque, couleur FROM Voiture WHERE (marque = 'Renault' OR marque = 'Fiat') AND couleur = 'blanc';", hints: ['Attention à la priorité AND/OR : mets des parenthèses autour du OR.'], tag: 'where' },
      { t: 'sql', db: 'loc', q: 'Affiche **nom et prénom** des clients dont le **prénom commence par « Jean »** (Jean, Jeanne, Jean-Paul…).', sol: "SELECT nom, prenom FROM Client WHERE prenom LIKE 'Jean%';", tag: 'like' }
    ] }
  ]
}
]);

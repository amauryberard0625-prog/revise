// SQL avancé (CM3 fin + CM4) : agrégats, GROUP BY/HAVING, jointures, sous-requêtes, ensemblistes
Revise.chapters('bdd', [
{
  id: 'agregats', title: 'Agrégats, GROUP BY & HAVING', icon: '📊', cm: 'CM3-4', hot: true,
  desc: 'COUNT, SUM, AVG, MIN, MAX, GROUP_CONCAT, regroupements et filtres sur groupes.',
  lesson: [
    { h: 'Les 5 fonctions', b: 'Elles calculent **une seule valeur** à partir de plusieurs lignes :\n- `COUNT(*)` : nombre de lignes (doublons et NULL compris)\n- `COUNT(col)` : lignes où col **n’est pas NULL**\n- `SUM(col)`, `AVG(col)` : numériques uniquement\n- `MIN(col)`, `MAX(col)`\n- bonus MySQL : `GROUP_CONCAT(col)` (liste les valeurs du groupe)', code: 'SELECT COUNT(*) FROM Joueur;            -- 22\nSELECT COUNT(idEquipe) FROM Joueur;     -- 21 (un joueur sans équipe)\nSELECT MAX(prixBillet) FROM Stade;      -- le prix le plus cher' },
    { h: 'GROUP BY', b: 'Regroupe les lignes qui ont la même valeur, et calcule l’agrégat **par groupe**.', code: 'SELECT idStade, COUNT(*) AS nbMatchs\nFROM Matchs\nGROUP BY idStade;', trap: '**Règle d’or** : toute colonne du SELECT qui n’est pas dans un agrégat doit être dans le GROUP BY. `SELECT idEquipe, nom, COUNT(*) … GROUP BY idEquipe` ✗ (MySQL refuse en mode ONLY_FULL_GROUP_BY).' },
    { h: 'HAVING', b: '- `WHERE` filtre les **lignes avant** le regroupement (pas d’agrégat dedans)\n- `HAVING` filtre les **groupes après** (agrégats autorisés)', code: 'SELECT idEquipe, GROUP_CONCAT(idJoueur)\nFROM Joueur\nGROUP BY idEquipe\nHAVING COUNT(*) > 3;', b2: 'Ordre : `SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT …`' }
  ],
  fiche: `## Fonctions
COUNT(*) · COUNT(col) (sans NULL) · SUM · AVG · MIN · MAX · GROUP_CONCAT
## Regroupement
\`\`\`sql
SELECT idEquipe, COUNT(*) AS nb
FROM Joueur
WHERE idEquipe IS NOT NULL      -- filtre les lignes
GROUP BY idEquipe
HAVING COUNT(*) > 3             -- filtre les groupes
ORDER BY nb DESC;
\`\`\`
## Pièges
- Agrégat dans le WHERE ✗ → HAVING ou sous-requête.
- Colonne non agrégée absente du GROUP BY ✗.
- COUNT(*) compte aussi les lignes « vides » d’un LEFT JOIN → utiliser COUNT(colonneDeDroite).
- SUM/AVG/COUNT(col) ignorent les NULL.`,
  levels: [
    { title: 'Les fonctions', diff: 1, ex: [
      { t: 'match', q: 'Associe chaque fonction à ce qu’elle calcule', pairs: [['COUNT(*)', 'Nombre de lignes'], ['SUM(col)', 'Somme'], ['AVG(col)', 'Moyenne'], ['MAX(col)', 'Plus grande valeur']], tag: 'agregats' },
      { t: 'qcm', q: 'Que renvoie `SELECT COUNT(idEquipe) FROM Joueur;` ?', db: 'foot', show: ['SELECT idJoueur, idEquipe, nom FROM Joueur WHERE idJoueur >= 19'], verify: 'SELECT COUNT(idEquipe) FROM Joueur', opts: ['21', '22', '8', '7'], a: 0, exp: '22 joueurs, mais Mercier n’a pas d’équipe (NULL) : COUNT(col) ignore les NULL. `COUNT(*)` donnerait 22.', tag: 'agregats' },
      { t: 'tf', q: '`SUM(nom)` permet d’additionner des noms.', a: false, exp: 'SUM et AVG ne fonctionnent que sur des valeurs numériques.', tag: 'agregats' },
      { t: 'qcm', q: 'Le prix du billet le plus cher :', opts: ['SELECT MAX(prixBillet) FROM Stade;', 'SELECT prixBillet FROM Stade WHERE MAX;', 'SELECT TOP(prixBillet) FROM Stade;', 'SELECT prixBillet FROM Stade ORDER BY prixBillet;'], a: 0, optsCode: true, tag: 'agregats' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nombre total de joueurs**.', sol: 'SELECT COUNT(*) FROM Joueur;', tag: 'agregats' },
      { t: 'sql', db: 'loc', q: 'Affiche le **salaire moyen** des employés (table Employes).', sol: 'SELECT AVG(Salaire) FROM Employes;', tag: 'agregats' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nombre total de billets vendus**, tous matchs confondus.', sol: 'SELECT SUM(nbBilletsVendus) FROM Matchs;', tag: 'agregats' }
    ] },
    { title: 'GROUP BY', diff: 2, ex: [
      { t: 'qcm', q: 'Pourquoi MySQL refuse-t-il cette requête (mode par défaut) ?', code: 'SELECT idEquipe, nom, COUNT(*)\nFROM Joueur\nGROUP BY idEquipe;', opts: ['`nom` n’est ni agrégé ni dans le GROUP BY', 'COUNT(*) est interdit avec GROUP BY', 'Il manque un WHERE', 'idEquipe doit être en dernier'], a: 0, exp: 'Un groupe = une équipe = plusieurs noms : lequel afficher ? D’où la règle.', tag: 'group' },
      { t: 'order', q: 'Reconstitue : nombre de matchs par stade', tokens: ['SELECT', 'idStade, COUNT(*)', 'FROM', 'Matchs', 'GROUP BY', 'idStade'], distract: ['HAVING', 'ORDER'], tag: 'group' },
      { t: 'qcm', q: 'Combien de lignes renvoie cette requête ?', code: 'SELECT idStade, COUNT(*) FROM Matchs GROUP BY idStade;', db: 'foot', show: ['SELECT idMatch, idStade FROM Matchs'], verify: 'SELECT COUNT(DISTINCT idStade) FROM Matchs', opts: ['6', '17', '8', '1'], a: 0, exp: 'Une ligne par stade **présent** dans Matchs : les stades 7 et 8 n’y sont pas.', tag: 'group' },
      { t: 'sql', db: 'foot', q: 'Pour chaque stade (**idStade**), affiche le **nombre de matchs** qui s’y jouent.', sol: 'SELECT idStade, COUNT(*) FROM Matchs GROUP BY idStade;', tag: 'group' },
      { t: 'sql', db: 'foot', q: 'Pour chaque équipe (**idEquipe**), affiche le **nombre de joueurs**. Ignore les joueurs sans équipe.', sol: 'SELECT idEquipe, COUNT(*) FROM Joueur WHERE idEquipe IS NOT NULL GROUP BY idEquipe;', hints: ['Sans filtre, les joueurs sans équipe forment un groupe « NULL ».'], tag: 'group' },
      { t: 'sql', db: 'foot', q: 'Pour chaque stade (**idStade**), affiche le **total des billets vendus**, du plus grand total au plus petit.', sol: 'SELECT idStade, SUM(nbBilletsVendus) AS total FROM Matchs GROUP BY idStade ORDER BY total DESC;', ordered: true, tag: 'group' },
      { t: 'sql', db: 'foot', q: 'Pour chaque équipe recevant à domicile (**idEquipe1**), affiche la **moyenne des buts marqués à domicile** (scoreEquipe1).', sol: 'SELECT idEquipe1, AVG(scoreEquipe1) FROM Matchs GROUP BY idEquipe1;', tag: 'group' }
    ] },
    { title: 'HAVING', diff: 3, ex: [
      { t: 'qcm', q: 'Quelle clause pour garder les équipes de **plus de 3 joueurs** ?', opts: ['HAVING COUNT(*) > 3', 'WHERE COUNT(*) > 3', 'GROUP BY COUNT(*) > 3', 'ORDER BY COUNT(*) > 3'], a: 0, why: { 1: 'Interdit : WHERE agit avant le regroupement, l’agrégat n’existe pas encore.' }, tag: 'having' },
      { t: 'order', q: 'Remets les clauses dans le bon ordre', tokens: ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY'], tag: 'ordre-clauses' },
      { t: 'fill', q: 'Les stades ayant accueilli au moins 3 matchs.', code: 'SELECT idStade, COUNT(*)\nFROM Matchs\n___ idStade\n___ COUNT(*) >= 3;', opts: ['GROUP BY', 'HAVING', 'WHERE', 'ORDER BY'], a: ['GROUP BY', 'HAVING'], tag: 'having' },
      { t: 'tf', q: 'On peut utiliser WHERE et HAVING dans la même requête.', a: true, exp: 'WHERE filtre d’abord les lignes, puis HAVING filtre les groupes.', tag: 'having' },
      { t: 'sql', db: 'foot', q: 'Affiche l’**idEquipe** des équipes qui ont **plus de 3 joueurs**.', sol: 'SELECT idEquipe FROM Joueur GROUP BY idEquipe HAVING COUNT(*) > 3;', tag: 'having' },
      { t: 'sql', db: 'foot', q: 'Affiche **idStade** et **nombre de matchs** des stades ayant accueilli **au moins 3 matchs**.', sol: 'SELECT idStade, COUNT(*) FROM Matchs GROUP BY idStade HAVING COUNT(*) >= 3;', tag: 'having' },
      { t: 'sql', db: 'loc', q: 'Affiche les **âges** partagés par **plusieurs employés**, avec le nombre d’employés de cet âge.', sol: 'SELECT Age, COUNT(*) FROM Employes GROUP BY Age HAVING COUNT(*) > 1;', tag: 'having' },
      { t: 'sql', db: 'foot', q: 'Parmi les matchs **déjà joués**, affiche pour chaque stade (**idStade**) la **moyenne de billets vendus**, seulement si elle **dépasse 40 000**.', sol: 'SELECT idStade, AVG(nbBilletsVendus) FROM Matchs WHERE scoreEquipe1 IS NOT NULL GROUP BY idStade HAVING AVG(nbBilletsVendus) > 40000;', hints: ['Filtre les matchs joués avec WHERE, puis le groupe avec HAVING.'], tag: 'having' }
    ] }
  ]
},
{
  id: 'jointures', title: 'Les jointures', icon: '🔗', cm: 'CM4', hot: true,
  desc: 'Jointure implicite/explicite, INNER, LEFT/RIGHT, CROSS, SELF, NATURAL, USING.',
  lesson: [
    { h: 'Relier deux tables', b: 'On relie la **clé étrangère** à la **clé primaire** correspondante.', code: "-- SQL1 : implicite\nSELECT J.nom, E.nomEquipe\nFROM Joueur J, Equipe E\nWHERE J.idEquipe = E.idEquipe;\n\n-- SQL2 : explicite (à privilégier)\nSELECT J.nom, E.nomEquipe\nFROM Joueur J\nJOIN Equipe E ON J.idEquipe = E.idEquipe\nWHERE E.nomEquipe = 'Paris SG';", trap: 'Sans condition de jointure ⇒ **produit cartésien** : 22 joueurs × 8 équipes = 176 lignes absurdes.' },
    { h: 'INNER vs LEFT', b: '- `JOIN` / `INNER JOIN` : seulement les lignes qui ont une correspondance\n- `LEFT JOIN` : **toutes** les lignes de gauche, NULL à droite si pas de correspondance\n- `RIGHT JOIN` : l’inverse\n- `CROSS JOIN` : produit cartésien volontaire', code: '-- les stades qui n’ont accueilli aucun match\nSELECT S.nom\nFROM Stade S\nLEFT JOIN Matchs M ON S.idStade = M.idStade\nWHERE M.idMatch IS NULL;' },
    { h: 'Deux clés vers la même table', b: 'Dans `Matchs`, `idEquipe1` **et** `idEquipe2` pointent vers `Equipe`.\n- « les matchs d’une équipe » : `ON E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2`\n- « les deux noms d’équipes » : joindre `Equipe` **deux fois** avec deux alias', code: 'SELECT M.dateMatch, E1.nomEquipe, E2.nomEquipe\nFROM Matchs M\nJOIN Equipe E1 ON M.idEquipe1 = E1.idEquipe\nJOIN Equipe E2 ON M.idEquipe2 = E2.idEquipe;' },
    { h: 'SELF, NATURAL, USING', b: '- **SELF JOIN** : la table avec elle-même (2 alias obligatoires)\n- `NATURAL JOIN` : sur **toutes** les colonnes de même nom (attention, pas forcément les clés !)\n- `JOIN … USING (idEquipe)` : sur la colonne nommée', code: '-- paires de matchs dans le même stade (cours)\nSELECT M1.idMatch, M2.idMatch\nFROM Matchs M1 JOIN Matchs M2\n  ON M1.idStade = M2.idStade AND M1.idMatch < M2.idMatch;' }
  ],
  fiche: `## Syntaxe
\`\`\`sql
SELECT …
FROM A
[INNER | LEFT | RIGHT] JOIN B ON A.fk = B.pk
WHERE …;
\`\`\`
Implicite : \`FROM A, B WHERE A.fk = B.pk\`.
## Types
INNER (correspondances) · LEFT (tout A) · RIGHT (tout B) · CROSS (produit cartésien) · SELF (table avec elle-même) · NATURAL (colonnes de même nom) · USING (colonne nommée)
## Recettes
- « … qui n’ont aucun … » : \`LEFT JOIN … WHERE B.pk IS NULL\`.
- Compter avec LEFT JOIN : \`COUNT(B.pk)\` (0 si aucun), pas \`COUNT(*)\`.
- Matchs d’une équipe : \`ON E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2\`.
- Deux noms d’équipes : joindre Equipe deux fois (E1, E2).
- Doublons après jointure ? ⇒ \`DISTINCT\`.`,
  levels: [
    { title: 'Jointure simple', diff: 1, ex: [
      { t: 'qcm', q: '`SELECT * FROM Joueur, Equipe;` (22 joueurs, 8 équipes) renvoie…', opts: ['176 lignes (produit cartésien)', '22 lignes', '8 lignes', 'Une erreur'], a: 0, tag: 'jointure' },
      { t: 'qcm', q: 'Bonne condition pour relier Joueur et Equipe :', opts: ['J.idEquipe = E.idEquipe', 'J.idJoueur = E.idEquipe', 'J.nom = E.nomEquipe', 'J.idEquipe = E.idJoueur'], a: 0, exp: 'Clé étrangère Joueur.idEquipe = clé primaire Equipe.idEquipe.', tag: 'jointure' },
      { t: 'order', q: 'Reconstitue : les joueurs avec le nom de leur équipe', tokens: ['SELECT', 'J.nom, E.nomEquipe', 'FROM', 'Joueur J', 'JOIN', 'Equipe E', 'ON', 'J.idEquipe = E.idEquipe'], distract: ['WHERE', 'GROUP BY'], tag: 'jointure' },
      { t: 'tf', q: 'Une jointure implicite (`FROM A, B WHERE …`) et un `INNER JOIN … ON` donnent le même résultat.', a: true, tag: 'jointure' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom** et le **prénom** des joueurs de l’équipe **« Paris SG »**.', sol: "SELECT J.nom, J.prenom FROM Joueur J JOIN Equipe E ON J.idEquipe = E.idEquipe WHERE E.nomEquipe = 'Paris SG';", hints: ['Relie Joueur et Equipe sur idEquipe, puis filtre sur nomEquipe.'], tag: 'jointure' },
      { t: 'sql', db: 'foot', q: 'Pour chaque match, affiche **idMatch**, **dateMatch** et le **nom du stade**.', sol: 'SELECT M.idMatch, M.dateMatch, S.nom FROM Matchs M JOIN Stade S ON M.idStade = S.idStade;', hints: ['`nom` est ambigu ? Non : il n’existe que dans Stade ici. Mais préfixe quand même : S.nom.'], tag: 'jointure' },
      { t: 'sql', db: 'loc', q: 'Affiche l’**immatriculation**, la **marque** de chaque voiture et le **nom** de son propriétaire.', sol: 'SELECT V.immat, V.marque, P.nom FROM Voiture V JOIN Proprietaire P ON V.numP = P.numP;', tag: 'jointure' }
    ] },
    { title: 'Jointures externes', diff: 2, ex: [
      { t: 'qcm', q: 'Combien de lignes renvoie la requête ?', code: 'SELECT J.nom, E.nomEquipe\nFROM Joueur J LEFT JOIN Equipe E ON J.idEquipe = E.idEquipe;', db: 'foot', show: ['SELECT COUNT(*) AS nbJoueurs, COUNT(idEquipe) AS avecEquipe FROM Joueur'], verify: 'SELECT COUNT(*) FROM Joueur J LEFT JOIN Equipe E ON J.idEquipe = E.idEquipe', opts: ['22', '21', '8', '176'], a: 0, exp: 'LEFT JOIN garde **tous** les joueurs, même Mercier (sans équipe) avec nomEquipe = NULL. Un JOIN simple en donnerait 21.', tag: 'left' },
      { t: 'qcm', q: 'Les **stades sans aucun match** :', opts: ['FROM Stade S LEFT JOIN Matchs M ON S.idStade = M.idStade WHERE M.idMatch IS NULL', 'FROM Stade S JOIN Matchs M ON S.idStade = M.idStade WHERE M.idMatch IS NULL', 'FROM Stade S JOIN Matchs M ON S.idStade <> M.idStade', 'FROM Stade S WHERE idMatch IS NULL'], a: 0, why: { 1: 'Un JOIN simple ne garde que les stades AVEC match : jamais de NULL.', 2: '<> produit presque un produit cartésien.' }, tag: 'left' },
      { t: 'tf', q: '`NATURAL JOIN` repère automatiquement les clés étrangères.', a: false, exp: 'Il joint sur **toutes les colonnes de même nom**. Ex : Stade et Equipe ont toutes deux `ville` : NATURAL JOIN les joindrait sur la ville !', tag: 'natural' },
      { t: 'qcm', q: 'Nombre de joueurs par équipe, **y compris les équipes sans joueur** (affichées avec 0) :', opts: ['SELECT E.nomEquipe, COUNT(J.idJoueur) FROM Equipe E LEFT JOIN Joueur J ON E.idEquipe = J.idEquipe GROUP BY E.idEquipe, E.nomEquipe;', 'SELECT E.nomEquipe, COUNT(*) FROM Equipe E LEFT JOIN Joueur J ON E.idEquipe = J.idEquipe GROUP BY E.idEquipe, E.nomEquipe;', 'SELECT E.nomEquipe, COUNT(J.idJoueur) FROM Equipe E JOIN Joueur J ON E.idEquipe = J.idEquipe GROUP BY E.idEquipe, E.nomEquipe;'], a: 0, optsCode: true, why: { 1: 'COUNT(*) compte la ligne « vide » du LEFT JOIN : 1 au lieu de 0.', 2: 'JOIN simple : les équipes sans joueur disparaissent.' }, tag: 'left' },
      { t: 'sql', db: 'foot', q: 'Affiche **nom et prénom de tous les joueurs** avec le **nom de leur équipe**, y compris les joueurs **sans équipe**.', sol: 'SELECT J.nom, J.prenom, E.nomEquipe FROM Joueur J LEFT JOIN Equipe E ON J.idEquipe = E.idEquipe;', tag: 'left' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom des stades** qui n’ont accueilli **aucun match**.', sol: 'SELECT S.nom FROM Stade S LEFT JOIN Matchs M ON S.idStade = M.idStade WHERE M.idMatch IS NULL;', tag: 'left' },
      { t: 'sql', db: 'foot', q: 'Pour **chaque équipe** (nomEquipe), affiche son **nombre de joueurs**, en affichant **0** pour les équipes sans joueur.', sol: 'SELECT E.nomEquipe, COUNT(J.idJoueur) FROM Equipe E LEFT JOIN Joueur J ON E.idEquipe = J.idEquipe GROUP BY E.idEquipe, E.nomEquipe;', hints: ['LEFT JOIN depuis Equipe.', 'COUNT(J.idJoueur) et non COUNT(*) pour obtenir 0.'], tag: 'left' },
      { t: 'sql', db: 'foot', q: 'Pour chaque stade ayant accueilli des matchs, affiche le **nom du stade** et le **total de billets vendus**.', sol: 'SELECT S.nom, SUM(M.nbBilletsVendus) FROM Stade S JOIN Matchs M ON S.idStade = M.idStade GROUP BY S.idStade, S.nom;', tag: 'group' }
    ] },
    { title: 'Jointures multiples & SELF', diff: 3, ex: [
      { t: 'qcm', q: 'Pour afficher les **noms des deux équipes** d’un match, il faut…', opts: ['Joindre Equipe deux fois avec deux alias (E1, E2)', 'Une seule jointure avec OR', 'Un NATURAL JOIN', 'Un GROUP BY idEquipe'], a: 0, why: { 1: 'Le OR donnerait 2 lignes par match (une par équipe), pas les deux noms côte à côte.' }, tag: 'join-or' },
      { t: 'qcm', q: 'Les matchs joués par l’équipe 6 (à domicile **ou** à l’extérieur) :', opts: ['WHERE idEquipe1 = 6 OR idEquipe2 = 6', 'WHERE idEquipe1 = 6 AND idEquipe2 = 6', 'WHERE idEquipe = 6', 'WHERE idEquipe1 = 6'], a: 0, tag: 'join-or' },
      { t: 'qcm', q: 'Dans le SELF JOIN du cours, à quoi sert `M1.idMatch < M2.idMatch` ?', code: 'SELECT * FROM Matchs M1 JOIN Matchs M2\nON M1.idStade = M2.idStade AND M1.idMatch < M2.idMatch;', opts: ['Éviter d’apparier un match avec lui-même et les paires en double', 'Trier les matchs', 'Accélérer la requête', 'Rien, c’est facultatif'], a: 0, tag: 'self' },
      { t: 'sql', db: 'foot', q: 'Pour chaque match **déjà joué**, affiche **dateMatch**, le **nom de l’équipe 1**, le **nom de l’équipe 2**, **scoreEquipe1** et **scoreEquipe2**.', sol: 'SELECT M.dateMatch, E1.nomEquipe, E2.nomEquipe, M.scoreEquipe1, M.scoreEquipe2 FROM Matchs M JOIN Equipe E1 ON M.idEquipe1 = E1.idEquipe JOIN Equipe E2 ON M.idEquipe2 = E2.idEquipe WHERE M.scoreEquipe1 IS NOT NULL;', hints: ['Deux jointures sur Equipe : `JOIN Equipe E1 ON M.idEquipe1 = E1.idEquipe JOIN Equipe E2 ON …`'], tag: 'join-or' },
      { t: 'sql', db: 'foot', q: 'Affiche les **paires de matchs** (idMatch du 1er, idMatch du 2e) joués dans le **même stade**, sans doublon ni match apparié avec lui-même.', sol: 'SELECT M1.idMatch, M2.idMatch FROM Matchs M1 JOIN Matchs M2 ON M1.idStade = M2.idStade AND M1.idMatch < M2.idMatch;', tag: 'self' },
      { t: 'sql', db: 'foot', q: 'Pour chaque équipe ayant au moins un match programmé, affiche **nomEquipe** et son **nombre de matchs** (à domicile ou à l’extérieur, joués ou à venir).', sol: 'SELECT E.nomEquipe, COUNT(*) FROM Equipe E JOIN Matchs M ON E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2 GROUP BY E.idEquipe, E.nomEquipe;', hints: ['C’est la vue nombreMatchs du cours : `ON E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2`.'], tag: 'join-or' },
      { t: 'sql', db: 'loc', q: 'Affiche **nom du client**, **marque** de la voiture et **date** de chaque location.', sol: 'SELECT C.nom, V.marque, L.dateLoc FROM Location L JOIN Client C ON L.numC = C.numC JOIN Voiture V ON L.immat = V.immat;', tag: 'jointure' }
    ] }
  ]
},
{
  id: 'sousreq', title: 'Sous-requêtes & ensembles', icon: '🪆', cm: 'CM4', hot: true,
  desc: 'Sous-requêtes (WHERE, FROM), IN/NOT IN, EXISTS, ANY/ALL, UNION/INTERSECT/EXCEPT.',
  lesson: [
    { h: 'Comparer à un agrégat', b: '« Le stade avec le billet **le plus cher** » : on ne peut pas mettre MAX dans le WHERE… on le calcule dans une sous-requête.', code: 'SELECT nom\nFROM Stade\nWHERE prixBillet = (SELECT MAX(prixBillet) FROM Stade);', trap: '`WHERE prixBillet = MAX(prixBillet)` ✗ (agrégat dans le WHERE). Et `SELECT nom, MAX(prixBillet) FROM Stade` ✗ : le nom affiché n’est pas forcément celui du max !' },
    { h: 'IN, EXISTS', b: '', code: "-- IN : comme une jointure\nSELECT nom FROM Joueur\nWHERE idEquipe IN (SELECT idEquipe FROM Equipe WHERE nomEquipe = 'Paris SG');\n\n-- NOT EXISTS : équipes qui n’ont jamais joué (sous-requête corrélée)\nSELECT idEquipe FROM Equipe E\nWHERE NOT EXISTS (SELECT * FROM Matchs M\n                  WHERE E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2);", trap: '`NOT IN (sous-requête)` : si la sous-requête renvoie un **NULL**, le résultat est **vide** ! Ajoute `WHERE col IS NOT NULL` dans la sous-requête, ou utilise NOT EXISTS.' },
    { h: 'ANY / ALL', b: '- `> ALL (…)` : plus grand que **toutes** les valeurs (≈ > MAX)\n- `> ANY (…)` : plus grand qu’**au moins une** (≈ > MIN)\n- `= ANY (…)` ⇔ `IN (…)`', code: 'SELECT nom FROM Stade\nWHERE prixBillet > ALL (SELECT prixBillet FROM Stade WHERE nbPlaces < 20000);' },
    { h: 'Table dérivée & ensembles', b: 'Une sous-requête dans le **FROM** crée une table temporaire (donne-lui un alias).', code: "SELECT AVG(nb) FROM (\n  SELECT COUNT(*) AS nb FROM Joueur\n  WHERE idEquipe IS NOT NULL GROUP BY idEquipe\n) T;\n\nSELECT idEquipe1 FROM Matchs\nUNION            -- INTERSECT, EXCEPT\nSELECT idEquipe2 FROM Matchs;", b2: 'Les deux SELECT : **même nombre de colonnes**, types compatibles. Doublons éliminés (sauf `UNION ALL`). MySQL n’a pas `MINUS`.' }
  ],
  fiche: `## Sous-requête scalaire
\`\`\`sql
WHERE prixBillet = (SELECT MAX(prixBillet) FROM Stade)
WHERE prixBillet > (SELECT AVG(prixBillet) FROM Stade)
\`\`\`
## Listes
\`col IN (SELECT …)\` · \`col NOT IN (SELECT … WHERE col IS NOT NULL)\`
## Existence (corrélée)
\`\`\`sql
WHERE NOT EXISTS (SELECT * FROM Matchs M WHERE M.idEquipe1 = E.idEquipe OR M.idEquipe2 = E.idEquipe)
\`\`\`
## ANY / ALL
> ALL ≈ > MAX · > ANY ≈ > MIN · = ANY ⇔ IN
## Ensembles
UNION · INTERSECT · EXCEPT (MINUS absent de MySQL) — même nb de colonnes, doublons supprimés sauf ALL.
## Table dérivée
\`SELECT AVG(nb) FROM (SELECT COUNT(*) AS nb FROM … GROUP BY …) T\` — alias obligatoire.`,
  levels: [
    { title: 'Sous-requête et agrégat', diff: 1, ex: [
      { t: 'qcm', q: 'Pourquoi cette requête est-elle refusée ?', code: 'SELECT nom FROM Stade WHERE prixBillet = MAX(prixBillet);', opts: ['Agrégat interdit dans le WHERE', 'Il manque GROUP BY nom', 'MAX ne marche pas sur FLOAT', 'Il faut écrire MAXIMUM'], a: 0, tag: 'sousreq' },
      { t: 'fill', q: 'Le nom du stade avec le billet le plus cher.', code: 'SELECT nom FROM Stade\nWHERE prixBillet = (___ ___ FROM Stade);', opts: ['SELECT', 'MAX(prixBillet)', 'COUNT(prixBillet)', 'HAVING', 'prixBillet'], a: ['SELECT', 'MAX(prixBillet)'], tag: 'sousreq' },
      { t: 'tf', q: '`SELECT nom, MAX(prixBillet) FROM Stade;` garantit d’afficher le nom du stade le plus cher.', a: false, exp: 'Le nom affiché est pris sur une ligne quelconque (et MySQL strict refuse la requête). Utilise une sous-requête.', tag: 'sousreq' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom** et la **ville** des stades dont le prix du billet est **supérieur à la moyenne** des prix.', sol: 'SELECT nom, ville FROM Stade WHERE prixBillet > (SELECT AVG(prixBillet) FROM Stade);', tag: 'sousreq' },
      { t: 'sql', db: 'foot', q: 'Affiche **nom** et **prénom** du (des) joueur(s) le(s) **plus âgé(s)**.', sol: 'SELECT nom, prenom FROM Joueur WHERE dateNaissance = (SELECT MIN(dateNaissance) FROM Joueur);', hints: ['Le plus âgé a la date de naissance la plus **petite** (MIN).'], tag: 'sousreq' },
      { t: 'sql', db: 'foot', q: 'Avec une sous-requête **IN**, affiche le **nom** des joueurs des équipes de **Lyon** ou de **Marseille** (ville de l’équipe).', sol: "SELECT nom FROM Joueur WHERE idEquipe IN (SELECT idEquipe FROM Equipe WHERE ville IN ('Lyon', 'Marseille'));", tag: 'in' }
    ] },
    { title: 'EXISTS, NOT IN, ANY/ALL', diff: 2, ex: [
      { t: 'qcm', q: 'Que renvoie cette requête ? (Le joueur Mercier a `idEquipe = NULL`.)', code: 'SELECT nomEquipe FROM Equipe\nWHERE idEquipe NOT IN (SELECT idEquipe FROM Joueur);', db: 'foot', verify: 'SELECT COUNT(*) FROM Equipe WHERE idEquipe NOT IN (SELECT idEquipe FROM Joueur)', opts: ['0', '1', '8', '2'], a: 0, exp: 'Le piège du NULL : « x NOT IN (…, NULL) » n’est jamais vrai. Il faut `SELECT idEquipe FROM Joueur WHERE idEquipe IS NOT NULL` ou NOT EXISTS → Football Club Créteil.', tag: 'in' },
      { t: 'qcm', q: '`prixBillet > ALL (SELECT prixBillet FROM Stade WHERE ville = \'Lyon\')` équivaut à…', opts: ['prixBillet > (SELECT MAX(prixBillet) … )', 'prixBillet > (SELECT MIN(prixBillet) … )', 'prixBillet IN (…)', 'prixBillet <> (…)'], a: 0, tag: 'anyall' },
      { t: 'qcm', q: 'Quelle équipe renvoie la requête NOT EXISTS du cours (équipes n’ayant jamais joué) ?', db: 'foot', verify: 'SELECT nomEquipe FROM Equipe E WHERE NOT EXISTS (SELECT * FROM Matchs M WHERE E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2)', show: ['SELECT idMatch, idEquipe1, idEquipe2 FROM Matchs'], opts: ['Football Club de Nantes', 'Football Club Créteil', 'Paris SG', 'Aucune'], a: 0, tag: 'exists' },
      { t: 'tf', q: 'Dans une sous-requête corrélée, la sous-requête utilise une colonne de la requête principale.', a: true, tag: 'exists' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom des équipes** qui n’ont **jamais joué** de match (ni à domicile, ni à l’extérieur).', sol: 'SELECT nomEquipe FROM Equipe E WHERE NOT EXISTS (SELECT * FROM Matchs M WHERE E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2);', tag: 'exists' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom des équipes** qui n’ont **aucun joueur**.', sol: 'SELECT nomEquipe FROM Equipe E WHERE NOT EXISTS (SELECT * FROM Joueur J WHERE J.idEquipe = E.idEquipe);', hints: ['Avec NOT IN, attention : un joueur a idEquipe NULL…', 'Solution sûre : NOT EXISTS, ou `NOT IN (SELECT idEquipe FROM Joueur WHERE idEquipe IS NOT NULL)`.'], tag: 'in' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom** des stades dont le prix du billet est **supérieur à celui de TOUS** les stades de **moins de 20 000 places**.', sol: 'SELECT nom FROM Stade WHERE prixBillet > ALL (SELECT prixBillet FROM Stade WHERE nbPlaces < 20000);', tag: 'anyall' }
    ] },
    { title: 'Ensembles & tables dérivées', diff: 3, ex: [
      { t: 'multi', q: 'Règles des opérateurs ensemblistes (UNION, INTERSECT, EXCEPT) :', opts: ['Les deux SELECT ont le même nombre de colonnes', 'Les doublons sont éliminés (sauf avec ALL)', 'MySQL ne connaît pas MINUS', 'Les colonnes doivent avoir le même nom'], a: [0, 1, 2], why: { 3: 'Ce sont les **positions** et les types qui comptent, pas les noms.' }, tag: 'ensembles' },
      { t: 'qcm', q: '`SELECT idEquipe FROM Equipe EXCEPT SELECT idEquipe1 FROM Matchs;` renvoie…', opts: ['Les équipes qui n’ont jamais joué à domicile', 'Les équipes qui ont joué à domicile', 'Toutes les équipes', 'Une erreur'], a: 0, tag: 'ensembles' },
      { t: 'sql', db: 'foot', q: 'Avec **UNION**, affiche la liste (sans doublon) des **id des équipes** ayant joué au moins un match, qu’elles soient équipe 1 ou équipe 2.', sol: 'SELECT idEquipe1 FROM Matchs UNION SELECT idEquipe2 FROM Matchs;', tag: 'ensembles' },
      { t: 'sql', db: 'foot', q: 'Affiche l’**id des équipes** ayant joué **à domicile ET à l’extérieur** (INTERSECT).', sol: 'SELECT idEquipe1 FROM Matchs INTERSECT SELECT idEquipe2 FROM Matchs;', tag: 'ensembles' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nombre moyen de joueurs par équipe** (en ignorant les joueurs sans équipe) à l’aide d’une **table dérivée** dans le FROM.', sol: 'SELECT AVG(nb) FROM (SELECT COUNT(*) AS nb FROM Joueur WHERE idEquipe IS NOT NULL GROUP BY idEquipe) T;', hints: ['Sous-requête : nombre de joueurs par équipe. Requête principale : AVG de cette colonne.', 'N’oublie pas l’alias de la table dérivée : `) T`.'], tag: 'sousreq' },
      { t: 'sql', db: 'foot', q: 'Affiche **nom, prénom, idEquipe** du joueur **le plus jeune de chaque équipe** (sous-requête corrélée).', sol: 'SELECT nom, prenom, idEquipe FROM Joueur J WHERE dateNaissance = (SELECT MAX(dateNaissance) FROM Joueur J2 WHERE J2.idEquipe = J.idEquipe);', tag: 'exists' },
      { t: 'sql', db: 'foot', q: 'Affiche le **nom de l’équipe** qui a **le plus de joueurs**.', sol: 'SELECT E.nomEquipe FROM Equipe E JOIN Joueur J ON E.idEquipe = J.idEquipe GROUP BY E.idEquipe, E.nomEquipe HAVING COUNT(*) = (SELECT MAX(nb) FROM (SELECT COUNT(*) AS nb FROM Joueur WHERE idEquipe IS NOT NULL GROUP BY idEquipe) T);', hints: ['Version simple : `ORDER BY COUNT(*) DESC LIMIT 1` (s’il n’y a pas d’ex æquo).', 'Version robuste : `HAVING COUNT(*) = (SELECT MAX(nb) FROM (…) T)`.'], tag: 'sousreq' }
    ] }
  ]
}
]);

// Entraînement type partiel (énoncés Schooding : Base_2, TD3, BaseSanté)
Revise.chapters('bdd', [
{
  id: 'examen', title: 'Exos type partiel (Schooding)', icon: '🏁', cm: 'Partiel', hot: true,
  desc: 'Les énoncés de tes exercices Schooding, sur une base identique (données fictives). Sur PC : tu écris la requête, elle est exécutée et comparée au résultat attendu.',
  lesson: [
    { h: 'Méthode pour chaque requête', b: '1. **Repère les colonnes demandées** → SELECT (pas de `*` si on demande des colonnes précises)\n2. **Repère les tables** qui contiennent ces colonnes et les conditions → FROM + JOIN (clé étrangère = clé primaire)\n3. **Conditions sur les lignes** → WHERE\n4. « par / pour chaque » → **GROUP BY** ; condition sur un compte/somme → **HAVING**\n5. « le plus / le moins » → `ORDER BY … DESC LIMIT 1` ou sous-requête avec MAX/MIN\n6. « par ordre de… » → **ORDER BY** (DESC si décroissant)\n7. Vérifie : doublons ? → **DISTINCT**' },
    { h: 'Pièges Schooding', b: '- Respecte l’**ordre des colonnes** demandé\n- « jamais / aucun » → `NOT IN`, `NOT EXISTS` ou `LEFT JOIN … IS NULL`\n- valeurs non renseignées → `IS NULL`\n- textes : orthographe exacte entre apostrophes (`\'Red Star Football Club\'`)\n- Quand l’énoncé l’exige : mots-clés SQL en **MAJUSCULES**\n- « Vous pouvez savoir le contenu de chaque table en utilisant un select » : **fais-le** avant d’écrire ta requête !', trap: 'Dans Matchs, une équipe peut être `idEquipe1` (domicile) **ou** `idEquipe2` (extérieur). Lis bien la question : « à domicile » = idEquipe1 seulement.' }
  ],
  fiche: `## Base_2 (Films)
\`\`\`sql
CREATE TABLE Role (idRole INT, libelle VARCHAR(15), PRIMARY KEY (idRole));
CREATE TABLE Participation (idFilm INT, idPersonne INT, idRole INT,
  PRIMARY KEY (idFilm, idPersonne, idRole),
  FOREIGN KEY (idFilm) REFERENCES Film(idFilm),
  FOREIGN KEY (idPersonne) REFERENCES Personne(idPersonne),
  FOREIGN KEY (idRole) REFERENCES Role(idRole));
ALTER TABLE Personne ADD Adresse VARCHAR(100);
INSERT INTO Film VALUES (5, 'MARIA', 2025, 'US', 4);
UPDATE Cote SET libelle = 'ok' WHERE idCote = 5;
SELECT titre FROM Film WHERE annee = 2024;
\`\`\`
## TD3 (Championnat)
\`\`\`sql
-- Q1 matchs nuls
SELECT idEquipe1, idEquipe2 FROM Matchs WHERE scoreEquipe1 = scoreEquipe2;
-- Q2 pas encore joués
SELECT * FROM Matchs WHERE scoreEquipe1 IS NULL AND scoreEquipe2 IS NULL;
-- Q3 / Q4 billet le plus cher
SELECT MAX(prixBillet) FROM Stade;
SELECT nom FROM Stade WHERE prixBillet = (SELECT MAX(prixBillet) FROM Stade);
-- Q5
SELECT * FROM Equipe WHERE nomEquipe LIKE 'Football%';
-- Q7 buts encaissés à domicile
SELECT SUM(scoreEquipe2) FROM Matchs M JOIN Equipe E ON M.idEquipe1 = E.idEquipe
WHERE E.nomEquipe = 'Cergy-Pontoise Football Club';
-- Q8
SELECT M.* FROM Matchs M JOIN Equipe E
  ON E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2
WHERE E.nomEquipe = 'Red Star Football Club' ORDER BY M.dateMatch DESC;
\`\`\`
## BaseSanté
\`\`\`sql
-- Q0
SELECT COUNT(*) FROM Laboratoire WHERE idHopital IS NULL;
-- Q1
SELECT nomPat, pnomPat FROM Patient
WHERE idPat NOT IN (SELECT idPat FROM Consultation) ORDER BY idPat;
-- Q2
SELECT nomPat, pnomPat, COUNT(*) AS nb FROM Patient P JOIN Consultation C ON P.idPat = C.idPat
GROUP BY P.idPat, nomPat, pnomPat ORDER BY nb DESC LIMIT 3;
-- Q6
SELECT DISTINCT villeHop FROM Hopital H JOIN Service S ON H.idHopital = S.idHopital
WHERE nomSer = 'Neurochirurgie';
\`\`\``,
  levels: [
    { title: 'Base_2 · Films', diff: 2, ex: [
      { t: 'qcm', q: 'Base_2 : insérer le film (5, "MARIA", 2025, "US", cote = **"Bon"**). Cote contient (1,\'Chef d\'oeuvre\') (2,\'Remarquable\') (3,\'Tres Bon\') (4,\'Bon\'). Quelle requête ?', opts: ["INSERT INTO Film VALUES (5, 'MARIA', 2025, 'US', 4);", "INSERT INTO Film VALUES (5, 'MARIA', 2025, 'US', 'Bon');", "INSERT INTO Film (5, 'MARIA', 2025, 'US', 4);", "UPDATE Film SET idFilm = 5, titre = 'MARIA' WHERE cote = 'Bon';"], a: 0, optsCode: true, why: { 1: 'idCote est un entier (clé étrangère) : il faut l’**id** de la cote « Bon », soit 4.', 2: 'Il manque VALUES.' }, tag: 'insert' },
      { t: 'qcm', q: 'Base_2 : modifier le libellé de la cote n°5 en \'ok\'.', opts: ["UPDATE Cote SET libelle = 'ok' WHERE idCote = 5;", "UPDATE Cote SET libelle = 'ok';", "INSERT INTO Cote VALUES (5, 'ok');", "ALTER TABLE Cote MODIFY libelle = 'ok' WHERE idCote = 5;"], a: 0, optsCode: true, why: { 1: 'Sans WHERE, toutes les cotes deviennent « ok » !', 2: 'La cote 5 existe déjà : on la modifie, on ne l’insère pas.' }, tag: 'update' },
      { t: 'qcm', q: 'Base_2 : ajouter la colonne Adresse de type String dans Personne.', opts: ['ALTER TABLE Personne ADD Adresse VARCHAR(100);', 'UPDATE Personne ADD Adresse VARCHAR(100);', 'ALTER TABLE Personne ADD Adresse STRING;', 'INSERT INTO Personne (Adresse) VALUES (VARCHAR);'], a: 0, optsCode: true, tag: 'alter' },
      { t: 'order', q: 'Base_2 : reconstitue la clé primaire de Participation', tokens: ['PRIMARY KEY', '(idFilm,', 'idPersonne,', 'idRole)'], distract: ['FOREIGN KEY', 'REFERENCES'], tag: 'create' },
      { t: 'sql', db: 'films', setup: 'DROP TABLE Participation; DROP TABLE Role;', upper: ['CREATE TABLE', 'PRIMARY KEY', 'FOREIGN KEY', 'REFERENCES'], q: 'Base_2 · Création de table : crée les tables **Participation** et **Role**.\n`Role(idRole int, libelle varchar(15))` · `Participation(#idFilm int, #idPersonne int, #idRole int)` (les trois forment la clé primaire).\n**Les ordres SQL, contraintes de clé primaire et clé étrangère doivent être écrits en MAJUSCULES.**', sol: 'CREATE TABLE Role (\n  idRole INT,\n  libelle VARCHAR(15),\n  PRIMARY KEY (idRole)\n);\nCREATE TABLE Participation (\n  idFilm INT,\n  idPersonne INT,\n  idRole INT,\n  PRIMARY KEY (idFilm, idPersonne, idRole),\n  FOREIGN KEY (idFilm) REFERENCES Film(idFilm),\n  FOREIGN KEY (idPersonne) REFERENCES Personne(idPersonne),\n  FOREIGN KEY (idRole) REFERENCES Role(idRole)\n);', check: [TI('Role'), TI('Participation'), FK('Participation')], must: [{ re: 'CREATE\\s+TABLE\\s+Role[\\s\\S]*CREATE\\s+TABLE\\s+Participation', msg: 'Crée <b>Role avant Participation</b> : Participation référence Role (MySQL refuserait sinon).' }], hints: ['Deux CREATE TABLE séparés par `;`. Role d’abord.', 'Participation : `PRIMARY KEY (idFilm, idPersonne, idRole)` puis 3 `FOREIGN KEY (…) REFERENCES …(…)`.'], tag: 'create' },
      { t: 'sql', db: 'films', q: 'Base_2 · Ajouter une colonne simple : ajoute la colonne **Adresse** de type String dans la table **Personne**.', sol: 'ALTER TABLE Personne ADD Adresse VARCHAR(100);', check: [TI('Personne')], tag: 'alter' },
      { t: 'sql', db: 'films', q: 'Base_2 · Insérer un tuple simple : insère dans **Film** : idFilm = 5, titre = "MARIA", annee = 2025, pays = "US", Cote = **"Bon"**.\n_(Cote : (1,\'Chef d\'oeuvre\') (2,\'Remarquable\') (3,\'Tres Bon\') (4,\'Bon\') …)_', sol: "INSERT INTO Film VALUES (5, 'MARIA', 2025, 'US', 4);", check: ['SELECT * FROM Film ORDER BY idFilm'], hints: ['La colonne est idCote : il faut l’identifiant de la cote « Bon » (regarde la table Cote).'], tag: 'insert' },
      { t: 'sql', db: 'films', q: 'Base_2 · Modifier un tuple simple : modifie le libellé de la cote n°**5** en lui donnant la valeur **\'ok\'**.', sol: "UPDATE Cote SET libelle = 'ok' WHERE idCote = 5;", check: ['SELECT * FROM Cote ORDER BY idCote'], tag: 'update' },
      { t: 'sql', db: 'films', q: 'Base_2 · Select simple : retourne les **titres** des films réalisés en **2024**.', sol: 'SELECT titre FROM Film WHERE annee = 2024;', tag: 'select' },
      { t: 'sql', db: 'films', q: 'Base_2 · Bonus : affiche **prénom** et **nom** des personnes qui ont **réalisé** (rôle \'Realisateur\') au moins un film, sans doublon.', sol: "SELECT DISTINCT P.prenom, P.nom FROM Personne P JOIN Participation Pa ON P.idPersonne = Pa.idPersonne JOIN Role R ON Pa.idRole = R.idRole WHERE R.libelle = 'Realisateur';", hints: ['Trois tables : Personne — Participation — Role.', 'Une même personne a pu réaliser plusieurs films ⇒ DISTINCT.'], tag: 'distinct' }
    ] },
    { title: 'TD3 · Championnat', diff: 2, ex: [
      { t: 'qcm', q: 'TD3_Q1 : les deux idEquipes des matchs terminés avec **égalité**.', opts: ['SELECT idEquipe1, idEquipe2 FROM Matchs WHERE scoreEquipe1 = scoreEquipe2;', 'SELECT idEquipe1, idEquipe2 FROM Matchs WHERE scoreEquipe1 = 0 AND scoreEquipe2 = 0;', 'SELECT * FROM Matchs WHERE egalite = 1;', 'SELECT idEquipe1, idEquipe2 FROM Matchs GROUP BY scoreEquipe1;'], a: 0, optsCode: true, why: { 1: 'Seulement les 0-0 : il manque les 1-1, 2-2…' }, tag: 'where' },
      { t: 'qcm', q: 'TD3_Q2 : les matchs **qui n’ont pas encore eu lieu** (résultats non renseignés).', opts: ['SELECT * FROM Matchs WHERE scoreEquipe1 IS NULL AND scoreEquipe2 IS NULL;', 'SELECT * FROM Matchs WHERE scoreEquipe1 = NULL;', "SELECT * FROM Matchs WHERE dateMatch > '2025-01-01';", 'SELECT * FROM Matchs WHERE scoreEquipe1 = 0;'], a: 0, optsCode: true, tag: 'null' },
      { t: 'qcm', q: 'TD3_Q4 : le **nom du stade** avec le billet le plus cher.', opts: ['SELECT nom FROM Stade WHERE prixBillet = (SELECT MAX(prixBillet) FROM Stade);', 'SELECT nom, MAX(prixBillet) FROM Stade;', 'SELECT nom FROM Stade WHERE prixBillet = MAX(prixBillet);', 'SELECT MAX(nom) FROM Stade;'], a: 0, optsCode: true, tag: 'sousreq' },
      { t: 'qcm', q: 'TD3_Q7 : somme des buts **encaissés** par Cergy-Pontoise FC (id 5) **à domicile** (domicile = équipe1).', opts: ['SELECT SUM(scoreEquipe2) FROM Matchs WHERE idEquipe1 = 5;', 'SELECT SUM(scoreEquipe1) FROM Matchs WHERE idEquipe1 = 5;', 'SELECT SUM(scoreEquipe2) FROM Matchs WHERE idEquipe2 = 5;', 'SELECT COUNT(scoreEquipe2) FROM Matchs WHERE idEquipe1 = 5;'], a: 0, optsCode: true, why: { 1: 'scoreEquipe1 = buts **marqués** par l’équipe à domicile.', 2: 'idEquipe2 = Cergy à l’extérieur.', 3: 'COUNT compte les matchs, pas les buts.' }, tag: 'agregats' },
      { t: 'fill', q: 'TD3_Q8 : matchs du Red Star FC par ordre **décroissant** de date.', code: "SELECT M.* FROM Matchs M JOIN Equipe E\n  ON E.idEquipe = M.idEquipe1 ___ E.idEquipe = M.idEquipe2\nWHERE E.nomEquipe = 'Red Star Football Club'\n___ M.dateMatch ___;", opts: ['OR', 'ORDER BY', 'DESC', 'AND', 'GROUP BY', 'ASC'], a: ['OR', 'ORDER BY', 'DESC'], tag: 'join-or' },
      { t: 'qcm', q: 'TD3_Q5 : les équipes dont le nom **commence** par « Football ».', opts: ["SELECT * FROM Equipe WHERE nomEquipe LIKE 'Football%';", "SELECT * FROM Equipe WHERE nomEquipe LIKE '%Football%';", "SELECT * FROM Equipe WHERE nomEquipe = 'Football';", "SELECT * FROM Equipe WHERE nomEquipe LIKE '%Football';"], a: 0, optsCode: true, why: { 1: '« contient » : renverrait aussi Cergy-Pontoise Football Club, Red Star Football Club.' }, tag: 'like' },
      { t: 'sql', db: 'foot', q: 'TD3_Q1 : affiche **les deux idEquipes** (idEquipe1 et idEquipe2) des matchs terminés avec **égalité**.', sol: 'SELECT idEquipe1, idEquipe2 FROM Matchs WHERE scoreEquipe1 = scoreEquipe2;', tag: 'where' },
      { t: 'sql', db: 'foot', q: 'TD3_Q2 : affiche **toutes les informations** des matchs qui **n’ont pas encore eu lieu**.\n_Indice : les résultats pour ces matchs ne sont pas encore renseignés._', sol: 'SELECT * FROM Matchs WHERE scoreEquipe1 IS NULL AND scoreEquipe2 IS NULL;', tag: 'null' },
      { t: 'sql', db: 'foot', q: 'TD3_Q3 : affiche le **prix du billet le plus cher**.', sol: 'SELECT MAX(prixBillet) FROM Stade;', tag: 'agregats' },
      { t: 'sql', db: 'foot', q: 'TD3_Q4 : affiche le **nom du stade** avec le plus cher prix de billet.', sol: 'SELECT nom FROM Stade WHERE prixBillet = (SELECT MAX(prixBillet) FROM Stade);', tag: 'sousreq' },
      { t: 'sql', db: 'foot', q: 'TD3_Q5 : affiche **les informations** des équipes dont le nom **commence par « Football »**.', sol: "SELECT * FROM Equipe WHERE nomEquipe LIKE 'Football%';", tag: 'like' },
      { t: 'sql', db: 'foot', q: 'TD3_Q6 : affiche l’**identifiant** de l’équipe **Cergy-Pontoise Football Club**.', sol: "SELECT idEquipe FROM Equipe WHERE nomEquipe = 'Cergy-Pontoise Football Club';", tag: 'where' },
      { t: 'sql', db: 'foot', q: 'TD3_Q7 : affiche la **somme des buts encaissés** (reçus) par l’équipe **Cergy-Pontoise Football Club**, **à domicile**.\n_(une équipe qui joue à domicile est renseignée comme équipe1)_', sol: "SELECT SUM(M.scoreEquipe2) FROM Matchs M JOIN Equipe E ON M.idEquipe1 = E.idEquipe WHERE E.nomEquipe = 'Cergy-Pontoise Football Club';", hints: ['À domicile ⇒ Cergy est `idEquipe1`. Les buts qu’elle encaisse sont ceux de l’adversaire : `scoreEquipe2`.'], tag: 'agregats' },
      { t: 'sql', db: 'foot', q: 'TD3_Q8 : affiche **les matchs** joués par **Red Star Football Club** (tous ses matchs, à venir compris) par **ordre décroissant de la date**.', sol: "SELECT M.* FROM Matchs M JOIN Equipe E ON E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2 WHERE E.nomEquipe = 'Red Star Football Club' ORDER BY M.dateMatch DESC;", ordered: true, hints: ['Red Star peut être équipe 1 OU équipe 2.', '« les matchs » = toutes les colonnes de Matchs : `M.*`.'], tag: 'join-or' }
    ] },
    { title: 'BaseSanté', diff: 3, ex: [
      { t: 'qcm', q: 'BaseSanté Q0 : le **nombre** de laboratoires qui ne sont **pas rattachés** à un hôpital.', opts: ['SELECT COUNT(*) FROM Laboratoire WHERE idHopital IS NULL;', 'SELECT COUNT(idHopital) FROM Laboratoire WHERE idHopital IS NULL;', 'SELECT COUNT(*) FROM Laboratoire WHERE idHopital = NULL;', 'SELECT * FROM Laboratoire WHERE idHopital IS NULL;'], a: 0, optsCode: true, why: { 1: 'COUNT(idHopital) ignore les NULL… donc renvoie 0 ici !', 2: '= NULL est toujours faux : 0.', 3: 'On demande le **nombre**, pas la liste.' }, tag: 'null' },
      { t: 'qcm', q: 'BaseSanté Q1 : les patients qui n’ont **jamais** consulté.', opts: ['SELECT nomPat, pnomPat FROM Patient WHERE idPat NOT IN (SELECT idPat FROM Consultation) ORDER BY idPat;', 'SELECT nomPat, pnomPat FROM Patient P JOIN Consultation C ON P.idPat = C.idPat WHERE C.idPat IS NULL;', 'SELECT nomPat, pnomPat FROM Patient WHERE idPat <> (SELECT idPat FROM Consultation);', 'SELECT nomPat, pnomPat FROM Consultation WHERE idPat IS NULL;'], a: 0, optsCode: true, why: { 1: 'Avec un JOIN simple, C.idPat n’est jamais NULL : il faudrait un LEFT JOIN.', 2: '<> avec une sous-requête qui renvoie plusieurs lignes : erreur.' }, tag: 'in' },
      { t: 'qcm', q: 'BaseSanté Q2 : les **3 patients** ayant le plus de consultations. Quelle fin de requête ?', code: 'SELECT nomPat, pnomPat, COUNT(*) AS nb\nFROM Patient P JOIN Consultation C ON P.idPat = C.idPat\nGROUP BY P.idPat, nomPat, pnomPat\n…', opts: ['ORDER BY nb DESC LIMIT 3;', 'ORDER BY nb LIMIT 3;', 'HAVING nb = 3;', 'WHERE nb <= 3;'], a: 0, optsCode: true, why: { 1: 'Croissant : les 3 qui consultent le MOINS.', 2: 'Garde ceux qui ont exactement 3 consultations.' }, tag: 'limit' },
      { t: 'qcm', q: 'BaseSanté Q5 : laboratoires rattachés à un hôpital d’une **autre ville**. Quelle condition ?', opts: ['WHERE L.villeLab <> H.villeHop', 'WHERE L.idHopital <> H.idHopital', 'WHERE L.villeLab = H.villeHop', 'WHERE L.idHopital IS NULL'], a: 0, exp: 'Après la jointure `ON L.idHopital = H.idHopital`, on compare les villes.', tag: 'jointure' },
      { t: 'qcm', q: 'BaseSanté Q6 : les **villes** bénéficiant d’un service Neurochirurgie. Pourquoi `DISTINCT` ?', opts: ['Une ville peut avoir plusieurs services Neurochirurgie (doublons)', 'Pour trier les villes', 'Parce que villeHop peut être NULL', 'Il n’est pas utile'], a: 0, tag: 'distinct' },
      { t: 'qcm', q: 'BaseSanté Q4 : le chef de service avec le plus de consultations. Comment savoir qu’un médecin est **chef de service** ?', opts: ['Son idMed apparaît dans la table Service', 'Son idMed apparaît dans Exercer', 'Il a le plus de patients', 'Il a un champ chef = 1'], a: 0, exp: 'Service(idSer, #idHopital, **#idMed**, nomSer) : idMed = le chef du service. Exercer = les médecins qui y travaillent.', tag: 'jointure' },
      { t: 'sql', db: 'sante', q: 'BaseSanté Q0 : affiche le **nombre de laboratoires** qui ne sont **pas rattachés** à un hôpital.', sol: 'SELECT COUNT(*) FROM Laboratoire WHERE idHopital IS NULL;', tag: 'null' },
      { t: 'sql', db: 'sante', q: 'BaseSanté Q1 : affiche les **noms, prénoms** des patients qui **n’ont jamais consulté**, par ordre d’**identifiant de patient**.', sol: 'SELECT nomPat, pnomPat FROM Patient WHERE idPat NOT IN (SELECT idPat FROM Consultation) ORDER BY idPat;', ordered: true, tag: 'in' },
      { t: 'sql', db: 'sante', q: 'BaseSanté Q2 : affiche les **3 patients** ayant le plus de consultations (**nom patient, prénom et nombre de consultations**, par ordre de nombre de consultations **décroissant**).', sol: 'SELECT P.nomPat, P.pnomPat, COUNT(*) AS nb FROM Patient P JOIN Consultation C ON P.idPat = C.idPat GROUP BY P.idPat, P.nomPat, P.pnomPat ORDER BY nb DESC LIMIT 3;', ordered: true, hints: ['Jointure Patient–Consultation, GROUP BY patient, COUNT(*).', 'Puis `ORDER BY … DESC LIMIT 3`.'], tag: 'limit' },
      { t: 'sql', db: 'sante', q: 'BaseSanté Q3 : affiche le **nombre de consultations** du docteur **Hata Soraya**.', sol: "SELECT COUNT(*) FROM Consultation C JOIN Medecin M ON C.idMed = M.idMed WHERE M.nomMed = 'Hata' AND M.pnomMed = 'Soraya';", hints: ['Hata = nom (nomMed), Soraya = prénom (pnomMed).'], tag: 'agregats' },
      { t: 'sql', db: 'sante', q: 'BaseSanté Q4 : affiche le **nom, prénom et la ville** du **médecin chef de service** ayant réalisé le **plus de consultations** (il y en a un seul).', sol: 'SELECT M.nomMed, M.pnomMed, M.villeMed FROM Medecin M JOIN Consultation C ON M.idMed = C.idMed WHERE M.idMed IN (SELECT idMed FROM Service) GROUP BY M.idMed, M.nomMed, M.pnomMed, M.villeMed ORDER BY COUNT(*) DESC LIMIT 1;', hints: ['Chef de service = idMed présent dans la table Service.', 'Attention : le médecin qui a le plus de consultations au total n’est pas forcément chef !', 'Compte les consultations par médecin (GROUP BY), garde les chefs (IN), trie et prends le premier.'], tag: 'sousreq' },
      { t: 'sql', db: 'sante', q: 'BaseSanté Q5 : affiche **toutes les informations** des laboratoires rattachés à un hôpital situé dans une **autre ville** que celle du laboratoire.', sol: 'SELECT L.* FROM Laboratoire L JOIN Hopital H ON L.idHopital = H.idHopital WHERE L.villeLab <> H.villeHop;', tag: 'jointure' },
      { t: 'sql', db: 'sante', q: 'BaseSanté Q6 : affiche les **villes** bénéficiant d’un service **Neurochirurgie**.', sol: "SELECT DISTINCT H.villeHop FROM Hopital H JOIN Service S ON H.idHopital = S.idHopital WHERE S.nomSer = 'Neurochirurgie';", tag: 'distinct' },
      { t: 'sql', db: 'sante', q: 'BaseSanté Q7 : affiche **toutes les informations des médecins** qui suivent des patients **hospitalisés** dans un service **Ophtalmologie**, par ordre d’**identifiant de médecin**.', sol: "SELECT DISTINCT M.* FROM Medecin M JOIN Sejour_hospitalisation SH ON M.idMed = SH.idMed JOIN Service S ON SH.idSer = S.idSer WHERE S.nomSer = 'Ophtalmologie' ORDER BY M.idMed;", ordered: true, hints: ['Medecin — Sejour_hospitalisation (le médecin qui suit) — Service (nomSer).', 'Un médecin peut suivre plusieurs séjours ⇒ DISTINCT.'], tag: 'distinct' }
    ] }
  ]
}
]);

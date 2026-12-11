// Bases de données d'entraînement (données fictives).
// Schémas identiques à ceux des énoncés (TD3, BaseSanté, Base_2) et du cours.
Revise.databases('bdd', {

  foot: {
    label: 'Championnat (TD3)',
    sql: `
CREATE TABLE Stade (idStade INTEGER PRIMARY KEY, ville VARCHAR(50), nom VARCHAR(50), nbPlaces INTEGER, prixBillet FLOAT);
CREATE TABLE Equipe (idEquipe INTEGER PRIMARY KEY, nomEquipe VARCHAR(50), ville VARCHAR(50), siteWeb VARCHAR(50), entraineur VARCHAR(50));
CREATE TABLE Joueur (idJoueur INTEGER PRIMARY KEY, idEquipe INTEGER, nom VARCHAR(50), prenom VARCHAR(50), dateNaissance DATE,
  FOREIGN KEY (idEquipe) REFERENCES Equipe(idEquipe));
CREATE TABLE Matchs (idMatch INTEGER PRIMARY KEY, idStade INTEGER, dateMatch DATE, idEquipe1 INTEGER, idEquipe2 INTEGER,
  scoreEquipe1 INTEGER, scoreEquipe2 INTEGER, nbBilletsVendus INTEGER,
  FOREIGN KEY (idStade) REFERENCES Stade(idStade),
  FOREIGN KEY (idEquipe1) REFERENCES Equipe(idEquipe),
  FOREIGN KEY (idEquipe2) REFERENCES Equipe(idEquipe));
INSERT INTO Stade VALUES
 (1,'Paris','Parc des Princes',48000,75),
 (2,'Lyon','Groupama Stadium',59000,65),
 (3,'Marseille','Stade Vélodrome',67000,70),
 (4,'Lille','Stade Pierre-Mauroy',50000,60),
 (5,'Cergy','Stade Salif-Keïta',3000,12),
 (6,'Saint-Ouen','Stade Bauer',10000,18),
 (7,'Nantes','Stade de la Beaujoire',35000,35),
 (8,'Créteil','Stade Dominique-Duvauchelle',12500,30);
INSERT INTO Equipe VALUES
 (1,'Paris SG','Paris','www.psg.fr','Luis Enrique'),
 (2,'Olympique Lyonnais','Lyon','www.ol.fr','Pierre Sage'),
 (3,'Olympique de Marseille','Marseille','www.om.fr','Gennaro Gattuso'),
 (4,'LOSC Lille','Lille','www.losc.fr','Paulo Fonseca'),
 (5,'Cergy-Pontoise Football Club','Cergy','www.cergyfc.fr','Karim Benali'),
 (6,'Red Star Football Club','Saint-Ouen','www.redstar.fr','Julien Morel'),
 (7,'Football Club de Nantes','Nantes','www.fcnantes.fr','Marc Lebrun'),
 (8,'Football Club Créteil','Créteil',NULL,'Sophie Garnier');
INSERT INTO Joueur VALUES
 (1,1,'Martin','Lucas','1998-03-12'),
 (2,1,'Bernard','Hugo','2001-07-25'),
 (3,1,'Diallo','Moussa','1996-11-02'),
 (4,2,'Caqueret','Maxence','2000-02-15'),
 (5,2,'Petit','Enzo','2003-05-30'),
 (6,2,'Moreau','Théo','1999-09-09'),
 (7,3,'Aubameyang','Pierre-Emerick','1989-06-18'),
 (8,3,'Robert','Nathan','2002-01-20'),
 (9,3,'Richard','Louis','1997-04-04'),
 (10,4,'André','Benjamin','1990-08-22'),
 (11,4,'Bentaleb','Nabil','1994-11-24'),
 (12,4,'Durand','Jules','2004-12-01'),
 (13,5,'Leroy','Adam','2000-06-15'),
 (14,5,'Roux','Yanis','2001-10-10'),
 (15,5,'Fournier','Sami','1995-02-28'),
 (16,5,'Girard','Noah','2005-08-08'),
 (17,6,'Bonnet','Rayan','1998-12-24'),
 (18,6,'Dupont','Malik','2002-03-03'),
 (19,6,'Lambert','Ethan','1993-07-07'),
 (20,7,'Fontaine','Tom','1999-01-31'),
 (21,7,'Chevalier','Léo','2003-09-19'),
 (22,NULL,'Mercier','Gabriel','1992-05-05');
INSERT INTO Matchs VALUES
 (1,1,'2025-08-12',1,3,2,1,47000),
 (2,2,'2025-08-19',2,4,1,1,55000),
 (3,3,'2025-09-02',3,1,0,3,66000),
 (4,4,'2025-09-10',4,2,2,0,48000),
 (5,5,'2025-09-14',5,6,1,2,2800),
 (6,6,'2025-09-21',6,5,0,0,9500),
 (7,5,'2025-10-05',5,8,3,1,2500),
 (8,1,'2025-10-12',1,2,4,2,48000),
 (9,6,'2025-10-19',6,1,1,1,10000),
 (10,5,'2025-11-02',5,1,0,2,3000),
 (11,3,'2025-11-09',3,6,2,2,60000),
 (12,4,'2025-11-16',4,5,3,0,41000),
 (13,2,'2025-11-23',2,8,5,0,52000),
 (14,5,'2025-11-30',5,4,2,2,2900),
 (15,1,'2027-01-17',1,4,NULL,NULL,NULL),
 (16,6,'2027-01-24',6,3,NULL,NULL,NULL),
 (17,5,'2027-02-07',5,2,NULL,NULL,NULL);
`
  },

  sante: {
    label: 'BaseSanté',
    sql: `
CREATE TABLE Hopital (idHopital INT PRIMARY KEY, nomHop VARCHAR(100), adHop VARCHAR(200), CPHop VARCHAR(6), villeHop VARCHAR(100));
CREATE TABLE Laboratoire (idLab INT PRIMARY KEY, idHopital INT, nomLab VARCHAR(100), adLab VARCHAR(200), CPLab VARCHAR(6), villeLab VARCHAR(100),
  FOREIGN KEY (idHopital) REFERENCES Hopital(idHopital));
CREATE TABLE Medecin (idMed INT PRIMARY KEY, nomMed VARCHAR(100), pnomMed VARCHAR(100), adMed VARCHAR(200), CPMed VARCHAR(6), villeMed VARCHAR(100));
CREATE TABLE Service (idSer INT PRIMARY KEY, idHopital INT, idMed INT, nomSer VARCHAR(100),
  FOREIGN KEY (idHopital) REFERENCES Hopital(idHopital), FOREIGN KEY (idMed) REFERENCES Medecin(idMed));
CREATE TABLE Exercer (idSer INT, idMed INT, PRIMARY KEY (idSer, idMed),
  FOREIGN KEY (idSer) REFERENCES Service(idSer), FOREIGN KEY (idMed) REFERENCES Medecin(idMed));
CREATE TABLE Mutuelle (idMut INT PRIMARY KEY, nomMut VARCHAR(100), adMut VARCHAR(200), CPMut VARCHAR(6), villeMut VARCHAR(100));
CREATE TABLE Patient (idPat INT PRIMARY KEY, idMut INT, idMed INT, nomPat VARCHAR(100), pnomPat VARCHAR(100), dateNais DATE, adPat VARCHAR(200), CPPat VARCHAR(6), villePat VARCHAR(100),
  FOREIGN KEY (idMut) REFERENCES Mutuelle(idMut), FOREIGN KEY (idMed) REFERENCES Medecin(idMed));
CREATE TABLE Consultation (idConsult INT PRIMARY KEY, idMed INT, idPat INT, dateHConsult DATETIME,
  FOREIGN KEY (idMed) REFERENCES Medecin(idMed), FOREIGN KEY (idPat) REFERENCES Patient(idPat));
CREATE TABLE Sejour_hospitalisation (idSejour INT PRIMARY KEY, idPat INT, idMed INT, idSer INT, dateHAdmissiion DATETIME, dateSortie DATETIME,
  FOREIGN KEY (idPat) REFERENCES Patient(idPat), FOREIGN KEY (idMed) REFERENCES Medecin(idMed), FOREIGN KEY (idSer) REFERENCES Service(idSer));
INSERT INTO Hopital VALUES
 (1,'Hôpital Saint-Louis','1 avenue Claude Vellefaux','75010','Paris'),
 (2,'Hôpital Édouard-Herriot','5 place d''Arsonval','69003','Lyon'),
 (3,'Centre Hospitalier René-Dubos','6 avenue de l''Île-de-France','95300','Pontoise'),
 (4,'Hôpital de la Timone','264 rue Saint-Pierre','13005','Marseille');
INSERT INTO Laboratoire VALUES
 (1,1,'LabParis Bio','12 rue Bichat','75010','Paris'),
 (2,NULL,'BioCergy','3 rue des Chênes','95000','Cergy'),
 (3,2,'Lyon Analyses','40 cours Émile-Zola','69100','Villeurbanne'),
 (4,NULL,'Labo Méditerranée','8 boulevard Baille','13006','Marseille'),
 (5,3,'Pontoise Biologie','15 rue Thiers','95300','Pontoise'),
 (6,4,'Provence Labo','22 cours Mirabeau','13100','Aix-en-Provence'),
 (7,NULL,'Analyses Plus','90 rue de Rivoli','75004','Paris');
INSERT INTO Medecin VALUES
 (1,'Hata','Soraya','4 rue du Faubourg','75010','Paris'),
 (2,'Martin','Paul','18 rue Lafayette','75009','Paris'),
 (3,'Nguyen','Linh','7 quai Perrache','69002','Lyon'),
 (4,'Benali','Karim','2 rue Pierre-Butin','95300','Pontoise'),
 (5,'Dubois','Claire','31 rue Paradis','13001','Marseille'),
 (6,'Rossi','Marco','10 rue Garibaldi','69006','Lyon'),
 (7,'Lefebvre','Anne','5 boulevard de l''Oise','95000','Cergy'),
 (8,'Petit','Jean','60 rue de Charonne','75011','Paris');
INSERT INTO Service VALUES
 (1,1,1,'Cardiologie'),
 (2,1,2,'Neurochirurgie'),
 (3,2,3,'Neurochirurgie'),
 (4,2,6,'Ophtalmologie'),
 (5,3,4,'Pédiatrie'),
 (6,4,5,'Neurochirurgie'),
 (7,3,7,'Ophtalmologie');
INSERT INTO Exercer VALUES (1,1),(1,8),(2,2),(2,8),(3,3),(4,6),(4,3),(5,4),(6,5),(7,7);
INSERT INTO Mutuelle VALUES
 (1,'Mutuelle Horizon','3 rue Royale','75008','Paris'),
 (2,'SantéPlus','12 rue de la République','69002','Lyon'),
 (3,'Mutuelle Étudiante Verte','1 place de la Gare','95000','Cergy');
INSERT INTO Patient VALUES
 (1,1,1,'Durand','Alice','1990-04-12','10 rue Oberkampf','75011','Paris'),
 (2,2,3,'Lemoine','Bruno','1985-09-30','4 rue Mercière','69002','Lyon'),
 (3,1,8,'Faure','Chloé','2001-01-15','22 rue Oberkampf','75011','Paris'),
 (4,3,7,'Garcia','David','1978-06-06','9 rue de Gisors','95300','Pontoise'),
 (5,1,2,'Henry','Emma','1995-11-21','5 rue Lepic','75018','Paris'),
 (6,2,6,'Ibrahim','Farid','1969-02-02','2 rue Ney','69006','Lyon'),
 (7,3,4,'Jacob','Gaëlle','2003-07-19','14 avenue Bernard-Hirsch','95000','Cergy'),
 (8,1,1,'Klein','Hugo','1988-12-25','33 rue de Paradis','75010','Paris'),
 (9,2,5,'Laurent','Inès','1999-03-08','7 rue Sainte','13001','Marseille'),
 (10,1,8,'Marchand','Jules','1975-05-17','18 rue Saint-Maur','75011','Paris'),
 (11,3,4,'Noël','Karima','2000-10-10','1 rue de l''Hôtel-de-Ville','95300','Pontoise'),
 (12,2,3,'Olivier','Lucas','1992-08-01','11 rue Victor-Hugo','69002','Lyon');
INSERT INTO Consultation VALUES
 (1,2,2,'2025-01-01 08:00:00'),(2,7,4,'2025-12-08 11:13:00'),(3,8,3,'2025-11-15 14:26:00'),
 (4,8,1,'2025-10-22 17:39:00'),(5,1,8,'2025-09-02 10:52:00'),(6,2,8,'2025-08-09 13:05:00'),
 (7,1,6,'2025-07-16 16:18:00'),(8,3,2,'2025-06-23 09:31:00'),(9,8,5,'2025-05-03 12:44:00'),
 (10,1,1,'2025-04-10 15:57:00'),(11,5,5,'2025-03-17 08:10:00'),(12,2,10,'2025-02-24 11:23:00'),
 (13,3,4,'2025-01-04 14:36:00'),(14,8,2,'2025-12-11 17:49:00'),(15,7,9,'2025-11-18 10:02:00'),
 (16,8,3,'2025-10-25 13:15:00'),(17,3,2,'2025-09-05 16:28:00'),(18,8,6,'2025-08-12 09:41:00'),
 (19,6,1,'2025-07-19 12:54:00'),(20,1,6,'2025-06-26 15:07:00'),(21,4,8,'2025-05-06 08:20:00'),
 (22,8,5,'2025-04-13 11:33:00'),(23,5,10,'2025-03-20 14:46:00'),(24,3,9,'2025-02-27 17:59:00'),
 (25,1,7,'2025-01-07 10:12:00'),(26,4,3,'2025-12-14 13:25:00'),(27,8,2,'2025-11-21 16:38:00'),
 (28,1,1,'2025-10-01 09:51:00'),(29,1,7,'2025-09-08 12:04:00'),(30,8,4,'2025-08-15 15:17:00'),
 (31,3,1,'2025-07-22 08:30:00'),(32,2,3,'2025-06-02 11:43:00'),(33,5,1,'2025-05-09 14:56:00');
INSERT INTO Sejour_hospitalisation VALUES
 (1,6,6,4,'2025-03-02 09:00:00','2025-03-05 11:00:00'),
 (2,2,3,4,'2025-04-11 14:00:00','2025-04-12 10:00:00'),
 (3,4,7,7,'2025-05-20 08:30:00','2025-05-22 16:00:00'),
 (4,12,6,4,'2025-06-01 10:00:00','2025-06-03 09:00:00'),
 (5,1,1,1,'2025-02-14 07:45:00','2025-02-20 12:00:00'),
 (6,5,2,2,'2025-07-08 13:00:00','2025-07-18 10:30:00'),
 (7,9,5,6,'2025-09-12 22:10:00','2025-09-30 15:00:00'),
 (8,7,4,5,'2025-10-03 06:00:00','2025-10-04 18:00:00'),
 (9,11,7,7,'2025-11-25 09:15:00',NULL);
`
  },

  films: {
    label: 'Films (Base_2)',
    sql: `
CREATE TABLE Cote (idCote INT PRIMARY KEY, libelle VARCHAR(15));
CREATE TABLE Role (idRole INT PRIMARY KEY, libelle VARCHAR(15));
CREATE TABLE Personne (idPersonne INT PRIMARY KEY, prenom VARCHAR(15), nom VARCHAR(15));
CREATE TABLE Film (idFilm INT PRIMARY KEY, titre VARCHAR(45), annee INT, pays VARCHAR(15), idCote INT,
  FOREIGN KEY (idCote) REFERENCES Cote(idCote));
CREATE TABLE Participation (idFilm INT, idPersonne INT, idRole INT, PRIMARY KEY (idFilm, idPersonne, idRole),
  FOREIGN KEY (idFilm) REFERENCES Film(idFilm), FOREIGN KEY (idPersonne) REFERENCES Personne(idPersonne), FOREIGN KEY (idRole) REFERENCES Role(idRole));
INSERT INTO Cote VALUES (1,'Chef d''oeuvre'),(2,'Remarquable'),(3,'Tres Bon'),(4,'Bon'),(5,'Moyen');
INSERT INTO Role VALUES (1,'Acteur'),(2,'Realisateur'),(3,'Scenariste'),(4,'Producteur');
INSERT INTO Personne VALUES
 (1,'Claire','Moreau'),(2,'Hiroshi','Tanaka'),(3,'Emma','Stone-Wright'),(4,'Louis','Garnier'),
 (5,'Sofia','Rinaldi'),(6,'Malik','Benson'),(7,'Julie','Arnaud'),(8,'Kenji','Mori'),
 (9,'Nora','Lindqvist'),(10,'Paul','Lefort');
INSERT INTO Film VALUES
 (1,'Les Ombres du Nord',2023,'France',2),
 (2,'Midnight Harbor',2024,'US',1),
 (3,'Le Dernier Train',2024,'France',3),
 (4,'Sakura Road',2022,'Japon',2),
 (6,'Dune Rouge',2024,'US',4),
 (7,'La Maison Bleue',2021,'France',3),
 (8,'Iron Valley',2023,'US',1),
 (9,'Nuit Blanche',2025,'France',4);
INSERT INTO Participation VALUES
 (1,1,2),(1,4,1),(1,7,1),(1,1,3),
 (2,6,2),(2,3,1),(2,9,1),(2,10,4),
 (3,4,2),(3,7,1),(3,5,1),
 (4,2,2),(4,8,1),(4,2,3),
 (6,6,2),(6,3,1),(6,10,4),
 (7,1,2),(7,7,1),
 (8,9,2),(8,6,1),
 (9,4,2),(9,5,1),(9,7,1);
`
  },

  loc: {
    label: 'Location de voitures (cours)',
    sql: `
CREATE TABLE Proprietaire (numP INTEGER PRIMARY KEY, nom VARCHAR(20), prenom VARCHAR(20), email VARCHAR(40), ville VARCHAR(20));
CREATE TABLE Voiture (immat VARCHAR(10) PRIMARY KEY, marque VARCHAR(20), modele VARCHAR(20), couleur VARCHAR(15), places INTEGER, achatA INTEGER, numP INTEGER,
  FOREIGN KEY (numP) REFERENCES Proprietaire(numP));
CREATE TABLE Client (numC INTEGER PRIMARY KEY, nom VARCHAR(20) NOT NULL, prenom VARCHAR(20), numPermis VARCHAR(10) NOT NULL, adresse VARCHAR(40), ville VARCHAR(20));
CREATE TABLE Location (numC INTEGER, immat VARCHAR(10), dateLoc DATE, nbJours INTEGER, PRIMARY KEY (numC, immat, dateLoc),
  FOREIGN KEY (numC) REFERENCES Client(numC), FOREIGN KEY (immat) REFERENCES Voiture(immat));
CREATE TABLE Employes (Id INT NOT NULL, Nom VARCHAR(20) NOT NULL, Age INT, Salaire DECIMAL(18,2), PRIMARY KEY (Id));
INSERT INTO Proprietaire VALUES
 (121,'Durand','Marc','durand@gmail.com','Paris'),
 (122,'Lopez','Inès','ines.lopez@mail.fr','Lyon'),
 (123,'Kaya','Emre','emre.k@mail.fr','Paris');
INSERT INTO Voiture VALUES
 ('56AA46','Renault','Clio','blanc',5,2012,121),
 ('77BC12','Peugeot','208','noir',5,2018,121),
 ('12ZZ99','Renault','Espace','gris',7,2009,122),
 ('34FG56','Fiat','500','blanc',4,2015,123),
 ('90KL11','Mazda','MX-5','rouge',2,2011,122),
 ('45TR78','Citroën','C8','blanc',6,2004,123),
 ('11AB22','Renault','Twingo','rouge',4,1999,121);
INSERT INTO Client VALUES
 (1,'Delon','Alain','1234','3 rue des Lilas','Paris'),
 (2,'Martin','Jeanne','5678','12 avenue Foch','Lyon'),
 (3,'Jeanson','Jean-Paul','9012','8 rue Victor-Hugo','Paris'),
 (4,'Roche','Jean','3456','1 place Bellecour','Lyon'),
 (5,'Nguyen','Mai','7890',NULL,'Marseille');
INSERT INTO Location VALUES
 (1,'56AA46','2025-03-01',3),(1,'56AA46','2025-06-10',2),(2,'12ZZ99','2025-04-15',7),
 (3,'34FG56','2025-05-02',1),(4,'90KL11','2025-07-14',4),(2,'77BC12','2025-08-01',10),(1,'45TR78','2025-09-20',5);
INSERT INTO Employes VALUES (1,'Alami',25,2100),(2,'Bertin',41,3400),(3,'Chen',33,2800),(4,'Diaz',58,4100),(5,'Evrard',22,1900),(6,'Fabre',41,3100);
`
  }
});

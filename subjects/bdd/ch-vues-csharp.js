// CM5 : Vues & confidentialité, puis C# ↔ MySQL
Revise.chapters('bdd', [
{
  id: 'vues', title: 'Vues & confidentialité', icon: '🛡️', cm: 'CM5', hot: true,
  desc: 'CREATE VIEW, utilisation, mise à jour via une vue, utilisateurs, GRANT/REVOKE, mécanismes de sécurité.',
  lesson: [
    { h: 'Une vue = une requête nommée', b: 'Une **vue** est une **table virtuelle** : le résultat d’une requête à laquelle on donne un nom. On l’utilise **partout où on met une table** (SELECT, UPDATE, DELETE, INSERT, GRANT).', code: 'CREATE OR REPLACE VIEW nombreMatchs (idEquipe, nomEquipe, nombreMatch)\nAS SELECT Equipe.idEquipe, nomEquipe, COUNT(*)\nFROM Equipe JOIN Matchs\n  ON Equipe.idEquipe = Matchs.idEquipe1 OR Equipe.idEquipe = Matchs.idEquipe2\nGROUP BY Equipe.idEquipe, nomEquipe;\n\nSELECT * FROM nombreMatchs;\nDROP VIEW nombreMatchs;    -- ne supprime PAS les données\nRENAME TABLE nombreMatchs TO nombreMatchsEquipe;' },
    { h: 'Pourquoi des vues ?', b: '- **Effet macro** : remplacer une requête compliquée par une requête simple\n- **Confidentialité** : ne montrer que certaines colonnes / lignes\n- **Contraintes d’intégrité**\n- **Indépendance logique** entre les tables' },
    { h: 'Modifier à travers une vue', b: 'INSERT / UPDATE / DELETE via une vue sont possibles **seulement si** la vue ne contient **pas** :\n- d’opérateur ensembliste (UNION, MINUS, INTERSECT)\n- de DISTINCT\n- de fonction d’agrégation comme attribut\n- de GROUP BY\n- de jointure (une **seule** table)', trap: 'La vue `nombreMatchs` (jointure + COUNT + GROUP BY) n’est donc **pas** modifiable.' },
    { h: 'Utilisateurs & droits', b: 'Mécanismes de confidentialité : **vues**, **comptes utilisateurs et rôles** ; contrôle d’accès discrétionnaire (DAC), obligatoire (MAC), par rôles (RBAC) ; sécurité au niveau des **lignes** et des **colonnes** ; **chiffrement** au repos ou en transit.', code: "CREATE USER 'userTesteur'@'localhost' IDENTIFIED BY '123456';\nGRANT SELECT, INSERT ON ski.Club TO 'userTesteur'@'localhost';\nREVOKE INSERT ON ski.Club FROM 'userTesteur'@'localhost';\n\n-- confidentialité : on donne accès à une vue, pas à la table\nCREATE VIEW EmployesPublic AS SELECT Id, Nom FROM Employes;\nGRANT SELECT ON entreprise.EmployesPublic TO 'stagiaire'@'localhost';", b2: '`GRANT … TO` / `REVOKE … FROM` (DCL).' }
  ],
  fiche: `## Vues
\`\`\`sql
CREATE [OR REPLACE] VIEW nom [(col1, …)] AS requête;
SELECT … FROM nom WHERE …;
DROP VIEW nom;   -- les données restent
\`\`\`
Intérêts : effet macro · confidentialité · intégrité · indépendance logique.
## Vue modifiable (INSERT/UPDATE/DELETE)
Une seule table, sans DISTINCT, sans agrégat, sans GROUP BY, sans UNION/INTERSECT/MINUS.
## Droits (DCL)
\`GRANT SELECT, INSERT ON base.table TO 'user'@'localhost';\`
\`REVOKE INSERT ON base.table FROM 'user'@'localhost';\`
## Mécanismes de confidentialité
Vues · comptes & rôles · DAC / MAC / RBAC · row-level & column-level security · chiffrement (au repos, en transit).`,
  levels: [
    { title: 'Comprendre les vues', diff: 1, ex: [
      { t: 'qcm', q: 'Une vue, c’est…', opts: ['Une table virtuelle : une requête à laquelle on a donné un nom', 'Une copie physique d’une table', 'Un index pour accélérer les requêtes', 'Un utilisateur de la base'], a: 0, tag: 'vues' },
      { t: 'tf', q: '`DROP VIEW nombreMatchs;` supprime aussi les matchs de la table Matchs.', a: false, exp: 'La suppression d’une vue n’entraîne pas la suppression des données.', tag: 'vues' },
      { t: 'multi', q: 'Intérêts des vues cités en cours :', opts: ['Effet macro (simplifier une requête compliquée)', 'Confidentialité', 'Indépendance logique', 'Contraintes d’intégrité', 'Rendre les requêtes plus rapides à coup sûr'], a: [0, 1, 2, 3], tag: 'vues' },
      { t: 'fill', q: 'Complète la création de la vue.', code: '___ JoueursPSG ___\nSELECT nom, prenom FROM Joueur WHERE idEquipe = 1;', opts: ['CREATE VIEW', 'AS', 'CREATE TABLE', 'FROM', 'WITH'], a: ['CREATE VIEW', 'AS'], tag: 'vues' },
      { t: 'qcm', q: 'Pour donner le droit de lecture sur une table à un utilisateur :', opts: ["GRANT SELECT ON ski.Club TO 'u'@'localhost';", "REVOKE SELECT ON ski.Club TO 'u'@'localhost';", "ALLOW SELECT ON ski.Club FOR 'u';", "GRANT READ ON ski.Club FROM 'u';"], a: 0, optsCode: true, tag: 'droits' },
      { t: 'match', q: 'Associe chaque mécanisme à son rôle', pairs: [['Vue', 'Montrer seulement certaines colonnes/lignes'], ['GRANT', 'Donner un droit'], ['REVOKE', 'Retirer un droit'], ['Chiffrement', 'Protéger les données au repos / en transit']], tag: 'droits' }
    ] },
    { title: 'Créer et utiliser des vues', diff: 2, ex: [
      { t: 'multi', q: 'Une vue n’accepte pas INSERT/UPDATE/DELETE si elle contient…', opts: ['Une jointure', 'GROUP BY', 'DISTINCT', 'Une fonction d’agrégation', 'Une clause WHERE'], a: [0, 1, 2, 3], why: { 4: 'WHERE est autorisé : `CREATE VIEW v AS SELECT * FROM Joueur WHERE idEquipe = 1` est modifiable.' }, tag: 'vues-maj' },
      { t: 'qcm', q: 'La vue `nombreMatchs` du cours est-elle modifiable ?', opts: ['Non : jointure + COUNT + GROUP BY', 'Oui, toutes les vues le sont', 'Oui, car elle a des noms de colonnes', 'Non, car elle n’a pas de WHERE'], a: 0, tag: 'vues-maj' },
      { t: 'sql', db: 'foot', q: 'Crée la vue **nombreMatchs**(idEquipe, nomEquipe, nombreMatch) du cours : pour chaque équipe, son nombre de matchs (domicile ou extérieur).', sol: 'CREATE VIEW nombreMatchs (idEquipe, nomEquipe, nombreMatch) AS\nSELECT Equipe.idEquipe, nomEquipe, COUNT(*)\nFROM Equipe JOIN Matchs ON Equipe.idEquipe = Matchs.idEquipe1 OR Equipe.idEquipe = Matchs.idEquipe2\nGROUP BY Equipe.idEquipe, nomEquipe;', check: ['SELECT * FROM nombreMatchs ORDER BY 1'], checkHint: 'On lit ta vue avec `SELECT * FROM nombreMatchs` : son contenu ne correspond pas.', tag: 'vues' },
      { t: 'sql', db: 'foot', setup: 'CREATE VIEW nombreMatchs (idEquipe, nomEquipe, nombreMatch) AS SELECT Equipe.idEquipe, nomEquipe, COUNT(*) FROM Equipe JOIN Matchs ON Equipe.idEquipe = Matchs.idEquipe1 OR Equipe.idEquipe = Matchs.idEquipe2 GROUP BY Equipe.idEquipe, nomEquipe;', q: 'La vue **nombreMatchs**(idEquipe, nomEquipe, nombreMatch) existe déjà. En l’utilisant, affiche le **nom des équipes** qui ont **plus de 5 matchs**.', sol: 'SELECT nomEquipe FROM nombreMatchs WHERE nombreMatch > 5;', must: [{ re: 'nombreMatchs', msg: 'Utilise la vue <code>nombreMatchs</code> (c’est tout l’intérêt : l’effet macro).' }], tag: 'vues' },
      { t: 'sql', db: 'loc', q: 'Pour la confidentialité, crée la vue **EmployesPublic** qui montre seulement **Id** et **Nom** des employés (pas l’âge ni le salaire).', sol: 'CREATE VIEW EmployesPublic AS SELECT Id, Nom FROM Employes;', check: ['SELECT * FROM EmployesPublic ORDER BY 1'], tag: 'vues' },
      { t: 'sql', db: 'foot', setup: 'CREATE VIEW nombreMatchs AS SELECT idEquipe FROM Equipe;', q: 'Supprime la vue **nombreMatchs**.', sol: 'DROP VIEW nombreMatchs;', check: ["SELECT COUNT(*) FROM sqlite_master WHERE type = 'view'", 'SELECT COUNT(*) FROM Equipe'], tag: 'vues' }
    ] }
  ]
},
{
  id: 'csharp', title: 'C# ↔ MySQL', icon: '💻', cm: 'CM5', hot: true,
  desc: 'Se connecter à MySQL depuis un programme C# (Visual Studio) : connexion, commande, lecture du résultat.',
  lesson: [
    { h: 'Les 5 étapes', b: 'Ton programme C# est un **client** du SGBD. Pour envoyer une requête :\n1. Établir un **canal** de communication (`MySqlConnection`)\n2. **Ouvrir** la connexion (`Open()`)\n3. **Envoyer** une requête SQL (`MySqlCommand`)\n4. **Récupérer** le résultat dans des variables C# (`MySqlDataReader`)\n5. **Fermer** la connexion (`Close()`)\nPré-requis : paquet NuGet **MySql.Data** + `using MySql.Data.MySqlClient;`' },
    { h: '1-2-5 : connexion', b: '', lang: 'csharp', code: 'using System;\nusing MySql.Data.MySqlClient;\n\nstring connectionString = "SERVER=localhost;PORT=3306;" +\n                          "DATABASE=ski;" +\n                          "UID=userTesteur;PASSWORD=123456;";\nMySqlConnection maConnection = new MySqlConnection(connectionString);\nmaConnection.Open();\n\n// étapes 3 et 4\n\nmaConnection.Close();', trap: 'Les mots-clés de la chaîne : **SERVER, PORT, DATABASE, UID, PASSWORD**, séparés par des **;**. Port MySQL par défaut : **3306**.' },
    { h: '3 : envoyer la requête', b: '', lang: 'csharp', code: 'MySqlCommand command = maConnection.CreateCommand();\ncommand.CommandText = "SELECT * FROM Club;";\nMySqlDataReader reader;\nreader = command.ExecuteReader();' },
    { h: '4 : lire le résultat', b: 'Le `reader` contient les lignes du résultat. `reader.Read()` passe à la ligne suivante (et renvoie `false` à la fin). Dans une ligne, chaque valeur s’obtient **par indice** (0 = 1re colonne) — ce n’est pas un tableau !\n- `GetValue(i)` si on ne connaît pas le type\n- `GetString(i)`, `GetInt32(i)`, `GetDouble(i)`, `GetBoolean(i)`…\n- `reader.FieldCount` = nombre de colonnes', lang: 'csharp', code: 'string[] valueString = new string[reader.FieldCount];\nwhile (reader.Read())\n{\n    for (int i = 0; i < reader.FieldCount; i++)\n    {\n        valueString[i] = reader.GetValue(i).ToString();\n        Console.Write(valueString[i] + "\\t");\n    }\n    Console.WriteLine();\n}' },
    { h: 'Bonus (hors slides)', b: 'Pour une requête qui **ne renvoie pas de lignes** (INSERT, UPDATE, DELETE) : `command.ExecuteNonQuery()` (renvoie le nombre de lignes touchées). Pour **une seule valeur** (COUNT…) : `command.ExecuteScalar()`. Pense aussi à `reader.Close()` avant de réutiliser la connexion.', lang: 'csharp', code: 'command.CommandText = "UPDATE Stade SET prixBillet = 80 WHERE idStade = 1;";\nint nb = command.ExecuteNonQuery();\n\ncommand.CommandText = "SELECT COUNT(*) FROM Joueur;";\nint total = Convert.ToInt32(command.ExecuteScalar());' }
  ],
  fiche: `## Les 5 étapes
1. \`MySqlConnection maConnection = new MySqlConnection(chaine);\`
2. \`maConnection.Open();\`
3. \`MySqlCommand command = maConnection.CreateCommand();\` · \`command.CommandText = "SELECT …";\` · \`MySqlDataReader reader = command.ExecuteReader();\`
4. \`while (reader.Read()) { … reader.GetString(0) … }\`
5. \`maConnection.Close();\`
## Chaîne de connexion
\`"SERVER=localhost;PORT=3306;DATABASE=maBase;UID=monUser;PASSWORD=monMdp;"\`
## Lire une ligne
\`GetValue(i)\` (type inconnu, puis \`.ToString()\`) · \`GetString(i)\` · \`GetInt32(i)\` · \`GetDouble(i)\` · \`GetBoolean(i)\` — i commence à **0** · \`reader.FieldCount\` = nb de colonnes
## Programme type
\`\`\`csharp
using System;
using MySql.Data.MySqlClient;

class Program
{
    static void Main(string[] args)
    {
        MySqlConnection maConnection = new MySqlConnection(
            "SERVER=localhost;PORT=3306;DATABASE=championnat;UID=etudiant;PASSWORD=azerty;");
        maConnection.Open();
        MySqlCommand command = maConnection.CreateCommand();
        command.CommandText = "SELECT nomEquipe, ville FROM Equipe;";
        MySqlDataReader reader = command.ExecuteReader();
        while (reader.Read())
        {
            Console.WriteLine(reader.GetString(0) + " - " + reader.GetString(1));
        }
        reader.Close();
        maConnection.Close();
    }
}
\`\`\`
## Bonus
INSERT/UPDATE/DELETE ⇒ \`ExecuteNonQuery()\` · une valeur ⇒ \`ExecuteScalar()\``,
  levels: [
    { title: 'Les étapes', diff: 1, ex: [
      { t: 'order', q: 'Remets les 5 étapes dans l’ordre', tokens: ['Créer le canal (MySqlConnection)', 'Ouvrir la connexion', 'Envoyer la requête', 'Lire le résultat', 'Fermer la connexion'], tag: 'cs-etapes' },
      { t: 'qcm', q: 'Quel paquet NuGet installer pour parler à MySQL depuis C# ?', opts: ['MySql.Data', 'System.Data.SqlClient', 'MySqlWorkbench', 'EntityMySQL.Core'], a: 0, tag: 'cs-conn' },
      { t: 'qcm', q: 'Quelle directive ajouter en haut du fichier ?', opts: ['`using MySql.Data.MySqlClient;`', '`using MySqlWorkbench;`', '`import mysql;`', '`#include <mysql.h>`'], a: 0, tag: 'cs-conn' },
      { t: 'match', q: 'Associe chaque élément de la chaîne de connexion', pairs: [['SERVER', 'localhost'], ['PORT', '3306'], ['DATABASE', 'Nom de la base'], ['UID', 'Nom d’utilisateur']], tag: 'cs-conn' },
      { t: 'tf', q: 'Le `MySqlDataReader` est un tableau contenant toutes les lignes du résultat.', a: false, exp: 'Il se lit **ligne par ligne** avec `Read()` ; dans une ligne, on accède aux valeurs par indice (« non ce n’est pas un tableau »).', tag: 'cs-reader' },
      { t: 'qcm', q: 'Que renvoie `reader.Read()` quand il n’y a plus de ligne ?', opts: ['false', 'null', 'Une exception', '-1'], a: 0, exp: 'D’où la boucle `while (reader.Read())`.', tag: 'cs-reader' },
      { t: 'qcm', q: 'Que vaut `reader.FieldCount` après `SELECT nomEquipe, ville, entraineur FROM Equipe` ?', opts: ['3 (nombre de colonnes)', 'Le nombre de lignes', '0', 'Le nombre de tables'], a: 0, tag: 'cs-reader' }
    ] },
    { title: 'Compléter le code', diff: 2, ex: [
      { t: 'code', lang: 'csharp', q: 'Complète la création et l’ouverture de la connexion.', template: 'MySqlConnection maConnection = {{0}} MySqlConnection(\n  "SERVER=localhost;PORT={{1}};DATABASE=ski;UID=userTesteur;PASSWORD=123456;");\nmaConnection.{{2}};\n// ...\nmaConnection.{{3}};', blanks: [['new'], ['3306'], ['Open()'], ['Close()']], distract: ['Start()', '8080', 'Connect()', 'End()'], tag: 'cs-conn' },
      { t: 'code', lang: 'csharp', q: 'Complète l’envoi de la requête.', template: 'MySqlCommand command = maConnection.{{0}};\ncommand.{{1}} = "SELECT * FROM Club;";\nMySqlDataReader reader = command.{{2}};', blanks: [['CreateCommand()'], ['CommandText'], ['ExecuteReader()']], distract: ['NewCommand()', 'Query', 'Execute()', 'Text'], tag: 'cs-cmd' },
      { t: 'code', lang: 'csharp', q: 'Complète la lecture du résultat (code du cours).', template: 'string[] valueString = new string[reader.{{0}}];\n{{1}} (reader.{{2}})\n{\n    for (int i = 0; i < reader.FieldCount; i++)\n    {\n        valueString[i] = reader.{{3}}(i).ToString();\n        Console.Write(valueString[i] + "\\t");\n    }\n    Console.WriteLine();\n}', blanks: [['FieldCount'], ['while'], ['Read()'], ['GetValue']], distract: ['Length', 'if', 'Next()', 'GetRow'], tag: 'cs-reader' },
      { t: 'qcm', q: 'Requête : `SELECT idStade, nom, prixBillet FROM Stade`. Comment lire le **nom** (texte) ?', opts: ['reader.GetString(1)', 'reader.GetString(2)', 'reader["nom"][1]', 'reader.GetInt32(1)'], a: 0, exp: 'Les indices commencent à **0** : idStade = 0, nom = 1, prixBillet = 2.', optsCode: true, lang: 'csharp', tag: 'cs-reader' },
      { t: 'qcm', q: 'Et le **prixBillet** (FLOAT) ?', opts: ['reader.GetDouble(2)', 'reader.GetInt32(2)', 'reader.GetString(3)', 'reader.GetDouble(3)'], a: 0, optsCode: true, lang: 'csharp', tag: 'cs-reader' },
      { t: 'qcm', q: 'Bonus : pour exécuter un `INSERT INTO …` depuis C#, on utilise…', opts: ['command.ExecuteNonQuery()', 'command.ExecuteReader()', 'reader.Read()', 'maConnection.Insert()'], a: 0, optsCode: true, lang: 'csharp', exp: 'ExecuteNonQuery renvoie le nombre de lignes modifiées (pas de reader). Hors slides, mais très utile en projet.', tag: 'cs-exec' },
      { t: 'code', lang: 'csharp', q: 'Affiche « nom prénom » de chaque joueur (`SELECT nom, prenom FROM Joueur`).', template: 'while (reader.Read())\n{\n    string nom = reader.{{0}}(0);\n    string prenom = reader.GetString({{1}});\n    Console.{{2}}(nom + " " + prenom);\n}', blanks: [['GetString'], ['1'], ['WriteLine']], distract: ['GetInt32', '2', 'ReadLine'], tag: 'cs-reader' }
    ] },
    { title: 'Écrire le programme', diff: 3, ex: [
      { t: 'write', q: 'Écris le **programme complet** (usings, classe, Main) qui se connecte à la base **championnat** (serveur **localhost**, port **3306**, utilisateur **etudiant**, mot de passe **azerty**), exécute `SELECT nomEquipe, ville FROM Equipe` et affiche chaque ligne sous la forme `nom - ville`, puis ferme la connexion.', start: 'using System;\n\n', sol: 'using System;\nusing MySql.Data.MySqlClient;\n\nclass Program\n{\n    static void Main(string[] args)\n    {\n        MySqlConnection maConnection = new MySqlConnection(\n            "SERVER=localhost;PORT=3306;DATABASE=championnat;UID=etudiant;PASSWORD=azerty;");\n        maConnection.Open();\n        MySqlCommand command = maConnection.CreateCommand();\n        command.CommandText = "SELECT nomEquipe, ville FROM Equipe;";\n        MySqlDataReader reader = command.ExecuteReader();\n        while (reader.Read())\n        {\n            Console.WriteLine(reader.GetString(0) + " - " + reader.GetString(1));\n        }\n        reader.Close();\n        maConnection.Close();\n    }\n}',
        must: [
          { re: 'using\\s+MySql\\.Data\\.MySqlClient\\s*;', label: '<code>using MySql.Data.MySqlClient;</code>' },
          { re: 'static\\s+void\\s+Main\\s*\\(', label: 'La méthode <code>static void Main(string[] args)</code>' },
          { re: 'new\\s+MySqlConnection\\s*\\(', label: 'Créer la connexion : <code>new MySqlConnection(…)</code>' },
          { re: 'SERVER\\s*=\\s*localhost', flags: 'i', label: '<code>SERVER=localhost</code> dans la chaîne' },
          { re: 'PORT\\s*=\\s*3306', flags: 'i', label: '<code>PORT=3306</code>' },
          { re: 'DATABASE\\s*=\\s*championnat', flags: 'i', label: '<code>DATABASE=championnat</code>' },
          { re: 'UID\\s*=\\s*etudiant', flags: 'i', label: '<code>UID=etudiant</code>' },
          { re: 'PASSWORD\\s*=\\s*azerty', flags: 'i', label: '<code>PASSWORD=azerty</code>' },
          { re: '\\.Open\\s*\\(\\s*\\)', label: 'Ouvrir : <code>maConnection.Open();</code>' },
          { re: '\\.CreateCommand\\s*\\(\\s*\\)', label: 'Créer la commande : <code>CreateCommand()</code>' },
          { re: 'CommandText\\s*=\\s*"\\s*SELECT\\s+nomEquipe\\s*,\\s*ville\\s+FROM\\s+Equipe', flags: 'i', label: 'La requête dans <code>CommandText</code>' },
          { re: '\\.ExecuteReader\\s*\\(\\s*\\)', label: 'Exécuter : <code>ExecuteReader()</code>' },
          { re: 'while\\s*\\(\\s*\\w+\\.Read\\s*\\(\\s*\\)\\s*\\)', label: 'La boucle <code>while (reader.Read())</code>' },
          { re: '\\.Get(String|Value)\\s*\\(\\s*0\\s*\\)', label: 'Lire la colonne 0 (<code>GetString(0)</code>)' },
          { re: '\\.Get(String|Value)\\s*\\(\\s*1\\s*\\)', label: 'Lire la colonne 1 (<code>GetString(1)</code>)' },
          { re: 'Console\\.Write(Line)?\\s*\\(', label: 'Afficher avec <code>Console.WriteLine</code>' },
          { re: '"\\s*-\\s*"', label: 'Le séparateur <code>" - "</code>' },
          { re: '\\.Close\\s*\\(\\s*\\)', label: 'Fermer : <code>Close()</code>' }
        ],
        order: [
          { re: '\\.Open\\s*\\(', msg: '<code>Open()</code> doit être appelé avant d’exécuter la requête.' },
          { re: '\\.ExecuteReader\\s*\\(', msg: '<code>ExecuteReader()</code> doit venir après <code>Open()</code> et avant la lecture.' },
          { re: 'while\\s*\\(', msg: 'La boucle de lecture doit venir après <code>ExecuteReader()</code>.' },
          { re: 'maConnection\\.Close|connection\\.Close|conn\\w*\\.Close', msg: 'Ferme la connexion à la fin.' }
        ], tag: 'cs-etapes' },
      { t: 'write', q: 'Écris le code (à partir d’une connexion `maConnection` **déjà ouverte**) qui affiche, pour chaque stade, `nom : prix €` à partir de la requête `SELECT nom, prixBillet FROM Stade`. Lis le prix avec **GetDouble**.', sol: 'MySqlCommand command = maConnection.CreateCommand();\ncommand.CommandText = "SELECT nom, prixBillet FROM Stade;";\nMySqlDataReader reader = command.ExecuteReader();\nwhile (reader.Read())\n{\n    string nom = reader.GetString(0);\n    double prix = reader.GetDouble(1);\n    Console.WriteLine(nom + " : " + prix + " €");\n}\nreader.Close();',
        must: [
          { re: 'CreateCommand\\s*\\(\\s*\\)', label: '<code>maConnection.CreateCommand()</code>' },
          { re: 'CommandText\\s*=\\s*"\\s*SELECT\\s+nom\\s*,\\s*prixBillet\\s+FROM\\s+Stade', flags: 'i', label: 'La requête dans <code>CommandText</code>' },
          { re: 'ExecuteReader\\s*\\(\\s*\\)', label: '<code>ExecuteReader()</code>' },
          { re: 'while\\s*\\(\\s*\\w+\\.Read\\s*\\(\\s*\\)\\s*\\)', label: '<code>while (reader.Read())</code>' },
          { re: 'GetString\\s*\\(\\s*0\\s*\\)', label: 'Le nom avec <code>GetString(0)</code>' },
          { re: 'GetDouble\\s*\\(\\s*1\\s*\\)', label: 'Le prix avec <code>GetDouble(1)</code> (indice 1 !)' },
          { re: 'Console\\.Write(Line)?\\s*\\(', label: 'L’affichage <code>Console.WriteLine</code>' }
        ], tag: 'cs-reader' },
      { t: 'write', q: 'Bonus (hors slides) : avec la connexion `maConnection` ouverte, **ajoute** le stade (9, \'Rennes\', \'Roazhon Park\', 29778, 40) avec `ExecuteNonQuery`, puis affiche le nombre de lignes insérées.', sol: 'MySqlCommand command = maConnection.CreateCommand();\ncommand.CommandText = "INSERT INTO Stade VALUES (9, \'Rennes\', \'Roazhon Park\', 29778, 40);";\nint nb = command.ExecuteNonQuery();\nConsole.WriteLine(nb + " ligne(s) insérée(s)");',
        must: [
          { re: 'CreateCommand\\s*\\(\\s*\\)', label: '<code>CreateCommand()</code>' },
          { re: 'CommandText\\s*=\\s*"\\s*INSERT\\s+INTO\\s+Stade', flags: 'i', label: 'Un <code>INSERT INTO Stade …</code> dans CommandText' },
          { re: "Roazhon Park", label: 'Les valeurs du stade (Roazhon Park…) entre apostrophes dans la requête' },
          { re: 'ExecuteNonQuery\\s*\\(\\s*\\)', label: '<code>ExecuteNonQuery()</code> (pas de reader pour un INSERT)' },
          { re: 'int\\s+\\w+\\s*=\\s*\\w+\\.ExecuteNonQuery|Console\\.Write(Line)?\\s*\\([^)]*ExecuteNonQuery', label: 'Récupérer le nombre de lignes renvoyé par ExecuteNonQuery' },
          { re: 'Console\\.Write(Line)?\\s*\\(', label: 'L’affichage' }
        ], tag: 'cs-exec' }
    ] }
  ]
}
]);

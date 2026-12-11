// Leçons « vidéo » : vues, C#, méthode d'examen
(function () {
const T = (name, cols, rows, o) => Object.assign({ name, cols, rows }, o || {});

Revise.videos('bdd', {

// ============================================================ VUES
vues: [
  { h: 'Une requête qui porte un nom', v: { type: 'title', e: '🛡️', t: 'Les vues', sub: 'tables virtuelles et confidentialité' },
    say: [
      'Une vue, c’est une requête SELECT à laquelle on donne un nom, et qu’on enregistre dans la base.',
      'Ensuite, on l’utilise exactement comme une table. Mais elle ne stocke aucune donnée : c’est une table virtuelle, recalculée à chaque utilisation.'
    ] },
  { h: 'Créer et utiliser une vue',
    v: { type: 'code', code: 'CREATE VIEW nbJoueurs (idEquipe, total) AS\nSELECT idEquipe, COUNT(*)\nFROM Joueur\nGROUP BY idEquipe;\n\nSELECT * FROM nbJoueurs WHERE total > 2;\n\nDROP VIEW nbJoueurs;', steps: { 0: { hl: [1] }, 1: { hl: [2, 3, 4] }, 2: { hl: [6] }, 3: { hl: [8] } } },
    say: [
      'CREATE VIEW, le nom de la vue, éventuellement les noms de ses colonnes entre parenthèses, puis AS.',
      'Ensuite, la requête SELECT qui définit son contenu.',
      'On l’interroge comme une table : SELECT étoile FROM la vue, avec un WHERE si besoin. Une requête compliquée devient une requête simple.',
      'DROP VIEW supprime la vue, mais pas les données des tables : elles n’ont jamais été copiées.'
    ], note: '`CREATE OR REPLACE VIEW` remplace la vue si elle existe déjà.' },
  { h: 'À quoi servent les vues ?',
    v: { type: 'points', items: [
      { e: '🧩', t: '**Simplifier** : cacher une requête compliquée (effet macro)' },
      { e: '🔐', t: '**Confidentialité** : ne montrer que certaines colonnes ou lignes' },
      { e: '🧱', t: '**Indépendance logique** : les tables changent, la vue reste' },
      { e: '✅', t: '**Intégrité** : contrôler ce qu’on peut modifier' }] },
    say: [
      'Simplifier : une jointure avec un GROUP BY se résume à un simple nom.',
      'La confidentialité : on donne accès à une vue qui ne montre pas le salaire, au lieu de donner accès à toute la table.',
      'L’indépendance logique : si on réorganise les tables, il suffit de réécrire la vue, et les programmes qui l’utilisent continuent de marcher.',
      'Et l’intégrité : une vue peut limiter ce qu’un utilisateur a le droit de modifier.'
    ] },
  { h: 'Peut-on modifier à travers une vue ?',
    v: { type: 'points', items: [
      { e: '✅', t: 'Oui si la vue porte sur **une seule table**, sans…' },
      { e: '❌', t: '`DISTINCT`' },
      { e: '❌', t: '`GROUP BY` ou fonction d’agrégat' },
      { e: '❌', t: 'jointure' },
      { e: '❌', t: '`UNION`, `INTERSECT`, `MINUS`' }] },
    say: [
      'On peut faire INSERT, UPDATE ou DELETE à travers une vue, à condition que le SGBD sache à quelle ligne de quelle table ça correspond.',
      'Donc pas de DISTINCT, qui fusionne des lignes,',
      'pas de GROUP BY ni d’agrégat, car une ligne de la vue résume plusieurs lignes,',
      'pas de jointure, car la ligne viendrait de plusieurs tables,',
      'et pas d’opérateur ensembliste.'
    ] },
  { h: 'Utilisateurs et droits',
    v: { type: 'code', code: "CREATE USER 'stagiaire'@'localhost' IDENTIFIED BY 'mdp';\n\nCREATE VIEW EmployesPublic AS\n  SELECT Id, Nom FROM Employes;\n\nGRANT SELECT ON entreprise.EmployesPublic\n  TO 'stagiaire'@'localhost';\n\nREVOKE SELECT ON entreprise.EmployesPublic\n  FROM 'stagiaire'@'localhost';", steps: { 0: { hl: [1] }, 1: { hl: [3, 4] }, 2: { hl: [6, 7] }, 3: { hl: [9, 10] } } },
    say: [
      'CREATE USER crée un compte, avec son mot de passe.',
      'On crée une vue qui ne montre que l’identifiant et le nom des employés : pas le salaire.',
      'GRANT donne un droit, ici le droit de lire, sur la vue seulement. Le stagiaire ne verra jamais la table complète.',
      'REVOKE retire un droit déjà donné.'
    ], note: 'Autres mécanismes : rôles (RBAC), contrôle discrétionnaire (DAC) ou obligatoire (MAC), chiffrement.' }
],

// ============================================================ C#
csharp: [
  { h: 'Parler à MySQL depuis un programme', v: { type: 'boxes', items: [{ e: '💻', t: 'Programme C#', attrs: ['client'] }, { link: 'connexion + requêtes', l: '', r: '', at: 0 }, { e: '⚙️', t: 'Serveur MySQL', attrs: ['base « ski »'], at: 0 }] },
    say: [
      'Jusqu’ici, tu écrivais tes requêtes directement dans MySQL. Mais une vraie application, en C# par exemple, doit les envoyer elle-même.',
      'Ton programme devient un client du SGBD : il se connecte, envoie une requête SQL sous forme de texte, et récupère le résultat dans des variables.'
    ] },
  { h: 'Les 5 étapes',
    v: { type: 'flow', items: ['Créer le canal : MySqlConnection', 'Ouvrir : Open()', 'Envoyer la requête : MySqlCommand', 'Lire le résultat : MySqlDataReader', 'Fermer : Close()'], steps: { 0: { upto: 1, on: [0, 1] }, 1: { upto: 3, on: [2, 3] }, 2: { upto: 4, on: 4 } } },
    say: [
      'Il y a toujours cinq étapes. D’abord, créer un canal de communication avec le serveur, puis l’ouvrir.',
      'Ensuite, envoyer la requête, et récupérer le résultat ligne par ligne.',
      'Et enfin, fermer la connexion. Il faut avoir installé le paquet MySql.Data et écrire using MySql.Data.MySqlClient en haut du fichier.'
    ] },
  { h: 'Étapes 1, 2 et 5 : la connexion',
    v: { type: 'code', lang: 'csharp', code: 'using MySql.Data.MySqlClient;\n\nstring connectionString = "SERVER=localhost;PORT=3306;" +\n    "DATABASE=ski;UID=userTesteur;PASSWORD=123456;";\nMySqlConnection maConnection = new MySqlConnection(connectionString);\nmaConnection.Open();\n// ... étapes 3 et 4 ...\nmaConnection.Close();', steps: { 0: { hl: [1] }, 1: { hl: [3, 4] }, 2: { hl: [5] }, 3: { hl: [6, 8] } } },
    say: [
      'On commence par importer la bibliothèque MySQL.',
      'La chaîne de connexion décrit où et comment se connecter : SERVER, l’adresse du serveur ; PORT, trois mille trois cent six par défaut ; DATABASE, la base ; UID et PASSWORD, l’utilisateur et son mot de passe. Chaque paramètre est séparé par un point-virgule.',
      'On crée l’objet MySqlConnection avec cette chaîne : c’est le canal.',
      'Open ouvre la connexion, et Close la ferme à la fin.'
    ], note: 'Les 5 mots-clés de la chaîne : **SERVER, PORT, DATABASE, UID, PASSWORD**.' },
  { h: 'Étape 3 : envoyer la requête',
    v: { type: 'code', lang: 'csharp', code: 'MySqlCommand command = maConnection.CreateCommand();\ncommand.CommandText = "SELECT nom, prenom FROM Skieur;";\nMySqlDataReader reader = command.ExecuteReader();', steps: { 0: { hl: [1] }, 1: { hl: [2] }, 2: { hl: [3] } } },
    say: [
      'La connexion fabrique une commande avec CreateCommand.',
      'On met le texte de la requête SQL dans CommandText. C’est une simple chaîne de caractères.',
      'ExecuteReader envoie la requête au serveur, et renvoie un lecteur, le reader, qui permet de parcourir le résultat.'
    ] },
  { h: 'Étape 4 : lire le résultat',
    v: { type: 'tables', items: [T('Résultat (reader)', ['0 : nom', '1 : prenom'], [['Pinturault', 'Alexis'], ['Worley', 'Tessa'], ['Clarey', 'Johan']], { steps: { 0: { rows: [0] }, 1: { rows: [0], cells: [[0, 0], [0, 1]] }, 2: { rows: [1] }, 3: { rows: [2] }, 4: { rows: [], strike: [] } } }),
      { code: 'while (reader.Read())\n{\n    string nom = reader.GetString(0);\n    string prenom = reader.GetString(1);\n    Console.WriteLine(nom + " " + prenom);\n}', lang: 'csharp', steps: { 0: { hl: [1] }, 1: { hl: [3, 4] }, 2: { hl: [1, 5] }, 4: { hl: [1] } } }] },
    say: [
      'Le reader est comme un curseur posé avant la première ligne. reader point Read le fait avancer sur la ligne suivante.',
      'Dans la ligne courante, on lit chaque colonne par son numéro, en commençant à zéro : GetString zéro pour le nom, GetString un pour le prénom.',
      'On met Read dans une boucle while : à chaque tour, on passe à la ligne suivante et on l’affiche.',
      'Et ainsi de suite jusqu’à la dernière ligne.',
      'Quand il n’y a plus de ligne, Read renvoie false, et la boucle s’arrête.'
    ], note: 'Type inconnu → `GetValue(i)`. Nombre de colonnes → `reader.FieldCount`. Sinon `GetInt32`, `GetDouble`, `GetBoolean`…' },
  { h: 'Le programme complet',
    v: { type: 'code', lang: 'csharp', code: 'MySqlConnection maConnection = new MySqlConnection(connectionString);\nmaConnection.Open();\nMySqlCommand command = maConnection.CreateCommand();\ncommand.CommandText = "SELECT * FROM Club;";\nMySqlDataReader reader = command.ExecuteReader();\nwhile (reader.Read())\n{\n    for (int i = 0; i < reader.FieldCount; i++)\n        Console.Write(reader.GetValue(i).ToString() + "\\t");\n    Console.WriteLine();\n}\nreader.Close();\nmaConnection.Close();', steps: { 0: { hl: [1, 2] }, 1: { hl: [3, 4, 5] }, 2: { hl: [6, 8, 9, 10] }, 3: { hl: [12, 13] } } },
    say: [
      'Voici tout assemblé. Connexion et ouverture.',
      'Création de la commande, texte de la requête, exécution.',
      'Double boucle : le while parcourt les lignes, le for parcourt les colonnes de chaque ligne grâce à FieldCount, et GetValue lit chaque valeur sans connaître son type.',
      'Enfin, on ferme le reader, puis la connexion.'
    ] },
  { h: 'Bonus : modifier des données',
    v: { type: 'code', lang: 'csharp', code: 'command.CommandText = "UPDATE Stade SET prixBillet = 80 WHERE idStade = 1;";\nint nb = command.ExecuteNonQuery();\n\ncommand.CommandText = "SELECT COUNT(*) FROM Joueur;";\nint total = Convert.ToInt32(command.ExecuteScalar());', steps: { 0: { hl: [1, 2] }, 1: { hl: [4, 5] } } },
    say: [
      'Pour un INSERT, un UPDATE ou un DELETE, il n’y a pas de lignes à lire : on utilise ExecuteNonQuery, qui renvoie le nombre de lignes modifiées.',
      'Et pour une requête qui renvoie une seule valeur, comme un COUNT, ExecuteScalar renvoie directement cette valeur.'
    ] }
],

// ============================================================ MÉTHODE D'EXAMEN
examen: [
  { h: 'Réussir un exercice SQL', v: { type: 'title', e: '🏁', t: 'La méthode', sub: 'pour chaque question du partiel' },
    say: [
      'Au partiel, chaque question SQL se résout avec la même méthode, en sept étapes.',
      'On va la dérouler sur un exemple : le nom des équipes et leur nombre de joueurs, uniquement pour les équipes d’au moins trois joueurs, de la plus grande à la plus petite.'
    ] },
  { h: 'Construire la requête pas à pas',
    v: { type: 'code', code: 'SELECT E.nomEquipe, COUNT(*) AS nb\nFROM Equipe E\nJOIN Joueur J ON J.idEquipe = E.idEquipe\nGROUP BY E.idEquipe, E.nomEquipe\nHAVING COUNT(*) >= 3\nORDER BY nb DESC;', steps: { 0: { show: 1, hl: [1] }, 1: { show: 3, hl: [2, 3] }, 2: { show: 4, hl: [4] }, 3: { show: 5, hl: [5] }, 4: { show: 6, hl: [6] }, 5: { show: 6 } } },
    say: [
      'Un : repère ce qu’on veut afficher. Le nom de l’équipe, et un nombre de joueurs. Ça donne le SELECT.',
      'Deux : repère les tables qui contiennent ces informations. Le nom est dans Equipe, les joueurs dans Joueur. On les relie par la clé étrangère.',
      'Trois : « pour chaque équipe », c’est un GROUP BY. On groupe par l’identifiant et le nom, puisque le nom est affiché.',
      'Quatre : « au moins trois joueurs » est une condition sur un COUNT, donc HAVING, pas WHERE.',
      'Cinq : « de la plus grande à la plus petite », c’est ORDER BY décroissant.',
      'Enfin, vérifie : faut-il un DISTINCT ? Les colonnes sont-elles dans l’ordre demandé ? As-tu testé sur les données ?'
    ] },
  { h: 'Les mots qui trahissent la requête',
    v: { type: 'points', items: [
      { e: '👥', t: '« par », « pour chaque » → `GROUP BY`' },
      { e: '🔢', t: '« au moins 3 », « plus de… » sur un nombre → `HAVING`' },
      { e: '🏆', t: '« le plus », « le moins » → `ORDER BY … DESC LIMIT 1` ou sous-requête MAX' },
      { e: '🚫', t: '« jamais », « aucun » → `NOT EXISTS`, `NOT IN`, `LEFT JOIN … IS NULL`' },
      { e: '❓', t: '« non renseigné » → `IS NULL`' },
      { e: '🔁', t: '« différents », sans doublon → `DISTINCT`' }] },
    say: [
      '« Par » ou « pour chaque » annonce un GROUP BY.',
      'Une condition sur un nombre calculé, comme « au moins trois », c’est HAVING.',
      '« Le plus » ou « le moins » : un tri décroissant avec LIMIT un, ou une sous-requête avec MAX ou MIN.',
      '« Jamais » ou « aucun » : NOT EXISTS, NOT IN, ou un LEFT JOIN avec IS NULL.',
      '« Non renseigné » : IS NULL.',
      'Et « les différents » ou « sans doublon » : DISTINCT.'
    ] },
  { h: 'Les pièges de Schooding',
    v: { type: 'points', items: [
      { e: '📐', t: 'Respecte l’**ordre des colonnes** demandé' },
      { e: '🔤', t: 'Textes **exacts** entre apostrophes : `\'Red Star Football Club\'`' },
      { e: '🔠', t: 'Mots-clés en **MAJUSCULES** quand l’énoncé l’exige' },
      { e: '🏠', t: '« à domicile » = `idEquipe1` seulement' },
      { e: '👀', t: 'Regarde le contenu des tables avant d’écrire' }] },
    say: [
      'Le correcteur automatique compare ton résultat au résultat attendu, colonne par colonne : respecte l’ordre des colonnes demandé, et n’ajoute pas de colonne en trop.',
      'Les textes doivent être écrits exactement comme dans la base, entre apostrophes.',
      'Si l’énoncé demande les mots-clés en majuscules, une requête en minuscules est comptée fausse.',
      'Dans les matchs, « à domicile » veut dire idEquipe1 uniquement ; « les matchs d’une équipe » veut dire idEquipe1 ou idEquipe2.',
      'Et surtout : fais un SELECT étoile sur chaque table avant d’écrire ta requête. Tu verras les vrais noms et les valeurs.'
    ] }
]
});
})();

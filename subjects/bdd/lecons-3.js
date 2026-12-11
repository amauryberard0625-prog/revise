// Leçons « vidéo » : SQL avancé (agrégats, jointures, sous-requêtes)
(function () {
const T = (name, cols, rows, o) => Object.assign({ name, cols, rows }, o || {});
const JCOLS = ['idJoueur', 'idEquipe', 'nom'];
const JR = [[1, 1, 'Martin'], [2, 1, 'Bernard'], [3, 1, 'Diallo'], [4, 2, 'Caqueret'], [5, 2, 'Petit'], [7, 3, 'Aubameyang'], [22, null, 'Mercier']];
const ECOLS = ['idEquipe', 'nomEquipe'];
const ER = [[1, 'Paris SG'], [2, 'Olympique Lyonnais'], [3, 'Olympique de Marseille'], [8, 'Football Club Créteil']];
const SCOLS = ['idStade', 'nom', 'nbPlaces', 'prixBillet'];
const SR = [[1, 'Parc des Princes', 48000, 75], [2, 'Groupama Stadium', 59000, 65], [3, 'Stade Vélodrome', 67000, 70], [5, 'Stade Salif-Keïta', 3000, 12]];

Revise.videos('bdd', {

// ============================================================ AGRÉGATS
agregats: [
  { h: 'Compter, additionner, regrouper', v: { type: 'title', e: '📊', t: 'Agrégats, GROUP BY, HAVING', sub: 'des statistiques sur tes données' },
    say: [
      'Jusqu’ici, une requête renvoyait des lignes existantes. Maintenant, on va calculer : combien de joueurs, quel prix moyen, quel stade le plus cher.',
      'C’est le rôle des fonctions d’agrégat, et de GROUP BY.'
    ] },
  { h: 'Les 5 fonctions d’agrégat',
    v: { type: 'tables', items: [
      T('Stade', SCOLS, SR, { pk: [0], steps: { 0: {}, 1: { cols: [3] }, 2: { cols: [3], rows: [0], dim: false, cells: [[0, 3]] }, 3: { cols: [3] } } }),
      { arrow: '', at: 1 },
      T('', ['COUNT(*)', 'MAX(prixBillet)', 'AVG(prixBillet)'], [[4, 75, 55.5]], { at: 1, steps: { 1: { cols: [0] }, 2: { cols: [1] }, 3: { cols: [2] } } })] },
    say: [
      'Une fonction d’agrégat prend plusieurs lignes et les écrase en une seule valeur.',
      'COUNT compte : COUNT étoile renvoie le nombre de lignes. Ici, quatre stades.',
      'MAX donne la plus grande valeur, MIN la plus petite. Le billet le plus cher coûte soixante-quinze euros.',
      'SUM fait la somme, et AVG la moyenne. SUM et AVG ne marchent que sur des nombres.'
    ] },
  { h: 'COUNT(*) ou COUNT(colonne) ?',
    v: { type: 'tables', items: [T('Joueur', JCOLS, JR, { pk: [0], fk: [1], steps: { 0: {}, 1: { cells: [[6, 1]], rows: [6] } } }),
      { text: 'COUNT(*) = 7', at: 0, cls: 'ok' }, { text: 'COUNT(idEquipe) = 6', at: 1, cls: 'warn' }] },
    say: [
      'COUNT étoile compte toutes les lignes : sept joueurs.',
      'COUNT d’une colonne ne compte que les lignes où cette colonne n’est pas NULL. Mercier n’a pas d’équipe, donc COUNT idEquipe donne six.',
      'Et COUNT DISTINCT compte les valeurs différentes : COUNT DISTINCT idEquipe donne trois équipes.'
    ] },
  { h: 'GROUP BY : un calcul par groupe',
    v: { type: 'tables', items: [
      { code: 'SELECT idEquipe, COUNT(*) AS nbJoueurs\nFROM Joueur\nWHERE idEquipe IS NOT NULL\nGROUP BY idEquipe;', steps: { 0: { hl: [4] }, 1: { hl: [4] }, 2: { hl: [1] } } },
      T('Joueur', JCOLS, JR.slice(0, 6), { pk: [0], steps: { 1: { color: { 0: 0, 1: 0, 2: 0, 3: 1, 4: 1, 5: 2 } } } }),
      { arrow: '', at: 2 },
      T('', ['idEquipe', 'nbJoueurs'], [[1, 3], [2, 2], [3, 1]], { at: 2, steps: { 2: { color: { 0: 0, 1: 1, 2: 2 } } } })] },
    say: [
      'Et si je veux le nombre de joueurs PAR équipe ? C’est le travail de GROUP BY.',
      'GROUP BY idEquipe range les lignes en paquets : un paquet par valeur d’idEquipe. Trois paquets, trois couleurs.',
      'Puis l’agrégat est calculé pour chaque paquet. On obtient une ligne de résultat par groupe.',
      'AS donne un nom à la colonne calculée : c’est un alias.'
    ], note: '« par », « pour chaque », « dans chaque » ⇒ **GROUP BY**.' },
  { h: 'La règle d’or du GROUP BY',
    v: { type: 'compare', bad: { t: 'Refusé', code: 'SELECT idEquipe, nom, COUNT(*)\nFROM Joueur\nGROUP BY idEquipe;', r: 'Quel nom afficher pour 3 joueurs ?' }, good: { t: 'Correct', code: 'SELECT idEquipe, COUNT(*)\nFROM Joueur\nGROUP BY idEquipe;' }, at: { bad: 0, good: 2 } },
    say: [
      'Attention à cette erreur très fréquente : afficher une colonne qui n’est ni groupée, ni dans un agrégat.',
      'Dans le paquet du Paris SG, il y a trois joueurs : quel nom le SGBD devrait-il afficher ? Il ne peut pas choisir, donc il refuse.',
      'La règle : toute colonne du SELECT qui n’est pas dans une fonction d’agrégat doit apparaître dans le GROUP BY.'
    ] },
  { h: 'HAVING : filtrer les groupes',
    v: { type: 'tables', items: [
      { code: 'SELECT idEquipe, COUNT(*)\nFROM Joueur\nGROUP BY idEquipe\nHAVING COUNT(*) >= 2;', steps: { 0: { hl: [4] } } },
      T('', ['idEquipe', 'COUNT(*)'], [[1, 3], [2, 2], [3, 1]], { steps: { 1: { rows: [0, 1], strike: [2] } } })] },
    say: [
      'Et si je veux seulement les équipes qui ont au moins deux joueurs ? La condition porte sur un COUNT : elle ne peut pas aller dans le WHERE.',
      'On utilise HAVING, qui filtre les groupes une fois qu’ils sont calculés. L’équipe trois, avec un seul joueur, disparaît.'
    ], note: '**WHERE** filtre les **lignes** avant le regroupement (pas d’agrégat). **HAVING** filtre les **groupes** après (agrégats autorisés).' },
  { h: 'L’ordre d’exécution',
    v: { type: 'flow', items: ['FROM : la table', 'WHERE : garde des lignes', 'GROUP BY : fait les paquets', 'HAVING : garde des paquets', 'SELECT : calcule les colonnes', 'ORDER BY : trie'], steps: { 0: { upto: 1, on: [0, 1] }, 1: { upto: 3, on: [2, 3] }, 2: { upto: 5, on: [4, 5] } } },
    say: [
      'Le SGBD exécute la requête dans cet ordre : il part de la table, puis WHERE élimine des lignes.',
      'Ensuite GROUP BY forme les paquets, et HAVING élimine des paquets.',
      'Enfin SELECT calcule les colonnes, et ORDER BY trie. C’est pour ça qu’on ne peut pas utiliser COUNT dans un WHERE : les paquets n’existent pas encore.'
    ] },
  { h: 'Trouver « le plus »',
    v: { type: 'code', code: '-- l’équipe qui a le plus de joueurs\nSELECT idEquipe, COUNT(*) AS nb\nFROM Joueur\nGROUP BY idEquipe\nORDER BY nb DESC\nLIMIT 1;', steps: { 0: { hl: [2, 3, 4] }, 1: { hl: [5, 6] } } },
    say: [
      'Pour trouver l’équipe qui a le plus de joueurs, on compte d’abord par équipe.',
      'Puis on trie par ce nombre, en décroissant, et on garde la première ligne avec LIMIT un.',
      'Attention : s’il y a des ex-aequo, LIMIT un n’en garde qu’un. La solution avec une sous-requête, qu’on verra plus tard, les garde tous.'
    ] }
],

// ============================================================ JOINTURES
jointures: [
  { h: 'Relier les tables', v: { type: 'title', e: '🔗', t: 'Les jointures', sub: 'combiner les informations de plusieurs tables' },
    say: [
      'Les informations sont réparties dans plusieurs tables, pour éviter la redondance. Pour répondre à une question, il faut souvent les réunir.',
      'C’est le rôle de la jointure.'
    ] },
  { h: 'Le besoin',
    v: { type: 'tables', items: [
      T('Joueur', JCOLS, JR.slice(0, 5), { pk: [0], fk: [1], steps: { 1: { cols: [1] }, 2: { color: { 0: 0, 1: 0, 2: 0, 3: 1, 4: 1 } } } }),
      T('Equipe', ECOLS, ER, { pk: [0], at: 1, steps: { 1: { cols: [1] }, 2: { color: { 0: 0, 1: 1 } } } })] },
    say: [
      'Question : afficher chaque joueur avec le NOM de son équipe.',
      'Problème : la table Joueur ne contient que le numéro de l’équipe. Le nom est dans la table Equipe.',
      'Mais les deux tables sont reliées : l’idEquipe du joueur correspond à l’idEquipe de l’équipe. C’est le lien clé étrangère, clé primaire.'
    ] },
  { h: 'JOIN … ON',
    v: { type: 'tables', items: [
      { code: 'SELECT J.nom, E.nomEquipe\nFROM Joueur J\nJOIN Equipe E ON J.idEquipe = E.idEquipe;', steps: { 0: { hl: [2, 3] }, 1: { hl: [3] }, 2: { hl: [1] } } },
      T('', ['nom', 'nomEquipe'], [['Martin', 'Paris SG'], ['Bernard', 'Paris SG'], ['Diallo', 'Paris SG'], ['Caqueret', 'Olympique Lyonnais'], ['Petit', 'Olympique Lyonnais'], ['Aubameyang', 'Olympique de Marseille']], { at: 2, steps: { 2: { color: { 0: 0, 1: 0, 2: 0, 3: 1, 4: 1, 5: 2 } } } })] },
    say: [
      'On écrit FROM Joueur, JOIN Equipe : on part des joueurs et on y attache les équipes.',
      'Après ON, la condition de jointure : l’idEquipe du joueur égale l’idEquipe de l’équipe. Pour chaque joueur, le SGBD cherche l’équipe correspondante et colle les deux lignes ensemble.',
      'On peut alors afficher des colonnes des deux tables.',
      'J et E sont des alias, des surnoms pour les tables. Ils sont obligatoires devant idEquipe, qui existe dans les deux tables : sinon, la colonne est ambiguë.'
    ], note: 'Ancienne écriture équivalente : `FROM Joueur J, Equipe E WHERE J.idEquipe = E.idEquipe`.' },
  { h: 'Le piège : le produit cartésien',
    v: { type: 'compare', bad: { t: 'Sans condition', code: 'SELECT J.nom, E.nomEquipe\nFROM Joueur J, Equipe E;', r: '22 joueurs × 8 équipes = 176 lignes absurdes' }, good: { t: 'Avec la condition', code: 'SELECT J.nom, E.nomEquipe\nFROM Joueur J\nJOIN Equipe E ON J.idEquipe = E.idEquipe;', r: '21 lignes : chaque joueur avec SON équipe' }, at: { bad: 0, good: 2 } },
    say: [
      'Si tu oublies la condition de jointure, le SGBD associe chaque joueur à chaque équipe.',
      'Vingt-deux joueurs fois huit équipes : cent soixante-seize lignes qui n’ont aucun sens. C’est le produit cartésien.',
      'Règle : pour relier N tables, il faut N moins une conditions de jointure.'
    ] },
  { h: 'LEFT JOIN : garder ceux qui n’ont rien',
    v: { type: 'tables', items: [
      { code: 'SELECT E.nomEquipe, J.nom\nFROM Equipe E\nLEFT JOIN Joueur J ON J.idEquipe = E.idEquipe;' },
      T('', ['nomEquipe', 'nom'], [['Paris SG', 'Martin'], ['Paris SG', 'Bernard'], ['Olympique Lyonnais', 'Caqueret'], ['Football Club Créteil', null]], { steps: { 0: { hide: [3] }, 1: { rows: [3], dim: false } } })] },
    say: [
      'Un JOIN classique ne garde que les lignes qui ont une correspondance. Créteil n’a aucun joueur : elle disparaît du résultat.',
      'LEFT JOIN garde toutes les lignes de la table de gauche, celle du FROM. Quand il n’y a pas de correspondance, les colonnes de droite valent NULL.',
      'Astuce très utile : pour trouver les équipes SANS joueur, on ajoute WHERE J.idJoueur IS NULL.'
    ], note: '« jamais », « aucun », « sans » ⇒ `LEFT JOIN … WHERE droite IS NULL` (ou NOT IN / NOT EXISTS).' },
  { h: 'Deux clés vers la même table',
    v: { type: 'code', code: 'SELECT M.dateMatch, E1.nomEquipe, E2.nomEquipe\nFROM Matchs M\nJOIN Equipe E1 ON M.idEquipe1 = E1.idEquipe\nJOIN Equipe E2 ON M.idEquipe2 = E2.idEquipe;', steps: { 0: { hl: [2] }, 1: { hl: [3] }, 2: { hl: [4] } } },
    say: [
      'Dans la table Matchs, il y a deux clés étrangères vers Equipe : l’équipe à domicile, idEquipe1, et l’équipe à l’extérieur, idEquipe2.',
      'Pour afficher les deux noms, on joint la table Equipe une première fois, avec l’alias E1, sur idEquipe1…',
      'Puis une deuxième fois, avec l’alias E2, sur idEquipe2. Même table, deux rôles différents.'
    ], note: '« Les matchs d’une équipe » (domicile OU extérieur) : `ON E.idEquipe = M.idEquipe1 OR E.idEquipe = M.idEquipe2`.' },
  { h: 'Enchaîner plusieurs tables',
    v: { type: 'boxes', items: [{ e: '🏃', t: 'Joueur', attrs: ['idEquipe'], fk: ['idEquipe'] }, { link: 'idEquipe', at: 0 }, { e: '⚽', t: 'Equipe', attrs: ['idEquipe'], pk: ['idEquipe'] }, { link: 'idEquipe1', at: 1 }, { e: '📅', t: 'Matchs', attrs: ['idEquipe1', 'idStade'], fk: ['idEquipe1', 'idStade'], at: 1 }, { link: 'idStade', at: 2 }, { e: '🏟️', t: 'Stade', attrs: ['idStade'], pk: ['idStade'], at: 2 }] },
    say: [
      'Pour relier des tables éloignées, suis les flèches des clés étrangères dans le schéma.',
      'Du joueur à son équipe, de l’équipe aux matchs qu’elle joue à domicile…',
      'Et des matchs aux stades. Chaque étape est un JOIN avec sa condition ON.'
    ] },
  { h: 'Les autres jointures',
    v: { type: 'points', items: [
      { e: '🪞', t: '**Auto-jointure** : une table avec elle-même (2 alias)' },
      { e: '↔️', t: '`RIGHT JOIN` : l’inverse du LEFT JOIN' },
      { e: '🌿', t: '`NATURAL JOIN` : sur les colonnes de même nom' },
      { e: '🎯', t: '`JOIN … USING (idEquipe)` : sur la colonne nommée' }] },
    say: [
      'L’auto-jointure relie une table à elle-même, par exemple pour trouver les paires de matchs joués dans le même stade. Il faut deux alias différents.',
      'RIGHT JOIN fait l’inverse du LEFT JOIN : il garde toutes les lignes de droite.',
      'NATURAL JOIN joint automatiquement sur toutes les colonnes qui ont le même nom. Pratique, mais dangereux si deux colonnes ont le même nom par hasard.',
      'USING précise la colonne commune à utiliser.'
    ] }
],

// ============================================================ SOUS-REQUÊTES
sousreq: [
  { h: 'Une requête dans la requête', v: { type: 'title', e: '🪆', t: 'Sous-requêtes & ensembles', sub: 'IN · EXISTS · ANY / ALL · UNION' },
    say: [
      'Une sous-requête, c’est un SELECT écrit entre parenthèses, à l’intérieur d’une autre requête.',
      'Elle permet de répondre à des questions en deux temps : d’abord calculer une valeur, puis s’en servir.'
    ] },
  { h: 'Comparer à un maximum',
    v: { type: 'tables', items: [
      { code: 'SELECT nom FROM Stade\nWHERE prixBillet = (SELECT MAX(prixBillet)\n                    FROM Stade);', steps: { 1: { hl: [2, 3] }, 2: { hl: [1, 2] } } },
      T('Stade', SCOLS, SR, { pk: [0], steps: { 1: { cols: [3], cells: [[0, 3]] }, 2: { rows: [0], dim: true } } }),
      { text: '(SELECT MAX…) = 75', at: 1, cls: 'ok' }] },
    say: [
      'Question : le nom du stade où le billet est le plus cher. On ne peut pas écrire MAX dans un WHERE.',
      'On calcule donc le maximum dans une sous-requête. Le SGBD l’exécute en premier : elle renvoie soixante-quinze.',
      'Puis la requête principale devient simplement : WHERE prixBillet égale soixante-quinze. On obtient le Parc des Princes.'
    ], note: '`SELECT nom, MAX(prixBillet) FROM Stade` est **faux** : le nom affiché n’est pas forcément celui du maximum.' },
  { h: 'IN : appartenir à une liste',
    v: { type: 'code', code: "SELECT nom FROM Joueur\nWHERE idEquipe IN (SELECT idEquipe\n                   FROM Equipe\n                   WHERE ville = 'Paris');", steps: { 0: { hl: [2, 3, 4] }, 1: { hl: [1, 2] } } },
    say: [
      'Quand la sous-requête renvoie plusieurs valeurs, on utilise IN. Ici, elle renvoie les numéros des équipes parisiennes.',
      'La requête principale garde les joueurs dont l’équipe est dans cette liste. Ça revient au même qu’une jointure.'
    ] },
  { h: 'NOT IN et le piège du NULL',
    v: { type: 'compare', bad: { t: 'Renvoie 0 ligne', code: 'SELECT nomEquipe FROM Equipe\nWHERE idEquipe NOT IN\n  (SELECT idEquipe FROM Joueur);', r: 'La liste contient un NULL (Mercier)' }, good: { t: 'Correct', code: 'SELECT nomEquipe FROM Equipe\nWHERE idEquipe NOT IN\n  (SELECT idEquipe FROM Joueur\n   WHERE idEquipe IS NOT NULL);' }, at: { bad: 0, good: 2 } },
    say: [
      'NOT IN sert à trouver ce qui n’apparaît jamais : par exemple, les équipes sans joueur.',
      'Mais attention : si la liste contient un NULL, NOT IN ne renvoie plus rien du tout. Le SGBD ne peut pas affirmer qu’une valeur est différente d’une valeur inconnue.',
      'La parade : exclure les NULL dans la sous-requête, avec IS NOT NULL.'
    ] },
  { h: 'EXISTS : la sous-requête corrélée',
    v: { type: 'code', code: 'SELECT nomEquipe FROM Equipe E\nWHERE NOT EXISTS (\n  SELECT * FROM Matchs M\n  WHERE M.idEquipe1 = E.idEquipe\n     OR M.idEquipe2 = E.idEquipe);', steps: { 0: { hl: [2] }, 1: { hl: [4, 5] }, 2: { hl: [1, 2] } } },
    say: [
      'EXISTS est vrai si la sous-requête renvoie au moins une ligne. NOT EXISTS, si elle n’en renvoie aucune.',
      'Ici, la sous-requête utilise E, la table de la requête principale : elle est corrélée. Elle est relancée pour chaque équipe : existe-t-il un match où cette équipe joue ?',
      'On garde les équipes pour lesquelles la réponse est non : celles qui n’ont jamais joué. Et NOT EXISTS n’a pas le piège du NULL.'
    ] },
  { h: 'ANY et ALL',
    v: { type: 'points', items: [
      { e: '🏔️', t: '`> ALL (…)` : plus grand que **toutes** les valeurs (≈ > MAX)' },
      { e: '🪜', t: '`> ANY (…)` : plus grand qu’**au moins une** (≈ > MIN)' },
      { e: '🟰', t: '`= ANY (…)` : identique à `IN (…)`' }] },
    say: [
      'ALL compare à toutes les valeurs d’une liste : supérieur à ALL veut dire plus grand que le maximum.',
      'ANY compare à au moins une valeur : supérieur à ANY veut dire plus grand que le minimum.',
      'Et égal ANY revient exactement à IN.'
    ] },
  { h: 'Union, intersection, différence',
    v: { type: 'code', code: 'SELECT idEquipe1 FROM Matchs\nUNION\nSELECT idEquipe2 FROM Matchs;\n\n-- INTERSECT : dans les deux\n-- EXCEPT (ou MINUS) : dans le 1er mais pas le 2e', steps: { 0: { hl: [1, 2, 3] }, 1: { hl: [5, 6] } } },
    say: [
      'Les opérateurs ensemblistes combinent les résultats de deux SELECT qui ont le même nombre de colonnes. UNION réunit les deux et supprime les doublons : ici, toutes les équipes qui ont joué, à domicile ou à l’extérieur.',
      'INTERSECT garde ce qui est dans les deux résultats, et EXCEPT ce qui est dans le premier mais pas dans le second.'
    ] },
  { h: 'Une sous-requête dans le FROM',
    v: { type: 'code', code: 'SELECT AVG(nb)\nFROM (SELECT idEquipe, COUNT(*) AS nb\n      FROM Joueur\n      GROUP BY idEquipe) T;', steps: { 0: { hl: [2, 3, 4] }, 1: { hl: [1] } } },
    say: [
      'Une sous-requête peut aussi remplacer une table dans le FROM. On l’appelle une table dérivée, et on doit lui donner un alias, ici T.',
      'Ici, elle compte les joueurs par équipe, puis la requête principale fait la moyenne de ces nombres : le nombre moyen de joueurs par équipe.'
    ] }
]
});
})();

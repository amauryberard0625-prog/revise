// Normalisation (CM6)
Revise.chapters('bdd', [
{
  id: 'normalisation', title: 'Normalisation : DF, 1FN, 2FN, 3FN', icon: '🧹', cm: 'CM6', hot: true,
  desc: 'Éliminer la redondance : dépendances fonctionnelles et les 3 formes normales.',
  lesson: [
    { h: 'Pourquoi normaliser ?', b: '**Redondance** = stocker la même info plusieurs fois → risque d’**incohérence** (on corrige l’année de naissance d’Hitchcock sur une ligne mais pas l’autre).\nNormaliser donne : structure fiable, contenu valide, moins de NULL.' },
    { h: 'Dépendance fonctionnelle (DF)', b: '`A → B` : à **une** valeur de A correspond **au plus une** valeur de B.\nEx : `Code → Libellé` (un cours a toujours le même libellé).\n`NomCours, NomEtudiant → Note` (une note par étudiant et par cours).', trap: 'La DF se lit dans le **contexte** donné par l’énoncé (« un cours a un seul professeur »…). Utilise ces phrases pour lister les DF.' },
    { h: '1FN — atomicité', b: 'Chaque case contient **une seule valeur**.\n`Personne(NumSS, Nom, Prenoms)` ✗ → `Personne(NumSS, Nom)` + `PrenomPersonne(NumSS, Rang, Prenom)` ✓\nUne colonne « Albums » avec une liste, ou « numeros_téléphone » avec 2 numéros → pas en 1FN.' },
    { h: '2FN — toute la clé', b: '1FN **+** aucun attribut non-clé ne dépend d’une **partie** de la clé.\n`Resultat(NomCours, NomEtudiant, NomProf, VilleEtudiant, Note)` : `NomCours → NomProf` dépend d’une partie de la clé ✗\n→ `Resultat(#NomCours, #NomEtudiant, Note)`, `Cours(NomCours, NomProf)`, `Etudiant(NomEtudiant, VilleEtudiant)`.', trap: 'Clé à **un seul attribut** ⇒ la relation est forcément en 2FN (si elle est en 1FN).' },
    { h: '3FN — pas de transitivité', b: '2FN **+** aucun attribut non-clé ne dépend d’un **autre attribut non-clé**.\n`Adherent(N°, Nom, Type, Cotisation)` avec `Type → Cotisation` ✗\n→ `Adherent(N°, Nom, #Type)` + `TypeAdherent(Type, Cotisation)` : la cotisation ne se modifie plus qu’une fois.' }
  ],
  fiche: `## Dépendance fonctionnelle
A → B : une valeur de A ⇒ au plus une valeur de B. Se déduit des phrases de l’énoncé.
## 1FN
Attributs **atomiques** (une valeur par case). Liste → colonnes séparées ou table à part.
## 2FN
1FN + pas de dépendance d’un attribut non-clé envers une **partie** de la clé (ne concerne que les clés composées).
## 3FN
2FN + pas de dépendance entre attributs **non-clés** (transitivité : id → espèce → classe).
## Méthode d’examen
1. Lister les DF. 2. Vérifier 1FN (atomicité). 3. Repérer les DF partielles (2FN). 4. Repérer les DF transitives (3FN). 5. Décomposer, souligner les clés, mettre les #.
## Exemple du Zoo (3FN)
\`Animal(id_animal, nom, année_naissance, #espèce, #id_gardien, #emplacement)\`
\`Gardien(id_gardien, nom_gardien, prénom, salaire, adresse, tel_perso, tel_pro)\`
\`Espèce(espèce, #classe)\` · \`Classe(classe, origine)\` · \`Emplacement(emplacement, surface)\``,
  levels: [
    { title: 'DF et 1FN', diff: 1, ex: [
      { t: 'qcm', q: '`Cours(Code, Trimestre, Libellé, Professeur)`. « Un cours a toujours le même libellé. » Quelle DF ?', opts: ['Code → Libellé', 'Libellé → Code', 'Trimestre → Libellé', 'Professeur → Code'], a: 0, tag: 'df' },
      { t: 'tf', q: '`Violoniste(N°, Nom, Albums)` avec Albums = « Forever Vienna, La vie est belle, Romantic Paradise » est en 1FN.', a: false, exp: 'Albums contient **plusieurs valeurs** → pas atomique.', tag: 'fn1' },
      { t: 'qcm', q: 'Janine Jansen sort un 3e album. Quelle solution normalisée est la plus efficace ?', opts: ['Violoniste(N°, Nom, Prénom) + Album(N°album, #N°violoniste, Titre)', 'Ajouter une colonne Album3', 'Concaténer le titre dans la colonne Albums', 'Créer une table par violoniste'], a: 0, exp: 'Une ligne par album : il suffit d’ajouter (6, 2, titre) dans Album.', why: { 1: 'Ça limite le nombre d’albums et crée plein de NULL.' }, tag: 'fn1' },
      { t: 'qcm', q: '`Gardien(id, prénom, salaire, adresse, numeros_téléphone)` contient « 06 12 34 56 78, 01 45 67 89 00 ». Correction 1FN du cours ?', opts: ['Remplacer par tel_perso et tel_pro', 'Supprimer la colonne', 'Mettre le téléphone en clé primaire', 'Rien, c’est déjà en 1FN'], a: 0, tag: 'fn1' },
      { t: 'match', q: 'Associe chaque forme normale à sa condition', pairs: [['1FN', 'Valeurs atomiques'], ['2FN', 'Dépend de TOUTE la clé'], ['3FN', 'Pas de dépendance entre non-clés']], tag: 'fn2' }
    ] },
    { title: '2FN et 3FN', diff: 2, ex: [
      { t: 'qcm', q: '`Resultat(NomCours, NomEtudiant, NomProf, VilleEtudiant, AgeEtudiant, DepartementCours, Note)`. Quelle DF viole la **2FN** ?', opts: ['NomCours → NomProf', 'NomCours, NomEtudiant → Note', 'Aucune', 'Note → NomCours'], a: 0, exp: 'NomProf dépend seulement de NomCours, une **partie** de la clé (NomCours, NomEtudiant).', tag: 'fn2' },
      { t: 'qcm', q: 'Décomposition 2FN de Resultat : où va **Note** ?', opts: ['Resultat(#NomCours, #NomEtudiant, Note)', 'Cours(NomCours, NomProf, Note)', 'Etudiant(NomEtudiant, Ville, Note)', 'Une table Note(Note)'], a: 0, exp: 'Note dépend de **toute** la clé (le cours ET l’étudiant).', tag: 'fn2' },
      { t: 'tf', q: 'Une relation en 1FN dont la clé primaire ne contient **qu’un seul attribut** est forcément en 2FN.', a: true, exp: 'Pas de « partie de clé » possible ⇒ pas de dépendance partielle.', tag: 'fn2' },
      { t: 'qcm', q: '`Etudiant(NomEtudiant, VilleEtudiant, CodePostal, Age)` avec « un code postal correspond à une seule ville ». Problème ?', opts: ['Pas en 3FN : CodePostal → Ville', 'Pas en 1FN', 'Pas en 2FN', 'Aucun problème'], a: 0, exp: 'Ville dépend d’un attribut **non-clé** (CodePostal) : dépendance transitive.', tag: 'fn3' },
      { t: 'qcm', q: 'Adhérents : « tous les adhérents d’un même type paient la même cotisation ». La cotisation des moins de 25 ans passe à 35 €. Avec la table non normalisée (2 adhérents de ce type), combien de lignes modifier ?', opts: ['2', '1', '5', '0'], a: 0, exp: 'Roux et Dupond. Après passage en 3FN (TypeAdherent(Type, Cotisation)) : **1 seule** ligne.', tag: 'fn3' },
      { t: 'fill', q: 'Complète le schéma en **3FN** des adhérents.', code: 'Adherent(NumAdherent, NomAdherent, ___)\nTypeAdherent(___, Cotisation)', opts: ['#TypeAdherent', 'TypeAdherent', 'Cotisation', '#Cotisation'], a: ['#TypeAdherent', 'TypeAdherent'], tag: 'fn3' }
    ] },
    { title: 'Synthèse : le Zoo', diff: 3, ex: [
      { t: 'multi', q: 'Zoo(id_animal, nom, année, espèce, #id_gardien, nom_gardien, classe, origine, emplacement, surface). Quelles DF sont **transitives** (violent la 3FN) ?', opts: ['espèce → classe', 'classe → origine', 'emplacement → surface', 'id_gardien → nom_gardien', 'id_animal → nom'], a: [0, 1, 2, 3], exp: 'Tout ce qui dépend d’un attribut non-clé. id_animal → nom est une DF directe depuis la clé : OK.', why: { 4: 'nom dépend directement de la clé : c’est normal.' }, tag: 'fn3' },
      { t: 'qcm', q: 'Dans le Zoo non normalisé, si on supprime Kaa (le seul reptile, en R2), que perd-on ?', opts: ['L’info que les Reptiles viennent d’Amérique et la surface de R2', 'Rien', 'Le gardien Martin', 'Toutes les espèces'], a: 0, exp: 'C’est une **anomalie de suppression** : la redondance mélange plusieurs faits dans une même ligne.', tag: 'fn3' },
      { t: 'qcm', q: 'Schéma final 3FN : quelle table est correcte ?', opts: ['Espèce(espèce, #classe)', 'Espèce(espèce, classe, origine)', 'Animal(id_animal, nom, classe, origine)', 'Classe(classe, #espèce)'], a: 0, why: { 1: 'origine dépend de classe (non-clé) → transitivité.', 3: 'Une classe contient plusieurs espèces : la FK va dans Espèce.' }, tag: 'fn3' },
      { t: 'tf', q: 'Les relations Zoo et Gardien du cours sont déjà en 2FN.', a: true, exp: 'Chaque clé primaire n’a qu’un attribut → aucune dépendance partielle possible.', tag: 'fn2' },
      { t: 'order', q: 'Remets la méthode de normalisation dans l’ordre', tokens: ['Lister les DF', 'Vérifier la 1FN', 'Supprimer les DF partielles (2FN)', 'Supprimer les DF transitives (3FN)', 'Indiquer clés primaires et #'], tag: 'df' }
    ] }
  ]
}
]);

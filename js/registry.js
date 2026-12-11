// Registre des matières. Chaque matière s'enregistre avec Revise.subject(...)
// puis ajoute ses chapitres avec Revise.chapters(idMatiere, [...]).
window.Revise = {
  subjects: {},
  order: [],
  subject(def) {
    def.chapters = def.chapters || [];
    def.databases = def.databases || {};
    def.tags = def.tags || {};
    this.subjects[def.id] = def;
    this.order.push(def.id);
  },
  chapters(subjectId, list) {
    const s = this.subjects[subjectId];
    list.forEach(ch => s.chapters.push(ch));
  },
  databases(subjectId, dbs) {
    Object.assign(this.subjects[subjectId].databases, dbs);
  },
  tags(subjectId, tags) {
    Object.assign(this.subjects[subjectId].tags, tags);
  },
  // Leçons « vidéo » : { idChapitre: [scènes] }
  videos(subjectId, map) {
    const s = this.subjects[subjectId];
    s.videos = Object.assign(s.videos || {}, map);
  },
  // Cartes à collectionner (astuces) gagnées dans les coffres
  cards(subjectId, list) {
    const s = this.subjects[subjectId];
    s.cards = (s.cards || []).concat(list);
  }
};

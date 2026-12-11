// Révise+ — application de révision (hors ligne, mobile & PC)
(function () {
  const E = Engine, R = Revise;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const esc = E.esc;

  // ================= ÉTAT =================
  const KEY = 'revise.v1';
  const DEF = () => ({ v: 1, mode: null, theme: 'auto', sound: true, goal: 50, xp: 0, daily: { d: '', xp: 0 }, streak: { n: 0, last: '' }, seen: {}, ex: {}, mist: {}, lv: {}, known: {}, best: { combo: 0 }, drafts: {} });
  let S;
  try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = DEF(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
  function dailyXp() { if (S.daily.d !== today()) S.daily = { d: today(), xp: 0 }; return S.daily.xp; }
  function addXp(n) {
    dailyXp();
    S.xp += n; S.daily.xp += n;
    if (S.streak.last !== today()) { S.streak.n = (S.streak.last === yesterday()) ? S.streak.n + 1 : 1; S.streak.last = today(); }
    save();
  }
  function streakNow() { return (S.streak.last === today() || S.streak.last === yesterday()) ? S.streak.n : 0; }
  const RANKS = [[0, 'Stagiaire 🐣'], [100, 'Requêteur 🔎'], [300, 'Jointeur 🔗'], [600, 'Agrégateur 📊'], [1000, 'Architecte BDD 🏗️'], [1600, 'DBA en chef 🧙'], [2500, 'Légende SQL 🏆']];
  const rank = () => { let r = RANKS[0]; RANKS.forEach(x => { if (S.xp >= x[0]) r = x; }); const nx = RANKS.find(x => x[0] > S.xp); return { name: r[1], next: nx ? nx[0] : null, from: r[0] }; };

  // ================= THÈME / MODE =================
  function applyTheme() {
    const dark = S.theme === 'dark' || (S.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.body.classList.toggle('pc', S.mode === 'pc');
  }
  const isPC = () => S.mode === 'pc';
  const TYPING = { sql: 1, write: 1 };
  const inMode = ex => isPC() ? !ex.mobileOnly : !TYPING[ex.t] && !ex.pcOnly;

  // ================= PRÉPARATION DES MATIÈRES =================
  const EX = {};
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  R.order.forEach(sid => {
    const s = R.subjects[sid];
    s.chapters.forEach(ch => {
      ch.sid = sid;
      (ch.levels || []).forEach((lv, li) => {
        lv.ch = ch; lv.idx = li; lv.key = `${sid}:${ch.id}:${li}`;
        lv.ex.forEach(ex => {
          ex.id = `${sid}:${ch.id}:${hash(ex.t + '|' + ex.q + '|' + (ex.sol || ex.a || ''))}`;
          if (EX[ex.id]) ex.id += 'b';
          ex.ch = ch; ex.lv = lv; ex.sid = sid;
          EX[ex.id] = ex;
        });
      });
    });
  });
  const isKnown = ch => { const k = `${ch.sid}:${ch.id}`; return k in S.known ? S.known[k] : ch.group === 'acquis'; };
  const lvItems = lv => lv.ex.filter(inMode);
  const chItems = ch => (ch.levels || []).flatMap(lvItems);
  function chProgress(ch) { const it = chItems(ch); if (!it.length) return 0; return it.filter(e => S.ex[e.id] && S.ex[e.id].ok > 0).length / it.length; }
  function subjProgress(s) { const it = s.chapters.flatMap(chItems); if (!it.length) return 0; return it.filter(e => S.ex[e.id] && S.ex[e.id].ok > 0).length / it.length; }
  const openMistakes = sid => Object.keys(S.mist).filter(id => EX[id] && EX[id].sid === sid && !S.mist[id].fixed);
  function nextLevel(s) {
    const order = [...s.chapters.filter(c => !isKnown(c)), ...s.chapters.filter(isKnown)];
    for (const ch of order) for (const lv of ch.levels || []) if (lvItems(lv).length && !(S.lv[lv.key] && S.lv[lv.key].done)) return lv;
    return null;
  }

  // ================= OUTILS UI =================
  function md(src) {
    if (!src) return '';
    const blocks = [];
    let s = String(src).replace(/```(\w+)?\n([\s\S]*?)```/g, (m, lang, code) => { blocks.push(`<pre class="code">${E.hl(code.replace(/\n$/, ''), lang || 'sql')}</pre>`); return `\u0000${blocks.length - 1}\u0000`; });
    s = esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, '<u>$1</u>')
      .replace(/(^|[\s(])_([^_\n]+)_(?=[\s.,;:!?)]|$)/g, '$1<i>$2</i>');
    const lines = s.split('\n'); let html = '', inList = false;
    lines.forEach(l => {
      if (/^\s*[-•] /.test(l)) { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + l.replace(/^\s*[-•] /, '') + '</li>'; }
      else { if (inList) { html += '</ul>'; inList = false; } html += l.trim() === '' ? '<br>' : (/^\u0000\d+\u0000$/.test(l.trim()) ? l : l + '<br>'); }
    });
    if (inList) html += '</ul>';
    html = html.replace(/(<br>)+$/, '').replace(/<br>(\u0000\d+\u0000)/g, '$1').replace(/(\u0000\d+\u0000)<br>/g, '$1');
    return html.replace(/\u0000(\d+)\u0000/g, (m, i) => blocks[+i]);
  }
  function toast(msg, ms = 2200) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms); }
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function tableHtml(res, max = 200) {
    if (!res || !res.columns || !res.columns.length) return '<div class="muted small" style="padding:10px">Aucune ligne.</div>';
    const rows = res.values.slice(0, max).map(r => '<tr>' + r.map(v => v === null ? '<td class="null">NULL</td>' : `<td>${esc(v)}</td>`).join('') + '</tr>').join('');
    return `<table class="rt"><thead><tr>${res.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>` + (res.values.length > max ? `<div class="muted small" style="padding:6px">… ${res.values.length - max} lignes de plus</div>` : '') + (res.values.length === 0 ? '<div class="muted small" style="padding:8px">0 ligne</div>' : '');
  }
  function modal(html, onMount) {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal">${html}</div>`;
    bg.addEventListener('click', e => { if (e.target === bg) close(); });
    document.body.appendChild(bg);
    function close() { bg.remove(); }
    onMount && onMount(bg.firstChild, close);
    return close;
  }
  const stars = n => `<span class="stars">${[1, 2, 3].map(i => i <= n ? '★' : '<span class="off">★</span>').join('')}</span>`;

  // ---- Son ----
  let AC;
  function tone(freqs, dur = 0.12, type = 'sine', vol = 0.08) {
    if (!S.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = type; o.frequency.value = f; g.gain.value = vol;
        const t = AC.currentTime + i * dur;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.6);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur * 1.7);
      });
    } catch (e) {}
  }
  const sfx = { ok: () => tone([660, 880], 0.09), ko: () => { tone([180, 140], 0.14, 'square', 0.04); navigator.vibrate && navigator.vibrate(80); }, win: () => tone([523, 659, 784, 1046], 0.11) };

  // ---- Confettis ----
  function confetti() {
    const c = $('#confetti'), ctx = c.getContext('2d');
    c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; ctx.scale(devicePixelRatio, devicePixelRatio);
    const cols = ['#7C5CFF', '#1FB45A', '#F7B500', '#FF7A1A', '#3FB8FF', '#FF5C8A'];
    const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 4, r: Math.random() * 6 + 4, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
    let t = 0;
    (function f() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (++t < 150) requestAnimationFrame(f); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  }

  // ================= ROUTEUR =================
  let SESSION = null;
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  window.addEventListener('hashchange', route);
  function route() {
    applyTheme();
    window.scrollTo(0, 0);
    document.onkeydown = null;
    const p = (location.hash.replace(/^#\/?/, '') || '').split('/');
    const s = R.subjects[p[1]];
    if (p[0] === 'play' && SESSION) return renderSession();
    if (p[0] === 's' && s) return renderSubject(s);
    if (p[0] === 'lesson' && s) return renderLesson(s, s.chapters.find(c => c.id === p[2]));
    if (p[0] === 'fiche' && s) return renderFiche(s, s.chapters.find(c => c.id === p[2]));
    if (p[0] === 'perso' && s) return renderPerso(s);
    if (p[0] === 'sandbox' && s) return renderSandbox(s);
    if (p[0] === 'settings') return renderSettings();
    renderHome();
  }
  const statsHtml = () => `<div class="stats"><span class="pill fire" title="Série de jours">🔥 ${streakNow()}</span><span class="pill xp" title="XP total">⚡ ${S.xp}</span></div>`;
  function topbar(title, back, extra = '') {
    return `<div class="topbar">${back ? `<button class="iconbtn" data-go="${back}" aria-label="Retour">←</button>` : '<span style="font-size:24px">🎓</span>'}<div class="title">${title}</div>${extra}${statsHtml()}</div>`;
  }
  app.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); go(b.dataset.go); } });

  // ================= ACCUEIL =================
  function renderHome() {
    const goal = S.goal, dx = dailyXp(), rk = rank();
    const subs = R.order.map(id => R.subjects[id]);
    app.innerHTML = topbar('Révise+', null, `<button class="iconbtn" data-go="#/settings" aria-label="Réglages">⚙️</button>`) + `
    <div class="wrap">
      <div class="card row" style="margin-top:6px">
        <div class="ring" style="--p:${Math.min(100, Math.round(dx / goal * 100))}"><span>${Math.min(dx, 999)}</span></div>
        <div class="grow"><b>Objectif du jour : ${dx >= goal ? 'atteint ! 🎉' : `${dx} / ${goal} XP`}</b>
          <div class="small muted">${rk.name}${rk.next ? ` · encore ${rk.next - S.xp} XP pour le rang suivant` : ''}</div>
          <div class="bar thin purple" style="margin-top:6px"><i style="width:${rk.next ? Math.round((S.xp - rk.from) / (rk.next - rk.from) * 100) : 100}%"></i></div></div>
      </div>
      <h2>Je révise sur…</h2>
      <div class="seg" id="modeSeg"><button data-mode="mobile" class="${!isPC() ? 'on' : ''}">📱 Téléphone</button><button data-mode="pc" class="${isPC() ? 'on' : ''}">💻 PC</button></div>
      <p class="small muted" style="margin:8px 4px 0">${isPC() ? '💻 Exercices longs : tu écris de vraies requêtes SQL exécutées sur une vraie base, et du code C#. Les QCM restent là pour les notions.' : '📱 QCM, vrai/faux, trous à compléter, requêtes à reconstituer… Rapide, au pouce, et ça marche sans connexion.'}</p>
      <h2>Mes matières</h2>
      <div class="grid cols2">
        ${subs.map(s => { const p = Math.round(subjProgress(s) * 100); const m = openMistakes(s.id).length; return `
          <div class="card subj" data-go="#/s/${s.id}">
            <div class="emoji">${s.icon}</div>
            <div class="grow"><b>${esc(s.name)}</b> ${m ? `<span class="badge" title="erreurs à revoir">${m}</span>` : ''}
              <div class="small muted">${esc(s.subtitle || '')}</div>
              <div class="bar thin" style="margin-top:8px"><i style="width:${p}%"></i></div>
              <div class="small muted" style="margin-top:4px">${p}% maîtrisé · mode ${isPC() ? 'PC' : 'téléphone'}</div></div>
          </div>`; }).join('')}
        <div class="card subj add" id="addSubj"><div class="emoji">➕</div><div class="grow"><b>Ajouter une matière</b><div class="small muted">Envoie tes cours à Claude</div></div></div>
      </div>
    </div>`;
    $$('#modeSeg button').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; save(); renderHome(); applyTheme(); });
    $('#addSubj').onclick = () => modal(`<h2>Ajouter une matière</h2><p>Chaque matière est un fichier de contenu (leçons, exercices, fiches) dans le dossier <code>subjects/</code>.</p><p>Le plus simple : <b>envoie tes cours (PDF, captures) à Claude</b> en lui demandant d’ajouter la matière à Révise+. Il générera le fichier et l’ajoutera à l’appli.</p><button class="btn block" id="ok">Compris</button>`, (m, close) => $('#ok', m).onclick = close);
    if (!S.mode) onboarding();
  }
  function onboarding() {
    const guess = (innerWidth >= 900 && !('ontouchstart' in window)) ? 'pc' : 'mobile';
    modal(`<div class="row"><div class="mascot">🦉</div><div class="speech">Salut ! On révise ensemble, un peu chaque jour 💪</div></div>
      <h2>Tu utilises cet appareil pour…</h2>
      <div class="grid">
        <button class="action ${guess === 'mobile' ? 'primary' : ''}" data-m="mobile"><span class="ico">📱</span>Réviser dans les transports<span class="sub">QCM, trous, requêtes à reconstituer · hors ligne</span></button>
        <button class="action ${guess === 'pc' ? 'primary' : ''}" data-m="pc"><span class="ico">💻</span>M’entraîner à coder<span class="sub">Vraies requêtes SQL exécutées, code C#, exercices type partiel</span></button>
      </div><p class="small muted">Tu pourras changer à tout moment depuis l’accueil.</p>`, (m, close) => {
      $$('[data-m]', m).forEach(b => b.onclick = () => { S.mode = b.dataset.m; save(); close(); renderHome(); });
    });
  }

  // ================= MATIÈRE =================
  function renderSubject(s) {
    const nl = nextLevel(s), mist = openMistakes(s.id).length;
    const due = smartPool(s, 12).length;
    const partiel = s.chapters.filter(c => !isKnown(c)), known = s.chapters.filter(isKnown);
    app.innerHTML = topbar(`${s.icon} ${esc(s.name)}`, '#/') + `
    <div class="wrap">
      <div class="hero" style="margin-top:6px">
        <button class="action primary big" id="cont"><span class="ico">▶️</span>${nl ? 'Continuer' : 'Tout est terminé 🎉'}<span class="sub">${nl ? `${esc(nl.ch.title)} · Niveau ${nl.idx + 1} — ${esc(nl.title)}` : 'Lance une révision intelligente ou un examen blanc'}</span></button>
        <button class="action" id="smart"><span class="ico">🧠</span>Révision intelligente<span class="sub">${due} questions ciblées</span></button>
        <button class="action" id="exam"><span class="ico">📝</span>Examen blanc<span class="sub">${isPC() ? '10 exos chronométrés' : '15 questions chrono'}</span></button>
        <button class="action" data-go="#/perso/${s.id}"><span class="ico">🎯</span>Ma fiche perso ${mist ? `<span class="badge">${mist}</span>` : ''}<span class="sub">Tes erreurs → tes règles</span></button>
        <button class="action" data-go="#/sandbox/${s.id}"><span class="ico">🧪</span>Bac à sable SQL<span class="sub">Teste tes requêtes librement</span></button>
      </div>
      <div class="group-title">🎯 Priorité partiel</div>
      <div class="grid">${partiel.map(ch => chapterCard(ch, nl)).join('')}</div>
      ${known.length ? `<div class="group-title">✅ Déjà acquis · révision rapide</div><div class="grid">${known.map(ch => chapterCard(ch, nl)).join('')}</div>` : ''}
    </div>`;
    $('#cont').onclick = () => nl ? startLevel(nl) : startSmart(s);
    $('#smart').onclick = () => startSmart(s);
    $('#exam').onclick = () => startExam(s);
    $$('.chap-head').forEach(h => h.onclick = () => h.parentElement.classList.toggle('open'));
    $$('[data-level]').forEach(b => b.onclick = () => { const [ci, li] = b.dataset.level.split('.'); startLevel(s.chapters[+ci].levels[+li]); });
    $$('[data-known]').forEach(b => b.onclick = () => { const ch = s.chapters[+b.dataset.known]; S.known[`${s.id}:${ch.id}`] = !isKnown(ch); save(); renderSubject(s); });
    if (nl) { const el = $(`[data-chid="${nl.ch.id}"]`); el && el.classList.add('open'); }
  }
  function chapterCard(ch, nl) {
    const s = R.subjects[ch.sid], ci = s.chapters.indexOf(ch);
    const p = Math.round(chProgress(ch) * 100);
    const lvs = (ch.levels || []).map((lv, li) => {
      const n = lvItems(lv).length; if (!n) return '';
      const st = S.lv[lv.key] || {};
      const typing = lv.ex.filter(e => inMode(e) && TYPING[e.t]).length;
      return `<button class="level ${st.done ? 'done' : ''} ${nl === lv ? 'next' : ''}" data-level="${ci}.${li}">
        <span class="num">${st.done ? '✓' : li + 1}</span>
        <span class="grow"><b>${esc(lv.title)}</b><br><span class="diff">${'●'.repeat(lv.diff || li + 1)}${'○'.repeat(3 - (lv.diff || li + 1))} · ${n} exos${typing ? ` dont ${typing} à coder` : ''}</span></span>
        ${stars(st.stars || 0)}</button>`;
    }).join('');
    const known = isKnown(ch);
    return `<div class="card chap ${known ? 'acquis' : ''}" data-chid="${ch.id}">
      <div class="chap-head"><div class="chap-ico">${ch.icon}</div>
        <div class="grow"><div class="chap-title">${esc(ch.title)}${ch.cm ? `<span class="tag">${ch.cm}</span>` : ''}${ch.hot ? '<span class="tag warn">partiel</span>' : ''}</div>
          <div class="bar thin" style="margin-top:8px"><i style="width:${p}%"></i></div></div>
        <b class="small muted">${p}%</b></div>
      <div class="chap-body">
        <div class="small muted">${esc(ch.desc || '')}</div>
        <div class="linkrow">
          ${ch.lesson ? `<button class="btn sm" data-go="#/lesson/${ch.sid}/${ch.id}">📖 Point leçon</button>` : ''}
          ${ch.fiche ? `<button class="btn ghost sm" data-go="#/fiche/${ch.sid}/${ch.id}">📋 Fiche récap</button>` : ''}
          <button class="btn ghost sm" data-known="${ci}">${known ? '↩︎ À retravailler' : '✅ Je maîtrise'}</button>
        </div>
        <div class="levels">${lvs || '<div class="muted small">Pas d’exercice dans ce mode.</div>'}</div>
      </div></div>`;
  }

  // ================= LEÇON =================
  function renderLesson(s, ch, then) {
    if (!ch || !ch.lesson) return go('#/s/' + s.id);
    let i = 0; const L = ch.lesson;
    S.seen[`${s.id}:${ch.id}`] = true; save();
    function draw() {
      const c = L[i];
      app.innerHTML = topbar(`📖 ${esc(ch.title)}`, '#/s/' + s.id) + `
      <div class="lesson">
        <div class="dots">${L.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="card lcard">
          <div class="qtype">Point leçon · ${i + 1}/${L.length}</div>
          <h2>${esc(c.h)}</h2>
          <div>${md(c.b)}</div>
          ${c.code ? `<pre class="code">${E.hl(c.code, c.lang || 'sql')}</pre>` : ''}
          ${c.b2 ? `<div>${md(c.b2)}</div>` : ''}
          ${c.trap ? `<div class="trap"><b>⚠️ Piège classique</b>${md(c.trap)}</div>` : ''}
        </div>
      </div>
      <div class="footer"><div class="inner">
        ${i > 0 ? '<button class="btn ghost" id="prev">←</button>' : ''}
        <button class="btn block grow" id="next">${i < L.length - 1 ? 'Suivant →' : (then ? 'C’est parti ! 🚀' : 'Terminer ✓')}</button>
      </div></div>`;
      $('#next').onclick = () => { if (i < L.length - 1) { i++; draw(); window.scrollTo(0, 0); } else if (then) then(); else { addXp(5); toast('+5 XP · leçon lue 📖'); go('#/s/' + s.id); } };
      const pv = $('#prev'); if (pv) pv.onclick = () => { i--; draw(); };
      document.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'Enter') $('#next').click(); if (e.key === 'ArrowLeft' && pv) pv.click(); };
    }
    draw();
  }

  // ================= FICHES =================
  function renderFiche(s, ch) {
    if (!ch) return go('#/s/' + s.id);
    const parts = ch.fiche.split(/^## /m).filter(x => x.trim());
    app.innerHTML = topbar(`📋 ${esc(ch.title)}`, '#/s/' + s.id, '<button class="iconbtn noprint" id="pr" aria-label="Imprimer">🖨️</button>') + `
    <div class="fiche"><h1>${ch.icon} ${esc(ch.title)}</h1><p class="muted">Fiche récap · l’essentiel à connaître pour le partiel</p>
      ${parts.map(p => { const [h, ...rest] = p.split('\n'); return `<div class="card"><h2>${esc(h)}</h2>${md(rest.join('\n'))}</div>`; }).join('')}
      <div class="row noprint"><button class="btn grow" id="train">🏋️ M’entraîner sur ce chapitre</button></div>
    </div>`;
    $('#pr').onclick = () => print();
    $('#train').onclick = () => { const lv = (ch.levels || []).find(l => lvItems(l).length && !(S.lv[l.key] || {}).done) || ch.levels[0]; startLevel(lv); };
  }

  function renderPerso(s) {
    const ids = Object.keys(S.mist).filter(id => EX[id] && EX[id].sid === s.id);
    const groups = {};
    ids.forEach(id => {
      const ex = EX[id], m = S.mist[id], tag = ex.tag || ('ch:' + ex.ch.id);
      (groups[tag] = groups[tag] || { tag, items: [], n: 0, open: 0 }).items.push({ ex, m });
      groups[tag].n += m.n; if (!m.fixed) groups[tag].open++;
    });
    const list = Object.values(groups).sort((a, b) => (b.open > 0) - (a.open > 0) || b.n - a.n);
    const openG = list.filter(g => g.open), fixedG = list.filter(g => !g.open);
    const card = g => {
      const t = s.tags[g.tag] || {}, ch = g.items[0].ex.ch;
      const title = t.t || ch.title, rule = t.r || '';
      const exs = g.items.sort((a, b) => b.m.at - a.m.at).slice(0, 3).map(({ ex, m }) => `
        <div class="ex"><div>${md(shortQ(ex))}</div>
          ${m.given ? `<div class="y">✗ Toi : ${fmtAns(m.given, ex)}</div>` : ''}
          <div class="g">✓ Correct : ${fmtAns(correctText(ex), ex)}</div>
          ${ex.exp ? `<div class="small muted" style="margin-top:4px">${md(ex.exp)}</div>` : ''}</div>`).join('');
      return `<div class="card mist ${g.open ? '' : 'fixed'}"><div class="row"><b class="grow">${ch.icon} ${esc(title)}</b><span class="tag ${g.open ? 'warn' : 'ok'}">${g.open ? `${g.n} erreur${g.n > 1 ? 's' : ''}` : 'corrigé ✓'}</span></div>
        ${rule ? `<div class="rule">👉 ${md(rule)}</div>` : ''}${exs}</div>`;
    };
    app.innerHTML = topbar('🎯 Ma fiche perso', '#/s/' + s.id, '<button class="iconbtn noprint" id="pr" aria-label="Imprimer">🖨️</button>') + `
    <div class="fiche"><h1>Ma fiche perso · ${esc(s.name)}</h1>
      <p class="muted">Générée à partir de <b>tes</b> erreurs. Une règle disparaît dans « corrigé » quand tu as réussi la question 2 fois de suite.</p>
      ${openG.length ? `<div class="row noprint" style="margin-bottom:12px"><button class="btn grow" id="rev">🔁 Réviser mes ${openMistakes(s.id).length} erreurs</button></div>` : ''}
      ${!list.length ? '<div class="card"><div class="mascot">🦉</div><p>Aucune erreur enregistrée pour l’instant. Fais quelques exercices : chaque erreur viendra ici, transformée en règle à retenir.</p></div>' : ''}
      ${openG.map(card).join('')}
      ${fixedG.length ? `<div class="group-title">✅ Erreurs corrigées</div>${fixedG.map(card).join('')}` : ''}
    </div>`;
    $('#pr').onclick = () => print();
    const rv = $('#rev'); if (rv) rv.onclick = () => startSession({ sid: s.id, title: 'Mes erreurs', items: shuffle(openMistakes(s.id).map(id => EX[id]).filter(inMode)).slice(0, 15), kind: 'review' });
  }
  const shortQ = ex => (ex.q.length > 220 ? ex.q.slice(0, 220) + '…' : ex.q);
  function fmtAns(a, ex) {
    if (a == null) return '';
    const s = String(a);
    if (/\n/.test(s) || ex.t === 'sql' || ex.t === 'write' || s.length > 60) return `<pre class="code wrap" style="margin:4px 0">${E.hl(s, ex.t === 'write' || ex.lang === 'csharp' ? 'csharp' : 'sql')}</pre>`;
    return md(s);
  }
  function correctText(ex) {
    switch (ex.t) {
      case 'qcm': return ex.opts[ex.a];
      case 'multi': return ex.a.map(i => ex.opts[i]).join(' · ');
      case 'tf': return ex.a ? 'Vrai' : 'Faux';
      case 'fill': return fillAnswer(ex);
      case 'order': return ex.tokens.join(' ');
      case 'match': return ex.pairs.map(p => `${p[0]} → ${p[1]}`).join(' · ');
      case 'code': return codeAnswer(ex);
      case 'sql': case 'write': return ex.sol;
    }
    return '';
  }
  function fillAnswer(ex) { let k = 0; return ex.code.replace(/___/g, () => { const a = ex.a[k++]; return Array.isArray(a) ? a[0] : a; }); }
  function codeAnswer(ex) { return ex.template.replace(/\{\{(\d+)\}\}/g, (m, i) => ex.blanks[+i][0]); }

  // ================= SESSIONS =================
  function startLevel(lv) {
    const s = R.subjects[lv.ch.sid];
    const items = lvItems(lv);
    if (!items.length) return toast('Pas d’exercice pour ce mode.');
    const go2 = () => startSession({ sid: s.id, title: `${lv.ch.title} · N${lv.idx + 1}`, items, level: lv, kind: 'level' });
    if (lv.idx === 0 && lv.ch.lesson && !S.seen[`${s.id}:${lv.ch.id}`]) renderLesson(s, lv.ch, go2);
    else go2();
  }
  function smartPool(s, n) {
    const now = Date.now();
    const all = s.chapters.flatMap(chItems);
    const mist = all.filter(e => S.mist[e.id] && !S.mist[e.id].fixed);
    const due = all.filter(e => S.ex[e.id] && !mist.includes(e) && (S.ex[e.id].due || 0) <= now && S.ex[e.id].box < 5);
    const fresh = s.chapters.filter(c => !isKnown(c)).flatMap(c => chItems(c).filter(e => !S.ex[e.id]));
    const freshKnown = s.chapters.filter(isKnown).flatMap(c => chItems(c).filter(e => !S.ex[e.id]));
    const pick = [];
    const add = (arr, k) => { for (const e of arr) { if (pick.length >= n || k <= 0) break; if (!pick.includes(e)) { pick.push(e); k--; } } };
    add(shuffle(mist), Math.ceil(n * 0.5));
    add(shuffle(due), Math.ceil(n * 0.3));
    add(fresh, n - pick.length - 2);
    add(shuffle(freshKnown), 2);
    add(shuffle(fresh), n);
    add(shuffle(due), n);
    // sur PC, on limite les exercices longs
    let typing = 0;
    return pick.filter(e => !TYPING[e.t] || ++typing <= 4);
  }
  function startSmart(s) {
    const items = smartPool(s, 12);
    if (!items.length) return toast('Rien à réviser pour l’instant 🎉');
    startSession({ sid: s.id, title: 'Révision intelligente', items: shuffle(items), kind: 'smart' });
  }
  function startExam(s) {
    const pool = s.chapters.filter(c => !isKnown(c)).flatMap(chItems);
    let items;
    if (isPC()) {
      const code = shuffle(pool.filter(e => TYPING[e.t] && (e.lv.diff || 2) >= 2)).slice(0, 6);
      const q = shuffle(pool.filter(e => !TYPING[e.t] && e.t !== 'match')).slice(0, 10 - code.length);
      items = [...q, ...code];
    } else items = shuffle(pool.filter(e => e.t !== 'match')).slice(0, 15);
    startSession({ sid: s.id, title: 'Examen blanc', items, kind: 'exam', exam: true });
  }
  function startSession(o) {
    SESSION = Object.assign({ i: 0, queue: o.items.slice(), done: [], first: {}, xp: 0, combo: 0, maxCombo: 0, t0: Date.now(), retried: {}, answers: {} }, o);
    go('#/play');
  }

  function record(ex, ok, firstTry, given) {
    const st = S.ex[ex.id] = S.ex[ex.id] || { n: 0, ok: 0, ko: 0, box: 0 };
    st.n++; ok ? st.ok++ : st.ko++;
    if (ok && firstTry) st.box = Math.min(5, st.box + 1); else if (!ok) st.box = 0;
    const IV = [0, 1, 3, 7, 16, 35];
    st.last = Date.now(); st.due = Date.now() + IV[st.box] * 864e5;
    if (!ok) {
      const m = S.mist[ex.id] || { n: 0 };
      S.mist[ex.id] = { n: m.n + 1, given: given == null ? m.given : String(given).slice(0, 1500), at: Date.now(), fixed: false };
    } else if (S.mist[ex.id] && st.box >= 2) S.mist[ex.id].fixed = true;
    save();
  }

  function renderSession() {
    const ss = SESSION;
    if (ss.i >= ss.queue.length) return endSession();
    const ex = ss.queue[ss.i];
    const s = R.subjects[ss.sid];
    const pct = Math.round(ss.i / ss.queue.length * 100);
    const label = { qcm: 'Choisis la bonne réponse', multi: 'Plusieurs réponses possibles', tf: 'Vrai ou faux ?', fill: 'Complète les trous', order: 'Remets dans l’ordre', match: 'Associe les paires', code: 'Complète le code', sql: 'Écris la requête SQL', write: 'Écris le code C#' }[ex.t];
    const timer = ss.exam ? `<span class="pill" id="timer">⏱ 0:00</span>` : `<span class="combo" id="combo">${ss.combo >= 2 ? '🔥×' + ss.combo : ''}</span>`;
    app.innerHTML = `<div class="session">
      <div class="sess-top"><button class="iconbtn" id="quit" aria-label="Quitter">✕</button><div class="bar"><i style="width:${pct}%"></i></div>${timer}</div>
      <div class="qtype">${ss.queue[ss.i]._retry ? '🔁 On retente · ' : ''}${label}${ex.ch ? ` · <span class="muted">${esc(ex.ch.title)}</span>` : ''}</div>
      <div class="question">${md(ex.q)}</div>
      ${ex.code && ex.t !== 'fill' ? `<pre class="code">${E.hl(ex.code, ex.lang || 'sql')}</pre>` : ''}
      <div id="show"></div>
      <div id="zone"></div>
    </div>
    <div class="footer" id="foot"><div id="fb"></div><div class="inner" id="btns"></div></div>`;
    $('#quit').onclick = () => { if (confirm('Quitter la session ? Ta progression sur les questions déjà faites est gardée.')) { SESSION = null; go('#/s/' + ss.sid); } };
    if (ss.exam) { const tick = () => { const t = $('#timer'); if (!t || SESSION !== ss) return; const sec = Math.floor((Date.now() - ss.t0) / 1000); t.textContent = `⏱ ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; setTimeout(tick, 1000); }; tick(); }
    if (ex.show) E.ready.then(() => { const db = E.open(s, ex.db); $('#show').innerHTML = ex.show.map(q => { const r = E.run(db, q); return `<div class="small muted mono" style="margin-top:8px">${esc(q)}</div><div class="result" style="margin-top:4px;max-height:220px">${r.ok ? tableHtml(r.results[r.results.length - 1]) : esc(r.error)}</div>`; }).join(''); db.close(); });
    const R_ = RENDER[ex.t];
    R_(ex, $('#zone'), s, ss);
  }

  // Footer : bouton Vérifier → feedback → Continuer
  function footerCheck(ready, onCheck) {
    const b = $('#btns');
    b.innerHTML = `<button class="btn block" id="chk" ${ready ? '' : 'disabled'}>Vérifier</button>`;
    $('#chk').onclick = onCheck;
    document.onkeydown = e => { if (e.key === 'Enter' && !e.target.matches('textarea,input') && !$('#chk').disabled) { e.preventDefault(); onCheck(); } };
    return v => { const c = $('#chk'); if (c) c.disabled = !v; };
  }
  function showFeedback(ex, ok, opts = {}) {
    const ss = SESSION, foot = $('#foot');
    const firstTry = !ss.first.hasOwnProperty(ex.id);
    if (firstTry) ss.first[ex.id] = ok;
    ss.answers[ex.id] = { ok, given: opts.given };
    record(ex, ok, firstTry && !ex._retry, opts.given);
    let gain = 0;
    if (ok) { ss.combo++; ss.maxCombo = Math.max(ss.maxCombo, ss.combo); gain = (firstTry && !ex._retry ? 10 : 5) + (ss.combo >= 3 ? 2 : 0); ss.xp += gain; addXp(gain); if (ss.combo > S.best.combo) { S.best.combo = ss.combo; save(); } }
    else { ss.combo = 0; if (!ss.exam && !ss.retried[ex.id] && !TYPING[ex.t]) { ss.retried[ex.id] = 1; ss.queue.push(Object.assign(Object.create(Object.getPrototypeOf(ex)), ex, { _retry: true })); } }
    if (ss.exam) { ss.i++; return renderSession(); }
    ok ? sfx.ok() : sfx.ko();
    const cmb = $('#combo'); if (cmb) { cmb.textContent = ss.combo >= 2 ? '🔥×' + ss.combo : ''; cmb.classList.add('pop'); }
    const praise = ['Bien joué !', 'Excellent !', 'Parfait !', 'Bravo !', 'Nickel !', 'Top !'];
    foot.classList.add(ok ? 'okstate' : 'kostate');
    $('#fb').innerHTML = `<div class="fb"><div class="head">${ok ? '✅ ' + praise[Math.floor(Math.random() * praise.length)] + (gain ? ` <span class="small">+${gain} XP</span>` : '') : '❌ Pas tout à fait…'}</div>
      ${opts.warn ? `<div class="why" style="background:rgba(245,158,11,.12)">⚠️ ${opts.warn}</div>` : ''}
      ${!ok && opts.correct !== false ? `<div class="sol"><b>Bonne réponse :</b> ${fmtAns(correctText(ex), ex)}</div>` : ''}
      ${!ok && opts.why ? `<div class="why">${md(opts.why)}</div>` : ''}
      ${ex.exp ? `<div class="exp">💡 ${md(ex.exp)}</div>` : ''}</div>`;
    $('#btns').innerHTML = `<button class="btn block ${ok ? 'ok' : 'ko'}" id="cont">Continuer</button>`;
    $('#cont').onclick = () => { ss.i++; renderSession(); };
    $('#cont').focus();
    document.onkeydown = e => { if (e.key === 'Enter' && !e.target.matches('textarea')) { e.preventDefault(); $('#cont').click(); } };
    if (!ok) { const z = $('#zone'); z.classList.add('shake'); }
  }

  // ---------- Rendus par type ----------
  const RENDER = {};
  const keys = 'ABCDEFGH';
  RENDER.qcm = (ex, z) => {
    const order = shuffle(ex.opts.map((_, i) => i));
    let sel = null;
    z.innerHTML = `<div class="opts">${order.map((oi, k) => `<button class="opt" data-i="${oi}"><span class="k">${keys[k]}</span><span class="grow">${ex.optsCode ? `<pre class="code wrap" style="margin:0">${E.hl(ex.opts[oi], ex.lang || 'sql')}</pre>` : md(ex.opts[oi])}</span></button>`).join('')}</div>`;
    const setReady = footerCheck(false, check);
    $$('.opt', z).forEach(b => b.onclick = () => { $$('.opt', z).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = +b.dataset.i; setReady(true); });
    const kd = document.onkeydown;
    document.onkeydown = e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= order.length) { $$('.opt', z)[k - 1].click(); return; } kd && kd(e); };
    function check() {
      const ok = sel === ex.a;
      $$('.opt', z).forEach(b => { const i = +b.dataset.i; b.disabled = true; if (i === ex.a) b.classList.add('right'); else if (i === sel) b.classList.add('wrong'); });
      showFeedback(ex, ok, { given: ex.opts[sel], why: ex.why && ex.why[sel], correct: false });
    }
  };
  RENDER.multi = (ex, z) => {
    const order = shuffle(ex.opts.map((_, i) => i)); const sel = new Set();
    z.innerHTML = `<div class="opts">${order.map((oi, k) => `<button class="opt" data-i="${oi}"><span class="k">${keys[k]}</span><span class="grow">${md(ex.opts[oi])}</span></button>`).join('')}</div>`;
    const setReady = footerCheck(false, check);
    $$('.opt', z).forEach(b => b.onclick = () => { const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle('sel'); setReady(sel.size > 0); });
    function check() {
      const A = new Set(ex.a), ok = A.size === sel.size && [...A].every(i => sel.has(i));
      $$('.opt', z).forEach(b => { const i = +b.dataset.i; b.disabled = true; if (A.has(i)) b.classList.add('right'); else if (sel.has(i)) b.classList.add('wrong'); });
      const whys = [...sel].filter(i => !A.has(i) && ex.why && ex.why[i]).map(i => ex.why[i]);
      showFeedback(ex, ok, { given: [...sel].map(i => ex.opts[i]).join(' · '), why: whys.join('\n'), correct: false });
    }
  };
  RENDER.tf = (ex, z) => {
    let sel = null;
    z.innerHTML = `<div class="tf"><button class="opt" data-v="1">✔️ Vrai</button><button class="opt" data-v="0">✖️ Faux</button></div>`;
    const setReady = footerCheck(false, check);
    $$('.opt', z).forEach(b => b.onclick = () => { $$('.opt', z).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b.dataset.v === '1'; setReady(true); });
    function check() {
      const ok = sel === ex.a;
      $$('.opt', z).forEach(b => { const v = b.dataset.v === '1'; b.disabled = true; if (v === ex.a) b.classList.add('right'); else if (v === sel) b.classList.add('wrong'); });
      showFeedback(ex, ok, { given: sel ? 'Vrai' : 'Faux', correct: false });
    }
  };
  RENDER.fill = (ex, z) => {
    const n = (ex.code.match(/___/g) || []).length;
    const vals = Array(n).fill(null); let active = 0;
    const chips = shuffle(ex.opts.map((o, i) => ({ o, i })));
    const draw = () => {
      let k = 0;
      const code = esc(ex.code).replace(/___/g, () => { const j = k++; return `<span class="slot ${vals[j] != null ? 'filled' : ''} ${j === active ? 'active' : ''}" data-s="${j}">${vals[j] != null ? esc(chips.find(c => c.i === vals[j]).o) : '&nbsp;'}</span>`; });
      z.innerHTML = `<div class="fillcode mono">${code}</div><div class="bank">${chips.map(c => `<button class="chip ${vals.includes(c.i) ? 'used' : ''}" data-c="${c.i}">${esc(c.o)}</button>`).join('')}</div>`;
      $$('.slot', z).forEach(sl => sl.onclick = () => { const j = +sl.dataset.s; if (vals[j] != null) vals[j] = null; active = j; draw(); });
      $$('.chip', z).forEach(c => c.onclick = () => { vals[active] = +c.dataset.c; const nx = vals.findIndex(v => v == null); active = nx < 0 ? active : nx; draw(); });
      setReady(vals.every(v => v != null));
    };
    const setReady = footerCheck(false, check);
    draw();
    function check() {
      const given = vals.map(v => ex.opts[v]);
      const okEach = given.map((g, j) => (Array.isArray(ex.a[j]) ? ex.a[j] : [ex.a[j]]).some(a => E.normCode(a) === E.normCode(g)));
      $$('.slot', z).forEach((sl, j) => sl.classList.add(okEach[j] ? 'right' : 'wrong'));
      $$('.chip', z).forEach(c => c.disabled = true);
      let k = 0;
      showFeedback(ex, okEach.every(Boolean), { given: ex.code.replace(/___/g, () => given[k++]) });
    }
  };
  RENDER.order = (ex, z) => {
    const all = shuffle([...ex.tokens.map((t, i) => ({ t, i })), ...(ex.distract || []).map((t, i) => ({ t, i: 100 + i }))]);
    const picked = [];
    const draw = () => {
      z.innerHTML = `<div class="answer-zone">${picked.map((p, k) => `<button class="chip" data-k="${k}">${esc(all.find(a => a.i === p).t)}</button>`).join('') || '<span class="muted small">Touche les blocs dans l’ordre…</span>'}</div>
        <div class="bank">${all.map(a => `<button class="chip ${picked.includes(a.i) ? 'used' : ''}" data-i="${a.i}">${esc(a.t)}</button>`).join('')}</div>`;
      $$('.answer-zone .chip', z).forEach(c => c.onclick = () => { picked.splice(+c.dataset.k, 1); draw(); });
      $$('.bank .chip', z).forEach(c => c.onclick = () => { picked.push(+c.dataset.i); draw(); });
      setReady(picked.length >= ex.tokens.length);
    };
    const setReady = footerCheck(false, check);
    draw();
    function check() {
      const given = picked.map(p => all.find(a => a.i === p).t).join(' ');
      const goods = [ex.tokens.join(' '), ...(ex.alt || []).map(a => a.join(' '))].map(E.normCode);
      const ok = goods.includes(E.normCode(given));
      $$('.chip', z).forEach(c => c.disabled = true);
      showFeedback(ex, ok, { given });
    }
  };
  RENDER.match = (ex, z) => {
    const L = ex.pairs.map((p, i) => ({ t: p[0], i })), Rr = shuffle(ex.pairs.map((p, i) => ({ t: p[1], i })));
    let selL = null, errors = 0; const done = new Set();
    z.innerHTML = `<div class="match"><div class="opts">${L.map(l => `<button class="opt" data-l="${l.i}">${md(l.t)}</button>`).join('')}</div><div class="opts">${Rr.map(r => `<button class="opt" data-r="${r.i}">${md(r.t)}</button>`).join('')}</div></div>`;
    const setReady = footerCheck(false, check);
    $$('[data-l]', z).forEach(b => b.onclick = () => { $$('[data-l]', z).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); selL = +b.dataset.l; });
    $$('[data-r]', z).forEach(b => b.onclick = () => {
      if (selL == null) return toast('Choisis d’abord un élément à gauche');
      const r = +b.dataset.r, lb = $(`[data-l="${selL}"]`, z);
      if (r === selL) { done.add(r); lb.classList.remove('sel'); lb.classList.add('done'); b.classList.add('done'); tone([700], 0.06); selL = null; if (done.size === L.length) setReady(true); }
      else { errors++; b.classList.add('flash'); lb.classList.add('flash'); sfx.ko(); setTimeout(() => { b.classList.remove('flash'); lb.classList.remove('flash'); }, 450); }
    });
    function check() { showFeedback(ex, errors === 0, { given: errors ? `${errors} association(s) fausse(s) avant de trouver` : null, correct: false }); }
  };
  RENDER.code = (ex, z) => {
    const n = ex.blanks.length;
    if (!isPC()) {
      // Mobile : on transforme en exercice à trous avec étiquettes
      const fake = Object.assign({}, ex, { t: 'fill', code: ex.template.replace(/\{\{\d+\}\}/g, '___'), opts: [...ex.blanks.map(b => b[0]), ...(ex.distract || [])], a: ex.blanks });
      // l’ordre des trous suit l’ordre d’apparition dans le template
      const ord = (ex.template.match(/\{\{(\d+)\}\}/g) || []).map(m => +m.replace(/\D/g, ''));
      fake.a = ord.map(i => ex.blanks[i]);
      fake.opts = [...ord.map(i => ex.blanks[i][0]), ...(ex.distract || [])];
      return RENDER.fill(Object.assign(fake, { id: ex.id }), z, null, null, ex);
    }
    // marqueurs en zone Unicode privée : la coloration syntaxique ne les touche pas
    const html = E.hl(ex.template.replace(/\{\{(\d+)\}\}/g, (m, i) => String.fromCharCode(0xE000 + +i)), ex.lang || 'csharp')
      .replace(/[\uE000-\uE0FF]/g, c => { const i = c.charCodeAt(0) - 0xE000; return `<span class="slot filled"><input data-b="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" size="${Math.max(6, ex.blanks[i][0].length)}"></span>`; });
    z.innerHTML = `<div class="fillcode mono" style="line-height:2.2">${html}</div><p class="kbd" style="margin-top:8px"><b>Tab</b> trou suivant · <b>Entrée</b> vérifier</p>`;
    const inputs = $$('input', z);
    const setReady = footerCheck(false, check);
    inputs.forEach(inp => inp.oninput = () => setReady(inputs.every(i => i.value.trim())));
    inputs.forEach(inp => inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (inputs.every(i => i.value.trim())) check(); } });
    inputs[0] && inputs[0].focus();
    function check() {
      const okEach = inputs.map(inp => ex.blanks[+inp.dataset.b].some(a => E.normCode(a) === E.normCode(inp.value)));
      inputs.forEach((inp, k) => { inp.parentElement.classList.add(okEach[k] ? 'right' : 'wrong'); inp.disabled = true; });
      showFeedback(ex, okEach.every(Boolean), { given: ex.template.replace(/\{\{(\d+)\}\}/g, (m, i) => inputs.find(x => x.dataset.b === i).value) });
    }
  };

  // ---------- Éditeur de code (SQL / C#) ----------
  function editor(el, lang, initial, onKey) {
    el.innerHTML = `<div class="editor"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="${lang === 'sql' ? 'SELECT …' : '// ton code C#'}"></textarea></div>`;
    const ta = $('textarea', el), pre = $('pre', el);
    const sync = () => { pre.innerHTML = E.hl(ta.value, lang) + '\n'; };
    ta.value = initial || ''; sync();
    ta.addEventListener('input', sync);
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); sync(); }
      onKey && onKey(e);
    });
    return { get: () => ta.value, set: v => { ta.value = v; sync(); }, focus: () => ta.focus(), ta };
  }
  function schemaHtml(s, dbKey, setup) {
    const db = E.open(s, dbKey, setup);
    const tables = (db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY rowid")[0] || { values: [] }).values.map(r => r[0]);
    const html = tables.map(t => {
      const cols = (db.exec(`SELECT name, pk FROM pragma_table_info('${t}')`)[0] || { values: [] }).values;
      const fks = new Set(((db.exec(`SELECT "from" FROM pragma_foreign_key_list('${t}')`)[0] || { values: [] }).values).map(r => r[0]));
      return `<div class="tbl" data-t="${t}"><b>${t}</b> <span class="small muted">· voir</span><div class="cols">${cols.map(c => `${fks.has(c[0]) ? '#' : ''}${c[1] ? `<u>${c[0]}</u>` : c[0]}`).join(', ')}</div></div>`;
    }).join('');
    db.close();
    return html;
  }
  RENDER.sql = (ex, z, s, ss) => {
    z.innerHTML = '<div class="muted">Chargement du moteur SQL…</div>';
    E.ready.then(() => {
      const dkey = ex.id;
      z.innerHTML = `<div class="ws">
        <div><div id="ed"></div>
          <div class="row wrapr" style="margin-top:10px"><button class="btn ghost sm" id="run">▶ Exécuter</button><button class="btn ghost sm" id="hint">💡 Indice</button><button class="btn ghost sm" id="solb">👀 Solution</button><span class="kbd grow" style="text-align:right"><b>Ctrl</b>+<b>Entrée</b> valider · <b>Alt</b>+<b>Entrée</b> exécuter</span></div>
          <div id="out" style="margin-top:12px"></div></div>
        <div class="card" style="padding:12px"><div class="row"><b class="grow">🗂️ Schéma ${esc(s.databases[ex.db] ? s.databases[ex.db].label : '')}</b></div><p class="small muted" style="margin:4px 0 8px">Clique une table pour voir son contenu. <u>souligné</u> = clé primaire, # = clé étrangère.</p><div class="schema">${schemaHtml(s, ex.db, ex.setup)}</div><div id="peek"></div></div>
      </div>`;
      const ed = editor($('#ed', z), 'sql', S.drafts[dkey] || ex.start || '', e => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); validate(); }
        if (e.key === 'Enter' && e.altKey) { e.preventDefault(); run(); }
      });
      ed.ta.addEventListener('input', () => { S.drafts[dkey] = ed.get(); save(); });
      setTimeout(() => ed.focus(), 50);
      $$('.tbl', z).forEach(t => t.onclick = () => { const db = E.open(s, ex.db, ex.setup); const r = E.run(db, `SELECT * FROM ${t.dataset.t}`); db.close(); $('#peek', z).innerHTML = `<div class="small" style="margin-top:8px"><b>${t.dataset.t}</b></div><div class="result" style="margin-top:4px">${tableHtml(r.results[0])}</div>`; });
      let hintN = 0, failed = false;
      $('#hint', z).onclick = () => {
        const hs = ex.hints || [];
        if (!hs.length) return toast('Pas d’indice pour celui-là : regarde le schéma 😉');
        $('#out', z).innerHTML = `<div class="trap"><b>💡 Indice ${Math.min(hintN + 1, hs.length)}/${hs.length}</b>${md(hs[Math.min(hintN, hs.length - 1)])}</div>`; hintN++;
      };
      function run() {
        const db = E.open(s, ex.db, ex.setup); const r = E.run(db, ed.get()); db.close();
        $('#out', z).innerHTML = r.ok ? `<div class="small muted">Résultat (${r.results.length ? r.results[r.results.length - 1].values.length : 0} ligne·s) — pas encore validé</div><div class="result" style="margin-top:4px">${r.results.length ? tableHtml(r.results[r.results.length - 1]) : '<div class="small muted" style="padding:8px">Requête exécutée (aucun résultat à afficher).</div>'}</div>`
          : `<div class="errbox">${esc(r.error)}</div><div class="small" style="margin-top:6px">${E.translateError(r.error)}</div>`;
      }
      $('#run', z).onclick = run;
      $('#solb', z).onclick = () => { if (!ss.exam && confirm('Voir la solution ? La question sera comptée comme ratée.')) giveUp(); };
      function giveUp() { finish(false, ed.get() || '(abandon)'); }
      footerCheck(true, validate);
      $('#chk').textContent = ss.exam ? 'Valider et passer' : 'Valider';
      function validate() {
        const code = ed.get();
        if (!code.trim()) return toast('Écris ta requête d’abord ✍️');
        const res = E.checkSql(s, ex, code);
        if (ss.exam) return finish(res.ok, code, res);
        if (res.ok) return finish(true, code, res);
        if (!failed) { failed = true; record(ex, false, true, code); ss.first[ex.id] = false; }
        sfx.ko();
        $('#out', z).innerHTML = `<div class="card" style="border-color:var(--ko);background:var(--ko-l)"><b style="color:var(--ko)">❌ Pas encore…</b>
          ${res.error ? `<div class="errbox" style="margin-top:6px">${esc(res.error)}</div>` : ''}
          <ul class="hints">${res.hints.map(h => `<li>${h}</li>`).join('')}</ul>
          ${res.got ? `<details style="margin-top:6px"><summary class="small"><b>${ex.check ? 'Comparer la structure / le contenu obtenus et attendus' : 'Comparer ton résultat et le résultat attendu'}</b></summary>${res.expected.map((e, i) => `<div class="grid cols2" style="margin-top:6px"><div><div class="small muted">${ex.check ? 'Chez toi' : 'Ton résultat'} (${res.got[i].values.length})</div><div class="result">${tableHtml(res.got[i], 50)}</div></div><div><div class="small muted">Attendu (${e.values.length})</div><div class="result">${tableHtml(e, 50)}</div></div></div>`).join('')}</details>` : ''}
          <div class="small muted" style="margin-top:6px">Corrige et revalide, ou demande un indice.</div></div>`;
        $('#out', z).classList.remove('shake'); void $('#out', z).offsetWidth; $('#out', z).classList.add('shake');
      }
      function finish(ok, code, res) {
        delete S.drafts[dkey]; save();
        if (failed && ok) {
          // réussi après erreur : la question compte comme réussie au 2e essai
          const st = S.ex[ex.id]; st.ok++; save();
          ss.combo++; ss.xp += 5; addXp(5);
          ss.answers[ex.id] = { ok: true, given: code };
          sfx.ok();
          $('#foot').classList.add('okstate');
          $('#fb').innerHTML = `<div class="fb"><div class="head">✅ Réussi au 2e essai <span class="small">+5 XP</span></div>${res && res.warn ? `<div class="why" style="background:rgba(245,158,11,.12)">⚠️ ${res.warn}</div>` : ''}<div class="sol"><b>Une solution :</b>${fmtAns(ex.sol, ex)}</div>${ex.exp ? `<div class="exp">💡 ${md(ex.exp)}</div>` : ''}</div>`;
          $('#btns').innerHTML = `<button class="btn block ok" id="cont">Continuer</button>`;
          $('#cont').onclick = () => { ss.i++; renderSession(); };
          document.onkeydown = e => { if (e.key === 'Enter' && !e.target.matches('textarea')) $('#cont').click(); };
          return;
        }
        if (failed && !ok) { ss.answers[ex.id] = { ok: false, given: code }; ss.combo = 0; sfx.ko(); $('#foot').classList.add('kostate'); $('#fb').innerHTML = `<div class="fb"><div class="head">📖 Solution</div>${fmtAns(ex.sol, ex)}${ex.exp ? `<div class="exp">💡 ${md(ex.exp)}</div>` : ''}</div>`; $('#btns').innerHTML = `<button class="btn block ko" id="cont">Continuer</button>`; $('#cont').onclick = () => { ss.i++; renderSession(); }; return; }
        showFeedback(ex, ok, { given: code, warn: res && res.warn });
      }
    });
  };
  RENDER.write = (ex, z, s, ss) => {
    const dkey = ex.id;
    z.innerHTML = `<div id="ed"></div><div class="row wrapr" style="margin-top:10px"><button class="btn ghost sm" id="solb">👀 Solution</button><span class="kbd grow" style="text-align:right"><b>Ctrl</b>+<b>Entrée</b> valider</span></div><div id="out" style="margin-top:12px"></div>`;
    const ed = editor($('#ed', z), 'csharp', S.drafts[dkey] || ex.start || '', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); validate(); } });
    ed.ta.addEventListener('input', () => { S.drafts[dkey] = ed.get(); save(); });
    setTimeout(() => ed.focus(), 50);
    let failed = false;
    footerCheck(true, validate);
    $('#chk').textContent = ss.exam ? 'Valider et passer' : 'Valider';
    $('#solb').onclick = () => { if (!ss.exam && confirm('Voir la solution ? La question sera comptée comme ratée.')) { delete S.drafts[dkey]; showFeedback(ex, false, { given: ed.get() }); } };
    function validate() {
      const code = ed.get(); const r = E.checkWrite(ex, code);
      if (r.ok || ss.exam) { delete S.drafts[dkey]; save(); return showFeedback(ex, r.ok, { given: code }); }
      if (!failed) { failed = true; record(ex, false, true, code); ss.first[ex.id] = false; }
      sfx.ko();
      $('#out').innerHTML = `<div class="card" style="border-color:var(--ko);background:var(--ko-l)"><b style="color:var(--ko)">❌ Il manque des éléments :</b><ul class="hints">${r.missing.map(m => `<li>${m.label}${m.hint ? ` — <span class="muted">${m.hint}</span>` : ''}</li>`).join('')}${r.order.map(o => `<li>${o}</li>`).join('')}</ul></div>`;
    }
  };

  function endSession() {
    const ss = SESSION; const s = R.subjects[ss.sid];
    const uniq = Object.keys(ss.first); const good = uniq.filter(id => ss.first[id]).length;
    const acc = uniq.length ? Math.round(good / uniq.length * 100) : 100;
    const sec = Math.round((Date.now() - ss.t0) / 1000);
    let st = 0;
    if (ss.level) {
      st = acc >= 90 ? 3 : acc >= 70 ? 2 : 1;
      const prev = S.lv[ss.level.key] || {};
      S.lv[ss.level.key] = { done: true, stars: Math.max(prev.stars || 0, st) };
      if (!prev.done) { addXp(20); ss.xp += 20; }
      save();
    }
    sfx.win(); if (acc >= 70) confetti();
    const wrong = uniq.filter(id => !ss.first[id]).map(id => EX[id]);
    const examList = ss.exam ? ss.items.map(ex => { const a = ss.answers[ex.id] || {}; return `<div class="card mist ${a.ok ? 'fixed' : ''}" style="text-align:left;margin-bottom:10px"><div class="row"><b class="grow">${a.ok ? '✅' : '❌'} ${esc(ex.ch.title)}</b></div><div style="margin-top:6px">${md(shortQ(ex))}</div>${!a.ok ? `${a.given ? `<div class="small" style="margin-top:6px;color:var(--ko)">Toi :</div>${fmtAns(a.given, ex)}` : ''}<div class="small" style="margin-top:6px;color:var(--ok)">Correct :</div>${fmtAns(correctText(ex), ex)}${ex.exp ? `<div class="small muted">${md(ex.exp)}</div>` : ''}` : ''}</div>`; }).join('') : '';
    const note = ss.exam ? `<div class="card" style="margin:10px 0"><b style="font-size:28px">${(good / Math.max(1, ss.items.length) * 20).toFixed(1)} / 20</b><div class="small muted">Note indicative</div></div>` : '';
    SESSION = null;
    app.innerHTML = `<div class="wrap"><div class="endscr">
      <div class="big">${acc >= 90 ? '🏆' : acc >= 70 ? '🎉' : acc >= 50 ? '💪' : '🌱'}</div>
      <h1>${acc >= 90 ? 'Impressionnant !' : acc >= 70 ? 'Bien joué !' : acc >= 50 ? 'Ça progresse !' : 'On s’accroche !'}</h1>
      <div class="muted">${esc(ss.title)}</div>${ss.level ? `<div style="font-size:30px;margin-top:6px">${stars(st)}</div>` : ''}
      ${note}
      <div class="kpis"><div class="kpi x"><b>+${ss.xp}</b>XP</div><div class="kpi a"><b>${acc}%</b>du 1er coup</div><div class="kpi t"><b>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</b>temps</div></div>
      ${ss.maxCombo >= 3 ? `<p>🔥 Meilleur combo : <b>${ss.maxCombo}</b></p>` : ''}
      ${wrong.length && !ss.exam ? `<p class="muted">${wrong.length} erreur(s) ajoutée(s) à ta fiche perso 🎯</p>` : ''}
      <div class="grid" style="margin-top:16px">
        <button class="btn block" data-go="#/s/${s.id}">Continuer</button>
        ${wrong.length ? `<button class="btn ghost block" data-go="#/perso/${s.id}">🎯 Voir ma fiche perso</button>` : ''}
      </div>
      ${examList ? `<h2 style="text-align:left">Correction détaillée</h2>${examList}` : ''}
    </div></div>`;
    document.onkeydown = e => { if (e.key === 'Enter') go('#/s/' + s.id); };
  }

  // ================= BAC À SABLE =================
  function renderSandbox(s) {
    const keysDb = Object.keys(s.databases);
    let cur = keysDb[0];
    app.innerHTML = topbar('🧪 Bac à sable SQL', '#/s/' + s.id) + `<div class="wrap">
      <p class="muted">Une vraie base SQL tourne dans ton navigateur (même hors ligne). Rien de ce que tu fais ici ne casse quoi que ce soit : la base est remise à zéro à chaque exécution.</p>
      <div class="tabs" id="dbs">${keysDb.map(k => `<button data-k="${k}" class="${k === cur ? 'on' : ''}">${esc(s.databases[k].label)}</button>`).join('')}</div>
      <div class="ws"><div><div id="ed"></div><div class="row" style="margin-top:10px"><button class="btn sm" id="run">▶ Exécuter</button><span class="kbd grow" style="text-align:right"><b>Ctrl</b>+<b>Entrée</b></span></div><div id="out" style="margin-top:12px"></div></div>
      <div class="card" style="padding:12px"><b>🗂️ Schéma</b><div class="schema" id="sch" style="margin-top:8px">Chargement…</div><div id="peek"></div></div></div></div>`;
    E.ready.then(() => {
      const ed = editor($('#ed'), 'sql', S.drafts['sandbox'] || 'SELECT * FROM Equipe;', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
      ed.ta.addEventListener('input', () => { S.drafts['sandbox'] = ed.get(); save(); });
      const drawSchema = () => { $('#sch').innerHTML = schemaHtml(s, cur); $$('#sch .tbl').forEach(t => t.onclick = () => { ed.set(`SELECT * FROM ${t.dataset.t};`); run(); }); };
      drawSchema();
      $$('#dbs button').forEach(b => b.onclick = () => { cur = b.dataset.k; $$('#dbs button').forEach(x => x.classList.toggle('on', x === b)); drawSchema(); });
      function run() {
        const db = E.open(s, cur); const r = E.run(db, ed.get()); db.close();
        $('#out').innerHTML = r.ok ? (r.results.length ? r.results.map(x => `<div class="result" style="margin-bottom:8px">${tableHtml(x)}</div>`).join('') : '<div class="muted">OK (aucun résultat à afficher)</div>') : `<div class="errbox">${esc(r.error)}</div><div class="small" style="margin-top:6px">${E.translateError(r.error)}</div>`;
      }
      $('#run').onclick = run;
    }).catch(() => { $('#sch').textContent = 'Moteur SQL indisponible.'; });
  }

  // ================= RÉGLAGES =================
  function renderSettings() {
    app.innerHTML = topbar('⚙️ Réglages', '#/') + `<div class="wrap"><div class="card">
      <div class="setting"><span>Mode</span><div class="seg" style="min-width:220px"><button data-mode="mobile" class="${!isPC() ? 'on' : ''}">📱 Tél.</button><button data-mode="pc" class="${isPC() ? 'on' : ''}">💻 PC</button></div></div>
      <div class="setting"><span>Thème</span><div class="seg" style="min-width:220px">${['auto', 'light', 'dark'].map(t => `<button data-th="${t}" class="${S.theme === t ? 'on' : ''}">${{ auto: 'Auto', light: '☀️', dark: '🌙' }[t]}</button>`).join('')}</div></div>
      <div class="setting"><span>Sons</span><button class="switch ${S.sound ? 'on' : ''}" id="snd" aria-label="Sons"></button></div>
      <div class="setting"><span>Objectif quotidien</span><div class="seg" style="min-width:220px">${[20, 50, 100].map(g => `<button data-g="${g}" class="${S.goal === g ? 'on' : ''}">${g} XP</button>`).join('')}</div></div>
    </div>
    <h2>Transférer ma progression</h2><div class="card">
      <p class="small muted">Ta progression est enregistrée sur cet appareil. Pour la transférer (ex. du PC au téléphone), copie le code ici puis colle-le sur l’autre appareil.</p>
      <div class="row wrapr"><button class="btn sm" id="exp">📤 Copier mon code</button><button class="btn ghost sm" id="imp">📥 Importer un code</button></div>
    </div>
    <h2>Installer l’appli</h2><div class="card small">
      <p><b>Android (Chrome)</b> : menu ⋮ → « Ajouter à l’écran d’accueil » / « Installer l’application ».</p>
      <p><b>iPhone (Safari)</b> : bouton Partager → « Sur l’écran d’accueil ».</p>
      <p><b>PC (Chrome/Edge)</b> : icône d’installation dans la barre d’adresse.</p>
      <p class="muted">Une fois ouverte une première fois, l’appli fonctionne <b>sans connexion</b>.</p>
    </div>
    <h2>Zone dangereuse</h2><div class="card"><button class="btn ko sm" id="reset">Réinitialiser ma progression</button></div>
    <p class="small muted" style="text-align:center;margin-top:20px">Révise+ · ${Object.keys(EX).length} exercices</p></div>`;
    $$('[data-mode]').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; save(); renderSettings(); applyTheme(); });
    $$('[data-th]').forEach(b => b.onclick = () => { S.theme = b.dataset.th; save(); applyTheme(); renderSettings(); });
    $$('[data-g]').forEach(b => b.onclick = () => { S.goal = +b.dataset.g; save(); renderSettings(); });
    $('#snd').onclick = () => { S.sound = !S.sound; save(); renderSettings(); };
    $('#exp').onclick = () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({}, S, { drafts: {} })))));
      modal(`<h2>Mon code de progression</h2><textarea class="plain" readonly>${code}</textarea><div class="row" style="margin-top:10px"><button class="btn grow" id="cp">Copier</button></div>`, (m, close) => {
        const ta = $('textarea', m); ta.select();
        $('#cp', m).onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => { toast('Copié ✓'); close(); }).catch(() => { ta.select(); document.execCommand('copy'); toast('Copié ✓'); close(); }); };
      });
    };
    $('#imp').onclick = () => modal(`<h2>Importer un code</h2><p class="small muted">Cela fusionne : on garde le meilleur des deux appareils.</p><textarea class="plain" placeholder="Colle ton code ici"></textarea><div class="row" style="margin-top:10px"><button class="btn grow" id="go">Importer</button></div>`, (m, close) => {
      $('#go', m).onclick = () => {
        try {
          const o = JSON.parse(decodeURIComponent(escape(atob($('textarea', m).value.trim()))));
          S.xp = Math.max(S.xp, o.xp || 0);
          if ((o.streak || {}).last > S.streak.last) S.streak = o.streak;
          for (const k in o.ex || {}) if (!S.ex[k] || (o.ex[k].last || 0) > (S.ex[k].last || 0)) S.ex[k] = o.ex[k];
          for (const k in o.mist || {}) if (!S.mist[k] || (o.mist[k].at || 0) > (S.mist[k].at || 0)) S.mist[k] = o.mist[k];
          for (const k in o.lv || {}) { const a = S.lv[k] || {}, b = o.lv[k]; S.lv[k] = { done: a.done || b.done, stars: Math.max(a.stars || 0, b.stars || 0) }; }
          Object.assign(S.seen, o.seen || {}); Object.assign(S.known, o.known || {});
          save(); close(); toast('Progression importée ✓'); renderSettings();
        } catch (e) { toast('Code invalide 😕'); }
      };
    });
    $('#reset').onclick = () => { if (confirm('Effacer toute ta progression sur cet appareil ?')) { const m = S.mode; S = DEF(); S.mode = m; save(); toast('Progression effacée'); renderSettings(); } };
  }

  // ================= DÉMARRAGE =================
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  route();
  window.__revise = { S, EX, startLevel, go };
})();

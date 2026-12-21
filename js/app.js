// Révise+ — application de révision (hors ligne, mobile & PC)
(function () {
  const E = Engine, R = Revise;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const esc = E.esc;

  // ================= ÉTAT =================
  const KEY = 'revise.v1';
  const DEF = () => ({ v: 2, steps: {}, mode: null, theme: 'auto', sound: true, goal: 50, xp: 0, daily: { d: '', xp: 0 }, streak: { n: 0, last: '' }, seen: {}, ex: {}, mist: {}, lv: {}, known: {}, best: { combo: 0 }, drafts: {}, player: { rate: 1, voice: true }, loot: LOOT0() });
  function LOOT0() { return { chests: [], opened: 0, pityE: 0, pityL: 0, shards: 0, own: { av: { '🦉': 1 }, th: { violet: 1 }, ti: {}, ca: {} }, avatar: '🦉', theme: 'violet', title: '', boost: { mul: 1, until: 0 }, freezes: 0, chDone: {}, dayChest: '', streakChest: 0 }; }
  let S;
  try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = DEF(); }
  S.loot = Object.assign(LOOT0(), S.loot || {}); S.loot.own = Object.assign(LOOT0().own, S.loot.own || {});
  S.player = Object.assign({ rate: 1, voice: true }, S.player || {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // Nouvelle organisation en 4 étapes : on repart de zéro une seule fois (préférences conservées)
  if ((S.v || 1) < 2) {
    const keep = { mode: S.mode, theme: S.theme, sound: S.sound, goal: S.goal, player: S.player, known: S.known };
    S = Object.assign(DEF(), keep); save();
    setTimeout(() => toast('🔄 Nouveau parcours en 4 étapes : ta progression repart de zéro.', 4500), 600);
  }
  S.steps = S.steps || {};
  const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
  function dailyXp() { if (S.daily.d !== today()) S.daily = { d: today(), xp: 0 }; return S.daily.xp; }
  const boostOn = () => S.loot.boost.until > Date.now() ? S.loot.boost.mul : 1;
  function addXp(n) {
    dailyXp();
    n = Math.round(n * boostOn());
    const before = S.daily.xp;
    S.xp += n; S.daily.xp += n;
    if (S.streak.last !== today()) {
      S.streak.n = (S.streak.last === yesterday()) ? S.streak.n + 1 : 1; S.streak.last = today();
      if ([3, 7, 14, 30, 50, 100].includes(S.streak.n) && S.loot.streakChest !== S.streak.n) { S.loot.streakChest = S.streak.n; giveChest('or', `Série de ${S.streak.n} jours 🔥`); }
    }
    if (before < S.goal && S.daily.xp >= S.goal && S.loot.dayChest !== today()) { S.loot.dayChest = today(); giveChest('argent', 'Objectif du jour atteint 🎯'); }
    save();
    return n;
  }
  function streakNow() { return (S.streak.last === today() || S.streak.last === yesterday()) ? S.streak.n : 0; }
  const RANKS = [[0, 'Stagiaire 🐣'], [100, 'Requêteur 🔎'], [300, 'Jointeur 🔗'], [600, 'Agrégateur 📊'], [1000, 'Architecte BDD 🏗️'], [1600, 'DBA en chef 🧙'], [2500, 'Légende SQL 🏆']];
  const rank = () => { let r = RANKS[0]; RANKS.forEach(x => { if (S.xp >= x[0]) r = x; }); const nx = RANKS.find(x => x[0] > S.xp); return { name: r[1], next: nx ? nx[0] : null, from: r[0] }; };

  const THEMES = {
    violet: { n: 'Violet', r: 'C', p: '#7C5CFF', d: '#5B3FE0' },
    ocean: { n: 'Océan', r: 'R', p: '#1E88E5', d: '#1565C0' },
    menthe: { n: 'Menthe', r: 'R', p: '#10B981', d: '#047857' },
    corail: { n: 'Corail', r: 'R', p: '#F25F5C', d: '#C73E3B' },
    neon: { n: 'Néon', r: 'E', p: '#D926C0', d: '#9C148A', g: 'linear-gradient(135deg,#FF2BD6,#7C3AED)' },
    sunset: { n: 'Coucher de soleil', r: 'E', p: '#F26B1D', d: '#C2410C', g: 'linear-gradient(135deg,#FF9A1A,#FF3D7F)' },
    or: { n: 'Or', r: 'L', p: '#C99400', d: '#8F6900', g: 'linear-gradient(135deg,#FFE27A,#E0A800,#B07D00)' },
    galaxie: { n: 'Galaxie', r: 'L', p: '#6D3FE0', d: '#3B1E99', g: 'linear-gradient(135deg,#1E1B4B,#7C3AED,#DB2777)' }
  };
  // ================= THÈME / MODE =================
  function applyTheme() {
    const dark = S.theme === 'dark' || (S.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const th = THEMES[S.loot.theme] || THEMES.violet, st = document.documentElement.style;
    st.setProperty('--primary', th.p); st.setProperty('--primary-d', th.d); st.setProperty('--hero', th.g || `linear-gradient(135deg, ${th.p}, ${th.d})`);
    const mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = th.p;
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

  // ================= COFFRES & COLLECTION =================
  const RAR = { C: { n: 'Commun', c: '#8A94A6' }, R: { n: 'Rare', c: '#2F9BF0' }, E: { n: 'Épique', c: '#A855F7' }, L: { n: 'Légendaire', c: '#F2A900' } };
  const RORD = { C: 0, R: 1, E: 2, L: 3 };
  const CHEST = {
    bois: { n: 'Coffre en bois', drops: 1, odds: { C: 70, R: 24, E: 5, L: 1 } },
    argent: { n: 'Coffre en argent', drops: 2, odds: { C: 50, R: 35, E: 12, L: 3 } },
    or: { n: 'Coffre en or', drops: 3, odds: { C: 25, R: 45, E: 22, L: 8 } }
  };
  const AVATARS = [['🦉', 'C'], ['🐱', 'C'], ['🐶', 'C'], ['🐸', 'C'], ['🐧', 'C'], ['🐨', 'C'], ['🐹', 'C'], ['🦊', 'R'], ['🐼', 'R'], ['🐯', 'R'], ['🐙', 'R'], ['🦁', 'R'], ['🦄', 'E'], ['🤖', 'E'], ['👻', 'E'], ['🦖', 'E'], ['🐉', 'L'], ['🧙', 'L'], ['👑', 'L']];
  const TITLES = [['Requêteur du dimanche', 'C'], ['Chasseur de NULL', 'R'], ['Ami des clés', 'R'], ['Roi du JOIN', 'E'], ['GROUP BY Master', 'E'], ['Normal Form Enjoyer', 'E'], ['Légende du SELECT', 'L'], ['SGBD humain', 'L']];
  const allCards = () => R.order.flatMap(id => (R.subjects[id].cards || []).map(c => Object.assign({ sid: id }, c)));
  const chestHtml = (tier, cls = '') => `<div class="chest ${tier} ${cls}"><div class="lid"></div><div class="box"><i class="lock"></i></div></div>`;
  let pendingToasts = [];
  function giveChest(tier, why, quiet) {
    S.loot.chests.push(tier); save();
    if (SESSION) (SESSION.chests = SESSION.chests || []).push({ tier, why });
    if (quiet || (SESSION && SESSION.ending)) return;
    pendingToasts.push(`🎁 <b>${CHEST[tier].n}</b> gagné ! <span class="small">${why}</span>`);
    setTimeout(flushToasts, 50);
  }
  function flushToasts() { if (!pendingToasts.length) return; const m = pendingToasts.shift(); toast(m, 2600); tone([523, 784, 1046], 0.08, 'triangle', 0.06); if (pendingToasts.length) setTimeout(flushToasts, 2800); }
  function rollRarity(tier) {
    const L = S.loot; L.pityE++; L.pityL++;
    let r = 'C';
    if (L.pityL >= 35) r = 'L'; else if (L.pityE >= 10) r = 'E';
    else { let x = Math.random() * 100; for (const k of ['L', 'E', 'R', 'C']) { x -= CHEST[tier].odds[k]; if (x < 0) { r = k; break; } } }
    if (r === 'L') { L.pityL = 0; L.pityE = 0; } else if (r === 'E') L.pityE = 0;
    return r;
  }
  function rollItem(r) {
    const own = S.loot.own, pool = [];
    pool.push({ k: 'xp', n: { C: 20, R: 50, E: 100, L: 250 }[r], w: 2.5 });
    pool.push({ k: 'shards', n: { C: 10, R: 25, E: 60, L: 150 }[r], w: 1.5 });
    allCards().filter(c => c.r === r).forEach(c => pool.push({ k: 'card', id: c.id, w: own.ca[c.id] ? 0.4 : 3 }));
    AVATARS.filter(a => a[1] === r).forEach(a => pool.push({ k: 'av', id: a[0], w: own.av[a[0]] ? 0.3 : 1.6 }));
    Object.keys(THEMES).filter(t => THEMES[t].r === r).forEach(t => pool.push({ k: 'th', id: t, w: own.th[t] ? 0.3 : 1.6 }));
    TITLES.filter(t => t[1] === r).forEach(t => pool.push({ k: 'ti', id: t[0], w: own.ti[t[0]] ? 0.3 : 1.2 }));
    if (r === 'R') pool.push({ k: 'boost', mul: 2, min: 15, w: 1.5 }, { k: 'freeze', n: 1, w: 1.5 });
    if (r === 'E') pool.push({ k: 'boost', mul: 2, min: 30, w: 1.5 }, { k: 'freeze', n: 2, w: 1 });
    if (r === 'L') pool.push({ k: 'boost', mul: 3, min: 30, w: 1.5 });
    let x = Math.random() * pool.reduce((a, b) => a + b.w, 0);
    for (const it of pool) { x -= it.w; if (x < 0) return Object.assign({ r }, it); }
    return Object.assign({ r }, pool[0]);
  }
  const DUP = { C: 5, R: 15, E: 40, L: 100 };
  // applique un objet gagné et renvoie sa description
  function grant(it) {
    const L = S.loot, own = L.own;
    const d = { r: it.r, k: it.k, id: it.id };
    const dup = (bag, id) => { if (bag[id]) { L.shards += DUP[it.r]; d.dup = DUP[it.r]; return true; } bag[id] = 1; d.isNew = true; return false; };
    switch (it.k) {
      case 'xp': d.e = '⚡'; d.t = `+${it.n} XP`; d.sub = 'Bonus d’expérience'; S.xp += it.n; dailyXp(); S.daily.xp += it.n; break;
      case 'shards': d.e = '💎'; d.t = `+${it.n} éclats`; d.sub = 'Échange-les contre des coffres'; L.shards += it.n; break;
      case 'card': { const c = allCards().find(x => x.id === it.id); d.e = c.e; d.t = c.t; d.sub = 'Carte astuce'; d.txt = c.txt; dup(own.ca, it.id); break; }
      case 'av': d.e = it.id; d.t = 'Avatar'; d.sub = 'Nouvelle tête !'; dup(own.av, it.id); break;
      case 'th': d.e = '🎨'; d.t = 'Thème ' + THEMES[it.id].n; d.sub = 'Nouvelles couleurs'; d.sw = THEMES[it.id].g || THEMES[it.id].p; dup(own.th, it.id); break;
      case 'ti': d.e = '🏷️'; d.t = '« ' + it.id + ' »'; d.sub = 'Titre'; dup(own.ti, it.id); break;
      case 'boost': { d.e = '🚀'; d.t = `XP ×${it.mul} · ${it.min} min`; d.sub = 'Boost activé maintenant'; const b = L.boost, start = Math.max(Date.now(), b.mul === it.mul ? b.until : 0); L.boost = { mul: Math.max(it.mul, b.until > Date.now() ? b.mul : 1), until: start + it.min * 60000 }; break; }
      case 'freeze': d.e = '🧊'; d.t = `+${it.n} gel${it.n > 1 ? 's' : ''} de série`; d.sub = 'Protège ta série si tu rates un jour'; L.freezes += it.n; break;
    }
    return d;
  }
  function checkFreeze() {
    if (!S.streak.last || !S.streak.n || S.streak.last === today() || S.streak.last === yesterday()) return;
    const gap = Math.round((new Date(today() + 'T12:00') - new Date(S.streak.last + 'T12:00')) / 864e5) - 1;
    if (gap >= 1 && S.loot.freezes >= gap) { S.loot.freezes -= gap; S.streak.last = yesterday(); save(); setTimeout(() => toast(`🧊 ${gap} gel${gap > 1 ? 's' : ''} utilisé${gap > 1 ? 's' : ''} : ta série de ${S.streak.n} jours est sauvée !`, 3500), 400); }
  }
  // ---- Ouverture d'un coffre (plein écran) ----
  function openChest(i, after) {
    const L = S.loot; if (i == null || !L.chests[i]) return;
    const tier = L.chests.splice(i, 1)[0]; L.opened++;
    const items = Array.from({ length: CHEST[tier].drops }, () => rollItem(rollRarity(tier))).sort((a, b) => RORD[a.r] - RORD[b.r]);
    const res = items.map(grant); save();
    const best = res.reduce((m, d) => RORD[d.r] > RORD[m] ? d.r : m, 'C');
    const ov = document.createElement('div'); ov.className = 'loot-ov'; document.body.appendChild(ov);
    let taps = 0;
    ov.innerHTML = `<div class="loot-stage"><div class="rays r-${best}"></div><div class="chest-wrap">${chestHtml(tier, 'big')}</div><div class="loot-hint">Touche le coffre pour l’ouvrir</div><div class="loot-cards"></div><div class="loot-actions"></div></div>`;
    const ch = $('.chest', ov), hint = $('.loot-hint', ov);
    const close = () => { ov.remove(); after ? after() : route(); };
    $('.chest-wrap', ov).onclick = () => {
      if (taps >= 3) return; taps++;
      tone([300 + taps * 120], 0.08, 'square', 0.04); navigator.vibrate && navigator.vibrate(30 * taps);
      ch.classList.remove('shake1', 'shake2', 'shake3'); void ch.offsetWidth; ch.classList.add('shake' + taps);
      if (taps >= 2 && RORD[best] >= 2) ov.querySelector('.rays').classList.add('tease');
      hint.textContent = taps < 3 ? ['', 'Encore !', 'Une dernière fois…'][taps] : '';
      if (taps === 3) setTimeout(reveal, 450);
    };
    function reveal() {
      ch.classList.add('open'); ov.querySelector('.rays').classList.add('on');
      tone([392, 523, 659, 784], 0.07, 'triangle', 0.07);
      const box = $('.loot-cards', ov);
      box.innerHTML = res.map((d, k) => `<button class="lcard r${d.r}" data-k="${k}"><div class="back">?</div><div class="front"><div class="rar">${RAR[d.r].n}</div><div class="le">${d.sw ? `<span class="swatch" style="background:${d.sw}"></span>` : d.e}</div><b>${esc(d.t)}</b><div class="ls">${esc(d.sub || '')}</div>${d.dup ? `<div class="dup">Doublon → +${d.dup} 💎</div>` : d.isNew ? '<div class="new">NOUVEAU</div>' : ''}</div></button>`).join('');
      let flipped = 0;
      const flip = b => {
        if (b.classList.contains('flipped')) return; b.classList.add('flipped'); flipped++;
        const d = res[+b.dataset.k];
        const f = { C: [660], R: [660, 880], E: [523, 784, 1046], L: [523, 659, 784, 1046, 1318] }[d.r];
        tone(f, 0.09, 'triangle', 0.07);
        if (RORD[d.r] >= 2) { confetti(); navigator.vibrate && navigator.vibrate([60, 40, 120]); }
        if (flipped === res.length) done();
      };
      $$('.lcard', box).forEach((b, k) => { b.onclick = () => flip(b); setTimeout(() => flip(b), 900 + k * 750); });
    }
    function done() {
      const eq = res.filter(d => d.isNew && ['av', 'th', 'ti'].includes(d.k));
      const more = S.loot.chests.length;
      $('.loot-actions', ov).innerHTML = `${eq.map(d => `<button class="btn sm" data-eq="${d.k}|${esc(d.id)}">Équiper ${d.k === 'av' ? d.id : d.k === 'th' ? 'le thème' : 'le titre'}</button>`).join('')}
        ${more ? `<button class="btn ok" id="nx">🎁 Coffre suivant (${more})</button>` : ''}<button class="btn ghost" id="cl">Fermer</button>`;
      $$('[data-eq]', ov).forEach(b => b.onclick = () => { const [k, id] = b.dataset.eq.split('|'); equip(k, id); b.textContent = 'Équipé ✓'; b.disabled = true; });
      const nx = $('#nx', ov); if (nx) nx.onclick = () => { ov.remove(); openChest(0, after); };
      $('#cl', ov).onclick = close;
    }
  }
  function equip(k, id) {
    if (k === 'av') S.loot.avatar = id; if (k === 'th') S.loot.theme = id; if (k === 'ti') S.loot.title = S.loot.title === id ? '' : id;
    save(); applyTheme();
  }
  // ---- Page « Coffres & collection » ----
  function renderLoot(tab) {
    const L = S.loot; tab = tab || 'coffres';
    const counts = { bois: 0, argent: 0, or: 0 }; L.chests.forEach(t => counts[t]++);
    const cards = allCards(), nC = cards.filter(c => L.own.ca[c.id]).length;
    const bst = L.boost.until > Date.now() ? Math.ceil((L.boost.until - Date.now()) / 60000) : 0;
    const rk = rank();
    app.innerHTML = topbar('🎁 Coffres & collection', '#/') + `<div class="wrap">
      <div class="profile card"><div class="pav">${L.avatar}</div><div class="grow"><b style="font-size:20px">${L.title ? esc(L.title) : esc(rk.name)}</b>
        <div class="small muted">${S.xp} XP · ${rk.name}</div>
        <div class="chips"><span class="chipi">💎 ${L.shards}</span><span class="chipi">🧊 ${L.freezes} gel${L.freezes > 1 ? 's' : ''}</span>${bst ? `<span class="chipi hot">🚀 ×${L.boost.mul} · ${bst} min</span>` : ''}</div></div></div>
      <div class="tabs" id="ltabs">${[['coffres', '🎁 Coffres'], ['cartes', `🃏 Cartes ${nC}/${cards.length}`], ['avatars', '🐾 Avatars'], ['themes', '🎨 Thèmes'], ['titres', '🏷️ Titres']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div id="lbody"></div></div>`;
    $$('#ltabs button').forEach(b => b.onclick = () => renderLoot(b.dataset.t));
    const body = $('#lbody');
    if (tab === 'coffres') {
      body.innerHTML = `${L.chests.length ? `<div class="chest-grid">${['or', 'argent', 'bois'].filter(t => counts[t]).map(t => `<button class="card chest-card" data-open="${t}">${chestHtml(t, 'wiggle')}<b>${CHEST[t].n}</b><span class="small muted">×${counts[t]} · ${CHEST[t].drops} objet${CHEST[t].drops > 1 ? 's' : ''}</span><span class="btn sm ok">Ouvrir</span></button>`).join('')}</div>`
        : `<div class="card empty"><div style="font-size:48px">📭</div><b>Aucun coffre pour l’instant</b><p class="small muted">Gagne des coffres en terminant des niveaux (3★ = coffre en or), en atteignant ton objectif du jour, en enchaînant les jours, en réussissant un examen blanc… et parfois un coffre tombe au hasard pendant les exercices 👀</p></div>`}
        <h2>Boutique d’éclats 💎</h2>
        <div class="grid cols2">
          <div class="card row">${chestHtml('argent')}<div class="grow"><b>Coffre en argent</b><div class="small muted">80 💎</div></div><button class="btn sm" data-buy="argent" ${L.shards < 80 ? 'disabled' : ''}>Acheter</button></div>
          <div class="card row">${chestHtml('or')}<div class="grow"><b>Coffre en or</b><div class="small muted">200 💎</div></div><button class="btn sm" data-buy="or" ${L.shards < 200 ? 'disabled' : ''}>Acheter</button></div>
        </div>
        <details class="card small" style="margin-top:14px"><summary><b>Probabilités</b></summary>
          ${Object.keys(CHEST).map(t => `<p><b>${CHEST[t].n}</b> (${CHEST[t].drops} objet${CHEST[t].drops > 1 ? 's' : ''}) : ${Object.keys(RAR).map(r => `${RAR[r].n} ${CHEST[t].odds[r]} %`).join(' · ')}</p>`).join('')}
          <p class="muted">Garanti : un objet Épique au moins tous les 10 objets, un Légendaire au moins tous les 35. Doublon = éclats 💎.</p></details>`;
      $$('[data-open]', body).forEach(b => b.onclick = () => openChest(L.chests.indexOf(b.dataset.open), () => renderLoot('coffres')));
      $$('[data-buy]', body).forEach(b => b.onclick = () => { const t = b.dataset.buy, cost = t === 'or' ? 200 : 80; if (L.shards < cost) return; L.shards -= cost; L.chests.push(t); save(); openChest(L.chests.length - 1, () => renderLoot('coffres')); });
    }
    if (tab === 'cartes') {
      body.innerHTML = `<p class="small muted">Chaque carte est une astuce de révision. Touche une carte débloquée pour la lire.</p><div class="album">${cards.map(c => L.own.ca[c.id]
        ? `<button class="acard r${c.r}" data-c="${c.id}"><span class="rar">${RAR[c.r].n}</span><span class="le">${c.e}</span><b>${esc(c.t)}</b></button>`
        : `<div class="acard locked r${c.r}"><span class="rar">${RAR[c.r].n}</span><span class="le">?</span><b>???</b></div>`).join('')}</div>`;
      $$('[data-c]', body).forEach(b => b.onclick = () => { const c = cards.find(x => x.id === b.dataset.c); modal(`<div class="acard big r${c.r}"><span class="rar">${RAR[c.r].n}</span><span class="le">${c.e}</span><b>${esc(c.t)}</b></div><div style="margin-top:12px">${md(c.txt)}</div><button class="btn block" id="ok" style="margin-top:14px">OK</button>`, (m, close) => $('#ok', m).onclick = close); });
    }
    if (tab === 'avatars') {
      body.innerHTML = `<div class="pick-grid">${AVATARS.map(([a, r]) => `<button class="pick r${r} ${L.own.av[a] ? '' : 'locked'} ${L.avatar === a ? 'on' : ''}" data-av="${a}" ${L.own.av[a] ? '' : 'disabled'}><span class="le">${L.own.av[a] ? a : '?'}</span><span class="rar">${RAR[r].n}</span></button>`).join('')}</div>`;
      $$('[data-av]', body).forEach(b => b.onclick = () => { equip('av', b.dataset.av); renderLoot('avatars'); });
    }
    if (tab === 'themes') {
      body.innerHTML = `<div class="pick-grid">${Object.keys(THEMES).map(k => { const t = THEMES[k], ok = L.own.th[k]; return `<button class="pick r${t.r} ${ok ? '' : 'locked'} ${L.theme === k ? 'on' : ''}" data-th="${k}" ${ok ? '' : 'disabled'}><span class="swatch" style="background:${ok ? (t.g || t.p) : 'var(--line)'}"></span><b>${ok ? esc(t.n) : '???'}</b><span class="rar">${RAR[t.r].n}</span></button>`; }).join('')}</div>`;
      $$('[data-th]', body).forEach(b => b.onclick = () => { equip('th', b.dataset.th); renderLoot('themes'); });
    }
    if (tab === 'titres') {
      body.innerHTML = `<p class="small muted">Le titre s’affiche à la place de ton rang.</p><div class="grid">${TITLES.map(([t, r]) => { const ok = L.own.ti[t]; return `<button class="pick row r${r} ${ok ? '' : 'locked'} ${L.title === t ? 'on' : ''}" data-ti="${esc(t)}" ${ok ? '' : 'disabled'}><b class="grow" style="text-align:left">${ok ? esc(t) : '???'}</b><span class="rar">${RAR[r].n}</span></button>`; }).join('')}</div>`;
      $$('[data-ti]', body).forEach(b => b.onclick = () => { equip('ti', b.dataset.ti); renderLoot('titres'); });
    }
  }

  // ================= ROUTEUR =================
  let SESSION = null, PL = null;
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  window.addEventListener('hashchange', route);
  function route() {
    if (PL) { PL.destroy(); PL = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    applyTheme();
    window.scrollTo(0, 0);
    document.onkeydown = null;
    const p = (location.hash.replace(/^#\/?/, '') || '').split('/');
    const s = R.subjects[p[1]];
    if (p[0] === 'play' && SESSION) return renderSession();
    if (p[0] === 's' && s) return renderSubject(s);
    if (p[0] === 'c' && s) return renderStep(s, s.chapters.find(c => c.id === p[2]), Math.min(4, Math.max(1, +p[3] || 1)));
    if (p[0] === 'lesson' && s) return renderLesson(s, s.chapters.find(c => c.id === p[2]));
    if (p[0] === 'fiche' && s) return renderFiche(s, s.chapters.find(c => c.id === p[2]));
    if (p[0] === 'perso' && s) return renderPerso(s);
    if (p[0] === 'sandbox' && s) return renderSandbox(s);
    if (p[0] === 'settings') return renderSettings();
    if (p[0] === 'loot') return renderLoot(p[1]);
    renderHome();
  }
  const statsHtml = () => {
    const n = S.loot.chests.length, b = boostOn();
    return `<div class="stats">${b > 1 ? `<span class="pill boost" title="Boost d’XP actif">🚀×${b}</span>` : ''}<span class="pill fire" title="Série de jours">🔥 ${streakNow()}</span><span class="pill xp" title="XP total">⚡ ${S.xp}</span>${n ? `<button class="pill chestpill" data-go="#/loot" title="Coffres à ouvrir">🎁 ${n}</button>` : ''}</div>`;
  };
  function topbar(title, back, extra = '') {
    return `<div class="topbar">${back ? `<button class="iconbtn" data-go="${back}" aria-label="Retour">←</button>` : `<button class="iconbtn avatar" data-go="#/loot" aria-label="Mon profil">${S.loot.avatar}</button>`}<div class="title">${title}</div>${extra}${statsHtml()}</div>`;
  }
  app.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); go(b.dataset.go); } });

  // ================= ACCUEIL =================
  function renderHome() {
    const goal = S.goal, dx = dailyXp(), rk = rank();
    const subs = R.order.map(id => R.subjects[id]);
    const nCh = S.loot.chests.length, h = new Date().getHours();
    const hello = h < 6 ? 'Encore debout ?' : h < 12 ? 'Bonjour' : h < 18 ? 'Salut' : 'Bonsoir';
    app.innerHTML = topbar('Révise+', null, `<button class="iconbtn" data-go="#/settings" aria-label="Réglages">⚙️</button>`) + `
    <div class="wrap">
      <div class="herocard">
        <div class="row"><div class="hav" data-go="#/loot">${S.loot.avatar}</div>
          <div class="grow"><div class="hello">${hello} 👋</div><div class="htitle">${esc(S.loot.title || rk.name)}</div></div>
          <div class="ring big" style="--p:${Math.min(100, Math.round(dx / goal * 100))}"><span>${dx >= goal ? '✓' : Math.min(dx, 999)}<small>/${goal}</small></span></div></div>
        <div class="hgoal">${dx >= goal ? 'Objectif du jour atteint 🎉 Tout ce que tu fais en plus, c’est du bonus.' : `Encore <b>${goal - dx} XP</b> pour ton objectif du jour (et un coffre 🎁)`}</div>
        <div class="bar thin glass"><i style="width:${rk.next ? Math.round((S.xp - rk.from) / (rk.next - rk.from) * 100) : 100}%"></i></div>
        <div class="small hsub">${rk.next ? `${rk.next - S.xp} XP avant le rang suivant` : 'Rang maximum atteint 🏆'} · 🔥 ${streakNow()} jour${streakNow() > 1 ? 's' : ''}${S.loot.freezes ? ` · 🧊 ${S.loot.freezes}` : ''}</div>
      </div>
      ${nCh ? `<button class="card chestbanner" data-go="#/loot">${chestHtml(S.loot.chests.includes('or') ? 'or' : S.loot.chests.includes('argent') ? 'argent' : 'bois', 'wiggle')}<div class="grow"><b>${nCh} coffre${nCh > 1 ? 's' : ''} à ouvrir !</b><div class="small muted">Avatars, thèmes, boosts, cartes astuces…</div></div><span class="btn sm ok">Ouvrir</span></button>` : ''}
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
              <div class="small muted" style="margin-top:4px">${p}% maîtrisé</div></div>
            <span class="go">›</span>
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
  const STEPS = [{ n: 1, e: '🎬', t: 'Vidéo' }, { n: 2, e: '📝', t: 'Synthèse' }, { n: 3, e: '✅', t: 'Quiz' }, { n: 4, e: '🎯', t: 'Ma fiche' }];
  const ckey = ch => `${ch.sid}:${ch.id}`;
  const stepUrl = (ch, n) => `#/c/${ch.sid}/${ch.id}/${n}`;
  const quizLevels = ch => (ch.levels || []).filter(l => lvItems(l).length);
  const quizDone = ch => { const l = quizLevels(ch); return l.length > 0 && l.every(x => (S.lv[x.key] || {}).done); };
  const stepDone = (ch, n) => n === 3 ? quizDone(ch) : !!(S.steps[ckey(ch)] || {})[n];
  const nSteps = ch => STEPS.filter(x => stepDone(ch, x.n)).length;
  function markStep(ch, n, xp = 5) {
    const k = ckey(ch); S.steps[k] = S.steps[k] || {};
    if (S.steps[k][n]) return;
    S.steps[k][n] = 1; if (xp) addXp(xp);
    if (nSteps(ch) === 4 && !S.loot.chDone[k]) { S.loot.chDone[k] = 1; giveChest('or', 'Chapitre terminé 🏆'); }
    save();
  }
  const chapterOrder = s => [...s.chapters.filter(c => !isKnown(c)), ...s.chapters.filter(isKnown)];
  const nextChapter = s => chapterOrder(s).find(ch => nSteps(ch) < 4) || null;
  function renderSubject(s) {
    const nc = nextChapter(s), mist = openMistakes(s.id).length;
    const due = smartPool(s, 12).length;
    const partiel = s.chapters.filter(c => !isKnown(c)), known = s.chapters.filter(isKnown);
    app.innerHTML = topbar(`${s.icon} ${esc(s.name)}`, '#/') + `
    <div class="wrap">
      <div class="hero" style="margin-top:6px">
        <button class="action primary big" id="cont"><span class="ico">▶️</span>${nc ? 'Continuer' : 'Tout est terminé 🎉'}<span class="sub">${nc ? `${nc.icon} ${esc(nc.title)} · ${nSteps(nc)}/4 étapes` : 'Lance une révision intelligente ou un examen blanc'}</span></button>
        <button class="action" id="smart"><span class="ico">🧠</span>Révision intelligente<span class="sub">${due} questions ciblées</span></button>
        <button class="action" id="exam"><span class="ico">📝</span>Examen blanc<span class="sub">${isPC() ? '10 exos chronométrés' : '15 questions chrono'}</span></button>
        <button class="action" data-go="#/perso/${s.id}"><span class="ico">🎯</span>Ma fiche perso globale ${mist ? `<span class="badge">${mist}</span>` : ''}<span class="sub">Toutes tes erreurs → tes règles</span></button>
        <button class="action" data-go="#/sandbox/${s.id}"><span class="ico">🧪</span>Bac à sable SQL<span class="sub">Teste tes requêtes librement</span></button>
      </div>
      <p class="small muted" style="margin:14px 4px 0">Chaque chapitre se fait en 4 étapes : 🎬 vidéo → 📝 synthèse → ✅ quiz → 🎯 ta fiche perso. Tu peux revenir en arrière ou passer une étape à tout moment.</p>
      <div class="group-title">🎯 Priorité partiel</div>
      <div class="grid">${partiel.map(ch => chapterCard(ch, nc)).join('')}</div>
      ${known.length ? `<div class="group-title">✅ Déjà acquis · révision rapide</div><div class="grid">${known.map(ch => chapterCard(ch, nc)).join('')}</div>` : ''}
    </div>`;
    $('#cont').onclick = () => nc ? go(stepUrl(nc, 1)) : startSmart(s);
    $('#smart').onclick = () => startSmart(s);
    $('#exam').onclick = () => startExam(s);
    $$('[data-known]').forEach(b => b.onclick = e => { e.stopPropagation(); const ch = s.chapters[+b.dataset.known]; S.known[ckey(ch)] = !isKnown(ch); save(); renderSubject(s); });
  }
  function chapterCard(ch, nc) {
    const s = R.subjects[ch.sid], ci = s.chapters.indexOf(ch);
    const n = nSteps(ch), known = isKnown(ch), isNext = nc === ch;
    const m = openMistakes(s.id).filter(id => EX[id].ch === ch).length;
    return `<div class="card chap chap2 ${known ? 'acquis' : ''} ${isNext ? 'nextch' : ''}" style="--h:${(ci * 47 + 250) % 360}">
      <button class="chap-head" data-go="${stepUrl(ch, 1)}" aria-label="Lancer ${esc(ch.title)}"><div class="chap-ico">${ch.icon}</div>
        <div class="grow"><div class="chap-title">${esc(ch.title)}</div><div class="tagrow">${ch.cm ? `<span class="tag">${ch.cm}</span>` : ''}${ch.hot ? '<span class="tag warn">partiel</span>' : ''}${n === 4 ? '<span class="tag ok">✓ fini</span>' : ''}${m ? `<span class="tag warn">${m} erreur${m > 1 ? 's' : ''}</span>` : ''}</div>
          <div class="bar thin" style="margin-top:8px"><i style="width:${n * 25}%"></i></div></div>
        <span class="go">${isNext ? '<span class="btn sm">GO</span>' : '›'}</span></button>
      <div class="chap-foot"><div class="ministeps">${STEPS.map(x => `<span class="ms ${stepDone(ch, x.n) ? 'done' : ''}" title="${x.t}">${stepDone(ch, x.n) ? '✓' : x.e} <span>${x.t}</span></span>`).join('')}</div>
        <button class="linkbtn" data-known="${ci}">${known ? '↩︎ À retravailler' : '✅ Je maîtrise'}</button></div>
    </div>`;
  }

  // ================= CHAPITRE EN 4 ÉTAPES =================
  function stepFrame(s, ch, n, body) {
    const ord = chapterOrder(s), nx = ord[ord.indexOf(ch) + 1];
    const stepper = `<div class="stepper">${STEPS.map(x => `<button class="stp ${x.n === n ? 'on' : ''} ${stepDone(ch, x.n) ? 'done' : ''}" data-go="${stepUrl(ch, x.n)}"><span class="stp-n">${stepDone(ch, x.n) && x.n !== n ? '✓' : x.n}</span><span class="stp-t">${x.e} ${x.t}</span></button>`).join('')}</div>`;
    const prev = n > 1 ? `<button class="btn ghost" data-go="${stepUrl(ch, n - 1)}">← ${STEPS[n - 2].e} ${STEPS[n - 2].t}</button>` : `<button class="btn ghost" data-go="#/s/${s.id}">← Chapitres</button>`;
    const next = n < 4 ? `<button class="btn ghost" data-go="${stepUrl(ch, n + 1)}">Passer l’étape →</button>` : `<button class="btn ghost" data-go="${nx ? stepUrl(nx, 1) : '#/s/' + s.id}">Passer → ${nx ? 'chapitre suivant' : 'chapitres'}</button>`;
    app.innerHTML = topbar(`${ch.icon} ${esc(ch.title)}`, '#/s/' + s.id) + `<div class="wrap stepwrap">${stepper}
      <div class="steph"><span class="qtype">Étape ${n}/4</span><h1>${STEPS[n - 1].e} ${{ 1: 'La vidéo explicative', 2: 'La synthèse écrite', 3: 'Le quiz', 4: 'Ta fiche de révision perso' }[n]}</h1></div>
      <div class="stepbody" id="stepbody">${body}</div></div>
      <div class="stepnav"><div class="inner">${prev}${next}</div></div>`;
  }
  function renderStep(s, ch, n) {
    if (!ch) return go('#/s/' + s.id);
    [step1, step2, step3, step4][n - 1](s, ch);
  }
  // Étape 1 : vidéo
  function step1(s, ch) {
    const scenes = s.videos && s.videos[ch.id];
    if (!scenes) {
      stepFrame(s, ch, 1, `<div class="card"><p>Pas encore de vidéo pour ce chapitre : la synthèse écrite (étape 2) contient tout l’essentiel.</p><button class="btn block" data-go="${stepUrl(ch, 2)}">Aller à la synthèse 📝</button></div>`);
      return;
    }
    stepFrame(s, ch, 1, '<div id="pl"></div>');
    PL = Player($('#pl'), {
      scenes, md, settings: S.player, saveSettings: save,
      then: () => go(stepUrl(ch, 2)), thenLabel: 'Étape 2 : la synthèse écrite 📝',
      endText: 'Prochaine étape : la synthèse écrite avec les points les plus importants.',
      onEnd: () => { const first = !S.seen[ckey(ch)]; S.seen[ckey(ch)] = true; markStep(ch, 1, 10); if (first) giveChest('bois', 'Vidéo terminée 🎬'); },
      onRead: (html) => {
        S.seen[ckey(ch)] = true; markStep(ch, 1, 10);
        stepFrame(s, ch, 1, `<div class="readmode">${html}</div>
          <div class="grid" style="margin-top:14px"><button class="btn block" data-go="${stepUrl(ch, 2)}">Étape 2 : la synthèse écrite 📝</button><button class="btn ghost block" id="vid">🎬 Revenir à la vidéo</button></div>`);
        $('#vid').onclick = () => step1(s, ch);
      }
    });
  }
  // Étape 2 : synthèse écrite de la vidéo
  function step2(s, ch) {
    const scenes = (s.videos && s.videos[ch.id]) || [];
    const L = ch.lesson || [];
    const keys = [...scenes.filter(sc => sc.note).map(sc => ({ e: '📌', t: sc.note })), ...L.filter(c => c.trap).map(c => ({ e: '⚠️', t: c.trap }))];
    const plan = scenes.length ? `<details class="card synth-plan"><summary><b>🎬 Plan de la vidéo</b> <span class="muted small">(${scenes.length} parties)</span></summary><ol>${scenes.map(sc => `<li>${esc(sc.h)}</li>`).join('')}</ol></details>` : '';
    const parts = L.map((c, i) => `<div class="card synth"><div class="qtype">${i + 1}/${L.length}</div><h2>${esc(c.h)}</h2><div>${md(c.b)}</div>
      ${c.code ? `<pre class="code">${E.hl(c.code, c.lang || 'sql')}</pre>` : ''}${c.b2 ? `<div>${md(c.b2)}</div>` : ''}
      ${c.trap ? `<div class="trap"><b>⚠️ Piège classique</b>${md(c.trap)}</div>` : ''}</div>`).join('');
    stepFrame(s, ch, 2, `
      ${keys.length ? `<div class="card keypts"><h2>⭐ Les points les plus importants</h2><ul>${keys.map(k => `<li><span class="e">${k.e}</span><span>${md(k.t)}</span></li>`).join('')}</ul></div>` : ''}
      <h2 class="synth-title">📝 Ce qu’il faut savoir</h2>
      ${parts || '<div class="card muted">Synthèse à venir pour ce chapitre.</div>'}
      ${plan}
      <div class="grid" style="margin-top:14px"><button class="btn block" id="okSynth">J’ai compris → Étape 3 : le quiz ✅</button></div>`);
    $('#okSynth').onclick = () => { markStep(ch, 2); go(stepUrl(ch, 3)); };
  }
  // Étape 3 : quiz à difficulté progressive
  function step3(s, ch) {
    const lv = quizLevels(ch);
    const nx = lv.find(l => !(S.lv[l.key] || {}).done);
    const rows = lv.map((l, k) => { const st = S.lv[l.key] || {}; const typing = lvItems(l).filter(e => TYPING[e.t]).length;
      return `<button class="level ${st.done ? 'done' : ''} ${l === nx ? 'cur' : ''}" data-lv="${(ch.levels || []).indexOf(l)}"><span class="num">${st.done ? '✓' : k + 1}</span>
        <span class="grow"><b>${esc(l.title)}</b><div class="diff">Niveau ${k + 1} · ${lvItems(l).length} questions${typing ? ` · ${typing} ⌨️` : ''}</div></span>${stars(st.stars || 0)}</button>`; }).join('');
    stepFrame(s, ch, 3, lv.length ? `
      <p class="muted">Difficulté progressive, du niveau 1 au niveau ${lv.length}. Chaque erreur est expliquée tout de suite, puis ajoutée à ta fiche perso (étape 4).</p>
      <div class="grid">${rows}</div>
      <div class="grid" style="margin-top:14px">${nx ? `<button class="btn block" id="goLv">▶️ ${(S.lv[lv[0].key] || {}).done ? 'Continuer' : 'Commencer'} : niveau ${lv.indexOf(nx) + 1}</button>` : `<div class="card okbox">🎉 Quiz terminé ! Tu peux refaire un niveau pour gagner des étoiles.</div><button class="btn block" data-go="${stepUrl(ch, 4)}">Étape 4 : ta fiche perso 🎯</button>`}</div>`
      : `<div class="card"><p>Pas de quiz pour ce chapitre en mode ${isPC() ? 'PC' : 'téléphone'}.</p><button class="btn block" data-go="${stepUrl(ch, 4)}">Étape 4 : ta fiche perso 🎯</button></div>`);
    $$('[data-lv]').forEach(b => b.onclick = () => startFlowLevel(ch.levels[+b.dataset.lv]));
    const g = $('#goLv'); if (g) g.onclick = () => startFlowLevel(nx);
  }
  function startFlowLevel(lv) {
    startSession({ sid: lv.ch.sid, title: `${lv.ch.title} · Niveau ${quizLevels(lv.ch).indexOf(lv) + 1}`, items: lvItems(lv), level: lv, kind: 'level', back: stepUrl(lv.ch, 3), flowCh: lv.ch });
  }
  // Étape 4 : fiche de révision personnalisée
  function step4(s, ch) {
    const ids = Object.keys(S.mist).filter(id => EX[id] && EX[id].ch === ch);
    const { openG, fixedG } = groupMistakes(ids);
    const open = ids.filter(id => !S.mist[id].fixed).map(id => EX[id]).filter(inMode);
    const ord = chapterOrder(s), nx = ord[ord.indexOf(ch) + 1];
    const parts = (ch.fiche || '').split(/^## /m).filter(x => x.trim());
    stepFrame(s, ch, 4, `<div class="fiche">
      <p class="muted">Construite à partir de <b>tes erreurs</b> sur ce chapitre : chaque erreur devient une règle à retenir. Une règle passe dans « corrigé » quand tu réussis la question 2 fois de suite.</p>
      <div class="row noprint" style="margin-bottom:12px">${open.length ? `<button class="btn grow" id="rev">🔁 Retravailler mes ${open.length} erreur${open.length > 1 ? 's' : ''}</button>` : ''}<button class="btn ghost" id="pr" aria-label="Imprimer">🖨️</button></div>
      ${!ids.length ? `<div class="card"><div class="row"><div class="mascot">🦉</div><p class="grow">${quizDone(ch) ? 'Aucune erreur sur ce chapitre : bravo ! 🎉 Voici quand même l’essentiel à retenir.' : 'Pas encore d’erreur enregistrée : fais le quiz (étape 3) pour que ta fiche se remplisse. En attendant, voici l’essentiel.'}</p></div></div>` : ''}
      ${openG.map(g => mistCard(s, g)).join('')}
      ${fixedG.length ? `<div class="group-title">✅ Erreurs corrigées</div>${fixedG.map(g => mistCard(s, g)).join('')}` : ''}
      ${parts.length ? `<div class="group-title">📋 L’essentiel du chapitre</div>${parts.map(p => { const [h, ...rest] = p.split('\n'); return `<div class="card"><h2>${esc(h)}</h2>${md(rest.join('\n'))}</div>`; }).join('')}` : ''}
      <div class="grid noprint" style="margin-top:14px"><button class="btn ok block" id="fin">✓ Terminer le chapitre${nx ? ' → chapitre suivant' : ''}</button></div>
    </div>`);
    $('#pr').onclick = () => print();
    const rv = $('#rev'); if (rv) rv.onclick = () => startSession({ sid: s.id, title: `Mes erreurs · ${ch.title}`, items: shuffle(open).slice(0, 15), kind: 'review', back: stepUrl(ch, 4) });
    $('#fin').onclick = () => { markStep(ch, 4); toast('Chapitre terminé ✓'); go(nx ? stepUrl(nx, 1) : '#/s/' + s.id); };
  }

  // ================= LEÇON =================
  function renderLesson(s, ch, then) {
    if (!ch) return go('#/s/' + s.id);
    const scenes = s.videos && s.videos[ch.id];
    if (!scenes) return renderLessonCards(s, ch, then);
    const first = !S.seen[`${s.id}:${ch.id}`];
    const startEx = then || (() => { const lv = (ch.levels || []).find(l => lvItems(l).length && !(S.lv[l.key] || {}).done) || (ch.levels || []).find(l => lvItems(l).length); lv ? startSession({ sid: s.id, title: `${ch.title} · N${lv.idx + 1}`, items: lvItems(lv), level: lv, kind: 'level' }) : go('#/s/' + s.id); });
    app.innerHTML = topbar(`🎬 ${esc(ch.title)}`, '#/s/' + s.id) + `<div class="wrap lessonwrap"><div id="pl"></div>
      ${then ? '<button class="btn ghost block" id="skip" style="margin-top:12px">Je connais déjà → passer aux exercices</button>' : ''}</div>`;
    const P = PL = Player($('#pl'), {
      scenes, md, settings: S.player, saveSettings: save, then: startEx,
      thenLabel: 'Passer aux exercices 🚀',
      extra: ch.fiche ? `<button class="btn ghost block" data-go="#/fiche/${s.id}/${ch.id}">📋 Voir la fiche récap</button>` : '',
      onEnd: () => { if (!S.seen[`${s.id}:${ch.id}`] || first) { S.seen[`${s.id}:${ch.id}`] = true; if (first) { addXp(10); giveChest('bois', 'Leçon terminée 🎬'); } save(); } },
      onRead: (html) => {
        S.seen[`${s.id}:${ch.id}`] = true; save();
        app.innerHTML = topbar(`📖 ${esc(ch.title)}`, '#/s/' + s.id) + `<div class="wrap readmode">${html}
          <div class="grid" style="margin-top:14px"><button class="btn block" id="go2">Passer aux exercices 🚀</button><button class="btn ghost block" id="vid">🎬 Revenir à la vidéo</button></div></div>`;
        $('#go2').onclick = startEx; $('#vid').onclick = () => renderLesson(s, ch, then);
      }
    });
    const sk = $('#skip'); if (sk) sk.onclick = () => { P.destroy(); S.seen[`${s.id}:${ch.id}`] = true; save(); then(); };
  }
  function renderLessonCards(s, ch, then) {
    if (!ch.lesson) return go('#/s/' + s.id);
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

  function groupMistakes(ids) {
    const groups = {};
    ids.forEach(id => {
      const ex = EX[id], m = S.mist[id], tag = ex.tag || ('ch:' + ex.ch.id);
      (groups[tag] = groups[tag] || { tag, items: [], n: 0, open: 0 }).items.push({ ex, m });
      groups[tag].n += m.n; if (!m.fixed) groups[tag].open++;
    });
    const list = Object.values(groups).sort((a, b) => (b.open > 0) - (a.open > 0) || b.n - a.n);
    return { list, openG: list.filter(g => g.open), fixedG: list.filter(g => !g.open) };
  }
  function mistCard(s, g) {
    const t = s.tags[g.tag] || {}, ch = g.items[0].ex.ch;
    const title = t.t || ch.title, rule = t.r || '';
    const exs = g.items.sort((a, b) => b.m.at - a.m.at).slice(0, 3).map(({ ex, m }) => `
      <div class="ex"><div>${md(shortQ(ex))}</div>
        ${m.given ? `<div class="y">✗ Toi : ${fmtAns(m.given, ex)}</div>` : ''}
        <div class="g">✓ Correct : ${fmtAns(correctText(ex), ex)}</div>
        ${ex.exp ? `<div class="small muted" style="margin-top:4px">${md(ex.exp)}</div>` : ''}</div>`).join('');
    return `<div class="card mist ${g.open ? '' : 'fixed'}"><div class="row"><b class="grow">${ch.icon} ${esc(title)}</b><span class="tag ${g.open ? 'warn' : 'ok'}">${g.open ? `${g.n} erreur${g.n > 1 ? 's' : ''}` : 'corrigé ✓'}</span></div>
      ${rule ? `<div class="rule">👉 ${md(rule)}</div>` : ''}${exs}</div>`;
  }
  function renderPerso(s) {
    const ids = Object.keys(S.mist).filter(id => EX[id] && EX[id].sid === s.id);
    const { list, openG, fixedG } = groupMistakes(ids);
    const card = g => mistCard(s, g);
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
    if (lv.idx === 0 && (lv.ch.lesson || (s.videos && s.videos[lv.ch.id])) && !S.seen[`${s.id}:${lv.ch.id}`]) renderLesson(s, lv.ch, go2);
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
    $('#quit').onclick = () => { if (confirm('Quitter la session ? Ta progression sur les questions déjà faites est gardée.')) { SESSION = null; go(ss.back || '#/s/' + ss.sid); } };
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
    if (ok && !ss.exam && !ss.dropped && Math.random() < 0.04) { ss.dropped = true; giveChest('bois', 'Trouvé en chemin 👀'); }
    if (ok) { ss.combo++; ss.maxCombo = Math.max(ss.maxCombo, ss.combo); gain = (firstTry && !ex._retry ? 10 : 5) + (ss.combo >= 3 ? 2 : 0); gain = addXp(gain); ss.xp += gain; if (ss.combo > S.best.combo) { S.best.combo = ss.combo; save(); } }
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
          ss.combo++; ss.xp += addXp(5);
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
    const ss = SESSION; const s = R.subjects[ss.sid]; ss.ending = true;
    const uniq = Object.keys(ss.first); const good = uniq.filter(id => ss.first[id]).length;
    const acc = uniq.length ? Math.round(good / uniq.length * 100) : 100;
    const sec = Math.round((Date.now() - ss.t0) / 1000);
    let st = 0;
    if (ss.level) {
      st = acc >= 90 ? 3 : acc >= 70 ? 2 : 1;
      const prev = S.lv[ss.level.key] || {};
      S.lv[ss.level.key] = { done: true, stars: Math.max(prev.stars || 0, st) };
      if (!prev.done) ss.xp += addXp(20);
      if (!prev.done) giveChest(st === 3 ? 'or' : st === 2 ? 'argent' : 'bois', `Niveau terminé ${'★'.repeat(st)}`, true);
      else if (st > (prev.stars || 0)) giveChest('bois', 'Nouveau record d’étoiles', true);
      else if (Math.random() < 0.25) giveChest('bois', 'Coffre surprise !', true);
      const ch = ss.level.ch, ck = `${ch.sid}:${ch.id}`;
      const lvls = (ch.levels || []).filter(l => lvItems(l).length);
      if (!S.loot.chDone[ck] && lvls.every(l => (S.lv[l.key] || {}).done)) { S.loot.chDone[ck] = 1; giveChest('or', 'Chapitre terminé 🏆', true); }
      save();
    }
    if ((ss.kind === 'smart' || ss.kind === 'review') && acc >= 70 && uniq.length >= 5) giveChest('bois', 'Révision réussie', true);
    if (ss.exam) { const n20 = good / Math.max(1, ss.items.length) * 20; if (n20 >= 16) giveChest('or', 'Examen blanc ≥ 16/20', true); else if (n20 >= 12) giveChest('argent', 'Examen blanc ≥ 12/20', true); else if (n20 >= 8) giveChest('bois', 'Examen blanc ≥ 8/20', true); }
    const won = ss.chests || [];
    sfx.win(); if (acc >= 70) confetti();
    const wrong = uniq.filter(id => !ss.first[id]).map(id => EX[id]);
    const examList = ss.exam ? ss.items.map(ex => { const a = ss.answers[ex.id] || {}; return `<div class="card mist ${a.ok ? 'fixed' : ''}" style="text-align:left;margin-bottom:10px"><div class="row"><b class="grow">${a.ok ? '✅' : '❌'} ${esc(ex.ch.title)}</b></div><div style="margin-top:6px">${md(shortQ(ex))}</div>${!a.ok ? `${a.given ? `<div class="small" style="margin-top:6px;color:var(--ko)">Toi :</div>${fmtAns(a.given, ex)}` : ''}<div class="small" style="margin-top:6px;color:var(--ok)">Correct :</div>${fmtAns(correctText(ex), ex)}${ex.exp ? `<div class="small muted">${md(ex.exp)}</div>` : ''}` : ''}</div>`; }).join('') : '';
    const note = ss.exam ? `<div class="card" style="margin:10px 0"><b style="font-size:28px">${(good / Math.max(1, ss.items.length) * 20).toFixed(1)} / 20</b><div class="small muted">Note indicative</div></div>` : '';
    SESSION = null;
    let primary = ss.back || '#/s/' + s.id, endBtns;
    if (ss.flowCh) {
      const ch = ss.flowCh, lv = quizLevels(ch), nxl = lv.find(l => !(S.lv[l.key] || {}).done);
      primary = nxl ? null : stepUrl(ch, 4);
      endBtns = (nxl ? `<button class="btn block" id="nextLv">▶️ Niveau suivant : ${esc(nxl.title)}</button>` : `<button class="btn block" data-go="${stepUrl(ch, 4)}">Étape 4 : ta fiche perso 🎯</button>`)
        + `<button class="btn ghost block" data-go="${stepUrl(ch, 3)}">← Retour au quiz</button>`
        + (nxl && wrong.length ? `<button class="btn ghost block" data-go="${stepUrl(ch, 4)}">🎯 Voir ma fiche perso</button>` : '');
      ss._nxl = nxl;
    } else endBtns = `<button class="btn block" data-go="${primary}">Continuer</button>${wrong.length && !ss.back ? `<button class="btn ghost block" data-go="#/perso/${s.id}">🎯 Voir ma fiche perso</button>` : ''}`;
    app.innerHTML = `<div class="wrap"><div class="endscr">
      <div class="big">${acc >= 90 ? '🏆' : acc >= 70 ? '🎉' : acc >= 50 ? '💪' : '🌱'}</div>
      <h1>${acc >= 90 ? 'Impressionnant !' : acc >= 70 ? 'Bien joué !' : acc >= 50 ? 'Ça progresse !' : 'On s’accroche !'}</h1>
      <div class="muted">${esc(ss.title)}</div>${ss.level ? `<div style="font-size:30px;margin-top:6px">${stars(st)}</div>` : ''}
      ${note}
      <div class="kpis"><div class="kpi x"><b>+${ss.xp}</b>XP</div><div class="kpi a"><b>${acc}%</b>du 1er coup</div><div class="kpi t"><b>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</b>temps</div></div>
      ${ss.maxCombo >= 3 ? `<p>🔥 Meilleur combo : <b>${ss.maxCombo}</b></p>` : ''}
      ${wrong.length && !ss.exam ? `<p class="muted">${wrong.length} erreur(s) ajoutée(s) à ta fiche perso 🎯</p>` : ''}
      ${won.length ? `<div class="card rewards"><b>🎁 Récompenses</b><div class="rw">${won.map(c => `<div class="rwi">${chestHtml(c.tier, 'wiggle')}<span class="small">${esc(c.why)}</span></div>`).join('')}</div><button class="btn ok block" id="openNow">Ouvrir maintenant</button></div>` : ''}
      <div class="grid" style="margin-top:16px">${endBtns}</div>
      ${examList ? `<h2 style="text-align:left">Correction détaillée</h2>${examList}` : ''}
    </div></div>`;
    const nb = $('#nextLv'); if (nb) nb.onclick = () => startFlowLevel(ss._nxl);
    document.onkeydown = e => { if (e.key === 'Enter') { if (nb) nb.click(); else go(primary); } };
    const on = $('#openNow'); if (on) on.onclick = () => openChest(S.loot.chests.length - 1, () => go('#/loot'));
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
          for (const k in o.steps || {}) S.steps[k] = Object.assign(S.steps[k] || {}, o.steps[k]);
          if (o.loot) { const a = S.loot, b = o.loot; for (const k of ['av', 'th', 'ti', 'ca']) Object.assign(a.own[k], (b.own || {})[k] || {}); a.shards = Math.max(a.shards, b.shards || 0); a.freezes = Math.max(a.freezes, b.freezes || 0); if ((b.chests || []).length > a.chests.length) a.chests = b.chests.slice(); Object.assign(a.chDone, b.chDone || {}); }
          save(); close(); toast('Progression importée ✓'); renderSettings();
        } catch (e) { toast('Code invalide 😕'); }
      };
    });
    $('#reset').onclick = () => { if (confirm('Effacer toute ta progression sur cet appareil ?')) { const m = S.mode; S = DEF(); S.mode = m; save(); toast('Progression effacée'); renderSettings(); } };
  }

  // ================= DÉMARRAGE =================
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadCtrl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadCtrl) return;
      if (!SESSION && !PL) location.reload();
      else toast('✨ Nouvelle version disponible : elle s’appliquera à la prochaine ouverture.', 4000);
    });
  }
  checkFreeze();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  route();
  window.__revise = { S, EX, startLevel, go };
})();

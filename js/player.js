// Lecteur de leçons « vidéo » : scènes animées + voix (synthèse vocale de l'appareil) + sous-titres.
// Une scène = { h: titre, say: [phrases], v: visuel, note?: à retenir }.
// Le visuel évolue au fil des phrases : l'étape k correspond à la phrase k.
(function () {
  const E = Engine, esc = E.esc;

  // ---------- Voix ----------
  const VOICE = { v: null };
  const hasTTS = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  function pickVoice() {
    if (!hasTTS) return null;
    const vs = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
    if (!vs.length) return null;
    const off = !navigator.onLine;
    const score = v => (/fr[-_]FR/i.test(v.lang) ? 4 : 0)
      + (/natural|neural|premium|enhanced|online/i.test(v.name) ? 6 : 0)
      + (/google/i.test(v.name) ? 3 : 0)
      + (/am[ée]lie|thomas|audrey|denise|henri|vivienne|r[ée]my|eloise|hortense|julie|paul/i.test(v.name) ? 2 : 0)
      + (off ? (v.localService ? 20 : -20) : 0);
    return vs.sort((a, b) => score(b) - score(a))[0];
  }
  if (hasTTS) {
    VOICE.v = pickVoice();
    speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', () => { VOICE.v = pickVoice(); }) : (speechSynthesis.onvoiceschanged = () => { VOICE.v = pickVoice(); });
  }
  // Texte affiché → texte prononcé
  function speakable(t) {
    return String(t)
      .replace(/`([^`]+)`/g, '$1').replace(/\*\*/g, '')
      .replace(/SELECT \*/g, 'SELECT étoile').replace(/COUNT\(\*\)/g, 'COUNT étoile').replace(/\(\*\)/g, ' étoile ')
      .replace(/>=|≥/g, ' supérieur ou égal à ').replace(/<=|≤/g, ' inférieur ou égal à ').replace(/<>|!=|≠/g, ' différent de ')
      .replace(/ > /g, ' supérieur à ').replace(/ < /g, ' inférieur à ').replace(/→/g, ', ').replace(/#/g, ' dièse ')
      .replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const estimate = t => 900 + String(t).length * 58;

  // ---------- Visuels ----------
  const latest = (steps, k) => { let st = null; if (steps) Object.keys(steps).map(Number).sort((a, b) => a - b).forEach(i => { if (i <= k) st = steps[i]; }); return st || {}; };
  const vis = (at, k) => (at || 0) <= k;
  const cell = v => v === null ? '<span class="null">NULL</span>' : esc(v);
  const V = {};
  V.title = (v) => `<div class="v-title"><div class="e">${v.e || '🎬'}</div><div class="t">${esc(v.t || '')}</div>${v.sub ? `<div class="s">${esc(v.sub)}</div>` : ''}</div>`;
  V.big = (v, k, md) => `<div class="v-big">${v.e ? `<div class="e">${v.e}</div>` : ''}<div class="t">${md(v.t)}</div>${v.sub ? `<div class="s">${md(v.sub)}</div>` : ''}</div>`;
  V.points = (v, k, md) => `<div class="v-points">${v.items.map((it, i) => { const at = it.at != null ? it.at : i; if (!vis(at, k)) return ''; return `<div class="pt ${at === k ? 'pop' : ''}">${it.e ? `<span class="e">${it.e}</span>` : ''}<span>${md(it.t)}</span></div>`; }).join('')}</div>`;
  V.code = (v, k) => {
    const st = latest(v.steps, k), lines = v.code.split('\n');
    const prev = latest(v.steps, k - 1);
    const n = st.show != null ? st.show : lines.length, n0 = prev.show != null ? prev.show : (k > 0 ? lines.length : 0);
    const hl = st.hl || null;
    const html = lines.slice(0, n).map((l, i) => `<div class="ln ${hl ? (hl.includes(i + 1) ? 'on' : 'off') : ''} ${i >= n0 ? 'typein' : ''}">${E.hl(l, v.lang || 'sql') || ' '}</div>`).join('');
    return `<pre class="code v-code">${html}</pre>${st.note ? `<div class="v-note pop">${esc(st.note)}</div>` : ''}`;
  };
  function tableHtml(t, k) {
    const st = latest(t.steps, k), pv = latest(t.steps, k - 1);
    const rowsOn = st.rows, dim = st.dim !== false && !!rowsOn;
    const colsOn = st.cols;
    const strike = st.strike || [], hide = st.hide || [], color = st.color || {}, cells = st.cells || [];
    const changed = JSON.stringify(st) !== JSON.stringify(pv);
    const head = t.cols.map((c, j) => `<th class="${colsOn ? (colsOn.includes(j) ? 'on' : 'off') : ''} ${(t.pk || []).includes(j) ? 'pk' : ''}">${(t.fk || []).includes(j) ? '#' : ''}${esc(c)}</th>`).join('');
    const body = t.rows.map((r, i) => {
      if (hide.includes(i)) return '';
      const cls = [rowsOn ? (rowsOn.includes(i) ? 'on' : (dim ? 'off' : '')) : '', strike.includes(i) ? 'strike' : '', color[i] != null ? 'c' + color[i] : '', changed ? 'chg' : ''].join(' ');
      return `<tr class="${cls}">${r.map((x, j) => `<td class="${colsOn ? (colsOn.includes(j) ? 'on' : 'off') : ''} ${cells.some(c => c[0] === i && c[1] === j) ? 'cell' : ''}">${cell(x)}</td>`).join('')}</tr>`;
    }).join('');
    return `<div class="v-tbl ${t.at === k ? 'pop' : ''}">${t.name ? `<div class="tn">${esc(t.name)}</div>` : ''}<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>${st.note ? `<div class="v-note">${esc(st.note)}</div>` : ''}</div>`;
  }
  V.tables = (v, k) => `<div class="v-tables ${v.col ? 'col' : ''}">${v.items.map(it => {
    if (!vis(it.at, k)) return it.keep === false ? '' : `<div class="ghost">${it.arrow != null ? '<div class="v-arrow"></div>' : ''}</div>`;
    if (it.arrow != null) return `<div class="v-arrow ${it.at === k ? 'pop' : ''}"><span>${esc(it.arrow)}</span><b>➜</b></div>`;
    if (it.code != null) return `<div class="v-codebox ${it.at === k ? 'pop' : ''}">${V.code(Object.assign({ steps: it.steps }, it), k)}</div>`;
    if (it.text != null) return `<div class="v-textbox ${it.at === k ? 'pop' : ''} ${it.cls || ''}">${esc(it.text)}</div>`;
    return tableHtml(it, k);
  }).join('')}</div>`;
  V.boxes = (v, k) => `<div class="v-boxes ${v.col ? 'col' : ''}">${v.items.map((it, i) => {
    const at = it.at != null ? it.at : 0;
    if (!vis(at, k)) return '<div class="ghost"></div>';
    if (it.link != null) return `<div class="v-link ${at === k ? 'pop' : ''}">${it.l ? `<span class="card l">${esc(it.l)}</span>` : ''}<span class="lab">${esc(it.link)}</span>${it.r ? `<span class="card r">${esc(it.r)}</span>` : ''}</div>`;
    return `<div class="v-box ${at === k ? 'pop' : ''} ${it.hot && vis(it.hot, k) ? 'hot' : ''}"><div class="bt">${it.e ? it.e + ' ' : ''}${esc(it.t)}</div>${(it.attrs || []).map(a => `<div class="ba ${(it.pk || []).includes(a) ? 'pk' : ''}">${(it.fk || []).includes(a) ? '#' : ''}${esc(a)}</div>`).join('')}</div>`;
  }).join('')}</div>`;
  V.flow = (v, k) => {
    const st = latest(v.steps, k);
    const upto = st.upto != null ? st.upto : v.items.length - 1;
    const on = [].concat(st.on == null ? [] : st.on);
    return `<div class="v-flow">${v.items.map((it, i) => i > upto ? '' : `<div class="fl ${on.includes(i) ? 'on' : ''} ${i === upto && st.upto != null ? 'pop' : ''}"><span class="n">${i + 1}</span>${esc(it)}</div>`).join('<div class="fa">↓</div>')}</div>`;
  };
  V.compare = (v, k) => {
    const at = v.at || {}; const side = (x, kind) => !x || !vis(at[kind] || 0, k) ? '<div class="ghost"></div>' : `<div class="cmp ${kind} ${(at[kind] || 0) === k ? 'pop' : ''}"><div class="ct">${kind === 'bad' ? '❌' : '✅'} ${esc(x.t || '')}</div><pre class="code">${E.hl(x.code, v.lang || 'sql')}</pre>${x.r ? `<div class="cr">${esc(x.r)}</div>` : ''}</div>`;
    return `<div class="v-compare">${side(v.bad, 'bad')}${side(v.good, 'good')}</div>`;
  };
  function visual(v, k, md) { if (!v) return ''; const f = V[v.type]; return f ? f(v, k, md) : ''; }

  // ---------- Lecteur ----------
  window.Player = function (root, o) {
    const SC = o.scenes, md = o.md, set = o.settings;
    let si = 0, ci = 0, playing = false, token = 0, started = false, shown = { si: -1, ci: -1 };
    const total = SC.reduce((a, s) => a + s.say.length, 0);
    const doneBefore = (s, c) => SC.slice(0, s).reduce((a, x) => a + x.say.length, 0) + c;

    root.innerHTML = `<div class="player">
      <div class="stage" id="stage"><div class="sc-h" id="sch"></div><div class="visual" id="vis"></div><div class="vnote" id="vnote"></div>
        <div class="subs" id="subs"></div>
        <button class="bigplay" id="bigplay" aria-label="Lancer"><span>▶</span><b>Lancer la leçon</b><small>${SC.length} scènes · ~${Math.max(1, Math.round(SC.reduce((a, s) => a + s.say.reduce((b, t) => b + estimate(t), 0), 0) / 60000))} min</small></button>
        <div class="endcard" id="endcard"></div></div>
      <div class="pbar" id="pbar">${SC.map((s, i) => `<button data-s="${i}" title="${esc(s.h)}"><i></i></button>`).join('')}</div>
      <div class="ctrls">
        <button class="cb" id="pp" aria-label="Lecture/pause">▶</button>
        <button class="cb" id="back" aria-label="Phrase précédente">⏪</button>
        <button class="cb" id="fwd" aria-label="Phrase suivante">⏩</button>
        <span class="grow"></span>
        <button class="cb txt" id="rate" aria-label="Vitesse">${set.rate}×</button>
        <button class="cb" id="voice" aria-label="Voix">${set.voice ? '🔊' : '🔇'}</button>
        <button class="cb txt" id="read" aria-label="Lire en texte">📖 Lire</button>
      </div>
      ${!hasTTS || !VOICE.v ? `<p class="small muted" id="novoice" style="text-align:center;margin:8px">${hasTTS ? 'Chargement de la voix… si rien ne se passe, ton appareil n’a pas de voix française : la leçon défile avec les sous-titres.' : 'Ton navigateur ne sait pas lire à voix haute : la leçon défile avec les sous-titres.'}</p>` : ''}
    </div>`;
    const $ = s => root.querySelector(s);
    [500, 1500, 3000, 6000].forEach(ms => setTimeout(() => { const nv = $('#novoice'); if (nv && (VOICE.v = VOICE.v || pickVoice())) nv.remove(); }, ms));

    function draw() {
      const sc = SC[si];
      if (shown.si !== si) {
        $('#sch').innerHTML = `<span class="num">${si + 1}/${SC.length}</span> ${esc(sc.h)}`;
        $('#sch').classList.remove('pop'); void $('#sch').offsetWidth; $('#sch').classList.add('pop');
      }
      if (shown.si !== si || shown.ci !== ci) {
        $('#vis').innerHTML = visual(sc.v, ci, md);
        $('#vis').classList.toggle('fresh', shown.si !== si);
        $('#subs').innerHTML = `<span>${md(sc.say[ci])}</span>`;
        $('#subs').classList.remove('pop'); void $('#subs').offsetWidth; $('#subs').classList.add('pop');
        $('#vnote').innerHTML = sc.note && ci === sc.say.length - 1 ? `<div class="note pop">📌 ${md(sc.note)}</div>` : '';
      }
      shown = { si, ci };
      root.querySelectorAll('#pbar button').forEach((b, i) => { const f = i < si ? 1 : i > si ? 0 : (ci + 1) / SC[i].say.length; b.firstChild.style.width = (f * 100) + '%'; b.classList.toggle('cur', i === si); });
      $('#pp').textContent = playing ? '⏸' : '▶';
    }
    function stopSpeech() { token++; if (hasTTS) speechSynthesis.cancel(); }
    function wait(ms, f) { const my = token; setTimeout(() => { if (my === token && playing) f(); }, ms / set.rate); }
    function speak(text, onend) {
      const my = ++token;
      if (!set.voice || !hasTTS || !VOICE.v) { setTimeout(() => { if (my === token && playing) onend(); }, estimate(text) / set.rate); return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(speakable(text));
      u.voice = VOICE.v; u.lang = VOICE.v.lang; u.rate = Math.min(2, 1.02 * set.rate); u.pitch = 1;
      let done = false;
      const fin = () => { if (done || my !== token) return; done = true; clearTimeout(safety); if (playing) onend(); };
      u.onend = fin;
      u.onerror = e => { if (e.error === 'interrupted' || e.error === 'canceled') return; fin(); };
      const safety = setTimeout(fin, estimate(text) / set.rate * 2.5 + 4000);
      setTimeout(() => { if (my === token) speechSynthesis.speak(u); }, 80);
    }
    function playChunk() { draw(); if (playing) speak(SC[si].say[ci], advance); }
    function advance() {
      if (ci < SC[si].say.length - 1) { ci++; wait(250, playChunk); }
      else if (si < SC.length - 1) wait(700, () => { si++; ci = 0; playChunk(); });
      else { playing = false; draw(); end(); }
    }
    function play() { started = true; $('#bigplay').style.display = 'none'; $('#endcard').classList.remove('show'); playing = true; playChunk(); }
    function pause() { playing = false; stopSpeech(); draw(); }
    function toggle() { playing ? pause() : play(); }
    function jump(s, c) { stopSpeech(); si = s; ci = c; if (!started) { started = true; $('#bigplay').style.display = 'none'; } $('#endcard').classList.remove('show'); playing ? playChunk() : draw(); }
    function end() {
      o.onEnd && o.onEnd();
      $('#endcard').innerHTML = `<div class="big">🎉</div><h2>Leçon terminée !</h2><p class="muted">${esc(o.endText || 'Maintenant, on vérifie que c’est rentré.')}</p>
        <div class="grid">${o.then ? `<button class="btn block" id="go">${esc(o.thenLabel || 'Passer aux exercices 🚀')}</button>` : ''}<button class="btn ghost block" id="again">↺ Revoir la leçon</button>${o.extra || ''}</div>`;
      $('#endcard').classList.add('show');
      const g = $('#go'); if (g) g.onclick = () => { destroy(); o.then(); };
      $('#again').onclick = () => jump(0, 0);
      o.onEndMount && o.onEndMount($('#endcard'));
    }
    function readMode() {
      pause();
      const html = SC.map((sc, i) => `<div class="card rd"><div class="qtype">Scène ${i + 1}/${SC.length}</div><h2>${esc(sc.h)}</h2>
        <div class="rd-v">${visual(sc.v, sc.say.length - 1, md)}</div>
        ${sc.say.map(t => `<p>${md(t)}</p>`).join('')}${sc.note ? `<div class="note">📌 ${md(sc.note)}</div>` : ''}</div>`).join('');
      o.onRead && o.onRead(html, () => o.then && o.then());
    }
    $('#bigplay').onclick = play;
    $('#pp').onclick = toggle;
    $('#vis').onclick = () => started && toggle();
    $('#back').onclick = () => { if (ci > 0) jump(si, ci - 1); else if (si > 0) jump(si - 1, SC[si - 1].say.length - 1); };
    $('#fwd').onclick = () => { if (ci < SC[si].say.length - 1) jump(si, ci + 1); else if (si < SC.length - 1) jump(si + 1, 0); else { pause(); end(); } };
    root.querySelectorAll('#pbar button').forEach(b => b.onclick = () => jump(+b.dataset.s, 0));
    $('#rate').onclick = () => { const R = [1, 1.25, 1.5, 0.85]; set.rate = R[(R.indexOf(set.rate) + 1) % R.length]; $('#rate').textContent = set.rate + '×'; o.saveSettings(); if (playing) { stopSpeech(); playChunk(); } };
    $('#voice').onclick = () => { set.voice = !set.voice; $('#voice').textContent = set.voice ? '🔊' : '🔇'; o.saveSettings(); if (playing) { stopSpeech(); playChunk(); } };
    $('#read').onclick = readMode;
    const onKey = e => {
      if (e.target.matches('input,textarea')) return;
      if (e.key === ' ') { e.preventDefault(); started ? toggle() : play(); }
      if (e.key === 'ArrowRight') $('#fwd').click();
      if (e.key === 'ArrowLeft') $('#back').click();
    };
    document.onkeydown = onKey;
    // la voix s'arrête si on quitte la page
    const onHash = () => destroy();
    window.addEventListener('hashchange', onHash, { once: true });
    function destroy() { playing = false; stopSpeech(); }
    draw();
    return { destroy, play };
  };
  window.Player.visual = visual;
})();

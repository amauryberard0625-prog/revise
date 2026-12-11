// Moteur : SQL (sql.js / SQLite dans le navigateur), comparaison des résultats,
// diagnostic des erreurs, vérification du code C#, coloration syntaxique.
(function () {
  const E = {};
  let SQL = null;
  E.ready = (typeof initSqlJs === 'function')
    ? initSqlJs({ locateFile: f => 'vendor/' + f }).then(S => { SQL = S; return S; })
    : Promise.reject(new Error('sql.js absent'));
  E.ready.catch(() => {});

  // Fonctions MySQL usuelles absentes de SQLite
  function addFns(db) {
    const d = v => (v == null ? null : String(v));
    db.create_function('YEAR', v => d(v) ? parseInt(d(v).slice(0, 4), 10) : null);
    db.create_function('MONTH', v => d(v) ? parseInt(d(v).slice(5, 7), 10) : null);
    db.create_function('DAY', v => d(v) ? parseInt(d(v).slice(8, 10), 10) : null);
    db.create_function('NOW', () => new Date().toISOString().slice(0, 19).replace('T', ' '));
    db.create_function('CURDATE', () => new Date().toISOString().slice(0, 10));
    db.create_function('DATEDIFF', (a, b) => (a == null || b == null) ? null :
      Math.round((Date.parse(d(a).slice(0, 10)) - Date.parse(d(b).slice(0, 10))) / 864e5));
    db.create_function('IF', (c, a, b) => (c ? a : b));
  }

  E.open = function (subject, dbKey, setup) {
    const db = new SQL.Database();
    addFns(db);
    if (dbKey) {
      const def = subject.databases[dbKey];
      if (!def) throw new Error('Base inconnue : ' + dbKey);
      db.exec(def.sql);
    }
    db.exec('PRAGMA foreign_keys = ON;');
    if (setup) db.exec(setup);
    return db;
  };

  // MySQL accepte quelques syntaxes que SQLite refuse : on adapte en douceur.
  // ANY / ALL n'existent pas dans SQLite : on les réécrit avec MIN/MAX/IN (même résultat sur nos bases).
  function anyAll(sql) {
    const re = /(>=|<=|<>|!=|=|>|<)\s*(ANY|SOME|ALL)\s*\(\s*SELECT\s+(DISTINCT\s+)?([\s\S]+?)\s+FROM\b/i;
    let guard = 0, m;
    while ((m = re.exec(sql)) && guard++ < 20) {
      const op = m[1], q = m[2].toUpperCase(), col = m[4];
      let rep;
      if (q === 'ALL' && (op === '<>' || op === '!=')) rep = `NOT IN (SELECT ${col} FROM`;
      else if (q !== 'ALL' && op === '=') rep = `IN (SELECT ${col} FROM`;
      else {
        const big = op[0] === '>';
        const fn = (q === 'ALL') === big ? 'MAX' : 'MIN';
        rep = `${op} (SELECT ${fn}(${col}) FROM`;
      }
      sql = sql.slice(0, m.index) + rep + sql.slice(m.index + m[0].length);
    }
    return sql;
  }
  function adapt(sql) {
    return anyAll(sql)
      .replace(/\bALTER\s+TABLE\s+(\w+)\s+ADD\s*\(([^;]*?)\)\s*;/gi, (m, t, cols) =>
        cols.split(/,(?![^()]*\))/).map(c => `ALTER TABLE ${t} ADD ${c.trim()};`).join(' '))
      .replace(/\bDESC(?:RIBE)?\s+(\w+)\s*;/gi, "SELECT name AS Field, type AS Type, CASE WHEN \"notnull\" THEN 'NO' ELSE 'YES' END AS \"Null\", CASE WHEN pk THEN 'PRI' ELSE '' END AS \"Key\" FROM pragma_table_info('$1');")
      .replace(/\bSHOW\s+TABLES\s*;/gi, "SELECT name AS Tables FROM sqlite_master WHERE type='table' ORDER BY name;")
      .replace(/\bAUTO_INCREMENT\b/gi, '')
      .replace(/\bENGINE\s*=\s*\w+/gi, '')
      .replace(/\bUSE\s+\w+\s*;/gi, '')
      .replace(/\bCREATE\s+DATABASE\s+\w+\s*;/gi, '');
  }
  E.adapt = adapt;

  E.run = function (db, sql) {
    try {
      const res = db.exec(adapt(sql));
      return { ok: true, results: res };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  };

  // ---------- Comparaison ----------
  function norm(v) {
    if (v === null || v === undefined) return '∅';
    if (typeof v === 'number') return (Math.round(v * 1e4) / 1e4).toString();
    if (v instanceof Uint8Array) return '[blob]';
    const s = String(v).trim();
    if (/^-?\d+(\.\d+)?$/.test(s)) return (Math.round(parseFloat(s) * 1e4) / 1e4).toString();
    return s.toLowerCase();
  }
  const rowKey = r => r.map(norm).join('\u0001');
  const rowKeySorted = r => r.map(norm).sort().join('\u0001');

  function lastResult(res) {
    if (!res || !res.length) return { columns: [], values: [] };
    return res[res.length - 1];
  }

  function sameMulti(a, b, keyFn) {
    if (a.length !== b.length) return false;
    const m = new Map();
    a.forEach(r => { const k = keyFn(r); m.set(k, (m.get(k) || 0) + 1); });
    for (const r of b) { const k = keyFn(r); const n = m.get(k); if (!n) return false; m.set(k, n - 1); }
    return true;
  }

  E.compare = function (exp, got, ordered) {
    const ev = exp.values, gv = got.values;
    const ec = exp.columns.length, gc = got.columns.length;
    if (ec === gc) {
      if (ordered) {
        if (ev.length === gv.length && ev.every((r, i) => rowKey(r) === rowKey(gv[i]))) return { ok: true };
        if (sameMulti(ev, gv, rowKey)) return { ok: false, code: 'order' };
      } else if (sameMulti(ev, gv, rowKey)) return { ok: true };
      // colonnes permutées
      if (sameMulti(ev, gv, rowKeySorted)) {
        if (!ordered || ev.every((r, i) => rowKeySorted(r) === rowKeySorted(gv[i])))
          return { ok: true, warn: 'Colonnes dans un ordre différent de celui attendu : accepté ici, mais respecte l’ordre demandé à l’examen.' };
      }
    }
    return { ok: false, code: 'diff' };
  };

  // ---------- Diagnostic ----------
  function translateError(msg) {
    let m;
    if ((m = msg.match(/no such column: (.+)/))) return `La colonne <code>${esc(m[1])}</code> n’existe pas. Vérifie l’orthographe, la table dans le FROM, ou l’alias (ex : <code>E.nomEquipe</code>).`;
    if ((m = msg.match(/no such table: (.+)/))) return `La table <code>${esc(m[1])}</code> n’existe pas. Regarde le schéma (noms exacts, ex : <code>Matchs</code> avec un s).`;
    if ((m = msg.match(/near "(.+?)": syntax error/))) return `Erreur de syntaxe près de <code>${esc(m[1])}</code>. Virgule en trop/manquante, mot-clé mal placé, parenthèse ou guillemet oublié ?`;
    if (/incomplete input/.test(msg)) return 'Requête incomplète : une parenthèse ou un guillemet n’est pas fermé ?';
    if (/misuse of aggregate/.test(msg)) return 'Fonction d’agrégat (COUNT, SUM, MAX…) dans le <code>WHERE</code> : interdit ! Filtre sur un agrégat avec <code>HAVING</code>, ou compare à une sous-requête <code>(SELECT MAX(...) FROM ...)</code>.';
    if ((m = msg.match(/ambiguous column name: (.+)/))) return `Colonne <code>${esc(m[1])}</code> ambiguë : elle existe dans plusieurs tables. Préfixe-la : <code>Table.${esc(m[1])}</code>.`;
    if (/UNIQUE constraint failed|PRIMARY KEY/.test(msg)) return 'Violation de clé primaire / UNIQUE : cette valeur existe déjà.';
    if (/FOREIGN KEY constraint failed/.test(msg)) return 'Violation de l’intégrité référentielle : la clé étrangère pointe vers une ligne qui n’existe pas (ou tu supprimes une ligne encore référencée).';
    if (/NOT NULL constraint failed: (.+)/.test(msg)) return 'Une colonne NOT NULL n’a pas reçu de valeur.';
    if ((m = msg.match(/table (\w+) already exists/))) return `La table <code>${esc(m[1])}</code> existe déjà.`;
    if (/SELECTs to the left and right of (UNION|INTERSECT|EXCEPT) do not have the same number of result columns/.test(msg)) return 'Les deux SELECT d’un UNION/INTERSECT/EXCEPT doivent renvoyer le même nombre de colonnes.';
    if (/no such function: (\w+)/.test(msg)) return `Fonction inconnue <code>${esc(msg.match(/no such function: (\w+)/)[1])}</code>.`;
    if (/sub-select returns \d+ columns - expected 1|row value misused/.test(msg)) return 'Ta sous-requête renvoie plusieurs colonnes alors qu’une seule est attendue (après =, IN, >…).';
    return 'Erreur SQL.';
  }
  E.translateError = translateError;

  function sqlLints(sql) {
    const h = [];
    const s = sql.replace(/'[^']*'/g, "''");
    if (/(=|<>|!=)\s*NULL\b/i.test(s)) h.push('<code>= NULL</code> est toujours faux : écris <code>IS NULL</code> / <code>IS NOT NULL</code>.');
    if (/\bWHERE\b[^;]*\b(COUNT|SUM|AVG|MAX|MIN)\s*\(/i.test(s) && !/\bWHERE\b[^;]*\(\s*SELECT/i.test(s)) h.push('Agrégat dans le WHERE ? Utilise <code>HAVING</code> (après GROUP BY) ou une sous-requête.');
    if (/\bLIKE\s+'[^%_']*'/i.test(sql) && !/%|_/.test(sql.match(/LIKE\s+'([^']*)'/i)?.[1] || '%')) h.push('Un <code>LIKE</code> sans <code>%</code> ni <code>_</code> revient à un <code>=</code>. Pour « commence par » : <code>LIKE \'Football%\'</code>.');
    if (/\bFROM\s+\w+(\s+\w+)?\s*,\s*\w+/i.test(s) && !/\bWHERE\b/i.test(s)) h.push('Plusieurs tables dans le FROM sans WHERE = <b>produit cartésien</b> ! Ajoute la condition de jointure.');
    if (/\bJOIN\b/i.test(s) && !/\b(ON|USING|NATURAL|CROSS)\b/i.test(s)) h.push('Un <code>JOIN</code> sans <code>ON</code> : précise la condition de jointure.');
    if (/"[^"]*"/.test(sql)) h.push('Astuce : en SQL standard, les chaînes s’écrivent entre apostrophes <code>\'texte\'</code> (les guillemets " marchent en MySQL, mais pas partout).');
    return h;
  }
  E.sqlLints = sqlLints;

  function upperLint(sql, words) {
    const bad = [];
    words.forEach(w => {
      const re = new RegExp('\\b' + w.replace(/ /g, '\\s+') + '\\b', 'gi');
      let m;
      while ((m = re.exec(sql))) { if (m[0] !== m[0].toUpperCase()) { bad.push(w); break; } }
    });
    return bad;
  }

  function diagnose(exp, got, ordered, cmp) {
    const h = [];
    const ev = exp.values, gv = got.values;
    if (cmp.code === 'order') { h.push('Les bonnes lignes, mais <b>pas dans le bon ordre</b> : vérifie ton <code>ORDER BY</code> (ASC par défaut, <code>DESC</code> pour décroissant).'); return h; }
    if (got.columns.length && exp.columns.length !== got.columns.length)
      h.push(`Tu renvoies <b>${got.columns.length}</b> colonne(s), il en faut <b>${exp.columns.length}</b>. Relis ce qui est demandé dans le SELECT (pas de <code>*</code> si on demande des colonnes précises).`);
    if (gv.length === 0 && ev.length > 0) h.push('Ta requête ne renvoie <b>aucune ligne</b> : condition trop restrictive, mauvaise valeur (orthographe exacte), ou jointure sur les mauvaises colonnes ?');
    else if (gv.length > ev.length) {
      const uniq = new Set(gv.map(rowKey)).size;
      if (uniq === ev.length && exp.columns.length === got.columns.length) h.push(`Tu as des <b>doublons</b> (${gv.length} lignes au lieu de ${ev.length}) : pense à <code>DISTINCT</code>.`);
      else if (ev.length > 0 && gv.length >= ev.length * 3) h.push(`Beaucoup trop de lignes (${gv.length} au lieu de ${ev.length}) : <b>produit cartésien</b> ? Vérifie la condition de jointure, ou une condition manquante.`);
      else h.push(`Trop de lignes : ${gv.length} au lieu de ${ev.length}. Une condition manque ?`);
    } else if (gv.length < ev.length && gv.length > 0) {
      h.push(`Il manque des lignes : ${gv.length} au lieu de ${ev.length}. Condition trop restrictive ? <code>JOIN</code> au lieu de <code>LEFT JOIN</code> ? Oubli d’un <code>OR</code> (équipe 1 <i>ou</i> équipe 2) ?`);
    } else if (gv.length === ev.length && exp.columns.length === got.columns.length) {
      h.push('Bon nombre de lignes, mais des valeurs diffèrent : mauvaise colonne, mauvais calcul, ou mauvaise condition.');
    }
    return h;
  }

  // Vérifie un exercice SQL. Renvoie { ok, warn, error, hints[], expected, got }
  E.checkSql = function (subject, ex, userSql) {
    const out = { ok: false, hints: [] };
    if (!userSql.trim()) { out.error = 'Écris une requête.'; return out; }
    const checks = ex.check || null;
    let expected, got;
    // Résultat attendu
    const dbE = E.open(subject, ex.db, ex.setup);
    const rs = E.run(dbE, ex.sol);
    if (!rs.ok) { out.error = 'Erreur interne de correction : ' + rs.error; dbE.close(); return out; }
    expected = checks ? checks.map(q => lastResult(E.run(dbE, q).results)) : [lastResult(rs.results)];
    dbE.close();
    // Résultat de l’étudiant
    const dbU = E.open(subject, ex.db, ex.setup);
    const ru = E.run(dbU, userSql);
    if (!ru.ok) {
      out.error = ru.error;
      out.hints.push(translateError(ru.error));
      out.hints.push(...sqlLints(userSql));
      dbU.close();
      out.expected = expected;
      return out;
    }
    if (checks) {
      got = checks.map(q => { const r = E.run(dbU, q); return r.ok ? lastResult(r.results) : { columns: [], values: [] }; });
    } else {
      got = [lastResult(ru.results)];
    }
    dbU.close();
    out.expected = expected; out.got = got;
    let allOk = true, warn = null;
    expected.forEach((e, i) => {
      const c = E.compare(e, got[i], checks ? true : !!ex.ordered);
      if (!c.ok) {
        allOk = false;
        if (!checks) out.hints.push(...diagnose(e, got[i], ex.ordered, c));
      } else if (c.warn) warn = c.warn;
    });
    if (!allOk && checks) {
      if (ex.checkHint) out.hints.push(ex.checkHint);
      expected.forEach((e, i) => {
        if (E.compare(e, got[i], true).ok) return;
        const q = checks[i], t = (q.match(/pragma_\w+\('(\w+)'\)/) || [])[1];
        if (/pragma_foreign_key_list/.test(q)) out.hints.push(`Clés étrangères de <code>${t}</code> manquantes ou incorrectes : <code>FOREIGN KEY (col) REFERENCES Table(col)</code> pour chacune.`);
        else if (/pragma_table_info/.test(q)) out.hints.push(got[i].values.length ? `La structure de <code>${t}</code> ne correspond pas : vérifie les noms de colonnes, leur ordre, leurs types et la clé primaire.` : `La table <code>${t}</code> n’existe pas après ta requête (nom exact ?).`);
        else if (!ex.checkHint) out.hints.push('Le contenu de la table après ta requête ne correspond pas à ce qui est attendu (compare ci-dessous).');
      });
    }
    if (!allOk) out.hints.push(...sqlLints(userSql));
    if (allOk && ex.upper) {
      const bad = upperLint(userSql, ex.upper);
      if (bad.length) { allOk = false; out.hints.push('Ta requête marche, mais l’énoncé exige les mots-clés en <b>MAJUSCULES</b> (à l’examen, c’est compté faux) : ' + bad.map(b => '<code>' + b + '</code>').join(', ') + '.'); }
    }
    if (allOk && ex.must) {
      const miss = ex.must.filter(m => !new RegExp(m.re, 'i').test(userSql));
      if (miss.length) { allOk = false; out.hints.push(...miss.map(m => m.msg)); }
    }
    out.ok = allOk; out.warn = warn;
    out.hints = [...new Set(out.hints)];
    return out;
  };

  // ---------- Code (C#) ----------
  E.normCode = s => String(s).replace(/\s+/g, ' ').replace(/\s*([(){}\[\];,.=+<>])\s*/g, '$1').trim().toLowerCase();
  E.checkWrite = function (ex, code) {
    const miss = ex.must.filter(m => !new RegExp(m.re, m.flags || '').test(code));
    const order = [];
    if (!miss.length && ex.order) {
      let pos = -1;
      for (const o of ex.order) {
        const m = new RegExp(o.re).exec(code);
        if (!m) continue;
        if (m.index < pos) order.push(o.msg);
        pos = Math.max(pos, m.index);
      }
    }
    return { ok: !miss.length && !order.length, missing: miss, order };
  };

  // ---------- Coloration ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  E.esc = esc;
  const SQLKW = 'SELECT|FROM|WHERE|AND|OR|NOT|IN|IS|NULL|AS|ON|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|NATURAL|USING|GROUP|BY|HAVING|ORDER|ASC|DESC|LIMIT|DISTINCT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DATABASE|VIEW|OR REPLACE|REPLACE|DROP|ALTER|ADD|MODIFY|COLUMN|CONSTRAINT|PRIMARY|FOREIGN|KEY|REFERENCES|UNIQUE|CHECK|DEFAULT|UNION|ALL|INTERSECT|EXCEPT|MINUS|EXISTS|ANY|SOME|BETWEEN|LIKE|CASE|WHEN|THEN|ELSE|END|IF|GRANT|REVOKE|TO|COMMIT|ROLLBACK|USE|RENAME|CASCADE|INT|INTEGER|VARCHAR|CHAR|TEXT|DATE|DATETIME|FLOAT|DECIMAL|DOUBLE|BOOLEAN|ENUM|TIMESTAMP';
  const SQLFN = 'COUNT|SUM|AVG|MIN|MAX|GROUP_CONCAT|YEAR|MONTH|DAY|NOW|CURDATE|CONCAT|UPPER|LOWER|LENGTH|ROUND|DATEDIFF|IFNULL|COALESCE';
  const reSql = new RegExp(`(--[^\\n]*)|('(?:[^']|'')*'|"[^"]*")|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(${SQLFN})(?=\\s*\\()|\\b(${SQLKW})\\b`, 'gi');
  E.hlSql = function (code) {
    let out = '', last = 0, m;
    reSql.lastIndex = 0;
    while ((m = reSql.exec(code))) {
      out += esc(code.slice(last, m.index));
      const t = esc(m[0]);
      if (m[1]) out += `<span class="cm">${t}</span>`;
      else if (m[2]) out += `<span class="str">${t}</span>`;
      else if (m[3]) out += `<span class="num">${t}</span>`;
      else if (m[4]) out += `<span class="fn">${t}</span>`;
      else out += `<span class="kw">${t}</span>`;
      last = reSql.lastIndex;
    }
    return out + esc(code.slice(last));
  };
  const CSKW = 'using|namespace|class|static|void|public|private|new|string|int|double|bool|var|while|for|foreach|if|else|return|try|catch|finally|null|true|false|object';
  const CSTY = 'MySqlConnection|MySqlCommand|MySqlDataReader|Console|String|Int32|Exception|MySqlException|Program';
  const reCs = new RegExp(`(//[^\\n]*)|("(?:[^"\\\\]|\\\\.)*")|\\b(\\d+)\\b|\\b(${CSTY})\\b|\\b(${CSKW})\\b|\\b([A-Z]\\w*)(?=\\s*\\()`, 'g');
  E.hlCs = function (code) {
    let out = '', last = 0, m;
    reCs.lastIndex = 0;
    while ((m = reCs.exec(code))) {
      out += esc(code.slice(last, m.index));
      const t = esc(m[0]);
      if (m[1]) out += `<span class="cm">${t}</span>`;
      else if (m[2]) out += `<span class="str">${t}</span>`;
      else if (m[3]) out += `<span class="num">${t}</span>`;
      else if (m[4]) out += `<span class="ty">${t}</span>`;
      else if (m[5]) out += `<span class="kw">${t}</span>`;
      else out += `<span class="fn">${t}</span>`;
      last = reCs.lastIndex;
    }
    return out + esc(code.slice(last));
  };
  E.hl = (code, lang) => (lang === 'csharp' ? E.hlCs(code) : lang === 'sql' ? E.hlSql(code) : esc(code));

  window.Engine = E;
})();

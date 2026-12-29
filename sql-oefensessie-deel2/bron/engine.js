/* SQL-engine: MySQL-achtig gedrag bovenop sql.js (SQLite) */
var SQLENGINE = (function () {
  var SQL = null, DBS = null;
  var NAMES = ['music_library', 'belgian_festivals', 'course_center', 'zoo', 'air_travel', 'film_center', 'digitech', 'mobilenet', 'rising_sun'];
  var TABLES = {}; /* tabelnaam -> [databanken] */

  function init(sqlLib, dbs, types) {
    SQL = sqlLib; DBS = dbs; TABLES = {};
    NAMES.forEach(function (n) { Object.keys(types[n]).forEach(function (t) { (TABLES[t] = TABLES[t] || []).push(n); }); });
  }

  /* Tabelnamen zonder databanknaam: werken pas na USE. Tijdelijke views gaan in SQLite voor op alle andere tabellen,
     zodat bv. reservations nooit stil uit de verkeerde databank komt. */
  function useDb(db, name) {
    Object.keys(TABLES).forEach(function (t) {
      db.run('DROP VIEW IF EXISTS temp."' + t + '"');
      db.run('CREATE TEMP VIEW "' + t + '" AS SELECT * FROM ' + (TABLES[t].indexOf(name) >= 0 ? name : name ? 'niet_in_' + name : 'geen_databank') + '."' + t + '"');
    });
  }

  function fresh() {
    var db = new SQL.Database();
    NAMES.forEach(function (n) { db.run("ATTACH DATABASE ':memory:' AS " + n + ";"); db.exec(DBS[n]); });
    var f = function (name, fn) { db.create_function(name, fn); };
    f('floor', function (x) { return x == null ? null : Math.floor(x); });
    f('ceiling', function (x) { return x == null ? null : Math.ceil(x); });
    f('ceil', function (x) { return x == null ? null : Math.ceil(x); });
    var cc = function (l) { return l.some(function (x) { return x == null; }) ? null : l.map(String).join(''); };
    f('concat', function (a, b) { return cc([a, b]); });
    f('concat', function (a, b, c) { return cc([a, b, c]); });
    f('concat', function (a, b, c, d) { return cc([a, b, c, d]); });
    f('concat', function (a, b, c, d, e) { return cc([a, b, c, d, e]); });
    useDb(db, null);
    return db;
  }

  /* Zet MySQL-schrijfwijze om: # commentaar, \' in strings, / als echte deling.
     Geeft een lijst statements terug (zonder ;). */
  function prep(sql) {
    var out = '', stmts = [], i = 0, n = sql.length, c, d;
    function push() { if (out.replace(/\s+/g, '') !== '') stmts.push(out); out = ''; }
    while (i < n) {
      c = sql[i]; d = sql[i + 1];
      if (c === "'" || c === '"' || c === '`') {
        var q = c, buf = q; i++;
        while (i < n) {
          var ch = sql[i];
          if (ch === '\\' && q !== '`' && i + 1 < n) { var nx = sql[i + 1]; buf += (nx === "'" ? "''" : nx); i += 2; continue; }
          if (ch === q) { if (sql[i + 1] === q) { buf += q + q; i += 2; continue; } buf += q; i++; break; }
          buf += ch; i++;
        }
        out += buf; continue;
      }
      if (c === '#' || (c === '-' && d === '-')) { while (i < n && sql[i] !== '\n') i++; out += ' '; continue; }
      if (c === '/' && d === '*') { var e = sql.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; out += ' '; continue; }
      if (c === '/') { out += ' * 1.0 / '; i++; continue; }
      if (c === ';') { push(); i++; continue; }
      out += c; i++;
    }
    push();
    /* oude of anders geschreven databanknamen blijven werken */
    return stmts.map(function (s) {
      return s.split(/('(?:[^']|'')*')/).map(function (p, k) { return k % 2 ? p : p.replace(/\bcvo_volt\b/gi, 'course_center').replace(/\bmusic_libary\b/gi, 'music_library'); }).join('').trim();
    });
  }

  function hasComment(sql, kind) {
    var lines = sql.split('\n');
    if (kind === 'multi') return /\/\*[\s\S]*?\*\//.test(sql);
    return lines.some(function (l) { return /^\s*(--\s|#)/.test(l) || /^\s*--$/.test(l); });
  }

  function dutchError(msg) {
    var m;
    if ((m = msg.match(/no such table: (.+)/))) {
      var t = m[1], g = t.match(/^geen_databank\.(.+)/), ni = t.match(/^niet_in_(\w+)\.(.+)/);
      if (g) return 'Er is geen databank gekozen voor de tabel "' + g[1] + '". Schrijf de databanknaam ervoor, bv. ' + (TABLES[g[1]] || ['zoo'])[0] + '.' + g[1] + '.';
      if (ni) return 'De tabel "' + ni[2] + '" bestaat niet in de databank ' + ni[1] + '.';
      if (t.indexOf('.') < 0) return 'De tabel "' + t + '" werd niet gevonden. Schrijf de databanknaam erbij, bv. music_library.songs.';
      return 'De tabel "' + t + '" bestaat niet. Controleer de schrijfwijze van de databank- en tabelnaam.';
    }
    if (/___/.test(msg)) return 'Er staan nog lege plaatsen (___) in je query. Vul ze allemaal in.';
    if ((m = msg.match(/ambiguous column name: (.+)/))) return 'Het veld "' + m[1] + '" is dubbelzinnig (ambiguous): het komt in meer dan één tabel voor. Zet de tabelnaam of de alias ervoor, bv. songs.' + m[1] + ' of s.' + m[1] + '.';
    if ((m = msg.match(/no such column: (.+)/))) return /\./.test(m[1])
      ? 'Het veld "' + m[1] + '" werd niet gevonden. Klopt de tabelnaam of alias voor het punt? Maakte je een alias, dan moet je die overal gebruiken. Kijk ook de veldnaam na in het ERD.'
      : 'Het veld "' + m[1] + '" bestaat niet in deze tabellen. Kijk de veldnamen na in het ERD. (Tekst moet tussen enkele aanhalingstekens \'...\'.)';
    if (/RIGHT and FULL OUTER JOINs are not/.test(msg)) return 'RIGHT JOIN werkt niet in deze browserversie.';
    if ((m = msg.match(/near "(.+?)": syntax error/))) return 'Syntaxfout in de buurt van "' + m[1] + '". Controleer de volgorde van de sleutelwoorden, komma\'s en aanhalingstekens.';
    if ((m = msg.match(/early semicolon (\w+)/))) return 'Er staat te vroeg een puntkomma: net voor ' + m[1] + '. De puntkomma komt pas helemaal op het einde van je query.';
    if (/incomplete input/.test(msg)) return 'De query is onvolledig. Ontbreekt er een haakje, aanhalingsteken of stuk van de query?';
    if ((m = msg.match(/unknown database (.+)/))) return 'De databank ' + m[1] + ' bestaat niet. Beschikbaar: ' + NAMES.join(', ') + '.';
    if (/misuse of aggregate/.test(msg)) return 'Een functie zoals COUNT(), AVG(), MIN() of MAX() mag niet rechtstreeks in WHERE staan. Gebruik een subquery of zet de functie bij SELECT.';
    if (/sub-select returns \d+ columns/.test(msg)) return 'Je subquery geeft meer dan één veld terug. Een subquery achter = mag maar één waarde opleveren.';
    return 'Fout: ' + msg;
  }

  /* Voert sql uit; geeft {sets:[{columns,values}], error} */
  function run(sql) {
    var stmts = prep(sql), sets = [], db = null;
    if (!stmts.length) return { sets: [], error: 'Er staat nog geen query in het vak (commentaarregels worden niet uitgevoerd).' };
    if (stmts.some(function (s) { return /___/.test(s.replace(/'(?:[^']|'')*'/g, '')); })) return { sets: [], error: dutchError('___') };
    try {
      db = fresh();
      for (var k = 0; k < stmts.length; k++) {
        var s = stmts[k], um = s.match(/^use\s+`?(\w+)`?$/i);
        if (um) {
          if (NAMES.indexOf(um[1].toLowerCase()) < 0) throw new Error('unknown database ' + um[1]);
          useDb(db, um[1].toLowerCase());
          continue;
        }
        if (k > 0 && /^(inner|left|right|join|on|where|group|order)\b/i.test(s))
          throw new Error('early semicolon ' + s.match(/^\w+/)[0].toUpperCase());
        var st = db.prepare(s), cols = st.getColumnNames(), vals = [];
        while (st.step()) vals.push(st.get());
        st.free();
        if (cols.length) sets.push({ columns: cols.map(function (c) { return c.replace(/ \* 1\.0 \/ /g, '/'); }), values: vals });
      }
      return { sets: sets };
    } catch (e) {
      return { sets: sets, error: dutchError(String(e.message || e)) };
    } finally { if (db) db.close(); }
  }

  function norm(v) {
    if (v == null) return null;
    if (typeof v === 'string' && v.trim() !== '' && /^-?\d+(\.\d+)?$/.test(v.trim())) v = Number(v);
    if (typeof v === 'number') return Math.round(v * 10000) / 10000;
    return String(v);
  }
  function rowKey(r) { return JSON.stringify(r.map(norm)); }
  function cleanName(s) { return String(s).replace(/^[`'"]|[`'"]$/g, '').trim().toLowerCase(); }

  function rowHint(sql, got, want, ex) {
    var s = prep(sql).pop(), j = (s.match(/\bjoin\b/gi) || []).length, o = (s.match(/\bon\b/gi) || []).length;
    if (got > want && j > o) return 'Een JOIN zonder ON koppelt elke rij aan elke rij. Voeg ON toe.';
    if (got < want && ex.need && ex.need.outer) return 'Er ontbreken rijen. Moeten ook records zonder match getoond worden? Kijk na welke tabel links of rechts staat.';
    if (ex.need && ex.need.group && !/\bgroup\s+by\b/i.test(s)) return 'Je wil één rij per groep. Gebruik GROUP BY.';
    return 'Controleer je ON-regel, het soort JOIN en je voorwaarde (WHERE).';
  }

  /* Controleert of de gevraagde techniek gebruikt werd (niet enkel het resultaat) */
  function needMsg(ex, sql) {
    var need = ex.need || {};
    var s = prep(sql).pop().replace(/'(?:[^']|'')*'/g, "''").replace(/`/g, ''), n = (s.match(/\bjoin\b/gi) || []).length;
    if (need.join && n < need.join) return n ? 'Je resultaat klopt, maar hier zijn ' + need.join + ' joins nodig. Zoek geen id\'s zelf op: laat de join dat doen.' : 'Je resultaat klopt, maar je gebruikte geen JOIN. Voeg de tabellen samen met JOIN ... ON ... en zoek geen id\'s zelf op.';
    if (need.right && !/\bright\s+(outer\s+)?join\b/i.test(s)) return 'Je resultaat klopt, maar hier wordt een RIGHT JOIN gevraagd. Wissel de tabellen van plaats.';
    if (need.outer && !/\b(left|right)\s+(outer\s+)?join\b/i.test(s)) return 'Je resultaat klopt, maar gebruik een LEFT JOIN of RIGHT JOIN.';
    if (need.alias) {
      var t = s.match(/\b(from|join)\s+[\w.]+/gi) || [], a = s.match(/\b(from|join)\s+[\w.]+\s+(as\s+['"]?\w+|(?!(on|inner|left|right|join|cross|where|group|order|limit|using|natural)\b)\w+)/gi) || [];
      if (a.length < t.length) return 'Je resultaat klopt, maar geef elke tabel een tabelalias, bv. FROM databank.tabel AS t.';
    }
    if (need.group && !/\bgroup\s+by\b/i.test(s)) return 'Je resultaat klopt, maar hier wordt GROUP BY gevraagd.';
    if (ex.ordered && !/\border\s+by\b/i.test(s)) return 'Je resultaat klopt, maar sorteer het ook echt met ORDER BY.';
    return '';
  }

  /* Vergelijkt de query van de leerling met de oplossing */
  function check(ex, sql) {
    var mine = run(sql);
    if (mine.error) return { ok: false, msg: mine.error, res: mine };
    if (!mine.sets.length) return { ok: false, msg: 'Je query gaf geen resultatenset terug. Gebruik SELECT.', res: mine };
    var got = mine.sets[mine.sets.length - 1];
    var want = run(ex.sol).sets.pop();
    if (got.columns.length !== want.columns.length)
      return { ok: false, msg: 'Je resultaat heeft ' + got.columns.length + ' veld(en), het beoogde resultaat heeft er ' + want.columns.length + '. Kijk goed welke velden gevraagd worden.', res: mine };
    if (ex.names) {
      for (var i = 0; i < ex.names.length; i++) {
        if (ex.names[i] && cleanName(got.columns[i]) !== ex.names[i].toLowerCase())
          return { ok: false, msg: 'Veld ' + (i + 1) + ' heet "' + got.columns[i] + '", maar moet "' + ex.names[i] + '" heten. Gebruik een veldalias met AS.', res: mine };
      }
    }
    if (got.values.length !== want.values.length)
      return { ok: false, msg: 'Je resultaat heeft ' + got.values.length + ' rij(en), het beoogde resultaat heeft er ' + want.values.length + '. ' + rowHint(sql, got.values.length, want.values.length, ex), res: mine };
    var a = got.values.map(rowKey), b = want.values.map(rowKey);
    if (ex.ordered) {
      /* ordered: [kolommen waarop gesorteerd wordt]; gelijke waarden mogen onderling in elke volgorde staan */
      var sa = a.slice().sort().join('|'), sb = b.slice().sort().join('|');
      var sk = function (r) { return rowKey(ex.ordered.map(function (c) { return r[c]; })); };
      for (var j = 0; j < a.length; j++) if (sa !== sb || sk(got.values[j]) !== sk(want.values[j])) {
        return { ok: false, msg: sa === sb ? 'De juiste gegevens, maar in de verkeerde volgorde. Kijk je ORDER BY na (ASC of DESC?).' : 'De gegevens komen niet overeen met het beoogde resultaat. Kijk de velden en voorwaarden na.', res: mine };
      }
    } else {
      if (a.slice().sort().join('|') !== b.slice().sort().join('|')) {
        var sameSet = got.columns.length && a.some(function (x) { return b.indexOf(x) >= 0; });
        return { ok: false, msg: 'De gegevens komen niet overeen met het beoogde resultaat. ' + (sameSet ? 'Een deel klopt al. Kijk de ON-regel, de voorwaarde, de volgorde van de velden of de afronding na.' : 'Kijk de velden, de volgorde van de velden en de voorwaarden na.'), res: mine };
      }
    }
    if (ex.comment && !hasComment(sql, ex.comment))
      return { ok: false, msg: ex.comment === 'multi' ? 'Je resultaat klopt, maar de gevraagde meervoudige commentaarregel /* ... */ ontbreekt nog.' : 'Je resultaat klopt, maar de gevraagde enkele commentaarregel (-- of #) ontbreekt nog.', res: mine };
    var nm = needMsg(ex, sql);
    if (nm) return { ok: false, msg: nm, res: mine };
    return { ok: true, msg: 'Correct! Je resultaat komt exact overeen met het beoogde resultaat.', res: mine };
  }

  return { init: init, run: run, check: check, prep: prep, NAMES: NAMES };
})();
if (typeof module !== 'undefined') module.exports = SQLENGINE;

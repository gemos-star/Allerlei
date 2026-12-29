/* SQL-engine: MySQL-achtig gedrag bovenop sql.js (SQLite) */
var SQLENGINE = (function () {
  var SQL = null, DBS = null;
  var NAMES = ['course_center', 'zoo', 'mobilenet', 'rising_sun'];

  function init(sqlLib, dbs) { SQL = sqlLib; DBS = dbs; }

  function fresh() {
    var db = new SQL.Database();
    NAMES.forEach(function (n) { db.run("ATTACH DATABASE ':memory:' AS " + n + ";"); db.exec(DBS[n]); });
    var f = function (name, fn) { db.create_function(name, fn); };
    f('floor', function (x) { return x == null ? null : Math.floor(x); });
    f('ceiling', function (x) { return x == null ? null : Math.ceil(x); });
    f('ceil', function (x) { return x == null ? null : Math.ceil(x); });
    f('concat', function (a, b) { return (a == null || b == null) ? null : String(a) + String(b); });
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
    /* oude databanknaam cvo_volt blijft werken */
    return stmts.map(function (s) {
      return s.split(/('(?:[^']|'')*')/).map(function (p, k) { return k % 2 ? p : p.replace(/\bcvo_volt\b/gi, 'course_center'); }).join('').trim();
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
      var t = m[1];
      if (t.indexOf('.') < 0) return 'De tabel "' + t + '" werd niet gevonden. Schrijf de databanknaam erbij, bv. zoo.animals of mobilenet.smartphones.';
      return 'De tabel "' + t + '" bestaat niet. Controleer de schrijfwijze van de databank- en tabelnaam.';
    }
    if ((m = msg.match(/no such column: (.+)/))) return 'Het veld "' + m[1] + '" bestaat niet in deze tabel. Kijk de veldnamen na in het databankoverzicht. (Tekst moet tussen enkele aanhalingstekens \'...\'.)';
    if ((m = msg.match(/near "(.+?)": syntax error/))) return 'Syntaxfout in de buurt van "' + m[1] + '". Controleer de volgorde van de sleutelwoorden, komma\'s en aanhalingstekens.';
    if (/incomplete input/.test(msg)) return 'De query is onvolledig. Ontbreekt er een haakje, aanhalingsteken of stuk van de query?';
    if ((m = msg.match(/unknown database (.+)/))) return 'De databank ' + m[1] + ' bestaat niet. Beschikbaar: ' + NAMES.join(', ') + '.';
    if (/misuse of aggregate/.test(msg)) return 'Een functie zoals COUNT(), AVG(), MIN() of MAX() mag niet rechtstreeks in WHERE staan. Gebruik een subquery.';
    if (/sub-select returns \d+ columns/.test(msg)) return 'Je subquery geeft meer dan één veld terug. Een subquery achter = mag maar één waarde opleveren.';
    return 'Fout: ' + msg;
  }

  /* Voert sql uit; geeft {sets:[{columns,values}], error} */
  function run(sql) {
    var stmts = prep(sql), sets = [], db = null;
    if (!stmts.length) return { sets: [], error: 'Er staat nog geen query in het vak (commentaarregels worden niet uitgevoerd).' };
    try {
      db = fresh();
      for (var k = 0; k < stmts.length; k++) {
        var s = stmts[k], um = s.match(/^use\s+`?(\w+)`?$/i);
        if (um) {
          if (NAMES.indexOf(um[1].toLowerCase()) < 0) throw new Error('unknown database ' + um[1]);
          continue;
        }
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
      return { ok: false, msg: 'Je resultaat heeft ' + got.values.length + ' rij(en), het beoogde resultaat heeft er ' + want.values.length + '. Controleer je voorwaarde (WHERE).', res: mine };
    var a = got.values.map(rowKey), b = want.values.map(rowKey);
    if (ex.ordered) {
      for (var j = 0; j < a.length; j++) if (a[j] !== b[j]) {
        var sa = a.slice().sort().join('|'), sb = b.slice().sort().join('|');
        return { ok: false, msg: sa === sb ? 'De juiste gegevens, maar in de verkeerde volgorde. Kijk je ORDER BY na (ASC of DESC?).' : 'De gegevens komen niet overeen met het beoogde resultaat. Kijk de velden en voorwaarden na.', res: mine };
      }
    } else {
      if (a.slice().sort().join('|') !== b.slice().sort().join('|')) {
        var sameSet = got.columns.length && a.some(function (x) { return b.indexOf(x) >= 0; });
        return { ok: false, msg: 'De gegevens komen niet overeen met het beoogde resultaat. ' + (sameSet ? 'Een deel klopt al. Kijk de voorwaarde, de volgorde van de velden of de afronding na.' : 'Kijk de velden, de volgorde van de velden en de voorwaarden na.'), res: mine };
      }
    }
    if (ex.comment && !hasComment(sql, ex.comment))
      return { ok: false, msg: ex.comment === 'multi' ? 'Je resultaat klopt, maar de gevraagde meervoudige commentaarregel /* ... */ ontbreekt nog.' : 'Je resultaat klopt, maar de gevraagde enkele commentaarregel (-- of #) ontbreekt nog.', res: mine };
    return { ok: true, msg: 'Correct! Je resultaat komt exact overeen met het beoogde resultaat.', res: mine };
  }

  return { init: init, run: run, check: check, prep: prep, NAMES: NAMES };
})();
if (typeof module !== 'undefined') module.exports = SQLENGINE;

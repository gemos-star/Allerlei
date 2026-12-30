/* SQL-engine deel 4: SELECT loopt via sql.js (SQLite); INSERT, UPDATE, DELETE, TRUNCATE, DROP en ALTER ... FOREIGN KEY worden
   hier zelf uitgevoerd, met dezelfde regels als MySQL/MariaDB (veldtypes, verplichte velden, vreemde sleutels, CASCADE) en met
   Nederlandstalige foutmeldingen. */
var SQLENGINE = (function () {
  var SQL = null, DBS = null, TYPES = null, KEYS = null, TABLES = {}, NEXT_AI = {};
  var NAMES = ['air_travel', 'zoo', 'film_center', 'music_library', 'course_center', 'digitech', 'rising_sun'];

  function init(sqlLib, dbs, types, erd) {
    SQL = sqlLib; DBS = dbs; TYPES = types; KEYS = erd; TABLES = {}, NEXT_AI = {};
    NAMES.forEach(function (n) { Object.keys(types[n]).forEach(function (t) { (TABLES[t] = TABLES[t] || []).push(n); }); });
    var db = fresh();
    NAMES.forEach(function (n) { Object.keys(types[n]).forEach(function (t) { types[n][t].forEach(function (c) { if (c[3]) NEXT_AI[n + '.' + t] = query(db, 'SELECT COALESCE(MAX("' + c[0] + '"),0)+1 FROM ' + n + '.' + t)[0][0]; }); }); });
    db.close();
  }
  function E(msg) { var e = new Error(msg); e.nl = true; return e; }

  /* Tabelnamen zonder databanknaam werken pas na USE */
  function useDb(db, name) {
    Object.keys(TABLES).forEach(function (t) {
      db.run('DROP VIEW IF EXISTS temp."' + t + '"');
      db.run('CREATE TEMP VIEW "' + t + '" AS SELECT * FROM ' + (TABLES[t].indexOf(name) >= 0 ? name : name ? 'niet_in_' + name : 'geen_databank') + '."' + t + '"');
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  /* DATE_ADD zoals MySQL: 31 januari + 1 maand = laatste dag van februari */
  function addInterval(d, n, u) {
    var m = d == null || n == null ? null : String(d).match(/^(\d{4})-(\d\d?)-(\d\d?)(?:[ T](\d\d?):(\d\d)(?::(\d\d))?)?$/); if (!m) return null;
    n = Math.round(Number(n));
    var time = m[4] !== undefined || /HOUR|MINUTE|SECOND/.test(u), y = +m[1], mo = m[2] - 1, x, ms = { SECOND: 1e3, MINUTE: 6e4, HOUR: 36e5, DAY: 864e5, WEEK: 6048e5 }[u];
    if (ms) x = new Date(Date.UTC(y, mo, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) + n * ms);
    else { mo += n * { MONTH: 1, QUARTER: 3, YEAR: 12 }[u]; x = new Date(Date.UTC(y, mo, Math.min(+m[3], new Date(Date.UTC(y, mo + 1, 0)).getUTCDate()), +(m[4] || 0), +(m[5] || 0), +(m[6] || 0))); }
    return x.toISOString().slice(0, 10) + (time ? ' ' + x.toISOString().slice(11, 19) : '');
  }
  function fresh() {
    var db = new SQL.Database();
    NAMES.forEach(function (n) { db.run("ATTACH DATABASE ':memory:' AS " + n + ";"); db.exec(DBS[n]); });
    var f = function (name, fn) { db.create_function(name, fn); };
    f('floor', function (x) { return x == null ? null : Math.floor(x); });
    f('ceiling', function (x) { return x == null ? null : Math.ceil(x); });
    f('ceil', function (x) { return x == null ? null : Math.ceil(x); });
    var today = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    f('curdate', function () { return today(); });
    f('now', function () { var d = new Date(); return today() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); });
    [['year', 0, 4], ['month', 5, 7], ['day', 8, 10]].forEach(function (p) { f(p[0], function (x) { return x == null ? null : +String(x).slice(p[1], p[2]); }); });
    f('datediff', function (a, b) { return a == null || b == null ? null : Math.round((Date.parse(String(a).slice(0, 10)) - Date.parse(String(b).slice(0, 10))) / 864e5); });
    f('mysql_interval', function (d, n, u) { return addInterval(d, n, u); });
    var cc = function (l) { return l.some(function (x) { return x == null; }) ? null : l.map(String).join(''); };
    /* CONCAT met een vrij aantal argumenten: lengte -1 = variabel (meerdere versies met dezelfde naam overschrijven elkaar in sql.js) */
    f('concat', Object.defineProperty(function () { return cc([].slice.call(arguments)); }, 'length', { value: -1 }));
    useDb(db, null);
    return db;
  }

  /* Zet MySQL-schrijfwijze om: commentaar weg, "tekst" en 'tekst' worden allebei 'tekst', / als echte deling.
     Geeft een lijst statements terug (zonder ;). */
  function prep(sql) {
    var out = '', stmts = [], i = 0, n = sql.length, c, d;
    function push() { if (out.replace(/\s+/g, '') !== '') stmts.push(out); out = ''; }
    while (i < n) {
      c = sql[i]; d = sql[i + 1];
      if (c === "'" || c === '"' || c === '`') {
        var q = c, buf = '', closed = false; i++;
        while (i < n) {
          var ch = sql[i];
          if (ch === '\\' && q !== '`' && i + 1 < n) { buf += sql[i + 1]; i += 2; continue; }
          if (ch === q) { if (sql[i + 1] === q) { buf += q; i += 2; continue; } i++; closed = true; break; }
          buf += ch; i++;
        }
        if (!closed) throw E('Er ontbreekt een aanhalingsteken. Elke tekst begint én eindigt met een aanhalingsteken: "tekst".');
        out += q === '`' ? (/^[a-z_]\w*$/i.test(buf) && !/^(order|group|table|index|select|from|where|set|to|on|as|by)$/i.test(buf) ? buf : '"' + buf + '"') : "'" + buf.replace(/'/g, "''") + "'"; continue;
      }
      if (/[“”„‘’´]/.test(c)) throw E('Je gebruikt een gekruld aanhalingsteken (' + c + '). Dat gebeurt vaak als je uit Word of een pdf plakt. Typ een recht aanhalingsteken: "');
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
    }).map(intervals);
  }
  function intervals(s) {
    if (!/\binterval\b|\bdate_(add|sub)\b/i.test(s)) return s;
    var code = s.replace(/'(?:[^']|'')*'/g, "''"), pl = code.match(/\binterval\s+\S+\s+(day|month|year|week|hour|minute|second)s\b/i);
    if (pl) throw E('Schrijf de eenheid bij INTERVAL in het enkelvoud: ' + pl[1].toUpperCase() + ', ook bij meer dan één.');
    if (/\binterval\s+\S+\s+(dag|dagen|maand|maanden|jaar|jaren|week|weken|uur)\b/i.test(code) && !/\binterval\s+\S+\s+week\b/i.test(code)) throw E('De eenheid bij INTERVAL is Engels: DAY, WEEK, MONTH of YEAR.');
    if (/\bdate_(add|sub)\s*\((?![\s\S]*\binterval\b)/i.test(code)) throw E('Bij DATE_ADD ontbreekt INTERVAL. Schrijf: DATE_ADD(veldnaam, INTERVAL 1 DAY).');
    if (/\bdate_(add|sub)\s*\([^,()]+\binterval\b/i.test(code)) throw E('Bij DATE_ADD ontbreekt de komma voor INTERVAL: DATE_ADD(veldnaam, INTERVAL 1 DAY).');
    if (/\bdate_(add|sub)\s+\(/i.test(code)) throw E('Zet geen spatie tussen DATE_ADD en het haakje.');
    if (/\binterval\b/i.test(code) && !/\binterval\s+(-?[\w.]+|'')\s+(day|week|month|quarter|year|hour|minute|second)\b/i.test(code)) throw E('Na INTERVAL komt een getal en daarna de eenheid, bv. INTERVAL 2 YEAR.');
    var U = '\\s+(-?[\\w.]+|\'[^\']*\')\\s+(day|week|month|quarter|year|hour|minute|second)\\b';
    s = s.replace(new RegExp('\\bdate_(add|sub)\\(([^,]+?),\\s*interval' + U + '\\s*\\)', 'gi'), function (z, w, d, n, u) { return 'mysql_interval(' + d + ', ' + (/sub/i.test(w) ? '-(' + n + ')' : n) + ", '" + u.toUpperCase() + "')"; });
    return s.replace(new RegExp('([\\w."]+|\'[^\']*\')\\s*([+-])\\s*interval' + U, 'gi'), function (z, d, op, n, u) { return 'mysql_interval(' + d + ', ' + (op === '-' ? '-(' + n + ')' : n) + ", '" + u.toUpperCase() + "')"; });
  }

  function dutchError(msg) {
    var m;
    if ((m = msg.match(/no such table: (.+)/))) {
      var t = m[1], g = t.match(/^geen_databank\.(.+)/), ni = t.match(/^niet_in_(\w+)\.(.+)/);
      if (g) return 'Er is geen databank gekozen voor de tabel "' + g[1] + '". Schrijf de databanknaam ervoor, bv. ' + (TABLES[g[1]] || ['zoo'])[0] + '.' + g[1] + '.';
      if (ni) return 'De tabel "' + ni[2] + '" bestaat niet in de databank ' + ni[1] + '.';
      if (t.indexOf('.') < 0) return 'De tabel "' + t + '" werd niet gevonden. Schrijf de databanknaam erbij, bv. air_travel.pilots.';
      return 'De tabel "' + t + '" bestaat niet (meer). Controleer de schrijfwijze van de databank- en tabelnaam.';
    }
    if ((m = msg.match(/ambiguous column name: (.+)/))) return 'Het veld "' + m[1] + '" is dubbelzinnig: het komt in meer dan één tabel voor. Zet de tabelnaam of de alias ervoor.';
    if ((m = msg.match(/no such column: (.+)/))) return 'Het veld "' + m[1].replace(/ - .*/, '') + '" bestaat niet in deze tabel. Kijk de veldnamen na in het ERD. Is het een tekst? Zet die dan tussen aanhalingstekens.';
    if ((m = msg.match(/near "(.+?)": syntax error/))) return 'Syntaxfout in de buurt van "' + m[1] + '". Controleer de volgorde van de sleutelwoorden, komma\'s, haakjes en aanhalingstekens.';
    if (/incomplete input/.test(msg)) return 'De query is onvolledig. Ontbreekt er een haakje, aanhalingsteken of stuk van de query?';
    if (/misuse of aggregate/.test(msg)) return 'Een functie zoals COUNT() of MAX() mag niet rechtstreeks in WHERE staan.';
    if (/sub-select returns \d+ columns|row value misused/.test(msg)) return 'Je subquery geeft meer dan één veld terug. Vraag enkel het id op: SELECT id FROM ...';
    return 'Fout: ' + msg;
  }

  /* ---------- INSERT ---------- */
  function skipStr(s, i) { var q = s[i]; i++; while (i < s.length) { if (s[i] === q) { if (s[i + 1] === q) { i += 2; continue; } return i; } i++; } return s.length; }
  function closing(s, i) { /* s[i] is '(' */
    for (var d = 0; i < s.length; i++) { var c = s[i]; if (c === "'" || c === '"') i = skipStr(s, i); else if (c === '(') d++; else if (c === ')' && --d === 0) return i; }
    return -1;
  }
  function split(s) {
    var out = [], b = 0, i = 0;
    for (; i < s.length; i++) { var c = s[i]; if (c === "'" || c === '"') i = skipStr(s, i); else if (c === '(') { i = closing(s, i); if (i < 0) break; } else if (c === ',') { out.push(s.slice(b, i).trim()); b = i + 1; } }
    out.push(s.slice(b).trim()); return out;
  }
  function show(tok) { return tok.replace(/^'([\s\S]*)'$/, function (m, x) { return '"' + x.replace(/''/g, "'") + '"'; }); }
  function words(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1]; }

  /* MySQL weigert een subquery die meer dan één record teruggeeft; SQLite neemt dan stil het eerste. Hier dus zelf nakijken. */
  function checkSubs(db, s) {
    for (var i = 0; i < s.length; i++) {
      if (s[i] === "'" || s[i] === '"') { i = skipStr(s, i); continue; }
      if (s[i] !== '(' || !/^\(\s*select\b/i.test(s.slice(i))) continue;
      var before = s.slice(0, i), end = closing(s, i); if (end < 0) return;
      var inner = s.slice(i + 1, end); checkSubs(db, inner);
      if (!/\b(in|exists|from|join|any|all)\s*$/i.test(before)) {
        var r = null; try { r = db.exec(inner); } catch (e) { r = null; }
        if (r && r[0] && r[0].columns.length === 1 && r[0].values.length > 1)
          throw E('Je subquery geeft ' + r[0].values.length + ' records terug (' + r[0].values.slice(0, 5).map(function (v) { return v[0]; }).join(', ') + (r[0].values.length > 5 ? ', ...' : '') + '), maar ze mag er maar één teruggeven. Maak de voorwaarde bij WHERE strenger.');
      }
      i = end;
    }
  }

  function evalTok(db, tok) {
    if (tok === '') throw E('Er staat een komma te veel of er ontbreekt een waarde bij VALUES.');
    if (/^default$/i.test(tok)) return { def: true };
    if (/^select\b/i.test(tok)) throw E('Zet je subquery tussen haakjes: (SELECT id FROM ... WHERE ...).');
    if (/^\d{1,4}[-\/]\d{1,2}[-\/]\d{1,4}/.test(tok) || /^\d{1,2}(\s*\*\s*1\.0\s*\/\s*\d+){2}$/.test(tok)) throw E('Een datum moet tussen aanhalingstekens staan, bv. "2022-05-04".');
    if (/^\d{1,3}(\.\d{3}){2,}$/.test(tok)) throw E('Schrijf grote getallen zonder punten: ' + tok.replace(/\./g, '') + ' in plaats van ' + tok + '.');
    if (/^\d+(\.\d+)?\s*[a-zà-ÿ€%]+$/i.test(tok) && !/^\d+e\d+$/i.test(tok)) throw E('Schrijf enkel het getal, zonder eenheid: ' + tok.match(/^[\d.]+/)[0] + ' in plaats van ' + tok + '.');
    if (/^"/.test(tok) || (/^[a-zà-ÿ_][^'"()]*$/i.test(tok) && !/^(null|true|false|current_date|current_timestamp)$/i.test(tok))) throw E('Zet tekst tussen aanhalingstekens: "' + tok.replace(/"/g, '') + '".');
    checkSubs(db, tok);
    var r = db.exec('SELECT ' + tok);
    if (!r[0] || r[0].columns.length !== 1) throw E('Bij de waarde ' + show(tok) + ' loopt iets mis. Controleer de haakjes en komma\'s.');
    return { v: r[0].values[0][0], sub: /^\(\s*select\b/i.test(tok) };
  }

  function coerce(v, col, sub) {
    var name = col[0], ty = col[1], m, x, base = ty.replace(/\(.*/, ''), arg = (ty.match(/\((.*)\)/) || [])[1];
    if (/int$/.test(base) || /^(decimal|double|float)$/.test(base)) {
      var whole = /int$/.test(base), kind = whole ? 'een geheel getal' : 'een getal';
      x = typeof v === 'number' ? v : /^\s*-?\d+(\.\d+)?\s*$/.test(v) ? Number(v) : null;
      if (x === null) throw E('Het veld ' + name + ' verwacht ' + kind + ', maar kreeg "' + v + '".' + (/^null$/i.test(v) ? ' Schrijf NULL zonder aanhalingstekens.' : /^\d+,\d+$/.test(v) ? ' Gebruik een punt in plaats van een komma: ' + v.replace(',', '.') + '.' : /^\d/.test(v) ? ' Schrijf enkel het getal, zonder eenheid of punten.' : (/_id$|^(film|employee|role|guest|room|payment_method|original_language)$/.test(name) ? ' Hier hoort het nummer (id) van het gerelateerde record.' : '')));
      if (whole) { x = Math.round(x); if (Math.abs(x) > (base === 'tinyint' ? 127 : base === 'bigint' ? 9e18 : 2147483647)) throw E('Het getal ' + x + ' is te groot voor het veld ' + name + ' (' + ty + ').'); return x; }
      m = arg ? arg.split(',').map(Number) : [15, 6];
      if (Math.abs(x) >= Math.pow(10, m[0] - m[1])) throw E('Het getal ' + x + ' is te groot voor het veld ' + name + '. Het type ' + ty + ' laat hoogstens ' + (m[0] - m[1]) + ' cijfer(s) voor de punt toe.');
      var pw = Math.pow(10, m[1]), fl = base === 'decimal' ? 0 : Math.floor(Math.abs(x)), fr = (Math.abs(x) - fl) * pw, ro = Math.round(fr);
      if (base !== 'decimal' && fr % 1 === 0.5) ro = 2 * Math.round(fr / 2); /* double(m,d) rondt af zoals MySQL: enkel het deel na de komma, helft naar even */
      return (x < 0 ? -1 : 1) * Math.round(fl * pw + ro) / pw;
    }
    if (base === 'date' || base === 'datetime') {
      m = String(v).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
      if (!m) throw E('"' + v + '" is geen geldige datum voor het veld ' + name + '. Schrijf een datum altijd als YYYY-MM-DD, bv. "2022-05-04"' + (base === 'datetime' ? ', met daarna het uur, bv. "2022-05-04 14:30:00"' : '') + '.');
      x = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
      if (x.getUTCMonth() !== m[2] - 1 || x.getUTCDate() !== +m[3] || +(m[4] || 0) > 23 || +(m[5] || 0) > 59) throw E('"' + v + '" bestaat niet als datum. De volgorde is jaar, maand, dag: YYYY-MM-DD.');
      x = m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
      return base === 'date' ? x : x + ' ' + pad(m[4] || 0) + ':' + (m[5] || '00') + ':' + (m[6] || '00');
    }
    x = String(v);
    if (arg && x.length > +arg) throw E('De waarde "' + (x.length > 40 ? x.slice(0, 37) + '...' : x) + '" is te lang voor het veld ' + name + '. Het type ' + ty + ' laat hoogstens ' + arg + (+arg === 1 ? ' teken' : ' tekens') + ' toe; dit zijn er ' + x.length + '.');
    return x;
  }

  function insert(db, s, st, next) {
    var rest = s.replace(/^insert\b\s*(into\b)?\s*/i, ''), t = rest.match(/^("?\w+"?)(?:\s*\.\s*("?\w+"?))?\s*/);
    if (!t || /^values?$/i.test(t[1])) throw E('Na INSERT INTO komt de naam van de tabel, bv. INSERT INTO air_travel.pilots.');
    var T = resolve(st, t[1], t[2]), dn = T.db, tn = T.t, def = T.def;
    var full = dn + '.' + tn, all = def.map(function (c) { return c[0]; }), cols = all, list = false, i;
    rest = rest.slice(t[0].length);
    if (rest[0] === '(' && !/^\(\s*select\b/i.test(rest)) {
      i = closing(rest, 0); if (i < 0) throw E('Het sluithaakje ) na de veldnamen ontbreekt.');
      list = true;
      cols = split(rest.slice(1, i)).map(function (c) {
        if (c[0] === "'") throw E('Veldnamen schrijf je zonder aanhalingstekens: ' + c.replace(/'/g, '') + '. Enkel waarden bij VALUES krijgen aanhalingstekens.');
        if (c === '') throw E('Er staat een komma te veel tussen de veldnamen.');
        return c.replace(/"/g, '').replace(/^.*\./, '').trim().toLowerCase();
      });
      cols.forEach(function (c, k) {
        if (all.indexOf(c) < 0) throw E((/\s/.test(c) ? 'Ontbreekt er een komma tussen de velden "' + c + '"?' : 'Het veld "' + c + '" bestaat niet in de tabel ' + tn + '.') + ' De velden zijn: ' + all.join(', ') + '.');
        if (cols.indexOf(c) !== k) throw E('Het veld "' + c + '" staat twee keer in je opsomming.');
      });
      rest = rest.slice(i + 1).trim();
    }
    var rows = [];
    if (/^values?\b/i.test(rest)) {
      rest = rest.replace(/^values?\b\s*/i, '');
      if (rest[0] !== '(') throw E('Zet alle waarden na VALUES tussen haakjes: VALUES (..., ...);');
      for (;;) {
        i = closing(rest, 0); if (i < 0) throw E('Er ontbreekt een sluithaakje ) bij VALUES. Tel je haakjes: elke ( heeft een ) nodig.');
        rows.push(split(rest.slice(1, i))); rest = rest.slice(i + 1).trim();
        if (rest[0] === ',' && /^,\s*\(/.test(rest)) { rest = rest.slice(1).trim(); continue; }
        if (rest) throw E(rest[0] === ')' ? 'Er staat een sluithaakje ) te veel op het einde.' : /^insert\b/i.test(rest) ? 'Zet een puntkomma ; tussen twee INSERT-opdrachten.' : 'Na het laatste sluithaakje verwacht de server een puntkomma, maar er staat "' + rest.slice(0, 25) + '".');
        break;
      }
      rows = rows.map(function (r) {
        if (r.length !== cols.length) {
          var dec = r.some(function (x, k) { return k && /^\d+$/.test(x) && /^\d+$/.test(r[k - 1]); }) && r.length > cols.length;
          throw E('Het aantal klopt niet: ' + (list ? 'je somt ' + cols.length + (cols.length === 1 ? ' veld' : ' velden') + ' op' : 'je geeft geen veldnamen op, dus moet je alle ' + cols.length + ' velden invullen') + ', maar je geeft ' + r.length + (r.length === 1 ? ' waarde' : ' waarden') + '.' + (dec ? ' Schreef je een kommagetal? Gebruik een punt: 55.5 en niet 55,5.' : ''));
        }
        return r.map(function (x) { return evalTok(db, x); });
      });
    } else if (/^\(?\s*select\b/i.test(rest)) {
      checkSubs(db, rest.replace(/^\(([\s\S]*)\)$/, '$1'));
      var r = db.exec(rest.replace(/^\(([\s\S]*)\)$/, '$1'));
      if (r[0] && r[0].columns.length !== cols.length) throw E('Het aantal klopt niet: ' + cols.length + ' velden, maar je SELECT geeft er ' + r[0].columns.length + '.');
      rows = (r[0] ? r[0].values : []).map(function (x) { return x.map(function (v) { return { v: v, sub: true }; }); });
    } else if (/^set\b/i.test(rest)) throw E('Gebruik de schrijfwijze uit de cursus: INSERT INTO tabel (velden) VALUES (waarden);');
    else if (!rest && next && /^values?\b/i.test(next)) throw E('Er staat te vroeg een puntkomma: net voor VALUES. De puntkomma komt pas helemaal op het einde van je query.');
    else throw E('Na ' + (list ? 'de veldnamen' : 'de tabelnaam') + ' verwacht de server het sleutelwoord VALUES, met daarna de waarden tussen haakjes.');

    var pk = pkOf(T), one = function (q, p) { return query(db, q, p)[0][0]; }, start = one('SELECT COUNT(*) FROM ' + full);
    touch(db, st, T);
    rows.forEach(function (row) {
      var missing = [], rec = def.map(function (c) {
        var k = cols.indexOf(c[0]), x = k < 0 ? { def: true } : row[k], v = x.def ? c[4] : x.v;
        if (c[3]) { /* AUTO_INCREMENT: de teller loopt door, ook na DELETE; enkel TRUNCATE zet hem terug op 1 */
          if (!(full in st.ai)) st.ai[full] = NEXT_AI[full];
          if (v === null || v === 0) return st.ai[full]++;
          v = coerce(v, c, x.sub); st.ai[full] = Math.max(st.ai[full], v + 1); return v;
        }
        if (v === null) {
          if (!c[2]) return null;
          if (x.def) { missing.push(c[0]); return null; }
          throw E(x.sub ? 'De subquery voor het veld ' + c[0] + ' vond geen enkel record, dus is het resultaat NULL. Dat mag niet, want dit veld is verplicht. Kijk de tekst bij WHERE na.' : 'Het veld ' + c[0] + ' is verplicht (NOT NULL). Je mag er dus geen NULL invullen.');
        }
        return coerce(v, c, x.sub);
      });
      if (missing.length) throw E((missing.length === 1 ? 'Het veld ' + missing[0] + ' is verplicht (NOT NULL) en heeft' : 'De velden ' + words(missing) + ' zijn verplicht (NOT NULL) en hebben') + ' geen standaardwaarde. Geef er dus een waarde voor op.');
      def.forEach(function (c, k) { fkCheck(db, st, T, c[0], rec[k]); });
      var pv = pk.map(function (c) { return rec[all.indexOf(c)]; });
      if (one('SELECT COUNT(*) FROM ' + full + ' WHERE ' + pk.map(function (c) { return '"' + c + '" = ?'; }).join(' AND '), pv)) throw E('Er bestaat in ' + tn + ' al een record met ' + pk.map(function (c, k) { return c + ' = ' + pv[k]; }).join(' en ') + '. Een primaire sleutel mag maar één keer voorkomen.' + (def[all.indexOf(pk[0])][3] ? ' Laat het id weg of schrijf NULL: dan kiest de server zelf het volgende nummer.' : ''));
      db.run('INSERT INTO ' + full + ' (rowid,' + all.map(function (c) { return '"' + c + '"'; }).join(',') + ') VALUES (' + ++st.rid + ',' + rec.map(function () { return '?'; }).join(',') + ')', rec);
    });
    st.msgs.push({ k: 'ins', table: full, n: one('SELECT COUNT(*) FROM ' + full) - start });
  }

  /* ---------- UPDATE, DELETE, TRUNCATE, DROP en ALTER ---------- */
  var ID = '"?\\w+"?', TBL = '(' + ID + ')(?:\\s*\\.\\s*(' + ID + '))?';
  /* Zelfde lengte als s, maar met de inhoud van teksten en haakjes afgedekt: zo vind je sleutelwoorden op het hoogste niveau */
  function mask(s) {
    for (var o = '', d = 0, i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === "'") { var e = Math.min(skipStr(s, i), s.length - 1); o += Array(e - i + 2).join('~'); i = e; continue; }
      if (c === ')') d--;
      o += d > 0 ? '~' : c;
      if (c === '(') d++;
    }
    return o;
  }
  function bare(x) { return x.replace(/"/g, '').toLowerCase(); }
  /* zoekt de tabel op: geeft {db, t, full, def} */
  function resolve(st, a, b, what) {
    a = bare(a); b = b && bare(b);
    var dn = b ? a : st.cur, tn = b || a;
    if (!dn) throw E(NAMES.indexOf(tn) >= 0 ? 'Na de databanknaam ' + tn + ' ontbreekt nog een punt met de tabelnaam, bv. ' + tn + '.' + Object.keys(TYPES[tn])[0] + '.' : dutchError('no such table: geen_databank.' + tn));
    if (st.gone[dn]) throw E('De databank ' + dn + ' bestaat niet meer: ze werd met DROP DATABASE verwijderd.');
    if (NAMES.indexOf(dn) < 0) throw E('De databank ' + dn + ' bestaat niet. Beschikbaar: ' + NAMES.join(', ') + '.');
    if (st.gone[dn + '.' + tn]) throw E('De tabel ' + dn + '.' + tn + ' bestaat niet meer: ze werd met DROP TABLE verwijderd.');
    var def = TYPES[dn][tn];
    if (!def) throw E('De tabel "' + tn + '" bestaat niet in de databank ' + dn + '. Wel: ' + Object.keys(TYPES[dn]).join(', ') + '.');
    return { db: dn, t: tn, full: dn + '.' + tn, def: def, all: def.map(function (c) { return c[0]; }) };
  }
  function pkOf(T) { return (KEYS[T.db].pk || {})[T.t] || ['id']; }
  function query(db, q, p) { var s = db.prepare(q), o = []; if (p) s.bind(p); while (s.step()) o.push(s.get()); s.free(); return o; }
  function touch(db, st, T) {
    if (st.touched[T.full]) return;
    var m = st.touched[T.full] = { db: T.db, t: T.t, cols: T.all, rows: {}, order: [] };
    query(db, 'SELECT rowid, * FROM ' + T.full + ' ORDER BY rowid').forEach(function (r) { m.rows[r[0]] = r.slice(1); m.order.push(r[0]); });
  }
  /* leest "tabel AS a INNER JOIN tabel2 AS b ON ..." en vult ontbrekende databanknamen aan */
  function tableRefs(st, txt) {
    var m = mask(txt), re = /\b(?:(?:inner|cross|left|right|outer)\s+)*join\b|,/gi, cuts = [[0, 0]], x, list = [], sql = '';
    while ((x = re.exec(m))) cuts.push([x.index, x.index + x[0].length]);
    cuts.forEach(function (c, k) {
      var piece = txt.slice(c[1], k + 1 < cuts.length ? cuts[k + 1][0] : txt.length);
      var p = piece.match(new RegExp('^\\s*' + TBL + '(?:\\s+(as\\s+)?(?!(?:on|using|as|inner|left|right|join|set|where)\\b)(' + ID + '))?\\s*', 'i'));
      if (!p) throw E(k ? 'Na JOIN verwacht de server de naam van een tabel.' : 'Hier verwacht de server de naam van een tabel, bv. zoo.animals.');
      var T = resolve(st, p[1], p[2]), after = piece.slice(p[0].length);
      T.alias = p[4] ? bare(p[4]) : T.t; T.hasAlias = !!p[4];
      if (after.trim() && !/^(on|using)\b/i.test(after)) throw E(k ? 'Na de tabel ' + T.t + ' verwacht de server ON, met de twee sleutels.' : 'Na de tabelnaam ' + T.t + ' staat iets onverwachts: "' + show(after.trim()).slice(0, 25) + '".');
      if (k && !after.trim() && /join/i.test(txt.slice(c[0], c[1]))) throw E('Bij de JOIN met ' + T.t + ' ontbreekt ON, met de vreemde sleutel = primaire sleutel.');
      list.push(T);
      sql += txt.slice(c[0], c[1]) + ' ' + T.full + (T.hasAlias ? ' AS ' + T.alias : '') + ' ' + after;
    });
    return { list: list, sql: sql };
  }
  function literalCheck(tok) {
    if (/^\d{4}-\d{1,2}-\d{1,2}/.test(tok) || /^\d{1,2}-\d{1,2}-\d{4}$/.test(tok)) throw E('Een datum moet tussen aanhalingstekens staan, bv. "2022-05-04".');
    if (/^\d{1,3}(\.\d{3}){2,}$/.test(tok)) throw E('Schrijf grote getallen zonder punten: ' + tok.replace(/\./g, '') + ' in plaats van ' + tok + '.');
    if (/\d\s*%\s*\)*$/.test(tok)) throw E('Met een procentteken kan je in SQL niet rekenen. Reken met een getal: 5% meer is * 1.05 en 5% minder is * 0.95.');
    if (/^\d+(\.\d+)?\s*[a-zà-ÿ€]+$/i.test(tok) && !/^\d+e\d+$/i.test(tok)) throw E('Schrijf enkel het getal, zonder eenheid: ' + tok.match(/^[\d.]+/)[0] + ' in plaats van ' + tok + '.');
    if (/^select\b/i.test(tok)) throw E('Zet je subquery tussen haakjes: (SELECT id FROM ... WHERE ...).');
  }
  function fkCheck(db, st, T, col, v) {
    if (v === null) return;
    st.rel.forEach(function (f) {
      if (f.db !== T.db || f.child !== T.t || f.fk !== col || st.gone[f.db + '.' + f.parent]) return;
      if (!query(db, 'SELECT COUNT(*) FROM ' + f.db + '."' + f.parent + '" WHERE "' + f.pk + '" = ?', [v])[0][0]) throw E('De vreemde sleutel ' + col + ' klopt niet: in de tabel ' + f.parent + ' bestaat geen record met ' + f.pk + ' = ' + v + '. Gebruik een ' + f.pk + ' dat wel bestaat.');
    });
  }
  function kids(db, st, T, vals) { /* kindrecords die naar deze waarden verwijzen */
    return st.rel.filter(function (f) { return f.db === T.db && f.parent === T.t && !st.gone[f.db + '.' + f.child]; }).map(function (f) {
      var ids = []; vals(f.pk).forEach(function (v) { query(db, 'SELECT rowid FROM ' + f.db + '."' + f.child + '" WHERE "' + f.fk + '" = ?', [v]).forEach(function (r) { ids.push(r[0]); }); });
      return { f: f, ids: ids };
    }).filter(function (k) { return k.ids.length; });
  }

  function update(db, s, st, next) {
    var rest = s.replace(/^update\s*/i, ''), m = mask(rest), w = rest.match(/^(table|into|from|set)\b/i);
    if (w) throw E(/^set/i.test(w[1]) ? 'Na UPDATE komt eerst de naam van de tabel, bv. UPDATE zoo.animals SET ...' : 'Na UPDATE komt meteen de tabelnaam, zonder ' + w[1].toUpperCase() + ': UPDATE databank.tabel SET ...');
    var sp = m.search(/\bset\b/i), wp0 = m.search(/\bwhere\b/i);
    if (sp < 0) throw E(next && /^set\b/i.test(next) ? 'Er staat te vroeg een puntkomma: net voor SET. De puntkomma komt pas helemaal op het einde van je query.' : 'Het sleutelwoord SET ontbreekt. Na de tabelnaam komt SET veldnaam = waarde.');
    if (wp0 >= 0 && wp0 < sp) throw E('De volgorde klopt niet: eerst SET (wat wijzig je?), daarna pas WHERE (bij welke records?).');
    var R = tableRefs(st, rest.slice(0, sp)), tail = rest.slice(sp + 3), tm = mask(tail);
    if (/\bset\b/i.test(tm)) throw E('Schrijf SET maar één keer. Tussen twee velden zet je enkel een komma: SET veld1 = waarde1, veld2 = waarde2.');
    if (/\bjoin\b/i.test(tm)) throw E('De JOIN staat op de verkeerde plaats. Bij UPDATE komt de JOIN meteen na de tabelnaam, dus voor SET.');
    var wp = tm.search(/\b(where|order\s+by|limit)\b/i), setTxt = (wp < 0 ? tail : tail.slice(0, wp)).trim(), cond = wp < 0 ? '' : tail.slice(wp);
    if (/^where\s*$/i.test(cond)) throw E('Na WHERE ontbreekt de voorwaarde.');
    if (!setTxt) throw E('Na SET ontbreekt wat je wil wijzigen: veldnaam = waarde.');
    var target = null, items = split(setTxt).map(function (a, k, l) {
      if (!a) throw E('Er staat een komma te veel bij SET.' + (k === l.length - 1 ? ' Na de laatste waarde komt geen komma.' : ''));
      if (/^set\b/i.test(a)) throw E('Schrijf SET maar één keer. Tussen twee velden zet je enkel een komma: SET veld1 = waarde1, veld2 = waarde2.');
      var am = mask(a), eq = am.indexOf('=');
      if (eq < 0) throw E(k && /^\d+/.test(a) && /\d$/.test(l[k - 1]) ? 'Schreef je een kommagetal? Gebruik een punt: 4.8 en niet 4,8.' : 'Bij SET verwacht de server veldnaam = waarde, maar er staat "' + show(a).slice(0, 40) + '".');
      var lhs = a.slice(0, eq).trim(), rhs = a.slice(eq + 1).trim();
      if (/[-+*\/]$/.test(lhs)) throw E('De schrijfwijze ' + lhs.slice(-1) + '= bestaat niet in SQL. Herhaal de veldnaam: ' + lhs.slice(0, -1).trim() + ' = ' + lhs.slice(0, -1).trim() + ' ' + lhs.slice(-1) + ' ' + rhs + '.');
      if (/^'/.test(lhs)) throw E('Een veldnaam schrijf je zonder aanhalingstekens: ' + lhs.replace(/'/g, '') + '.');
      if (!/^("?\w+"?\s*\.\s*){0,2}"?\w+"?$/.test(lhs)) throw E(/\s/.test(lhs) ? 'Links van het = teken hoort enkel een veldnaam, maar er staat "' + show(lhs).slice(0, 40) + '". Ontbreekt er een komma?' : 'Links van het = teken hoort een veldnaam.');
      if (!rhs) throw E('Na ' + lhs + ' = ontbreekt de nieuwe waarde.');
      if (/\band\b/i.test(mask(rhs).replace(/\bbetween\b[\s\S]*?\band\b/i, ''))) throw E('Tussen twee velden bij SET hoort een komma, geen AND. Opgelet: Workbench geeft hier geen foutmelding, maar zet een verkeerde waarde in je tabel!');
      literalCheck(rhs);
      var parts = lhs.split('.').map(function (x) { return bare(x.trim()); }), col = parts.pop(), al = parts.pop();
      var c = R.list.filter(function (T) { return (!al || T.alias === al) && T.all.indexOf(col) >= 0; });
      if (al && !R.list.some(function (T) { return T.alias === al; })) throw E('De tabel of alias "' + al + '" ken ik niet in deze query. Gebruik: ' + words(R.list.map(function (T) { return T.alias; })) + '.');
      if (!c.length) throw E('Het veld "' + col + '" bestaat niet in de tabel ' + R.list[0].t + '. De velden zijn: ' + R.list[0].all.join(', ') + '.');
      if (c.length > 1) throw E('Het veld "' + col + '" is dubbelzinnig: het komt in meer dan één tabel voor. Zet de alias ervoor.');
      if (target && target !== c[0]) throw E('Wijzig in één UPDATE maar één tabel. Schrijf voor de andere tabel een tweede UPDATE.');
      target = c[0];
      return { col: col, def: target.def[target.all.indexOf(col)], isDef: /^default$/i.test(rhs), rhs: /^default$/i.test(rhs) ? 'NULL' : rhs, sub: /^\(\s*select\b/i.test(rhs) };
    });
    checkSubs(db, s);
    var T = target, seen = {}, changed = 0, matched = 0;
    var rows = query(db, 'SELECT ' + T.alias + '.rowid, ' + items.map(function (i) { return '(' + i.rhs + ')'; }).join(', ') + ' FROM ' + R.sql + ' ' + cond);
    touch(db, st, T);
    rows.forEach(function (r) {
      if (seen[r[0]]) return; seen[r[0]] = 1; matched++;
      var old = query(db, 'SELECT * FROM ' + T.full + ' WHERE rowid = ?', [r[0]])[0], sets = [];
      items.forEach(function (it, k) {
        var v = it.isDef ? it.def[4] : r[k + 1];
        if (v === null) { if (it.def[2]) throw E(it.sub ? 'De subquery voor het veld ' + it.col + ' vond geen enkel record, dus is het resultaat NULL. Dat mag niet, want dit veld is verplicht. Kijk de tekst bij WHERE in de subquery na.' : 'Het veld ' + it.col + ' is verplicht (NOT NULL). Je mag het dus niet leegmaken met NULL.'); }
        else v = coerce(v, it.def, it.sub);
        var o = old[T.all.indexOf(it.col)]; if (o !== v) sets.push([it.col, v, o]);
      });
      if (!sets.length) return;
      changed++;
      sets.forEach(function (x) { fkCheck(db, st, T, x[0], x[1]); });
      var pk = pkOf(T);
      if (sets.some(function (x) { return pk.indexOf(x[0]) >= 0; })) {
        var nw = pk.map(function (c) { var h = sets.filter(function (x) { return x[0] === c; })[0]; return h ? h[1] : old[T.all.indexOf(c)]; });
        if (query(db, 'SELECT COUNT(*) FROM ' + T.full + ' WHERE rowid <> ? AND ' + pk.map(function (c) { return '"' + c + '" = ?'; }).join(' AND '), [r[0]].concat(nw))[0][0]) throw E('Er bestaat in ' + T.t + ' al een record met ' + pk.map(function (c, k) { return c + ' = ' + nw[k]; }).join(' en ') + '. Een primaire sleutel mag maar één keer voorkomen.');
      }
      sets.forEach(function (x) {
        kids(db, st, T, function (p) { return p === x[0] ? [x[2]] : []; }).forEach(function (k) {
          if (k.f.upd !== 'CASCADE') throw E('Je kan ' + x[0] + ' = ' + x[2] + ' niet wijzigen: in de tabel ' + k.f.child + (k.ids.length === 1 ? ' verwijst nog 1 record' : ' verwijzen nog ' + k.ids.length + ' records') + ' naar dit record.');
          var C = resolve(st, T.db, k.f.child); touch(db, st, C);
          db.run('UPDATE ' + C.full + ' SET "' + k.f.fk + '" = ? WHERE rowid IN (' + k.ids.join(',') + ')', [x[1]]);
          st.msgs.push({ k: 'casc-upd', table: C.full, n: k.ids.length });
        });
      });
      db.run('UPDATE ' + T.full + ' SET ' + sets.map(function (x) { return '"' + x[0] + '" = ?'; }).join(', ') + ' WHERE rowid = ' + r[0], sets.map(function (x) { return x[1]; }));
    });
    st.msgs.push({ k: 'upd', table: T.full, matched: matched, n: changed, all: !cond && R.list.length === 1 });
  }

  function removeRows(db, st, T, ids, top) {
    if (!ids.length) return;
    touch(db, st, T);
    var vals = function (p) { return query(db, 'SELECT DISTINCT "' + p + '" FROM ' + T.full + ' WHERE rowid IN (' + ids.join(',') + ')').map(function (r) { return r[0]; }); };
    kids(db, st, T, vals).forEach(function (k) {
      var C = resolve(st, T.db, k.f.child);
      if (k.f.del === 'CASCADE') { removeRows(db, st, C, k.ids, top); st.msgs.push({ k: 'casc', table: C.full, n: k.ids.length }); }
      else if (k.f.del === 'SET NULL') { touch(db, st, C); db.run('UPDATE ' + C.full + ' SET "' + k.f.fk + '" = NULL WHERE rowid IN (' + k.ids.join(',') + ')'); st.msgs.push({ k: 'setnull', table: C.full, n: k.ids.length }); }
      else throw E('Verwijderen lukt niet: in de tabel ' + k.f.child + (k.ids.length === 1 ? ' verwijst nog 1 record' : ' verwijzen nog ' + k.ids.length + ' records') + ' naar ' + (T.t === top.t ? 'wat je wil verwijderen uit ' : 'records uit ') + T.t + ' (vreemde sleutel ' + k.f.fk + ').' + (T.t === top.t ? ' Verwijder of wijzig eerst die records in ' + k.f.child + '.' : '') + ' Er is niets verwijderd.');
    });
    db.run('DELETE FROM ' + T.full + ' WHERE rowid IN (' + ids.join(',') + ')');
  }
  function del(db, s, st, next) {
    var rest = s.replace(/^delete\s*/i, ''), m = mask(rest), R, T, cond, fp = m.search(/\bfrom\b/i);
    if (/^\*/.test(rest)) throw E('Bij DELETE schrijf je geen sterretje. Het is meteen DELETE FROM databank.tabel WHERE ...');
    if (/^table\b/i.test(rest)) throw E('Een hele tabel verwijder je met DROP TABLE. Records verwijder je met DELETE FROM.');
    if (fp < 0) throw E('Het sleutelwoord FROM ontbreekt: DELETE FROM databank.tabel WHERE voorwaarde;');
    var tgt = rest.slice(0, fp).trim(), body = rest.slice(fp + 4), bm = mask(body), wp = bm.search(/\b(where|order\s+by|limit)\b/i);
    cond = wp < 0 ? '' : body.slice(wp); body = wp < 0 ? body : body.slice(0, wp);
    if (/^where\s*$/i.test(cond)) throw E('Na WHERE ontbreekt de voorwaarde.');
    if (!body.trim()) throw E('Na DELETE FROM ontbreekt de naam van de tabel.');
    if (/\bset\b/i.test(bm)) throw E('SET hoort bij UPDATE, niet bij DELETE.');
    R = tableRefs(st, body);
    if (!tgt) {
      T = R.list[0];
      if (R.list.length > 1) throw E('Bij een DELETE met JOIN moet je zeggen uit welke tabel de records weg moeten. Schrijf de alias tussen DELETE en FROM: DELETE ' + (T.hasAlias ? T.alias : 'a') + ' FROM ' + T.full + ' AS ' + (T.hasAlias ? T.alias : 'a') + ' INNER JOIN ...');
      if (T.hasAlias) throw E('Na DELETE FROM ' + T.full + ' mag je geen alias geven. Laat "' + T.alias + '" weg, of schrijf DELETE ' + T.alias + ' FROM ' + T.full + ' AS ' + T.alias + ' ...');
    } else {
      if (/,/.test(tgt)) throw E('Verwijder in één DELETE maar uit één tabel.');
      var p = tgt.split('.').map(function (x) { return bare(x.trim()); }), al = p[p.length - 1];
      T = R.list.filter(function (x) { return p.length > 1 ? !x.hasAlias && x.t === al && x.db === p[0] : x.alias === al; })[0];
      if (!T && p.length > 1) T = R.list.filter(function (x) { return x.alias === p[0] && x.all.indexOf(al) >= 0; })[0] && null;
      if (!T) throw E(R.list.some(function (x) { return x.all.indexOf(al) >= 0; }) ? 'DELETE verwijdert altijd het hele record, nooit één veld. Schrijf dus geen veldnaam na DELETE. Wil je enkel het veld ' + al + ' leegmaken? Gebruik dan UPDATE ... SET ' + al + ' = NULL.' : 'Tussen DELETE en FROM hoort de alias van de tabel waaruit je wil verwijderen: ' + words(R.list.map(function (x) { return x.alias; })) + '.');
    }
    checkSubs(db, s);
    var ids = query(db, 'SELECT DISTINCT ' + T.alias + '.rowid FROM ' + R.sql + ' ' + cond).map(function (r) { return r[0]; });
    touch(db, st, T);
    removeRows(db, st, T, ids, T);
    st.msgs.push({ k: 'del', table: T.full, n: ids.length, all: !cond && R.list.length === 1 });
    if (T.hasAlias && !st.cur) st.msgs.push({ k: 'use', table: T.db, n: 0 });
  }
  function parentOf(st, T, except) { return st.rel.filter(function (f) { return f.db === T.db && f.parent === T.t && f.child !== T.t && !st.gone[f.db + '.' + f.child] && (except || []).indexOf(f.child) < 0; }); }
  function truncate(db, s, st) {
    if (/\bwhere\b/i.test(mask(s))) throw E('TRUNCATE maakt altijd de hele tabel leeg en kent dus geen WHERE. Wil je maar enkele records verwijderen? Gebruik DELETE FROM ... WHERE ...');
    var x = s.match(new RegExp('^truncate\\s+(?:table\\s+)?(?!from\\b)' + TBL + '$', 'i'));
    if (!x) throw E('Schrijf TRUNCATE TABLE databank.tabel; zonder iets anders erbij.');
    var T = resolve(st, x[1], x[2]), par = parentOf(st, T);
    if (par.length) throw E('TRUNCATE lukt niet: de tabel ' + par[0].child + ' verwijst met een vreemde sleutel naar ' + T.t + '. Dat wordt altijd geweigerd, zelfs als er geen gerelateerde records zijn.');
    touch(db, st, T);
    var n = query(db, 'SELECT COUNT(*) FROM ' + T.full)[0][0];
    db.run('DELETE FROM ' + T.full); st.ai[T.full] = 1;
    st.msgs.push({ k: 'trunc', table: T.full, n: n });
  }
  function drop(db, s, st) {
    var x = s.match(/^drop\s+(table|database|schema)\s+(if\s+exists\s+)?([\s\S]+)$/i);
    if (!x) throw E('Na DROP zeg je wat er weg moet: DROP TABLE databank.tabel; of DROP DATABASE databank;');
    if (/\bwhere\b/i.test(x[3])) throw E('DROP kent geen WHERE: je verwijdert altijd het geheel. Records verwijder je met DELETE.');
    if (/^table$/i.test(x[1])) {
      var list = split(x[3]).map(function (t) {
        var p = t.match(new RegExp('^' + TBL + '$')); if (!p) throw E('Na DROP TABLE hoort enkel de naam van de tabel: DROP TABLE databank.tabel;');
        if (x[2] && st.gone[bare(p[1]) + '.' + bare(p[2] || '')]) return null;
        return resolve(st, p[1], p[2]);
      }).filter(Boolean), names = list.map(function (T) { return T.t; });
      list.forEach(function (T) {
        var par = parentOf(st, T, names);
        if (par.length) throw E('De tabel ' + T.t + ' kan je niet verwijderen: de tabel ' + par[0].child + ' verwijst er nog naar met de vreemde sleutel ' + par[0].fk + '. Verwijder eerst ' + par[0].child + '.');
      });
      list.forEach(function (T) { touch(db, st, T); db.run('DROP TABLE ' + T.full); st.gone[T.full] = 1; st.msgs.push({ k: 'dropt', table: T.full, n: 0 }); });
      return;
    }
    var d = bare(x[3].trim());
    if (/\./.test(d)) throw E('Bij DROP DATABASE hoort enkel de naam van de databank. Eén tabel verwijder je met DROP TABLE ' + d + ';');
    if (st.gone[d]) { if (x[2]) return; throw E('De databank ' + d + ' bestaat niet meer.'); }
    if (NAMES.indexOf(d) < 0) throw E('De databank ' + d + ' bestaat niet. Beschikbaar: ' + NAMES.join(', ') + '.');
    var n = 0; Object.keys(TYPES[d]).forEach(function (t) { if (st.gone[d + '.' + t]) return; n++; db.run('DROP TABLE ' + d + '."' + t + '"'); st.gone[d + '.' + t] = 1; });
    st.gone[d] = 1; if (st.cur === d) st.cur = null;
    st.msgs.push({ k: 'dropd', table: d, n: n });
  }
  /* enkel wat nodig is om ON DELETE CASCADE in te stellen */
  function alter(db, s, st) {
    var x = s.match(new RegExp('^alter\\s+table\\s+' + TBL + '\\s+([\\s\\S]+)$', 'i'));
    if (!x) throw E('Schrijf ALTER TABLE databank.tabel en daarna wat je wil aanpassen.');
    var T = resolve(st, x[1], x[2]);
    split(x[3]).forEach(function (a) {
      var y = a.match(/^drop\s+foreign\s+key\s+"?(\w+)"?$/i);
      if (y) {
        var n = st.rel.length; st.rel = st.rel.filter(function (f) { return !(f.db === T.db && f.child === T.t && f.name === y[1].toLowerCase()); });
        if (n === st.rel.length) throw E('De tabel ' + T.t + ' heeft geen vreemde sleutel met de naam ' + y[1] + '. Wel: ' + (st.rel.filter(function (f) { return f.db === T.db && f.child === T.t; }).map(function (f) { return f.name; }).join(', ') || 'geen') + '.');
        st.msgs.push({ k: 'fkdrop', table: T.full, name: y[1] }); return;
      }
      y = a.match(new RegExp('^add\\s+(?:constraint\\s+(' + ID + ')\\s+)?foreign\\s+key\\s*\\(\\s*(' + ID + ')\\s*\\)\\s*references\\s+' + TBL + '\\s*\\(\\s*(' + ID + ')\\s*\\)([\\s\\S]*)$', 'i'));
      if (!y) throw E(/^add\b/i.test(a) ? 'Kijk de volgorde na: ADD CONSTRAINT naam FOREIGN KEY (veld) REFERENCES databank.tabel (id) ON DELETE CASCADE' : 'Met ALTER TABLE oefen je hier enkel op DROP FOREIGN KEY en ADD CONSTRAINT ... FOREIGN KEY.');
      var fk = bare(y[2]), P = resolve({ cur: y[4] ? null : T.db, gone: st.gone }, y[3], y[4]), pk = bare(y[5]), opt = y[6].trim(), act = { del: 'NO ACTION', upd: 'NO ACTION' };
      if (T.all.indexOf(fk) < 0) throw E('Het veld "' + fk + '" bestaat niet in ' + T.t + '. De velden zijn: ' + T.all.join(', ') + '.');
      if (pkOf(P).indexOf(pk) < 0) throw E('REFERENCES moet verwijzen naar de primaire sleutel van ' + P.t + ': ' + pkOf(P).join(', ') + '.');
      opt = opt.replace(/\bon\s+(delete|update)\s+(cascade|no\s+action|restrict|set\s+null)\b/gi, function (z, w, v) { act[/^d/i.test(w) ? 'del' : 'upd'] = v.toUpperCase().replace(/\s+/g, ' '); return ''; }).trim();
      if (opt) throw E('Na REFERENCES ' + P.t + ' (' + pk + ') verwacht de server ON DELETE CASCADE, maar er staat "' + opt.slice(0, 30) + '".');
      if ((act.del === 'SET NULL' || act.upd === 'SET NULL') && T.def[T.all.indexOf(fk)][2]) throw E('SET NULL kan niet: het veld ' + fk + ' is verplicht (NOT NULL).');
      var name = y[1] ? bare(y[1]) : T.t + '_ibfk_1';
      if (st.rel.some(function (f) { return f.db === T.db && f.name === name; })) throw E('Er bestaat al een vreemde sleutel met de naam ' + name + '. Verwijder die eerst met DROP FOREIGN KEY.');
      if (query(db, 'SELECT COUNT(*) FROM ' + T.full + ' WHERE "' + fk + '" IS NOT NULL AND "' + fk + '" NOT IN (SELECT "' + pk + '" FROM ' + P.full + ')')[0][0]) throw E('De vreemde sleutel kan niet: ' + T.t + ' bevat waarden in ' + fk + ' die niet bestaan in ' + P.t + '.');
      st.rel.push({ db: T.db, child: T.t, fk: fk, parent: P.t, pk: pk, del: act.del, upd: act.upd, name: name });
      st.msgs.push({ k: 'fkadd', table: T.full, name: name, del: act.del });
    });
  }
  function showCmd(s, st, sets) {
    var x;
    if (/^show\s+databases$/i.test(s)) sets.push({ columns: ['Database'], values: NAMES.filter(function (n) { return !st.gone[n]; }).sort().map(function (n) { return [n]; }) });
    else if ((x = s.match(/^show\s+tables(?:\s+(?:from|in)\s+"?(\w+)"?)?$/i))) {
      var d = x[1] ? bare(x[1]) : st.cur; if (!d) throw E('Kies eerst een databank: SHOW TABLES FROM zoo;');
      if (st.gone[d] || NAMES.indexOf(d) < 0) throw E('De databank ' + d + ' bestaat niet' + (st.gone[d] ? ' meer' : '') + '.');
      sets.push({ columns: ['Tables_in_' + d], values: Object.keys(TYPES[d]).filter(function (t) { return !st.gone[d + '.' + t]; }).sort().map(function (t) { return [t]; }) });
    } else throw E('Gebruik SHOW DATABASES; of SHOW TABLES FROM databank;');
  }

  /* Voert sql uit op verse databanken; geeft {sets, changes:[{table, columns, rows:[{id, st, v, old}], dropped}], msgs, rel, gone, error}.
     pre: opdrachten die eerst uitgevoerd worden (telt niet mee als wijziging) */
  function run(sql, pre) {
    var sets = [], db = null, changes = [], error = '', st = { cur: null, touched: {}, gone: {}, ai: {}, rid: 1000000, msgs: [], rel: [] };
    NAMES.forEach(function (n) { KEYS[n].rel.forEach(function (r) { st.rel.push({ db: n, child: r[0], fk: r[1], parent: r[2], pk: r[3], del: r[4] || 'NO ACTION', upd: r[5] || 'NO ACTION', name: r[6] || '' }); }); });
    function one(s, k, stmts) {
      var um = s.match(/^use\s+"?(\w+)"?$/i), nx = stmts[k + 1], w = (s.match(/^\w+/) || [''])[0].toUpperCase();
      if (um) { var c = um[1].toLowerCase(); if (NAMES.indexOf(c) < 0 || st.gone[c]) throw E('De databank ' + um[1] + ' bestaat niet' + (st.gone[c] ? ' meer' : '') + '. Beschikbaar: ' + NAMES.filter(function (n) { return !st.gone[n]; }).join(', ') + '.'); st.cur = c; useDb(db, c); return; }
      if (w === 'INSERT') return insert(db, s, st, nx);
      if (w === 'UPDATE') return update(db, s, st, nx);
      if (w === 'DELETE') return del(db, s, st, nx);
      if (w === 'TRUNCATE') return truncate(db, s, st);
      if (w === 'DROP') return drop(db, s, st);
      if (w === 'ALTER') return alter(db, s, st);
      if (w === 'SHOW') return showCmd(s, st, sets);
      if (/^(CREATE|REPLACE)$/.test(w)) throw E(w + ' komt op deze website niet aan bod.');
      if (w === 'INTO') throw E('Je query begint met INSERT INTO. Het woord INSERT ontbreekt.');
      if (w === 'SET') throw E('SET kan niet alleen staan. Voor SET komt eerst UPDATE databank.tabel.' + (k ? ' Staat er te vroeg een puntkomma?' : ''));
      if (w === 'FROM') throw E('Je query begint met FROM. Ontbreekt het woord DELETE of SELECT?');
      if (/^VALUES?$/.test(w)) throw E('VALUES kan niet alleen staan. Voor VALUES komt eerst INSERT INTO databank.tabel (velden).');
      if (k > 0 && /^(INNER|LEFT|RIGHT|JOIN|ON|WHERE|GROUP|ORDER|AND)$/.test(w)) throw E('Er staat te vroeg een puntkomma: net voor ' + w + '. ' + (w === 'WHERE' && /^(update|delete)/i.test(stmts[k - 1]) ? 'Heel gevaarlijk: de opdracht zonder WHERE is dan al uitgevoerd op alle records!' : 'De puntkomma komt pas helemaal op het einde van je query.'));
      checkSubs(db, s);
      var q = db.prepare(s), cols = q.getColumnNames(), vals = [];
      while (q.step()) vals.push(q.get());
      q.free();
      if (cols.length) sets.push({ columns: cols.map(function (c) { return c.replace(/ \* 1\.0 \/ /g, '/').replace(/mysql_interval\((.*?), (-?)\(?(-?[\w.]+|'[^']*')\)?, '(\w+)'\)/g, function (z, d, neg, n, u) { return (neg && /\(-?\d|-\(/.test(z) ? 'DATE_SUB(' : 'DATE_ADD(') + d + ', INTERVAL ' + n + ' ' + u + ')'; }); }), values: vals });
    }
    function exec(stmts) {
      stmts.forEach(function (s, k) {
        var rel = st.rel, gone = Object.assign({}, st.gone), n = st.msgs.length;
        db.run('SAVEPOINT stap');
        try { one(s, k, stmts); db.run('RELEASE stap'); }
        catch (e) { db.run('ROLLBACK TO stap'); db.run('RELEASE stap'); st.rel = rel; st.gone = gone; st.msgs.length = n; throw e; }
      });
    }
    try {
      var stmts = prep(sql);
      if (!stmts.length) return { sets: [], changes: [], msgs: [], error: 'Er staat nog geen query in het vak (commentaarregels worden niet uitgevoerd).' };
      if (stmts.some(function (s) { return /___/.test(s); })) return { sets: [], changes: [], msgs: [], error: 'Er staan nog lege plaatsen (___) in je query. Vul ze allemaal in.' };
      db = fresh();
      if (pre) { exec(prep(pre)); st.touched = {}; st.msgs = []; sets = []; }
      exec(stmts);
    } catch (e) { error = e.nl ? e.message : dutchError(String(e.message || e)); }
    if (db) {
      Object.keys(st.touched).forEach(function (full) {
        var m = st.touched[full], rows = [], now = {}, order = [];
        if (st.gone[full]) { if (!st.gone[m.db]) changes.push({ table: full, columns: m.cols, rows: m.order.map(function (id) { return { id: id, st: 'del', v: m.rows[id] }; }), dropped: true }); return; }
        query(db, 'SELECT rowid, * FROM ' + full + ' ORDER BY rowid').forEach(function (r) { now[r[0]] = r.slice(1); order.push(r[0]); });
        m.order.forEach(function (id) {
          var o = m.rows[id], v = now[id];
          rows.push(!v ? { id: id, st: 'del', v: o } : JSON.stringify(v) === JSON.stringify(o) ? { id: id, st: '', v: v } : { id: id, st: 'upd', v: v, old: o });
        });
        order.forEach(function (id) { if (!m.rows[id]) rows.push({ id: id, st: 'new', v: now[id] }); });
        if (rows.some(function (r) { return r.st; })) changes.push({ table: full, columns: m.cols, rows: rows });
      });
      db.close();
    }
    var res = { sets: sets, changes: changes, msgs: st.msgs, gone: Object.keys(st.gone).sort(), rel: st.rel.map(function (f) { return [f.db, f.child, f.fk, f.parent, f.del].join(' '); }).sort() };
    if (error) res.error = error; return res;
  }

  function norm(v) {
    if (v == null) return null;
    if (typeof v === 'string' && v.trim() !== '' && /^-?\d+(\.\d+)?$/.test(v.trim())) v = Number(v);
    if (typeof v === 'number') return Math.round(v * 10000) / 10000;
    return String(v);
  }
  function rowKey(r) { return JSON.stringify(r.map(norm)); }
  var rec = function (n) { return n + (n === 1 ? ' record' : ' records'); };

  /* Vergelijkt de eindtoestand van de leerling (g) met die van de oplossing (w); '' = gelijk */
  function diffMsg(g, w) {
    var note = { t: '' }, i, find = function (l, t) { return l.filter(function (c) { return c.table === t; })[0]; };
    if (g.gone.join() !== w.gone.join()) {
      var extra = g.gone.filter(function (x) { return w.gone.indexOf(x) < 0; });
      return { msg: extra.length ? 'Je verwijderde ' + (/\./.test(extra[0]) ? 'de tabel ' : 'de databank ') + extra[0] + ', maar dat wordt hier niet gevraagd.' : (/\./.test(w.gone[w.gone.length - 1]) && !w.gone.some(function (x) { return !/\./.test(x); }) ? 'De tabel ' : 'De databank ') + w.gone.filter(function (x) { return g.gone.indexOf(x) < 0; })[0] + ' bestaat nog. Gebruik DROP.' };
    }
    if (g.rel.join('|') !== w.rel.join('|')) return { msg: 'De vreemde sleutel is nog niet ingesteld zoals gevraagd. Kijk het veld, de tabel en ON DELETE CASCADE na.' };
    for (i = 0; i < g.changes.length; i++) if (!find(w.changes, g.changes[i].table)) return { msg: 'Je veranderde iets in de tabel ' + g.changes[i].table + ', maar dat wordt hier niet gevraagd. Lees goed in welke tabel je moet werken.' };
    for (i = 0; i < w.changes.length; i++) {
      var W = w.changes[i], G = find(g.changes, W.table), p = W.table.split('.'), def = TYPES[p[0]][p[1]];
      if (!G) return { msg: g.changes.length ? 'In de tabel ' + W.table + ' veranderde nog niets. Dat is ook nodig.' : 'Er veranderde niets in de databank. Kijk de voorwaarde bij WHERE na: ze moet precies overeenkomen met de gegevens in de tabel.' };
      if (W.dropped) continue;
      var ids = function (c, s) { return c.rows.filter(function (r) { return r.st === s; }).map(function (r) { return r.id; }); }, kinds = [['del', 'verwijderde', 'verwijderd'], ['upd', 'wijzigde', 'gewijzigd']], k;
      for (k = 0; k < 2; k++) {
        var a = ids(G, kinds[k][0]), b = ids(W, kinds[k][0]), a2 = a.filter(function (x) { return b.indexOf(x) < 0; }), b2 = b.filter(function (x) { return a.indexOf(x) < 0; });
        if (!a2.length && !b2.length) continue;
        if (a.length && !b.length) return { msg: 'Je ' + kinds[k][1] + ' ' + rec(a.length) + ' in ' + W.table + ', maar hier moet je geen records ' + (k ? 'wijzigen.' : 'verwijderen.') };
        if (!a.length) return { msg: 'In ' + W.table + (b.length === 1 ? ' moet 1 record ' : ' moeten ' + b.length + ' records ') + kinds[k][2] + ' worden. Dat is nog niet gebeurd.' };
        if (a.length === G.rows.length && b.length < a.length && !ids(G, 'new').length) return { msg: 'Oei, je ' + kinds[k][1] + ' alle ' + a.length + ' records van ' + W.table + '! Beperk je query met WHERE.' };
        return { msg: 'Je ' + kinds[k][1] + ' ' + rec(a.length) + ' in ' + W.table + '. ' + (a.length === b.length ? 'Dat aantal klopt, maar het zijn niet de juiste records.' : 'Het ' + (b.length === 1 ? 'moet er 1' : 'moeten er ' + b.length) + ' zijn.') + ' Kijk je voorwaarde (WHERE) na.' };
      }
      var low = function (r) { return rowKey(r).toLowerCase(); }, wrong = {}, hoofd = false;
      W.rows.forEach(function (r) { if (r.st !== 'upd') return; var q = G.rows.filter(function (x) { return x.id === r.id; })[0]; def.forEach(function (c, j) { if (rowKey([r.v[j]]) !== rowKey([q.v[j]])) { if (low([r.v[j]]) === low([q.v[j]])) hoofd = true; else wrong[c[0]] = 1; } }); });
      wrong = Object.keys(wrong);
      if (wrong.length) return { msg: 'Je wijzigde de juiste records, maar ' + (wrong.length === 1 ? 'de waarde van het veld ' : 'de waarden van de velden ') + words(wrong) + (wrong.length === 1 ? ' klopt' : ' kloppen') + ' nog niet.' };
      var cut = function (c) { return c.rows.filter(function (r) { return r.st === 'new'; }).map(function (r) { return low(r.v.filter(function (v, j) { return !def[j][3]; })); }).sort().join('|'); };
      if (cut(G) !== cut(W)) return { msg: 'De toegevoegde records in ' + W.table + ' kloppen nog niet.' };
      if (hoofd) note.t = ' Let wel op de hoofdletters: neem de gegevens precies over.';
    }
    return { msg: '', note: note.t };
  }

  /* Werd de gevraagde techniek gebruikt? need: {sub: aantal subqueries, re: [[regex, uitleg], ...]} */
  function needMsg(ex, sql) {
    var need = ex.need || {}, flat = function (q) { return prep(q).join(' ; ').replace(/'(?:[^']|'')*'/g, "''"); }, s = flat(sql), sol = flat(ex.sol);
    var n = (s.match(/\(\s*select\b/gi) || []).length, i;
    for (i = 0; i < (need.re || []).length; i++) if (!need.re[i][0].test(s)) return 'Je resultaat klopt, maar ' + need.re[i][1];
    if (need.sub && n < need.sub && !(need.join && /\bjoin\b/i.test(s))) return need.sub > 1 && n ? 'Je resultaat klopt, maar hier zijn ' + need.sub + ' subqueries nodig. Laat de server de id\'s opzoeken.' : 'Je resultaat klopt, maar laat de server het id opzoeken met een subquery: (SELECT id FROM ... WHERE ...).';
    var fks = {}; if (KEYS[ex.db]) KEYS[ex.db].rel.forEach(function (r) { fks[r[1]] = 1; });
    var own = new RegExp('\\b(?:\\w+_id|id|' + Object.keys(fks).join('|') + ')"?\\s*(?:=\\s*\\d|in\\s*\\(\\s*\\d)', 'i');
    if (own.test(s) && !own.test(sol)) return 'Je resultaat klopt, maar je zocht zelf een id op. Gebruik enkel de gegevens uit de opgave en laat de server de rest opzoeken.';
    return '';
  }

  function check(ex, sql) {
    var mine = run(sql, ex.pre), bad = function (m) { return { ok: false, msg: m, res: mine }; }, k;
    if (/^\s*(select|show)\b/i.test(ex.sol)) {
      if (mine.error) return bad(mine.error);
      if (mine.changes.length || mine.gone.length) return bad('Hier moet je enkel gegevens opvragen met SELECT, niets veranderen.');
      if (!mine.sets.length) return bad('Je query gaf geen resultatenset terug. Gebruik SELECT.');
      var got = mine.sets[mine.sets.length - 1], want = run(ex.sol, ex.pre).sets.pop();
      if (got.columns.length !== want.columns.length) return bad('Je resultaat heeft ' + got.columns.length + ' veld(en), het beoogde resultaat heeft er ' + want.columns.length + '. Kijk goed welke velden gevraagd worden.');
      if (got.values.length !== want.values.length) return bad('Je resultaat heeft ' + got.values.length + ' rij(en), het beoogde resultaat heeft er ' + want.values.length + '. Controleer je voorwaarde (WHERE).');
      if (got.values.map(rowKey).sort().join('|') !== want.values.map(rowKey).sort().join('|')) return bad('De gegevens komen niet overeen met het beoogde resultaat. Kijk de velden en de voorwaarde na.');
      k = needMsg(ex, sql); if (k) return bad(k);
      return { ok: true, msg: 'Correct! Je resultaat komt exact overeen met het beoogde resultaat.', res: mine };
    }
    if (mine.error) return bad(mine.error);
    if (!mine.msgs.length) return bad('Je query vraagt enkel gegevens op. Gebruik de opdracht waarmee je de databank verandert.');
    var d = diffMsg(mine, run(ex.sol, ex.pre));
    if (d.msg) return bad(d.msg);
    k = needMsg(ex, sql); if (k) return bad(k);
    /* zelfde query op licht gewijzigde gegevens: vangt antwoorden op die maar toevallig kloppen */
    if (ex.alt) { var m2 = run(sql, ex.alt); if (m2.error || diffMsg(m2, run(ex.sol, ex.alt)).msg) return bad('Met deze gegevens klopt je resultaat toevallig, maar met andere gegevens niet meer. ' + (ex.altMsg || 'Reken de nieuwe waarde niet zelf uit: laat de server dat doen.')); }
    return { ok: true, msg: 'Correct! De databank is precies aangepast zoals gevraagd.' + (d.note || ''), res: mine };
  }

  return { init: init, run: run, check: check, prep: prep, NAMES: NAMES };
})();
if (typeof module !== 'undefined') module.exports = SQLENGINE;

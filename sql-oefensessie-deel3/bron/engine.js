/* SQL-engine deel 3: SELECT loopt via sql.js (SQLite); INSERT wordt hier zelf uitgevoerd, met dezelfde regels als MySQL
   (verplichte velden, AUTO_INCREMENT, standaardwaarden, veldtypes, sleutels) en met Nederlandstalige foutmeldingen. */
var SQLENGINE = (function () {
  var SQL = null, DBS = null, TYPES = null, KEYS = null, TABLES = {};
  var NAMES = ['air_travel', 'zoo', 'film_center', 'music_library', 'course_center', 'digitech', 'rising_sun'];

  function init(sqlLib, dbs, types, erd) {
    SQL = sqlLib; DBS = dbs; TYPES = types; KEYS = erd; TABLES = {};
    NAMES.forEach(function (n) { Object.keys(types[n]).forEach(function (t) { (TABLES[t] = TABLES[t] || []).push(n); }); });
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
    var cc = function (l) { return l.some(function (x) { return x == null; }) ? null : l.map(String).join(''); };
    f('concat', function (a, b) { return cc([a, b]); });
    f('concat', function (a, b, c) { return cc([a, b, c]); });
    f('concat', function (a, b, c, d) { return cc([a, b, c, d]); });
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
        out += q === '`' ? '"' + buf + '"' : "'" + buf.replace(/'/g, "''") + "'"; continue;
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
    });
  }

  function dutchError(msg) {
    var m;
    if ((m = msg.match(/no such table: (.+)/))) {
      var t = m[1], g = t.match(/^geen_databank\.(.+)/), ni = t.match(/^niet_in_(\w+)\.(.+)/);
      if (g) return 'Er is geen databank gekozen voor de tabel "' + g[1] + '". Schrijf de databanknaam ervoor, bv. ' + (TABLES[g[1]] || ['zoo'])[0] + '.' + g[1] + '.';
      if (ni) return 'De tabel "' + ni[2] + '" bestaat niet in de databank ' + ni[1] + '.';
      if (t.indexOf('.') < 0) return 'De tabel "' + t + '" werd niet gevonden. Schrijf de databanknaam erbij, bv. air_travel.pilots.';
      return 'De tabel "' + t + '" bestaat niet. Controleer de schrijfwijze van de databank- en tabelnaam.';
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
      return Math.round(x * Math.pow(10, m[1])) / Math.pow(10, m[1]);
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

  function insert(db, s, cur, touched, next) {
    var rest = s.replace(/^insert\b\s*(into\b)?\s*/i, ''), t = rest.match(/^("?\w+"?)(?:\s*\.\s*("?\w+"?))?\s*/);
    if (!t || /^values?$/i.test(t[1])) throw E('Na INSERT INTO komt de naam van de tabel, bv. INSERT INTO air_travel.pilots.');
    var a = t[1].replace(/"/g, '').toLowerCase(), b = t[2] && t[2].replace(/"/g, '').toLowerCase(), dn = b ? a : cur, tn = b || a;
    if (!dn) throw E(NAMES.indexOf(tn) >= 0 ? 'Na de databanknaam ' + tn + ' ontbreekt nog een punt met de tabelnaam, bv. ' + tn + '.' + Object.keys(TYPES[tn])[0] + '.' : dutchError('no such table: geen_databank.' + tn));
    if (NAMES.indexOf(dn) < 0) throw E('De databank ' + dn + ' bestaat niet. Beschikbaar: ' + NAMES.join(', ') + '.');
    var def = TYPES[dn][tn]; if (!def) throw E('De tabel "' + tn + '" bestaat niet in de databank ' + dn + '. Wel: ' + Object.keys(TYPES[dn]).join(', ') + '.');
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

    var pk = (KEYS[dn].pk || {})[tn] || ['id'], rel = KEYS[dn].rel.filter(function (x) { return x[0] === tn; }), one = function (q, p) { var st = db.prepare(q); st.bind(p || []); st.step(); var v = st.get()[0]; st.free(); return v; };
    if (!(full in touched)) touched[full] = one('SELECT COALESCE(MAX(rowid),0) FROM ' + full);
    rows.forEach(function (row) {
      var missing = [], rec = def.map(function (c) {
        var k = cols.indexOf(c[0]), x = k < 0 ? { def: true } : row[k], v = x.def ? c[4] : x.v;
        if (c[3] && (v === null || v === 0)) return one('SELECT COALESCE(MAX("' + c[0] + '"),0)+1 FROM ' + full);
        if (v === null) {
          if (!c[2]) return null;
          if (x.def) { missing.push(c[0]); return null; }
          throw E(x.sub ? 'De subquery voor het veld ' + c[0] + ' vond geen enkel record, dus is het resultaat NULL. Dat mag niet, want dit veld is verplicht. Kijk de tekst bij WHERE na.' : 'Het veld ' + c[0] + ' is verplicht (NOT NULL). Je mag er dus geen NULL invullen.');
        }
        return coerce(v, c, x.sub);
      });
      if (missing.length) throw E((missing.length === 1 ? 'Het veld ' + missing[0] + ' is verplicht (NOT NULL) en heeft' : 'De velden ' + words(missing) + ' zijn verplicht (NOT NULL) en hebben') + ' geen standaardwaarde. Geef er dus een waarde voor op.');
      rel.forEach(function (f) {
        var v = rec[all.indexOf(f[1])]; if (v === null) return;
        if (!one('SELECT COUNT(*) FROM ' + dn + '."' + f[2] + '" WHERE "' + f[3] + '" = ?', [v])) throw E('De vreemde sleutel ' + f[1] + ' klopt niet: in de tabel ' + f[2] + ' bestaat geen record met ' + f[3] + ' = ' + v + '. Voeg eerst dat record toe, of gebruik een ' + f[3] + ' dat wel bestaat.');
      });
      var pv = pk.map(function (c) { return rec[all.indexOf(c)]; });
      if (one('SELECT COUNT(*) FROM ' + full + ' WHERE ' + pk.map(function (c) { return '"' + c + '" = ?'; }).join(' AND '), pv)) throw E('Er bestaat in ' + tn + ' al een record met ' + pk.map(function (c, k) { return c + ' = ' + pv[k]; }).join(' en ') + '. Een primaire sleutel mag maar één keer voorkomen.' + (def[all.indexOf(pk[0])][3] ? ' Laat het id weg of schrijf NULL: dan kiest de server zelf het volgende nummer.' : ''));
      db.run('INSERT INTO ' + full + ' VALUES (' + rec.map(function () { return '?'; }).join(',') + ')', rec);
    });
  }

  /* Voert sql uit op verse databanken; geeft {sets:[{columns,values}], changes:[{table,columns,old,rows}], error}.
     pre: opdrachten die er al stonden voor de leerling begint */
  function run(sql, pre) {
    var sets = [], db = null, touched = {}, changes = [], error = '', cur = null;
    function exec(stmts) {
      stmts.forEach(function (s, k) {
        var um = s.match(/^use\s+"?(\w+)"?$/i);
        if (um) { cur = um[1].toLowerCase(); if (NAMES.indexOf(cur) < 0) throw E('De databank ' + um[1] + ' bestaat niet. Beschikbaar: ' + NAMES.join(', ') + '.'); useDb(db, cur); return; }
        if (/^insert\b/i.test(s)) { insert(db, s, cur, touched, stmts[k + 1]); return; }
        if (/^(update|delete|drop|create|alter|truncate|replace)\b/i.test(s)) throw E('Op deze website oefen je enkel op INSERT en SELECT. ' + s.match(/^\w+/)[0].toUpperCase() + ' komt hier niet aan bod.');
        if (/^into\b/i.test(s)) throw E('Je query begint met INSERT INTO. Het woord INSERT ontbreekt.');
        if (/^values?\b/i.test(s)) throw E('VALUES kan niet alleen staan. Voor VALUES komt eerst INSERT INTO databank.tabel (velden).');
        if (k > 0 && /^(inner|left|right|join|on|where|group|order)\b/i.test(s)) throw E('Er staat te vroeg een puntkomma: net voor ' + s.match(/^\w+/)[0].toUpperCase() + '. De puntkomma komt pas helemaal op het einde van je query.');
        checkSubs(db, s);
        var st = db.prepare(s), cols = st.getColumnNames(), vals = [];
        while (st.step()) vals.push(st.get());
        st.free();
        if (cols.length) sets.push({ columns: cols.map(function (c) { return c.replace(/ \* 1\.0 \/ /g, '/'); }), values: vals });
      });
    }
    try {
      var stmts = prep(sql);
      if (!stmts.length) return { sets: [], changes: [], error: 'Er staat nog geen query in het vak (commentaarregels worden niet uitgevoerd).' };
      if (stmts.some(function (s) { return /___/.test(s); })) return { sets: [], changes: [], error: 'Er staan nog lege plaatsen (___) in je query. Vul ze allemaal in.' };
      db = fresh();
      if (pre) { exec(prep(pre)); touched = {}; sets = []; }
      exec(stmts);
    } catch (e) { error = e.nl ? e.message : dutchError(String(e.message || e)); }
    if (db) {
      Object.keys(touched).forEach(function (t) {
        var p = t.split('.'), columns = TYPES[p[0]][p[1]].map(function (c) { return c[0]; }), q = function (w) { var r = db.exec('SELECT * FROM ' + t + ' WHERE rowid ' + w + touched[t] + ' ORDER BY rowid'); return r[0] ? r[0].values : []; };
        var rows = q('>'); if (rows.length) changes.push({ table: t, columns: columns, old: q('<='), rows: rows });
      });
      db.close();
    }
    var res = { sets: sets, changes: changes }; if (error) res.error = error; return res;
  }

  function norm(v) {
    if (v == null) return null;
    if (typeof v === 'string' && v.trim() !== '' && /^-?\d+(\.\d+)?$/.test(v.trim())) v = Number(v);
    if (typeof v === 'number') return Math.round(v * 10000) / 10000;
    return String(v);
  }
  function rowKey(r) { return JSON.stringify(r.map(norm)); }

  /* Werd de gevraagde techniek gebruikt? */
  function needMsg(ex, sql) {
    var need = ex.need || {}, s = prep(sql).join(' ; ').replace(/'(?:[^']|'')*'/g, "''"), n = (s.match(/\(\s*select\b/gi) || []).length + (/values/i.test(s) ? 0 : (s.match(/\bselect\b/gi) || []).length);
    if (need.sub && n < need.sub) return n ? 'Je record klopt, maar hier zijn ' + need.sub + ' subqueries nodig. Zoek geen id\'s zelf op: laat de server dat doen.' : 'Je record klopt, maar je zocht het id zelf op. Gebruik een subquery: (SELECT id FROM ... WHERE ...).';
    var lists = (s.match(/\binsert\s+(into\s+)?[\w."]+\s*\(/gi) || []).length, ins = (s.match(/\binsert\b/gi) || []).length;
    if (need.cols && lists < ins) return 'Je record klopt, maar som hier ook de veldnamen op achter de tabelnaam.';
    if (need.nocols && lists) return 'Je record klopt, maar hier moet je de query zonder veldnamen schrijven.';
    return '';
  }

  function checkInsert(ex, sql) {
    var mine = run(sql, ex.pre), bad = function (m) { return { ok: false, msg: m, res: mine }; };
    if (mine.error) return bad(mine.error);
    if (!mine.changes.length) return bad('Je query voegde geen record toe. Gebruik INSERT INTO.');
    var note = '', i, k;
    if (ex.open) {
      var o = mine.changes.filter(function (c) { return c.table === ex.open.table; })[0];
      if (!o || mine.changes.length > 1) return bad('Voeg enkel een record toe aan de tabel ' + ex.open.table + '.');
      if (o.rows.length !== 1) return bad('Je voegde ' + o.rows.length + ' records toe. Er wordt er één gevraagd.');
      var obj = {}; o.columns.forEach(function (c, j) { obj[c] = o.rows[0][j]; });
      var m = ex.open.test(obj); if (m) return bad(m);
    } else {
      var want = run(ex.sol, ex.pre).changes, find = function (l, t) { return l.filter(function (c) { return c.table === t; })[0]; };
      for (i = 0; i < mine.changes.length; i++) if (!find(want, mine.changes[i].table)) return bad('Je voegde een record toe aan ' + mine.changes[i].table + ', maar dat wordt hier niet gevraagd. Lees goed in welke tabel het record moet komen.');
      for (i = 0; i < want.length; i++) {
        var w = want[i], g = find(mine.changes, w.table), p = w.table.split('.'), def = TYPES[p[0]][p[1]];
        if (!g) return bad('In de tabel ' + w.table + ' werd nog geen record toegevoegd. Dat is ook nodig.');
        if (g.rows.length !== w.rows.length) return bad('Je voegde ' + g.rows.length + (g.rows.length === 1 ? ' record' : ' records') + ' toe aan ' + w.table + ', maar er ' + (w.rows.length === 1 ? 'wordt er één' : 'worden er ' + w.rows.length) + ' gevraagd.');
        var cut = function (r) { return r.filter(function (v, j) { return !def[j][3]; }); }, key = function (r) { return rowKey(cut(r)); }, low = function (r) { return key(r).toLowerCase(); };
        var a = g.rows.map(low).sort().join('|'), b = w.rows.map(low).sort().join('|');
        if (a !== b) {
          var left = w.rows.filter(function (r) { return g.rows.map(low).indexOf(low(r)) < 0; }), my = g.rows.filter(function (r) { return w.rows.map(low).indexOf(low(r)) < 0; });
          var best = null; left.forEach(function (r) { my.forEach(function (q) { var d = def.filter(function (c, j) { return !c[3] && String(norm(r[j])).toLowerCase() !== String(norm(q[j])).toLowerCase(); }).map(function (c) { return c[0]; }); if (!best || d.length < best.length) best = d; }); });
          return bad('Je query werkt, maar het record klopt nog niet. Kijk ' + (best.length === 1 ? 'de waarde van het veld ' : 'de waarden van de velden ') + words(best) + ' na.');
        }
        if (g.rows.map(key).sort().join('|') !== w.rows.map(key).sort().join('|')) note = ' Let wel op de hoofdletters: neem de gegevens precies over.';
      }
    }
    k = needMsg(ex, sql); if (k) return bad(k);
    return { ok: true, msg: 'Correct! Je record staat in de databank.' + note, res: mine };
  }

  /* Vergelijkt de query van de leerling met de oplossing */
  function check(ex, sql) {
    if (/^\s*insert\b/i.test(ex.sol)) return checkInsert(ex, sql);
    var mine = run(sql, ex.pre);
    if (mine.error) return { ok: false, msg: mine.error, res: mine };
    if (mine.changes.length) return { ok: false, msg: 'Hier moet je enkel gegevens opvragen met SELECT, niets toevoegen.', res: mine };
    if (!mine.sets.length) return { ok: false, msg: 'Je query gaf geen resultatenset terug. Gebruik SELECT.', res: mine };
    var got = mine.sets[mine.sets.length - 1], want = run(ex.sol, ex.pre).sets.pop();
    if (got.columns.length !== want.columns.length)
      return { ok: false, msg: 'Je resultaat heeft ' + got.columns.length + ' veld(en), het beoogde resultaat heeft er ' + want.columns.length + '. Kijk goed welke velden gevraagd worden.', res: mine };
    if (got.values.length !== want.values.length)
      return { ok: false, msg: 'Je resultaat heeft ' + got.values.length + ' rij(en), het beoogde resultaat heeft er ' + want.values.length + '. Controleer je voorwaarde (WHERE).', res: mine };
    if (got.values.map(rowKey).sort().join('|') !== want.values.map(rowKey).sort().join('|'))
      return { ok: false, msg: 'De gegevens komen niet overeen met het beoogde resultaat. Kijk de velden en de voorwaarde na.', res: mine };
    return { ok: true, msg: 'Correct! Je resultaat komt exact overeen met het beoogde resultaat.', res: mine };
  }

  return { init: init, run: run, check: check, prep: prep, NAMES: NAMES };
})();
if (typeof module !== 'undefined') module.exports = SQLENGINE;

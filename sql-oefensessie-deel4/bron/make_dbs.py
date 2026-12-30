"""Maakt dbs.json (inhoud, overgenomen uit deel 3) en dbtypes.json (velden met datatype, verplicht, AI en standaardwaarde).
Gebruik: python3 make_dbs.py <map met de .sql-bestanden>"""
import re, json, sys, os
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
old = json.load(open(os.path.join(here, '../../sql-oefensessie-deel3/bron/dbs.json')))
NAMES = ['air_travel', 'zoo', 'film_center', 'music_library', 'course_center', 'digitech', 'rising_sun']
types = {}
for n in NAMES:
    v2 = next((p for p in (os.path.join(src, d, n + '.sql') for d in ('deel3', 'deel2')) if os.path.exists(p)), '')  # verbeterde versies uit deel 2 en 3 hebben voorrang
    s = open(v2 if os.path.exists(v2) else os.path.join(src, n + '.sql'), encoding='utf-8').read()
    ty = types[n] = {}
    for m in re.finditer(r'CREATE TABLE (?:IF NOT EXISTS )?`(\w+)` \((.*?)\n\)', s, re.S):
        t, cols = m.group(1), []
        for c, x, rest in re.findall(r'^\s*`(\w+)` (\w+(?:\([\d,]+\))?)([^\n]*)', m.group(2), re.M):
            ai = 'AUTO_INCREMENT' in rest or bool(re.search(r'ALTER TABLE `%s`\s+MODIFY `%s`[^;]*AUTO_INCREMENT' % (t, c), s))
            d = re.search(r"DEFAULT '?([^',\s]+)'?", rest)
            d = None if not d or d.group(1) == 'NULL' else float(d.group(1)) if '.' in d.group(1) else int(d.group(1))
            cols.append([c, x, 1 if 'NOT NULL' in rest else 0, 1 if ai else 0, d])
        ty[t] = cols
json.dump({n: old[n] for n in NAMES}, open(os.path.join(here, 'dbs.json'), 'w'), ensure_ascii=False)
json.dump(types, open(os.path.join(here, 'dbtypes.json'), 'w'), ensure_ascii=False)

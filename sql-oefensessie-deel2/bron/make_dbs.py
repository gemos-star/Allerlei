"""Zet de MySQL-dumps om naar SQLite-scripts: dbs.json (inhoud) en dbtypes.json (velden + datatypes).
Gebruik: python3 make_dbs.py <map met de .sql-bestanden>"""
import re, json, sys, os
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
D1 = os.path.join(here, '../../sql-oefensessie/bron/')
old, oldt = json.load(open(D1 + 'dbs.json')), json.load(open(D1 + 'dbtypes.json'))
dbs, types = {}, {}
def conv(name):
    s = open(os.path.join(src, name + '.sql'), encoding='utf-8').read()
    out, ty = [], {}
    for m in re.finditer(r'CREATE TABLE (?:IF NOT EXISTS )?`(\w+)` \((.*?)\n\)', s, re.S):
        t, cols = m.group(1), re.findall(r'^\s*`(\w+)` (\w+(?:\([\d,]+\))?)', m.group(2), re.M)
        ty[t] = [list(c) for c in cols]
        def st(x): return 'INTEGER' if 'int' in x else 'REAL' if re.match('double|decimal', x) else 'TEXT' if 'date' in x else 'TEXT COLLATE NOCASE'
        out.append('CREATE TABLE %s."%s" (%s);' % (name, t, ', '.join('"%s" %s' % (c, st(x)) for c, x in cols)))
    for m in re.finditer(r"INSERT INTO `(\w+)`((?:'(?:\\.|[^'\\])*'|[^';])*);", s):
        body = m.group(2).replace('`', '"').replace("\\'", "''")
        out.append('INSERT INTO %s."%s"%s;' % (name, m.group(1), body))
    dbs[name], types[name] = '\n'.join(out), ty
for n in ['music_library', 'air_travel', 'film_center', 'digitech']: conv(n)
# De cursus (p. 4-6) gebruikt het liedje Sonne zonder artist_id
a = "(17, 'Sonne', 10, 14)"; assert a in dbs['music_library']
dbs['music_library'] = dbs['music_library'].replace(a, "(17, 'Sonne', NULL, 14)")
assert 'MÃ¼ller' in dbs['air_travel']
dbs['air_travel'] = dbs['air_travel'].replace('MÃ¼ller', 'Müller')
# Voorbeeld uit de cursus (p. 2)
dbs['belgian_festivals'] = '''CREATE TABLE belgian_festivals."festivals" ("id" INTEGER, "name" TEXT COLLATE NOCASE, "location_id" INTEGER);
CREATE TABLE belgian_festivals."locations" ("id" INTEGER, "name" TEXT COLLATE NOCASE);
INSERT INTO belgian_festivals."festivals" VALUES (1,'Graspop Metal Meeting',3),(2,'Rock Werchter',5),(3,'Pukkelpop',1),(4,'Tomorrowland',4),(5,'Suikerrock',NULL),(6,'TW Classic',5),(7,'Dour',2);
INSERT INTO belgian_festivals."locations" VALUES (1,'Kiewit'),(2,'Dour'),(3,'Dessel'),(4,'Boom'),(5,'Werchter'),(6,'Leuven');'''
types['belgian_festivals'] = {'festivals': [['id', 'int(11)'], ['name', 'varchar(45)'], ['location_id', 'int(11)']], 'locations': [['id', 'int(11)'], ['name', 'varchar(45)']]}
for n in ['course_center', 'zoo', 'mobilenet', 'rising_sun']: dbs[n], types[n] = old[n], oldt[n]
# In course_center.sql is enrollments leeg; inschrijvingen overgenomen uit de resultatenset in de cursus (p. 19)
ENR = [(1,4),(1,5),(1,6),(2,1),(2,4),(2,5),(2,6),(3,4),(4,2),(4,4),(4,5),(5,1),(5,5),(8,1),(9,1),(9,6)]
assert 'INSERT INTO course_center."enrollments"' not in dbs['course_center']
dbs['course_center'] += '\nINSERT INTO course_center."enrollments" ("student_id", "course_id") VALUES ' + ','.join(map(str, ENR)) + ';'
json.dump(dbs, open(os.path.join(here, 'dbs.json'), 'w'), ensure_ascii=False)
json.dump(types, open(os.path.join(here, 'dbtypes.json'), 'w'), ensure_ascii=False)

# SQL-oefensessie 6BWE – deel 4 (data bijwerken en verwijderen)

Interactieve oefensessie bij hoofdstuk 9 van de cursus, "Data bijwerken en verwijderen".
Open `index.html` in een browser: alles (databanken, lessen, toets) zit in dit ene bestand.

- 14 lessen met uitleg per regel, ERD's, stap-voor-stap-animaties en uitvoerbare voorbeelden
- 85 oefeningen die automatisch nagekeken worden op de eindtoestand van de databank en, waar gevraagd, op de techniek
- eindtoets van 17 vragen op `rising_sun`; bij indienen wordt een PDF gedownload
- voortgang staat in de browser onder `sql6bwe.deel4.v1`, los van deel 1, 2 en 3

INSERT, UPDATE, DELETE, TRUNCATE, DROP en ALTER TABLE ... FOREIGN KEY worden uitgevoerd door `bron/engine.js`, met de regels
van MySQL/MariaDB in strict mode (veldtypes, verplichte velden, vreemde sleutels, ON DELETE CASCADE). SELECT loopt via sql.js.

`bron/` bevat de broncode:

- `python3 bron/build.py <pad>/node_modules` bouwt `index.html` (vooraf: `npm i sql.js@1.12.0 jspdf@2.5.1`)
- `python3 bron/make_dbs.py <map met .sql-bestanden>` maakt `dbs.json` en `dbtypes.json` opnieuw

# SQL-oefensessie 6BWE – deel 3 (data toevoegen met INSERT)

Interactieve oefensessie bij hoofdstuk 8 van de cursus, "Data toevoegen".
Open `index.html` in een browser: alles (databanken, lessen, toets) zit in dit ene bestand.

- 13 lessen met uitleg per regel, ERD's, tabelstructuren, een stap-voor-stap-animatie en uitvoerbare voorbeelden
- 63 oefeningen die automatisch nagekeken worden (het nieuwe record, en of er een subquery gebruikt werd)
- eindtoets van 14 vragen op `rising_sun`; bij indienen wordt een PDF gedownload
- voortgang staat in de browser onder `sql6bwe.deel3.v1`, los van deel 1 (`sql6bwe.v1`) en deel 2 (`sql6bwe.deel2.v1`)

INSERT wordt uitgevoerd door `bron/engine.js`, met de regels van MySQL in strict mode (NOT NULL, AUTO_INCREMENT,
standaardwaarden, veldtypes, sleutels, subquery met hoogstens één record). SELECT loopt via sql.js.

`bron/` bevat de broncode:

- `python3 bron/build.py <pad>/node_modules` bouwt `index.html` (vooraf: `npm i sql.js@1.12.0 jspdf@2.5.1`)
- `python3 bron/make_dbs.py <map met .sql-bestanden>` maakt `dbs.json` en `dbtypes.json` opnieuw

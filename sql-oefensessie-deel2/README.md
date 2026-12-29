# SQL-oefensessie 6BWE – deel 2 (joins en GROUP BY)

Interactieve oefensessie bij hoofdstuk 7 van de cursus, "Relationele data samenvoegen".
Open `index.html` in een browser: alles (databanken, lessen, toets) zit in dit ene bestand.

- 12 lessen met uitleg per regel, ERD's, een join-animatie en uitvoerbare voorbeelden
- 71 oefeningen die automatisch nagekeken worden (ook of de gevraagde techniek gebruikt werd)
- eindtoets van 17 vragen op `rising_sun`; bij indienen wordt een PDF gedownload
- voortgang staat in de browser onder `sql6bwe.deel2.v1`, los van deel 1 (`sql6bwe.v1`)

`bron/` bevat de broncode:

- `python3 bron/build.py <pad>/node_modules` bouwt `index.html` (vooraf: `npm i sql.js@1.12.0 jspdf@2.5.1`)
- `python3 bron/make_dbs.py <map met .sql-bestanden>` maakt `dbs.json` en `dbtypes.json` opnieuw

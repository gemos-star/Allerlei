/* Leerinhoud deel 2: volgt de cursus "SQL deel 2 – H7 Relationele data samenvoegen" */
var LESSONS = [
{
  id: 'verbanden', title: 'Gegevens in meerdere tabellen', chap: '7.1 – 7.2',
  goals: ['uitleggen waarom gegevens over meerdere tabellen verspreid zijn', 'in een ERD aflezen welke vreemde sleutel naar welke primaire sleutel verwijst'],
  theory: `
<p>In deel 1 haalde je gegevens uit <b>één</b> tabel. Een relationele databank bewaart haar gegevens meestal in <b>meerdere gerelateerde tabellen</b>. Met een <b>join</b> voeg je die gegevens samen in één resultatenset. Dat leer je in dit deel.</p>
<h3>Stap 1: bekijk het ERD</h3>
<p>De voorbeelden gebruiken de databank <code>music_library</code>, met liedjes, artiesten en genres:</p>
{{erd:music_library}}
<p>In het ERD lees je af dat de tabel <code>songs</code> deze velden heeft: <code>id</code>, <code>title</code>, <code>artist_id</code> en <code>genre_id</code>. De naam van de artiest staat er <b>niet</b> in. Er staat enkel een nummer.</p>
<table class="crud"><tr><th>PK</th><td><b>Primaire sleutel</b>: het veld dat elk record uniek herkenbaar maakt. Bv. <code>artists.id</code>.</td></tr>
<tr><th>FK</th><td><b>Vreemde sleutel</b> (foreign key): een veld dat verwijst naar de primaire sleutel van een andere tabel. Bv. <code>songs.artist_id</code> verwijst naar <code>artists.id</code>.</td></tr></table>
<h3>Stap 2: volg de sleutel met de hand</h3>
<p>Wie zingt <i>Hey Jude</i>? Zoek eerst het liedje op:</p>
{{ex:0}}
<p>Je ziet <code>artist_id = 19</code>. Zoek nu nummer 19 op in de tabel <code>artists</code>:</p>
{{ex:1}}
<p>Voor het genre doe je hetzelfde: <code>genre_id = 1</code>, en in <code>genres</code> is nummer 1 <i>Pop</i>.</p>
{{ex:2}}
<p>Je had dus <b>drie queries</b> nodig voor één liedje. Met een join doe je dit in één query, voor alle liedjes tegelijk.</p>
<h3>Waarom niet alles in één tabel?</h3>
<p>Queen heeft drie liedjes in deze databank. Stond de naam van de artiest bij elk liedje, dan moest je die drie keer typen en bij een tikfout drie keer verbeteren. Nu staat de naam één keer in <code>artists</code> en verwijzen de liedjes ernaar.</p>
<div class="tip"><b>Werk je ook in MySQL Workbench?</b> Importeer dan eerst de nieuwe databanken <code>air_travel</code> en <code>music_library</code>. Op deze website hoef je niets te importeren: alle databanken zitten er al in. Bekijk ze bij <a href="#databanken">Databanken en zandbak</a>.</div>`,
  examples: [
    { sql: "SELECT * FROM music_library.songs WHERE title = 'Hey Jude';" },
    { sql: 'SELECT * FROM music_library.artists WHERE id = 19;' },
    { sql: 'SELECT * FROM music_library.genres WHERE id = 1;' }
  ],
  ex: [
    { type: 'mc', q: 'Wat is een vreemde sleutel (foreign key)?', opts: ['Een veld dat elk record in de eigen tabel uniek maakt', 'Een veld dat verwijst naar de primaire sleutel van een andere tabel', 'Een veld dat altijd leeg is', 'Het wachtwoord van de databank'], a: 1, why: 'De vreemde sleutel legt het verband met een andere tabel.' },
    { type: 'mc', q: 'Kijk in het ERD hierboven: welk veld in songs verwijst naar de tabel genres?', opts: ['id', 'title', 'artist_id', 'genre_id'], a: 3, why: 'songs.genre_id verwijst naar genres.id.' },
    { type: 'mc', q: 'Eén artiest kan meerdere liedjes hebben. In welke tabel staat de vreemde sleutel?', opts: ['In de tabel aan de kant van "één" (artists)', 'In de tabel aan de kant van "meerdere" (songs)', 'In beide tabellen', 'In geen van beide'], a: 1, why: 'De vreemde sleutel staat altijd aan de kant van "meerdere": elk liedje onthoudt bij welke artiest het hoort.' },
    { type: 'sql', db: 'music_library', q: 'Zoek met de hand op welk <code>artist_id</code> bij <i>Waterloo</i> hoort. Toon alle gegevens van het liedje met de titel <code>Waterloo</code>.', sol: "SELECT * FROM music_library.songs WHERE title = 'Waterloo';", hint: "WHERE title = 'Waterloo'" },
    { type: 'sql', db: 'music_library', q: 'Je vond <code>artist_id = 3</code>. Toon nu enkel de naam van de artiest met dat id.', sol: 'SELECT name FROM music_library.artists WHERE id = 3;', hint: 'Zoek in de tabel artists op het veld id.' }
  ]
},
{
  id: 'innerjoin', title: 'INNER JOIN: het principe', chap: '7.3',
  goals: ['uitleggen welke rijen een INNER JOIN toont en welke wegvallen', 'voorspellen hoeveel rijen een INNER JOIN oplevert'],
  theory: `
<p>Een <b>inner join</b> voegt gerelateerde records van twee tabellen samen op basis van de vreemde en de primaire sleutel. Niet-gerelateerde records komen <b>niet</b> in de resultatenset.</p>
{{venn:inner}}
<h3>Voorbeeld: Belgische festivals</h3>
<p>De databank <code>belgian_festivals</code> bevat de tabel <code>festivals</code> (tabel A) en de tabel <code>locations</code> (tabel B).</p>
{{erd:belgian_festivals}}
<p>Twee records horen bij elkaar als <code>festivals.location_id</code> (vreemde sleutel) <b>dezelfde waarde</b> heeft als <code>locations.id</code> (primaire sleutel).</p>
<h3>Bekijk stap voor stap wat de databank doet</h3>
<p>Klik telkens op <b>Volgende stap</b>. Probeer eerst zelf te voorspellen wat er gebeurt.</p>
{{join:INNER}}
<div class="tip"><b>Wat viel er weg?</b><br><b>Suikerrock</b> heeft geen <code>location_id</code>. Je weet dus niet waar dit festival doorgaat. <b>Leuven</b> is aan geen enkel festival gekoppeld. Beide vallen weg bij een INNER JOIN.</div>
<div class="tip">👉 <b>INNER JOIN = toon alleen de rijen waarvoor er een match is in beide tabellen.</b></div>
<h3>Dezelfde join als query</h3>
<p>Voer uit en vergelijk met het resultaat van de stappen hierboven:</p>
{{ex:0}}`,
  examples: [
    { sql: 'SELECT festivals.name, locations.name\nFROM belgian_festivals.festivals\nINNER JOIN belgian_festivals.locations\nON festivals.location_id = locations.id;' }
  ],
  ex: [
    { type: 'mc', q: 'Waarom staat Suikerrock niet in het resultaat van de INNER JOIN?', opts: ['Omdat de naam te lang is', 'Omdat Suikerrock geen location_id heeft en dus nergens aan gekoppeld is', 'Omdat Suikerrock in Leuven doorgaat', 'Omdat een INNER JOIN enkel de eerste vier rijen toont'], a: 1, why: 'Zonder waarde in de vreemde sleutel is er geen match met locations.' },
    { type: 'mc', q: 'Rock Werchter en TW Classic hebben allebei location_id 5. Hoe vaak staat Werchter in de resultatenset?', opts: ['Nooit', 'Eén keer', 'Twee keer', 'Vijf keer'], a: 2, why: 'Elk festival met een match geeft een rij. Er zijn twee festivals in Werchter, dus Werchter staat er twee keer.' },
    { type: 'mc', q: 'Er komt een festival bij: Pukkelpop Winter, met location_id 1. Hoeveel rijen geeft de INNER JOIN dan?', opts: ['6', '7', '8', '9'], a: 1, why: 'Er waren 6 rijen. Het nieuwe festival heeft een match (Kiewit), dus 7 rijen.' },
    { type: 'sql', db: 'belgian_festivals', need: { join: 1 }, start: 'SELECT festivals.name, locations.name\nFROM belgian_festivals.festivals\nINNER JOIN belgian_festivals.locations\nON ___ = ___;', q: '<b>Vul aan.</b> Vervang elke <code>___</code> door de juiste sleutel, zodat elk festival met zijn locatie getoond wordt.', sol: 'SELECT festivals.name, locations.name\nFROM belgian_festivals.festivals\nINNER JOIN belgian_festivals.locations\nON festivals.location_id = locations.id;', hint: 'Links de vreemde sleutel van festivals, rechts de primaire sleutel van locations. Schrijf telkens tabelnaam.veldnaam.' },
    { type: 'sql', db: 'belgian_festivals', need: { join: 1 }, start: 'SELECT ___ , ___\nFROM belgian_festivals.festivals\nINNER JOIN belgian_festivals.locations\nON festivals.location_id = locations.id;', q: '<b>Vul aan.</b> Toon eerst de naam van de <b>locatie</b> en daarna de naam van het <b>festival</b>.', sol: 'SELECT locations.name, festivals.name\nFROM belgian_festivals.festivals\nINNER JOIN belgian_festivals.locations\nON festivals.location_id = locations.id;', hint: 'Beide velden heten name. Zet er dus de tabelnaam voor: locations.name' }
  ]
},
{
  id: 'innerjoin2', title: 'INNER JOIN zelf schrijven', chap: '7.3',
  goals: ['in vier stappen een INNER JOIN schrijven', 'velden met dezelfde naam uit elkaar houden met tabelnaam.veldnaam'],
  theory: `
<div class="syntax"><span class="lbl">Syntax: INNER JOIN</span><pre>SELECT tabelnaam_1.veldnaam, tabelnaam_2.veldnaam
FROM databasenaam.tabelnaam_1
INNER JOIN databasenaam.tabelnaam_2
ON tabelnaam_1.vreemde_sleutel = tabelnaam_2.primaire_sleutel;</pre></div>
<h3>In vier stappen naar je query</h3>
<p>Vraag: <i>toon de titel en de artiest van elk liedje.</i> Hou het ERD erbij:</p>
{{erd:music_library}}
{{anno:0}}
<p>Voer de query uit:</p>
{{ex:0}}
<div class="tip"><b>Merk op:</b> het liedje <i>Sonne</i> staat niet in de resultatenset. In de tabel <code>songs</code> is daar geen <code>artist_id</code> ingevuld. Er zijn 18 liedjes, maar je krijgt 17 rijen. (Zie je Sonne in MySQL Workbench wel staan? Dan is er in jouw versie van de databank wel een artiest ingevuld.)</div>
<h3>Tweede voorbeeld: liedjes en genres</h3>
<p>Beide velden krijgen hier een <b>veldalias</b> (zie deel 1), zodat de resultatenset duidelijk leesbaar is:</p>
{{ex:1}}
<div class="tip"><b>Merk op:</b> <i>Sonne</i> staat er nu wel bij, want er is wel een <code>genre_id</code> ingevuld.</div>
<h3>Twee dingen om te onthouden</h3>
<p><b>1. Zet de tabelnaam voor het veld.</b> Zowel <code>songs</code> als <code>genres</code> heeft een veld <code>id</code>. Zonder tabelnaam weet de databank niet welk veld je bedoelt. Voer uit en lees de foutmelding:</p>
{{ex:2}}
<p>Komt een veldnaam maar in één van de tabellen voor (zoals <code>title</code>), dan is de tabelnaam niet verplicht. Zet ze er voorlopig altijd bij: dan zit je nooit fout.</p>
<p><b>2. Je mag alles op één regel schrijven.</b> Over meerdere regels is het wel veel overzichtelijker. De puntkomma komt pas <b>helemaal op het einde</b>.</p>
<div class="tip">In de cursus heet deze databank soms <code>music_libary</code> (met een schrijffout). In het bestand dat je importeert heet ze <code>music_library</code>. Op deze website werken beide.</div>`,
  anno: [[
    ['SELECT songs.title, artists.name', '<b>Stap 1: welke velden wil ik zien?</b> De titel staat in songs, de naam van de artiest in artists. Zet de tabelnaam ervoor.'],
    ['FROM music_library.songs', '<b>Stap 2: in welke tabel begin ik?</b> Neem de tabel met de vreemde sleutel.'],
    ['INNER JOIN music_library.artists', '<b>Stap 3: welke tabel heb ik nog nodig?</b> Koppel die met INNER JOIN.'],
    ['ON songs.artist_id = artists.id;', '<b>Stap 4: hoe horen ze samen?</b> Volg de lijn in het ERD: vreemde sleutel = primaire sleutel.']
  ]],
  examples: [
    { sql: 'SELECT songs.title, artists.name\nFROM music_library.songs\nINNER JOIN music_library.artists\nON songs.artist_id = artists.id;' },
    { sql: 'SELECT songs.title AS song, genres.name AS genre\nFROM music_library.songs\nINNER JOIN music_library.genres\nON songs.genre_id = genres.id;' },
    { sql: 'SELECT id, title, name\nFROM music_library.songs\nINNER JOIN music_library.genres\nON songs.genre_id = genres.id;' }
  ],
  ex: [
    { type: 'mc', q: 'Je koppelt animals en species uit de databank zoo. Welke ON-regel is juist?', opts: ['ON animals.id = species.id', 'ON animals.species_id = species.id', 'ON animals.name = species.name', 'ON species_id'], a: 1, why: 'De vreemde sleutel animals.species_id verwijst naar de primaire sleutel species.id.' },
    { type: 'mc', q: 'Je krijgt de melding dat het veld "name" dubbelzinnig is (ambiguous). Wat doe je?', opts: ['Het veld name weglaten', 'De tabelnaam ervoor zetten, bv. artists.name', 'INNER JOIN vervangen door WHERE', 'Een puntkomma toevoegen'], a: 1, why: 'Het veld name bestaat in beide tabellen. Met de tabelnaam zeg je welk veld je bedoelt.' },
    { type: 'sql', db: 'mobilenet', need: { join: 1 }, start: 'SELECT smartphones.name, brands.name\nFROM mobilenet.smartphones\nINNER JOIN ___\nON ___ = ___;', q: '<b>Vul aan.</b> Toon de naam van elke smartphone en de naam van zijn merk. Klik op <b>mobilenet</b> om het ERD te bekijken: de vreemde sleutel heet hier niet brand_id!', sol: 'SELECT smartphones.name, brands.name\nFROM mobilenet.smartphones\nINNER JOIN mobilenet.brands\nON smartphones.brand = brands.id;', hint: 'De vreemde sleutel in smartphones heet gewoon brand.' },
    { type: 'sql', db: 'mobilenet', need: { join: 1 }, q: 'Toon de naam van elke smartphone en de naam van zijn besturingssysteem.', sol: 'SELECT smartphones.name, operating_systems.name\nFROM mobilenet.smartphones\nINNER JOIN mobilenet.operating_systems\nON smartphones.operating_system = operating_systems.id;', hint: 'Volg de lijn in het ERD van smartphones.operating_system naar operating_systems.id.' },
    { type: 'sql', db: 'film_center', need: { join: 1 }, q: 'Toon de titel, de rating en de naam van de originele taal van alle films.', sol: 'SELECT films.title, films.rating, languages.name\nFROM film_center.films\nINNER JOIN film_center.languages\nON films.original_language = languages.id;', hint: 'Tabellen: films en languages. De vreemde sleutel is films.original_language.' },
    { type: 'sql', db: 'air_travel', need: { join: 1 }, names: ['vertrek', 'piloot'], q: 'Toon het vertrektijdstip van elke vlucht en de achternaam van de piloot. Noem de velden <code>vertrek</code> en <code>piloot</code>.', sol: 'SELECT flights.departure AS vertrek, pilots.last_name AS piloot\nFROM air_travel.flights\nINNER JOIN air_travel.pilots\nON flights.pilot_id = pilots.id;', hint: 'flights.departure AS vertrek, pilots.last_name AS piloot' }
  ]
},
{
  id: 'filteren', title: 'INNER JOIN met WHERE en ORDER BY', chap: '7.3.1',
  goals: ['de resultaten van een join filteren, sorteren en tellen', 'alle onderdelen van een query in de juiste volgorde zetten'],
  theory: `
<p>Alles wat je in deel 1 leerde, werkt ook samen met een join. De onderdelen staan altijd in <b>deze volgorde</b>:</p>
{{anno:0}}
<p>Voer uit: alle rockliedjes, alfabetisch gesorteerd.</p>
{{ex:0}}
<div class="tip"><b>Zoek nooit zelf een id op.</b> Je zou <code>WHERE songs.genre_id = 2</code> kunnen schrijven. Maar dan moet je eerst weten dat Rock nummer 2 is. Met een join filter je gewoon op de <b>naam</b>: <code>WHERE genres.name = 'Rock'</code>. Zo blijft je query juist, ook als de nummers veranderen.</div>
<h3>Tellen met een join</h3>
<p>Ook functies zoals <code>COUNT()</code> en <code>AVG()</code> werken. Hoeveel liedjes heeft Queen in de databank?</p>
{{ex:1}}
<h3>Meerdere voorwaarden</h3>
<p>Combineer voorwaarden uit beide tabellen met <code>AND</code> en <code>OR</code>:</p>
{{ex:2}}`,
  anno: [[
    ['SELECT songs.title, genres.name', 'Welke velden wil ik zien?'],
    ['FROM music_library.songs', 'Eerste tabel'],
    ['INNER JOIN music_library.genres', 'Tweede tabel'],
    ['ON songs.genre_id = genres.id', 'Hoe horen de tabellen samen?'],
    ["WHERE genres.name = 'Rock'", 'Welke rijen hou ik over? Na ON.'],
    ['ORDER BY songs.title ASC;', 'In welke volgorde? Altijd als laatste.']
  ]],
  examples: [
    { sql: "SELECT songs.title, genres.name\nFROM music_library.songs\nINNER JOIN music_library.genres\nON songs.genre_id = genres.id\nWHERE genres.name = 'Rock'\nORDER BY songs.title ASC;" },
    { sql: "SELECT COUNT(*) AS aantal_liedjes\nFROM music_library.songs\nINNER JOIN music_library.artists\nON songs.artist_id = artists.id\nWHERE artists.name = 'Queen';" },
    { sql: "SELECT songs.title, artists.name\nFROM music_library.songs\nINNER JOIN music_library.artists\nON songs.artist_id = artists.id\nWHERE artists.name = 'Sabaton' OR songs.title LIKE 'W%';" }
  ],
  ex: [
    { type: 'mc', q: 'Welke volgorde is juist?', opts: ['SELECT, FROM, WHERE, INNER JOIN, ON, ORDER BY', 'SELECT, FROM, INNER JOIN, ON, WHERE, ORDER BY', 'SELECT, INNER JOIN, ON, FROM, ORDER BY, WHERE', 'FROM, SELECT, INNER JOIN, WHERE, ON, ORDER BY'], a: 1, why: 'Eerst koppel je de tabellen (JOIN ... ON), dan filter je (WHERE) en als laatste sorteer je (ORDER BY).' },
    { type: 'sql', db: 'mobilenet', need: { join: 1 }, q: 'Toon de naam en de prijs van alle smartphones van het merk <b>Samsung</b>. Zoek het id van Samsung niet zelf op.', sol: "SELECT smartphones.name, smartphones.price\nFROM mobilenet.smartphones\nINNER JOIN mobilenet.brands\nON smartphones.brand = brands.id\nWHERE brands.name = 'Samsung';", hint: "WHERE brands.name = 'Samsung'" },
    { type: 'sql', db: 'air_travel', need: { join: 1 }, ordered: [0], q: 'Een reisbureau zoekt grote groepen. Toon de reservatiedatum, de voornaam en de achternaam van de klant en het aantal personen van alle reservaties voor <b>meer dan 3 personen</b>. Sorteer op reservatiedatum, van oud naar recent.', sol: 'SELECT reservations.reservation_date, customers.first_name, customers.last_name, reservations.number_of_persons\nFROM air_travel.reservations\nINNER JOIN air_travel.customers\nON reservations.customer_id = customers.id\nWHERE reservations.number_of_persons > 3\nORDER BY reservations.reservation_date ASC;', hint: 'Tabellen: reservations en customers. Eerst WHERE ... > 3, dan ORDER BY.' },
    { type: 'sql', db: 'zoo', need: { join: 1 }, names: ['aantal_dieren'], q: 'Toon hoeveel dieren er in het parkgebied <b>Afrika</b> verblijven. Noem het veld <code>aantal_dieren</code>.', sol: "SELECT COUNT(*) AS aantal_dieren\nFROM zoo.animals\nINNER JOIN zoo.parkzones\nON animals.parkzone_id = parkzones.id\nWHERE parkzones.name = 'Afrika';", hint: 'SELECT COUNT(*) AS aantal_dieren, en filter op parkzones.name' },
    { type: 'sql', db: 'mobilenet', need: { join: 1 }, names: ['gemiddelde_prijs'], q: 'Toon de gemiddelde prijs van alle smartphones van <b>Apple</b>, afgerond tot 2 cijfers na de komma. Noem het veld <code>gemiddelde_prijs</code>.', sol: "SELECT ROUND(AVG(smartphones.price), 2) AS gemiddelde_prijs\nFROM mobilenet.smartphones\nINNER JOIN mobilenet.brands\nON smartphones.brand = brands.id\nWHERE brands.name = 'Apple';", hint: 'ROUND(AVG(smartphones.price), 2)' },
    { type: 'sql', db: 'music_library', need: { join: 1 }, ordered: [0], q: 'Toon de titel en de artiest van alle liedjes van <b>Scorpions</b> of <b>AC/DC</b>. Sorteer op titel, van A naar Z.', sol: "SELECT songs.title, artists.name\nFROM music_library.songs\nINNER JOIN music_library.artists\nON songs.artist_id = artists.id\nWHERE artists.name = 'Scorpions' OR artists.name = 'AC/DC'\nORDER BY songs.title ASC;", hint: "WHERE artists.name = 'Scorpions' OR artists.name = 'AC/DC'" }
  ]
},
{
  id: 'tabelalias', title: 'Werken met tabelaliassen', chap: '7.4',
  goals: ['tabelaliassen maken en gebruiken', 'een lange query korter en leesbaarder maken'],
  theory: `
<p>In een query met een join herhaal je de tabelnamen heel vaak. Een <b>tabelalias</b> is een korte bijnaam voor een tabel. Je kiest die zelf. Vaak neem je de <b>eerste letter</b> van de tabelnaam.</p>
<div class="syntax"><span class="lbl">Syntax: tabelaliassen</span><pre>SELECT tabelalias_1.veldnaam, tabelalias_2.veldnaam
FROM databasenaam.tabelnaam_1 AS tabelalias_1
INNER JOIN databasenaam.tabelnaam_2 AS tabelalias_2
ON tabelalias_1.vreemde_sleutel = tabelalias_2.primaire_sleutel;</pre></div>
<h3>Voor en na</h3>
<p>Zonder tabelaliassen:</p>
{{ex:0}}
<p>Met tabelaliassen. Het resultaat is hetzelfde:</p>
{{ex:1}}
<h3>Zo maak je ze</h3>
{{anno:0}}
<div class="tip"><b>Begin bij FROM.</b> Schrijf eerst de regels FROM en INNER JOIN met hun alias. Vul daarna pas de SELECT-regel in.</div>
<h3>Let op</h3>
<ul>
<li>Een alias mag binnen één query maar bij <b>één tabel</b> horen. Beginnen twee tabellen met dezelfde letter, neem dan bv. <code>c</code> en <code>cl</code>.</li>
<li>Heb je een alias gemaakt, dan <b>moet</b> je die overal gebruiken. De oude tabelnaam werkt niet meer in die query.</li>
<li>Verwar een <b>tabelalias</b> (na FROM of JOIN) niet met een <b>veldalias</b> (na SELECT). De veldalias zie je in de resultatenset, de tabelalias niet.</li>
</ul>
<p>Hier staat nog één keer de oude tabelnaam. Voer uit, lees de foutmelding en verbeter de query zelf:</p>
{{ex:2}}`,
  anno: [[
    ['SELECT s.title AS song, a.name AS artist', '<code>s</code> en <code>a</code> zijn de tabelaliassen. <code>song</code> en <code>artist</code> zijn veldaliassen.'],
    ['FROM music_library.songs AS s', 'songs heet vanaf nu <code>s</code>'],
    ['INNER JOIN music_library.artists AS a', 'artists heet vanaf nu <code>a</code>'],
    ['ON s.artist_id = a.id;', 'Ook hier gebruik je de aliassen']
  ]],
  examples: [
    { sql: 'SELECT songs.title AS song, artists.name AS artist\nFROM music_library.songs\nINNER JOIN music_library.artists\nON songs.artist_id = artists.id;' },
    { sql: 'SELECT s.title AS song, a.name AS artist\nFROM music_library.songs AS s\nINNER JOIN music_library.artists AS a\nON s.artist_id = a.id;' },
    { sql: 'SELECT s.title, artists.name\nFROM music_library.songs AS s\nINNER JOIN music_library.artists AS a\nON s.artist_id = a.id;' }
  ],
  ex: [
    { type: 'mc', q: 'Waar maak je een tabelalias aan?', opts: ['Achter de veldnaam bij SELECT', 'Achter de tabelnaam bij FROM en JOIN', 'Achter ON', 'Helemaal onderaan de query'], a: 1, why: 'FROM databasenaam.tabelnaam AS alias. Achter een veld bij SELECT maak je een veldalias.' },
    { type: 'mc', q: 'Je schrijft FROM zoo.animals AS a INNER JOIN zoo.species AS s. Welke ON-regel is juist?', opts: ['ON animals.species_id = species.id', 'ON a.species_id = s.id', 'ON s.species_id = a.id', 'ON a.id = s.id'], a: 1, why: 'Je gebruikt de aliassen, en de vreemde sleutel species_id staat in animals (a).' },
    { type: 'sql', db: 'mobilenet', need: { join: 1, alias: true }, start: 'SELECT smartphones.name, brands.name\nFROM mobilenet.smartphones\nINNER JOIN mobilenet.brands\nON smartphones.brand = brands.id;', q: '<b>Herschrijf</b> deze query met tabelaliassen. Het resultaat blijft hetzelfde.', sol: 'SELECT s.name, b.name\nFROM mobilenet.smartphones AS s\nINNER JOIN mobilenet.brands AS b\nON s.brand = b.id;', hint: 'Begin bij FROM: mobilenet.smartphones AS s. Vervang daarna overal smartphones door s.' },
    { type: 'sql', db: 'film_center', need: { join: 1, alias: true }, start: 'SELECT f.title, l.name\nFROM film_center.films AS f\nINNER JOIN film_center.languages AS l\nON films.original_language = l.id\nWHERE languages.name = \'Engels\';', q: '<b>Zoek de fouten.</b> Deze query moet alle Engelstalige films tonen, maar er staan twee fouten in. Verbeter ze.', sol: "SELECT f.title, l.name\nFROM film_center.films AS f\nINNER JOIN film_center.languages AS l\nON f.original_language = l.id\nWHERE l.name = 'Engels';", hint: 'Wie een alias maakt, moet die overal gebruiken. Kijk naar ON en WHERE.' },
    { type: 'sql', db: 'air_travel', need: { join: 1, alias: true }, ordered: [0], q: 'Toon het id van elke reservatie met de voornaam en de achternaam van de klant. Gebruik tabelaliassen en sorteer oplopend op het id van de reservatie.', sol: 'SELECT r.id, c.first_name, c.last_name\nFROM air_travel.reservations AS r\nINNER JOIN air_travel.customers AS c\nON r.customer_id = c.id\nORDER BY r.id ASC;', hint: 'FROM air_travel.reservations AS r INNER JOIN air_travel.customers AS c' },
    { type: 'sql', db: 'film_center', need: { join: 1, alias: true }, names: ['film', 'startdatum'], q: 'Toon voor elk contract (<code>employment_contracts</code>) de titel van de film en de startdatum. Gebruik tabelaliassen en noem de velden <code>film</code> en <code>startdatum</code>.', sol: 'SELECT f.title AS film, e.start_date AS startdatum\nFROM film_center.employment_contracts AS e\nINNER JOIN film_center.films AS f\nON e.film = f.id;', hint: 'De vreemde sleutel in employment_contracts heet film.' }
  ]
},
{
  id: 'leftjoin', title: 'LEFT JOIN', chap: '7.5',
  goals: ['uitleggen wat een LEFT JOIN extra toont tegenover een INNER JOIN', 'een LEFT JOIN schrijven en NULL in het resultaat verklaren'],
  theory: `
<p>Een INNER JOIN laat records zonder match weg. Soms wil je die net <b>wel</b> zien: ook artiesten zonder liedje, ook klanten zonder bestelling. Daarvoor bestaan de <b>left join</b> en de <b>right join</b>. We beginnen met de left join.</p>
{{venn:left}}
<p>Een <b>left join</b> toont alle gerelateerde gegevens <b>én alle niet-gerelateerde gegevens uit tabel A</b>.</p>
<h3>Bekijk stap voor stap wat er verandert</h3>
<p>Let op wat er nu met <b>Suikerrock</b> gebeurt:</p>
{{join:LEFT}}
<div class="tip"><b>NULL</b> betekent: hier is geen waarde. De databank vult NULL in omdat ze voor Suikerrock geen locatie vindt.</div>
<div class="syntax"><span class="lbl">Syntax: LEFT JOIN</span><pre>SELECT tabelalias_1.veldnaam, tabelalias_2.veldnaam
FROM databasenaam.tabelnaam AS tabelalias_1
LEFT JOIN databasenaam.tabelnaam AS tabelalias_2
ON tabelalias_1.vreemde_sleutel = tabelalias_2.primaire_sleutel;</pre><p>Alle data uit tabel A wordt getoond en enkel de gerelateerde data uit tabel B.</p></div>
<h3>Welke tabel is tabel A?</h3>
<p>Tabel A (links) is de <b>eerste</b> tabel: die na <code>FROM</code>. Tabel B is de tabel na <code>LEFT JOIN</code>.</p>
<p>Voorbeeld: toon alle artiesten met hun liedjes, <b>ook de artiesten zonder liedje</b>. Je wil alle artiesten zien, dus <code>artists</code> komt eerst:</p>
{{ex:0}}
<p>Artiesten zonder liedje, zoals Adele en Falco, krijgen NULL bij <code>song</code>. Het liedje <i>Sonne</i> zie je niet: dat heeft geen artiest en staat in tabel B.</p>
<div class="tip"><b>Hoe herken je dit in een opgave?</b> Zoek naar woorden zoals "<b>ook</b> de ... zonder ..." of "<b>alle</b> ..., ook als er geen ... is". De tabel waarvan je alles wil zien, zet je bij een LEFT JOIN achter FROM.</div>
<div class="tip"><b>De volgorde bij ON maakt niet uit.</b> <code>ON s.artist_id = a.id</code> en <code>ON a.id = s.artist_id</code> doen hetzelfde. De volgorde van de tabellen bij FROM en LEFT JOIN maakt wel uit.</div>`,
  examples: [
    { sql: 'SELECT s.title AS song, a.name AS artist\nFROM music_library.artists AS a\nLEFT JOIN music_library.songs AS s\nON s.artist_id = a.id;' }
  ],
  ex: [
    { type: 'mc', q: 'Wat toont een LEFT JOIN?', opts: ['Enkel de rijen met een match in beide tabellen', 'Alle rijen uit tabel A, en uit tabel B enkel wat erbij hoort', 'Alle rijen uit tabel B, en uit tabel A enkel wat erbij hoort', 'Enkel de rijen zonder match'], a: 1, why: 'Links = tabel A = de tabel na FROM. Daarvan zie je alles.' },
    { type: 'mc', q: 'In het resultaat staat bij Adele NULL in de kolom song. Wat betekent dat?', opts: ['Het liedje heet "NULL"', 'Er is een fout in de query', 'Adele heeft geen gekoppeld liedje in de databank', 'Adele heeft 0 euro verdiend'], a: 2, why: 'NULL = geen waarde. Er is geen enkel record in songs met het id van Adele.' },
    { type: 'sql', db: 'mobilenet', need: { join: 1, outer: true }, start: 'SELECT b.name, s.name\nFROM ___ AS b\nLEFT JOIN ___ AS s\nON s.brand = b.id;', q: '<b>Vul aan.</b> Toon alle merken en de naam van hun smartphones. <b>Ook de merken zonder smartphone</b> moeten getoond worden.', sol: 'SELECT b.name, s.name\nFROM mobilenet.brands AS b\nLEFT JOIN mobilenet.smartphones AS s\nON s.brand = b.id;', hint: 'Van welke tabel wil je alles zien? Die komt achter FROM.' },
    { type: 'sql', db: 'course_center', need: { join: 1, outer: true }, q: 'Toon de voornaam en de achternaam van alle cursisten met het <code>course_id</code> van hun inschrijvingen (tabel <code>enrollments</code>). <b>Ook cursisten zonder inschrijving</b> moeten getoond worden.', sol: 'SELECT s.first_name, s.last_name, e.course_id\nFROM course_center.students AS s\nLEFT JOIN course_center.enrollments AS e\nON e.student_id = s.student_id;', hint: 'FROM course_center.students AS s LEFT JOIN course_center.enrollments AS e. De sleutel heet in beide tabellen student_id.' },
    { type: 'sql', db: 'air_travel', need: { join: 1, outer: true }, ordered: [0], q: 'Toon de achternaam van alle piloten en het id van hun vluchten. <b>Ook piloten die geen vlucht hebben</b> moeten getoond worden. Sorteer op achternaam, van A naar Z.', sol: 'SELECT p.last_name, f.id\nFROM air_travel.pilots AS p\nLEFT JOIN air_travel.flights AS f\nON f.pilot_id = p.id\nORDER BY p.last_name ASC;', hint: 'Je wil alle piloten zien, dus pilots komt achter FROM.' },
    { type: 'sql', db: 'film_center', need: { join: 1, outer: true }, q: 'Toon de naam van alle rollen (<code>roles</code>) en de startdatum van de contracten met die rol. <b>Ook rollen die nooit gebruikt werden</b> moeten getoond worden.', sol: 'SELECT r.name, e.start_date\nFROM film_center.roles AS r\nLEFT JOIN film_center.employment_contracts AS e\nON e.role = r.id;', hint: 'De vreemde sleutel in employment_contracts heet role.' }
  ]
},
{
  id: 'rightjoin', title: 'RIGHT JOIN', chap: '7.5',
  goals: ['een RIGHT JOIN schrijven', 'een LEFT JOIN omvormen tot een RIGHT JOIN met hetzelfde resultaat'],
  theory: `
<p>Een <b>right join</b> doet hetzelfde als een left join, maar dan voor de andere tabel. Je ziet alle gerelateerde gegevens <b>én alle niet-gerelateerde gegevens uit tabel B</b>.</p>
{{venn:right}}
<h3>Vergelijk de drie joins</h3>
<p>Kies telkens een andere join en ga door de stappen. Let op <b>Suikerrock</b> en <b>Leuven</b>:</p>
{{join:RIGHT}}
<div class="syntax"><span class="lbl">Syntax: RIGHT JOIN</span><pre>SELECT tabelalias_1.veldnaam, tabelalias_2.veldnaam
FROM databasenaam.tabelnaam AS tabelalias_1
RIGHT JOIN databasenaam.tabelnaam AS tabelalias_2
ON tabelalias_1.vreemde_sleutel = tabelalias_2.primaire_sleutel;</pre><p>Alle data uit tabel B wordt getoond en enkel de gerelateerde data uit tabel A.</p></div>
<p>Voorbeeld: alle genres met hun liedjes, ook genres zonder liedje. <code>genres</code> is hier de <b>tweede</b> tabel, dus gebruik je RIGHT JOIN:</p>
{{ex:0}}
<h3>LEFT en RIGHT met hetzelfde resultaat</h3>
<p>Wissel je de twee tabellen van plaats, dan kan je ook LEFT JOIN gebruiken. Deze query geeft exact dezelfde gegevens als de vorige:</p>
{{ex:1}}
<table class="crud"><tr><th>LEFT JOIN</th><td>alles van de <b>eerste</b> tabel (na FROM)</td></tr><tr><th>RIGHT JOIN</th><td>alles van de <b>tweede</b> tabel (na RIGHT JOIN)</td></tr><tr><th>INNER JOIN</th><td>enkel wat in <b>beide</b> tabellen een match heeft</td></tr></table>
<div class="tip"><code>FROM genres LEFT JOIN songs</code> = <code>FROM songs RIGHT JOIN genres</code>. In beide gevallen zie je alle genres.</div>`,
  examples: [
    { sql: 'SELECT s.title AS song, g.name AS genre\nFROM music_library.songs AS s\nRIGHT JOIN music_library.genres AS g\nON s.genre_id = g.id;' },
    { sql: 'SELECT s.title AS song, g.name AS genre\nFROM music_library.genres AS g\nLEFT JOIN music_library.songs AS s\nON s.genre_id = g.id;' }
  ],
  ex: [
    { type: 'mc', q: 'FROM zoo.animals AS a RIGHT JOIN zoo.species AS s: van welke tabel zie je alle records?', opts: ['animals', 'species', 'Van beide', 'Van geen van beide'], a: 1, why: 'RIGHT = de tweede tabel, hier species.' },
    { type: 'mc', q: 'Welke join geeft hetzelfde resultaat als FROM songs AS s LEFT JOIN artists AS a?', opts: ['FROM songs AS s RIGHT JOIN artists AS a', 'FROM artists AS a RIGHT JOIN songs AS s', 'FROM artists AS a LEFT JOIN songs AS s', 'FROM artists AS a INNER JOIN songs AS s'], a: 1, why: 'Je wisselt de tabellen van plaats én LEFT wordt RIGHT. In beide gevallen zie je alle liedjes.' },
    { type: 'sql', db: 'mobilenet', need: { join: 1, right: true }, start: 'SELECT o.name, s.name\nFROM mobilenet.operating_systems AS o\nLEFT JOIN mobilenet.smartphones AS s\nON s.operating_system = o.id;', q: '<b>Herschrijf</b> deze LEFT JOIN als een <b>RIGHT JOIN</b> met hetzelfde resultaat.', sol: 'SELECT o.name, s.name\nFROM mobilenet.smartphones AS s\nRIGHT JOIN mobilenet.operating_systems AS o\nON s.operating_system = o.id;', hint: 'Wissel de tabellen achter FROM en JOIN. SELECT en ON blijven gelijk.' },
    { type: 'sql', db: 'air_travel', need: { join: 1, right: true }, q: 'Toon de naam van de luchthavens en de naam van het land. <b>Ook landen zonder luchthaven</b> moeten getoond worden. Gebruik een <b>RIGHT JOIN</b>.', sol: 'SELECT a.name, c.name\nFROM air_travel.airports AS a\nRIGHT JOIN air_travel.countries AS c\nON a.country_id = c.id;', hint: 'Je wil alle landen zien. Bij een RIGHT JOIN komt countries dus als tweede tabel.' },
    { type: 'sql', db: 'music_library', need: { join: 1, outer: true }, q: 'Toon de titel van <b>alle liedjes, ook liedjes zonder artiest</b>, met de naam van de artiest. Kies zelf tussen LEFT en RIGHT JOIN.', sol: 'SELECT s.title, a.name\nFROM music_library.songs AS s\nLEFT JOIN music_library.artists AS a\nON s.artist_id = a.id;', hint: 'Controleer of Sonne in je resultaat staat, met NULL als artiest.' },
    { type: 'sql', db: 'digitech', need: { join: 1, outer: true }, ordered: [0], q: 'Toon de naam van alle rollen in het bedrijf en het <code>employee_id</code> van wie die rol heeft (tabel <code>employee_roles</code>). <b>Ook rollen die niemand heeft</b> moeten getoond worden. Sorteer op de naam van de rol, van A naar Z.', sol: 'SELECT r.name, e.employee_id\nFROM digitech.employee_roles AS e\nRIGHT JOIN digitech.roles AS r\nON e.role_id = r.id\nORDER BY r.name ASC;', hint: 'De tabellen zijn roles en employee_roles. Van roles wil je alles zien.' }
  ]
},
{
  id: 'meervoudig', title: 'Meervoudige joins', chap: '7.6',
  goals: ['gegevens uit drie of meer tabellen samenvoegen', 'voor elke extra tabel de juiste ON-regel vinden'],
  theory: `
<p>Heb je gegevens uit <b>meer dan twee tabellen</b> nodig? Voeg dan voor elke extra tabel een <b>bijkomende JOIN met zijn eigen ON</b> toe.</p>
<div class="syntax"><span class="lbl">Syntax: meervoudige join</span><pre>SELECT tabelalias_1.veldnaam, tabelalias_2.veldnaam, tabelalias_3.veldnaam
FROM databasenaam.tabelnaam_1 AS tabelalias_1
INNER JOIN databasenaam.tabelnaam_2 AS tabelalias_2
ON tabelalias_1.vreemde_sleutel = tabelalias_2.primaire_sleutel
INNER JOIN databasenaam.tabelnaam_3 AS tabelalias_3
ON tabelalias_1.vreemde_sleutel = tabelalias_3.primaire_sleutel;</pre><p>Zet de puntkomma pas achter de allerlaatste regel.</p></div>
<h3>Stap voor stap opbouwen</h3>
<p>Vraag: <i>toon van elk liedje de titel, de artiest en het genre.</i></p>
{{erd:music_library}}
<p><b>Stap 1.</b> Begin met twee tabellen en test of dat werkt:</p>
{{ex:0}}
<p><b>Stap 2.</b> Voeg de derde tabel toe. Haal de puntkomma weg, zet er een nieuwe INNER JOIN en ON onder en voeg het veld toe bij SELECT:</p>
{{ex:1}}
{{anno:0}}
<div class="tip"><b>Werk altijd zo.</b> Voeg één join toe, voer uit, controleer, en ga pas dan verder. Zo weet je meteen waar een fout zit.</div>
<div class="tip"><b>Vuistregel:</b> voor <b>3 tabellen</b> heb je <b>2 joins</b> nodig, voor 4 tabellen 3 joins. Heb je dezelfde tabel twee keer nodig, geef ze dan bij elke join een andere alias.</div>`,
  anno: [[
    ['SELECT s.title AS song, a.name AS artist, g.name AS genre', 'Velden uit drie tabellen'],
    ['FROM music_library.songs AS s', 'songs heeft beide vreemde sleutels. Daar begin je dus best.'],
    ['INNER JOIN music_library.artists AS a', 'Tweede tabel ...'],
    ['ON s.artist_id = a.id', '... met zijn eigen ON'],
    ['INNER JOIN music_library.genres AS g', 'Derde tabel ...'],
    ['ON s.genre_id = g.id;', '... met zijn eigen ON']
  ]],
  examples: [
    { sql: 'SELECT s.title AS song, a.name AS artist\nFROM music_library.songs AS s\nINNER JOIN music_library.artists AS a\nON s.artist_id = a.id;' },
    { sql: 'SELECT s.title AS song, a.name AS artist, g.name AS genre\nFROM music_library.songs AS s\nINNER JOIN music_library.artists AS a\nON s.artist_id = a.id\nINNER JOIN music_library.genres AS g\nON s.genre_id = g.id;' }
  ],
  ex: [
    { type: 'mc', q: 'Je hebt gegevens uit 4 tabellen nodig. Hoeveel joins schrijf je?', opts: ['1', '2', '3', '4'], a: 2, why: 'De eerste tabel staat achter FROM. Voor elk van de 3 andere tabellen schrijf je een JOIN met een ON.' },
    { type: 'sql', db: 'mobilenet', need: { join: 2 }, start: 'SELECT s.name, b.name, o.name\nFROM mobilenet.smartphones AS s\nINNER JOIN mobilenet.brands AS b\nON s.brand = b.id\nINNER JOIN ___\nON ___ = ___;', q: '<b>Vul aan.</b> Toon van elke smartphone de naam, het merk en het besturingssysteem.', sol: 'SELECT s.name, b.name, o.name\nFROM mobilenet.smartphones AS s\nINNER JOIN mobilenet.brands AS b\nON s.brand = b.id\nINNER JOIN mobilenet.operating_systems AS o\nON s.operating_system = o.id;', hint: 'De derde tabel is mobilenet.operating_systems AS o.' },
    { type: 'sql', db: 'air_travel', need: { join: 2 }, q: 'Toon van elke reservatie het id, de achternaam van de klant en de naam van de klasse.', sol: 'SELECT r.id, c.last_name, cl.name\nFROM air_travel.reservations AS r\nINNER JOIN air_travel.customers AS c\nON r.customer_id = c.id\nINNER JOIN air_travel.classes AS cl\nON r.class_id = cl.id;', hint: 'Begin bij reservations: daar staan customer_id en class_id. Kies twee verschillende aliassen voor customers en classes.' },
    { type: 'sql', db: 'air_travel', need: { join: 2 }, names: ['vlucht', 'piloot', 'vertrekt_in'], q: 'Toon van elke vlucht het id, de achternaam van de piloot en de naam van de luchthaven waar de vlucht vertrekt. Noem de velden <code>vlucht</code>, <code>piloot</code> en <code>vertrekt_in</code>.', sol: 'SELECT f.id AS vlucht, p.last_name AS piloot, a.name AS vertrekt_in\nFROM air_travel.flights AS f\nINNER JOIN air_travel.pilots AS p\nON f.pilot_id = p.id\nINNER JOIN air_travel.airports AS a\nON f.departure_location = a.id;', hint: 'flights.departure_location verwijst naar airports.id.' },
    { type: 'sql', db: 'mobilenet', need: { join: 2 }, ordered: [2], q: 'Toon de naam, het besturingssysteem en de prijs van alle smartphones van <b>Apple</b>, van goedkoop naar duur.', sol: "SELECT s.name, o.name, s.price\nFROM mobilenet.smartphones AS s\nINNER JOIN mobilenet.brands AS b\nON s.brand = b.id\nINNER JOIN mobilenet.operating_systems AS o\nON s.operating_system = o.id\nWHERE b.name = 'Apple'\nORDER BY s.price ASC;", hint: 'Je hebt brands nodig om te filteren, ook al toon je het merk niet.' }
  ]
},
{
  id: 'tussentabel', title: 'Joins via een tussentabel', chap: '7.6',
  goals: ['een veel-op-veelrelatie met een tussentabel herkennen', 'twee tabellen samenvoegen via hun tussentabel'],
  theory: `
<p>Een cursist volgt meerdere cursussen, en een cursus heeft meerdere cursisten. Dat is een <b>veel-op-veelrelatie</b>. Die kan je niet met één vreemde sleutel bewaren. Daarom zit er een <b>tussentabel</b> tussen.</p>
{{erd:course_center}}
<p>In <code>enrollments</code> staat per inschrijving één record: <i>deze cursist volgt deze cursus</i>. Kijk zelf:</p>
{{ex:0}}
<p>Je ziet enkel nummers. Om de namen te tonen, loop je van <code>students</code> via <code>enrollments</code> naar <code>courses</code>:</p>
<div class="path"><span>students</span><i>student_id</i><span class="mid">enrollments</span><i>course_id</i><span>courses</span></div>
<h3>De query, regel per regel</h3>
{{anno:0}}
{{ex:1}}
<div class="tip"><b>Merk op:</b> <code>students</code> en <code>courses</code> hebben geen rechtstreeks verband. Je kan ze dus nooit met één join koppelen. Je hebt de tussentabel nodig, ook als je er geen veld uit toont.</div>
<div class="tip"><b>Phedra en Jeroen</b> staan niet in het resultaat: zij zijn nergens ingeschreven. Wil je hen toch zien, gebruik dan <b>twee keer</b> een LEFT JOIN.</div>
{{ex:2}}`,
  anno: [[
    ['SELECT s.first_name, s.last_name, c.course_name AS course', 'Velden uit de twee buitenste tabellen'],
    ['FROM course_center.students AS s', 'Begin bij de cursisten'],
    ['INNER JOIN course_center.enrollments AS e', '<b>Eerst</b> naar de tussentabel'],
    ['ON e.student_id = s.student_id', 'De inschrijving hoort bij deze cursist'],
    ['INNER JOIN course_center.courses AS c', '<b>Dan</b> van de tussentabel naar de cursussen'],
    ['ON e.course_id = c.course_id;', 'De inschrijving hoort bij deze cursus']
  ]],
  examples: [
    { sql: 'SELECT student_id, course_id FROM course_center.enrollments;' },
    { sql: 'SELECT s.first_name, s.last_name, c.course_name AS course\nFROM course_center.students AS s\nINNER JOIN course_center.enrollments AS e\nON e.student_id = s.student_id\nINNER JOIN course_center.courses AS c\nON e.course_id = c.course_id;' },
    { sql: 'SELECT s.first_name, s.last_name, c.course_name AS course\nFROM course_center.students AS s\nLEFT JOIN course_center.enrollments AS e\nON e.student_id = s.student_id\nLEFT JOIN course_center.courses AS c\nON e.course_id = c.course_id;' }
  ],
  ex: [
    { type: 'mc', q: 'Welke tabel is de tussentabel in de databank digitech? Klik eventueel bij een oefening hieronder op digitech om het ERD te zien.', opts: ['employees', 'employee_roles', 'roles', 'Er is geen tussentabel'], a: 1, why: 'employee_roles koppelt employee_id aan role_id.' },
    { type: 'mc', q: 'Waarom is er een tussentabel nodig tussen students en courses?', opts: ['Omdat een cursist meerdere cursussen volgt én een cursus meerdere cursisten heeft', 'Omdat er te veel cursisten zijn', 'Omdat SQL maar één tabel per query toelaat', 'Omdat cursussen geen primaire sleutel hebben'], a: 0, why: 'Dat is een veel-op-veelrelatie. Elke combinatie krijgt één record in de tussentabel.' },
    { type: 'sql', db: 'course_center', need: { join: 2 }, start: "SELECT s.first_name, s.last_name\nFROM course_center.students AS s\nINNER JOIN ___ AS e\nON ___ = ___\nINNER JOIN course_center.courses AS c\nON ___ = ___\nWHERE c.course_name = 'databasebeheer';", q: '<b>Vul aan.</b> Toon de voornaam en de achternaam van alle cursisten die de cursus <i>databasebeheer</i> volgen.', sol: "SELECT s.first_name, s.last_name\nFROM course_center.students AS s\nINNER JOIN course_center.enrollments AS e\nON e.student_id = s.student_id\nINNER JOIN course_center.courses AS c\nON e.course_id = c.course_id\nWHERE c.course_name = 'databasebeheer';", hint: 'Eerst naar de tussentabel met student_id, dan verder met course_id.' },
    { type: 'sql', db: 'course_center', need: { join: 2 }, q: 'Toon de naam en de beschrijving van alle cursussen die <b>Margot</b> volgt.', sol: "SELECT c.course_name, c.description\nFROM course_center.students AS s\nINNER JOIN course_center.enrollments AS e\nON e.student_id = s.student_id\nINNER JOIN course_center.courses AS c\nON e.course_id = c.course_id\nWHERE s.first_name = 'Margot';", hint: "Dezelfde joins als in het voorbeeld, met WHERE s.first_name = 'Margot'" },
    { type: 'sql', db: 'digitech', need: { join: 2 }, ordered: [1], q: 'Toon de voornaam, het maandloon en de rol van alle werknemers die <b>meer dan 2100 euro</b> verdienen. Sorteer op maandloon, van hoog naar laag.', sol: 'SELECT e.first_name, e.monthly_wages, r.name\nFROM digitech.employees AS e\nINNER JOIN digitech.employee_roles AS er\nON er.employee_id = e.id\nINNER JOIN digitech.roles AS r\nON er.role_id = r.id\nWHERE e.monthly_wages > 2100\nORDER BY e.monthly_wages DESC;', hint: 'Loop van employees via employee_roles naar roles.' },
    { type: 'sql', db: 'film_center', need: { join: 2 }, q: '<code>employment_contracts</code> is ook een tussentabel. Toon de voornaam en de achternaam van iedereen die meewerkte aan de film <b>Jurassic Park</b>.', sol: "SELECT e.first_name, e.last_name\nFROM film_center.employees AS e\nINNER JOIN film_center.employment_contracts AS ec\nON ec.employee = e.id\nINNER JOIN film_center.films AS f\nON ec.film = f.id\nWHERE f.title = 'Jurassic Park';", hint: 'employees → employment_contracts → films' },
    { type: 'sql', db: 'course_center', need: { join: 2, outer: true }, q: '<b>Uitdaging.</b> Toon de naam van alle cursussen met de voornaam van de ingeschreven cursisten. <b>Ook cursussen zonder inschrijvingen</b> moeten getoond worden.', sol: 'SELECT c.course_name, s.first_name\nFROM course_center.courses AS c\nLEFT JOIN course_center.enrollments AS e\nON e.course_id = c.course_id\nLEFT JOIN course_center.students AS s\nON e.student_id = s.student_id;', hint: 'Begin bij courses en gebruik twee keer LEFT JOIN.' }
  ]
},
{
  id: 'groupby', title: 'Groeperen met GROUP BY', chap: '7.7',
  goals: ['uitleggen wat GROUP BY doet', 'per groep tellen, optellen of het gemiddelde berekenen'],
  theory: `
<p>In deel 1 gaf <code>COUNT(*)</code> één getal voor de hele tabel. Wil je dat getal <b>per groep</b>, bijvoorbeeld per genre? Dan gebruik je <code>GROUP BY</code>. Je combineert het met <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code> of <code>MAX</code>.</p>
<h3>Wat doet de databank?</h3>
<p>Vraag: <i>hoeveel liedjes zijn er per genre?</i></p>
<p><b>Stap 1.</b> De join zet bij elk liedje het genre. <b>Stap 2.</b> GROUP BY legt de liedjes met hetzelfde genre op één stapel. <b>Stap 3.</b> COUNT telt elke stapel.</p>
{{groups}}
<div class="syntax"><span class="lbl">Syntax: GROUP BY</span><pre>SELECT functie(), tabelalias_1.veldnaam
FROM databasenaam.tabelnaam_1 AS tabelalias_1
INNER JOIN databasenaam.tabelnaam_2 AS tabelalias_2
ON tabelalias_1.vreemde_sleutel = tabelalias_2.primaire_sleutel
GROUP BY tabelalias_2.veldnaam;</pre><p>Je krijgt één rij per groep.</p></div>
{{anno:0}}
{{ex:0}}
<div class="tip"><b>Vuistregel:</b> elk veld dat je bij SELECT toont en dat <b>niet</b> in een functie staat, hoort ook bij GROUP BY.</div>
<h3>Andere functies</h3>
<p>De totale voorraad en de gemiddelde prijs per merk:</p>
{{ex:1}}
<h3>Sorteren op het resultaat</h3>
<p><code>ORDER BY</code> komt na GROUP BY. Je mag er de veldalias gebruiken. Een WHERE komt vóór GROUP BY.</p>
{{ex:2}}`,
  anno: [[
    ["SELECT COUNT(*) AS 'songs_per_genre', g.name AS genre", 'Tel de rijen van elke groep en toon de naam van de groep'],
    ['FROM music_library.songs AS s', ''],
    ['INNER JOIN music_library.genres AS g', 'De join blijft zoals je die kent'],
    ['ON s.genre_id = g.id', ''],
    ['GROUP BY g.name;', 'Maak één groep per genre']
  ]],
  examples: [
    { sql: "SELECT COUNT(*) AS 'songs_per_genre', g.name AS genre\nFROM music_library.songs AS s\nINNER JOIN music_library.genres AS g\nON s.genre_id = g.id\nGROUP BY g.name;" },
    { sql: 'SELECT b.name AS merk, SUM(s.stock) AS totale_voorraad, ROUND(AVG(s.price), 2) AS gemiddelde_prijs\nFROM mobilenet.smartphones AS s\nINNER JOIN mobilenet.brands AS b\nON s.brand = b.id\nGROUP BY b.name;' },
    { sql: 'SELECT a.name AS artiest, COUNT(*) AS aantal\nFROM music_library.songs AS s\nINNER JOIN music_library.artists AS a\nON s.artist_id = a.id\nGROUP BY a.name\nORDER BY aantal DESC;' }
  ],
  ex: [
    { type: 'mc', q: 'Hoeveel rijen krijg je met GROUP BY g.name?', opts: ['Eén rij per liedje', 'Eén rij per genre dat in het resultaat van de join voorkomt', 'Altijd één rij', 'Altijd 14 rijen'], a: 1, why: 'Elke groep wordt één rij.' },
    { type: 'mc', q: 'Welke volgorde is juist?', opts: ['... ON, GROUP BY, WHERE, ORDER BY', '... ON, WHERE, GROUP BY, ORDER BY', '... ON, ORDER BY, GROUP BY, WHERE', '... ON, WHERE, ORDER BY, GROUP BY'], a: 1, why: 'Eerst filteren, dan groeperen, dan sorteren.' },
    { type: 'sql', db: 'mobilenet', need: { join: 1, group: true }, start: 'SELECT b.name, COUNT(*)\nFROM mobilenet.smartphones AS s\nINNER JOIN mobilenet.brands AS b\nON s.brand = b.id\nGROUP BY ___;', q: '<b>Vul aan.</b> Toon per merk de naam en het aantal smartphones.', sol: 'SELECT b.name, COUNT(*)\nFROM mobilenet.smartphones AS s\nINNER JOIN mobilenet.brands AS b\nON s.brand = b.id\nGROUP BY b.name;', hint: 'Waarop wil je groeperen? Op de naam van het merk.' },
    { type: 'sql', db: 'mobilenet', need: { join: 1, group: true }, names: ['besturingssysteem', 'aantal'], q: 'Toon per besturingssysteem de naam en het aantal smartphones dat erop draait. Noem de velden <code>besturingssysteem</code> en <code>aantal</code>.', sol: 'SELECT o.name AS besturingssysteem, COUNT(*) AS aantal\nFROM mobilenet.smartphones AS s\nINNER JOIN mobilenet.operating_systems AS o\nON s.operating_system = o.id\nGROUP BY o.name;', hint: 'GROUP BY o.name' },
    { type: 'sql', db: 'air_travel', need: { join: 1, group: true }, ordered: [2], names: [null, null, 'aantal_personen'], q: 'Voor hoeveel personen boekte elke klant in totaal? Toon de voornaam, de achternaam en de som van het aantal personen als <code>aantal_personen</code>. Sorteer van hoog naar laag.', sol: 'SELECT c.first_name, c.last_name, SUM(r.number_of_persons) AS aantal_personen\nFROM air_travel.reservations AS r\nINNER JOIN air_travel.customers AS c\nON r.customer_id = c.id\nGROUP BY c.first_name, c.last_name\nORDER BY aantal_personen DESC;', hint: 'SUM(r.number_of_persons). Groepeer op voornaam en achternaam: GROUP BY c.first_name, c.last_name' },
    { type: 'sql', db: 'zoo', need: { join: 1, group: true }, q: 'Toon per parkgebied de naam en het gewicht van het zwaarste dier.', sol: 'SELECT p.name, MAX(a.weight)\nFROM zoo.animals AS a\nINNER JOIN zoo.parkzones AS p\nON a.parkzone_id = p.id\nGROUP BY p.name;', hint: 'MAX(a.weight)' }
  ]
},
{
  id: 'groupleft', title: 'GROUP BY met LEFT JOIN', chap: '7.7',
  goals: ['ook groepen zonder gegevens tonen', 'kiezen tussen COUNT(*) en COUNT(veld)'],
  theory: `
<p>Met een INNER JOIN zie je enkel de groepen die minstens één record hebben. Wil je <b>ook de lege groepen</b> zien? Dan combineer je GROUP BY met een LEFT (of RIGHT) JOIN.</p>
<h3>Hoeveel cursisten zijn er per cursus?</h3>
<p>Met INNER JOIN ontbreekt <i>clientside-scripting</i>: voor die cursus schreef niemand zich in.</p>
{{ex:0}}
<p>Met LEFT JOIN staat de cursus er wel bij. Maar kijk goed naar het aantal. Klopt dat?</p>
{{ex:1}}
<div class="tip"><b>Opgelet:</b> bij clientside-scripting staat <b>1</b>, maar er zijn <b>0</b> inschrijvingen. De LEFT JOIN maakt voor die cursus één rij met NULL, en <code>COUNT(*)</code> telt <b>rijen</b>.</div>
<p>De oplossing: tel een <b>veld</b> uit de tweede tabel. <code>COUNT(veld)</code> slaat NULL over.</p>
{{ex:2}}
<table class="crud"><tr><th>COUNT(*)</th><td>telt alle rijen, ook rijen met NULL</td></tr><tr><th>COUNT(veld)</th><td>telt enkel de rijen waar dat veld een waarde heeft</td></tr></table>
<h3>SUM, AVG, MIN en MAX bij een lege groep</h3>
<p>Die functies geven <b>NULL</b> voor een lege groep: er is niets om op te tellen. Bekijk de merken zonder smartphone:</p>
{{ex:3}}`,
  examples: [
    { sql: 'SELECT c.course_name, COUNT(*) AS aantal\nFROM course_center.courses AS c\nINNER JOIN course_center.enrollments AS e\nON e.course_id = c.course_id\nGROUP BY c.course_name;' },
    { sql: 'SELECT c.course_name, COUNT(*) AS aantal\nFROM course_center.courses AS c\nLEFT JOIN course_center.enrollments AS e\nON e.course_id = c.course_id\nGROUP BY c.course_name;' },
    { sql: 'SELECT c.course_name, COUNT(e.student_id) AS aantal\nFROM course_center.courses AS c\nLEFT JOIN course_center.enrollments AS e\nON e.course_id = c.course_id\nGROUP BY c.course_name;' },
    { sql: 'SELECT b.name, SUM(s.stock) AS totale_voorraad\nFROM mobilenet.brands AS b\nLEFT JOIN mobilenet.smartphones AS s\nON s.brand = b.id\nGROUP BY b.name;' }
  ],
  ex: [
    { type: 'mc', q: 'Je telt met een LEFT JOIN het aantal vluchten per piloot. Piloot Dubois heeft geen vluchten. Wat geeft COUNT(*) voor Dubois?', opts: ['0', '1', 'NULL', 'Dubois staat niet in het resultaat'], a: 1, why: 'De LEFT JOIN maakt één rij voor Dubois, met NULL bij de vlucht. COUNT(*) telt die rij mee.' },
    { type: 'mc', q: 'En wat geeft COUNT(f.id) voor Dubois, als f de alias van flights is?', opts: ['0', '1', 'NULL', 'Een foutmelding'], a: 0, why: 'f.id is NULL en wordt niet meegeteld.' },
    { type: 'sql', db: 'air_travel', need: { join: 1, outer: true, group: true }, start: 'SELECT p.last_name, COUNT(___)\nFROM air_travel.pilots AS p\n___ JOIN air_travel.flights AS f\nON f.pilot_id = p.id\nGROUP BY p.last_name;', q: '<b>Vul aan.</b> Toon van alle piloten de achternaam en het aantal vluchten. <b>Piloten zonder vlucht krijgen 0.</b>', sol: 'SELECT p.last_name, COUNT(f.id)\nFROM air_travel.pilots AS p\nLEFT JOIN air_travel.flights AS f\nON f.pilot_id = p.id\nGROUP BY p.last_name;', hint: 'Tel een veld uit flights, bv. f.id' },
    { type: 'sql', db: 'zoo', need: { join: 1, outer: true, group: true }, ordered: [1], q: 'Toon alle diersoorten en het aantal dieren van die soort. <b>Soorten zonder dieren krijgen 0.</b> Sorteer op het aantal, van hoog naar laag.', sol: 'SELECT s.name, COUNT(a.id) AS aantal\nFROM zoo.species AS s\nLEFT JOIN zoo.animals AS a\nON a.species_id = s.id\nGROUP BY s.name\nORDER BY aantal DESC;', hint: 'FROM zoo.species AS s LEFT JOIN zoo.animals AS a, en tel a.id' },
    { type: 'sql', db: 'mobilenet', need: { join: 1, outer: true, group: true }, q: 'Toon alle merken met de prijs van hun duurste smartphone. <b>Ook merken zonder smartphone</b> moeten getoond worden.', sol: 'SELECT b.name, MAX(s.price)\nFROM mobilenet.brands AS b\nLEFT JOIN mobilenet.smartphones AS s\nON s.brand = b.id\nGROUP BY b.name;', hint: 'MAX(s.price) geeft NULL voor merken zonder smartphone. Dat is hier juist.' },
    { type: 'sql', db: 'film_center', need: { join: 1, outer: true, group: true }, names: ['taal', 'aantal_films'], q: 'Toon alle talen en het aantal films met die originele taal. <b>Ook talen zonder film</b> moeten getoond worden, met 0. Noem de velden <code>taal</code> en <code>aantal_films</code>.', sol: 'SELECT l.name AS taal, COUNT(f.id) AS aantal_films\nFROM film_center.languages AS l\nLEFT JOIN film_center.films AS f\nON f.original_language = l.id\nGROUP BY l.name;', hint: 'Je wil alle talen zien, dus languages komt achter FROM.' }
  ]
},
{
  id: 'herhaling', title: 'Herhaling: alles samen', chap: '7',
  goals: ['zelf kiezen welke join je nodig hebt', 'veelgemaakte fouten herkennen en oplossen'],
  theory: `
<p>Je kent nu alle technieken van hoofdstuk 7. In deze les kies je zelf welke je nodig hebt. Zo bereid je je voor op de eindtoets.</p>
<h3>Stappenplan voor elke opgave</h3>
<table class="crud"><tr><th>1</th><td><b>Welke velden</b> moet ik tonen, en in welke tabellen staan ze?</td></tr>
<tr><th>2</th><td><b>Welke weg</b> loop ik in het ERD? Heb ik een tussentabel nodig?</td></tr>
<tr><th>3</th><td><b>Welke join?</b> Staat er "ook ... zonder ..."? Dan LEFT of RIGHT JOIN. Anders INNER JOIN.</td></tr>
<tr><th>4</th><td><b>Filteren?</b> Voeg WHERE toe.</td></tr>
<tr><th>5</th><td><b>"Per ..."?</b> Dan heb ik GROUP BY nodig, met een functie.</td></tr>
<tr><th>6</th><td><b>Sorteren?</b> ORDER BY komt als laatste.</td></tr></table>
<div class="syntax"><span class="lbl">De volledige volgorde</span><pre>SELECT ...
FROM ... AS ...
INNER JOIN / LEFT JOIN / RIGHT JOIN ... AS ...
ON ... = ...
WHERE ...
GROUP BY ...
ORDER BY ...;</pre></div>
<h3>Veelgemaakte fouten</h3>
<table class="crud wide"><tr><th>Wat je ziet</th><td><b>Wat er meestal mis is</b></td></tr>
<tr><th>veel te veel rijen</th><td>Je vergat ON, of je koppelt de verkeerde velden (bv. id = id).</td></tr>
<tr><th>te weinig rijen</th><td>Je gebruikte INNER JOIN terwijl je ook records zonder match moest tonen.</td></tr>
<tr><th>dubbelzinnig veld</th><td>Zet de tabelnaam of alias voor het veld.</td></tr>
<tr><th>veld bestaat niet</th><td>Je gebruikt de oude tabelnaam terwijl je een alias maakte, of je schreef het veld verkeerd.</td></tr>
<tr><th>fout bij INNER, WHERE of GROUP</th><td>Er staat te vroeg een puntkomma.</td></tr>
<tr><th>1 in plaats van 0</th><td>COUNT(*) bij een LEFT JOIN. Tel een veld uit de tweede tabel.</td></tr></table>
<p>Een laatste voorbeeld met alles samen: het aantal liedjes per artiest, enkel voor rock, de hoogste eerst.</p>
{{ex:0}}`,
  examples: [
    { sql: "SELECT a.name AS artiest, COUNT(*) AS aantal\nFROM music_library.songs AS s\nINNER JOIN music_library.artists AS a\nON s.artist_id = a.id\nINNER JOIN music_library.genres AS g\nON s.genre_id = g.id\nWHERE g.name = 'Rock'\nGROUP BY a.name\nORDER BY aantal DESC;" }
  ],
  ex: [
    { type: 'mc', q: '"Toon alle klanten en hun reservaties, ook klanten die nog nooit reserveerden." Welke join gebruik je, met customers achter FROM?', opts: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'Geen join'], a: 1, why: 'Je wil alles zien van de eerste tabel (customers).' },
    { type: 'mc', q: '"Toon per land het aantal luchthavens." Aan welk woord zie je dat je GROUP BY nodig hebt?', opts: ['Toon', 'per', 'land', 'aantal'], a: 1, why: '"Per" wijst op groepen. "Aantal" zegt welke functie je nodig hebt: COUNT.' },
    { type: 'sql', db: 'music_library', need: { join: 2 }, ordered: [0], q: 'Toon de titel en de artiest van alle liedjes met het genre <b>Pop</b>. Sorteer op titel, van A naar Z.', sol: "SELECT s.title, a.name\nFROM music_library.songs AS s\nINNER JOIN music_library.artists AS a\nON s.artist_id = a.id\nINNER JOIN music_library.genres AS g\nON s.genre_id = g.id\nWHERE g.name = 'Pop'\nORDER BY s.title ASC;", hint: 'Drie tabellen, dus twee joins. Filter op g.name.' },
    { type: 'sql', db: 'air_travel', need: { join: 1 }, q: 'Welke piloten vlogen in <b>mei 2021</b>? Toon het vertrektijdstip en de achternaam van de piloot.', sol: "SELECT f.departure, p.last_name\nFROM air_travel.flights AS f\nINNER JOIN air_travel.pilots AS p\nON f.pilot_id = p.id\nWHERE f.departure LIKE '2021-05%';", hint: "WHERE f.departure LIKE '2021-05%'" },
    { type: 'sql', db: 'course_center', need: { join: 1, outer: true, group: true }, ordered: [2], names: [null, null, 'aantal'], q: 'Toon van alle cursisten de voornaam, de achternaam en het <code>aantal</code> cursussen dat ze volgen. <b>Wie niets volgt, krijgt 0.</b> Sorteer op aantal, van hoog naar laag.', sol: 'SELECT s.first_name, s.last_name, COUNT(e.course_id) AS aantal\nFROM course_center.students AS s\nLEFT JOIN course_center.enrollments AS e\nON e.student_id = s.student_id\nGROUP BY s.first_name, s.last_name\nORDER BY aantal DESC;', hint: 'LEFT JOIN, COUNT(e.course_id) en GROUP BY op voornaam en achternaam.' },
    { type: 'sql', db: 'film_center', need: { join: 1, group: true }, names: [null, 'gemiddelde_rating'], q: 'Toon per originele taal de naam van de taal en de gemiddelde rating van de films, afgerond tot 1 cijfer na de komma. Noem het tweede veld <code>gemiddelde_rating</code>. Enkel talen met minstens één film.', sol: 'SELECT l.name, ROUND(AVG(f.rating), 1) AS gemiddelde_rating\nFROM film_center.films AS f\nINNER JOIN film_center.languages AS l\nON f.original_language = l.id\nGROUP BY l.name;', hint: 'ROUND(AVG(f.rating), 1)' },
    { type: 'sql', db: 'air_travel', need: { join: 3 }, q: '<b>Uitdaging.</b> Toon van alle reservaties in <b>business</b> de achternaam van de klant, het vertrektijdstip van de vlucht en het aantal personen.', sol: "SELECT c.last_name, f.departure, r.number_of_persons\nFROM air_travel.reservations AS r\nINNER JOIN air_travel.customers AS c\nON r.customer_id = c.id\nINNER JOIN air_travel.flights AS f\nON r.flight_id = f.id\nINNER JOIN air_travel.classes AS cl\nON r.class_id = cl.id\nWHERE cl.name = 'business';", hint: 'Vier tabellen: reservations, customers, flights en classes. Dus drie joins.' }
  ]
}
];

/* Eindtoets op rising_sun (hotel) */
var TEST = [
  { type: 'mc', p: 1, q: 'Welke rijen toont een INNER JOIN?', opts: ['Alle rijen uit de eerste tabel', 'Alle rijen uit beide tabellen', 'Enkel de rijen met een match in beide tabellen', 'Enkel de rijen zonder match'], a: 2 },
  { type: 'mc', p: 1, q: 'FROM rising_sun.guests AS g LEFT JOIN rising_sun.reservations AS r: wat gebeurt er met een gast zonder reservatie?', opts: ['Die gast staat niet in het resultaat', 'Die gast staat in het resultaat, met NULL bij de velden van reservations', 'Je krijgt een foutmelding', 'Die gast staat twee keer in het resultaat'], a: 1 },
  { type: 'mc', p: 1, q: 'Je schrijft FROM rising_sun.rooms AS r. Hoe schrijf je de naam van de kamer in de rest van de query?', opts: ['rooms.name', 'r.name', 'name.r', 'rising_sun.name'], a: 1 },
  { type: 'mc', p: 1, q: 'Welke query geeft dezelfde gegevens als FROM rooms AS r LEFT JOIN reservations AS res?', opts: ['FROM rooms AS r RIGHT JOIN reservations AS res', 'FROM reservations AS res LEFT JOIN rooms AS r', 'FROM reservations AS res RIGHT JOIN rooms AS r', 'FROM reservations AS res INNER JOIN rooms AS r'], a: 2 },
  { type: 'mc', p: 1, q: 'Waarvoor dient een tussentabel?', opts: ['Om een veel-op-veelrelatie tussen twee tabellen te bewaren', 'Om een reservekopie van een tabel te bewaren', 'Om de resultatenset te sorteren', 'Om lege velden te verwijderen'], a: 0 },
  { type: 'sql', p: 2, db: 'rising_sun', need: { join: 1 }, q: 'Toon de aankomstdatum van elke reservatie met de naam en de voornaam van de gast.', sol: 'SELECT r.arrival_date, g.name, g.firstname\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.guests AS g\nON r.guest = g.id;' },
  { type: 'sql', p: 2, db: 'rising_sun', need: { join: 1 }, ordered: [2], q: 'Toon het id van de reservatie, de naam van de kamer en het totaalbedrag van alle reservaties van <b>meer dan 300 euro</b>. Sorteer op totaalbedrag, van hoog naar laag.', sol: 'SELECT r.id, k.name, r.grand_total\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.rooms AS k\nON r.room = k.id\nWHERE r.grand_total > 300\nORDER BY r.grand_total DESC;' },
  { type: 'sql', p: 2, db: 'rising_sun', need: { join: 1 }, names: ['aantal'], q: 'Toon hoeveel reservaties met <b>Mastercard</b> betaald werden. Noem het veld <code>aantal</code>. Zoek het id van Mastercard niet zelf op.', sol: "SELECT COUNT(*) AS aantal\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.payment_methods AS p\nON r.payment_method = p.id\nWHERE p.name = 'Mastercard';" },
  { type: 'sql', p: 2, db: 'rising_sun', need: { join: 1, alias: true }, names: ['aankomst', 'vertrek', 'kamer'], q: 'Toon van elke reservatie de aankomstdatum, de vertrekdatum en de naam van de kamer. Gebruik <b>tabelaliassen</b> en noem de velden <code>aankomst</code>, <code>vertrek</code> en <code>kamer</code>.', sol: 'SELECT r.arrival_date AS aankomst, r.departure_date AS vertrek, k.name AS kamer\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.rooms AS k\nON r.room = k.id;' },
  { type: 'sql', p: 2, db: 'rising_sun', need: { join: 1, outer: true }, q: 'Toon de naam van alle kamers en de aankomstdatum van hun reservaties. <b>Ook kamers zonder reservatie</b> moeten getoond worden.', sol: 'SELECT k.name, r.arrival_date\nFROM rising_sun.rooms AS k\nLEFT JOIN rising_sun.reservations AS r\nON r.room = k.id;' },
  { type: 'sql', p: 2, db: 'rising_sun', need: { join: 1, right: true }, q: 'Toon het id van de reservaties en de naam van de betaalmethode. <b>Ook betaalmethodes die nooit gebruikt werden</b> moeten getoond worden. Gebruik een <b>RIGHT JOIN</b>.', sol: 'SELECT r.id, p.name\nFROM rising_sun.reservations AS r\nRIGHT JOIN rising_sun.payment_methods AS p\nON r.payment_method = p.id;' },
  { type: 'sql', p: 3, db: 'rising_sun', need: { join: 2 }, q: 'Toon van elke reservatie het id, de naam van de gast en de naam van de kamer.', sol: 'SELECT r.id, g.name, k.name\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.guests AS g\nON r.guest = g.id\nINNER JOIN rising_sun.rooms AS k\nON r.room = k.id;' },
  { type: 'sql', p: 3, db: 'rising_sun', need: { join: 2 }, ordered: [2], q: 'Wie logeerde in de <b>Picasso Suite</b>? Toon de voornaam en de naam van de gast en de aankomstdatum. Sorteer op aankomstdatum, de meest recente eerst.', sol: "SELECT g.firstname, g.name, r.arrival_date\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.guests AS g\nON r.guest = g.id\nINNER JOIN rising_sun.rooms AS k\nON r.room = k.id\nWHERE k.name = 'Picasso Suite'\nORDER BY r.arrival_date DESC;" },
  { type: 'sql', p: 2, db: 'rising_sun', need: { join: 1, group: true }, q: 'Toon per betaalmethode de naam en het gemiddelde totaalbedrag, afgerond tot 2 cijfers na de komma. Enkel betaalmethodes die gebruikt werden.', sol: 'SELECT p.name, ROUND(AVG(r.grand_total), 2)\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.payment_methods AS p\nON r.payment_method = p.id\nGROUP BY p.name;' },
  { type: 'sql', p: 3, db: 'rising_sun', need: { join: 1, group: true }, ordered: [2], names: [null, null, 'totaal'], q: 'Toon per gast de voornaam, de naam en de som van alle totaalbedragen als <code>totaal</code>. Sorteer op totaal, van hoog naar laag.', sol: 'SELECT g.firstname, g.name, SUM(r.grand_total) AS totaal\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.guests AS g\nON r.guest = g.id\nGROUP BY g.firstname, g.name\nORDER BY totaal DESC;' },
  { type: 'sql', p: 3, db: 'rising_sun', need: { join: 1, outer: true, group: true }, names: ['kamer', 'aantal'], q: 'Toon van alle kamers de naam en het aantal reservaties. <b>Kamers zonder reservatie krijgen 0.</b> Noem de velden <code>kamer</code> en <code>aantal</code>.', sol: 'SELECT k.name AS kamer, COUNT(r.id) AS aantal\nFROM rising_sun.rooms AS k\nLEFT JOIN rising_sun.reservations AS r\nON r.room = k.id\nGROUP BY k.name;' },
  { type: 'sql', p: 2, db: 'rising_sun', need: { join: 1, group: true }, q: 'Toon per kamer de naam en de datum van de <b>meest recente</b> aankomst. Enkel kamers met een reservatie.', sol: 'SELECT k.name, MAX(r.arrival_date)\nFROM rising_sun.reservations AS r\nINNER JOIN rising_sun.rooms AS k\nON r.room = k.id\nGROUP BY k.name;' }
];

/* cols: tabellen per kolom; rel: [tabel, vreemde sleutel, tabel, primaire sleutel] */
var ERD = {
  music_library: { cols: [['songs'], ['artists', 'genres']], rel: [['songs', 'artist_id', 'artists', 'id'], ['songs', 'genre_id', 'genres', 'id']], pk: {},
    txt: 'Eén artiest (artists) kan meerdere liedjes (songs) hebben. Eén genre (genres) kan bij meerdere liedjes horen.' },
  belgian_festivals: { cols: [['festivals'], ['locations']], rel: [['festivals', 'location_id', 'locations', 'id']], pk: {},
    txt: 'Op één locatie (locations) kunnen meerdere festivals doorgaan.' },
  course_center: { cols: [['students'], ['enrollments'], ['courses']], rel: [['enrollments', 'student_id', 'students', 'student_id'], ['enrollments', 'course_id', 'courses', 'course_id']], pk: { students: ['student_id'], courses: ['course_id'], enrollments: ['student_id', 'course_id'] },
    txt: 'enrollments is de tussentabel. Eén cursist (students) kan meerdere inschrijvingen hebben, en één cursus (courses) ook.' },
  zoo: { cols: [['species'], ['animals'], ['parkzones']], rel: [['animals', 'species_id', 'species', 'id'], ['animals', 'parkzone_id', 'parkzones', 'id']], pk: {},
    txt: 'Eén diersoort (species) heeft meerdere dieren (animals). Eén parkgebied (parkzones) heeft meerdere dieren.' },
  mobilenet: { cols: [['brands'], ['smartphones'], ['operating_systems']], rel: [['smartphones', 'brand', 'brands', 'id'], ['smartphones', 'operating_system', 'operating_systems', 'id']], pk: {},
    txt: 'Eén merk (brands) heeft meerdere smartphones. Eén besturingssysteem (operating_systems) draait op meerdere smartphones.' },
  digitech: { cols: [['employees'], ['employee_roles'], ['roles']], rel: [['employee_roles', 'employee_id', 'employees', 'id'], ['employee_roles', 'role_id', 'roles', 'id']], pk: { employee_roles: ['employee_id', 'role_id'] },
    txt: 'employee_roles is de tussentabel. Eén werknemer (employees) kan meerdere rollen hebben, en één rol (roles) kan bij meerdere werknemers horen.' },
  film_center: { cols: [['languages'], ['films'], ['employment_contracts'], ['employees', 'roles']], rel: [['films', 'original_language', 'languages', 'id'], ['employment_contracts', 'film', 'films', 'id'], ['employment_contracts', 'employee', 'employees', 'id'], ['employment_contracts', 'role', 'roles', 'id']], pk: {},
    txt: 'Een contract (employment_contracts) koppelt een werknemer (employees) aan een film en een rol (roles). Elke film heeft één originele taal (languages).' },
  air_travel: { cols: [['customers', 'classes'], ['reservations'], ['flights'], ['airports', 'countries', 'pilots']], rel: [['reservations', 'customer_id', 'customers', 'id'], ['reservations', 'class_id', 'classes', 'id'], ['reservations', 'flight_id', 'flights', 'id'], ['flights', 'departure_location', 'airports', 'id'], ['flights', 'arrival_location', 'airports', 'id'], ['flights', 'pilot_id', 'pilots', 'id'], ['airports', 'country_id', 'countries', 'id']], pk: {},
    txt: 'Een reservatie hoort bij één klant (customers), één vlucht (flights) en één klasse (classes). Een vlucht heeft één piloot en verwijst twee keer naar airports: voor het vertrek en voor de aankomst.' },
  rising_sun: { cols: [['guests'], ['reservations'], ['rooms', 'payment_methods']], rel: [['reservations', 'guest', 'guests', 'id'], ['reservations', 'room', 'rooms', 'id'], ['reservations', 'payment_method', 'payment_methods', 'id']], pk: {},
    txt: 'Eén gast (guests) kan meerdere reservaties hebben. Eén kamer (rooms) kan meerdere keren gereserveerd worden. Eén betaalmethode (payment_methods) wordt bij meerdere reservaties gebruikt.' }
};
var DB_INFO = {
  music_library: { about: 'Een muziekbibliotheek met liedjes, artiesten en genres. Gebruikt in de voorbeelden.', tables: { songs: 'liedjes', artists: 'artiesten', genres: 'genres' } },
  belgian_festivals: { about: 'Belgische festivals en hun locaties. Het eerste voorbeeld uit de cursus.', tables: { festivals: 'festivals', locations: 'locaties' } },
  course_center: { about: 'Een cursuscentrum met cursisten, cursussen en inschrijvingen.', tables: { courses: 'cursussen', students: 'cursisten', enrollments: 'inschrijvingen, tussentabel' } },
  zoo: { about: 'Een dierentuin met dieren, diersoorten en parkgebieden.', tables: { animals: 'dieren', species: 'diersoorten', parkzones: 'parkgebieden' } },
  air_travel: { about: 'Een luchtvaartmaatschappij met vluchten, luchthavens, piloten en reservaties.', tables: { airports: 'luchthavens', classes: 'klassen', countries: 'landen', customers: 'klanten', flights: 'vluchten', pilots: 'piloten', reservations: 'reservaties' } },
  film_center: { about: 'Films, talen, medewerkers en hun contracten.', tables: { employees: 'medewerkers', employment_contracts: 'contracten', films: 'films', languages: 'talen', roles: 'rollen' } },
  digitech: { about: 'Een IT-bedrijf met werknemers en hun rollen.', tables: { employees: 'werknemers', employee_roles: 'tussentabel', roles: 'rollen' } },
  mobilenet: { about: 'Een gsm-winkel met smartphones, merken en besturingssystemen.', tables: { smartphones: 'smartphones', brands: 'merken', operating_systems: 'besturingssystemen' } },
  rising_sun: { about: 'Hotel Rising Sun met gasten, kamers, reservaties en betaalmethodes. Gebruikt in de eindtoets.', tables: { guests: 'gasten', rooms: 'kamers', reservations: 'reservaties', payment_methods: 'betaalmethodes' } }
};
if (typeof module !== 'undefined') module.exports = { LESSONS: LESSONS, TEST: TEST, ERD: ERD, DB_INFO: DB_INFO };

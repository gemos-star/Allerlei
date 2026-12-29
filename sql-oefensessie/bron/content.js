/* Leerinhoud: volgt de cursus "SQL – Informaticawetenschappen 6BWE" (hoofdstukken 1 t.e.m. 6) */
var LESSONS = [
{
  id: 'inleiding', title: 'Wat is SQL?', chap: '1',
  theory: '\
<p>Een <b>databank</b> (database) is een gestructureerde verzameling gegevens die je elektronisch efficiënt kan bewaren, opvragen en beheren. De routeplanner van De Lijn, de webshop waar je kleren koopt, je schoolrapport op Smartschool: achter elk van die toepassingen zit een databank.</p>\
<p>Wij werken met <b>relationele databanken</b>: de gegevens zitten in tabellen die met elkaar in verband (relatie) staan. Om met zo\'n databank te werken heb je drie elementen nodig die perfect samenwerken:</p>\
<div class="trio">\
<div><h4>RDBMS: MySQL</h4><p>Het <i>Relational Database Management System</i>. De software die op een server draait. Open-source, razendsnel, maar zonder knopjes of grafische interface.</p></div>\
<div><h4>GUI: MySQL Workbench</h4><p>De <i>Graphical User Interface</i> op jouw computer. Je maakt verbinding met de MySQL-server, tekent EER-diagrammen, importeert databanken en ziet de tabellen visueel.</p></div>\
<div><h4>SQL</h4><p><i>Structured Query Language</i>: de standaardtaal (die sterk op Engels lijkt) waarmee je opzoekingen of wijzigingen doorvoert in de databank.</p></div>\
</div>\
<p>Een <b>query</b> is een gerichte vraag of opdracht aan de databank. "Toon mij alle ritten naar Antwerpen" haalt data op. "Pas het vertrekuur aan naar 15:30" of "Verwijder deze buslijn" bewerkt data.</p>\
<h3>Het CRUD-principe</h3>\
<p>De belangrijkste acties van een query deel je op in vier groepen:</p>\
<table class="crud"><tr><th>CREATE</th><td>nieuwe gegevens toevoegen (<code>INSERT</code>) en nieuwe structuren aanmaken (<code>CREATE</code>)</td></tr>\
<tr><th>READ</th><td>gegevens opvragen (<code>SELECT</code>)</td></tr>\
<tr><th>UPDATE</th><td>gegevens wijzigen (<code>UPDATE</code>)</td></tr>\
<tr><th>DELETE</th><td>gegevens verwijderen (<code>DELETE</code>)</td></tr></table>\
<div class="tip"><b>In deze oefensessie</b> draait een kleine MySQL-achtige databank rechtstreeks in je browser. Je hoeft niets te installeren. Een query die hier werkt, werkt ook in MySQL Workbench. In deze sessie oefen je op het opvragen van gegevens (READ).</div>',
  ex: [
    { type: 'mc', q: 'Wat is MySQL?', opts: ['Een grafisch programma om tabellen te tekenen', 'Een RDBMS: de software die de databank op een server beheert', 'Een programmeertaal om websites te maken', 'Een tabel in een databank'], a: 1, why: 'MySQL is het Relational Database Management System. MySQL Workbench is de grafische interface (GUI).' },
    { type: 'mc', q: 'Met welk programma maak je verbinding met de MySQL-server en zie je de tabellen visueel voor je?', opts: ['SQL', 'MySQL Workbench', 'Smartschool', 'RDBMS'], a: 1, why: 'MySQL Workbench is de GUI: daarmee importeer je databanken en voer je queries uit.' },
    { type: 'mc', q: 'Een webshop toont een lijst met alle producten onder 20 euro. Welke CRUD-actie is dit?', opts: ['CREATE', 'READ', 'UPDATE', 'DELETE'], a: 1, why: 'Gegevens opvragen is READ. In SQL gebruik je daarvoor SELECT.' },
    { type: 'mc', q: 'De boekhouding past het adres van een klant aan. Welke CRUD-actie is dit?', opts: ['CREATE', 'READ', 'UPDATE', 'DELETE'], a: 2, why: 'Bestaande gegevens wijzigen is UPDATE.' }
  ]
},
{
  id: 'select', title: 'Gegevens opvragen met SELECT', chap: '2.1',
  theory: '\
<h3 style="margin-top:0">Eerst: bekijk het ERD</h3>\
<p>Voor je gegevens opvraagt, moet je weten welke tabellen en velden er in de databank zitten. Dat lees je af in het <b>ERD</b> (Entity Relationship Diagram). Elk vak is een tabel met zijn velden en hun datatype. <span class="k">PK</span> is de primaire sleutel, <span class="k fk">FK</span> een vreemde sleutel die naar een andere tabel verwijst. De lijn tussen twee tabellen toont de relatie: het streepje is de kant van <b>één</b>, de kraaienpoot de kant van <b>meerdere</b>.</p>\
<p>De voorbeelden in deze les gebruiken de databank <code>course_center</code>:</p>\
{{erd:course_center}}\
<p>In de oefeningen werk je met de databanken <code>zoo</code> en <code>mobilenet</code>:</p>\
{{erd:zoo}}\
{{erd:mobilenet}}\
<div class="tip">Let goed op de <b>schrijfwijze</b> van de veldnamen in het ERD. In je query gebruik je exact die namen, bv. <code>date_of_birth</code> en niet <code>geboortedatum</code>.</div>\
<h3>Gegevens opvragen met SELECT</h3>\
<p>Wil je gegevens uit een databank opvragen, dan gebruik je het sleutelwoord <code>SELECT</code>.</p>\
<div class="syntax"><span class="lbl">Syntax: alle velden uit een tabel opvragen</span><pre>SELECT * FROM tabelnaam;</pre><p>Met de asterisk (*) geef je aan dat je alle velden wil opvragen.</p></div>\
<div class="syntax"><span class="lbl">Syntax: een selectie van velden opvragen</span><pre>SELECT veldnaam1, veldnaam2, veldnaam3 FROM tabelnaam;</pre><p>De volgorde waarin je de veldnamen opsomt, bepaalt de volgorde van de velden in de resultatenset.</p></div>\
<div class="tip">We spreken af dat we sleutelwoorden zoals <code>SELECT</code> en <code>FROM</code> in <b>hoofdletters</b> schrijven. Dat is niet verplicht, maar zo zie je meteen wat een sleutelwoord is en wat een veld-, tabel- of databanknaam.</div>\
<h3>Welke databank?</h3>\
<p>Dezelfde tabelnaam kan in meerdere databanken voorkomen. Geef daarom altijd aan welke databank je gebruikt. Dat kan op twee manieren:</p>\
<p><b>1.</b> Met <code>USE databasenaam;</code> boven je queries. Alle queries daaronder gebruiken die databank.</p>\
{{ex:0}}\
<p><b>2.</b> Met de naam van de databank in je query: <code>databasenaam.tabelnaam</code>. <b>Deze methode krijgt de voorkeur</b> en passen we toe in de oefeningen.</p>\
{{ex:1}}\
<p>Een selectie van velden, in een zelfgekozen volgorde:</p>\
{{ex:2}}\
<div class="tip"><b>Backticks.</b> Je mag veld-, tabel- en databanknamen tussen backticks (`) zetten, bv. <code>`course_center`.`courses`</code>. Zo beschouwt de databanksoftware ze nooit als sleutelwoord. Je bent niet verplicht om backticks te gebruiken. Een backtick typ je met Alt Gr + de toets µ/£, gevolgd door een spatie.</div>\
{{ex:3}}',
  examples: [
    { sql: 'USE course_center;\nSELECT * FROM courses;' },
    { sql: 'SELECT * FROM course_center.courses;' },
    { sql: 'SELECT last_name, first_name, email FROM course_center.students;' },
    { sql: 'SELECT `course_name`, `max_students` FROM `course_center`.`courses`;' }
  ],
  ex: [
    { type: 'mc', q: 'Wat doet de asterisk (*) in SELECT * FROM zoo.animals?', opts: ['Hij vraagt alle velden uit de tabel op', 'Hij vraagt enkel het eerste veld op', 'Hij telt het aantal records', 'Hij vermenigvuldigt de velden'], a: 0, why: 'Met * vraag je alle velden uit de opgegeven tabel op.' },
    { type: 'sql', db: 'zoo', q: 'Toon alle velden uit de tabel <code>species</code> (diersoorten).', sol: 'SELECT * FROM zoo.species;', hint: 'Gebruik SELECT * FROM databasenaam.tabelnaam;' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam en het geslacht (in deze volgorde!) van alle dieren.', sol: 'SELECT name, gender FROM zoo.animals;', hint: 'De dieren staan in de tabel animals. Som de veldnamen op, gescheiden door een komma.' },
    { type: 'sql', db: 'mobilenet', q: 'Een gsm-winkel wil een prijslijst. Toon de naam, de prijs en de voorraad (in deze volgorde!) van alle smartphones.', sol: 'SELECT name, price, stock FROM mobilenet.smartphones;', hint: 'De velden heten name, price en stock in de tabel smartphones.' }
  ]
},
{
  id: 'commentaar', title: 'Commentaarregels', chap: '2.2',
  theory: '\
<p>Met <b>commentaarregels</b> zet je notities in je querybestand, zonder dat het DBMS ze als SQL-instructies uitvoert. Je kan er ook stukken van een query mee tijdelijk uitschakelen tijdens het testen, zonder ze te verwijderen.</p>\
<div class="syntax"><span class="lbl">Syntax: enkele commentaarregel</span><pre>-- commentaartekst\n#commentaartekst</pre><p>Twee koppeltekens (--) of een hashtag (#) voor je notitie. Zet achter -- altijd een spatie.</p></div>\
{{ex:0}}\
<p>Een query in een commentaarregel wordt niet uitgevoerd. Hieronder wordt enkel de tweede query uitgevoerd:</p>\
{{ex:1}}\
<div class="syntax"><span class="lbl">Syntax: meervoudige commentaarregel</span><pre>/* commentaartekst verspreid\nover meerdere regels */</pre></div>\
{{ex:2}}',
  examples: [
    { sql: '-- De onderstaande query vraagt alle gegevens uit de tabel students op\nSELECT * FROM course_center.students;' },
    { sql: '#SELECT * FROM course_center.students;\nSELECT * FROM course_center.courses;' },
    { sql: '/* De onderstaande query vraagt\nalle gegevens uit de tabel students op. */\nSELECT * FROM course_center.students;' }
  ],
  ex: [
    { type: 'mc', q: 'Welke regel wordt NIET uitgevoerd?', opts: ['SELECT * FROM zoo.animals;', '#SELECT * FROM zoo.animals;', 'SELECT name FROM zoo.animals;', 'USE zoo;'], a: 1, why: 'Alles achter # op dezelfde regel is commentaar en wordt niet uitgevoerd.' },
    { type: 'mc', q: 'Je wil een notitie van drie regels schrijven. Wat gebruik je?', opts: ['-- op elke regel is de enige manier', '/* ... */', '// ... //', '<!-- ... -->'], a: 1, why: 'Een meervoudige commentaarregel begint met /* en eindigt met */.' },
    { type: 'sql', db: 'mobilenet', q: 'Toon alle gegevens uit de tabel <code>brands</code> (merken). Zet boven je query een <b>enkele commentaarregel</b> met het merk van jouw eigen gsm.', sol: '-- Mijn gsm is een Samsung\nSELECT * FROM mobilenet.brands;', comment: 'single', hint: 'Bijvoorbeeld: -- Mijn gsm is een Samsung' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de releasedatum van alle besturingssystemen (tabel <code>operating_systems</code>). Voeg een <b>meervoudige commentaarregel</b> toe waarin je over twee regels beschrijft welk besturingssysteem jij gebruikt en sinds wanneer.', sol: '/* Ik gebruik Android 14\n   sinds september 2023. */\nSELECT name, release_date FROM mobilenet.operating_systems;', comment: 'multi', hint: '/* Ik gebruik ...\n   sinds ... */' }
  ]
},
{
  id: 'where', title: 'Filteren op een overeenkomst', chap: '2.3.1',
  theory: '\
<p>Wil je enkel de gegevens die aan een voorwaarde voldoen, dan breid je je SELECT-query uit met het sleutelwoord <code>WHERE</code>. Daarachter geef je één of meerdere voorwaarden op.</p>\
<div class="syntax"><span class="lbl">Syntax: opvraging met overeenkomst</span><pre>SELECT * FROM databasenaam.tabelnaam WHERE veldnaam = \'waarde\';</pre><p>Je vraagt alle rijen op waarbij een bepaald veld een vaste waarde bevat.</p></div>\
{{ex:0}}\
<div class="tip">Tekstuele waarden (<b>strings</b>) staan in een filter altijd tussen aanhalingstekens (\'). Numerieke waarden hoeven niet tussen aanhalingstekens.</div>\
<p>Wil je controleren of een veld <b>niet</b> overeenkomt met een waarde, dan zet je een uitroepteken voor het gelijkteken: <code>!=</code>.</p>\
<div class="syntax"><span class="lbl">Syntax: opvraging zonder overeenkomst</span><pre>SELECT * FROM databasenaam.tabelnaam WHERE veldnaam != \'waarde\';</pre></div>\
{{ex:1}}\
<p>Een numerieke waarde, zonder aanhalingstekens:</p>\
{{ex:2}}',
  examples: [
    { sql: "SELECT * FROM course_center.students WHERE last_name = 'Liefsoens';" },
    { sql: "SELECT * FROM course_center.students WHERE last_name != 'Liefsoens';" },
    { sql: 'SELECT course_name, max_students FROM course_center.courses WHERE max_students = 20;' }
  ],
  ex: [
    { type: 'mc', q: 'Welke filter is correct geschreven?', opts: ["WHERE name = Pasta", "WHERE name = 'Pasta'", "WHERE 'name' = Pasta", "WHERE name == 'Pasta'"], a: 1, why: 'Een string staat tussen enkele aanhalingstekens; de veldnaam niet. In SQL gebruik je één gelijkteken.' },
    { type: 'sql', db: 'zoo', q: 'Toon alle gegevens van de mannelijke dieren (geslacht <code>m</code>).', sol: "SELECT * FROM zoo.animals WHERE gender = 'm';", hint: "WHERE gender = 'm'" },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de prijs van alle smartphones van het merk Apple. Apple heeft het id 3 in de tabel brands; in de tabel smartphones staat dat id in het veld <code>brand</code>.', sol: 'SELECT name, price FROM mobilenet.smartphones WHERE brand = 3;', hint: 'Een getal schrijf je zonder aanhalingstekens: WHERE brand = 3' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de voorraad van alle smartphones die <b>niet</b> uitverkocht zijn (voorraad verschilt van 0).', sol: 'SELECT name, stock FROM mobilenet.smartphones WHERE stock != 0;', hint: 'Gebruik !=' }
  ]
},
{
  id: 'like', title: 'Filteren op een patroon', chap: '2.3.2',
  theory: '\
<p>Je kan ook filteren op basis van een <b>patroon</b>. Je breidt de WHERE-voorwaarde dan uit met het sleutelwoord <code>LIKE</code> en één of meer jokertekens.</p>\
<table class="crud"><tr><th>%</th><td>Op de plaats van dit jokerteken kunnen 0, 1 of meerdere tekens staan.</td></tr><tr><th>_</th><td>Op de plaats van dit teken (liggend streepje) moet er precies 1 teken staan.</td></tr></table>\
<div class="syntax"><span class="lbl">Syntax: gegevens die aan een patroon voldoen</span><pre>SELECT * FROM databasenaam.tabelnaam WHERE veldnaam LIKE \'%patroon%\';</pre></div>\
<p>Alle cursisten waarvan de naam met de letter b begint:</p>\
{{ex:0}}\
<p>Alle cursisten met een e-mailadres met een Belgisch topleveldomein:</p>\
{{ex:1}}\
<p>Wil je controleren of een veld <b>niet</b> aan een patroon voldoet, gebruik dan <code>NOT LIKE</code>. Hieronder: de cursisten waarvan de tweede letter van de voornaam geen a is.</p>\
{{ex:2}}\
<div class="tip"><b>Handig bij datums.</b> Een datum heeft de vorm JJJJ-MM-DD. Met <code>LIKE \'2017%\'</code> vind je alles uit 2017, met <code>LIKE \'%-08-%\'</code> alles uit augustus en met <code>LIKE \'%-06\'</code> alles op de 6de van de maand.</div>',
  examples: [
    { sql: "SELECT * FROM course_center.students WHERE last_name LIKE 'b%';" },
    { sql: "SELECT * FROM course_center.students WHERE email LIKE '%@%.be';" },
    { sql: "SELECT * FROM course_center.students WHERE first_name NOT LIKE '_a%';" }
  ],
  ex: [
    { type: 'mc', q: "Welke namen vind je met LIKE '____' (vier liggende streepjes)?", opts: ['Namen die met vier streepjes beginnen', 'Namen van precies 4 tekens', 'Namen van minstens 4 tekens', 'Alle namen'], a: 1, why: 'Elk _ staat voor precies 1 teken. Vier streepjes = precies 4 tekens.' },
    { type: 'sql', db: 'zoo', q: "Toon de naam van alle diersoorten die eindigen op 'ard'.", sol: "SELECT name FROM zoo.species WHERE name LIKE '%ard';", hint: "Het % staat vooraan: LIKE '%ard'" },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de releasedatum van alle smartphones die in 2017 uitgebracht werden (werk met LIKE).', sol: "SELECT name, release_date FROM mobilenet.smartphones WHERE release_date LIKE '2017%';", hint: "Het jaar staat vooraan in de datum: LIKE '2017%'" },
    { type: 'sql', db: 'mobilenet', q: "Toon de naam en de prijs van alle smartphones waarvan de naam <b>niet</b> met 'Galaxy' begint.", sol: "SELECT name, price FROM mobilenet.smartphones WHERE name NOT LIKE 'Galaxy%';", hint: 'Gebruik NOT LIKE' }
  ]
},
{
  id: 'vergelijken', title: 'Groter dan, kleiner dan', chap: '2.3.3',
  theory: '\
<p>Met de vergelijkingsoperatoren ga je na of de waarde van een veld groter of kleiner is dan een gegeven waarde.</p>\
<table class="crud"><tr><th>&gt;</th><td>groter dan</td></tr><tr><th>&gt;=</th><td>groter dan of gelijk aan</td></tr><tr><th>&lt;</th><td>kleiner dan</td></tr><tr><th>&lt;=</th><td>kleiner dan of gelijk aan</td></tr></table>\
<div class="syntax"><span class="lbl">Syntax</span><pre>SELECT * FROM databasenaam.tabelnaam WHERE veldnaam &gt; waarde;</pre></div>\
<p>De cursussen die meer dan 10 studenten toelaten (dus minstens 11):</p>\
{{ex:0}}\
<p>Je kan ook <b>datums</b> vergelijken: dan controleer je of de datum voor of na een bepaalde datum ligt. Hier de studenten die na 1 januari 1990 geboren zijn:</p>\
{{ex:1}}\
<p>Bij andere tekstuele waarden wordt de <b>alfabetische volgorde</b> vergeleken. Hier de studenten waarvan de voornaam alfabetisch na \'Marcel\' komt:</p>\
{{ex:2}}',
  examples: [
    { sql: 'SELECT * FROM course_center.courses WHERE max_students > 10;' },
    { sql: "SELECT * FROM course_center.students WHERE birth_date > '1990-01-01';" },
    { sql: "SELECT * FROM course_center.students WHERE first_name > 'Marcel';" }
  ],
  ex: [
    { type: 'mc', q: "Wat toont WHERE first_name > 'Marcel'?", opts: ['Voornamen die langer zijn dan Marcel', 'Voornamen die alfabetisch na Marcel komen', 'Voornamen die alfabetisch voor Marcel komen', 'Een foutmelding: tekst kan je niet vergelijken'], a: 1, why: 'Bij strings vergelijk je de alfabetische volgorde.' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam en het gewicht van alle dieren die minder dan 50 kg wegen.', sol: 'SELECT name, weight FROM zoo.animals WHERE weight < 50;', hint: 'WHERE weight < 50' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de prijs van alle smartphones die 1000 euro of meer kosten.', sol: 'SELECT name, price FROM mobilenet.smartphones WHERE price >= 1000;', hint: '"1000 of meer" betekent >=' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de releasedatum van alle smartphones die vóór 2017 uitgebracht werden.', sol: "SELECT name, release_date FROM mobilenet.smartphones WHERE release_date < '2017-01-01';", hint: "Een datum staat tussen aanhalingstekens: '2017-01-01'" }
  ]
},
{
  id: 'between', title: '(NOT) BETWEEN', chap: '2.3.4',
  theory: '\
<p>Met <code>BETWEEN</code> vraag je de waarden op die binnen een bereik liggen. De begin- en eindwaarde zijn <b>inclusief</b> (ze tellen mee).</p>\
<div class="syntax"><span class="lbl">Syntax: BETWEEN</span><pre>SELECT * FROM databasenaam.tabelnaam WHERE veldnaam BETWEEN waarde1 AND waarde2;</pre></div>\
<p>De cursussen die maximaal tussen 1 en 10 studenten toelaten. 1 en 10 tellen mee, 0 en 11 niet:</p>\
{{ex:0}}\
<p>De studenten die in de jaren 1980 geboren zijn:</p>\
{{ex:1}}\
<p>Met <code>NOT BETWEEN</code> controleer je of een waarde <b>niet</b> in het bereik ligt:</p>\
{{ex:2}}',
  examples: [
    { sql: 'SELECT * FROM course_center.courses WHERE max_students BETWEEN 1 AND 10;' },
    { sql: "SELECT * FROM course_center.students WHERE birth_date BETWEEN '1980-01-01' AND '1989-12-31';" },
    { sql: "SELECT * FROM course_center.students WHERE birth_date NOT BETWEEN '1980-05-04' AND '1995-12-31';" }
  ],
  ex: [
    { type: 'mc', q: 'Welke waarden levert WHERE stock BETWEEN 5 AND 10 op?', opts: ['6, 7, 8 en 9', '5 tot en met 10', '5 tot en met 9', '6 tot en met 10'], a: 1, why: 'Bij BETWEEN zijn de begin- en eindwaarde inclusief.' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de prijs van alle smartphones met een prijs tussen 400 en 500 euro (beide inclusief).', sol: 'SELECT name, price FROM mobilenet.smartphones WHERE price BETWEEN 400 AND 500;', hint: 'BETWEEN 400 AND 500' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam en de geboortedatum van alle dieren die tussen 2012 en 2015 geboren zijn (beide jaren inclusief).', sol: "SELECT name, date_of_birth FROM zoo.animals WHERE date_of_birth BETWEEN '2012-01-01' AND '2015-12-31';", hint: "Van '2012-01-01' tot en met '2015-12-31'" },
    { type: 'sql', db: 'mobilenet', q: 'De winkel wil de toestellen met een opvallende voorraad zien. Toon de naam en de voorraad van alle smartphones waarvan de voorraad <b>niet</b> tussen 5 en 15 stuks ligt.', sol: 'SELECT name, stock FROM mobilenet.smartphones WHERE stock NOT BETWEEN 5 AND 15;', hint: 'NOT BETWEEN 5 AND 15' }
  ]
},
{
  id: 'andor', title: 'AND en OR', chap: '2.3.5',
  theory: '\
<p>Wil je meerdere voorwaarden in één query verwerken, dan gebruik je <code>AND</code> en <code>OR</code>.</p>\
<p>Moet de resultatenset aan <b>alle</b> voorwaarden voldoen, gebruik dan <code>AND</code>.</p>\
<div class="syntax"><span class="lbl">Syntax: AND</span><pre>SELECT veldnaam1, veldnaam2 FROM databasenaam.tabelnaam\nWHERE voorwaarde_1 AND voorwaarde_2;</pre></div>\
<p>Cursisten die vóór 2000 geboren zijn <b>en</b> zich vanaf 2019 geregistreerd hebben:</p>\
{{ex:0}}\
<p>Moet de resultatenset aan <b>één van de</b> voorwaarden voldoen, gebruik dan <code>OR</code>.</p>\
<div class="syntax"><span class="lbl">Syntax: OR</span><pre>SELECT veldnaam1, veldnaam2 FROM databasenaam.tabelnaam\nWHERE voorwaarde_1 OR voorwaarde_2;</pre></div>\
{{ex:1}}\
<p>AND zou hier nooit werken: een cursist heeft maar één achternaam, geen twee.</p>\
<p>Je kan AND en OR ook <b>combineren</b>. Gebruik dan haakjes: alles tussen haakjes wordt als één voorwaarde beschouwd.</p>\
<div class="syntax"><span class="lbl">Syntax: combinatie AND / OR</span><pre>SELECT veldnaam1, veldnaam2 FROM databasenaam.tabelnaam\nWHERE voorwaarde_1 AND (voorwaarde_2 OR voorwaarde_3);</pre></div>\
{{ex:2}}',
  examples: [
    { sql: "SELECT first_name, last_name, birth_date, registered_since FROM course_center.students\nWHERE birth_date < '2000-01-01' AND registered_since >= '2019-01-01';" },
    { sql: "SELECT first_name, last_name, birth_date, registered_since FROM course_center.students\nWHERE last_name = 'De Vriendt' OR last_name = 'Van Den Heuvel';" },
    { sql: "SELECT first_name, last_name, registered_since FROM course_center.students\nWHERE registered_since > '2015-06-01' AND (last_name = 'De Vriendt' OR last_name = 'Van Den Heuvel');" }
  ],
  ex: [
    { type: 'mc', q: "Waarom levert WHERE gender = 'm' AND gender = 'v' nooit resultaten op?", opts: ['Omdat AND niet bestaat in SQL', 'Omdat een dier niet tegelijk mannelijk en vrouwelijk kan zijn', 'Omdat er haakjes ontbreken', 'Omdat gender geen getal is'], a: 1, why: 'Met AND moeten beide voorwaarden tegelijk waar zijn. Hier heb je OR nodig.' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam, het geslacht en het gewicht van alle vrouwelijke dieren (<code>v</code>) die meer dan 50 kg wegen.', sol: "SELECT name, gender, weight FROM zoo.animals WHERE gender = 'v' AND weight > 50;", hint: 'Twee voorwaarden die allebei moeten kloppen: AND' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de prijs van alle smartphones van Samsung (brand 1) of Apple (brand 3).', sol: 'SELECT name, price FROM mobilenet.smartphones WHERE brand = 1 OR brand = 3;', hint: 'WHERE brand = 1 OR brand = 3' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam, de prijs en de voorraad van de smartphones die minder dan 500 euro kosten <b>en</b> die uitverkocht zijn (voorraad 0) <b>of</b> waarvan er meer dan 15 in voorraad zijn. Tip: werk met haakjes!', sol: 'SELECT name, price, stock FROM mobilenet.smartphones WHERE price < 500 AND (stock = 0 OR stock > 15);', hint: 'price < 500 AND (... OR ...)' }
  ]
},
{
  id: 'alias', title: 'Werken met veldaliassen', chap: '2.4',
  theory: '\
<p>Met een <b>alias</b> bepaal je zelf de veldnamen in de resultatenset. Handig als de veldnamen in het Engels zijn en je ze in het Nederlands wil tonen.</p>\
<div class="syntax"><span class="lbl">Syntax: veldaliassen</span><pre>SELECT veldnaam1 AS alias_veld_1, veldnaam2 AS alias_veld_2\nFROM databasenaam.tabelnaam;</pre><p>Aliasnamen mag je ook tussen aanhalingstekens of backticks schrijven. Het sleutelwoord AS is optioneel.</p></div>\
{{ex:0}}\
{{ex:1}}\
<div class="tip">Een alias bepaalt enkel de naam van het veld in de <b>resultatenset</b>. De veldnaam waarin de data bewaard wordt, blijft onaangeroerd.</div>',
  examples: [
    { sql: 'SELECT first_name AS voornaam, last_name AS achternaam FROM course_center.students;' },
    { sql: "SELECT course_name 'cursus', max_students `maximum aantal` FROM course_center.courses;" }
  ],
  ex: [
    { type: 'mc', q: 'Wat gebeurt er met het veld first_name in de tabel als je SELECT first_name AS voornaam uitvoert?', opts: ['Het veld wordt hernoemd naar voornaam', 'Niets: enkel de resultatenset toont voornaam', 'Er wordt een nieuw veld voornaam aangemaakt', 'Het veld wordt verwijderd'], a: 1, why: 'Een alias verandert enkel de naam in de resultatenset.' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de prijs van alle smartphones met de Nederlandse veldnamen <code>toestel</code> en <code>prijs_in_euro</code>.', sol: 'SELECT name AS toestel, price AS prijs_in_euro FROM mobilenet.smartphones;', names: ['toestel', 'prijs_in_euro'], hint: 'name AS toestel, ...' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam en de geboortedatum van alle dieren die zwaarder zijn dan 100 kg, met de veldnamen <code>dier</code> en <code>geboortedatum</code>.', sol: 'SELECT name AS dier, date_of_birth AS geboortedatum FROM zoo.animals WHERE weight > 100;', names: ['dier', 'geboortedatum'], hint: 'De WHERE komt na FROM, de aliassen staan bij de velden na SELECT.' }
  ]
},
{
  id: 'functies', title: 'Functies: COUNT, AVG, SUM, MIN, MAX', chap: '3.1.1 – 3.1.5',
  theory: '\
<p>SQL heeft ingebouwde <b>wiskundige functies</b> die een berekening maken over alle records van de resultatenset.</p>\
<table class="crud"><tr><th>COUNT()</th><td>het aantal records</td></tr><tr><th>AVG()</th><td>de gemiddelde waarde van een veld</td></tr><tr><th>SUM()</th><td>de som van alle waarden uit één veld</td></tr><tr><th>MIN()</th><td>de laagste waarde (getal, tekst of datum)</td></tr><tr><th>MAX()</th><td>de hoogste waarde (getal, tekst of datum)</td></tr></table>\
{{ex:0}}\
<p>Standaard wordt de functiebeschrijving (bv. COUNT(*)) als veldnaam gebruikt. Geef liever een duidelijke naam met een veldalias:</p>\
{{ex:1}}\
{{ex:2}}\
<p>MIN() en MAX() werken ook op tekst en datums. Bij tekst krijg je de tekst die alfabetisch eerst (MIN) of laatst (MAX) komt. Bij datums geeft MIN() de <b>oudste</b> datum en MAX() de <b>meest recente</b> datum.</p>\
{{ex:3}}\
<p>Een functie combineer je gerust met WHERE: dan rekent de functie enkel met de gefilterde records.</p>\
{{ex:4}}',
  examples: [
    { sql: 'SELECT COUNT(*) FROM course_center.students;' },
    { sql: "SELECT COUNT(*) AS 'number_of_students' FROM course_center.students;" },
    { sql: 'SELECT AVG(max_students), SUM(max_students), MIN(max_students), MAX(max_students) FROM course_center.courses;' },
    { sql: 'SELECT MIN(first_name), MAX(first_name), MIN(birth_date), MAX(birth_date) FROM course_center.students;' },
    { sql: "SELECT COUNT(*) AS aantal_gmail FROM course_center.students WHERE email LIKE '%gmail%';" }
  ],
  ex: [
    { type: 'mc', q: 'Wat geeft SELECT MIN(birth_date) FROM course_center.students?', opts: ['De jongste student', 'De oudste geboortedatum', 'Het aantal geboortedatums', 'De kleinste dag van de maand'], a: 1, why: 'Bij datums geeft MIN() de oudste datum.' },
    { type: 'sql', db: 'zoo', q: 'Toon het aantal dieren in de zoo.', sol: 'SELECT COUNT(*) FROM zoo.animals;', hint: 'COUNT(*)' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de totale voorraad van alle smartphones samen.', sol: 'SELECT SUM(stock) FROM mobilenet.smartphones;', hint: 'SUM(stock)' },
    { type: 'sql', db: 'mobilenet', q: 'Toon in één query de prijs van de goedkoopste en de prijs van de duurste smartphone (in die volgorde).', sol: 'SELECT MIN(price), MAX(price) FROM mobilenet.smartphones;', hint: 'Twee functies, gescheiden door een komma.' },
    { type: 'sql', db: 'mobilenet', q: 'Toon hoeveel smartphones van Samsung (brand 1) de winkel verkoopt. Geef het resultaat de veldnaam <code>aantal_samsung</code>.', sol: 'SELECT COUNT(*) AS aantal_samsung FROM mobilenet.smartphones WHERE brand = 1;', names: ['aantal_samsung'], hint: 'COUNT(*) AS aantal_samsung ... WHERE brand = 1' }
  ]
},
{
  id: 'afronden', title: 'Afronden: FLOOR, CEILING, ROUND', chap: '3.1.6 – 3.1.8',
  theory: '\
<table class="crud"><tr><th>FLOOR()</th><td>rondt een kommagetal af <b>naar beneden</b>, naar het dichtstbijzijnde gehele getal. 180,52 wordt 180.</td></tr>\
<tr><th>CEILING()</th><td>rondt een kommagetal af <b>naar boven</b>. 180,52 wordt 181; ook 5,01 wordt 6.</td></tr>\
<tr><th>ROUND()</th><td>rondt af naar het <b>dichtstbijzijnde</b> getal. Met een tweede argument kies je het aantal cijfers na de komma: ROUND(getal, 1).</td></tr></table>\
<p>Vergelijk de drie functies op het gewicht van de dieren:</p>\
{{ex:0}}\
<p>Je kan functies ook in elkaar zetten. Het gemiddelde aantal studenten, afgerond tot 1 cijfer na de komma:</p>\
{{ex:1}}\
<div class="tip">In SQL schrijf je een kommagetal met een <b>punt</b>: 0.5 en niet 0,5.</div>',
  examples: [
    { sql: 'SELECT name, weight, FLOOR(weight), CEILING(weight), ROUND(weight), ROUND(weight, 1) FROM zoo.animals;' },
    { sql: 'SELECT ROUND(AVG(max_students), 1) AS gemiddeld_max FROM course_center.courses;' }
  ],
  ex: [
    { type: 'mc', q: 'Wat is het resultaat van CEILING(7.2)?', opts: ['7', '7.2', '8', '7.0'], a: 2, why: 'CEILING rondt altijd naar boven af.' },
    { type: 'mc', q: 'Wat is het resultaat van ROUND(7.46, 1)?', opts: ['7', '7.4', '7.5', '8'], a: 2, why: 'ROUND met 1 cijfer na de komma: 7.46 ligt dichter bij 7.5 dan bij 7.4.' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de gemiddelde prijs van alle smartphones, afgerond tot 2 cijfers na de komma.', sol: 'SELECT ROUND(AVG(price), 2) FROM mobilenet.smartphones;', hint: 'ROUND(AVG(price), 2)' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam en het gewicht van alle dieren, waarbij het gewicht naar boven afgerond wordt.', sol: 'SELECT name, CEILING(weight) FROM zoo.animals;', hint: 'CEILING(weight)' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de gemiddelde voorraad per smartphone, naar beneden afgerond.', sol: 'SELECT FLOOR(AVG(stock)) FROM mobilenet.smartphones;', hint: 'FLOOR(AVG(stock))' }
  ]
},
{
  id: 'rekenen', title: 'Rekenen met veldwaarden', chap: '4',
  theory: '\
<p>SQL kan ook <b>rekenen</b> met veldwaarden. Je gebruikt deze operatoren:</p>\
<table class="crud"><tr><th>+</th><td>optellen</td></tr><tr><th>-</th><td>aftrekken</td></tr><tr><th>*</th><td>vermenigvuldigen</td></tr><tr><th>/</th><td>delen</td></tr></table>\
{{ex:0}}\
<p>Standaard wordt de berekening als veldnaam gebruikt. Geef je resultaat dus een duidelijke naam met een veldalias.</p>\
<p>Bij complexere berekeningen geldt de <b>volgorde van bewerkingen</b>: eerst wat tussen haakjes staat, dan vermenigvuldigen en delen, dan optellen en aftrekken. Hieronder de naam en de maximale bezetting, verminderd met 20%, van elke cursus:</p>\
{{ex:1}}\
<p>Een berekening combineer je met functies. De helft van het aantal studenten, naar boven afgerond:</p>\
{{ex:2}}',
  examples: [
    { sql: 'SELECT max_students - 2 FROM course_center.courses;' },
    { sql: "SELECT course_name, max_students - (max_students * 0.2) AS 'reduced occupancy'\nFROM course_center.courses;" },
    { sql: 'SELECT CEILING(COUNT(*) / 2) AS halve_groep FROM course_center.students;' }
  ],
  ex: [
    { type: 'mc', q: 'Wat is de uitkomst van SELECT 10 + 5 * 2?', opts: ['30', '20', '25', '17'], a: 1, why: 'Eerst vermenigvuldigen (5 * 2 = 10), dan optellen: 10 + 10 = 20.' },
    { type: 'sql', db: 'mobilenet', q: 'Het is solden! Toon de naam, de prijs en de prijs na 15% korting van alle smartphones. Geef het derde veld de naam <code>soldenprijs</code>.', sol: 'SELECT name, price, price - (price * 0.15) AS soldenprijs FROM mobilenet.smartphones;', names: [null, null, 'soldenprijs'], hint: 'price - (price * 0.15) of price * 0.85' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de voorraadwaarde (prijs × voorraad) van elke smartphone, afgerond tot 2 cijfers na de komma.', sol: 'SELECT name, ROUND(price * stock, 2) FROM mobilenet.smartphones;', hint: 'ROUND(price * stock, 2)' },
    { type: 'sql', db: 'mobilenet', q: 'De winkel verpakt alle toestellen in dozen van 4 stuks. Hoeveel dozen zijn er nodig voor de volledige voorraad? Rond af naar boven.', sol: 'SELECT CEILING(SUM(stock) / 4) FROM mobilenet.smartphones;', hint: 'Eerst de totale voorraad (SUM), dan delen door 4, dan CEILING.' }
  ]
},
{
  id: 'subquery', title: 'Subquery', chap: '5',
  theory: '\
<p>Een <b>subquery</b> is een opvraging van gegevens binnen een andere opvraging. Ze wordt vaak gecombineerd met een functie. Om te vermijden dat de subquery als onderdeel van de hoofdquery wordt beschouwd, staat ze <b>tussen haakjes</b>.</p>\
{{ex:0}}\
<p>De subquery vraagt de hoogste (= meest recente) geboortedatum op. De hoofdquery vraagt alle gegevens op van de student met die geboortedatum. Met andere woorden: alle gegevens van de <b>jongste</b> student.</p>\
<div class="tip"><b>Opgelet:</b> de subquery mag hier maar 1 resultaat teruggeven, want je zoekt een overeenkomst (=) met één waarde.</div>\
<p>Je kan ook vergelijken met bv. het gemiddelde. De cursussen die meer studenten toelaten dan gemiddeld:</p>\
{{ex:1}}',
  examples: [
    { sql: 'SELECT *\nFROM course_center.students\nWHERE birth_date = (SELECT MAX(birth_date) FROM course_center.students);' },
    { sql: 'SELECT course_name, max_students\nFROM course_center.courses\nWHERE max_students > (SELECT AVG(max_students) FROM course_center.courses);' }
  ],
  ex: [
    { type: 'mc', q: 'Waarom staat een subquery tussen haakjes?', opts: ['Om ze sneller te laten werken', 'Om te vermijden dat ze als onderdeel van de hoofdquery wordt beschouwd', 'Omdat ze anders als commentaar wordt gezien', 'Dat is niet nodig'], a: 1, why: 'De haakjes bakenen de subquery af van de hoofdquery.' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam en het gewicht van het lichtste dier.', sol: 'SELECT name, weight FROM zoo.animals WHERE weight = (SELECT MIN(weight) FROM zoo.animals);', hint: 'WHERE weight = (SELECT MIN(weight) FROM zoo.animals)' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de prijs van de duurste smartphone.', sol: 'SELECT name, price FROM mobilenet.smartphones WHERE price = (SELECT MAX(price) FROM mobilenet.smartphones);', hint: 'Subquery met MAX(price)' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de prijs van alle smartphones die duurder zijn dan de gemiddelde prijs.', sol: 'SELECT name, price FROM mobilenet.smartphones WHERE price > (SELECT AVG(price) FROM mobilenet.smartphones);', hint: 'Subquery met AVG(price), vergelijk met >' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam en de geboortedatum van alle dieren, behalve die van het oudste dier.', sol: 'SELECT name, date_of_birth FROM zoo.animals WHERE date_of_birth != (SELECT MIN(date_of_birth) FROM zoo.animals);', hint: 'Het oudste dier heeft de laagste (MIN) geboortedatum. Gebruik !=' }
  ]
},
{
  id: 'sorteren', title: 'Resultaten sorteren', chap: '6',
  theory: '\
<p>Met <code>ORDER BY</code> bepaal je de volgorde van de records in de resultatenset. ORDER BY staat altijd <b>achteraan</b> in de query, na een eventuele WHERE.</p>\
<div class="syntax"><span class="lbl">Syntax: oplopend sorteren</span><pre>SELECT * FROM databasenaam.tabelnaam ORDER BY veldnaam ASC;</pre><p>ASC (ascending) = oplopend: van klein naar groot, van A naar Z, van oud naar recent. Oplopend is de standaard, dus ASC mag je weglaten.</p></div>\
{{ex:0}}\
<div class="syntax"><span class="lbl">Syntax: aflopend sorteren</span><pre>SELECT * FROM databasenaam.tabelnaam ORDER BY veldnaam DESC;</pre><p>DESC (descending) = aflopend: van groot naar klein, van Z naar A, van recent naar oud.</p></div>\
{{ex:1}}\
<p>Met WHERE en ORDER BY samen:</p>\
{{ex:2}}',
  examples: [
    { sql: 'SELECT first_name, last_name FROM course_center.students ORDER BY last_name ASC;' },
    { sql: 'SELECT first_name, last_name, birth_date FROM course_center.students ORDER BY birth_date DESC;' },
    { sql: 'SELECT course_name, max_students FROM course_center.courses WHERE max_students < 20 ORDER BY max_students DESC;' }
  ],
  ex: [
    { type: 'mc', q: 'Wat is de standaard sorteervolgorde als je ASC of DESC weglaat?', opts: ['Aflopend', 'Oplopend', 'Willekeurig', 'Volgens het id'], a: 1, why: 'Zonder ASC of DESC sorteert ORDER BY oplopend.' },
    { type: 'sql', db: 'zoo', q: 'Toon de naam en het gewicht van alle dieren, van het lichtste naar het zwaarste dier.', sol: 'SELECT name, weight FROM zoo.animals ORDER BY weight ASC;', ordered: true, hint: 'ORDER BY weight' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de prijs van alle smartphones van Apple (brand 3), van duur naar goedkoop.', sol: 'SELECT name, price FROM mobilenet.smartphones WHERE brand = 3 ORDER BY price DESC;', ordered: true, hint: 'Eerst WHERE, dan ORDER BY price DESC' },
    { type: 'sql', db: 'mobilenet', q: 'Toon de naam en de releasedatum van alle smartphones, de nieuwste eerst.', sol: 'SELECT name, release_date FROM mobilenet.smartphones ORDER BY release_date DESC;', ordered: true, hint: 'De nieuwste = de meest recente datum: DESC' }
  ]
}
];

/* Eindtoets op een nieuwe databank: rising_sun (hotel) */
var TEST = [
  { type: 'mc', p: 1, q: 'Een receptioniste past de vertrekdatum van een reservatie aan. Welke CRUD-actie is dit?', opts: ['CREATE', 'READ', 'UPDATE', 'DELETE'], a: 2 },
  { type: 'mc', p: 1, q: 'Wat is MySQL Workbench?', opts: ['Het RDBMS dat op de server draait', 'De grafische gebruikersinterface (GUI) om met de MySQL-server te werken', 'De taal waarmee je queries schrijft', 'Een databank met voorbeeldgegevens'], a: 1 },
  { type: 'mc', p: 1, q: 'Welke regel is GEEN geldige commentaarregel in MySQL?', opts: ['-- dit is commentaar', '#dit is commentaar', '/* dit is commentaar */', '// dit is commentaar'], a: 3 },
  { type: 'mc', p: 1, q: "Welke voornamen vind je met WHERE firstname LIKE '_a%'?", opts: ['Voornamen die met een a beginnen', 'Voornamen waarvan de tweede letter een a is', 'Voornamen die op een a eindigen', 'Voornamen van precies 2 letters'], a: 1 },
  { type: 'mc', p: 1, q: 'Wat is het resultaat van FLOOR(149.99)?', opts: ['149', '150', '149.9', '149.99'], a: 0 },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon de voornaam, de naam en het e-mailadres (in deze volgorde!) van alle gasten.', sol: 'SELECT firstname, name, email FROM rising_sun.guests;' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon alle gegevens van de kamers die minder dan 180 euro per nacht kosten.', sol: 'SELECT * FROM rising_sun.rooms WHERE price < 180;' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon de naam en de voornaam van alle gasten met een e-mailadres bij telenet.', sol: "SELECT name, firstname FROM rising_sun.guests WHERE email LIKE '%telenet%';" },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon de naam, de voornaam en het e-mailadres van alle gasten die <b>geen</b> gmail-adres hebben.', sol: "SELECT name, firstname, email FROM rising_sun.guests WHERE email NOT LIKE '%gmail%';" },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon het id, de aankomstdatum en het totaalbedrag van alle reservaties met een aankomstdatum in september of oktober 2023 (gebruik BETWEEN).', sol: "SELECT id, arrival_date, grand_total FROM rising_sun.reservations WHERE arrival_date BETWEEN '2023-09-01' AND '2023-10-31';" },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon alle gegevens van de reservaties voor 2 volwassenen (<code>adults</code>) die betaald werden met Mastercard (betaalmethode 1) of met Visa card (betaalmethode 2).', sol: 'SELECT * FROM rising_sun.reservations WHERE adults = 2 AND (payment_method = 1 OR payment_method = 2);' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon de naam en de prijs van alle kamers met de Nederlandse veldnamen <code>kamer</code> en <code>prijs_per_nacht</code>.', sol: 'SELECT name AS kamer, price AS prijs_per_nacht FROM rising_sun.rooms;', names: ['kamer', 'prijs_per_nacht'] },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon het aantal reservaties met een totaalbedrag van meer dan 300 euro.', sol: 'SELECT COUNT(*) FROM rising_sun.reservations WHERE grand_total > 300;' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon het gemiddelde totaalbedrag van alle reservaties, afgerond tot 2 cijfers na de komma.', sol: 'SELECT ROUND(AVG(grand_total), 2) FROM rising_sun.reservations;' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon de naam van elke kamer, de prijs en de prijs inclusief 6% toeristentaks, afgerond tot 2 cijfers na de komma.', sol: 'SELECT name, price, ROUND(price * 1.06, 2) FROM rising_sun.rooms;' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon de naam en de prijs van de duurste kamer (werk met een subquery).', sol: 'SELECT name, price FROM rising_sun.rooms WHERE price = (SELECT MAX(price) FROM rising_sun.rooms);' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Toon de naam en de prijs van alle kamers, van de goedkoopste naar de duurste.', sol: 'SELECT name, price FROM rising_sun.rooms ORDER BY price ASC;', ordered: true }
];

var ERD = {
  course_center: { l: 'students', m: 'enrollments', r: 'courses', pk: { students: ['student_id'], courses: ['course_id'], enrollments: ['student_id', 'course_id'] }, fk: ['student_id', 'course_id'],
    txt: 'Eén cursist (students) kan meerdere inschrijvingen (enrollments) hebben. Eén cursus (courses) kan meerdere inschrijvingen hebben.' },
  zoo: { l: 'species', m: 'animals', r: 'parkzones', pk: { species: ['id'], parkzones: ['id'], animals: ['id'] }, fk: ['species_id', 'parkzone_id'],
    txt: 'Eén diersoort (species) heeft meerdere dieren (animals). Eén parkgebied (parkzones) heeft meerdere dieren.' },
  mobilenet: { l: 'brands', m: 'smartphones', r: 'operating_systems', pk: { brands: ['id'], operating_systems: ['id'], smartphones: ['id'] }, fk: ['brand', 'operating_system'],
    txt: 'Eén merk (brands) heeft meerdere smartphones. Eén besturingssysteem (operating_systems) draait op meerdere smartphones.' },
  rising_sun: { l: 'guests', m: 'reservations', r: 'rooms', x: 'payment_methods', pk: { guests: ['id'], rooms: ['id'], payment_methods: ['id'], reservations: ['id'] }, fk: ['guest', 'room', 'payment_method'],
    txt: 'Eén gast (guests) kan meerdere reservaties hebben. Eén kamer (rooms) kan meerdere keren gereserveerd worden. Eén betaalmethode (payment_methods) wordt bij meerdere reservaties gebruikt.' }
};
var DB_INFO = {
  course_center: { label: 'course_center', about: 'Een cursuscentrum met cursisten, cursussen en inschrijvingen. Gebruikt in de voorbeelden.', tables: { courses: 'cursussen', students: 'cursisten', enrollments: 'inschrijvingen' } },
  zoo: { label: 'zoo', about: 'Een dierentuin met dieren, diersoorten en parkgebieden.', tables: { animals: 'dieren', species: 'diersoorten', parkzones: 'parkgebieden' } },
  mobilenet: { label: 'mobilenet', about: 'Een gsm-winkel met smartphones, merken en besturingssystemen.', tables: { smartphones: 'smartphones', brands: 'merken', operating_systems: 'besturingssystemen' } },
  rising_sun: { label: 'rising_sun', about: 'Hotel Rising Sun met gasten, kamers, reservaties en betaalmethodes. Gebruikt in de eindtoets.', tables: { guests: 'gasten', rooms: 'kamers', reservations: 'reservaties', payment_methods: 'betaalmethodes' } }
};
if (typeof module !== 'undefined') module.exports = { LESSONS: LESSONS, TEST: TEST, DB_INFO: DB_INFO };

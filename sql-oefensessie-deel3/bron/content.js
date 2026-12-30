/* Leerinhoud deel 3: volgt de cursus "SQL deel 3 – H8 Data toevoegen" */
var gegevens = function (rows) { return '<table class="data">' + rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; };
var H1 = '$2b$10$yCyW.fwMjI4P777hiLh7U.SB/D1p9G0HnWGM0lgrhBM/OtBgOHRaK', H2 = '$2b$10$zBX56b3.axrTgJLlaIBRAeXZkrxITozOQ4Dbz6n3DJcVaXJZSoKuO';
var LESSONS = [
{
  id: 'toevoegen', title: 'Van opvragen naar toevoegen', chap: '8.1 – 8.2',
  goals: ['uitleggen wat INSERT doet en waarin het verschilt van SELECT', 'de woorden tabel, record, veld en waarde juist gebruiken'],
  theory: `
<p>In deel 1 en 2 haalde je gegevens <b>uit</b> een databank met <code>SELECT</code>. In dit deel zet je er zelf gegevens <b>in</b>. Dat doe je met het sleutelwoord <code>INSERT</code>.</p>
<table class="crud"><tr><th>SELECT</th><td><b>Opvragen.</b> Je leest gegevens. Er verandert niets in de databank.</td></tr>
<tr><th>INSERT</th><td><b>Toevoegen.</b> Er komt een nieuw record bij in één tabel. De databank verandert.</td></tr></table>
<p>Elke keer als iemand zich registreert op een website, iets bestelt of een foto post, voert een programma op de achtergrond een INSERT uit.</p>
<h3>Even opfrissen: tabel, record, veld en waarde</h3>
<p>Voer deze query uit en bekijk de tabel <code>pilots</code> van een luchtvaartmaatschappij:</p>
{{ex:0}}
<table class="crud"><tr><th>record</th><td>Eén <b>rij</b>: alle gegevens van één piloot.</td></tr>
<tr><th>veld</th><td>Eén <b>kolom</b>, bv. <code>last_name</code>. Elk record heeft dezelfde velden.</td></tr>
<tr><th>waarde</th><td>Wat er in één vakje staat, bv. <code>Jones</code>.</td></tr></table>
<p>Een record toevoegen betekent dus: onderaan een nieuwe rij zetten en de vakjes invullen.</p>
<h3>De databank air_travel</h3>
<p>De voorbeelden in dit deel gebruiken vooral <code>air_travel</code>. Dit is het ERD:</p>
{{erd:air_travel}}
<p>Zoek in het ERD de tabel <code>pilots</code>. Die heeft wel een <b>PK</b> (primaire sleutel) maar geen <b>FK</b> (vreemde sleutel). Met zulke tabellen beginnen we, want daar kan je het makkelijkst iets aan toevoegen. Vanaf les 8 komen de tabellen met een vreemde sleutel.</p>
<div class="tip"><b>Op deze website kan er niets stukgaan.</b> Telkens als je op Uitvoeren klikt, start je weer van de originele databank. Je ziet meteen hoe de tabel er met jouw nieuwe record uitziet.<br><br><b>In MySQL Workbench is dat anders.</b> Daar blijft een record staan. Voer je dezelfde INSERT twee keer uit, dan staat het record er twee keer in. Klik daar dus maar één keer op het bliksempje.</div>
<div class="tip"><b>Werk je ook in Workbench?</b> Zorg dan dat deze databanken geïmporteerd zijn: <code>course_center</code> (in de cursus: <code>cvo_volt</code>), <code>zoo</code>, <code>film_center</code>, <code>digitech</code>, <code>air_travel</code> en <code>music_library</code>. Op deze website hoef je niets te importeren.</div>`,
  examples: [{ sql: 'SELECT * FROM air_travel.pilots;' }],
  ex: [
    { type: 'mc', q: 'Wat doet INSERT?', opts: ['Gegevens opvragen uit een tabel', 'Een nieuw record toevoegen aan een tabel', 'Een nieuw veld (kolom) toevoegen aan een tabel', 'Een bestaand record wijzigen'], a: 1, why: 'INSERT zet een nieuwe rij in de tabel. De kolommen blijven dezelfde.' },
    { type: 'mc', q: 'Een nieuwe klant registreert zich bij de luchtvaartmaatschappij. Wat gebeurt er in de databank?', opts: ['Er komt een veld bij in customers', 'Er komt een tabel bij', 'Er komt een record bij in customers', 'Er verandert niets'], a: 2, why: 'Elke klant is één record (rij) in de tabel customers.' },
    { type: 'sql', db: 'air_travel', q: 'Bekijk eerst wat er al is. Vraag alle gegevens op uit de tabel <code>countries</code>.', sol: 'SELECT * FROM air_travel.countries;', hint: 'SELECT * FROM databank.tabel;' },
    { type: 'mc', q: 'Kijk in het resultaat van de vorige oefening. Welk land staat nog niet in de databank?', opts: ['Canada', 'Frankrijk', 'Spanje', 'Nederland'], a: 2, why: 'Spanje ontbreekt. Straks voeg je het zelf toe.' }
  ]
},
{
  id: 'insertinto', title: 'INSERT INTO: je eerste record', chap: '8.3',
  goals: ['een INSERT-query opbouwen in drie stappen', 'een record toevoegen aan een tabel zonder vreemde sleutel'],
  theory: `
<div class="syntax"><span class="lbl">Syntax: INSERT INTO zonder vreemde sleutel</span><pre>INSERT INTO databasenaam.tabelnaam (veldnaam_1, veldnaam_2, ...)
VALUES ("waarde_voor_veld_1", "waarde_voor_veld_2", ...);</pre></div>
<p>Letterlijk vertaald staat er: <i>voeg in, in deze tabel, bij deze velden, de volgende waarden.</i></p>
<h3>Voorbeeld: een nieuwe piloot</h3>
<p>Louise De Ridder komt in dienst. Ze heeft al 2450 vlieguren en maakte 2 noodlandingen.</p>
{{anno:0}}
<h3>Stap voor stap</h3>
<p>Klik telkens op <b>Volgende stap</b> en kijk hoe elke waarde bij het juiste veld terechtkomt.</p>
{{step:piloot}}
<h3>Voer de query nu zelf uit</h3>
<p>Het nieuwe record krijgt een groene kleur. Kijk welk id Louise kreeg.</p>
{{ex:0}}
<div class="tip"><b>Een INSERT geeft geen resultatenset.</b> In Workbench zie je enkel de melding <code>1 row(s) affected</code>: er is één rij bijgekomen. Wil je het record daar zien, voer dan een SELECT uit. Hier tonen we de tabel automatisch.</div>
<h3>Zelf controleren met SELECT</h3>
<p>Je mag meerdere opdrachten na elkaar schrijven. Zet na elke opdracht een puntkomma.</p>
{{ex:1}}`,
  anno: [[
    ['INSERT INTO air_travel.pilots', '<b>Stap 1: in welke tabel?</b> Schrijf de databanknaam, een punt en de tabelnaam.'],
    ['(id, last_name, first_name, flying_hours, number_of_emergency_landings)', '<b>Stap 2: welke velden vul ik in?</b> Som ze op tussen haakjes, met komma\'s ertussen.'],
    ['VALUES (NULL, "De Ridder", "Louise", 2450, 2);', '<b>Stap 3: welke waarden?</b> Schrijf ze in <b>dezelfde volgorde</b> als de velden. <code>NULL</code> bij het id betekent: server, kies zelf het volgende nummer.']
  ]],
  examples: [
    { sql: 'INSERT INTO air_travel.pilots (id, last_name, first_name, flying_hours, number_of_emergency_landings)\nVALUES (NULL, "De Ridder", "Louise", 2450, 2);' },
    { sql: 'INSERT INTO air_travel.pilots (id, last_name, first_name, flying_hours, number_of_emergency_landings)\nVALUES (NULL, "De Ridder", "Louise", 2450, 2);\n\nSELECT first_name, last_name, flying_hours\nFROM air_travel.pilots\nWHERE last_name = "De Ridder";' }
  ],
  ex: [
    { type: 'mc', q: 'Wat staat er tussen de haakjes achter de tabelnaam?', opts: ['De waarden die je wil toevoegen', 'De namen van de velden die je wil invullen', 'De naam van de databank', 'De voorwaarden'], a: 1, why: 'Achter de tabelnaam komen de veldnamen. De waarden komen achter VALUES.' },
    { type: 'sql', db: 'zoo', start: 'INSERT INTO zoo.species (___)\nVALUES ("Pinguïn");', q: '<b>Vul aan.</b> Voeg de diersoort <b>Pinguïn</b> toe aan de tabel <code>species</code>. Het veld <code>id</code> mag je weglaten: dat kiest de server zelf.', sol: 'INSERT INTO zoo.species (name)\nVALUES ("Pinguïn");', hint: 'Klik op zoo en kijk in het ERD hoe het veld heet waarin de naam staat.' },
    { type: 'sql', db: 'zoo', start: 'INSERT INTO ___ (name)\n___ ("Oceanië");', q: '<b>Vul aan.</b> De dierentuin krijgt een nieuw parkgebied: <b>Oceanië</b>. Voeg het toe aan de tabel <code>parkzones</code>.', sol: 'INSERT INTO zoo.parkzones (name)\nVALUES ("Oceanië");', hint: 'Eerst databanknaam.tabelnaam, en op de tweede regel het sleutelwoord voor de waarden.' },
    { type: 'sql', db: 'air_travel', q: 'Nu helemaal zelf. Voeg het land <b>Spanje</b> toe aan de tabel <code>countries</code>.', sol: 'INSERT INTO air_travel.countries (name)\nVALUES ("Spanje");', hint: 'INSERT INTO air_travel.countries (name) en daarna VALUES (...)' },
    { type: 'sql', db: 'air_travel', q: 'Voeg deze piloot toe aan <code>pilots</code>:' + gegevens([['Voornaam', 'Emre'], ['Achternaam', 'Yilmaz'], ['Vlieguren', '1280'], ['Noodlandingen', '1']]), sol: 'INSERT INTO air_travel.pilots (last_name, first_name, flying_hours, number_of_emergency_landings)\nVALUES ("Yilmaz", "Emre", 1280, 1);', hint: 'Vier velden: last_name, first_name, flying_hours en number_of_emergency_landings.' }
  ]
},
{
  id: 'volgorde', title: 'Velden en waarden horen samen', chap: '8.3',
  goals: ['de waarden in de juiste volgorde zetten', 'de foutmelding bij een verkeerd aantal waarden begrijpen'],
  theory: `
<p>De server kijkt niet naar de <b>betekenis</b> van je waarden. Hij kijkt enkel naar hun <b>plaats</b>: de eerste waarde gaat naar het eerste veld, de tweede waarde naar het tweede veld, enzovoort.</p>
<table class="crud wide"><tr><th>1e veld ↔ 1e waarde</th><td>last_name ↔ "De Ridder"</td></tr><tr><th>2e veld ↔ 2e waarde</th><td>first_name ↔ "Louise"</td></tr><tr><th>3e veld ↔ 3e waarde</th><td>flying_hours ↔ 2450</td></tr></table>
<h3>Jij kiest de volgorde</h3>
<p>Je mag de velden in een andere volgorde zetten dan in de tabel. Dan moeten de waarden <b>dezelfde</b> volgorde volgen. Dit werkt dus ook:</p>
{{ex:0}}
<h3>Fout 1: waarden verwisseld</h3>
<p>Voer uit en bekijk het nieuwe record. Wat loopt er mis?</p>
{{ex:1}}
<div class="tip"><b>Opgelet:</b> je krijgt hier <b>geen</b> foutmelding! Voor de server is "Louise" een prima achternaam. Kijk dus altijd zelf na of je record klopt.</div>
<h3>Fout 2: te veel of te weinig waarden</h3>
<p>Bij drie velden horen drie waarden. Voer uit en lees de foutmelding:</p>
{{ex:2}}
<p>In Workbench zie je dan: <code>Column count doesn't match value count at row 1</code>. Tel de velden en tel de waarden.</p>
<div class="tip"><b>Trucje:</b> heb je veel velden, zet dan elk veld en elke waarde op een eigen regel. Zo zie je makkelijk of alles klopt.</div>`,
  examples: [
    { sql: 'INSERT INTO air_travel.pilots (first_name, last_name, number_of_emergency_landings, flying_hours)\nVALUES ("Louise", "De Ridder", 2, 2450);' },
    { sql: 'INSERT INTO air_travel.pilots (last_name, first_name, flying_hours, number_of_emergency_landings)\nVALUES ("Louise", "De Ridder", 2, 2450);' },
    { sql: 'INSERT INTO air_travel.pilots (last_name, first_name, flying_hours)\nVALUES ("De Ridder", "Louise");' }
  ],
  ex: [
    { type: 'mc', q: 'INSERT INTO film_center.employees (last_name, first_name) VALUES ("Tom", "Cruise"); Wat gebeurt er?', opts: ['Je krijgt een foutmelding', 'De server zet de namen zelf op de juiste plaats', 'Het record wordt toegevoegd met achternaam Tom en voornaam Cruise', 'Er worden twee records toegevoegd'], a: 2, why: 'De server volgt enkel de volgorde. "Tom" staat eerst, dus komt die bij last_name.' },
    { type: 'sql', db: 'film_center', start: 'INSERT INTO film_center.employees (first_name, last_name, estimated_net_worth)\nVALUES ("Robbie", 60000000, "Margot");', q: '<b>Zoek de fout.</b> Margot Robbie heeft een geschat vermogen van 60 miljoen. Zet de waarden in de juiste volgorde.', sol: 'INSERT INTO film_center.employees (first_name, last_name, estimated_net_worth)\nVALUES ("Margot", "Robbie", 60000000);', hint: 'Lees de veldnamen één voor één: voornaam, achternaam, vermogen.' },
    { type: 'sql', db: 'course_center', start: 'INSERT INTO course_center.courses (course_name, description)\nVALUES ("Python", "Leren programmeren in Python", 16);', q: '<b>Zoek de fout.</b> Voor de cursus Python zijn er <b>16</b> plaatsen. Er staan drie waarden, maar hoeveel velden? Verbeter de query.', sol: 'INSERT INTO course_center.courses (course_name, description, max_students)\nVALUES ("Python", "Leren programmeren in Python", 16);', hint: 'Er ontbreekt een veldnaam. Zoek in het ERD van course_center het veld voor het maximum aantal cursisten.' },
    { type: 'sql', db: 'digitech', q: 'Voeg deze rol toe aan de tabel <code>roles</code>:' + gegevens([['Naam', 'Data analyst'], ['Omschrijving', 'Onderzoekt gegevens.']]), sol: 'INSERT INTO digitech.roles (name, description)\nVALUES ("Data analyst", "Onderzoekt gegevens.");', hint: 'Velden: name en description. Vergeet het punt in de omschrijving niet.' },
    { type: 'sql', db: 'air_travel', q: 'Voeg piloot <b>Noor Claes</b> toe. Ze maakte <b>0</b> noodlandingen en heeft <b>640</b> vlieguren. Kies zelf de volgorde van de velden.', sol: 'INSERT INTO air_travel.pilots (first_name, last_name, number_of_emergency_landings, flying_hours)\nVALUES ("Noor", "Claes", 0, 640);', hint: 'Kijk goed welk getal bij flying_hours hoort en welk bij number_of_emergency_landings.' }
  ]
},
{
  id: 'veldtypes', title: 'Tekst, getallen en datums', chap: '8.3',
  goals: ['per veldtype de waarde juist opschrijven', 'een datum omzetten naar de structuur YYYY-MM-DD'],
  theory: `
<p>Elk veld heeft een <b>veldtype</b>. Dat type bepaalt hoe je de waarde moet schrijven. Je vindt het type in het ERD, naast de veldnaam.</p>
<table class="crud wide"><tr><th>varchar(n)<br>tekst</th><td>Tussen aanhalingstekens: <code>"Louise"</code>. Tussen de haakjes staat hoeveel tekens er maximaal in passen.</td></tr>
<tr><th>int, bigint<br>geheel getal</th><td>Zonder aanhalingstekens: <code>2450</code>. Geen punten of spaties in grote getallen: 94 miljoen is <code>94000000</code>.</td></tr>
<tr><th>decimal, double<br>kommagetal</th><td>Met een <b>punt</b>, niet met een komma: <code>55.5</code>.</td></tr>
<tr><th>date<br>datum</th><td>Tussen aanhalingstekens, als <b>YYYY-MM-DD</b>: <code>"2022-05-04"</code>.</td></tr>
<tr><th>datetime<br>datum en uur</th><td>Datum, spatie, uur: <code>"2022-05-04 14:30:00"</code>.</td></tr>
<tr><th>geen waarde</th><td><code>NULL</code>, zonder aanhalingstekens. Met aanhalingstekens is het gewoon het woord "NULL".</td></tr></table>
<h3>Datums: YYYY-MM-DD</h3>
<p>Eerst het jaar (4 cijfers), dan de maand (2 cijfers), dan de dag (2 cijfers). Zo zet je <i>4 mei 2022</i> om:</p>
{{anno:0}}
<p>Voeg nu een cursist toe met een tekst, een datum en een datum met uur:</p>
{{ex:0}}
<h3>Wat als je het fout doet?</h3>
<p>Voer uit, lees de foutmelding en verbeter de query zelf:</p>
{{ex:1}}
<h3>Kommagetallen</h3>
<p>De komma scheidt de waarden van elkaar. Schrijf je <code>2150,75</code>, dan denkt de server dat er <b>twee</b> waarden staan: 2150 en 75. Voer uit en lees de foutmelding:</p>
{{ex:2}}
<div class="tip"><b>Lees de opgave kritisch.</b> Soms moet je gegevens omvormen. In de tabel <code>animals</code> is <code>gender</code> een <code>varchar(1)</code>: er past maar één letter in. "Man" wordt dus <code>"m"</code>. En "55 kg" wordt <code>55</code>.</div>
<div class="tip"><b>Dubbele of enkele aanhalingstekens?</b> In MySQL mag je <code>"tekst"</code> en <code>'tekst'</code> schrijven. Komt er een apostrof in je tekst voor, gebruik dan dubbele: <code>"Rock 'n' roll"</code>. Plak geen query uit Word: daar worden aanhalingstekens vaak gekruld, en die begrijpt de server niet.</div>`,
  anno: [[
    ['2022', 'jaar, altijd 4 cijfers'],
    ['2022-05', 'streepje en de maand: mei = <b>05</b> (niet 5)'],
    ['"2022-05-04"', 'streepje en de dag: 4 = <b>04</b>. Zet alles tussen aanhalingstekens.']
  ]],
  examples: [
    { sql: 'INSERT INTO course_center.students (first_name, last_name, email, birth_date, registered_since)\nVALUES ("Lars", "Mertens", "lars.mertens@gmail.com", "2004-11-23", "2026-09-01 18:30:00");' },
    { sql: 'INSERT INTO course_center.students (first_name, last_name, email, birth_date)\nVALUES ("Lars", "Mertens", "lars.mertens@gmail.com", "23-11-2004");' },
    { sql: 'INSERT INTO digitech.employees (first_name, last_name, company_email, personal_email, date_of_birth, monthly_wages)\nVALUES ("Jef", "Wouters", "jef.wouters@digitech.com", "jef.wouters@gmail.com", "1999-03-08", 2150,75);' }
  ],
  ex: [
    { type: 'mc', q: 'Hoe schrijf je 7 december 2026 als datum in een query?', opts: ['"07-12-2026"', '2026-12-07', '"2026-12-07"', '"7 december 2026"'], a: 2, why: 'Jaar, maand, dag, en tussen aanhalingstekens.' },
    { type: 'mc', q: 'Een film kostte 15 miljoen. Wat schrijf je bij het veld budget (bigint)?', opts: ['"15 miljoen"', '15.000.000', '15000000', '15,000,000'], a: 2, why: 'Een geheel getal schrijf je zonder punten, komma\'s, spaties of tekst.' },
    { type: 'sql', db: 'music_library', q: 'Voeg het genre <b>Rock \'n\' roll</b> toe aan de tabel <code>genres</code>. Let op de apostrofs.', sol: 'INSERT INTO music_library.genres (name)\nVALUES ("Rock \'n\' roll");', hint: 'Er staan apostrofs in de tekst. Gebruik dus dubbele aanhalingstekens rond de tekst.' },
    { type: 'sql', db: 'course_center', q: 'Voeg deze cursist toe aan <code>students</code>:' + gegevens([['Voornaam', 'Amina'], ['Achternaam', 'El Idrissi'], ['E-mail', 'amina.elidrissi@outlook.com'], ['Geboortedatum', '9 februari 2003'], ['Geregistreerd op', '15 september 2026 om 19.45 uur']]), sol: 'INSERT INTO course_center.students (first_name, last_name, email, birth_date, registered_since)\nVALUES ("Amina", "El Idrissi", "amina.elidrissi@outlook.com", "2003-02-09", "2026-09-15 19:45:00");', hint: 'birth_date is een date: "2003-02-09". registered_since is een datetime: "2026-09-15 19:45:00".' },
    { type: 'sql', db: 'film_center', start: 'INSERT INTO film_center.films (title, budget, running_time_in_minutes, rating, release_date)\nVALUES (Inception, 160.000.000, "148 minuten", 8,8, 16-07-2010);', q: '<b>Zoek de vijf fouten.</b> <i>Inception</i> kostte 160 miljoen, duurt 148 minuten, heeft een rating van 8,8 en kwam uit op 16 juli 2010. Verbeter alle waarden.', sol: 'INSERT INTO film_center.films (title, budget, running_time_in_minutes, rating, release_date)\nVALUES ("Inception", 160000000, 148, 8.8, "2010-07-16");', hint: 'Tekst en datum tussen aanhalingstekens, getallen zonder punten of eenheid, kommagetal met een punt, datum als YYYY-MM-DD.' },
    { type: 'sql', db: 'digitech', q: 'Digitech werft iemand aan. Voeg toe aan <code>employees</code>:' + gegevens([['Voornaam', 'Yara'], ['Achternaam', 'Goossens'], ['E-mail werk', 'yara.goossens@digitech.com'], ['E-mail privé', 'yaragoossens@gmail.com'], ['Geboortedatum', '30 juni 1998'], ['In dienst sinds', '4 januari 2027'], ['Maandloon', '2389,50 euro']]), sol: 'INSERT INTO digitech.employees (first_name, last_name, company_email, personal_email, date_of_birth, recruit_date, monthly_wages)\nVALUES ("Yara", "Goossens", "yara.goossens@digitech.com", "yaragoossens@gmail.com", "1998-06-30", "2027-01-04", 2389.50);', hint: 'Zoek de veldnamen op in het ERD. Het loon schrijf je als 2389.50.' }
  ]
},
{
  id: 'verplicht', title: 'Verplichte velden, AI en default', chap: '8.3',
  goals: ['aflezen welke velden je moet invullen en welke je mag weglaten', 'voorspellen wat de server zelf invult'],
  theory: `
<p>Je hoeft niet altijd alle velden in te vullen. Wat mag en wat moet, hangt af van de <b>veldbeperkingen</b>. Dit is de structuur van de tabel <code>pilots</code>:</p>
{{struct:air_travel.pilots}}
<table class="crud wide"><tr><th>NN<br>not null</th><td>Het veld is <b>verplicht</b>. Er moet een waarde in staan.</td></tr>
<tr><th>AI<br>auto increment</th><td>De server geeft zelf het <b>volgende nummer</b>. Bijna altijd is dit het id.</td></tr>
<tr><th>default</th><td>De <b>standaardwaarde</b>: die vult de server in als je het veld weglaat.</td></tr></table>
<h3>Drie vragen per veld</h3>
<table class="crud"><tr><th>1</th><td>Heeft het veld <b>AI</b>? Laat het weg, of schrijf <code>NULL</code>.</td></tr>
<tr><th>2</th><td>Is het veld <b>NN</b> zonder standaardwaarde? Dan <b>moet</b> je het invullen.</td></tr>
<tr><th>3</th><td>In alle andere gevallen <b>mag</b> je het weglaten. De server vult dan de standaardwaarde in, of NULL als er geen is.</td></tr></table>
<h3>Voorbeeld: enkel het verplichte invullen</h3>
<p>Bij <code>pilots</code> zijn enkel <code>last_name</code> en <code>first_name</code> verplicht. Voorspel eerst: wat komt er bij <code>flying_hours</code>?</p>
{{ex:0}}
<p>De server vulde <b>0</b> in, want dat is de standaardwaarde. Het id koos hij ook zelf.</p>
<h3>Een verplicht veld vergeten</h3>
<p>De tabel <code>students</code> van <code>course_center</code>:</p>
{{struct:course_center.students}}
<p>Voer uit. Welk veld ontbreekt er?</p>
{{ex:1}}
<p>In Workbench lees je: <code>Field 'birth_date' doesn't have a default value</code>.</p>
<h3>Weglaten is niet hetzelfde als NULL</h3>
<p>Laat je <code>flying_hours</code> weg, dan krijg je 0. Schrijf je zelf <code>NULL</code>, dan zeg je: ik weet het niet. Vergelijk de twee nieuwe records:</p>
{{ex:2}}
<div class="tip"><b>Structuur opzoeken?</b> Klik bij een oefening op de naam van de databank. Je ziet dan het ERD, met daaronder de structuur van elke tabel. In Workbench klik je op het moersleuteltje naast de tabelnaam.</div>`,
  examples: [
    { sql: 'INSERT INTO air_travel.pilots (last_name, first_name)\nVALUES ("De Ridder", "Louise");' },
    { sql: 'INSERT INTO course_center.students (first_name, last_name, email)\nVALUES ("Lars", "Mertens", "lars.mertens@gmail.com");' },
    { sql: 'INSERT INTO air_travel.pilots (last_name, first_name)\nVALUES ("Weggelaten", "Test");\n\nINSERT INTO air_travel.pilots (last_name, first_name, flying_hours)\nVALUES ("Zelf NULL", "Test", NULL);' }
  ],
  ex: [
    { type: 'mc', q: 'Een veld is NOT NULL, heeft geen AI en geen standaardwaarde. Je laat het weg. Wat gebeurt er?', opts: ['De server vult 0 in', 'De server vult NULL in', 'Je krijgt een foutmelding en er wordt niets toegevoegd', 'De server vult een lege tekst in'], a: 2, why: 'Het veld is verplicht en de server kan zelf niets invullen. Dus weigert hij het hele record.' },
    { type: 'mc', q: 'In zoo.species is het hoogste id 15. Je voegt een soort toe zonder id. Welk id krijgt ze?', opts: ['0', '15', '16', 'NULL'], a: 2, why: 'AUTO_INCREMENT geeft het volgende nummer.' },
    { type: 'sql', db: 'course_center', q: 'Voeg de cursus <b>Fotografie</b> toe aan <code>courses</code>. Vul <b>enkel de naam</b> in. Kijk daarna in het resultaat hoeveel plaatsen de cursus kreeg.', sol: 'INSERT INTO course_center.courses (course_name)\nVALUES ("Fotografie");', hint: 'Het veld heet course_name. Het maximum heeft een standaardwaarde.' },
    { type: 'sql', db: 'film_center', q: 'Voeg <b>Florence Pugh</b> toe aan <code>employees</code>. Je kent haar geboortedatum (3 januari 1996), maar haar vermogen niet.', sol: 'INSERT INTO film_center.employees (first_name, last_name, date_of_birth)\nVALUES ("Florence", "Pugh", "1996-01-03");', hint: 'Laat estimated_net_worth gewoon weg. De datum schrijf je als YYYY-MM-DD.' },
    { type: 'sql', db: 'digitech', start: 'INSERT INTO digitech.employees (first_name, last_name, personal_email, date_of_birth)\nVALUES ("Milan", "Aerts", "milan.aerts@telenet.be", "2001-10-12");', q: '<b>Los de foutmelding op.</b> Milan krijgt het werkadres <code>milan.aerts@digitech.com</code> en verdient <b>2100</b> euro per maand. Voeg de ontbrekende velden toe.', sol: 'INSERT INTO digitech.employees (first_name, last_name, company_email, personal_email, date_of_birth, monthly_wages)\nVALUES ("Milan", "Aerts", "milan.aerts@digitech.com", "milan.aerts@telenet.be", "2001-10-12", 2100);', hint: 'De foutmelding noemt twee velden. Voeg ze toe bij de velden én op dezelfde plaats bij de waarden.' }
  ]
},
{
  id: 'zonderveldnamen', title: 'INSERT zonder veldnamen', chap: '8.3',
  goals: ['een INSERT schrijven zonder opsomming van de velden', 'uitleggen waarom mét veldnamen veiliger is'],
  theory: `
<p>De opsomming van de velden is <b>optioneel</b>: je mag ze weglaten. Maar dan gelden er strenge regels:</p>
<ul><li>je geeft een waarde voor <b>alle</b> velden van de tabel, <b>ook voor het id</b>;</li><li>in <b>precies dezelfde volgorde</b> als in de tabel.</li></ul>
<div class="syntax"><span class="lbl">Syntax: INSERT INTO zonder veldnamen</span><pre>INSERT INTO databasenaam.tabelnaam
VALUES ("waarde_voor_veld_1", "waarde_voor_veld_2", ...);</pre></div>
<h3>Voorbeeld</h3>
<p>De tabel <code>pilots</code> heeft vijf velden, in deze volgorde:</p>
{{struct:air_travel.pilots}}
<p>Dus geef je vijf waarden. Bij het id schrijf je <code>NULL</code>, zodat de server het nummer kiest:</p>
{{ex:0}}
<h3>Vergeet je het id?</h3>
<p>Dan klopt het aantal niet meer:</p>
{{ex:1}}
<h3>Wat kies je best?</h3>
<table class="crud wide"><tr><th>Mét veldnamen</th><td>Duidelijk om te lezen. Je kiest zelf welke velden je invult. Blijft werken als er later een veld bijkomt.</td></tr><tr><th>Zonder veldnamen</th><td>Korter, maar je moet de tabel uit het hoofd kennen. Komt er een veld bij, dan werkt je query niet meer.</td></tr></table>
<div class="tip"><b>Advies:</b> schrijf de veldnamen altijd, behalve als een oefening uitdrukkelijk vraagt om ze weg te laten.</div>`,
  examples: [
    { sql: 'INSERT INTO air_travel.pilots\nVALUES (NULL, "De Ridder", "Louise", 2450, 2);' },
    { sql: 'INSERT INTO air_travel.pilots\nVALUES ("De Ridder", "Louise", 2450, 2);' }
  ],
  ex: [
    { type: 'mc', q: 'De tabel animals heeft 7 velden. Je laat de veldnamen weg. Hoeveel waarden geef je?', opts: ['6, want het id mag je weglaten', '7, ook een waarde voor het id', 'Enkel de verplichte velden', 'Dat mag je zelf kiezen'], a: 1, why: 'Zonder veldnamen geef je voor elk veld een waarde. Voor het id schrijf je NULL.' },
    { type: 'sql', db: 'air_travel', need: { nocols: true }, start: 'INSERT INTO air_travel.classes\nVALUES (___, "first");', q: '<b>Vul aan.</b> Voeg de klasse <b>first</b> toe. De server kiest zelf het id.', sol: 'INSERT INTO air_travel.classes\nVALUES (NULL, "first");', hint: 'Wat schrijf je als de server zelf een nummer moet kiezen?' },
    { type: 'sql', db: 'digitech', need: { nocols: true }, q: 'Voeg de rol <b>Tester</b> toe aan <code>roles</code>, met omschrijving <b>Zoekt fouten in software.</b> Schrijf de query <b>zonder veldnamen</b>.', sol: 'INSERT INTO digitech.roles\nVALUES (NULL, "Tester", "Zoekt fouten in software.");', hint: 'Drie velden in deze volgorde: id, name, description.' },
    { type: 'sql', db: 'course_center', need: { nocols: true }, q: 'Voeg de cursus <b>Podcasts maken</b> toe aan <code>courses</code>, <b>zonder veldnamen</b>. Er is nog <b>geen omschrijving</b> en er zijn <b>12</b> plaatsen.', sol: 'INSERT INTO course_center.courses\nVALUES (NULL, "Podcasts maken", NULL, 12);', hint: 'Vier velden: course_id, course_name, description, max_students. Geen omschrijving = NULL, zonder aanhalingstekens.' },
    { type: 'sql', db: 'film_center', need: { cols: true }, start: 'INSERT INTO film_center.employees\nVALUES (NULL, "Pedro", "Pascal", "1975-04-02", NULL);', q: '<b>Herschrijf</b> deze query <b>mét veldnamen</b> en laat alles weg wat niet nodig is. Het record blijft hetzelfde.', sol: 'INSERT INTO film_center.employees (first_name, last_name, date_of_birth)\nVALUES ("Pedro", "Pascal", "1975-04-02");', hint: 'Het id en het onbekende vermogen mag je weglaten. Er blijven drie velden over.' }
  ]
},
{
  id: 'wachtwoorden', title: 'Wachtwoorden veilig bewaren', chap: '8.3.1',
  goals: ['uitleggen waarom je een wachtwoord nooit leesbaar bewaart', 'een klant met een versleuteld wachtwoord toevoegen'],
  theory: `
<p>Bekijk de klanten van <code>air_travel</code>. Wat valt je op bij het veld <code>password</code>?</p>
{{ex:0}}
<p>De wachtwoorden zijn <b>versleuteld</b> (geëncrypteerd). Wie de databank kan lezen, ziet dus niet welk wachtwoord iemand gebruikt. Dat is belangrijk: veel mensen gebruiken hetzelfde wachtwoord op meerdere websites, en databanken worden soms gestolen.</p>
<h3>Van wachtwoord naar versleutelde vorm</h3>
<table class="crud wide"><tr><th>Wat de klant typt</th><td><code>Zomer-2026!</code></td></tr><tr><th>Wat in de databank komt</th><td><code>${H1}</code></td></tr></table>
<p>Die omzetting gebeurt <b>voor</b> de INSERT, door de website of met een online hulpmiddel. De juiste naam voor zo'n omzetting is een <b>hash</b>: je kan ze niet terugdraaien. Als de klant inlogt, wordt het getypte wachtwoord opnieuw omgezet en vergeleken.</p>
<h3>De INSERT zelf</h3>
<p>Voor de server is de versleutelde vorm gewoon een lange tekst. Zet ze dus tussen aanhalingstekens. Hier mag je knippen en plakken:</p>
{{ex:1}}
<div class="tip"><b>Merk op:</b> het veld is een <code>varchar(62)</code>. De versleutelde tekst heeft 60 tekens, dus die past er net in. Ontbreekt er bij het kopiëren één teken, dan kan de klant nooit meer inloggen.</div>
<div class="tip"><b>Gebruik nooit je echte wachtwoord</b> om te oefenen, ook niet op een website die het voor je versleutelt.</div>`,
  examples: [
    { sql: 'SELECT * FROM air_travel.customers;' },
    { sql: 'INSERT INTO air_travel.customers (last_name, first_name, email, password)\nVALUES ("Hermans", "Kobe", "kobe.hermans@gmail.com", "' + H1 + '");' }
  ],
  ex: [
    { type: 'mc', q: 'Waarom bewaar je een wachtwoord versleuteld?', opts: ['Omdat het dan minder plaats inneemt', 'Omdat iemand die de databank kan lezen het wachtwoord dan niet kent', 'Omdat SQL geen leestekens toelaat', 'Omdat het veld password heet'], a: 1, why: 'Ook als de databank gestolen wordt, blijven de wachtwoorden onbekend.' },
    { type: 'sql', db: 'air_travel', q: 'Voeg deze klant toe aan <code>customers</code>. Kopieer het versleutelde wachtwoord.' + gegevens([['Voornaam', 'Fien'], ['Achternaam', 'Jacobs'], ['E-mail', 'fien.jacobs@telenet.be'], ['Wachtwoord', '<code>' + H2 + '</code>']]), sol: 'INSERT INTO air_travel.customers (last_name, first_name, email, password)\nVALUES ("Jacobs", "Fien", "fien.jacobs@telenet.be", "' + H2 + '");', hint: 'Velden: last_name, first_name, email en password. Alle vier zijn ze tekst.' },
    { type: 'sql', db: 'air_travel', q: '<b>Verzin zelf</b> een klant en voeg die toe aan <code>customers</code>. Kies een naam en een e-mailadres dat nog niet in de tabel staat. Gebruik als wachtwoord een van de versleutelde vormen uit deze les.', sol: 'INSERT INTO air_travel.customers (last_name, first_name, email, password)\nVALUES ("Voorbeeld", "Vera", "vera.voorbeeld@gmail.com", "' + H1 + '");', hint: 'Neem de query uit het voorbeeld en vervang de naam en het e-mailadres.',
      open: { table: 'air_travel.customers', test: function (r) {
        if (!/^\S+@\S+\.\S+$/.test(r.email)) return 'Je record werd toegevoegd, maar "' + r.email + '" lijkt geen e-mailadres. Staan je waarden in de juiste volgorde?';
        if (/@/.test(r.first_name + r.last_name)) return 'Er staat een e-mailadres in een naamveld. Kijk de volgorde na.';
        if (!r.first_name.trim() || !r.last_name.trim()) return 'Vul een voornaam en een achternaam in.';
        if (['karen.johnson@hotmail.com', 'peter.van.gent@telenet.be', 'muhammed.aslan@daily.co.uk', 'sonja.maes@proximus.be', 'sarah.wilson@gmail.com', 'danny.miller@outlook.com', 'nelly.davis@hotmail.com', 'elias.schneider@zdf.de'].indexOf(r.email.toLowerCase()) >= 0) return 'Dit e-mailadres is al van een andere klant.';
        if (!/^\$2[aby]\$\d\d\$[.\/A-Za-z0-9]{53}$/.test(r.password)) return 'Het wachtwoord is niet (volledig) versleuteld. Kopieer de hele tekst die begint met $2b$. Die telt 60 tekens, de jouwe ' + r.password.length + '.';
        return ''; } } }
  ]
},
{
  id: 'vreemdesleutel', title: 'Records met een vreemde sleutel', chap: '8.4',
  goals: ['een record toevoegen aan een tabel met een vreemde sleutel', 'eerst controleren of het gerelateerde record bestaat'],
  theory: `
<p>Tot nu toe koos je tabellen zonder vreemde sleutel. Een nieuwe <b>luchthaven</b> is lastiger. Kijk in het ERD naar <code>airports</code>:</p>
{{erd:air_travel}}
<p>In <code>airports</code> staat niet de naam van het land, maar <code>country_id</code>. Dat is een <b>vreemde sleutel</b>: een nummer dat verwijst naar een record in <code>countries</code>.</p>
<h3>Stap 1: zoek het id van het gerelateerde record</h3>
<p>We voegen <i>Berlin Brandenburg</i> toe, een luchthaven in Duitsland. Welk nummer heeft Duitsland?</p>
{{ex:0}}
<h3>Stap 2: gebruik dat id als vreemde sleutel</h3>
<p>Duitsland heeft id <b>1</b>. Dat nummer vul je in bij <code>country_id</code>:</p>
<div class="syntax"><span class="lbl">Syntax: INSERT INTO met vreemde sleutel</span><pre>INSERT INTO databasenaam.tabelnaam (veldnaam_1, veldnaam_2, vreemde_sleutel)
VALUES ("waarde_voor_veld_1", "waarde_voor_veld_2", vreemde_sleutel_waarde);</pre></div>
{{ex:1}}
<div class="tip"><b>Merk op:</b> bij <code>airports</code> is het id geen nummer maar een code van drie letters (<code>varchar(3)</code>). Er is geen AI, dus hier <b>moet</b> je het id zelf invullen.</div>
<h3>Wat als het nummer niet bestaat?</h3>
<p>Er is geen land met id 99. Voer uit:</p>
{{ex:2}}
<p>De server beschermt je: hij laat geen verwijzing toe naar iets wat niet bestaat. In Workbench begint de melding met <code>Cannot add or update a child row: a foreign key constraint fails</code>.</p>
<div class="tip"><b>Onthoud:</b> controleer altijd <b>eerst</b> of het record waarnaar je verwijst al bestaat.</div>`,
  examples: [
    { sql: 'SELECT id, name\nFROM air_travel.countries\nWHERE name = "Duitsland";' },
    { sql: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("BER", "Berlin Brandenburg", 1);' },
    { sql: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("BER", "Berlin Brandenburg", 99);' }
  ],
  ex: [
    { type: 'mc', q: 'Wat vul je in bij een vreemde sleutel?', opts: ['De naam van het gerelateerde record', 'De primaire sleutel (id) van het gerelateerde record', 'Altijd NULL', 'De naam van de gerelateerde tabel'], a: 1, why: 'De vreemde sleutel bevat dezelfde waarde als de primaire sleutel waarnaar hij verwijst.' },
    { type: 'sql', db: 'air_travel', q: '<b>Stap 1.</b> Je wil de luchthaven van Nice toevoegen. Zoek eerst het <code>id</code> van <b>Frankrijk</b> op. Toon enkel het veld <code>id</code>.', sol: 'SELECT id FROM air_travel.countries WHERE name = "Frankrijk";', hint: 'SELECT id FROM air_travel.countries WHERE name = ...' },
    { type: 'sql', db: 'air_travel', q: '<b>Stap 2.</b> Voeg nu de luchthaven toe:' + gegevens([['Code (id)', 'NCE'], ['Naam', "Nice Côte d'Azur Airport"], ['Land', 'Frankrijk (het nummer dat je net vond)']]), sol: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("NCE", "Nice Côte d\'Azur Airport", 7);', hint: 'Er staat een apostrof in de naam: gebruik dubbele aanhalingstekens. Frankrijk heeft id 7.' },
    { type: 'sql', db: 'music_library', q: 'Voeg het liedje <b>Umbrella</b> van <b>Rihanna</b> toe aan <code>songs</code>. Het genre is <b>Pop</b>. Zoek de twee nummers zelf op in <code>artists</code> en <code>genres</code>. Dat mag in dit vak of in de <a href="#databanken">zandbak</a>.', sol: 'INSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES ("Umbrella", 17, 1);', hint: 'Zoek op: SELECT id FROM music_library.artists WHERE name = "Rihanna"; en doe hetzelfde voor genres.' },
    { type: 'mc', q: 'Je krijgt de melding "a foreign key constraint fails". Wat is er waarschijnlijk mis?', opts: ['Je vergat een aanhalingsteken', 'Je verwijst naar een record dat niet bestaat', 'Je gaf te veel waarden op', 'De tabel bestaat niet'], a: 1, why: 'De waarde van de vreemde sleutel komt niet voor als primaire sleutel in de andere tabel.' }
  ]
},
{
  id: 'eerstouder', title: 'Eerst het gerelateerde record', chap: '8.4',
  goals: ['twee records in de juiste volgorde toevoegen', 'uitleggen waarom die volgorde belangrijk is'],
  theory: `
<p>Je wil de luchthaven van Madrid toevoegen. Maar bestaat Spanje al?</p>
{{ex:0}}
<p>Nul rijen: Spanje staat nog niet in de tabel. Je kan er dus niet naar verwijzen. De oplossing: voeg <b>eerst</b> het land toe en <b>daarna</b> de luchthaven.</p>
<div class="path"><span>countries</span><i>1. land toevoegen</i><span class="mid">airports</span><i>2. verwijst naar het land</i><span>klaar</span></div>
<h3>In drie stappen</h3>
{{anno:0}}
<p>Voer alles samen uit. Je ziet in beide tabellen een nieuw record:</p>
{{ex:1}}
<div class="tip"><b>In Workbench kan het nummer anders zijn.</b> Voegde je eerder al een land toe, of mislukte er een poging, dan slaat de server nummers over en krijgt Spanje bv. id 9 of 10. Kijk het id dus altijd eerst na. In de volgende les leer je hoe de server dat zelf doet.</div>
<h3>En in de omgekeerde volgorde?</h3>
<p>Voer uit en lees de foutmelding:</p>
{{ex:2}}
<div class="tip"><b>Vuistregel:</b> kijk naar het ERD. De tabel <b>zonder</b> FK komt eerst. De tabel <b>met</b> de FK komt daarna.</div>`,
  anno: [[
    ['INSERT INTO air_travel.countries (name)\nVALUES ("Spanje");', '<b>Stap 1.</b> Voeg het land toe.'],
    ['SELECT id FROM air_travel.countries\nWHERE name = "Spanje";', '<b>Stap 2.</b> Kijk welk id de server koos. Er waren 7 landen, dus het wordt <b>8</b>.'],
    ['INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("MAD", "Madrid-Barajas Airport", 8);', '<b>Stap 3.</b> Voeg de luchthaven toe met dat id als vreemde sleutel.']
  ]],
  examples: [
    { sql: 'SELECT * FROM air_travel.countries WHERE name = "Spanje";' },
    { sql: 'INSERT INTO air_travel.countries (name)\nVALUES ("Spanje");\n\nSELECT id FROM air_travel.countries WHERE name = "Spanje";\n\nINSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("MAD", "Madrid-Barajas Airport", 8);' },
    { sql: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("MAD", "Madrid-Barajas Airport", 8);\n\nINSERT INTO air_travel.countries (name)\nVALUES ("Spanje");' }
  ],
  ex: [
    { type: 'mc', q: 'Een nieuwe klant boekt een vlucht. In welke volgorde voeg je toe?', opts: ['Eerst reservations, dan customers', 'Eerst customers, dan reservations', 'De volgorde maakt niet uit', 'Enkel reservations'], a: 1, why: 'De reservatie verwijst naar de klant. Die moet dus al bestaan.' },
    { type: 'sql', db: 'music_library', start: 'INSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES ("Papaoutai", 22, 12);\n\nINSERT INTO music_library.artists (name)\nVALUES ("Stromae");', q: '<b>Zoek de fout.</b> Stromae is een nieuwe artiest en krijgt id 22. Waarom lukt dit niet? Verbeter het.', sol: 'INSERT INTO music_library.artists (name)\nVALUES ("Stromae");\n\nINSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES ("Papaoutai", 22, 12);', hint: 'Kijk naar de volgorde van de twee opdrachten.' },
    { type: 'sql', db: 'air_travel', q: 'Voeg <b>Italië</b> toe als land, en daarna de luchthaven <b>FCO</b> met de naam <b>Rome Fiumicino Airport</b>. Schrijf twee opdrachten na elkaar.', sol: 'INSERT INTO air_travel.countries (name)\nVALUES ("Italië");\n\nINSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("FCO", "Rome Fiumicino Airport", 8);', hint: 'Er zijn 7 landen. Welk id krijgt Italië?' },
    { type: 'sql', db: 'zoo', q: 'De dierentuin krijgt zijn eerste <b>Wasbeer</b>. Voeg de soort toe en daarna het dier. Let op de veldtypes!' + gegevens([['Naam', 'Rocky'], ['Geboortedatum', '2 april 2024'], ['Geslacht', 'man'], ['Gewicht', '7,4 kg'], ['Soort', 'Wasbeer'], ['Parkgebied', 'Amerika (id 5)']]), sol: 'INSERT INTO zoo.species (name)\nVALUES ("Wasbeer");\n\nINSERT INTO zoo.animals (name, date_of_birth, gender, weight, species_id, parkzone_id)\nVALUES ("Rocky", "2024-04-02", "m", 7.4, 16, 5);', hint: 'Er zijn 15 soorten, dus Wasbeer krijgt id 16. Geslacht is één letter: "m". Gewicht: 7.4' }
  ]
},
{
  id: 'subquery', title: 'De server het id laten opzoeken', chap: '8.4',
  goals: ['een subquery gebruiken om een vreemde sleutel te achterhalen', 'de twee regels voor zo\'n subquery toepassen'],
  theory: `
<p>Zelf een id opzoeken is extra werk en je kan je vergissen. De server kan dat <b>zelf</b> doen. Je gebruikt daarvoor een <b>subquery</b>: een SELECT in je INSERT.</p>
<h3>Voor en na</h3>
{{anno:0}}
<p>In gewone taal: <i>neem het id van het land met de naam Duitsland, en zet dat hier.</i></p>
<div class="syntax"><span class="lbl">Syntax: INSERT INTO met subquery</span><pre>INSERT INTO databasenaam.tabelnaam (veldnaam_1, veldnaam_2, vreemde_sleutel)
VALUES ("waarde_1", "waarde_2", (SELECT id FROM databasenaam.andere_tabel WHERE veld = "tekst"));</pre></div>
<h3>Stap voor stap</h3>
<p>Kijk vooral wat er bij <code>country_id</code> gebeurt:</p>
{{step:berlijn}}
<p>Voer uit:</p>
{{ex:0}}
<h3>Twee regels voor de subquery</h3>
<table class="crud"><tr><th>1</th><td>Ze staat <b>tussen haakjes</b>.</td></tr><tr><th>2</th><td>Ze geeft <b>maar één resultaatrecord</b> terug, met één veld: het id.</td></tr></table>
<div class="tip"><b>Tel je haakjes.</b> Op het einde staan er twee na elkaar: het eerste sluit de subquery, het tweede sluit VALUES. Dan pas komt de puntkomma: <code>));</code></div>
<h3>Zo bouw je ze op</h3>
<p>Schrijf eerst de subquery apart en test ze. Geeft ze één getal terug? Zet er dan haakjes rond en plak ze op de juiste plaats in je INSERT.</p>
{{ex:1}}`,
  anno: [[
    ['VALUES ("BER", "Berlin Brandenburg", 1);', '<b>Zelf opgezocht.</b> Je moet weten dat Duitsland nummer 1 is.'],
    ['VALUES ("BER", "Berlin Brandenburg", (SELECT id FROM air_travel.countries WHERE name = "Duitsland"));', '<b>De server zoekt het op.</b> Op de plaats van het getal staat nu een subquery tussen haakjes.']
  ]],
  examples: [
    { sql: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("BER", "Berlin Brandenburg", (SELECT id FROM air_travel.countries WHERE name = "Duitsland"));' },
    { sql: 'SELECT id FROM air_travel.countries WHERE name = "Canada";' }
  ],
  ex: [
    { type: 'mc', q: 'Waarom is een subquery beter dan zelf het id invullen?', opts: ['De query wordt korter', 'De query blijft juist, ook als het nummer in een andere databank anders is', 'Je hebt dan geen VALUES nodig', 'Een getal is bij een vreemde sleutel niet toegelaten'], a: 1, why: 'Je zoekt op de naam. Welk nummer daarbij hoort, vindt de server zelf.' },
    { type: 'sql', db: 'air_travel', need: { sub: 1 }, start: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("YUL", "Montréal-Trudeau Airport", (SELECT ___ FROM ___ WHERE name = ___));', q: '<b>Vul aan.</b> Voeg de luchthaven van Montréal toe. Die ligt in <b>Canada</b>.', sol: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("YUL", "Montréal-Trudeau Airport", (SELECT id FROM air_travel.countries WHERE name = "Canada"));', hint: 'Welk veld heb je nodig? Uit welke tabel? Van welk land?' },
    { type: 'sql', db: 'air_travel', need: { sub: 1 }, q: 'Voeg deze luchthaven toe. Laat de server het land opzoeken met een subquery.' + gegevens([['Code (id)', 'EIN'], ['Naam', 'Eindhoven Airport'], ['Land', 'Nederland']]), sol: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("EIN", "Eindhoven Airport", (SELECT id FROM air_travel.countries WHERE name = "Nederland"));', hint: 'Vertrek van het voorbeeld en vervang de code, de naam en het land.' },
    { type: 'sql', db: 'film_center', need: { sub: 1 }, q: 'Voeg deze film toe aan <code>films</code>. Zoek het id van de taal met een subquery.' + gegevens([['Titel', 'Amélie'], ['Release datum', '25 april 2001'], ['Rating', '8,3'], ['Originele taal', 'Frans'], ['Speelduur', '122 minuten'], ['Budget', '10 miljoen']]), sol: 'INSERT INTO film_center.films (title, budget, running_time_in_minutes, original_language, rating, release_date)\nVALUES ("Amélie", 10000000, 122, (SELECT id FROM film_center.languages WHERE name = "Frans"), 8.3, "2001-04-25");', hint: 'De vreemde sleutel heet original_language. Ze verwijst naar film_center.languages.' },
    { type: 'sql', db: 'music_library', need: { sub: 1 }, q: 'Voeg eerst de artiest <b>Angèle</b> toe. Voeg daarna haar liedje <b>Balance ton quoi</b> toe, met het genre Pop (id 1). Zoek het id van Angèle met een subquery.', sol: 'INSERT INTO music_library.artists (name)\nVALUES ("Angèle");\n\nINSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES ("Balance ton quoi", (SELECT id FROM music_library.artists WHERE name = "Angèle"), 1);', hint: 'Twee opdrachten. In de tweede: (SELECT id FROM music_library.artists WHERE name = "Angèle")' }
  ]
},
{
  id: 'meersub', title: 'Meerdere vreemde sleutels', chap: '8.4',
  goals: ['een record toevoegen met meerdere subqueries', 'een record in een tussentabel toevoegen'],
  theory: `
<p>Heeft een tabel meerdere vreemde sleutels? Dan schrijf je <b>één subquery per vreemde sleutel</b>. Kijk naar <code>animals</code>:</p>
{{erd:zoo}}
<p>Een dier verwijst naar een soort én naar een parkgebied. Je hebt dus twee subqueries nodig.</p>
<h3>Voorbeeld: leeuwin Nala</h3>
<table class="data"><tr><th>Naam</th><td>Nala</td></tr><tr><th>Geboortedatum</th><td>18 augustus 2023</td></tr><tr><th>Geslacht</th><td>vrouw</td></tr><tr><th>Gewicht</th><td>96,5 kg</td></tr><tr><th>Soort</th><td>Leeuw</td></tr><tr><th>Parkgebied</th><td>Afrika</td></tr></table>
{{step:nala}}
<p>Zet elke waarde op een eigen regel. Dan blijft de query leesbaar:</p>
{{ex:0}}
<h3>Zoeken op meer dan één veld</h3>
<p>Een persoon zoek je op met de voornaam <b>én</b> de achternaam. Zo ben je zeker dat je maar één persoon vindt. Voeg de voorwaarden samen met <code>AND</code>:</p>
{{ex:1}}
<h3>Een tussentabel</h3>
<p>Een tussentabel (zie deel 2) bestaat vaak <b>enkel</b> uit vreemde sleutels. Kijk naar <code>employee_roles</code> van <code>digitech</code>:</p>
{{erd:digitech}}
<p>Kato Verbruggen wordt ook <i>Full Stack developer</i>:</p>
{{ex:2}}`,
  examples: [
    { sql: 'INSERT INTO zoo.animals (name, date_of_birth, gender, weight, species_id, parkzone_id)\nVALUES (\n  "Nala",\n  "2023-08-18",\n  "v",\n  96.5,\n  (SELECT id FROM zoo.species WHERE name = "Leeuw"),\n  (SELECT id FROM zoo.parkzones WHERE name = "Afrika")\n);' },
    { sql: 'SELECT id\nFROM digitech.employees\nWHERE first_name = "Kato" AND last_name = "Verbruggen";' },
    { sql: 'INSERT INTO digitech.employee_roles (employee_id, role_id)\nVALUES (\n  (SELECT id FROM digitech.employees WHERE first_name = "Kato" AND last_name = "Verbruggen"),\n  (SELECT id FROM digitech.roles WHERE name = "Full Stack developer")\n);' }
  ],
  ex: [
    { type: 'mc', q: 'De tabel employment_contracts heeft de vreemde sleutels film, employee en role. Hoeveel subqueries heb je nodig?', opts: ['1', '2', '3', '4'], a: 2, why: 'Eén subquery per vreemde sleutel.' },
    { type: 'sql', db: 'music_library', need: { sub: 2 }, start: 'INSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES (\n  "Someone like you",\n  (SELECT id FROM music_library.artists WHERE ___),\n  (___)\n);', q: '<b>Vul aan.</b> Voeg <i>Someone like you</i> van <b>Adele</b> toe, met het genre <b>Soul</b>.', sol: 'INSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES (\n  "Someone like you",\n  (SELECT id FROM music_library.artists WHERE name = "Adele"),\n  (SELECT id FROM music_library.genres WHERE name = "Soul")\n);', hint: 'De tweede subquery lijkt op de eerste, maar zoekt in de tabel genres.' },
    { type: 'sql', db: 'zoo', need: { sub: 2 }, q: 'Voeg dit dier toe aan <code>animals</code>. Let op: sommige gegevens moet je anders schrijven dan ze hier staan!' + gegevens([['Naam', 'Shere Khan'], ['Geboortedatum', '11 november 2020'], ['Geslacht', 'man'], ['Gewicht', '210,75 kg'], ['Soort', 'Tijger'], ['Parkgebied', 'Azië']]), sol: 'INSERT INTO zoo.animals (name, date_of_birth, gender, weight, species_id, parkzone_id)\nVALUES ("Shere Khan", "2020-11-11", "m", 210.75, (SELECT id FROM zoo.species WHERE name = "Tijger"), (SELECT id FROM zoo.parkzones WHERE name = "Azië"));', hint: 'Geslacht is één letter, gewicht zonder kg en met een punt. Twee subqueries: species en parkzones.' },
    { type: 'sql', db: 'digitech', need: { sub: 2 }, q: '<b>Lisa Looyen</b> krijgt er een rol bij: <b>Creative director</b>. Voeg een record toe aan de tussentabel <code>employee_roles</code>.', sol: 'INSERT INTO digitech.employee_roles (employee_id, role_id)\nVALUES (\n  (SELECT id FROM digitech.employees WHERE first_name = "Lisa" AND last_name = "Looyen"),\n  (SELECT id FROM digitech.roles WHERE name = "Creative director")\n);', hint: 'Zoek de werknemer op voornaam AND achternaam, en de rol op naam.' },
    { type: 'sql', db: 'film_center', need: { sub: 3 }, q: 'Voeg dit contract toe aan <code>employment_contracts</code>:' + gegevens([['Film', 'Forrest Gump'], ['Werknemer', 'Tom Hanks'], ['Rol', 'acteur'], ['Startdatum', '9 augustus 1993'], ['Einddatum', '15 december 1993']]), sol: 'INSERT INTO film_center.employment_contracts (film, employee, role, start_date, end_date)\nVALUES (\n  (SELECT id FROM film_center.films WHERE title = "Forrest Gump"),\n  (SELECT id FROM film_center.employees WHERE first_name = "Tom" AND last_name = "Hanks"),\n  (SELECT id FROM film_center.roles WHERE name = "acteur"),\n  "1993-08-09",\n  "1993-12-15"\n);', hint: 'Drie subqueries: films (op title), employees (op first_name en last_name) en roles (op name).' }
  ]
},
{
  id: 'subfouten', title: 'Als de subquery misloopt', chap: '8.4',
  goals: ['de vier bekendste fouten met een subquery herkennen', 'die fouten zelf oplossen'],
  theory: `
<p>Een subquery mag maar <b>één resultaatrecord</b> teruggeven. Hier zie je wat er misgaat als dat niet zo is. Voer elk voorbeeld uit en lees de foutmelding.</p>
<h3>1. De subquery vindt te veel</h3>
<p>In <code>genres</code> staat <i>Hip Hop</i> twee keer, met een verschillend id:</p>
{{ex:0}}
<p>De server weet niet welk van de twee je bedoelt. In Workbench: <code>Subquery returns more than 1 row</code>.</p>
{{ex:1}}
<p><b>Oplossing:</b> maak de voorwaarde strenger, zodat er maar één record overblijft. Bijvoorbeeld <code>WHERE name = "Hip Hop" AND id = 7</code>. Nog beter: zorg dat er geen dubbele records in je tabel staan.</p>
<h3>2. De subquery vindt niets</h3>
<p>Er is een tikfout: het land heet <i>Duitsland</i>, niet <i>Duitslant</i>. De subquery geeft dan <b>NULL</b>. In Workbench: <code>Column 'country_id' cannot be null</code>.</p>
{{ex:2}}
<div class="tip"><b>Opgelet:</b> is de vreemde sleutel <b>niet verplicht</b>? Dan krijg je geen foutmelding, maar staat er stilletjes NULL in je record. Bekijk hieronder het veld <code>original_language</code>. De taal staat niet in de tabel <code>languages</code>.</div>
{{ex:3}}
<h3>3. De haakjes ontbreken</h3>
{{ex:4}}
<h3>4. De subquery geeft te veel velden terug</h3>
<p>Met <code>SELECT *</code> krijg je het hele record, maar er past maar één waarde in het vakje. Vraag enkel het id op.</p>
{{ex:5}}`,
  examples: [
    { sql: 'SELECT * FROM music_library.genres WHERE name = "Hip Hop";' },
    { sql: 'INSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES ("Lose yourself", 20, (SELECT id FROM music_library.genres WHERE name = "Hip Hop"));' },
    { sql: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("BER", "Berlin Brandenburg", (SELECT id FROM air_travel.countries WHERE name = "Duitslant"));' },
    { sql: 'INSERT INTO film_center.films (title, budget, original_language)\nVALUES ("Rundskop", 2000000, (SELECT id FROM film_center.languages WHERE name = "Nederlands"));' },
    { sql: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("BER", "Berlin Brandenburg", SELECT id FROM air_travel.countries WHERE name = "Duitsland");' },
    { sql: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("BER", "Berlin Brandenburg", (SELECT * FROM air_travel.countries WHERE name = "Duitsland"));' }
  ],
  ex: [
    { type: 'mc', q: 'Wat betekent "Subquery returns more than 1 row"?', opts: ['Je INSERT voegde meer dan één record toe', 'Je subquery vond meerdere records, terwijl er maar één mag zijn', 'Je schreef te veel haakjes', 'De tabel is vol'], a: 1, why: 'Maak de voorwaarde bij WHERE strenger, zodat er één record overblijft.' },
    { type: 'sql', db: 'zoo', need: { sub: 2 }, start: 'INSERT INTO zoo.animals (name, date_of_birth, gender, weight, species_id, parkzone_id)\nVALUES ("Melman", "2021-06-05", "m", 780, (SELECT id FROM zoo.species WHERE name = "Giraffe"), (SELECT id FROM zoo.parkzones WHERE name = "Afrika"));', q: '<b>Los de foutmelding op.</b> Kijk in de tabel <code>species</code> hoe de soort van Melman precies heet.', sol: 'INSERT INTO zoo.animals (name, date_of_birth, gender, weight, species_id, parkzone_id)\nVALUES ("Melman", "2021-06-05", "m", 780, (SELECT id FROM zoo.species WHERE name = "Giraf"), (SELECT id FROM zoo.parkzones WHERE name = "Afrika"));', hint: 'Voer in de zandbak uit: SELECT * FROM zoo.species;' },
    { type: 'sql', db: 'air_travel', need: { sub: 1 }, start: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("MAN", "Manchester Airport", (SELECT id FROM air_travel.countries WHERE name LIKE "Verenigd%"));', q: '<b>Los de foutmelding op.</b> Manchester ligt in het <b>Verenigd Koninkrijk</b>. Waarom vindt de subquery twee landen?', sol: 'INSERT INTO air_travel.airports (id, name, country_id)\nVALUES ("MAN", "Manchester Airport", (SELECT id FROM air_travel.countries WHERE name = "Verenigd Koninkrijk"));', hint: 'LIKE "Verenigd%" vindt ook de Verenigde Staten. Zoek op de volledige naam.' },
    { type: 'sql', db: 'film_center', need: { sub: 1 }, start: 'INSERT INTO film_center.films (title, budget, original_language, release_date)\nVALUES ("Parasite", 11000000, SELECT * FROM film_center.languages WHERE name = "Japans", "2019-05-30");', q: '<b>Zoek de twee fouten in de subquery</b> en verbeter ze. (In de databank staat Koreaans niet. Voor deze oefening laten we Japans staan.)', sol: 'INSERT INTO film_center.films (title, budget, original_language, release_date)\nVALUES ("Parasite", 11000000, (SELECT id FROM film_center.languages WHERE name = "Japans"), "2019-05-30");', hint: 'Regel 1: tussen haakjes. Regel 2: maar één veld, het id.' },
    { type: 'mc', q: 'Je voegt een film toe met een tikfout in de naam van de taal. Je krijgt geen foutmelding. Wat staat er bij original_language?', opts: ['De tikfout', '0', 'NULL', 'Het id van de taal die er het best op lijkt'], a: 2, why: 'De subquery vond niets. Het veld original_language is niet verplicht, dus NULL wordt aanvaard.' }
  ]
},
{
  id: 'herhaling', title: 'Herhaling: alles samen', chap: '8',
  goals: ['zelf beslissen welke velden, waarden en subqueries je nodig hebt', 'foutmeldingen uit Workbench begrijpen'],
  theory: `
<p>Je kent nu alles uit hoofdstuk 8. In deze les kies je zelf wat je nodig hebt. Zo bereid je je voor op de eindtoets.</p>
<h3>Stappenplan voor elke opgave</h3>
<table class="crud"><tr><th>1</th><td><b>Welke tabel?</b> Schrijf <code>INSERT INTO databank.tabel</code>.</td></tr>
<tr><th>2</th><td><b>Welke velden?</b> Bekijk de structuur: wat is verplicht, wat doet de server zelf?</td></tr>
<tr><th>3</th><td><b>Welke vorm?</b> Tekst en datums tussen aanhalingstekens, getallen niet. Datum als YYYY-MM-DD, kommagetal met een punt.</td></tr>
<tr><th>4</th><td><b>Vreemde sleutels?</b> Bestaat het gerelateerde record? Zo niet, voeg het eerst toe. Schrijf dan een subquery tussen haakjes.</td></tr>
<tr><th>5</th><td><b>Tel na.</b> Evenveel waarden als velden, in dezelfde volgorde? Alle haakjes gesloten?</td></tr>
<tr><th>6</th><td><b>Controleer.</b> Bekijk het nieuwe record.</td></tr></table>
<h3>Foutmeldingen van Workbench in het Nederlands</h3>
<table class="crud wide"><tr><th>Melding</th><td><b>Wat is er mis?</b></td></tr>
<tr><th>Column count doesn't match value count</th><td>Je hebt niet evenveel waarden als velden. Kijk ook na of je geen komma in een kommagetal schreef.</td></tr>
<tr><th>Field '...' doesn't have a default value</th><td>Je vergat een verplicht veld.</td></tr>
<tr><th>Column '...' cannot be null</th><td>Je schreef NULL bij een verplicht veld, of je subquery vond niets.</td></tr>
<tr><th>Unknown column '...'</th><td>Je vergat aanhalingstekens rond een tekst, of een veldnaam is fout geschreven.</td></tr>
<tr><th>Incorrect date value</th><td>De datum staat niet in de vorm YYYY-MM-DD, of de aanhalingstekens ontbreken.</td></tr>
<tr><th>Data too long for column</th><td>De tekst is te lang voor het veld, bv. "man" in een varchar(1).</td></tr>
<tr><th>Out of range value</th><td>Het getal is te groot voor het veld.</td></tr>
<tr><th>a foreign key constraint fails</th><td>Je verwijst naar een record dat niet bestaat.</td></tr>
<tr><th>Subquery returns more than 1 row</th><td>Je subquery vindt meerdere records.</td></tr>
<tr><th>Duplicate entry '...' for key 'PRIMARY'</th><td>Er bestaat al een record met dat id. Heb je de query misschien twee keer uitgevoerd?</td></tr></table>
<h3>Een laatste voorbeeld</h3>
<p>Peter Van Gent boekt vlucht 11 in economy voor 3 personen, op 5 mei 2021. Drie vreemde sleutels, maar het nummer van de vlucht is al gekend:</p>
{{ex:0}}`,
  examples: [
    { sql: 'INSERT INTO air_travel.reservations (reservation_date, number_of_persons, customer_id, flight_id, class_id)\nVALUES (\n  "2021-05-05",\n  3,\n  (SELECT id FROM air_travel.customers WHERE first_name = "Peter" AND last_name = "Van Gent"),\n  11,\n  (SELECT id FROM air_travel.classes WHERE name = "economy")\n);' }
  ],
  ex: [
    { type: 'mc', q: 'INSERT INTO zoo.species (name) VALUES (Panda); geeft een fout. Waarom?', opts: ['Het id ontbreekt', 'Er ontbreken aanhalingstekens rond Panda', 'De tabel species heeft een vreemde sleutel', 'Er moet NULL bij'], a: 1, why: 'Zonder aanhalingstekens denkt de server dat Panda een veldnaam is: Unknown column.' },
    { type: 'sql', db: 'course_center', q: 'Voeg cursist <b>Jonas Peeters</b> toe, geboren op <b>1 maart 2002</b>, met e-mailadres <code>jonas.peeters@gmail.com</code>. Vul enkel in wat je weet.', sol: 'INSERT INTO course_center.students (first_name, last_name, email, birth_date)\nVALUES ("Jonas", "Peeters", "jonas.peeters@gmail.com", "2002-03-01");', hint: 'registered_since is niet verplicht en is niet gegeven. Laat het weg.' },
    { type: 'sql', db: 'air_travel', need: { sub: 2 }, q: 'Voeg deze reservatie toe aan <code>reservations</code>. Gebruik subqueries voor de klant en de klasse.' + gegevens([['Datum van reservatie', '20 mei 2021'], ['Aantal personen', '2'], ['Klant', 'Sonja Maes'], ['Vlucht', 'nummer 12'], ['Klasse', 'business']]), sol: 'INSERT INTO air_travel.reservations (reservation_date, number_of_persons, customer_id, flight_id, class_id)\nVALUES (\n  "2021-05-20",\n  2,\n  (SELECT id FROM air_travel.customers WHERE first_name = "Sonja" AND last_name = "Maes"),\n  12,\n  (SELECT id FROM air_travel.classes WHERE name = "business")\n);', hint: 'Lijkt sterk op het laatste voorbeeld van deze les.' },
    { type: 'sql', db: 'air_travel', need: { sub: 1 }, q: 'Piloot <b>Vickie Anderson</b> krijgt een nieuwe vlucht. Voeg die toe aan <code>flights</code>. Er zijn geen tussenstops, dus dat veld mag je weglaten.' + gegevens([['Vertrek', '1 juli 2021 om 9.00 uur'], ['Aankomst', '1 juli 2021 om 10.15 uur'], ['Van', 'BRU'], ['Naar', 'LHR'], ['Piloot', 'Vickie Anderson']]), sol: 'INSERT INTO air_travel.flights (departure, arrival, departure_location, arrival_location, pilot_id)\nVALUES (\n  "2021-07-01 09:00:00",\n  "2021-07-01 10:15:00",\n  "BRU",\n  "LHR",\n  (SELECT id FROM air_travel.pilots WHERE first_name = "Vickie" AND last_name = "Anderson")\n);', hint: 'De luchthavens hebben een code als id: "BRU" en "LHR". Enkel voor de piloot heb je een subquery nodig.' },
    { type: 'sql', db: 'course_center', need: { sub: 2 }, q: 'Een nieuwe cursus, met meteen een eerste cursist. Voeg de cursus <b>Tekenen</b> toe (8 plaatsen). Schrijf daarna de cursist met het e-mailadres <code>toshi@gmail.com</code> in voor die cursus (tabel <code>enrollments</code>). Gebruik twee subqueries.', sol: 'INSERT INTO course_center.courses (course_name, max_students)\nVALUES ("Tekenen", 8);\n\nINSERT INTO course_center.enrollments (student_id, course_id)\nVALUES (\n  (SELECT student_id FROM course_center.students WHERE email = "toshi@gmail.com"),\n  (SELECT course_id FROM course_center.courses WHERE course_name = "Tekenen")\n);', hint: 'De primaire sleutels heten hier student_id en course_id, niet id.' },
    { type: 'sql', db: 'film_center', need: { sub: 3 }, q: '<b>Uitdaging.</b> Componist <b>John Williams</b> (geboren op 8 februari 1932) staat nog niet in de databank. Voeg hem toe aan <code>employees</code>. Voeg daarna zijn contract toe: hij werkte als <b>componist</b> aan <b>Jurassic Park</b>, van 1 februari 1993 tot 30 april 1993.', sol: 'INSERT INTO film_center.employees (first_name, last_name, date_of_birth)\nVALUES ("John", "Williams", "1932-02-08");\n\nINSERT INTO film_center.employment_contracts (film, employee, role, start_date, end_date)\nVALUES (\n  (SELECT id FROM film_center.films WHERE title = "Jurassic Park"),\n  (SELECT id FROM film_center.employees WHERE first_name = "John" AND last_name = "Williams"),\n  (SELECT id FROM film_center.roles WHERE name = "componist"),\n  "1993-02-01",\n  "1993-04-30"\n);', hint: 'Eerst de persoon, dan het contract met drie subqueries.' }
  ]
}
];

/* Eindtoets op rising_sun (hotel) */
var TEST = [
  { type: 'mc', p: 1, q: 'Met welk sleutelwoord voeg je een nieuw record toe aan een tabel?', opts: ['SELECT', 'INSERT', 'WHERE', 'JOIN'], a: 1 },
  { type: 'mc', p: 1, q: 'Hoe schrijf je 3 augustus 2027 in een query voor een veld van het type date?', opts: ['"03-08-2027"', '2027-08-03', '"2027-08-03"', '"3 augustus 2027"'], a: 2 },
  { type: 'mc', p: 1, q: 'Het veld id heeft AUTO_INCREMENT. Wat gebeurt er als je bij id de waarde NULL opgeeft?', opts: ['Je krijgt een foutmelding', 'Het id blijft leeg', 'De server kiest zelf het volgende nummer', 'Het id wordt 0'], a: 2 },
  { type: 'mc', p: 1, q: 'Je voegt een reservatie toe met guest = 50, maar er is geen gast met id 50. Wat gebeurt er?', opts: ['De server maakt gast 50 zelf aan', 'De server weigert het record', 'Het record wordt toegevoegd met NULL bij guest', 'De reservatie krijgt een andere gast'], a: 1 },
  { type: 'mc', p: 1, q: 'Je laat de server een vreemde sleutel opzoeken met een subquery bij VALUES. Aan welke twee regels moet die subquery voldoen?', opts: ['Tussen haakjes staan en maar één resultaatrecord teruggeven', 'Tussen aanhalingstekens staan en met een puntkomma eindigen', 'Met SELECT * beginnen en gesorteerd zijn', 'Een JOIN bevatten en tussen haakjes staan'], a: 0 },
  { type: 'sql', p: 1, db: 'rising_sun', q: 'Voeg de betaalmethode <b>Bancontact</b> toe aan de tabel <code>payment_methods</code>.', sol: 'INSERT INTO rising_sun.payment_methods (name)\nVALUES ("Bancontact");' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Voeg deze kamer toe aan de tabel <code>rooms</code>:' + gegevens([['Naam', 'Rubens Suite'], ['Dubbele bedden', '1'], ['Enkele bedden', '2'], ['Prijs', '225,50 euro']]), sol: 'INSERT INTO rising_sun.rooms (name, double_beds, single_beds, price)\nVALUES ("Rubens Suite", 1, 2, 225.50);' },
  { type: 'sql', p: 2, db: 'rising_sun', need: { nocols: true }, q: 'Voeg de kamer <b>Magritte Room</b> toe aan <code>rooms</code>, met 0 dubbele bedden, 2 enkele bedden en een prijs van 135 euro. Schrijf de query <b>zonder veldnamen</b>.', sol: 'INSERT INTO rising_sun.rooms\nVALUES (NULL, "Magritte Room", 0, 2, 135);' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Voeg deze gast toe aan <code>guests</code>. Het gsm-nummer is niet gekend. Je mag het versleutelde wachtwoord kopiëren.' + gegevens([['Voornaam', 'Lena'], ['Naam', 'Wouters'], ['E-mail', 'lena.wouters@gmail.com'], ['Wachtwoord', '<code>' + H1 + '</code>']]), sol: 'INSERT INTO rising_sun.guests (name, firstname, email, password)\nVALUES ("Wouters", "Lena", "lena.wouters@gmail.com", "' + H1 + '");' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Deze query geeft een foutmelding:<br><code>INSERT INTO rising_sun.rooms (name, double_beds, price) VALUES (Ensor Suite, 1, 189,95);</code><br>De kamer heet Ensor Suite, heeft 1 dubbel bed en <b>1 enkel bed</b> en kost 189,95 euro. Schrijf de juiste query.', sol: 'INSERT INTO rising_sun.rooms (name, double_beds, single_beds, price)\nVALUES ("Ensor Suite", 1, 1, 189.95);' },
  { type: 'sql', p: 3, db: 'rising_sun', q: 'Voeg deze reservatie toe aan <code>reservations</code>. De id\'s zijn gegeven, dus subqueries zijn hier niet nodig.' + gegevens([['Gast', 'id 4'], ['Kamer', 'id 5'], ['Aankomst', '14 februari 2027'], ['Vertrek', '16 februari 2027'], ['Volwassenen', '2'], ['Kinderen', '0'], ['Betaalmethode', 'id 3'], ['Gereserveerd op', '4 januari 2027 om 20.15 uur'], ['Totaalbedrag', '359,90 euro']]), sol: 'INSERT INTO rising_sun.reservations (guest, room, arrival_date, departure_date, adults, childs, payment_method, reservation_date, grand_total)\nVALUES (4, 5, "2027-02-14", "2027-02-16", 2, 0, 3, "2027-01-04 20:15:00", 359.90);' },
  { type: 'sql', p: 4, db: 'rising_sun', need: { sub: 3 }, q: 'Voeg deze reservatie toe. De query moet de drie vreemde sleutels zelf opzoeken met <b>subqueries</b>.' + gegevens([['Gast', 'Anouk Vandeput'], ['Kamer', 'Monet Room'], ['Aankomst', '9 april 2027'], ['Vertrek', '10 april 2027'], ['Volwassenen', '1'], ['Kinderen', '0'], ['Betaalmethode', 'PayPal'], ['Gereserveerd op', '1 maart 2027 om 8.30 uur'], ['Totaalbedrag', '179,95 euro']]), sol: 'INSERT INTO rising_sun.reservations (guest, room, arrival_date, departure_date, adults, childs, payment_method, reservation_date, grand_total)\nVALUES (\n  (SELECT id FROM rising_sun.guests WHERE firstname = "Anouk" AND name = "Vandeput"),\n  (SELECT id FROM rising_sun.rooms WHERE name = "Monet Room"),\n  "2027-04-09", "2027-04-10", 1, 0,\n  (SELECT id FROM rising_sun.payment_methods WHERE name = "PayPal"),\n  "2027-03-01 08:30:00", 179.95\n);' },
  { type: 'sql', p: 3, db: 'rising_sun', need: { sub: 1 }, q: 'Deze subquery vindt meer dan één kamer: <code>(SELECT id FROM rising_sun.rooms WHERE name LIKE "%Suite")</code>. De gast wil de <b>Dali Suite</b>. Voeg de reservatie toe, met een <b>juiste subquery</b> voor de kamer. Het aantal kinderen is niet gekend.' + gegevens([['Gast', 'id 6'], ['Kamer', 'Dali Suite'], ['Aankomst', '5 juli 2027'], ['Vertrek', '7 juli 2027'], ['Volwassenen', '2'], ['Betaalmethode', 'id 1'], ['Gereserveerd op', '20 mei 2027 om 12.00 uur'], ['Totaalbedrag', '421,90 euro']]), sol: 'INSERT INTO rising_sun.reservations (guest, room, arrival_date, departure_date, adults, payment_method, reservation_date, grand_total)\nVALUES (6, (SELECT id FROM rising_sun.rooms WHERE name = "Dali Suite"), "2027-07-05", "2027-07-07", 2, 1, "2027-05-20 12:00:00", 421.90);' },
  { type: 'sql', p: 5, db: 'rising_sun', need: { sub: 3 }, q: 'Het hotel aanvaardt voortaan <b>Apple Pay</b>. Schrijf <b>twee opdrachten</b> na elkaar: voeg eerst de betaalmethode toe en daarna deze reservatie. Zoek de vreemde sleutels op met <b>subqueries</b>.' + gegevens([['Gast', 'Tobi Hendriks'], ['Kamer', 'Picasso Suite'], ['Aankomst', '1 oktober 2027'], ['Vertrek', '4 oktober 2027'], ['Volwassenen', '2'], ['Kinderen', '1'], ['Betaalmethode', 'Apple Pay'], ['Gereserveerd op', '2 september 2027 om 17.05 uur'], ['Totaalbedrag', '510 euro']]), sol: 'INSERT INTO rising_sun.payment_methods (name)\nVALUES ("Apple Pay");\n\nINSERT INTO rising_sun.reservations (guest, room, arrival_date, departure_date, adults, childs, payment_method, reservation_date, grand_total)\nVALUES (\n  (SELECT id FROM rising_sun.guests WHERE firstname = "Tobi" AND name = "Hendriks"),\n  (SELECT id FROM rising_sun.rooms WHERE name = "Picasso Suite"),\n  "2027-10-01", "2027-10-04", 2, 1,\n  (SELECT id FROM rising_sun.payment_methods WHERE name = "Apple Pay"),\n  "2027-09-02 17:05:00", 510\n);' }
];

/* Stap voor stap: van veld naar waarde. r = waarde in het record; sub = uitvoer van de subquery */
var STEPS = {
  piloot: { t: 'air_travel.pilots', items: [
    { c: 'id', v: 'NULL', r: '9', say: 'De eerste waarde is <b>NULL</b>. Het veld <b>id</b> heeft auto increment. Er zijn 8 piloten, dus de server kiest zelf nummer <b>9</b>.' },
    { c: 'last_name', v: '"De Ridder"', r: 'De Ridder', say: 'De tweede waarde gaat naar het tweede veld: <b>last_name</b>. Het is tekst, dus ze staat tussen aanhalingstekens.' },
    { c: 'first_name', v: '"Louise"', r: 'Louise', say: 'De derde waarde gaat naar <b>first_name</b>. Ook tekst.' },
    { c: 'flying_hours', v: '2450', r: '2450', say: 'De vierde waarde gaat naar <b>flying_hours</b>. Een getal, dus zonder aanhalingstekens.' },
    { c: 'number_of_emergency_landings', v: '2', r: '2', say: 'De vijfde waarde gaat naar <b>number_of_emergency_landings</b>.' }] },
  berlijn: { t: 'air_travel.airports', items: [
    { c: 'id', v: '"BER"', r: 'BER', say: 'Het <b>id</b> van een luchthaven is een code van drie letters. Die geef je zelf op.' },
    { c: 'name', v: '"Berlin Brandenburg"', r: 'Berlin Brandenburg', say: 'De tweede waarde gaat naar <b>name</b>.' },
    { c: 'country_id', v: '(SELECT id FROM air_travel.countries WHERE name = "Duitsland")', r: '1', sub: 'countries', w: 'Duitsland', say: 'Op de plaats van de subquery komt haar resultaat: <b>1</b>. Dat nummer gaat naar <b>country_id</b>.' }] },
  nala: { t: 'zoo.animals', items: [
    { c: 'name', v: '"Nala"', r: 'Nala', say: 'De naam is tekst: tussen aanhalingstekens. Het <b>id</b> laten we weg, dat kiest de server.' },
    { c: 'date_of_birth', v: '"2023-08-18"', r: '2023-08-18', say: '18 augustus 2023 wordt <b>"2023-08-18"</b>.' },
    { c: 'gender', v: '"v"', r: 'v', say: 'In <b>gender</b> past maar één letter. Vrouw wordt <b>"v"</b>.' },
    { c: 'weight', v: '96.5', r: '96.5', say: '96,5 kg wordt <b>96.5</b>: met een punt en zonder eenheid.' },
    { c: 'species_id', v: '(SELECT id FROM zoo.species WHERE name = "Leeuw")', r: '2', sub: 'species', w: 'Leeuw', say: 'Het resultaat <b>2</b> gaat naar <b>species_id</b>.' },
    { c: 'parkzone_id', v: '(SELECT id FROM zoo.parkzones WHERE name = "Afrika")', r: '3', sub: 'parkzones', w: 'Afrika', say: 'Het resultaat <b>3</b> gaat naar <b>parkzone_id</b>.' }] }
};

/* cols: tabellen per kolom; rel: [tabel, vreemde sleutel, tabel, primaire sleutel] */
var ERD = {
  music_library: { cols: [['songs'], ['artists', 'genres']], rel: [['songs', 'artist_id', 'artists', 'id'], ['songs', 'genre_id', 'genres', 'id']], pk: {},
    txt: 'Eén artiest (artists) kan meerdere liedjes (songs) hebben. Eén genre (genres) kan bij meerdere liedjes horen.' },
  course_center: { cols: [['students'], ['enrollments'], ['courses']], rel: [['enrollments', 'student_id', 'students', 'student_id'], ['enrollments', 'course_id', 'courses', 'course_id']], pk: { students: ['student_id'], courses: ['course_id'], enrollments: ['student_id', 'course_id'] },
    txt: 'enrollments is de tussentabel. Eén cursist (students) kan meerdere inschrijvingen hebben, en één cursus (courses) ook.' },
  zoo: { cols: [['species'], ['animals'], ['parkzones']], rel: [['animals', 'species_id', 'species', 'id'], ['animals', 'parkzone_id', 'parkzones', 'id']], pk: {},
    txt: 'Eén diersoort (species) heeft meerdere dieren (animals). Eén parkgebied (parkzones) heeft meerdere dieren.' },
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
  music_library: { about: 'Een muziekbibliotheek met liedjes, artiesten en genres.', tables: { songs: 'liedjes', artists: 'artiesten', genres: 'genres' } },
  course_center: { about: 'Een cursuscentrum met cursisten, cursussen en inschrijvingen.', tables: { courses: 'cursussen', students: 'cursisten', enrollments: 'inschrijvingen, tussentabel' } },
  zoo: { about: 'Een dierentuin met dieren, diersoorten en parkgebieden.', tables: { animals: 'dieren', species: 'diersoorten', parkzones: 'parkgebieden' } },
  air_travel: { about: 'Een luchtvaartmaatschappij met vluchten, luchthavens, piloten en reservaties.', tables: { airports: 'luchthavens', classes: 'klassen', countries: 'landen', customers: 'klanten', flights: 'vluchten', pilots: 'piloten', reservations: 'reservaties' } },
  film_center: { about: 'Films, talen, medewerkers en hun contracten.', tables: { employees: 'medewerkers', employment_contracts: 'contracten', films: 'films', languages: 'talen', roles: 'rollen' } },
  digitech: { about: 'Een IT-bedrijf met werknemers en hun rollen.', tables: { employees: 'werknemers', employee_roles: 'tussentabel', roles: 'rollen' } },
  rising_sun: { about: 'Hotel Rising Sun met gasten, kamers, reservaties en betaalmethodes. Gebruikt in de eindtoets.', tables: { guests: 'gasten', rooms: 'kamers', reservations: 'reservaties', payment_methods: 'betaalmethodes' } }
};
if (typeof module !== 'undefined') module.exports = { STEPS: STEPS, LESSONS: LESSONS, TEST: TEST, ERD: ERD, DB_INFO: DB_INFO };

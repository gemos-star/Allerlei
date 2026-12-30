/* Leerinhoud deel 4: volgt de cursus "SQL deel 4 – H9 Data bijwerken en verwijderen" */
var gegevens = function (rows) { return '<table class="data">' + rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; };
var JOIN = [/\bjoin\b/i, 'los deze oefening op met een INNER JOIN.'], DADD = [/\bmysql_interval\b/i, 'gebruik hier de functie DATE_ADD of DATE_SUB.'];
var LESSONS = [
{
  id: 'wijzigen', title: 'Bestaande gegevens veranderen', chap: '9.1 – 9.2',
  goals: ['uitleggen wat UPDATE en DELETE doen', 'kiezen tussen SELECT, INSERT, UPDATE en DELETE'],
  theory: `
<p>In deel 3 voegde je <b>nieuwe</b> records toe. Maar gegevens veranderen ook: iemand verhuist, een prijs stijgt, een klant vertrekt. Daarvoor bestaan er twee opdrachten: <code>UPDATE</code> en <code>DELETE</code>.</p>
<table class="crud"><tr><th>SELECT</th><td><b>Opvragen.</b> Er verandert niets.</td></tr>
<tr><th>INSERT</th><td><b>Toevoegen.</b> Er komt een record bij.</td></tr>
<tr><th>UPDATE</th><td><b>Wijzigen.</b> Een bestaand record krijgt andere waarden. Het aantal records blijft gelijk.</td></tr>
<tr><th>DELETE</th><td><b>Verwijderen.</b> Een heel record verdwijnt uit de tabel.</td></tr></table>
<p>Pas je op je gsm je profielfoto aan? Dan voert de app een UPDATE uit. Verwijder je een bericht? Dan is dat vaak een DELETE.</p>
<h3>De databank zoo</h3>
<p>De voorbeelden in dit deel gebruiken vooral <code>zoo</code>. Dit is het ERD:</p>
{{erd:zoo}}
<p>Voer uit en bekijk de dieren. <b>Casper</b> kom je nog vaak tegen.</p>
{{ex:0}}
<div class="tip"><b>Op deze website kan er niets stukgaan.</b> Telkens als je op Uitvoeren klikt, start je weer van de originele databank. Je ziet meteen wat er in de tabel verandert.<br><br><b>In MySQL Workbench is dat anders.</b> Daar is een wijziging of verwijdering <b>definitief</b>. Er is geen knop om ze ongedaan te maken. Denk dus altijd na voor je op het bliksempje klikt.</div>
<div class="tip"><b>Werk je ook in Workbench?</b> Zorg dan dat deze databanken geïmporteerd zijn: <code>course_center</code> (in de cursus: <code>cvo_volt</code>), <code>zoo</code>, <code>film_center</code>, <code>digitech</code>, <code>air_travel</code> en <code>music_library</code>. Heb je alles verprutst? Importeer het SQL-bestand dan opnieuw.</div>`,
  examples: [{ sql: 'SELECT * FROM zoo.animals;' }],
  ex: [
    { type: 'mc', q: 'Een cursist krijgt een nieuw e-mailadres. Welke opdracht gebruik je?', opts: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'], a: 2, why: 'De cursist bestaat al. Je wijzigt enkel een waarde in het bestaande record.' },
    { type: 'mc', q: 'In de tabel animals staan 7 dieren. Je voert een UPDATE uit op 1 dier. Hoeveel records telt de tabel daarna?', opts: ['6', '7', '8', '1'], a: 1, why: 'UPDATE verandert waarden, maar er komt geen record bij en er gaat er geen weg.' },
    { type: 'sql', db: 'zoo', q: 'Voor je iets wijzigt, kijk je best eerst wat er staat. Vraag de <code>name</code> en het <code>weight</code> op van het dier met de naam <b>Roko</b>.', sol: 'SELECT name, weight\nFROM zoo.animals\nWHERE name = "Roko";', hint: 'SELECT veld1, veld2 FROM databank.tabel WHERE voorwaarde;' },
    { type: 'mc', q: 'Een dier verhuist naar een andere dierentuin en moet uit de tabel. Welke opdracht gebruik je?', opts: ['UPDATE', 'DELETE', 'SELECT', 'INSERT'], a: 1, why: 'Het hele record moet weg. Dat doet DELETE.' }
  ]
},
{
  id: 'update', title: 'UPDATE: je eerste wijziging', chap: '9.3',
  goals: ['een UPDATE-query opbouwen in drie stappen', 'één waarde in één record wijzigen'],
  theory: `
<div class="syntax"><span class="lbl">Syntax: UPDATE</span><pre>UPDATE databasenaam.tabelnaam
SET veldnaam_1 = waarde_1, veldnaam_2 = waarde_2
WHERE voorwaarde;</pre></div>
<p>Letterlijk vertaald: <i>werk deze tabel bij, zet dit veld op die waarde, enkel bij de records waar dit klopt.</i></p>
<h3>Voorbeeld: de geboortedatum van Casper</h3>
<p>Casper is niet op 5 februari 2017 geboren, maar op <b>5 januari 2017</b>. We verbeteren zijn record:</p>
{{anno:0}}
<h3>Stap voor stap</h3>
<p>Klik telkens op <b>Volgende stap</b> en kijk hoe de server de records één voor één bekijkt.</p>
{{step:casper}}
<h3>Voer de query nu zelf uit</h3>
<p>De gewijzigde waarde krijgt een gele kleur. De oude waarde staat er doorstreept bij.</p>
{{ex:0}}
<div class="tip"><b>Een UPDATE geeft geen resultatenset.</b> In Workbench zie je enkel de melding <code>1 row(s) affected</code>: er is één record gewijzigd. Wil je het resultaat daar zien, voer dan een SELECT uit. Hier tonen we de tabel automatisch.</div>
<h3>De waarden schrijf je zoals bij INSERT</h3>
<table class="crud wide"><tr><th>tekst en datum</th><td>Tussen aanhalingstekens: <code>"Casper"</code>, <code>"2017-01-05"</code></td></tr><tr><th>getal</th><td>Zonder aanhalingstekens en met een punt: <code>180.52</code></td></tr></table>
<h3>Twee keer een = teken</h3>
<p>Bij <b>SET</b> betekent <code>=</code>: <i>geef deze nieuwe waarde</i>. Bij <b>WHERE</b> betekent <code>=</code>: <i>is dit gelijk?</i> Wat wijzigt staat dus bij SET, wat je zoekt staat bij WHERE.</p>`,
  anno: [[
    ['UPDATE zoo.animals', '<b>Stap 1: in welke tabel?</b> Databanknaam, punt, tabelnaam.'],
    ['SET date_of_birth = "2017-01-05"', '<b>Stap 2: wat wordt de nieuwe waarde?</b> Veldnaam, is-teken, nieuwe waarde.'],
    ['WHERE name = "Casper";', '<b>Stap 3: bij welk record?</b> Enkel het dier met de naam Casper wordt gewijzigd.']
  ]],
  examples: [{ sql: 'UPDATE zoo.animals\nSET date_of_birth = "2017-01-05"\nWHERE name = "Casper";' }],
  ex: [
    { type: 'mc', q: 'Wat schrijf je na SET?', opts: ['De tabel die je wil wijzigen', 'Het veld en zijn nieuwe waarde', 'De voorwaarde', 'De oude waarde'], a: 1, why: 'SET veldnaam = nieuwe waarde. De voorwaarde komt bij WHERE.' },
    { type: 'sql', db: 'zoo', start: 'UPDATE zoo.animals\n___ weight = 55.2\n___ name = "Paplou";', q: '<b>Vul aan.</b> Olifant <b>Paplou</b> werd gewogen: ze weegt nu <b>55,2 kg</b>. Welke twee sleutelwoorden ontbreken?', sol: 'UPDATE zoo.animals\nSET weight = 55.2\nWHERE name = "Paplou";', hint: 'Eerst zeg je wat de nieuwe waarde wordt, daarna bij welk dier.' },
    { type: 'sql', db: 'film_center', start: 'UPDATE ___\nSET ___ = ___\nWHERE title = "The godfather";', q: '<b>Vul aan.</b> Het budget van <i>The godfather</i> was <b>6 miljoen</b>. Wijzig het in de tabel <code>films</code>.', sol: 'UPDATE film_center.films\nSET budget = 6000000\nWHERE title = "The godfather";', hint: 'databank.tabel, daarna het veld budget. Schrijf 6 miljoen voluit, zonder punten.' },
    { type: 'sql', db: 'course_center', q: 'Nu helemaal zelf. In de cursus <b>3D-tekenen 1</b> mogen voortaan <b>12</b> cursisten. Wijzig <code>max_students</code> in de tabel <code>courses</code>.', sol: 'UPDATE course_center.courses\nSET max_students = 12\nWHERE course_name = "3D-tekenen 1";', hint: 'UPDATE ... SET max_students = ... WHERE course_name = ...' },
    { type: 'sql', db: 'air_travel', q: 'De piloot met de achternaam <b>Hofman</b> heeft nu <b>1950</b> vlieguren. Pas zijn record aan in <code>pilots</code>.', sol: 'UPDATE air_travel.pilots\nSET flying_hours = 1950\nWHERE last_name = "Hofman";', hint: 'Klik op air_travel en zoek in het ERD de velden van pilots.' }
  ]
},
{
  id: 'where', title: 'WHERE: de juiste records kiezen', chap: '9.3',
  goals: ['voorspellen wat er gebeurt zonder WHERE', 'je voorwaarde eerst testen met SELECT', 'de melding over safe updates begrijpen'],
  theory: `
<p>De <code>WHERE</code> bepaalt <b>welke records</b> gewijzigd worden. Vergeet je die, dan wijzigt de server <b>alle</b> records van de tabel.</p>
<h3>Zonder WHERE gaat het mis</h3>
<p>We willen enkel Casper aanpassen, maar vergeten de WHERE. Voer uit en kijk wat er gebeurt:</p>
{{ex:0}}
<div class="tip"><b>Er komt geen foutmelding!</b> Voor de server is dit een prima opdracht. Alle dieren zijn nu op dezelfde dag geboren, en de juiste datums ben je kwijt.</div>
<h3>De veilige werkwijze</h3>
<table class="crud"><tr><th>1</th><td>Schrijf eerst een <b>SELECT</b> met je voorwaarde.</td></tr>
<tr><th>2</th><td>Kijk: zijn dit precies de records die je wil wijzigen?</td></tr>
<tr><th>3</th><td>Vervang <code>SELECT * FROM</code> door <code>UPDATE</code> en voeg <code>SET</code> toe. De WHERE blijft <b>dezelfde</b>.</td></tr></table>
<p>Alle dieren van meer dan 400 kg verhuizen naar het parkgebied met nummer 5. Eerst kijken, dan pas wijzigen:</p>
{{ex:1}}
{{ex:2}}
<h3>Alles uit deel 1 werkt ook hier</h3>
<p>Je mag dus <code>AND</code>, <code>OR</code>, <code>BETWEEN</code>, <code>LIKE</code>, <code>&lt;</code> en <code>&gt;</code> gebruiken. Een persoon zoek je best met de voornaam <b>én</b> de achternaam:</p>
{{ex:3}}
<h3>Safe updates in Workbench</h3>
<p>Workbench weigert standaard een UPDATE of DELETE als er in de WHERE geen <b>sleutelveld</b> (bv. het id) staat. Je krijgt dan <code>Error Code: 1175. You are using safe update mode...</code></p>
<p>Zo zet je die beveiliging uit:</p>
<div class="path"><span>Edit</span><i></i><span>Preferences</span><i></i><span>SQL Editor</span><i></i><span class="mid">Safe Updates uitvinken</span></div>
<p>Sluit daarna Workbench en open het opnieuw. Vanaf dan houdt niets je nog tegen als je de WHERE vergeet. Kijk dus zelf goed na!</p>`,
  examples: [
    { sql: 'UPDATE zoo.animals\nSET date_of_birth = "2017-01-05";' },
    { sql: 'SELECT * FROM zoo.animals\nWHERE weight > 400;' },
    { sql: 'UPDATE zoo.animals\nSET parkzone_id = 5\nWHERE weight > 400;' },
    { sql: 'UPDATE course_center.students\nSET email = "sofie.vdh@gmail.com"\nWHERE first_name = "Sofie" AND last_name = "Van Den Heuvel";' }
  ],
  ex: [
    { type: 'mc', q: 'UPDATE film_center.films SET rating = 9; Wat gebeurt er?', opts: ['Je krijgt een foutmelding', 'Enkel de eerste film krijgt rating 9', 'Alle films krijgen rating 9', 'Er verandert niets'], a: 2, why: 'Zonder WHERE geldt de wijziging voor alle records van de tabel.' },
    { type: 'sql', db: 'digitech', start: 'UPDATE digitech.employees\nSET monthly_wages = 2300;', q: '<b>Zoek de fout.</b> Enkel <b>Ali Maniers</b> krijgt een loon van 2300 euro. Voer de query eerst uit: wie krijgt er nu allemaal 2300 euro? Verbeter ze daarna.', sol: 'UPDATE digitech.employees\nSET monthly_wages = 2300\nWHERE first_name = "Ali" AND last_name = "Maniers";', hint: 'Voeg een WHERE toe met de voornaam AND de achternaam.' },
    { type: 'sql', db: 'air_travel', q: '<b>Stap 1: kijken.</b> Welke vluchten vertrekken in <b>JFK</b>? Vraag alle velden op uit <code>flights</code>.', sol: 'SELECT * FROM air_travel.flights\nWHERE departure_location = "JFK";', hint: 'Het veld heet departure_location. De luchthavens hebben een code als id.' },
    { type: 'sql', db: 'air_travel', q: '<b>Stap 2: wijzigen.</b> Alle vluchten die in <b>JFK</b> vertrekken, krijgen voortaan <b>1</b> tussenstop (<code>stopovers</code>).', sol: 'UPDATE air_travel.flights\nSET stopovers = 1\nWHERE departure_location = "JFK";', hint: 'Neem de WHERE van de vorige oefening precies over.' },
    { type: 'sql', db: 'course_center', q: 'Alle cursussen met <b>minder dan 15</b> plaatsen worden uitgebreid naar <b>15</b> plaatsen.', sol: 'UPDATE course_center.courses\nSET max_students = 15\nWHERE max_students < 15;', hint: 'Hetzelfde veld staat hier bij SET en bij WHERE.' },
    { type: 'sql', db: 'music_library', q: 'In <code>genres</code> staat <i>Hip Hop</i> twee keer. Geef enkel het genre met <b>id 13</b> de nieuwe naam <b>Rap</b>.', sol: 'UPDATE music_library.genres\nSET name = "Rap"\nWHERE id = 13;', hint: 'Zoek je op de naam, dan wijzig je ze allebei. Het id is wel uniek.' }
  ]
},
{
  id: 'meerdere', title: 'Meerdere velden tegelijk', chap: '9.3',
  goals: ['meerdere velden wijzigen met één UPDATE', 'een veld leegmaken met NULL'],
  theory: `
<p>Je kan in één opdracht meerdere velden van hetzelfde record wijzigen. Schrijf <code>SET</code> maar <b>één keer</b> en zet een <b>komma</b> tussen de velden.</p>
<h3>Voorbeeld</h3>
<p>Van <i>Dune: Part Two</i> ontbreken nog gegevens. De film bracht 714 miljoen op, duurt 166 minuten en krijgt een 8,5:</p>
{{anno:0}}
{{ex:0}}
<div class="tip"><b>Na de laatste waarde komt geen komma.</b> Een komma net voor WHERE is een van de meest gemaakte fouten.</div>
<h3>Opgelet: geen AND bij SET</h3>
<p>Bij WHERE combineer je voorwaarden met <code>AND</code>. Bij SET gebruik je altijd een <b>komma</b>. Voer uit en lees de melding:</p>
{{ex:1}}
<p>In Workbench is dit extra gevaarlijk: je krijgt er <b>geen</b> foutmelding, maar de speelduur van <i>Jaws</i> wordt 0. De server denkt namelijk dat je een vergelijking schrijft.</p>
<h3>Een veld leegmaken</h3>
<p>Wil je een waarde wissen? Zet het veld dan op <code>NULL</code>, zonder aanhalingstekens. Dat kan enkel als het veld <b>niet verplicht</b> is.</p>
{{ex:2}}
<p>Het veld <code>title</code> is wel verplicht. Voer uit:</p>
{{ex:3}}`,
  anno: [[
    ['UPDATE film_center.films', 'In welke tabel?'],
    ['SET box_office = 714000000,\n    running_time_in_minutes = 166,\n    rating = 8.5', 'Drie velden, met een <b>komma</b> ertussen. Zet elk veld op een eigen regel, dat leest makkelijker.'],
    ['WHERE title = "Dune: Part Two";', 'Bij welk record?']
  ]],
  examples: [
    { sql: 'UPDATE film_center.films\nSET box_office = 714000000,\n    running_time_in_minutes = 166,\n    rating = 8.5\nWHERE title = "Dune: Part Two";' },
    { sql: 'UPDATE film_center.films\nSET running_time_in_minutes = 130 AND rating = 8.5\nWHERE title = "Jaws";' },
    { sql: 'UPDATE film_center.films\nSET rating = NULL\nWHERE title = "Jaws";' },
    { sql: 'UPDATE film_center.films\nSET title = NULL\nWHERE title = "Jaws";' }
  ],
  ex: [
    { type: 'mc', q: 'Wat zet je tussen twee velden bij SET?', opts: ['AND', 'Een komma', 'Een puntkomma', 'Nog eens SET'], a: 1, why: 'SET veld1 = waarde1, veld2 = waarde2. AND gebruik je enkel in een voorwaarde.' },
    { type: 'sql', db: 'air_travel', start: 'UPDATE air_travel.pilots\nSET flying_hours = 520___ number_of_emergency_landings = ___\nWHERE last_name = "Legrand";', q: '<b>Vul aan.</b> Piloot <b>Legrand</b> heeft nu 520 vlieguren en maakte <b>1</b> noodlanding.', sol: 'UPDATE air_travel.pilots\nSET flying_hours = 520, number_of_emergency_landings = 1\nWHERE last_name = "Legrand";', hint: 'Op de eerste lege plaats komt één leesteken.' },
    { type: 'sql', db: 'air_travel', q: 'Klant <b>Nelly Davis</b> is getrouwd. Pas haar record aan in <code>customers</code>:' + gegevens([['Nieuwe achternaam', 'Baker'], ['Nieuw e-mailadres', 'nelly.baker@hotmail.com']]), sol: 'UPDATE air_travel.customers\nSET last_name = "Baker", email = "nelly.baker@hotmail.com"\nWHERE first_name = "Nelly" AND last_name = "Davis";', hint: 'Bij WHERE gebruik je nog de oude naam, want die staat nu in de tabel.' },
    { type: 'sql', db: 'course_center', start: 'UPDATE course_center.courses\nSET course_name = Webdesign AND max_students = 18,\nWHERE course_name = "websiteproductie 1";', q: '<b>Zoek de drie fouten.</b> De cursus <i>websiteproductie 1</i> heet voortaan <b>Webdesign</b> en krijgt <b>18</b> plaatsen.', sol: 'UPDATE course_center.courses\nSET course_name = "Webdesign", max_students = 18\nWHERE course_name = "websiteproductie 1";', hint: 'Kijk naar de aanhalingstekens, naar AND en naar de laatste komma.' },
    { type: 'sql', db: 'course_center', q: 'De omschrijving van de cursus <b>webanimatie 1</b> klopt niet meer. Maak het veld <code>description</code> leeg.', sol: 'UPDATE course_center.courses\nSET description = NULL\nWHERE course_name = "webanimatie 1";', hint: 'Leeg = NULL, zonder aanhalingstekens.' },
    { type: 'sql', db: 'digitech', q: '<b>Lisa Looyen</b> krijgt een nieuw privé-adres en had een functioneringsgesprek. Pas haar record aan in <code>employees</code>:' + gegevens([['E-mail privé', 'lisa.looyen@telenet.be'], ['Laatste gesprek', '12 oktober 2026 om 14.30 uur']]), sol: 'UPDATE digitech.employees\nSET personal_email = "lisa.looyen@telenet.be",\n    last_performance_interview = "2026-10-12 14:30:00"\nWHERE first_name = "Lisa" AND last_name = "Looyen";', hint: 'Het veld last_performance_interview is een datetime: "2026-10-12 14:30:00".' }
  ]
},
{
  id: 'rekenen', title: 'Rekenen met de oude waarde', chap: '9.3.1',
  goals: ['een waarde verhogen of verlagen met een berekening', 'een percentage omzetten naar een vermenigvuldiging'],
  theory: `
<p>Soms ken je de nieuwe waarde niet, maar weet je wel <b>hoe ze verandert</b>: elk dier 2,5 kg erbij, elk loon 3% omhoog. Je laat de server dan rekenen met de <b>oude</b> waarde.</p>
<h3>Voorbeeld: 2,5 kg erbij</h3>
{{anno:0}}
{{ex:0}}
<div class="tip"><b>Herhaal de veldnaam.</b> <code>SET weight = 2.5</code> betekent: het gewicht wordt 2,5 kg. <code>SET weight = weight + 2.5</code> betekent: neem het oude gewicht en tel er 2,5 bij op. De schrijfwijze <code>+=</code> uit andere programmeertalen bestaat niet in SQL.</div>
<h3>Percentages</h3>
<p>Het teken <code>%</code> kan je niet gebruiken om te rekenen. Je vermenigvuldigt met een getal:</p>
<table class="crud wide"><tr><th>verandering</th><td><b>berekening</b></td><td><b>vermenigvuldig met</b></td></tr>
<tr><th>+ 20%</th><td>100% + 20% = 120%</td><td><code>1.20</code></td></tr>
<tr><th>+ 5%</th><td>100% + 5% = 105%</td><td><code>1.05</code></td></tr>
<tr><th>+ 2,5%</th><td>100% + 2,5% = 102,5%</td><td><code>1.025</code></td></tr>
<tr><th>− 5%</th><td>100% − 5% = 95%</td><td><code>0.95</code></td></tr>
<tr><th>− 1,5%</th><td>100% − 1,5% = 98,5%</td><td><code>0.985</code></td></tr></table>
<p>Alle werknemers die minder dan 2100 euro verdienen, krijgen 2,5% opslag:</p>
{{ex:1}}
<div class="tip"><b>Afronden gebeurt vanzelf.</b> Het veld <code>monthly_wages</code> heeft het type <code>double(7,2)</code>. De server bewaart dus hoogstens 2 cijfers na de komma.</div>
<h3>Wat als je twee keer uitvoert?</h3>
<p>Bij een vaste waarde maakt dat niet uit. Bij een berekening wel: dan krijgt iedereen <b>twee keer</b> opslag. Klik in Workbench dus maar één keer op het bliksempje.</p>`,
  anno: [[
    ['UPDATE zoo.animals', 'In welke tabel?'],
    ['SET weight = weight + 2.5', 'Links staat het veld dat verandert. Rechts staat de berekening: <b>oude waarde + 2.5</b>. Gebruik een punt, geen komma.'],
    ['WHERE name = "Kipa";', 'Enkel bij Kipa.']
  ]],
  examples: [
    { sql: 'UPDATE zoo.animals\nSET weight = weight + 2.5\nWHERE name = "Kipa";' },
    { sql: 'UPDATE digitech.employees\nSET monthly_wages = monthly_wages * 1.025\nWHERE monthly_wages < 2100;' }
  ],
  ex: [
    { type: 'mc', q: 'Een prijs daalt met 3%. Waarmee vermenigvuldig je?', opts: ['0.03', '1.03', '0.97', '3%'], a: 2, why: '100% − 3% = 97%, dus maal 0.97.' },
    { type: 'mc', q: 'Een loon van 2000 euro moet met 4% stijgen. Wat doet SET monthly_wages = 1.04 ?', opts: ['Het loon wordt 2080 euro', 'Het loon wordt 1,04 euro', 'Je krijgt een foutmelding', 'Het loon blijft 2000 euro'], a: 1, why: 'De veldnaam ontbreekt in de berekening. Het moet zijn: monthly_wages = monthly_wages * 1.04.' },
    { type: 'sql', db: 'air_travel', alt: 'UPDATE air_travel.flights SET stopovers = stopovers + 2;', start: 'UPDATE air_travel.flights\nSET stopovers = ___ + 1\nWHERE departure_location = "BRU";', q: '<b>Vul aan.</b> Alle vluchten die in <b>BRU</b> vertrekken, krijgen <b>één tussenstop extra</b>.', sol: 'UPDATE air_travel.flights\nSET stopovers = stopovers + 1\nWHERE departure_location = "BRU";', hint: 'Herhaal de veldnaam.' },
    { type: 'sql', db: 'air_travel', alt: 'UPDATE air_travel.pilots SET flying_hours = flying_hours + 7;', q: 'Alle piloten volgden een training van <b>10 uur</b>. Tel die bij de vlieguren van <b>elke</b> piloot.', sol: 'UPDATE air_travel.pilots\nSET flying_hours = flying_hours + 10;', hint: 'Het gaat om alle piloten. Heb je dan een WHERE nodig?' },
    { type: 'sql', db: 'film_center', alt: 'UPDATE film_center.films SET budget = budget + 300000 WHERE id < 3;', q: 'Verhoog het <code>budget</code> van alle films met een budget <b>onder 10 miljoen</b> met <b>10%</b>.', sol: 'UPDATE film_center.films\nSET budget = budget * 1.10\nWHERE budget < 10000000;', hint: '100% + 10% = 110%, dus maal 1.10.' },
    { type: 'sql', db: 'digitech', alt: 'UPDATE digitech.employees SET monthly_wages = monthly_wages + 100;', q: 'Wie meer dan <b>2500</b> euro per maand verdient, levert <b>3,5%</b> loon in.', sol: 'UPDATE digitech.employees\nSET monthly_wages = monthly_wages * 0.965\nWHERE monthly_wages > 2500;', hint: '100% − 3,5% = 96,5%.' },
    { type: 'sql', db: 'zoo', alt: 'UPDATE zoo.animals SET weight = weight + 1;', start: 'UPDATE zoo.animals\nSET weight = weight - 1,75\nWHERE name = "Pasta";', q: '<b>Los de foutmelding op.</b> Pasta is 1,75 kg vermagerd.', sol: 'UPDATE zoo.animals\nSET weight = weight - 1.75\nWHERE name = "Pasta";', hint: 'De komma scheidt velden van elkaar. Hoe schrijf je een kommagetal in SQL?' }
  ]
},
{
  id: 'datums', title: 'Rekenen met datums: DATE_ADD', chap: '9.3.1',
  goals: ['een datum vervroegen of verlaten met DATE_ADD en DATE_SUB', 'de juiste tijdseenheid kiezen'],
  theory: `
<p>Een datum opschuiven is lastiger dan een getal verhogen: niet elke maand heeft evenveel dagen. Daarom bestaat er een functie: <code>DATE_ADD()</code>.</p>
<div class="syntax"><span class="lbl">Syntax: DATE_ADD</span><pre>DATE_ADD(datum, INTERVAL aantal EENHEID)</pre></div>
<table class="crud wide"><tr><th>datum</th><td>Meestal een veldnaam. Die schrijf je <b>zonder</b> aanhalingstekens.</td></tr>
<tr><th>INTERVAL</th><td>Dit woord staat er altijd. Het betekent: een periode van ...</td></tr>
<tr><th>aantal</th><td>Hoeveel?</td></tr>
<tr><th>EENHEID</th><td><code>DAY</code>, <code>WEEK</code>, <code>MONTH</code>, <code>YEAR</code>, en ook <code>HOUR</code> of <code>MINUTE</code>. Altijd in het <b>enkelvoud</b>: <code>INTERVAL 3 DAY</code>.</td></tr></table>
<h3>Eerst uitproberen met SELECT</h3>
<p>Met een SELECT zie je wat de functie teruggeeft, zonder iets te wijzigen:</p>
{{ex:0}}
<h3>Daarna gebruiken in UPDATE</h3>
<p>Roko blijkt 3 dagen later geboren te zijn dan gedacht. De nieuwe datum is de oude datum plus 3 dagen:</p>
{{anno:0}}
{{ex:1}}
<h3>Vroeger in de tijd: DATE_SUB</h3>
<p>Met <code>DATE_SUB()</code> trek je een periode af. Het contract met id 10 begon 2 maanden vroeger:</p>
{{ex:2}}
<div class="tip"><b>Vergeet SET veldnaam = niet.</b> <code>DATE_ADD</code> rekent enkel een datum uit. Pas door <code>SET start_date = ...</code> wordt die ook bewaard.</div>
<div class="tip"><b>Einde van de maand?</b> 31 januari plus 1 maand wordt 28 februari (of 29 in een schrikkeljaar). De server kiest dan de laatste dag van de maand.</div>`,
  anno: [[
    ['UPDATE zoo.animals', 'In welke tabel?'],
    ['SET date_of_birth =\n    DATE_ADD(date_of_birth, INTERVAL 3 DAY)', 'Nieuwe datum = <b>oude datum + 3 dagen</b>. De veldnaam staat er dus twee keer.'],
    ['WHERE name = "Roko";', 'Enkel bij Roko.']
  ]],
  examples: [
    { sql: 'SELECT name, date_of_birth, DATE_ADD(date_of_birth, INTERVAL 3 DAY)\nFROM zoo.animals;' },
    { sql: 'UPDATE zoo.animals\nSET date_of_birth = DATE_ADD(date_of_birth, INTERVAL 3 DAY)\nWHERE name = "Roko";' },
    { sql: 'UPDATE film_center.employment_contracts\nSET start_date = DATE_SUB(start_date, INTERVAL 2 MONTH)\nWHERE id = 10;' }
  ],
  ex: [
    { type: 'mc', q: 'Een contract wordt met 18 maanden verlengd. Wat schrijf je?', opts: ['DATE_ADD(end_date, 18)', 'DATE_ADD(end_date, INTERVAL 18 MONTHS)', 'DATE_ADD(end_date, INTERVAL 18 MONTH)', 'DATE_ADD("end_date", INTERVAL 18 MONTH)'], a: 2, why: 'Met INTERVAL, de eenheid in het enkelvoud en de veldnaam zonder aanhalingstekens.' },
    { type: 'sql', db: 'zoo', alt: 'UPDATE zoo.animals SET date_of_birth = "2019-03-10";', need: { re: [DADD] }, start: 'UPDATE zoo.animals\nSET date_of_birth = DATE_ADD(___, INTERVAL ___ ___)\nWHERE name = "Tara";', q: '<b>Vul aan.</b> Tara is <b>1 maand later</b> geboren dan in de tabel staat.', sol: 'UPDATE zoo.animals\nSET date_of_birth = DATE_ADD(date_of_birth, INTERVAL 1 MONTH)\nWHERE name = "Tara";', hint: 'Eerst de veldnaam, daarna het aantal en de eenheid (MONTH).' },
    { type: 'sql', db: 'digitech', alt: 'UPDATE digitech.employees SET recruit_date = "2010-10-10";', need: { re: [DADD] }, q: '<b>Mark Van Krieken</b> kwam <b>2 weken later</b> in dienst dan in de tabel staat. Pas <code>recruit_date</code> aan.', sol: 'UPDATE digitech.employees\nSET recruit_date = DATE_ADD(recruit_date, INTERVAL 2 WEEK)\nWHERE first_name = "Mark" AND last_name = "Van Krieken";', hint: 'INTERVAL 2 WEEK (enkelvoud).' },
    { type: 'sql', db: 'film_center', alt: 'UPDATE film_center.films SET release_date = "2001-01-03";', need: { re: [DADD] }, q: 'De film <b>Jaws</b> kwam <b>5 dagen vroeger</b> uit. Pas <code>release_date</code> aan.', sol: 'UPDATE film_center.films\nSET release_date = DATE_SUB(release_date, INTERVAL 5 DAY)\nWHERE title = "Jaws";', hint: 'Vroeger = aftrekken. Gebruik DATE_SUB.' },
    { type: 'sql', db: 'air_travel', alt: 'UPDATE air_travel.flights SET departure = "2021-07-01 23:00:00", arrival = "2021-07-02 01:00:00";', need: { re: [DADD] }, q: 'Vlucht met <b>id 8</b> heeft <b>2 uur</b> vertraging. Verlaat zowel het vertrek (<code>departure</code>) als de aankomst (<code>arrival</code>).', sol: 'UPDATE air_travel.flights\nSET departure = DATE_ADD(departure, INTERVAL 2 HOUR),\n    arrival = DATE_ADD(arrival, INTERVAL 2 HOUR)\nWHERE id = 8;', hint: 'Twee velden bij SET, met een komma ertussen. De eenheid is HOUR.' },
    { type: 'sql', db: 'course_center', start: 'UPDATE course_center.students\nSET birth_date = DATE_ADD("birth_date", 1 YEARS)\nWHERE first_name = "Levi";', alt: 'UPDATE course_center.students SET birth_date = "2000-05-06";', need: { re: [DADD] }, q: '<b>Zoek de drie fouten.</b> Levi is <b>1 jaar later</b> geboren.', sol: 'UPDATE course_center.students\nSET birth_date = DATE_ADD(birth_date, INTERVAL 1 YEAR)\nWHERE first_name = "Levi";', hint: 'Kijk naar de aanhalingstekens, een vergeten woord en het meervoud.' }
  ]
},
{
  id: 'updatejoin', title: 'UPDATE met INNER JOIN', chap: '9.3.1',
  goals: ['records wijzigen op basis van gegevens uit een andere tabel', 'de JOIN op de juiste plaats zetten'],
  theory: `
<p>Alle dieren in <b>Afrika</b> zijn 3 kg zwaarder geworden. Maar in <code>animals</code> staat geen <i>Afrika</i>, enkel een nummer: <code>parkzone_id</code>. De naam staat in <code>parkzones</code>. Je hebt dus een <b>JOIN</b> nodig, net als in deel 2.</p>
<div class="syntax"><span class="lbl">Syntax: UPDATE met INNER JOIN</span><pre>UPDATE databasenaam.tabel_A AS a
INNER JOIN databasenaam.tabel_B AS b ON a.vreemde_sleutel = b.primaire_sleutel
SET a.veldnaam = waarde
WHERE b.veldnaam = "tekst";</pre></div>
<p><b>De JOIN komt meteen na de tabel die je wijzigt, dus voor SET.</b></p>
{{anno:0}}
<h3>Stap voor stap</h3>
{{step:afrika}}
{{ex:0}}
<div class="tip"><b>Zet de alias voor elk veld.</b> Beide tabellen hebben een veld <code>name</code>. Zonder alias weet de server niet welk je bedoelt.</div>
<h3>Zo bouw je hem op</h3>
<p>Begin weer met een SELECT. Klopt de lijst? Dan maak je er een UPDATE van. Het stuk met de JOIN en de WHERE blijft gelijk:</p>
{{ex:1}}
<h3>Via een tussentabel</h3>
<p>Je mag ook twee keer joinen. Alle <i>junior backend developers</i> van <code>digitech</code> krijgen 100 euro opslag:</p>
{{erd:digitech}}
{{ex:2}}`,
  anno: [[
    ['UPDATE zoo.animals AS a', 'In deze tabel wijzig je iets. Ze krijgt de alias <b>a</b>.'],
    ['INNER JOIN zoo.parkzones AS p\n  ON a.parkzone_id = p.id', 'Koppel het parkgebied: <b>vreemde sleutel = primaire sleutel</b>.'],
    ['SET a.weight = a.weight + 3', 'Wat verandert er?'],
    ['WHERE p.name = "Afrika";', 'De voorwaarde gebruikt nu een veld uit de <b>andere</b> tabel.']
  ]],
  examples: [
    { sql: 'UPDATE zoo.animals AS a\nINNER JOIN zoo.parkzones AS p ON a.parkzone_id = p.id\nSET a.weight = a.weight + 3\nWHERE p.name = "Afrika";' },
    { sql: 'SELECT a.name, a.weight, p.name\nFROM zoo.animals AS a\nINNER JOIN zoo.parkzones AS p ON a.parkzone_id = p.id\nWHERE p.name = "Afrika";' },
    { sql: 'UPDATE digitech.employees AS e\nINNER JOIN digitech.employee_roles AS er ON er.employee_id = e.id\nINNER JOIN digitech.roles AS r ON er.role_id = r.id\nSET e.monthly_wages = e.monthly_wages + 100\nWHERE r.name = "Junior backend developer";' }
  ],
  ex: [
    { type: 'mc', q: 'Waar komt de INNER JOIN in een UPDATE?', opts: ['Helemaal op het einde', 'Tussen SET en WHERE', 'Meteen na de tabelnaam, voor SET', 'Voor UPDATE'], a: 2, why: 'UPDATE tabel INNER JOIN andere tabel ON ... SET ... WHERE ...' },
    { type: 'sql', db: 'air_travel', need: { re: [JOIN] }, start: 'UPDATE air_travel.reservations AS r\nINNER JOIN air_travel.customers AS c ON ___ = ___\nSET r.number_of_persons = 3\nWHERE c.last_name = "Johnson";', q: '<b>Vul aan.</b> Klant <b>Johnson</b> reist voortaan met <b>3</b> personen. Pas al haar reservaties aan.', sol: 'UPDATE air_travel.reservations AS r\nINNER JOIN air_travel.customers AS c ON r.customer_id = c.id\nSET r.number_of_persons = 3\nWHERE c.last_name = "Johnson";', hint: 'Vreemde sleutel in reservations = primaire sleutel in customers.' },
    { type: 'sql', db: 'air_travel', need: { re: [JOIN] }, start: 'UPDATE air_travel.flights AS f\nSET f.stopovers = 0\nINNER JOIN air_travel.pilots AS p ON f.pilot_id = p.id\nWHERE p.first_name = "Amanda" AND p.last_name = "Smith";', q: '<b>Zoek de fout.</b> Alle vluchten van piloot <b>Amanda Smith</b> worden rechtstreekse vluchten, dus met 0 tussenstops.', sol: 'UPDATE air_travel.flights AS f\nINNER JOIN air_travel.pilots AS p ON f.pilot_id = p.id\nSET f.stopovers = 0\nWHERE p.first_name = "Amanda" AND p.last_name = "Smith";', hint: 'Alle regels zijn juist, maar hun volgorde niet.' },
    { type: 'sql', db: 'zoo', need: { re: [JOIN] }, alt: 'UPDATE zoo.animals SET weight = weight + 5; UPDATE zoo.animals SET species_id = 8 WHERE id = 2;', q: 'Verlaag het gewicht van alle dieren van de soort <b>Giraf</b> met <b>12,5 kg</b>. Gebruik een INNER JOIN met <code>species</code>.', sol: 'UPDATE zoo.animals AS a\nINNER JOIN zoo.species AS s ON a.species_id = s.id\nSET a.weight = a.weight - 12.5\nWHERE s.name = "Giraf";', altMsg: 'Reken het nieuwe gewicht niet zelf uit en zoek op de soort, niet op de naam van het dier.', hint: 'Lijkt op het voorbeeld, maar met species en species_id.' },
    { type: 'sql', db: 'film_center', need: { re: [JOIN, DADD] }, alt: 'UPDATE film_center.employment_contracts SET start_date = "1980-08-20";', q: 'Alle contracten van de film <b>Star Wars: Episode IV: A New Hope</b> begonnen <b>1 maand vroeger</b>. Pas <code>start_date</code> aan met een INNER JOIN en een datumfunctie.', sol: 'UPDATE film_center.employment_contracts AS c\nINNER JOIN film_center.films AS f ON c.film = f.id\nSET c.start_date = DATE_SUB(c.start_date, INTERVAL 1 MONTH)\nWHERE f.title = "Star Wars: Episode IV: A New Hope";', hint: 'De vreemde sleutel in employment_contracts heet film. Vroeger = DATE_SUB.' },
    { type: 'sql', db: 'digitech', need: { re: [JOIN] }, alt: 'UPDATE digitech.employees SET monthly_wages = monthly_wages + 50;', q: '<b>Uitdaging.</b> Alle werknemers met de rol <b>Senior frontend developer</b> krijgen <b>5%</b> opslag. Gebruik de tussentabel.', sol: 'UPDATE digitech.employees AS e\nINNER JOIN digitech.employee_roles AS er ON er.employee_id = e.id\nINNER JOIN digitech.roles AS r ON er.role_id = r.id\nSET e.monthly_wages = e.monthly_wages * 1.05\nWHERE r.name = "Senior frontend developer";', hint: 'Vertrek van het laatste voorbeeld. Wijzig de berekening en de rol.' }
  ]
},
{
  id: 'vreemdesleutel', title: 'Een vreemde sleutel wijzigen', chap: '9.4',
  goals: ['een vreemde sleutel wijzigen met een subquery', 'subqueries gebruiken bij SET én bij WHERE'],
  theory: `
<p>Casper is geen leeuw maar een <b>ijsbeer</b>. In <code>animals</code> staat de soort als nummer: <code>species_id</code> is een <b>vreemde sleutel</b>. Je moet dus het id van <i>ijsbeer</i> invullen. Dat laat je de server zelf opzoeken met een <b>subquery</b>, net als in deel 3.</p>
<div class="syntax"><span class="lbl">Syntax: UPDATE met vreemde sleutel</span><pre>UPDATE databasenaam.tabelnaam
SET vreemde_sleutel = (SELECT id FROM databasenaam.andere_tabel WHERE voorwaarde)
WHERE voorwaarde;</pre></div>
{{anno:0}}
<h3>Stap voor stap</h3>
{{step:ijsbeer}}
{{ex:0}}
<div class="tip"><b>Twee keer WHERE.</b> De WHERE <b>in</b> de haakjes zoekt de soort. De WHERE <b>na</b> de haakjes zoekt het dier. Vergeet je de tweede, dan wordt elk dier een ijsbeer!</div>
<h3>De regels voor de subquery</h3>
<ul><li>Ze staat <b>tussen haakjes</b>.</li><li>Ze geeft <b>één veld</b> terug: het id.</li><li>Ze geeft <b>één record</b> terug. Vindt ze er meer, dan krijg je <code>Subquery returns more than 1 row</code>.</li></ul>
<p>Vindt ze <b>niets</b>, dan is het resultaat NULL. Bij een verplicht veld krijg je een foutmelding:</p>
{{ex:1}}
<h3>Ook een subquery bij WHERE</h3>
<p>Alle liedjes van <i>AC/DC</i> krijgen het genre <i>Heavy Metal</i>. Nu zoekt de server twee id's op: één voor de nieuwe waarde en één voor de voorwaarde.</p>
{{ex:2}}`,
  anno: [[
    ['UPDATE zoo.animals', 'In welke tabel?'],
    ['SET species_id = (SELECT id FROM zoo.species\n                  WHERE name = "ijsbeer")', 'De nieuwe waarde is het <b>resultaat van de subquery</b>: het id van ijsbeer.'],
    ['WHERE name = "Casper";', 'Enkel bij Casper.']
  ]],
  examples: [
    { sql: 'UPDATE zoo.animals\nSET species_id = (SELECT id FROM zoo.species WHERE name = "ijsbeer")\nWHERE name = "Casper";' },
    { sql: 'UPDATE zoo.animals\nSET species_id = (SELECT id FROM zoo.species WHERE name = "ijsbeertje")\nWHERE name = "Casper";' },
    { sql: 'UPDATE music_library.songs\nSET genre_id = (SELECT id FROM music_library.genres WHERE name = "Heavy Metal")\nWHERE artist_id = (SELECT id FROM music_library.artists WHERE name = "AC/DC");' }
  ],
  ex: [
    { type: 'mc', q: 'UPDATE zoo.animals SET species_id = "Leeuw" WHERE name = "Kipa"; Waarom lukt dit niet?', opts: ['De WHERE is fout', 'species_id verwacht een nummer, geen naam', 'De tabel animals heeft geen veld species_id', 'Leeuw moet met een kleine letter'], a: 1, why: 'Een vreemde sleutel bevat het id van het gerelateerde record. Dat zoek je op met een subquery.' },
    { type: 'sql', db: 'music_library', need: { sub: 1 }, start: 'UPDATE music_library.songs\nSET genre_id = (SELECT ___ FROM ___ WHERE name = ___)\nWHERE title = "Avond";', q: '<b>Vul aan.</b> Het liedje <i>Avond</i> krijgt het genre <b>Pop</b>.', sol: 'UPDATE music_library.songs\nSET genre_id = (SELECT id FROM music_library.genres WHERE name = "Pop")\nWHERE title = "Avond";', hint: 'Welk veld heb je nodig, uit welke tabel, bij welk genre?' },
    { type: 'sql', db: 'music_library', need: { sub: 1 }, q: 'Bij het liedje <b>Sonne</b> is de artiest niet ingevuld. Koppel het aan <b>Rammstein</b>.', sol: 'UPDATE music_library.songs\nSET artist_id = (SELECT id FROM music_library.artists WHERE name = "Rammstein")\nWHERE title = "Sonne";', hint: 'De vreemde sleutel heet artist_id. De namen staan in artists.' },
    { type: 'sql', db: 'air_travel', need: { sub: 1 }, q: 'De vlucht met <b>id 3</b> wordt overgenomen door piloot <b>Vickie Anderson</b>. Zoek haar op met voornaam en achternaam.', sol: 'UPDATE air_travel.flights\nSET pilot_id = (SELECT id FROM air_travel.pilots WHERE first_name = "Vickie" AND last_name = "Anderson")\nWHERE id = 3;', hint: 'In de subquery: WHERE first_name = ... AND last_name = ...' },
    { type: 'sql', db: 'zoo', need: { sub: 2 }, q: 'Er stonden twee fouten in het record van <b>Kipa</b>. Het is een <b>Aap</b> en ze woont in <b>Amerika</b>. Wijzig beide vreemde sleutels in één UPDATE.', sol: 'UPDATE zoo.animals\nSET species_id = (SELECT id FROM zoo.species WHERE name = "Aap"),\n    parkzone_id = (SELECT id FROM zoo.parkzones WHERE name = "Amerika")\nWHERE name = "Kipa";', hint: 'Twee subqueries, met een komma ertussen. De tweede zoekt in parkzones.' },
    { type: 'sql', db: 'film_center', need: { sub: 1 }, start: 'UPDATE film_center.films\nSET original_language = SELECT * FROM film_center.languages WHERE name = "Frans"\nWHERE title = "La vita e bella";', q: '<b>Zoek de twee fouten in de subquery.</b> Voor deze oefening zetten we de taal van <i>La vita e bella</i> op <b>Frans</b>.', sol: 'UPDATE film_center.films\nSET original_language = (SELECT id FROM film_center.languages WHERE name = "Frans")\nWHERE title = "La vita e bella";', hint: 'Wat staat er altijd rond een subquery? En hoeveel velden mag ze teruggeven?' },
    { type: 'sql', db: 'film_center', need: { sub: 2, join: true }, q: '<b>Uitdaging.</b> Alle contracten van de film <b>Schindler\'s List</b> krijgen de rol <b>producent</b>. Laat de server zowel de rol als de film opzoeken.', sol: 'UPDATE film_center.employment_contracts\nSET role = (SELECT id FROM film_center.roles WHERE name = "producent")\nWHERE film = (SELECT id FROM film_center.films WHERE title = "Schindler\'s List");', hint: 'Eén subquery bij SET en één bij WHERE. Er staat een apostrof in de titel, dus gebruik dubbele aanhalingstekens.' }
  ]
},
{
  id: 'delete', title: 'DELETE: records verwijderen', chap: '9.5',
  goals: ['records verwijderen met een voorwaarde', 'het verschil kennen tussen een record verwijderen en een veld leegmaken'],
  theory: `
<p>Met <code>DELETE</code> verwijder je <b>hele records</b> uit een tabel.</p>
<div class="syntax"><span class="lbl">Syntax: DELETE</span><pre>DELETE FROM databasenaam.tabelnaam
WHERE voorwaarde;</pre></div>
{{anno:0}}
<p>Voer uit. Het verwijderde record wordt rood en doorstreept getoond:</p>
{{ex:0}}
<h3>Zonder WHERE is alles weg</h3>
{{ex:1}}
<div class="tip"><b>Belangrijk</b><ul style="margin:6px 0 0"><li>Er is <b>geen prullenbak</b>. Zonder back-up kan je de gegevens in principe niet meer terughalen.</li><li>Zonder <code>WHERE</code> worden <b>alle</b> records verwijderd.</li><li>Workbench weigert standaard een DELETE zonder sleutelveld in de WHERE. Dat zijn weer de <b>safe updates</b> (zie les 3).</li></ul></div>
<h3>Ook hier: eerst kijken</h3>
<p>Schrijf eerst <code>SELECT * FROM ... WHERE ...</code>. Klopt de lijst? Vervang dan <code>SELECT *</code> door <code>DELETE</code>:</p>
{{ex:2}}
<h3>Eén veld wissen is geen DELETE</h3>
<p>DELETE verwijdert altijd het hele record. Schrijf dus geen sterretje of veldnamen na DELETE. Voer uit en lees de melding:</p>
{{ex:3}}
<table class="crud wide"><tr><th>Het hele record moet weg</th><td><code>DELETE FROM tabel WHERE ...</code></td></tr><tr><th>Enkel één waarde moet weg</th><td><code>UPDATE tabel SET veld = NULL WHERE ...</code></td></tr></table>`,
  anno: [[
    ['DELETE FROM zoo.animals', '<b>Stap 1: uit welke tabel?</b> Er staan geen velden bij, want je verwijdert altijd het hele record.'],
    ['WHERE name = "Casper";', '<b>Stap 2: welk record?</b> Enkel het dier met de naam Casper.']
  ]],
  examples: [
    { sql: 'DELETE FROM zoo.animals\nWHERE name = "Casper";' },
    { sql: 'DELETE FROM zoo.animals;' },
    { sql: 'SELECT * FROM zoo.animals\nWHERE date_of_birth < "2013-01-01";\n\nDELETE FROM zoo.animals\nWHERE date_of_birth < "2013-01-01";' },
    { sql: 'DELETE weight FROM zoo.animals\nWHERE name = "Casper";' }
  ],
  ex: [
    { type: 'mc', q: 'Wat verwijdert DELETE FROM music_library.songs WHERE id = 5; ?', opts: ['De tabel songs', 'Het veld id', 'Het hele record met id 5', 'De eerste 5 records'], a: 2, why: 'DELETE verwijdert hele records die aan de voorwaarde voldoen.' },
    { type: 'sql', db: 'zoo', start: '___ ___ zoo.animals\n___ name = "Ili";', q: '<b>Vul aan.</b> Nijlpaard <b>Ili</b> verhuist naar een andere dierentuin. Verwijder haar record.', sol: 'DELETE FROM zoo.animals\nWHERE name = "Ili";', hint: 'Drie sleutelwoorden: verwijder, uit, waar.' },
    { type: 'sql', db: 'music_library', q: 'Verwijder het lied <b>Waterloo</b> uit de tabel <code>songs</code>.', sol: 'DELETE FROM music_library.songs\nWHERE title = "Waterloo";', hint: 'DELETE FROM databank.tabel WHERE title = ...' },
    { type: 'sql', db: 'air_travel', q: 'Verwijder alle reservaties voor <b>meer dan 4</b> personen.', sol: 'DELETE FROM air_travel.reservations\nWHERE number_of_persons > 4;', hint: 'Test eerst: SELECT * FROM air_travel.reservations WHERE number_of_persons > 4;' },
    { type: 'sql', db: 'film_center', q: 'Verwijder alle contracten die <b>voor 1 januari 1980 afliepen</b>.', sol: 'DELETE FROM film_center.employment_contracts\nWHERE end_date < "1980-01-01";', hint: 'Het veld heet end_date. Een datum staat tussen aanhalingstekens.' },
    { type: 'sql', db: 'course_center', q: 'De cursist met <b>student_id 1</b> stopt met de cursus met <b>course_id 6</b>. Verwijder enkel die inschrijving uit <code>enrollments</code>.', sol: 'DELETE FROM course_center.enrollments\nWHERE student_id = 1 AND course_id = 6;', hint: 'Met enkel student_id = 1 verwijder je al zijn inschrijvingen. Voeg een tweede voorwaarde toe.' },
    { type: 'sql', db: 'film_center', q: '<b>Opgelet!</b> De opbrengst (<code>box_office</code>) van <b>Oppenheimer</b> blijkt fout te zijn. Wis <b>enkel die waarde</b>. De film zelf moet blijven bestaan.', sol: 'UPDATE film_center.films\nSET box_office = NULL\nWHERE title = "Oppenheimer";', hint: 'Een veld leegmaken doe je niet met DELETE, maar met UPDATE.' }
  ]
},
{
  id: 'gerelateerd', title: 'Verwijderen op basis van een andere tabel', chap: '9.6',
  goals: ['records verwijderen met een subquery in de WHERE', 'records verwijderen met een INNER JOIN'],
  theory: `
<p>Verwijder alle liedjes van <b>Queen</b>. In <code>songs</code> staat enkel <code>artist_id</code>, de naam staat in <code>artists</code>. Je hebt dus gegevens uit <b>twee</b> tabellen nodig. Er zijn twee manieren.</p>
{{erd:music_library}}
<h3>Manier 1: een subquery in de WHERE</h3>
{{anno:0}}
{{ex:0}}
<p>Kan de subquery <b>meerdere</b> id's vinden? Gebruik dan <code>IN</code> in plaats van <code>=</code>. <i>Hip Hop</i> staat bijvoorbeeld twee keer in <code>genres</code>:</p>
{{ex:1}}
<h3>Manier 2: een INNER JOIN</h3>
{{anno:1}}
{{ex:2}}
<div class="tip"><b>Let op het verschil.</b> Bij een JOIN schrijf je tussen <code>DELETE</code> en <code>FROM</code> de <b>alias</b> van de tabel waaruit je verwijdert. Anders weet de server niet of het liedje weg moet of de artiest. Voer uit zonder alias:</div>
{{ex:3}}
<div class="tip"><b>Waarom USE?</b> Zonder <code>USE</code> geeft Workbench bij een DELETE met JOIN de fout <code>No database selected</code>, ook al schrijf je overal de databanknaam. Dubbelklikken op de databank in de lijst links werkt ook.</div>
<h3>Welke manier kies je?</h3>
<table class="crud wide"><tr><th>Subquery</th><td>Vaak het makkelijkst te lezen. Prima als je op één andere tabel zoekt.</td></tr><tr><th>INNER JOIN</th><td>Handig als je voorwaarden uit beide tabellen combineert, of als er een tussentabel is.</td></tr></table>`,
  anno: [[
    ['DELETE FROM music_library.songs', 'Uit welke tabel?'],
    ['WHERE artist_id = (SELECT id FROM music_library.artists\n                   WHERE name = "Queen");', 'De subquery zoekt het id van Queen. Alle liedjes met dat <code>artist_id</code> verdwijnen.']
  ], [
    ['USE music_library;', 'Kies eerst de databank. Dat is <b>enkel</b> bij deze schrijfwijze nodig.'],
    ['DELETE s', 'Verwijder records uit de tabel met alias <b>s</b>.'],
    ['FROM music_library.songs AS s\nINNER JOIN music_library.artists AS a\n  ON s.artist_id = a.id', 'Koppel de tabellen zoals in een SELECT.'],
    ['WHERE a.name = "Queen";', 'De voorwaarde, met een veld uit de andere tabel.']
  ]],
  examples: [
    { sql: 'DELETE FROM music_library.songs\nWHERE artist_id = (SELECT id FROM music_library.artists WHERE name = "Queen");' },
    { sql: 'DELETE FROM music_library.songs\nWHERE genre_id IN (SELECT id FROM music_library.genres WHERE name = "Hip Hop");' },
    { sql: 'USE music_library;\n\nDELETE s\nFROM music_library.songs AS s\nINNER JOIN music_library.artists AS a ON s.artist_id = a.id\nWHERE a.name = "Queen";' },
    { sql: 'DELETE FROM music_library.songs AS s\nINNER JOIN music_library.artists AS a ON s.artist_id = a.id\nWHERE a.name = "Queen";' }
  ],
  ex: [
    { type: 'mc', q: 'DELETE a FROM zoo.animals AS a INNER JOIN zoo.species AS s ON a.species_id = s.id WHERE s.name = "Koala"; Wat wordt er verwijderd?', opts: ['De soort Koala', 'Alle dieren van de soort Koala', 'De dieren én de soort', 'Het veld a'], a: 1, why: 'Tussen DELETE en FROM staat a, de alias van animals. Er verdwijnt dus niets uit species.' },
    { type: 'sql', db: 'music_library', need: { sub: 1, join: true }, start: 'DELETE FROM music_library.songs\nWHERE artist_id = (___);', q: '<b>Vul aan.</b> Verwijder alle liedjes van <b>Scorpions</b>.', sol: 'DELETE FROM music_library.songs\nWHERE artist_id = (SELECT id FROM music_library.artists WHERE name = "Scorpions");', hint: 'SELECT id FROM ... WHERE name = ...' },
    { type: 'sql', db: 'film_center', q: 'Verwijder alle contracten van de film <b>Jurassic Park</b>. Kies zelf: subquery of JOIN.', sol: 'DELETE FROM film_center.employment_contracts\nWHERE film = (SELECT id FROM film_center.films WHERE title = "Jurassic Park");', hint: 'In employment_contracts heet de vreemde sleutel film.' },
    { type: 'sql', db: 'zoo', need: { re: [JOIN] }, q: 'Het parkgebied <b>Afrika</b> sluit. Verwijder alle dieren die daar wonen met een <b>INNER JOIN</b>. Het parkgebied zelf blijft bestaan.', sol: 'USE zoo;\n\nDELETE a\nFROM zoo.animals AS a\nINNER JOIN zoo.parkzones AS p ON a.parkzone_id = p.id\nWHERE p.name = "Afrika";', hint: 'USE zoo; en daarna DELETE a FROM zoo.animals AS a INNER JOIN ...' },
    { type: 'sql', db: 'digitech', start: 'USE digitech;\n\nDELETE FROM digitech.employee_roles AS er\nINNER JOIN digitech.employees AS e ON er.employee_id = e.id\nWHERE e.first_name = "Ali" AND e.last_name = "Maniers";', need: { re: [JOIN] }, q: '<b>Los de foutmelding op.</b> Verwijder de rol van <b>Ali Maniers</b> uit de tussentabel <code>employee_roles</code>.', sol: 'USE digitech;\n\nDELETE er\nFROM digitech.employee_roles AS er\nINNER JOIN digitech.employees AS e ON er.employee_id = e.id\nWHERE e.first_name = "Ali" AND e.last_name = "Maniers";', hint: 'Uit welke tabel wil je verwijderen? Zet die alias tussen DELETE en FROM.' },
    { type: 'sql', db: 'air_travel', q: '<b>Uitdaging.</b> Verwijder alle reservaties in de klasse <b>business</b> die <b>voor 2022</b> gemaakt zijn.', sol: 'USE air_travel;\n\nDELETE r\nFROM air_travel.reservations AS r\nINNER JOIN air_travel.classes AS c ON r.class_id = c.id\nWHERE c.name = "business" AND r.reservation_date < "2022-01-01";', hint: 'Twee voorwaarden met AND: de naam van de klasse en de reservation_date.' }
  ]
},
{
  id: 'cascade', title: 'Ouder, kind en CASCADE', chap: '9.6',
  goals: ['uitleggen waarom de server soms weigert te verwijderen', 'records in de juiste volgorde verwijderen', 'voorspellen wat ON DELETE CASCADE doet en het zelf instellen'],
  theory: `
<p>Tabellen met een relatie noemen we <b>ouder</b> en <b>kind</b>:</p>
<table class="crud wide"><tr><th>Oudertabel</th><td>De tabel <b>waarnaar</b> verwezen wordt, bv. <code>species</code>.</td></tr><tr><th>Kindertabel</th><td>De tabel <b>met de vreemde sleutel</b>, bv. <code>animals</code>.</td></tr></table>
<h3>Een ouder verwijderen: geweigerd</h3>
<p>We willen de soort <i>Leeuw</i> verwijderen. Maar Casper is een leeuw. Voer uit:</p>
{{ex:0}}
<p>Zou de server dit toelaten, dan verwijst Casper naar een soort die niet meer bestaat. In Workbench lees je: <code>Cannot delete or update a parent row: a foreign key constraint fails</code>.</p>
<h3>Oplossing 1: eerst de kinderen, dan de ouder</h3>
{{ex:1}}
<div class="tip"><b>Omgekeerd aan INSERT.</b> Bij toevoegen komt de ouder eerst (deel 3). Bij verwijderen komt het <b>kind</b> eerst.</div>
<h3>Oplossing 2: ON DELETE CASCADE</h3>
<p>Bij een vreemde sleutel kan je instellen wat er met de kinderen gebeurt als hun ouder verdwijnt:</p>
<table class="crud wide"><tr><th>NO ACTION<br>of RESTRICT</th><td>De server <b>weigert</b> zolang er nog kinderen zijn. Dit is de standaard.</td></tr>
<tr><th>CASCADE</th><td>De server verwijdert de kinderen <b>automatisch mee</b>. Letterlijk: een waterval.</td></tr></table>
<p>In <code>air_travel</code> staat de vreemde sleutel naar <code>customers</code> op CASCADE. Kijk in de laatste kolom:</p>
{{struct:air_travel.reservations}}
<p>Klant <b>Karen Johnson</b> wil dat haar gegevens gewist worden:</p>
{{step:cascade}}
{{ex:2}}
<div class="tip"><b>Handig, maar gevaarlijk.</b> Je schreef één DELETE op <code>customers</code>, en toch verdwenen er ook records uit <code>reservations</code>. Workbench meldt enkel <code>1 row(s) affected</code>: over de kinderen zegt het niets.</div>
<h3>CASCADE zelf instellen</h3>
<p><b>In Workbench:</b> klik op het moersleuteltje naast de kindertabel, kies onderaan het tabblad <b>Foreign Keys</b>, klik de sleutel aan en zet rechts <b>On Delete</b> op <code>CASCADE</code>. Klik op <b>Apply</b>.</p>
<p><b>Met SQL:</b> een bestaande vreemde sleutel kan je niet aanpassen. Je verwijdert hem en maakt hem opnieuw, nu met <code>ON DELETE CASCADE</code>. Enkel de regel verdwijnt, je gegevens blijven staan.</p>
{{anno:0}}
<p>Daarna lukt het verwijderen van <i>Leeuw</i> wel, en Casper gaat mee:</p>
{{ex:3}}
<div class="tip"><b>Hoe heet de vreemde sleutel?</b> Die naam vind je in Workbench op het tabblad Foreign Keys. Op deze website staat hij bij de structuur van de tabel.</div>`,
  anno: [[
    ['ALTER TABLE zoo.animals\nDROP FOREIGN KEY fk_animals_species;', 'Verwijder de oude regel. <code>ALTER TABLE</code> past de structuur van een tabel aan.'],
    ['ALTER TABLE zoo.animals\nADD CONSTRAINT fk_animals_species', 'Voeg een nieuwe regel toe, met dezelfde naam.'],
    ['FOREIGN KEY (species_id)\nREFERENCES zoo.species (id)', 'Welk veld verwijst naar welke primaire sleutel?'],
    ['ON DELETE CASCADE;', 'Verdwijnt de soort, dan verdwijnen haar dieren mee.']
  ]],
  examples: [
    { sql: 'DELETE FROM zoo.species\nWHERE name = "Leeuw";' },
    { sql: 'DELETE FROM zoo.animals\nWHERE species_id = (SELECT id FROM zoo.species WHERE name = "Leeuw");\n\nDELETE FROM zoo.species\nWHERE name = "Leeuw";' },
    { sql: 'DELETE FROM air_travel.customers\nWHERE first_name = "Karen" AND last_name = "Johnson";' },
    { sql: 'ALTER TABLE zoo.animals\nDROP FOREIGN KEY fk_animals_species;\n\nALTER TABLE zoo.animals\nADD CONSTRAINT fk_animals_species\nFOREIGN KEY (species_id) REFERENCES zoo.species (id)\nON DELETE CASCADE;\n\nDELETE FROM zoo.species\nWHERE name = "Leeuw";' }
  ],
  ex: [
    { type: 'mc', q: 'songs heeft een vreemde sleutel naar artists. Welke tabel is het kind?', opts: ['artists', 'songs', 'Allebei', 'Geen van beide'], a: 1, why: 'De tabel met de vreemde sleutel is het kind. De tabel waarnaar verwezen wordt, is de ouder.' },
    { type: 'mc', q: 'Een vreemde sleutel staat op NO ACTION. Je verwijdert een ouder die nog kinderen heeft. Wat gebeurt er?', opts: ['Enkel de ouder verdwijnt', 'De ouder en de kinderen verdwijnen', 'De server weigert en er verdwijnt niets', 'De kinderen krijgen een andere ouder'], a: 2, why: 'NO ACTION beschermt de kinderen. Verwijder of wijzig die eerst.' },
    { type: 'sql', db: 'air_travel', q: 'Klant <b>Sarah Wilson</b> vraagt om al haar gegevens te wissen. Verwijder haar record uit <code>customers</code>. Voorspel eerst: wat gebeurt er met haar reservaties?', sol: 'DELETE FROM air_travel.customers\nWHERE first_name = "Sarah" AND last_name = "Wilson";', hint: 'Eén DELETE volstaat, want deze vreemde sleutel staat op CASCADE.' },
    { type: 'sql', db: 'music_library', need: { sub: 1, join: true }, start: 'DELETE FROM music_library.artists\nWHERE name = "Queen";', q: '<b>Los de foutmelding op.</b> Artiest <b>Queen</b> moet weg, samen met alle liedjes van Queen. In <code>music_library</code> staat er geen CASCADE. Schrijf dus <b>twee opdrachten</b>.', sol: 'DELETE FROM music_library.songs\nWHERE artist_id = (SELECT id FROM music_library.artists WHERE name = "Queen");\n\nDELETE FROM music_library.artists\nWHERE name = "Queen";', hint: 'Eerst de kinderen (songs), daarna de ouder (artists).' },
    { type: 'sql', db: 'course_center', need: { sub: 1, join: true }, q: 'De cursus <b>webanimatie 1</b> wordt geschrapt. Bekijk de structuur van <code>enrollments</code>: naar <code>courses</code> staat er geen CASCADE. Verwijder de inschrijvingen en daarna de cursus.', sol: 'DELETE FROM course_center.enrollments\nWHERE course_id = (SELECT course_id FROM course_center.courses WHERE course_name = "webanimatie 1");\n\nDELETE FROM course_center.courses\nWHERE course_name = "webanimatie 1";', hint: 'De primaire sleutel van courses heet course_id, niet id.' },
    { type: 'sql', db: 'film_center', start: 'ALTER TABLE film_center.employment_contracts\nDROP FOREIGN KEY fk_films_has_actors_films;\n\nALTER TABLE film_center.employment_contracts\nADD CONSTRAINT fk_films_has_actors_films\nFOREIGN KEY (___) REFERENCES ___ (id)\n___;', q: '<b>Vul aan.</b> Als een <b>film</b> verdwijnt, moeten zijn contracten automatisch mee verdwijnen. Stel dat in.', sol: 'ALTER TABLE film_center.employment_contracts\nDROP FOREIGN KEY fk_films_has_actors_films;\n\nALTER TABLE film_center.employment_contracts\nADD CONSTRAINT fk_films_has_actors_films\nFOREIGN KEY (film) REFERENCES film_center.films (id)\nON DELETE CASCADE;', hint: 'Het veld heet film en verwijst naar de tabel films. Op het einde komen drie woorden.' },
    { type: 'sql', db: 'music_library', q: '<b>Uitdaging.</b> Zet de vreemde sleutel <code>fk_songs_artists1</code> (het veld <code>artist_id</code> van <code>songs</code>) op CASCADE. Verwijder daarna artiest <b>AC/DC</b> met één DELETE.', sol: 'ALTER TABLE music_library.songs\nDROP FOREIGN KEY fk_songs_artists1;\n\nALTER TABLE music_library.songs\nADD CONSTRAINT fk_songs_artists1\nFOREIGN KEY (artist_id) REFERENCES music_library.artists (id)\nON DELETE CASCADE;\n\nDELETE FROM music_library.artists\nWHERE name = "AC/DC";', hint: 'Drie opdrachten: DROP FOREIGN KEY, ADD CONSTRAINT en DELETE. Volg het laatste voorbeeld.' }
  ]
},
{
  id: 'leegmaken', title: 'Een tabel leegmaken: DELETE of TRUNCATE', chap: '9 (leerdoel 6)',
  goals: ['alle records van een tabel wissen op twee manieren', 'het verschil tussen DELETE en TRUNCATE uitleggen'],
  theory: `
<p>Wil je <b>alle</b> records wissen, maar de tabel zelf houden? Dan heb je twee mogelijkheden.</p>
<div class="syntax"><span class="lbl">Syntax: alle records wissen</span><pre>DELETE FROM databasenaam.tabelnaam;

TRUNCATE TABLE databasenaam.tabelnaam;</pre></div>
<p>Op het eerste gezicht is het resultaat hetzelfde: een lege tabel.</p>
{{ex:0}}
<h3>Verschil 1: de nummering</h3>
<p>Het veld <code>id</code> heeft auto increment. We wissen alles en voegen daarna één liedje toe. Welk id krijgt het? Eerst met <b>DELETE</b>:</p>
{{ex:1}}
<p>Er waren 18 liedjes en de teller loopt gewoon door: <b>19</b>. Nu met <b>TRUNCATE</b>:</p>
{{ex:2}}
<p>De teller begint opnieuw bij <b>1</b>. Eigenlijk gooit de server de tabel weg en maakt hij meteen een nieuwe, lege tabel.</p>
<h3>Verschil 2: vreemde sleutels</h3>
<p>Verwijst er een andere tabel naar deze tabel? Dan weigert TRUNCATE <b>altijd</b>, zelfs als die andere tabel leeg is:</p>
{{ex:3}}
<h3>Samengevat</h3>
<table class="crud wide"><tr><th></th><td><b>DELETE FROM</b></td><td><b>TRUNCATE TABLE</b></td></tr>
<tr><th>WHERE</th><td>mag</td><td>kan niet, altijd alles</td></tr>
<tr><th>Auto increment</th><td>telt verder</td><td>begint weer bij 1</td></tr>
<tr><th>Snelheid</th><td>record per record, traag bij grote tabellen</td><td>heel snel</td></tr>
<tr><th>Oudertabel</th><td>kan, als er geen kinderen zijn of met CASCADE</td><td>wordt geweigerd</td></tr></table>
<div class="tip"><b>Dit staat bij de leerdoelen van hoofdstuk 9</b>, maar de uitleg ontbreekt in je cursustekst. Noteer het verschil dus zelf in je cursus.</div>`,
  examples: [
    { sql: 'TRUNCATE TABLE course_center.enrollments;\n\nSELECT * FROM course_center.enrollments;' },
    { sql: 'DELETE FROM music_library.songs;\n\nINSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES ("Fernando", 3, 1);' },
    { sql: 'TRUNCATE TABLE music_library.songs;\n\nINSERT INTO music_library.songs (title, artist_id, genre_id)\nVALUES ("Fernando", 3, 1);' },
    { sql: 'TRUNCATE TABLE music_library.genres;' }
  ],
  ex: [
    { type: 'mc', q: 'Een tabel telt 50 records (id 1 tot 50). Je voert TRUNCATE uit en voegt een record toe. Welk id krijgt het?', opts: ['0', '1', '50', '51'], a: 1, why: 'TRUNCATE zet de teller terug. Met DELETE was het 51 geworden.' },
    { type: 'mc', q: 'Je wil enkel de reservaties van 2021 wissen. Welke opdracht kan dat?', opts: ['Enkel DELETE', 'Enkel TRUNCATE', 'Allebei', 'Geen van beide'], a: 0, why: 'Je hebt een voorwaarde nodig. TRUNCATE kent geen WHERE.' },
    { type: 'sql', db: 'air_travel', need: { re: [[/\btruncate\b/i, 'gebruik hier TRUNCATE in plaats van DELETE.']] }, q: 'Maak de tabel <code>reservations</code> helemaal leeg, zodat de nummering weer bij 1 begint.', sol: 'TRUNCATE TABLE air_travel.reservations;', hint: 'TRUNCATE TABLE databank.tabel;' },
    { type: 'sql', db: 'film_center', need: { re: [[/\bdelete\b/i, 'gebruik hier DELETE, want de nummering moet doorlopen.']] }, q: 'Wis alle records van <code>employment_contracts</code>, maar zorg dat de nummering <b>doorloopt</b>.', sol: 'DELETE FROM film_center.employment_contracts;', hint: 'Welke van de twee opdrachten laat de teller doorlopen?' },
    { type: 'mc', q: 'TRUNCATE TABLE zoo.species; wordt geweigerd. Waarom?', opts: ['De tabel is te groot', 'animals verwijst met een vreemde sleutel naar species', 'Er ontbreekt een WHERE', 'De tabel heeft geen auto increment'], a: 1, why: 'Een oudertabel kan je niet leegmaken met TRUNCATE.' },
    { type: 'sql', db: 'digitech', need: { re: [[/\btruncate\b/i, 'gebruik hier TRUNCATE.']] }, q: 'Digitech deelt alle rollen opnieuw uit. Maak de tussentabel <code>employee_roles</code> leeg met TRUNCATE. Voeg daarna één record toe: de werknemer met <b>id 1</b> krijgt de rol met <b>id 5</b>.', sol: 'TRUNCATE TABLE digitech.employee_roles;\n\nINSERT INTO digitech.employee_roles (employee_id, role_id)\nVALUES (1, 5);', hint: 'Twee opdrachten: TRUNCATE TABLE ... en daarna INSERT INTO ... VALUES (1, 5);' }
  ]
},
{
  id: 'drop', title: 'DROP: een tabel of databank verwijderen', chap: '9 (leerdoelen 7 en 8)',
  goals: ['een tabel verwijderen met DROP TABLE', 'een databank verwijderen met DROP DATABASE', 'de juiste opdracht kiezen: DELETE, TRUNCATE of DROP'],
  theory: `
<p>Met DELETE en TRUNCATE verdwijnen de <b>gegevens</b>, maar de lege tabel blijft bestaan. Met <code>DROP</code> verdwijnt de tabel <b>zelf</b>, met alles erin.</p>
<div class="syntax"><span class="lbl">Syntax: DROP</span><pre>DROP TABLE databasenaam.tabelnaam;

DROP DATABASE databasenaam;</pre></div>
<h3>Een tabel verwijderen</h3>
<p><code>SHOW TABLES</code> toont welke tabellen er in een databank zijn. Vergelijk de lijst voor en na:</p>
{{ex:0}}
<p>Vraag je de tabel daarna nog op, dan krijg je een foutmelding:</p>
{{ex:1}}
<h3>Eerst het kind, dan de ouder</h3>
<p>Naar <code>species</code> wordt nog verwezen door <code>animals</code>. De server weigert dus:</p>
{{ex:2}}
<p>Verwijder eerst de tabel met de vreemde sleutel:</p>
{{ex:3}}
<h3>Een databank verwijderen</h3>
<p>Alle tabellen, alle records en alle relaties zijn in één keer weg. De volgorde van de tabellen speelt hier geen rol.</p>
{{ex:4}}
<div class="tip"><b>De gevaarlijkste opdracht van SQL.</b> Workbench vraagt bij een getypte <code>DROP DATABASE</code> <b>geen</b> bevestiging. Lees de naam twee keer en maak eerst een <b>back-up</b> (een export naar een SQL-bestand).</div>
<h3>Wat kies je?</h3>
<table class="crud wide"><tr><th>opdracht</th><td><b>records</b></td><td><b>tabel</b></td><td><b>databank</b></td></tr>
<tr><th>DELETE ... WHERE</th><td>enkele weg</td><td>blijft</td><td>blijft</td></tr>
<tr><th>DELETE FROM</th><td>alle weg</td><td>blijft</td><td>blijft</td></tr>
<tr><th>TRUNCATE TABLE</th><td>alle weg</td><td>blijft, nummering vanaf 1</td><td>blijft</td></tr>
<tr><th>DROP TABLE</th><td>alle weg</td><td>weg</td><td>blijft</td></tr>
<tr><th>DROP DATABASE</th><td>alle weg</td><td>alle weg</td><td>weg</td></tr></table>`,
  examples: [
    { sql: 'SHOW TABLES FROM air_travel;\n\nDROP TABLE air_travel.reservations;\n\nSHOW TABLES FROM air_travel;' },
    { sql: 'DROP TABLE air_travel.reservations;\n\nSELECT * FROM air_travel.reservations;' },
    { sql: 'DROP TABLE zoo.species;' },
    { sql: 'DROP TABLE zoo.animals;\n\nDROP TABLE zoo.species;' },
    { sql: 'SHOW DATABASES;\n\nDROP DATABASE zoo;\n\nSHOW DATABASES;' }
  ],
  ex: [
    { type: 'mc', q: 'Je wil de tabel songs behouden, maar zonder records. Wat gebruik je zeker niet?', opts: ['DELETE FROM music_library.songs;', 'TRUNCATE TABLE music_library.songs;', 'DROP TABLE music_library.songs;'], a: 2, why: 'DROP TABLE verwijdert ook de tabel zelf.' },
    { type: 'sql', db: 'film_center', q: 'Verwijder de tabel <code>employment_contracts</code> volledig uit <code>film_center</code>.', sol: 'DROP TABLE film_center.employment_contracts;', hint: 'DROP TABLE databank.tabel;' },
    { type: 'sql', db: 'music_library', start: 'DROP TABLE music_library.artists;\n\nDROP TABLE music_library.songs;', q: '<b>Los de foutmelding op.</b> De tabellen <code>songs</code> en <code>artists</code> moeten allebei weg.', sol: 'DROP TABLE music_library.songs;\n\nDROP TABLE music_library.artists;', hint: 'Welke tabel bevat de vreemde sleutel? Die moet eerst weg.' },
    { type: 'sql', db: 'digitech', q: 'Het bedrijf Digitech stopt. Verwijder de volledige databank <code>digitech</code>.', sol: 'DROP DATABASE digitech;', hint: 'Enkel de naam van de databank, zonder punt of tabelnaam.' },
    { type: 'mc', q: 'Welke opdracht verwijdert de klanten van vorig jaar, maar niet de andere klanten?', opts: ['DROP TABLE', 'TRUNCATE TABLE', 'DELETE FROM ... WHERE', 'DROP DATABASE'], a: 2, why: 'Enkel DELETE kan met WHERE een deel van de records kiezen.' }
  ]
},
{
  id: 'herhaling', title: 'Herhaling: alles samen', chap: '9',
  goals: ['zelf de juiste opdracht kiezen', 'foutmeldingen uit Workbench begrijpen'],
  theory: `
<p>Je kent nu alles uit hoofdstuk 9. In deze les kies je zelf wat je nodig hebt. Zo bereid je je voor op de eindtoets.</p>
<h3>Stappenplan voor elke opgave</h3>
<table class="crud"><tr><th>1</th><td><b>Wijzigen of verwijderen?</b> Een waarde verandert: <code>UPDATE</code>. Een heel record weg: <code>DELETE</code>.</td></tr>
<tr><th>2</th><td><b>Welke tabel?</b> Kijk in het ERD waar het veld staat.</td></tr>
<tr><th>3</th><td><b>Welke nieuwe waarde?</b> Een vaste waarde, een berekening, een datumfunctie of een subquery?</td></tr>
<tr><th>4</th><td><b>Welke records?</b> Staat de voorwaarde in een andere tabel? Gebruik een subquery of een JOIN.</td></tr>
<tr><th>5</th><td><b>Test je WHERE</b> eerst met een SELECT.</td></tr>
<tr><th>6</th><td><b>Verwijder je een ouder?</b> Denk aan de kinderen.</td></tr></table>
<h3>Foutmeldingen van Workbench in het Nederlands</h3>
<table class="crud wide"><tr><th>Melding</th><td><b>Wat is er mis?</b></td></tr>
<tr><th>You are using safe update mode</th><td>Er staat geen sleutelveld in je WHERE. Zet Safe Updates uit (zie les 3).</td></tr>
<tr><th>0 row(s) affected</th><td>Geen echte fout, maar er veranderde niets. Geen enkel record voldoet aan je WHERE, of de waarde stond er al.</td></tr>
<tr><th>Unknown column '...'</th><td>Een veldnaam is fout geschreven, of je vergat aanhalingstekens rond een tekst.</td></tr>
<tr><th>Column '...' in where clause is ambiguous</th><td>Het veld bestaat in beide tabellen. Zet de alias ervoor.</td></tr>
<tr><th>Column '...' cannot be null</th><td>Het veld is verplicht, of je subquery vond niets.</td></tr>
<tr><th>Subquery returns more than 1 row</th><td>Maak de voorwaarde in de subquery strenger, of gebruik <code>IN</code> als meerdere records mogen.</td></tr>
<tr><th>Cannot delete or update a parent row</th><td>Er zijn nog kinderen die naar dit record verwijzen. Verwijder die eerst.</td></tr>
<tr><th>Cannot add or update a child row</th><td>Je vult een vreemde sleutel in die niet bestaat in de oudertabel.</td></tr>
<tr><th>Cannot truncate a table referenced in a foreign key constraint</th><td>Naar deze tabel wordt verwezen. TRUNCATE kan hier niet.</td></tr></table>
<h3>Een laatste voorbeeld</h3>
<p>Alle vluchten van piloot <i>Henry Jones</i> vertrekken 30 minuten later. Een JOIN én een datumfunctie:</p>
{{ex:0}}`,
  examples: [{ sql: 'UPDATE air_travel.flights AS f\nINNER JOIN air_travel.pilots AS p ON f.pilot_id = p.id\nSET f.departure = DATE_ADD(f.departure, INTERVAL 30 MINUTE)\nWHERE p.first_name = "Henry" AND p.last_name = "Jones";' }],
  ex: [
    { type: 'mc', q: 'Je UPDATE geeft "0 row(s) affected". Wat is de meest waarschijnlijke oorzaak?', opts: ['De tabel bestaat niet', 'Geen enkel record voldoet aan je WHERE', 'Je vergat de puntkomma', 'Je hebt geen internet'], a: 1, why: 'De query is geldig, maar vond geen record om te wijzigen. Kijk de tekst bij WHERE na.' },
    { type: 'sql', db: 'course_center', alt: 'UPDATE course_center.courses SET max_students = max_students + 1;', q: 'Alle cursussen waarvan de naam met <b>web</b> begint, krijgen <b>2 plaatsen extra</b>.', sol: 'UPDATE course_center.courses\nSET max_students = max_students + 2\nWHERE course_name LIKE "web%";', hint: 'Begint met: LIKE "web%". Laat de server de optelling maken.' },
    { type: 'sql', db: 'film_center', need: { re: [DADD] }, alt: 'UPDATE film_center.employment_contracts SET end_date = "1990-01-15";', q: 'Verleng alle contracten van werknemer <b>Harrison Ford</b> met <b>3 maanden</b> (<code>end_date</code>).', sol: 'UPDATE film_center.employment_contracts AS c\nINNER JOIN film_center.employees AS e ON c.employee = e.id\nSET c.end_date = DATE_ADD(c.end_date, INTERVAL 3 MONTH)\nWHERE e.first_name = "Harrison" AND e.last_name = "Ford";', hint: 'JOIN met employees (of een subquery in de WHERE) en DATE_ADD.' },
    { type: 'sql', db: 'course_center', q: 'Verwijder alle cursisten die zich <b>in 2019</b> registreerden (<code>registered_since</code>). Hun inschrijvingen verdwijnen automatisch mee.', sol: 'DELETE FROM course_center.students\nWHERE registered_since BETWEEN "2019-01-01" AND "2019-12-31 23:59:59";', hint: 'registered_since LIKE "2019%" werkt ook.' },
    { type: 'sql', db: 'digitech', need: { sub: 1, join: true }, q: '<b>Philip Laetens</b> verlaat het bedrijf. Verwijder zijn record uit <code>employees</code>. Er staat geen CASCADE, dus wat moet er eerst weg?', sol: 'DELETE FROM digitech.employee_roles\nWHERE employee_id = (SELECT id FROM digitech.employees WHERE first_name = "Philip" AND last_name = "Laetens");\n\nDELETE FROM digitech.employees\nWHERE first_name = "Philip" AND last_name = "Laetens";', hint: 'Eerst zijn rollen uit employee_roles, daarna de werknemer.' },
    { type: 'sql', db: 'air_travel', need: { sub: 2, join: true }, q: 'De reservatie met <b>id 6</b> gaat naar een andere klant: <b>Ari De Poorter</b>. De klasse wordt <b>business</b>. Laat de server beide id\'s opzoeken.', sol: 'UPDATE air_travel.reservations\nSET customer_id = (SELECT id FROM air_travel.customers WHERE first_name = "Ari" AND last_name = "De Poorter"),\n    class_id = (SELECT id FROM air_travel.classes WHERE name = "business")\nWHERE id = 6;', hint: 'Twee subqueries bij SET, met een komma ertussen.' },
    { type: 'sql', db: 'music_library', q: '<b>Uitdaging.</b> Het genre <i>Hip Hop</i> staat dubbel: <b>id 7</b> en <b>id 13</b>. Geef eerst alle liedjes met genre 13 het genre 7. Verwijder daarna genre 13.', sol: 'UPDATE music_library.songs\nSET genre_id = 7\nWHERE genre_id = 13;\n\nDELETE FROM music_library.genres\nWHERE id = 13;', hint: 'Twee opdrachten. Waarom lukt de DELETE niet als je hem eerst zet?' }
  ]
}
];

/* Eindtoets op rising_sun (hotel) */
var TEST = [
  { type: 'mc', p: 1, q: 'Een gast krijgt een nieuw telefoonnummer. Met welke opdracht pas je dat aan?', opts: ['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'], a: 1 },
  { type: 'mc', p: 1, q: 'Je voert uit: DELETE FROM rising_sun.reservations; Wat gebeurt er?', opts: ['Je krijgt een foutmelding omdat WHERE ontbreekt', 'De tabel reservations verdwijnt', 'Alle records verdwijnen, de lege tabel blijft bestaan', 'Enkel het laatste record verdwijnt'], a: 2 },
  { type: 'mc', p: 1, q: 'Alle kamerprijzen dalen met 8%. Wat schrijf je na SET?', opts: ['price = price * 0.92', 'price = price * 0.08', 'price = price - 8%', 'price = 0.92'], a: 0 },
  { type: 'mc', p: 1, q: 'Een vreemde sleutel staat op ON DELETE CASCADE. Je verwijdert een record uit de oudertabel. Wat gebeurt er met de gerelateerde records in de kindertabel?', opts: ['Ze blijven staan', 'Ze worden automatisch mee verwijderd', 'De server weigert de DELETE', 'De hele kindertabel wordt verwijderd'], a: 1 },
  { type: 'mc', p: 1, q: 'Wat is een verschil tussen TRUNCATE TABLE en DELETE FROM zonder WHERE?', opts: ['TRUNCATE verwijdert ook de tabel zelf', 'Na TRUNCATE begint de nummering (auto increment) weer bij 1', 'DELETE is sneller', 'Bij TRUNCATE kan je een WHERE gebruiken'], a: 1 },
  { type: 'mc', p: 1, q: 'Met welke opdracht verwijder je de volledige databank rising_sun?', opts: ['DELETE DATABASE rising_sun;', 'TRUNCATE rising_sun;', 'DROP TABLE rising_sun;', 'DROP DATABASE rising_sun;'], a: 3 },
  { type: 'sql', p: 1, db: 'rising_sun', q: 'De kamer <b>Monet Room</b> kost voortaan <b>185,50 euro</b>. Pas de prijs aan in <code>rooms</code>.', sol: 'UPDATE rising_sun.rooms\nSET price = 185.50\nWHERE name = "Monet Room";' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Pas het record van gast <b>Philip Peeters</b> aan met <b>één</b> opdracht. In <code>guests</code> heet de achternaam <code>name</code>.' + gegevens([['Nieuw e-mailadres', 'philip.peeters@telenet.be'], ['Gsm-nummer', '+32 4 11 22 33']]), sol: 'UPDATE rising_sun.guests\nSET email = "philip.peeters@telenet.be", mobile_phone = "+32 4 11 22 33"\nWHERE firstname = "Philip" AND name = "Peeters";' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Deze query is fout:<br><code>UPDATE rising_sun.rooms SET name = Ensor Suite AND single_beds = 3 WHERE name = "Dali Suite";</code><br>De kamer <i>Dali Suite</i> moet voortaan <b>Ensor Suite</b> heten en <b>3</b> enkele bedden hebben. Schrijf de juiste query.', sol: 'UPDATE rising_sun.rooms\nSET name = "Ensor Suite", single_beds = 3\nWHERE name = "Dali Suite";' },
  { type: 'sql', p: 2, db: 'rising_sun', alt: 'UPDATE rising_sun.rooms SET price = price + 1;', q: 'Verhoog de prijs van alle kamers die <b>minder dan 175 euro</b> kosten met <b>6,5%</b>. Laat de server rekenen.', sol: 'UPDATE rising_sun.rooms\nSET price = price * 1.065\nWHERE price < 175;' },
  { type: 'sql', p: 2, db: 'rising_sun', need: { re: [DADD] }, alt: 'UPDATE rising_sun.reservations SET departure_date = "2023-12-30";', q: 'De gast van de reservatie met <b>id 5</b> blijft <b>2 dagen langer</b>. Pas <code>departure_date</code> aan met een <b>datumfunctie</b>.', sol: 'UPDATE rising_sun.reservations\nSET departure_date = DATE_ADD(departure_date, INTERVAL 2 DAY)\nWHERE id = 5;' },
  { type: 'sql', p: 3, db: 'rising_sun', need: { sub: 1, join: true }, q: 'De reservatie met <b>id 8</b> wordt verplaatst naar de kamer <b>Picasso Suite</b> en betaald met <b>PayPal</b>. Laat de server beide vreemde sleutels opzoeken.', sol: 'UPDATE rising_sun.reservations\nSET room = (SELECT id FROM rising_sun.rooms WHERE name = "Picasso Suite"),\n    payment_method = (SELECT id FROM rising_sun.payment_methods WHERE name = "PayPal")\nWHERE id = 8;' },
  { type: 'sql', p: 3, db: 'rising_sun', need: { re: [JOIN] }, alt: 'UPDATE rising_sun.reservations SET grand_total = grand_total + 10;', q: 'Verlaag het totaalbedrag (<code>grand_total</code>) van alle reservaties voor de kamer <b>Picasso Suite</b> met <b>10%</b>. Gebruik een <b>INNER JOIN</b>.', sol: 'UPDATE rising_sun.reservations AS re\nINNER JOIN rising_sun.rooms AS ro ON re.room = ro.id\nSET re.grand_total = re.grand_total * 0.90\nWHERE ro.name = "Picasso Suite";' },
  { type: 'sql', p: 2, db: 'rising_sun', q: 'Verwijder alle reservaties met een aankomstdatum (<code>arrival_date</code>) <b>voor 1 januari 2021</b>.', sol: 'DELETE FROM rising_sun.reservations\nWHERE arrival_date < "2021-01-01";' },
  { type: 'sql', p: 3, db: 'rising_sun', q: 'Verwijder alle reservaties die met een <b>Mastercard</b> betaald worden. De query moet het id van de betaalmethode zelf opzoeken. Kies zelf: subquery of JOIN.', sol: 'DELETE FROM rising_sun.reservations\nWHERE payment_method = (SELECT id FROM rising_sun.payment_methods WHERE name = "Mastercard");' },
  { type: 'sql', p: 4, db: 'rising_sun', q: 'Gast <b>Patrick Sanders</b> vraagt om al zijn gegevens te wissen. In <code>rising_sun</code> staat er geen CASCADE. Schrijf <b>twee opdrachten</b> na elkaar, zodat zijn reservaties én zijn record in <code>guests</code> verdwijnen. Zoek zelf geen id op.', sol: 'DELETE FROM rising_sun.reservations\nWHERE guest = (SELECT id FROM rising_sun.guests WHERE firstname = "Patrick" AND name = "Sanders");\n\nDELETE FROM rising_sun.guests\nWHERE firstname = "Patrick" AND name = "Sanders";' },
  { type: 'sql', p: 1, db: 'rising_sun', need: { re: [[/\btruncate\b/i, 'gebruik hier TRUNCATE.']] }, q: 'Een nieuw seizoen begint. Maak de tabel <code>reservations</code> volledig leeg, zodat de nummering weer bij <b>1</b> begint.', sol: 'TRUNCATE TABLE rising_sun.reservations;' }
];

/* Stap voor stap. c = welke stukken code oplichten, T = tabellen: [titel, veldnamen, rijen]; rij = [waarden, klasse, {kolom: nieuwe waarde}, opgelichte kolommen] */
var STEPS = {
  casper: function (q) {
    var cols = ['id', 'name', 'date_of_birth', 'gender'], R = q('SELECT id, name, date_of_birth, gender FROM zoo.animals');
    var T = function (f) { return [['zoo.animals', cols, R.map(function (r, i) { return [r].concat(f(i)); })]]; }, no = function () { return ['']; };
    return { code: ['UPDATE zoo.animals', '\nSET date_of_birth = "2017-01-05"', '\nWHERE name = "Casper";'], end: 'Melding in Workbench: <code>1 row(s) affected</code>.', f: [
      { c: [], say: 'De server krijgt je opdracht. Klik op <b>Volgende stap</b>.', T: T(no) },
      { c: [0], say: 'De server opent de tabel <b>animals</b> in de databank <b>zoo</b>.', T: T(no) },
      { c: [2], say: 'Hij bekijkt het eerste record. Is <b>name</b> gelijk aan "Casper"? <b>Ja.</b> Dit record moet gewijzigd worden.', T: T(function (i) { return i ? [''] : ['hit', null, [1]]; }) },
      { c: [2], say: 'Het tweede record: "Paplou" is niet gelijk aan "Casper". <b>Nee</b>, dit record blijft zoals het is.', T: T(function (i) { return i === 1 ? ['no', null, [1]] : [i ? '' : 'hit']; }) },
      { c: [2], say: 'Zo gaat hij door tot het laatste record. Er is maar <b>één</b> dier dat Casper heet.', T: T(function (i) { return i ? ['no'] : ['hit']; }) },
      { c: [1], say: 'In dat ene record vervangt hij de waarde van <b>date_of_birth</b>. De andere velden veranderen niet.', T: T(function (i) { return i ? [''] : ['hit', { 2: '2017-01-05' }]; }) }] };
  },
  afrika: function (q) {
    var cols = ['a.name', 'a.weight', 'a.parkzone_id', 'p.id', 'p.name'], R = q('SELECT a.name, a.weight, a.parkzone_id, p.id, p.name FROM zoo.animals AS a INNER JOIN zoo.parkzones AS p ON a.parkzone_id = p.id ORDER BY a.id');
    var af = function (i) { return R[i][4] === 'Afrika'; }, T = function (f) { return [['animals gekoppeld aan parkzones', cols, R.map(function (r, i) { return [r].concat(f(i)); })]]; };
    return { code: ['UPDATE zoo.animals AS a', '\nINNER JOIN zoo.parkzones AS p ON a.parkzone_id = p.id', '\nSET a.weight = a.weight + 3', '\nWHERE p.name = "Afrika";'], end: 'Melding in Workbench: <code>3 row(s) affected</code>.', f: [
      { c: [], say: 'Eerst koppelt de server de tabellen, daarna pas wijzigt hij. Klik op <b>Volgende stap</b>.', T: [['zoo.animals', cols.slice(0, 3).map(function (c) { return c.slice(2); }), R.map(function (r) { return [r.slice(0, 3), '']; })]] },
      { c: [0, 1], say: 'Bij elk dier zoekt hij het parkgebied waarvan het <b>id</b> gelijk is aan <b>parkzone_id</b>. Nu staat de naam van het parkgebied erbij.', T: T(function () { return ['', null, [2, 3]]; }) },
      { c: [3], say: 'Welke rijen hebben <b>Afrika</b> als naam van het parkgebied? Dat zijn er drie.', T: T(function (i) { return af(i) ? ['hit', null, [4]] : ['no']; }) },
      { c: [2], say: 'Bij die drie dieren telt hij <b>3</b> op bij het oude gewicht. In parkzones verandert niets.', T: T(function (i) { return af(i) ? ['hit', { 1: (R[i][1] + 3).toFixed(2) }] : ['']; }) }] };
  },
  ijsbeer: function (q) {
    var S = q('SELECT id, name FROM zoo.species WHERE id > 11'), R = q('SELECT id, name, species_id, parkzone_id FROM zoo.animals WHERE id < 5');
    var sp = function (h) { return ['zoo.species (laatste records)', ['id', 'name'], S.map(function (r) { return [r, h && r[0] === 15 ? 'hit' : h ? 'no' : '', null, h && r[0] === 15 ? [0] : []]; })]; };
    var an = function (f) { return ['zoo.animals (eerste records)', ['id', 'name', 'species_id', 'parkzone_id'], R.map(function (r, i) { return [r].concat(f(i)); })]; }, no = function () { return ['']; };
    return { code: ['UPDATE zoo.animals', '\nSET species_id = ', '(SELECT id FROM zoo.species WHERE name = "ijsbeer")', '\nWHERE name = "Casper";'], end: 'Casper verwijst nu naar soort 15, de ijsbeer.', f: [
      { c: [], say: 'Er staan twee tabellen in deze query. Klik op <b>Volgende stap</b>.', T: [sp(false), an(no)] },
      { c: [2], say: 'De server voert <b>eerst de subquery</b> uit. In <b>species</b> zoekt hij de naam ijsbeer. Of je kleine of grote letters schrijft, maakt voor MySQL niet uit.', T: [sp(true), an(no)] },
      { c: [2], say: 'Het resultaat is <b>15</b>. Dat getal komt op de plaats van de subquery. Er staat nu dus eigenlijk: <code>SET species_id = 15</code>', T: [sp(true), an(no)] },
      { c: [3], say: 'Daarna zoekt hij in <b>animals</b> het record met de naam Casper.', T: [sp(false), an(function (i) { return i ? ['no'] : ['hit', null, [1]]; })] },
      { c: [1], say: 'In dat record wordt <b>species_id</b> vervangen: van 2 (leeuw) naar <b>15</b> (ijsbeer).', T: [sp(false), an(function (i) { return i ? [''] : ['hit', { 2: 15 }]; })] }] };
  },
  cascade: function (q) {
    var C = q('SELECT id, first_name, last_name FROM air_travel.customers WHERE id < 5'), R = q('SELECT id, reservation_date, customer_id FROM air_travel.reservations WHERE id IN (1, 2, 4, 9, 10, 16)');
    var cu = function (k) { return ['air_travel.customers (ouder)', ['id', 'first_name', 'last_name'], C.map(function (r) { return [r, r[0] === 1 ? k : '', null, k === 'hit' && r[0] === 1 ? [0] : []]; })]; };
    var re = function (k) { return ['air_travel.reservations (kind)', ['id', 'reservation_date', 'customer_id'], R.map(function (r) { return [r, r[2] === 1 ? k : '', null, k === 'hit' && r[2] === 1 ? [2] : []]; })]; };
    return { code: ['DELETE FROM air_travel.customers', '\nWHERE first_name = "Karen" AND last_name = "Johnson";'], end: 'Eén opdracht, maar er verdwenen <b>4</b> records: 1 klant en 3 reservaties.', f: [
      { c: [], say: 'Je verwijdert enkel iets uit <b>customers</b>. Kijk ook naar <b>reservations</b>. (We tonen maar enkele records.)', T: [cu(''), re('')] },
      { c: [1], say: 'De server zoekt de klant. Karen Johnson heeft <b>id 1</b>.', T: [cu('hit'), re('')] },
      { c: [0], say: 'Voor hij verwijdert, kijkt hij of er <b>kinderen</b> zijn: reservaties met <b>customer_id 1</b>. Hij vindt er drie.', T: [cu('hit'), re('hit')] },
      { c: [0], say: 'De vreemde sleutel staat op <b>ON DELETE CASCADE</b>. Dus verwijdert hij eerst automatisch die drie reservaties. Bij NO ACTION had hij hier geweigerd.', T: [cu('hit'), re('del')] },
      { c: [0], say: 'Nu verwijst er niets meer naar Karen. Haar record wordt verwijderd.', T: [cu('del'), re('del')] }] };
  }
};

/* cols: tabellen per kolom; rel: [tabel, vreemde sleutel, tabel, primaire sleutel, ON DELETE, ON UPDATE, naam], overgenomen uit de SQL-bestanden */
var ERD = {
  music_library: { cols: [['songs'], ['artists', 'genres']], rel: [['songs', 'artist_id', 'artists', 'id', 'NO ACTION', 'NO ACTION', 'fk_songs_artists1'], ['songs', 'genre_id', 'genres', 'id', 'NO ACTION', 'NO ACTION', 'fk_songs_genres1']], pk: {},
    txt: 'Eén artiest (artists) kan meerdere liedjes (songs) hebben. Eén genre (genres) kan bij meerdere liedjes horen.' },
  course_center: { cols: [['students'], ['enrollments'], ['courses']], rel: [['enrollments', 'student_id', 'students', 'student_id', 'CASCADE', 'CASCADE', 'fk_student_has_course_student'], ['enrollments', 'course_id', 'courses', 'course_id', 'NO ACTION', 'NO ACTION', 'fk_student_has_course_course1']], pk: { students: ['student_id'], courses: ['course_id'], enrollments: ['student_id', 'course_id'] },
    txt: 'enrollments is de tussentabel. Eén cursist (students) kan meerdere inschrijvingen hebben, en één cursus (courses) ook.' },
  zoo: { cols: [['species'], ['animals'], ['parkzones']], rel: [['animals', 'species_id', 'species', 'id', 'NO ACTION', 'NO ACTION', 'fk_animals_species'], ['animals', 'parkzone_id', 'parkzones', 'id', 'NO ACTION', 'NO ACTION', 'fk_animals_parkzones']], pk: {},
    txt: 'Eén diersoort (species) heeft meerdere dieren (animals). Eén parkgebied (parkzones) heeft meerdere dieren.' },
  digitech: { cols: [['employees'], ['employee_roles'], ['roles']], rel: [['employee_roles', 'employee_id', 'employees', 'id', 'NO ACTION', 'NO ACTION', 'fk_employees_has_functions_employees'], ['employee_roles', 'role_id', 'roles', 'id', 'NO ACTION', 'NO ACTION', 'fk_employees_has_functions_functions1']], pk: { employee_roles: ['employee_id', 'role_id'] },
    txt: 'employee_roles is de tussentabel. Eén werknemer (employees) kan meerdere rollen hebben, en één rol (roles) kan bij meerdere werknemers horen.' },
  film_center: { cols: [['languages'], ['films'], ['employment_contracts'], ['employees', 'roles']], rel: [['films', 'original_language', 'languages', 'id', 'NO ACTION', 'NO ACTION', 'fk_films_languages1'], ['employment_contracts', 'film', 'films', 'id', 'NO ACTION', 'NO ACTION', 'fk_films_has_actors_films'], ['employment_contracts', 'employee', 'employees', 'id', 'NO ACTION', 'NO ACTION', 'fk_employment_contracts_employees1'], ['employment_contracts', 'role', 'roles', 'id', 'NO ACTION', 'NO ACTION', 'fk_employment_contracts_roles1']], pk: {},
    txt: 'Een contract (employment_contracts) koppelt een werknemer (employees) aan een film en een rol (roles). Elke film heeft één originele taal (languages).' },
  air_travel: { cols: [['customers', 'classes'], ['reservations'], ['flights'], ['airports', 'countries', 'pilots']], rel: [['reservations', 'customer_id', 'customers', 'id', 'CASCADE', 'NO ACTION', 'fk_customers_has_flights_customers'], ['reservations', 'class_id', 'classes', 'id', 'NO ACTION', 'NO ACTION', 'fk_reservations_class1'], ['reservations', 'flight_id', 'flights', 'id', 'CASCADE', 'NO ACTION', 'fk_customers_has_flights_flights1'], ['flights', 'departure_location', 'airports', 'id', 'NO ACTION', 'NO ACTION', 'fk_flights_airports1'], ['flights', 'arrival_location', 'airports', 'id', 'NO ACTION', 'NO ACTION', 'fk_flights_airports2'], ['flights', 'pilot_id', 'pilots', 'id', 'NO ACTION', 'NO ACTION', 'fk_flights_pilots1'], ['airports', 'country_id', 'countries', 'id', 'CASCADE', 'CASCADE', 'fk_airports_countries1']], pk: {},
    txt: 'Een reservatie hoort bij één klant (customers), één vlucht (flights) en één klasse (classes). Een vlucht heeft één piloot en verwijst twee keer naar airports: voor het vertrek en voor de aankomst.' },
  rising_sun: { cols: [['guests'], ['reservations'], ['rooms', 'payment_methods']], rel: [['reservations', 'guest', 'guests', 'id', 'NO ACTION', 'NO ACTION', 'fk_reservations_users'], ['reservations', 'room', 'rooms', 'id', 'NO ACTION', 'NO ACTION', 'fk_reservations_rooms1'], ['reservations', 'payment_method', 'payment_methods', 'id', 'NO ACTION', 'NO ACTION', 'fk_reservations_payment_methods1']], pk: {},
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

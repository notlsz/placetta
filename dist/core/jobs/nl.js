import { days } from '../job.js';
export default days(`
! Ga jij maar werken.
# Juf groep 5 = juf, leraar, lerares, docent, docente, meester, leerkracht | 27 naar huis. 26 op hun eigen schoenen.
pick | Gevonden voorwerpen | Vind de rechterschoen van Daan | Die is het | Linkerschoen; geen naam / *Rechterschoen; "DAAN" / Broodtrommels; 13 stuks | Maak de lijst met gevonden spullen en mail de ouders.
tick | Schoolreisje | Herinner Sem en Yara aan het briefje | Herinneren | Emma / *Sem / Milan / *Yara | Herinner de ouders die het briefje nog niet hebben ingeleverd.
choose | Rapport: Milan | Zeg "druk" op een lieve manier | Opslaan | Gedrag: Druk / *Lekker betrokken / Help | Schrijf de rapportteksten uit mijn notities.
stamp | Schriften | Stempel vijf schriften | GEZIEN | Emma / Sem / Yara / Milan / Daan | Voer de cijfers van deze week in.
pick | Knutselkast | Bestel nieuwe lijmstiften | Bestellen | Glitter; nooit meer / *Lijmstiften; allemaal zonder dop / Lamineerhoezen; uit eigen zak | Bestel de spullen voor de klas en bewaar de bonnetjes.
out | Uitnodiging | Kom onder de studiemiddag uit | Leuk! / Ik kijk nog na | Werkgeluk, verplicht; Vrijdag 14:30 | Zeg nee tegen vergaderingen na schooltijd.
write | Aan de moeder van Milan | Leg uit waar de hamster is | Versturen | Hoi! Klein dingetje: de klassenhamster zit in Milans tas. Hij zegt dat die ook een keer weg wilde. Maandag terug is prima. | Schrijf een ouder wat er vandaag is gebeurd.
# Projectmanager = manager, projectleider, teamleider, kantoormedewerker, secretaresse, ambtenaar | Even parkeren. Tot morgen.
pick | Declaraties | Keur de vlaai goed | Akkoord | *Vlaai; € 18,50 / Loonsverhoging; pakken we later op / Bureaustoel; drie offertes nodig | Loop de kleine declaraties na.
tick | Slide 41 | Schrap "synergie" en "stukje beleving" | Schrappen | *Synergie / Echte cijfers / *Stukje beleving / Vervolgstappen | Maak van mijn notities vijf heldere slides.
pick | Vergaderzaal | Boek de zaal waar het scherm werkt | Boeken | Zaal Texel; scherm kapot / *Zaal Vlieland; scherm werkt / De gang; iedereen hoort mee | Boek dinsdag om tien een zaal voor acht man.
choose | Projectstatus | Maak van rood oranje | Wijzigen | Status: Rood / *Oranje / Groen | Schrijf mijn statusupdate van de week.
stamp | Verlof | Stempel vijf verlofaanvragen | AKKOORD | Priya / Jeroen / Fatima / Bas / Tom | Kijk of het verlof elkaar in de weg zit.
out | Uitnodiging | Kom onder de vrijmibo uit | Gezellig! / Ik eet om zes uur | Bitterballen, met een agenda; Vrijdag 16:30 | Zeg elke vergadering zonder agenda af.
write | In de groepsapp | Stuur het Tikkie voor de vlaai | Versturen | Hoi allemaal, de vlaai was € 18,50, dus € 2,31 de man. Ja, ook als je alleen het randje had. Tikkie komt zo! | Vraag mijn collega's vriendelijk om hun deel.
# Sinterklaas | Eén nacht per jaar, zeiden ze. Drie weken.
pick | Apk | Boek het paard in voor dinsdag | Boeken | *Dinsdag; plek voor één paard / Woensdag; alleen fietsen / Vrijdag; alleen bakfietsen
tick | Het grote boek | Haal Sem en Emma uit het boek | Vergeven | *Sem / De buurman van 12 / *Emma / De kat
pick | Retour | Neem het drumstel terug | Terugnemen | Geurkaars; haar vierde / *Drumstel; de ouders smeken / Sokken; prima eigenlijk
stamp | Late verlanglijstjes | Stempel de laatste vijf lijstjes | GEDAAN | Daan / Yara / Milan / Lotte / Oma
choose | Schoentjes | Bestel 40 kilo pepernoten | Bestellen | Pepernoten: 1 kilo / *40 kilo / Spruitjes
out | Uitnodiging | Kom onder het feestje met de Kerstman uit | Hartstikke leuk / De boot vertrekt | Wie was er eerst, een debat; 27 december 10:00
write | Aan Sem, 7 | Leg het ontbrekende paard uit, in rijm | Versturen | Sem, jij vroeg de Sint om een pony, zo'n kleintje. Hij paste helaas niet in jouw maatje 33 schoentje. Daarom sokken. S.
`);

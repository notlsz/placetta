import { days } from '../job.js';
export default days(`
! Ga jij eens voor mij werken.
# Juf van het derde leerjaar = leerkracht, juf, meester, leraar, lerares | 22 naar huis. 21 met hun eigen boekentas.
pick | Verloren voorwerpen | Vind de rechterpantoffel van Lowie | Die is het | Linkerpantoffel; geen naam / *Rechterpantoffel; "LOWIE" / Brooddozen; 13 stuks | Maak de lijst met verloren voorwerpen en verwittig de ouders.
tick | Bosklassen | Herinner Arthur en Fien aan het briefje | Herinneren | Nora / *Arthur / Kobe / *Fien | Herinner de ouders die het briefje nog niet hebben ingediend.
choose | Rapport: Kobe | Zeg "een babbelkous" wat liever | Bewaren | Gedrag: Babbelkous / *Doet flink mee / Help | Schrijf de rapportcommentaren uit mijn notities.
stamp | Schriften | Stempel vijf schriften | GEZIEN | Nora / Arthur / Fien / Kobe / Lowie | Geef de punten van deze week in.
pick | Knutselkast | Bestel nieuwe plakstiften | Bestellen | Glitters; nooit meer / *Plakstiften; allemaal zonder dop / Kleurpotloden; uit eigen zak | Bestel het materiaal voor de klas en hou de ticketjes bij.
out | Uitnodiging | Geraak onder de personeelsvergadering uit | Heel graag / Ik moet verbeteren | Welbevinden, verplicht; Woensdag 13:00 | Zeg nee tegen vergaderingen op woensdagnamiddag.
write | Aan de mama van Kobe | Leg uit waar de hamster is | Versturen | Dag! Klein dingetje: de klashamster zit in Kobes boekentas. Hij zegt dat die ook eens weg wou. Maandag is goed. | Schrijf een ouder wat er vandaag gebeurd is.
# Ambtenaar bij de FOD = ambtenaar, bediende | Fijne avond. Bonne soirée.
pick | Loket | Roep het nummer dat alles bijheeft | Roepen | Nr. 17; foto ontbreekt / *Nr. 18; alles bij / Nr. 19; "gewoon een vraagje" | Sorteer de dossiers: welke zijn volledig?
tick | Tweetalige nota | Schrap de twee oude versies | Schrappen | *NL, oud / FR, final / *FR, oud / NL, final | Vertaal deze nota naar het Frans.
choose | Bevoegdheid | Zoek uit wie erover gaat | Versturen | Dit is voor: Federaal / *Vlaanderen / De gemeente, morgen | Zoek uit welke dienst waarover gaat.
stamp | Dossiers | Stempel vijf dossiers | ONTVANGEN | 12bis / 12ter / 13 / 14 / 15 | Zet de standaardbrieven van deze week klaar.
pick | Trein | Neem de trein die rijdt | Boeken | 16:04; afgeschaft / *16:34; te laat, maar hij is er / 17:04; staking | Zoek een trein die echt rijdt.
out | Uitnodiging | Geraak onder de tweetalige workshop uit | Avec plaisir / Ik heb al vergadering | Comité over de comités; Vrijdag 15:00 | Zeg elke vergadering zonder agenda af.
write | Aan mijnheer Peeters | Leg de zevende regering uit | Versturen | Geachte, uw dossier is volledig. We wachten enkel nog op het akkoord van de overkant van de straat. Dat is een ander gewest. | Schrijf iemand vriendelijk wat er nog ontbreekt.
# Sinterklaas | Eén paard, één boot, drie talen.
pick | Keuring | Boek het paard in voor dinsdag | Boeken | *Dinsdag; plaats voor één paard / Woensdag; alleen ezels / Vrijdag; alleen fietsen
tick | Het grote boek | Haal Arthur en Nora uit het boek | Vergeven | *Arthur / De buur van 12 / *Nora / De kat
pick | Retour | Neem het drumstel terug | Terugnemen | Geurkaars; haar vierde / *Drumstel; de ouders smeken / Speculaas; die blijft hier
stamp | Late brieven | Stempel de laatste vijf brieven | GEDAAN | Lowie / Fien / Kobe / Louise / Bomma
choose | Schoentjes | Bestel 40 kilo mandarijnen | Bestellen | Mandarijnen: 1 kilo / *40 kilo / Spruitjes
out | Uitnodiging | Geraak onder het personeelsfeest uit | Heel graag / De boot vertrekt | Stoofvlees en karaoke; 31 december 20:00
write | Aan Arthur, 7 | Leg de ontbrekende pony uit | Versturen | Beste Arthur, de pony paste niet door de schouw. We hebben het twee keer geprobeerd. Mijn paard was beledigd. Veel plezier met de sokken. S.
`);

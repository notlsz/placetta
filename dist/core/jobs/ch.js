import { days } from '../job.js';
export default days(`
! Gang du für mich go schaffe.
# Primarlehrerin = lehrer, lehrerin, primarlehrer, lehrperson | 21 gingen heim. 20 in den eigenen Finken.
pick | Fundkiste | Finde Nicos rechten Finken | Der da | Linker Finken; ohne Namen / *Rechter Finken; «NICO» / Znüniboxen; 13 Stück | Schreib die Liste der Fundsachen und informiere die Eltern.
tick | Schulreise | Erinnere Luca und Mia an den Zettel | Erinnern | Lea / *Luca / Nino / *Mia | Erinnere die Eltern, deren Zettel noch fehlt.
choose | Zeugnis: Nino | Schreib «redet immer» in nett | Speichern | Verhalten: Redet immer / *Bringt sich gern ein / Hilfe | Schreib mir die Berichte aus meinen Notizen.
stamp | Hausaufgaben | Stemple fünf Hefte | GESEHEN | Lea / Luca / Nino / Mia / Nico | Trag die Noten der Woche ein.
pick | Bastelmaterial | Bestell neue Leimstifte | Bestellen | Glitzer; nie wieder / *Leimstifte; alle ohne Deckel / Blockflöten; 21, warum | Bestell das Material für die Klasse und sammle die Quittungen.
out | Einladung | Komm um die Sitzung am Mittwoch herum | Sehr gerne / Ich korrigiere | Sitzung zur Sitzungskultur; Mittwoch, 13:30 | Sag Sitzungen am freien Nachmittag ab.
write | An Ninos Mami | Erklär ihr, wo der Hamster ist | Senden | Grüezi! Kleine Sache: Der Klassenhamster ist in Ninos Thek. Nino sagt, er wollte mal raus. Reicht es bis Montag? | Schreib Eltern, was heute los war.
# Treuhänderin = treuhänder, buchhalter, buchhalterin | Auf den Rappen genau. Es war ein Fünfräppler.
pick | Differenz | Finde die fünf Rappen | Gefunden | Büromaterial; stimmt / Znüni; stimmt leider auch / *Parkuhr Zug; -.05 | Such die Differenz in dieser Abrechnung.
tick | Belege | Fordere die zwei fehlenden Belege an | Nachfragen | Miete / *Nachtessen, 6 Personen / Strom / *«Diverses» | Schreib den Kunden, welche Belege fehlen.
choose | Buchung | Buch das Raclette als Kundenanlass | Buchen | Konto: Privat / *Kundenanlass / Medikamente | Kontiere die Belege vom letzten Monat.
stamp | Abschlüsse | Stemple fünf Abschlüsse | GEPRÜFT | Zug / Baar / Cham / Horgen / Uster | Stell die Abschlüsse zusammen.
pick | Fristen | Verlängere die Frist, die morgen abläuft | Verlängern | Meier AG; Ende März / *Huber GmbH; morgen / Verein Jodel; seit 2019 | Behalte alle Steuerfristen im Blick.
out | Einladung | Komm um den spontanen Apéro herum | Sehr gerne / Hab Abschluss | Spontan, in drei Wochen; Donnerstag, 17:00 | Sag Termine in der Abschlusszeit ab.
write | An Herrn Huber | Frag nach dem «Diverses» | Senden | Guten Tag Herr Huber, was genau ist «Diverses, Fr. 4800.–»? Der Beleg ist ein Bierdeckel. Freundliche Grüsse | Frag einen Kunden nach einem Beleg.
# Samichlaus | Ein Esel, ein Schmutzli, 400 Termine.
pick | Esel-MFK | Buch den Esel für Dienstag ein | Buchen | *Dienstag; Platz für einen Esel / Mittwoch; nur Kühe / Freitag; nur Velos
tick | Grosses Buch | Streich Nico und Mia aus dem Buch | Verzeihen | *Nico / Herr Keller, 2. Stock / *Mia / Die Katze
choose | Sack | Bestell 40 Kilo Mandarinen | Bestellen | Mandarinen: 1 Kilo / *40 Kilo / Rosenkohl
stamp | Versli | Stemple fünf aufgesagte Versli | BRAV | Lea / Luca / Nino / Mia / Papi
pick | Parkplatz | Stell den Esel in die blaue Zone | Parkieren | Gelbes Feld; Busse / *Blaue Zone; mit Parkscheibe / Hauseingang; Busse mit Brief
out | Einladung | Komm um die Klausenfeier herum | Ho, ho / Ich schlafe | Vereinsabend mit Gesang; 31. Dezember, 20:00
write | An Nico, 7 | Erklär das fehlende Pony | Senden | Lieber Nico, das Pony passte nicht in den Sack. Wir haben es zweimal versucht. Der Esel lässt grüssen. Dein Samichlaus
`);

import { days } from '../job.js';
export default days(`
! Geh mal für mich arbeiten.
# Grundschullehrerin = lehrer, lehrerin, grundschullehrer, lehrkraft, pädagoge, pädagogin, gymnasiallehrer, gymnasiallehrerin, erzieherin, erzieher | 24 gingen nach Hause. 23 in den eigenen Schuhen.
pick | Fundkiste | Finde Emils rechten Hausschuh | Der da | Linker Hausschuh; ohne Namen / *Rechter Hausschuh; „EMIL“ / Trinkflaschen; 13 Stück | Schreib die Liste der Fundsachen und sag den Eltern Bescheid.
tick | Klassenfahrt | Erinnere Noah und Lina an den Zettel | Erinnern | Emma / *Noah / Ben / *Lina | Erinnere die Eltern, deren Zettel noch fehlt.
choose | Zeugnis: Finn | Schreib „redet immer“ in nett | Speichern | Verhalten: Redet immer / *Beteiligt sich rege / Hilfe | Schreib mir die Zeugnistexte aus meinen Notizen.
stamp | Hausaufgaben | Stemple fünf Hefte | GESEHEN | Emma / Noah / Lina / Ben / Mia | Trag die Noten der Woche ein.
pick | Bastelbedarf | Bestell neue Klebestifte | Bestellen | Glitzer; nie wieder / *Klebestifte; alle ohne Deckel / Laminierfolie; aus eigener Tasche | Bestell das Material für die Klasse und sammel die Belege.
out | Einladung | Komm um die Konferenz am Freitag herum | Sehr gern / Ich korrigiere | Gesund im Kollegium, Pflicht; Freitag, 15:30 | Sag Konferenzen am Freitagnachmittag ab.
write | An Finns Mama | Erklär ihr, wo der Hamster ist | Senden | Hallo! Kleine Sache: Der Klassenhamster ist in Finns Rucksack. Finn sagt, er wollte mal raus. Reicht es bis Montag? | Schreib Eltern, was heute los war.
# Abteilungsleiter = manager, managerin, teamleiter, teamleiterin, projektleiter, projektleiterin, projektmanager, projektmanagerin, abteilungsleiterin, produktmanager, produktmanagerin, büro, sachbearbeiter, sachbearbeiterin, angestellter, angestellte, bürokauffrau, bürokaufmann, sekretärin, assistentin, beamter, beamtin | Mahlzeit. Äh, schönen Feierabend.
pick | Kostenstelle 4711 | Genehmige die Kekse | Genehmigen | Bürostuhl; braucht drei Angebote / *Kekse; 4,20 € / Gehaltserhöhung; liegt seit 2023 | Geh die kleinen Ausgaben durch.
tick | Folie 41 | Streich „Synergie“ und „mitnehmen“ | Streichen | *Synergie / Echte Zahlen / *Alle mitnehmen / Nächste Schritte | Mach aus meinen Notizen fünf klare Folien.
pick | Besprechungsraum | Buch den Raum, in dem der Beamer geht | Buchen | Raum Köln; Beamer kaputt / *Raum Ulm; Beamer geht / Raum Bonn; Lüften nicht möglich | Buch Dienstag um zehn einen Raum für acht Leute.
choose | Projektampel | Mach aus Rot ein Gelb | Ändern | Status: Rot / *Gelb / Grün | Schreib meinen Statusbericht für die Woche.
stamp | Urlaubsanträge | Stemple fünf Urlaubsanträge | GENEHMIGT | Priya / Jens / Ute / Mehmet / Tom | Schau, ob sich die Urlaube überschneiden.
out | Einladung | Komm um das Jour fixe herum | Passt mir gut / Hab einen Anschluss | Weniger Meetings, Teil 3; Freitag, 14:00 | Sag jedes Meeting ohne Agenda ab.
write | An das Team | Bedank dich wie ein Mensch | Senden | Danke euch, gute Woche. Macht Feierabend. Wer noch lüftet, bitte das Fenster wieder zu. | Schreib dem Team ein kurzes Danke.
# Weihnachtsmann | Eine Nacht im Jahr, haben sie gesagt.
pick | Schlitten-TÜV | Buch den Schlitten für Dienstag ein | Buchen | *Dienstag; Platz für 8 Rentiere / Mittwoch; nur ohne Tiere / Freitag; nur Fahrräder
tick | Liste „unartig“ | Streich Finn und Mia von der Liste | Verzeihen | *Finn / Herr Krause, 2. Stock / *Mia / Die Katze
pick | Umtausch | Nimm das Schlagzeug zurück | Zurück | Duftkerze; ihre vierte / *Schlagzeug; die Eltern flehen / Socken; eigentlich ganz gut
stamp | Späte Wunschzettel | Stemple die letzten fünf Wunschzettel | ERLEDIGT | Emma / Ben / Lina / Paul / Oma
choose | Rentierfutter | Bestell 40 Sack Möhren | Bestellen | Möhren: 1 Sack / *40 Sack / Rosenkohl
out | Einladung | Komm um das Karaoke der Wichtel herum | Ho, ho, ho / Ich schlafe | Betriebsfeier, Lied mitbringen; 31. Dezember, 20:00
write | An Finn, 7 | Erklär das fehlende Pony | Senden | Lieber Finn, das Pony passte nicht durch den Schornstein. Wir haben es zweimal versucht. Viel Freude mit den Socken. Dein W.
`);

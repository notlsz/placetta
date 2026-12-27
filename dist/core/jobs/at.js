import { days } from '../job.js';
export default days(`
! Geh bitte für mich hackeln.
# Volksschullehrerin = lehrer, lehrerin, volksschullehrer, lehrkraft, pädagogin, pädagoge | 24 sind daheim. 23 in den eigenen Patschen.
pick | Fundkiste | Find Emils rechten Patschen | Der da | Linker Patschen; ohne Namen / *Rechter Patschen; „EMIL“ / Trinkflaschen; 13 Stück | Schreib die Liste der Fundsachen und gib den Eltern Bescheid.
tick | Skikurs | Erinner den Jakob und die Leni ans Formular | Erinnern | Anna / *Jakob / Felix / *Leni | Erinner die Eltern, die das Formular noch nicht geschickt haben.
choose | Zeugnis: Felix | Schreib „tratscht immer“ in nett | Speichern | Verhalten: Tratscht immer / *Bringt sich gern ein / Bitte nicht | Schreib mir die Beurteilungen aus meinen Notizen.
stamp | Hausübungen | Stempel fünf Hefte | GESEHEN | Anna / Jakob / Leni / Felix / Marie | Trag die Noten der Woche ein.
pick | Bastelsachen | Bestell neuen Uhu | Bestellen | Glitzer; nie wieder / *Klebestifte; alle ohne Kappl / Tixo; aus eigener Tasche | Bestell das Material für die Klasse und heb die Rechnungen auf.
out | Einladung | Komm um die Konferenz am Freitag herum | Sehr gern / Ich verbesser grad | Gesund im Kollegium, verpflichtend; Freitag, 14:30 | Sag Konferenzen am Freitagnachmittag ab.
write | An die Mama vom Felix | Erklär ihr, wo der Hamster ist | Senden | Grüß Gott! Kleinigkeit: Der Klassenhamster ist beim Felix im Rucksack. Er sagt, der wollt auch einmal heim. Montag passt. | Schreib Eltern, was heute los war.
# Beamtin im Magistrat = beamter, beamtin, magistrat, verwaltung, manager, teamleiter, projektleiter, sachbearbeiterin, sachbearbeiter, büro | Küss die Hand. Der Schalter ist zu.
pick | Wartenummern | Ruf die Nummer auf, die alles mithat | Aufrufen | Nr. 17; Foto fehlt / *Nr. 18; alles dabei / Nr. 19; „nur eine Frage“ | Sortier die Anträge: Was ist vollständig, was nicht?
tick | Meldezettel | Fordere Foto und Unterschrift nach | Nachfordern | Ausweis / *Foto / Formular 4b / *Unterschrift | Schreib allen, denen noch Unterlagen fehlen.
choose | Titel | Schreib „Frau Hofrat“ dazu | Speichern | Anrede: Frau / *Frau Hofrat / Hallo | Setz den Brief so auf, dass die Anrede stimmt.
stamp | Bescheide | Stempel fünf Bescheide | BEWILLIGT | 12a / 12b / 12c / 13 / 13a | Schreib die Bescheide dieser Woche vor.
pick | Kaffeepause | Bestell eine Melange für halb zehn | Bestellen | Verlängerter; für den Chef / *Melange; für die Frau Hofrat / Decaf; für niemanden | Mach die Bestellung für die Teeküche.
out | Einladung | Komm um den Jour fixe herum | Mit Vergnügen / Hab Parteienverkehr | Digitalisierung, bitte ausdrucken; Freitag, 13:00 | Sag Termine nach zwölf am Freitag ab.
write | An Herrn Novak | Erklär ihm den elften Stempel | Senden | Sehr geehrter Herr Novak, es fehlt nur noch ein Stempel. Den gibt es im Nebengebäude. Das Nebengebäude ist im 21. Bezirk. | Schreib jemandem freundlich, was noch fehlt.
# Christkind | Durchs Fenster rein, durchs Fenster raus.
pick | Flügel-Pickerl | Buch die Flügel für Dienstag ein | Buchen | *Dienstag; beide Flügel / Mittwoch; nur der linke / Freitag; nur Mopeds
tick | Christbaum | Bestell Kerzen und Lametta nach | Bestellen | *Kerzen / Einen zweiten Baum / *Lametta / Karpfen
pick | Umtausch | Nimm das Schlagzeug zurück | Zurück | Duftkerze; ihre vierte / *Schlagzeug; die Eltern flehen / Socken; eh gut
stamp | Späte Briefe | Stempel die letzten fünf Briefe | ERLEDIGT | Anna / Felix / Leni / Paul / Oma
choose | Auftritt | Läute und sei weg, bevor wer schaut | Speichern | Nach dem Läuten: Winken / *Weg sein / Selfie
out | Einladung | Komm um das Treffen mit dem Weihnachtsmann herum | Na gern / Ich bin geheim | Thema: Wer war das jetzt; 27. Dezember, 10:00
write | An Felix, 7 | Erklär das fehlende Pony | Senden | Lieber Felix, das Pony hat nicht durchs Fenster gepasst. Wir haben beide Flügel aufgemacht. Viel Freude mit den Socken. Dein Christkind
`);

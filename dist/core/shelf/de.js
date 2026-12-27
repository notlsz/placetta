import { days } from '../job.js';
/** A day for the jobs people type most. See en.js. */
export default days(`
# Krankenschwester = krankenpfleger, pflegekraft, pflegefachkraft, altenpflegerin, altenpfleger, pfleger, pflegerin, hebamme, sanitäter, pflege | Feierabend. In Zimmer 4 klingelt es.
pick | Dienstplan | Gib Tom die Nacht am Donnerstag | Tauschen | Anja; schuldet dir schon zwei / *Tom; mag Nächte / Niemand; also du | Such jemanden, der am Donnerstag meine Nachtschicht nimmt.
tick | Materialwagen | Bestell Handschuhe in M und Pflaster | Bestellen | *Handschuhe, M / Handschuhe, XXL / *Pflaster / Geduld | Bestell nach, was auf dem Wagen fehlt.
choose | Pausenzettel | Trag deine Pause ein | Speichern | Pause: 30 Minuten / 10 Minuten, im Stehen / *Welche Pause? | Füll meinen Stundenzettel für diese Woche aus.
out | Einladung | Drück dich vor dem Achtsamkeitskurs | Wie schön / Da habe ich Dienst | Ruhe im Beruf; Dienstag 14 Uhr, dein freier Tag | Sag nett ab, wenn ich schon wieder einspringen soll.
write | An die Frühschicht | Gesteh das mit dem Pudding | Senden | Morgen! Es war ruhig, Entschuldigung für das Wort. Der Pudding im Kühlschrank war ein medizinischer Notfall. Ich schulde euch einen. | Schreib dem Team eine kurze Übergabe.
# Arzt = ärztin, hausarzt, hausärztin, assistenzarzt, assistenzärztin, chirurg, chirurgin, kinderarzt, zahnarzt, zahnärztin, tierarzt, tierärztin, mfa, arzthelferin | Vierzig Patienten, ein Kaffee, kalt.
pick | Faxeingang | Leg das Fax ab, das man lesen kann | Ablegen | Seite 1 von 14; kopfüber / Leere Seite; zweimal da / *Laborbericht; lesbar | Sortier die Faxe und leg jedes dahin, wo es hingehört.
tick | Zur Unterschrift | Unterschreib Attest und Überweisung | Unterschreiben | *Attest / Mein eigener Urlaub / *Überweisung / Leeres Formular | Bereite die Formulare vor, ich unterschreibe nur noch.
stamp | Kasse, Widerspruch | Stempel fünf Widersprüche | NOCHMAL | A-12 / B-7 / C-31 / D-2 / E-19 | Schreib der Kasse noch einmal, mit allem, was sie wollte.
out | Einladung | Drück dich vor der Softwareschulung | Gern / Ich habe Sprechstunde | Das neue System, Teil 6; Donnerstag, Mittagspause | Sag alles ab, was in meine Mittagspause fällt.
write | An den Empfang | Frag, was um zehn los ist | Senden | Kurze Frage: Um zehn habe ich neun Leute und einen von mir. Mögen acht davon vielleicht eine andere Uhrzeit? Danke! | Bitte den Empfang, die Doppeltermine zu verschieben.
# Anwalt = anwältin, rechtsanwalt, rechtsanwältin, jurist, juristin, notar, notarin, steuerberater, steuerberaterin, richter, richterin | Mit freundlichen Grüßen, gute Nacht.
pick | Fassungen | Öffne die, die wirklich gilt | Öffnen | Vertrag, final; ist er nicht / Vertrag, neu; ist er alt / *Vertrag, signiert; der ist es | Vergleich diese zwei Fassungen und sag mir, was neu ist.
tick | Stundenzettel | Rechne Anruf und Mail dazu ab | Abrechnen | *Anruf / Mittagessen / *Mail darüber / Gedanken unter der Dusche | Füll meinen Stundenzettel nach dem Kalender aus.
choose | Schreiben | Schließ fast freundlich | Speichern | Gruß: Herzlichst / *Hochachtungsvoll / Wir sehen uns vor Gericht | Lies diesen Vertrag und liste auf, was ungewöhnlich ist.
out | Einladung | Drück dich vor dem Netzwerkfrühstück | Mit Vergnügen / Ohne Anerkennung: nein | Brezeln und Compliance; Mittwoch 7 Uhr | Sag ab, was man nicht abrechnen kann.
write | An die Gegenseite | Bitte um die fehlende Seite | Senden | Sehr geehrte Kollegin, uns liegen die Seiten eins bis elf und dreizehn bis vierzig vor. Sicher ein Zufall. Dürften wir auch Seite zwölf sehen? | Schreib der Gegenseite und bitte um das, was fehlt.
# Buchhalterin = buchhalter, buchhaltung, controller, controllerin, steuerfachangestellte, finanzbuchhalter, bilanzbuchhalter, bankkauffrau, bankkaufmann, banker, bankerin | Es geht auf. Niemand fasst jetzt etwas an.
pick | Schuhkarton | Behalt den lesbaren Beleg | Behalten | Thermopapier; ein Gedicht? / *Druckerpapier; 24,90 € / Serviette; "Essen, ehrlich" | Sortier diese Belege und trag sie in eine Tabelle ein.
tick | Monatsabschluss | Fordere Kontoauszug und Lohnliste an | Anfordern | *Kontoauszug / Das Wetter / *Lohnliste / Meine Jugend | Frag alle nach den Unterlagen, die noch fehlen.
choose | Konto | Find ein Konto für die Karaokemaschine | Buchen | Konto: Reisekosten / *Teambildung / Gesundheit | Buch diese Ausgaben auf die richtigen Konten.
stamp | Abstimmung | Zeichne fünf Konten ab | STIMMT | 1200 / 1400 / 1600 / 4400 / 4920 | Gleich den Kontoauszug mit den Büchern ab.
write | An einen Mandanten | Bitte nett um die Belege | Senden | Guten Tag! Der Karton ist da, danke. Darin sind 340 Belege, zwei Schlüssel und ein Wurstbrot. Brauchen Sie die Schlüssel zurück? | Erinnere einen Mandanten an die fehlenden Belege.
# Programmierer = programmiererin, softwareentwickler, softwareentwicklerin, entwickler, entwicklerin, informatiker, informatikerin, it, admin, systemadministrator, ingenieur, ingenieurin | Alles außer Code. Bitte sehr.
pick | Stand-up | Sag, was du gestern gemacht hast | Posten | "Wie Montag"; ehrlich / *"Etwas entblockt"; klingt gut / Nichts; Mikro war aus | Schreib mein Update aus den Tickets von gestern.
tick | Alte Tickets | Schließ die zwei über Blau | Schließen | *Knopf ist blau / Server brennt / *Knopf ist zu blau / Login geht nicht | Geh die alten Tickets durch und schließ, was längst erledigt ist.
choose | Schätzung | Schätz es wie immer | Speichern | Aufwand: Ein Tag / *Ein Tag, also zwei Wochen / Das weiß niemand | Mach aus diesem Gespräch Tickets.
out | Einladung | Drück dich vor dem Tempo-Meeting | Klar / Ich muss neu starten | Warum sind wir langsamer?; Donnerstag, ganztägig | Sag alles ab, was in meine ruhigen Stunden fällt.
write | An die ganze Firma | Erklär den Ausfall auf Deutsch | Senden | Hallo zusammen, alles läuft wieder. Schuld war ein Leerzeichen. Eines. Wir haben mit ihm gesprochen, es kommt nicht mehr vor. | Erklär diesen Ausfall Leuten, die nicht programmieren.
# Designer = designerin, grafiker, grafikerin, grafikdesigner, grafikdesignerin, architekt, architektin, art director, illustratorin, illustrator, mediengestalter, mediengestalterin | Das Logo ist jetzt größer. Alles andere ist schlechter.
pick | Feedback | Nimm das, womit man arbeiten kann | Annehmen | "Mach es knackiger"; Vertrieb / *"Logo ist abgeschnitten"; stimmt / "Meine Nichte malt"; schön | Zieh aus dem Feedback heraus, was ich wirklich ändern soll.
tick | Dateien | Lösch die zwei alten Finals | Löschen | *Final, alt / Styleguide / *Final, noch älter / Logo, Vektor | Räum meinen Projektordner auf.
choose | Hausfarbe | Nimm das Blau, das der Chef meint | Speichern | Blau: Das alte / *Das vom Auto seiner Frau / Blau, aber grün | Schreib auf, was bei den Farben beschlossen wurde.
stamp | Stockfotos | Lehn fünf Handschläge ab | NEIN | Hand 1 / Hand 2 / Hand 3 / Hand 4 / Hand 5 | Such freie Bilder, die nicht nach Stockfoto aussehen.
write | An den Kunden | Sag nein zur Hochzeitsschrift | Senden | Danke für die Idee! Die Schrift ist sehr herzlich. Zu herzlich. Ihre Mahnung klingt jetzt wie eine Einladung. Wollen wir kurz telefonieren? | Antworte dem Kunden freundlich und rette den Entwurf.
# Vertriebler = verkäufer, verkäuferin, vertrieb, sales, außendienst, vertriebsleiter, vertriebsleiterin, makler, maklerin, immobilienmakler, versicherungsmakler, account manager | Ich wollte nur kurz nachhaken. Gute Nacht.
pick | Nachfassen | Schreib dem, der 14-mal geöffnet hat | Schreiben | Dana; im Urlaub seit Juni / *Viktor; 14-mal geöffnet / Lutz; "bitte austragen" | Schreib allen, die noch nicht geantwortet haben.
tick | Kundenakte | Füll aus, was der Chef prüft | Speichern | *Nächster Schritt / Schuhgröße / *Abschlussdatum / Gefühle | Trag meine Gesprächsnotizen in die Kundenakten ein.
choose | Großer Fisch | Sei ehrlich beim großen Auftrag | Verschieben | Stand: Gewonnen / *Fanden sie spannend / In der Rechtsabteilung | Sag mir, welche Angebote eingeschlafen sind.
stamp | Visitenkarten | Tipp fünf Visitenkarten ab | DRIN | Karte 1 / Karte 2 / Karte 3 / Karte 4 / Karte 5 | Mach aus diesen Visitenkarten Kontakte.
write | An Viktor | Hak nach, ohne nachzuhaken | Senden | Hallo Viktor, ich hake nicht nach. Ich war nur gerade in der Nähe Ihres Postfachs. Passt Donnerstag, oder soll ich aufhören, charmant zu sein? | Schreib eine kurze Nachfrage, die nicht so klingt.
# Personalerin = personaler, hr, personalabteilung, recruiter, recruiterin, personalreferent, personalreferentin, personalleiter, personalleiterin | Wir behalten Ihre Unterlagen. Wirklich.
pick | Bewerbungen | Lad die ein, die die Anzeige gelesen hat | Einladen | "Sehr geehrte Herren"; falsche Firma / *Nora; kennt die Stelle / "Ninja"; ohne Adresse | Lies die Bewerbungen und sag mir, wer passt und warum.
tick | Stellenanzeige | Streich "Hands-on" und "Obstkorb" | Streichen | *Hands-on / Gehalt / *Obstkorb / Arbeitszeit | Schreib eine Anzeige, die man gern liest.
fill | Gespräch | Trag Nora für Dienstag ein | Eintragen | Wer = Nora / Wann = Dienstag, 15 Uhr / Raum = Der mit den Stühlen | Find einen Termin, an dem wir alle vier können.
stamp | Urlaubsanträge | Genehmige fünf Urlaube | SCHÖN | Aylin / Jonas / Meike / Tom / Priya | Prüf die Urlaubsanträge auf Überschneidungen.
write | An die ganze Küche | Schreib den Zettel über den Fisch | Senden | Hallo zusammen, es geht um niemanden. Fisch ist etwas Schönes. Die Mikrowelle gehört uns allen. Beides kann wahr sein. Eure Personalabteilung | Schreib einen freundlichen Hinweis für die Küche.
# Chefin = chef, geschäftsführer, geschäftsführerin, gründer, gründerin, selbstständig, selbstständige, freiberufler, freiberuflerin, unternehmer, unternehmerin, ceo, inhaber, inhaberin | Heute hat niemand gekündigt. Ich auch nicht.
pick | Abos | Kündige das, das niemand nutzt | Kündigen | Kaffee; tragende Wand / *Team-Horoskop; 89 € im Monat / Die Bank; verlockend | Find Abos, die niemand nutzt, und kündige sie.
tick | Quartalsbericht | Behalt die gute Kurve und das Teamfoto | Behalten | *Kurve nach oben / Kurve nach unten / *Teamfoto / Learnings | Mach aus den Zahlen vom letzten Monat einen Bericht.
choose | Lage | Sag es, wie man es sagt | Speichern | Stand: Pleite / *Großes Interesse / Frag meine Mutter | Schreib auf, was diese Woche wirklich wichtig ist.
out | Einladung | Drück dich vor dem kurzen Kaffee | Immer gern / Mein Kopf ist belegt | "Nur mal austauschen"; Donnerstag 16 Uhr | Sag allen nett ab, die nur kurz reden wollen.
write | Ans Finanzamt | Antworte dem Finanzamt | Senden | Sehr geehrte Damen und Herren, das angemahnte Formular liegt bei, zum dritten Mal. Es ist inzwischen ein guter Freund. Mit freundlichen Grüßen | Lies den Brief vom Finanzamt und sag mir, was sie wollen.
# Student = studentin, studierende, doktorand, doktorandin, schüler, schülerin, azubi, auszubildender, auszubildende, praktikant, praktikantin, werkstudent, werkstudentin | Abgabe 23:59. Abgegeben 23:58. Eingeschlafen 0:04.
pick | Bibliothek | Nimm den Band, den keiner hat | Ausleihen | Band 1; 40 warten / *Band 2; seltsamerweise da / Der Film; zählt nicht | Find fünf gute Quellen für meine Hausarbeit.
tick | Gruppenarbeit | Dank den zweien, die etwas getan haben | Danken | *Mia / Joshua, "voll im Stress" / *Emre / "Wer schreibt da?" | Mach einen Plan für die Gruppenarbeit, mit Terminen.
choose | Ausrede | Nimm eine, die wir noch nicht hatten | Speichern | Grund: Der Hund / *Die Bahn / Der Hund, wieder | Mach aus meinen Notizen Fragen zum Lernen.
out | Einladung | Drück dich vor der Lerngruppe | Oh, Karteikarten / Ich lerne allein | "Wir lernen da nie"; Dienstag 20 Uhr | Plan meine Woche so, dass ich auch schlafe.
write | An die Professorin | Bitte um zwei Tage mehr | Senden | Sehr geehrte Frau Professorin, die Arbeit ist fast fertig. Ich habe Titel, Schluss und ein sehr gutes Gefühl. Dürfte ich den Rest am Freitag abgeben? | Bitte höflich und rechtzeitig um mehr Zeit.
# Mama = papa, mutter, vater, hausfrau, hausmann, eltern, elternzeit, oma, opa, tagesmutter, babysitter | Wer ruft mich? Wo ist mein Handy? In meiner Hand.
pick | Schwimmtasche | Find die andere Flosse | Einpacken | Eine Socke; nicht unsere / *Blaue Flosse; unterm Bett / Brille; für eine Puppe | Mach eine Packliste für jeden Tag der Woche.
tick | Elternbrief | Unterschreib Ausflug und Allergien | Unterschreiben | *Ausflug / Petition für mehr Pause / *Allergien / Kuchenbasar, wieder | Lies den Elternbrief und sag mir, was bis wann nötig ist.
choose | Abendessen | Etwas, das alle drei essen | Kochen | Heute: Fisch / *Nudeln, ohne alles / Nudeln, mit Rede | Plan fünf Abendessen und schreib die Einkaufsliste.
out | Einladung | Drück dich vor dem siebten Geburtstag | Wie schön / Da haben wir etwas | Trampolinhalle, 20 Kinder; Sonntag 10 Uhr | Antworte auf die Einladungen und find Geschenke.
write | In die Kita-Gruppe | Frag, wem die Jacke gehört | Senden | Hallo! Wir haben eine Jacke, die nicht unsere ist. Darin sind elf Steine und eine halbe Brezel. Wer sie vermisst: Es geht ihnen gut. | Fass die Gruppe zusammen. Was muss ich tun?
`);

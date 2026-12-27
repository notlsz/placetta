import { days } from '../job.js';
/** A day for the jobs people type most. See en.js. */
export default days(`
# Infermiera = infermiere, oss, operatrice sanitaria, operatore sanitario, ostetrica, badante, soccorritore | Finito. Suonano già alla 4.
pick | Turni | Dai a Tommaso la notte di giovedì | Scambia | Anna; te ne deve già due / *Tommaso; ama le notti / Nessuno; quindi tu | Trova qualcuno che prenda la mia notte di giovedì.
tick | Carrello | Riordina guanti M e cerotti | Ordina | *Guanti, M / Guanti, XXL / *Cerotti / Pazienza | Riordina quello che manca sul carrello.
choose | Foglio pause | Segna la tua pausa | Salva | Pausa: 30 minuti / 10 minuti, in piedi / *Quale pausa? | Compila il mio foglio ore della settimana.
out | Invito | Evita il corso di benessere | Che gioia / Sono di turno | La calma al lavoro; martedì 14:00, il tuo riposo | Di' di no, con garbo, quando mi richiamano.
write | Al turno del mattino | Confessa del budino | Invia | Buongiorno! Notte tranquilla, scusate la parola. Il budino in frigo è stato un'emergenza medica. Ve ne devo uno. | Scrivi una consegna breve per il reparto.
# Medico = dottore, dottoressa, medico di base, specializzando, specializzanda, chirurgo, chirurga, pediatra, dentista, veterinario, veterinaria, farmacista | Quaranta pazienti, un caffè, freddo.
pick | Fax in arrivo | Archivia quello che si legge | Archivia | Pagina 1 di 14; capovolta / Foglio bianco; arrivato due volte / *Referto; leggibile | Riordina i fax e metti ognuno al suo posto.
tick | Da firmare | Firma il certificato e la ricetta | Firma | *Certificato / Le mie ferie / *Ricetta / Modulo vuoto | Prepara i fogli, io devo solo firmare.
stamp | Assicurazione | Timbra cinque ricorsi | DI NUOVO | A-12 / B-7 / C-31 / D-2 / E-19 | Riscrivi all'assicurazione con tutto ciò che chiedeva.
out | Invito | Evita il corso sul nuovo programma | Volentieri / Ho pazienti | Il nuovo sistema, parte 6; giovedì, a pranzo | Rifiuta tutto quello che cade nella pausa pranzo.
write | All'accettazione | Chiedi che succede alle dieci | Invia | Una domanda: alle dieci ho nove persone e un solo me. A otto di loro andrebbe bene un altro orario? Grazie. | Chiedi all'accettazione di spostare i doppi appuntamenti.
# Avvocata = avvocato, praticante avvocato, praticante, notaio, giudice, legale, consulente legale, giurista | Distinti saluti, e buonanotte.
pick | Versioni | Apri quella davvero definitiva | Apri | Contratto finale; non lo è / Contratto nuovo; è vecchio / *Contratto firmato; è lui | Confronta queste due versioni e dimmi cosa è cambiato.
tick | Foglio ore | Fattura la telefonata e la mail | Fattura | *Telefonata / Pranzo / *Mail sulla telefonata / Idee sotto la doccia | Compila il mio foglio ore dall'agenda.
choose | Lettera | Chiudi quasi con affetto | Salva | Chiusura: Un abbraccio / *Distinti saluti / Ci vediamo in tribunale | Leggi questo contratto ed elenca cosa è insolito.
out | Invito | Evita la colazione di networking | Con piacere / Salvo ogni diritto, no | Cornetti e compliance; mercoledì 7:00 | Rifiuta ciò che non si può fatturare.
write | Alla controparte | Chiedi la pagina che manca | Invia | Gentile collega, abbiamo ricevuto le pagine da uno a undici e da tredici a quaranta. Sarà un caso. Possiamo vedere la dodici? | Scrivi alla controparte e chiedi ciò che manca.
# Commercialista = contabile, ragioniera, ragioniere, amministrativa, amministrativo, revisore, controller, bancario, bancaria, banchiere, consulente finanziario, responsabile amministrativo | Quadra. Nessuno tocchi niente.
pick | Scatola delle scarpe | Tieni lo scontrino leggibile | Tieni | Scontrino sbiadito; una poesia? / *Fattura; 24,90 € / Tovagliolo; "pranzo, giuro" | Riordina questi scontrini e mettili in una tabella.
tick | Chiusura del mese | Sollecita estratto conto e paghe | Sollecita | *Estratto conto / Il meteo / *Buste paga / La mia gioventù | Chiedi a ognuno i documenti che mancano.
choose | Conto | Trova un conto per il karaoke | Registra | Conto: Trasferte / *Spirito di squadra / Salute | Registra queste spese sui conti giusti.
stamp | Riconciliazione | Approva cinque conti | QUADRA | 1010 / 1020 / 2010 / 4010 / 5020 | Riconcilia l'estratto conto con i libri.
write | A un cliente | Chiedi gli scontrini con garbo | Invia | Buongiorno! La scatola è arrivata, grazie. Contiene 340 scontrini, due chiavi e un panino. Rivuole le chiavi? | Ricorda a un cliente gli scontrini che mancano.
# Programmatore = programmatrice, sviluppatore, sviluppatrice, informatico, informatica, ingegnere, ingegnere informatico, sistemista, tecnico informatico | Tutto tranne il codice. Prego.
pick | Riunione delle nove | Di' che cosa hai fatto ieri | Pubblica | "Come lunedì"; onesto / *"Sbloccato una cosa"; suona bene / Niente; microfono spento | Scrivi il mio riassunto dai ticket di ieri.
tick | Ticket vecchi | Chiudi i due sul blu | Chiudi | *Bottone blu / Server in fiamme / *Bottone troppo blu / Accesso rotto | Rivedi i vecchi ticket e chiudi quelli risolti.
choose | Stima | Stima come sempre | Salva | Impegno: Un giorno / *Un giorno, cioè due settimane / Non lo sa nessuno | Trasforma questa conversazione in ticket.
out | Invito | Evita la riunione sulla velocità | Certo / Devo riavviare | Perché siamo più lenti?; giovedì, tutto il giorno | Rifiuta ciò che cade nelle mie ore di silenzio.
write | A tutta l'azienda | Spiega il guasto in italiano | Invia | Ciao a tutti, funziona di nuovo. La colpa era di uno spazio. Uno solo. Gli abbiamo parlato, non succederà più. | Spiega questo guasto a chi non programma.
# Grafica = grafico, designer, architetto, architetta, illustratore, illustratrice, art director, interior designer, fotografo, fotografa, stilista | Il logo è più grande. Il resto è peggiorato.
pick | Commenti | Prendi quello che serve a qualcosa | Accetta | "Più grinta"; le vendite / *"Logo tagliato"; vero / "Mia nipote disegna"; bene | Estrai da questi commenti ciò che devo cambiare.
tick | File | Elimina i due vecchi finali | Elimina | *Finale, vecchio / Manuale / *Finale, più vecchio / Logo vettoriale | Metti in ordine la cartella del progetto.
choose | Colore | Scegli il blu che vuole il capo | Salva | Blu: Quello vecchio / *L'auto di sua moglie / Blu, ma verde | Annota ciò che è stato deciso sui colori.
stamp | Foto d'archivio | Rifiuta cinque strette di mano | NO | Mano 1 / Mano 2 / Mano 3 / Mano 4 / Mano 5 | Trova foto libere che non sembrino d'archivio.
write | Al cliente | Di' no al carattere da matrimonio | Invia | Grazie dell'idea! Quel carattere è molto affettuoso. Troppo. Il suo sollecito sembra una partecipazione. Ne parliamo? | Rispondi al cliente con garbo e salva il progetto.
# Venditore = venditrice, commerciale, vendite, agente immobiliare, agente di commercio, rappresentante, assicuratore, responsabile vendite, commessa, commesso | Volevo solo un cortese riscontro. Buonanotte.
pick | Solleciti | Scrivi a chi l'ha aperta 14 volte | Scrivi | Dana; in ferie da giugno / *Vittorio; aperta 14 volte / Lea; "cancellatemi" | Scrivi a tutti quelli che non hanno risposto.
tick | Scheda cliente | Compila ciò che guarda il capo | Salva | *Prossimo passo / Numero di scarpe / *Data di chiusura / Sentimenti | Riporta i miei appunti nelle schede clienti.
choose | Il cliente grosso | Sii onesto sulla vendita grossa | Sposta | Fase: Vinta / *"Sono entusiasti" / Persa all'ufficio legale | Dimmi quali preventivi si sono addormentati.
stamp | Biglietti da visita | Trascrivi cinque biglietti | FATTO | Carta 1 / Carta 2 / Carta 3 / Carta 4 / Carta 5 | Trasforma questi biglietti in contatti.
write | A Vittorio | Insisti senza insistere | Invia | Buongiorno Vittorio, non sto insistendo. Passavo solo vicino alla Sua casella di posta. Giovedì va bene, o smetto di essere affascinante? | Scrivi un sollecito breve che non sembri tale.
# Risorse umane = hr, selezionatrice, selezionatore, recruiter, ufficio personale, responsabile risorse umane, responsabile del personale | Terremo il Suo curriculum. Davvero.
pick | Candidature | Invita chi ha letto l'annuncio | Invita | "Egregi signori"; altra azienda / *Nora; conosce il posto / "Ninja"; senza indirizzo | Leggi le candidature e dimmi chi va bene, e perché.
tick | Annuncio | Togli "ninja" e "siamo una famiglia" | Togli | *Ninja / Stipendio / *Siamo una famiglia / Orario | Scrivi un annuncio che si legga volentieri.
fill | Colloquio | Metti Nora martedì alle tre | Fissa | Chi = Nora / Quando = Martedì, 15:00 / Sala = Quella con le sedie | Trova un orario che vada bene a tutti e quattro.
stamp | Ferie | Approva cinque richieste di ferie | GODETEVELA | Giulia / Luca / Sara / Tom / Marta | Controlla che le ferie non si sovrappongano.
write | A tutta la cucina | Scrivi il biglietto sul pesce | Invia | Ciao a tutti. Non riguarda nessuno. Il pesce è buonissimo. Il microonde è di tutti. Sono vere entrambe le cose. Le Risorse Umane | Scrivi un biglietto gentile per la cucina.
# Capo = titolare, imprenditore, imprenditrice, fondatore, fondatrice, direttore, direttrice, dirigente, libero professionista, libera professionista, partita iva, freelance, ceo, amministratore delegato | Oggi non si è dimesso nessuno. Neanch'io.
pick | Abbonamenti | Disdici quello che nessuno usa | Disdici | Caffè; muro portante / *Oroscopo del team; 89 € al mese / La banca; allettante | Trova gli abbonamenti che nessuno usa e disdicili.
tick | Relazione | Tieni la curva bella e la foto | Tieni | *Curva che sale / Curva che scende / *Foto del team / Insegnamenti | Fai una relazione con i numeri del mese scorso.
choose | Situazione | Dillo come si dice | Salva | Stato: Al verde / *Grande interesse / Chiedete a mia madre | Scrivi che cosa conta davvero questa settimana.
out | Invito | Evita il caffè veloce | Quando vuoi / Ho la testa occupata | "Solo due chiacchiere"; giovedì 16:00 | Rifiuta con garbo tutti i caffè veloci.
write | All'Agenzia delle Entrate | Rispondi, per la terza volta | Invia | Spettabile ufficio, si allega il modulo richiesto, per la terza volta. Ormai è un amico. Cordiali saluti | Leggi questa lettera e dimmi cosa vogliono.
# Studentessa = studente, universitario, universitaria, dottorando, dottoranda, stagista, tirocinante, liceale, laureando, laureanda | Scadenza 23:59. Consegnato 23:58. Dormo dalle 0:04.
pick | Biblioteca | Prendi il volume che nessuno ha | Prestito | Volume 1; 40 in attesa / *Volume 2; c'è, strano / Il film; non vale | Trova cinque buone fonti per la mia tesi.
tick | Lavoro di gruppo | Ringrazia i due che hanno fatto qualcosa | Ringrazia | *Mia / Giacomo, "incasinato" / *Omar / "Chi sei?" | Fai un piano con le date per il lavoro di gruppo.
choose | Scusa | Scegline una mai usata | Salva | Motivo: Il cane / *Il treno / Il cane, di nuovo | Trasforma i miei appunti in domande per studiare.
out | Invito | Evita il gruppo di studio | Che bello / Studio da sola | "Lì non si studia mai"; martedì 20:00 | Organizza la mia settimana in modo che io dorma.
write | Alla professoressa | Chiedi due giorni in più | Invia | Gentile professoressa, la tesina è quasi pronta. Ho il titolo, la fine e un'ottima sensazione. Posso consegnare il resto venerdì? | Chiedi una proroga, con educazione e per tempo.
# Mamma = papà, madre, padre, casalinga, casalingo, genitore, nonna, nonno, babysitter, tata | Chi mi chiama? Dov'è il telefono? In mano.
pick | Borsa della piscina | Trova l'altra pinna | Metti via | Un calzino; non è nostro / *Pinna blu; sotto il letto / Occhialini; di una bambola | Fai la lista dello zaino per ogni giorno.
tick | Avviso della scuola | Firma la gita e le allergie | Firma | *Gita allo zoo / Petizione per la ricreazione / *Allergie / Torta, di nuovo | Leggi l'avviso della scuola e dimmi cosa fare, ed entro quando.
choose | Cena | Qualcosa che mangino tutti e tre | Cucina | Stasera: Pesce / *Pasta in bianco / Pasta con discorso | Pianifica cinque cene e la lista della spesa.
out | Invito | Evita il settimo compleanno | Che gioia / Abbiamo un impegno | Tappeti elastici, 20 bambini; domenica 10:00 | Rispondi agli inviti e trova i regali.
write | Al gruppo dei genitori | Chiedi di chi è la giacca | Invia | Ciao! Abbiamo una giacca che non è nostra. Dentro ci sono undici sassi e mezzo cornetto. Stanno bene e vi aspettano. | Riassumi il gruppo dei genitori. Che cosa devo fare?
`);

import { days } from '../job.js';
export default days(`
! Vacci tu al lavoro.
# Maestra elementare = maestra, maestro, insegnante, professore, professoressa, prof, docente | Ne sono usciti 24. Con le loro scarpe, 23.
pick | Oggetti smarriti | Trova la scarpa destra di Tommaso | È lei | Scarpa sinistra; senza nome / *Scarpa destra; «TOMMI» / Cappellini; sono 13 | Fai l'elenco degli oggetti smarriti e avvisa i genitori.
tick | Gita scolastica | Sollecita Leo e Sofia per il modulo | Sollecita | Giulia / *Leo / Matteo / *Sofia | Sollecita i genitori che non hanno riportato il modulo.
choose | Pagella: Mattia | Scrivi «parla sempre» con garbo | Salva | Giudizio: Parla sempre / *Partecipa con entusiasmo / Aiuto | Scrivi i giudizi delle pagelle dai miei appunti.
stamp | Quaderni | Timbra cinque quaderni | VISTO | Giulia / Leo / Sofia / Mattia / Anna | Riporta i voti della settimana.
pick | Materiale | Ordina la colla stick | Ordina | Brillantini; mai più / *Colla stick; tutte senza tappo / Carta igienica; anche quella | Ordina il materiale per la classe e conserva gli scontrini.
out | Invito | Evita il collegio docenti | Volentieri / Ho i compiti | Punto 14, varie ed eventuali; Venerdì, 17:00 | Rifiuta le riunioni del venerdì pomeriggio.
write | Alla mamma di Mattia | Spiega dov'è il criceto | Invia | Buonasera! Una cosina: il criceto della classe è nello zaino di Mattia. Dice che voleva vedere casa vostra. Lunedì va bene. | Scrivi a un genitore quello che è successo oggi.
# Impiegata comunale = impiegata, impiegato, segretaria, segretario, statale, dipendente pubblico, impiegato comunale, project manager, manager | Sportello chiuso. Torni domani, col modulo.
pick | Numeretti | Chiama chi ha portato tutto | Chiama | N. 17; manca la foto / *N. 18; ha tutto / N. 19; «solo un'informazione» | Dividi le pratiche: quali sono complete?
tick | Pratica 4711 | Chiedi la marca da bollo e la delega | Richiedi | Fotocopia / *Marca da bollo / Modulo B / *Delega | Scrivi a chi non ha ancora portato tutto.
choose | Motivo | Dai la colpa al sistema | Salva | Oggi è giù: Il morale / *Il sistema / La stampante | Scrivi l'avviso per lo sportello.
stamp | Certificati | Timbra cinque certificati | RILASCIATO | 12/A / 12/B / 12/C / 13 / 14 | Prepara i certificati di questa settimana.
pick | Pausa caffè | Ordina il macchiato freddo in tazza | Ordina | Decaffeinato; per nessuno / *Macchiato freddo; in tazza grande / Cappuccino; dopo le 11, mai | Prendi le ordinazioni per il bar.
out | Invito | Evita la riunione sulla semplificazione | Con piacere / Ho lo sportello | Semplificare in 40 passi; Giovedì, 12:30 | Rifiuta le riunioni all'ora di pranzo.
write | Al signor Rossi | Digli quale foglio manca | Invia | Gentile signor Rossi, manca solo un foglio. Lo dà l'ufficio B, se ha già quello dell'ufficio C, che siamo noi. | Scrivi con garbo che cosa manca ancora.
# La Befana | Una notte l'anno, dicevano. A piedi, no.
pick | Revisione | Prenota la scopa per martedì | Prenota | *Martedì; posto per una scopa / Mercoledì; solo Vespe / Venerdì; solo con il bollo
tick | Lista del carbone | Togli Leo e Sofia dalla lista | Perdona | *Leo / Il vicino del terzo / *Sofia / Il gatto
pick | Resi | Riprendi la batteria | Riprendi | Candela profumata; la quarta / *Batteria; i genitori implorano / Pandoro; quello resta
stamp | Letterine tardive | Timbra le ultime cinque letterine | FATTO | Tommi / Anna / Mattia / Luca / Nonna
choose | Calze | Ordina 40 chili di mandarini | Ordina | Mandarini: 1 chilo / *40 chili / Cavolini
out | Invito | Evita la cena con Babbo Natale | Ma certo / Ho le scarpe rotte | Di chi è la festa, dibattito; 7 gennaio, 20:00
write | A Leo, 7 anni | Spiega perché non c'è il pony | Invia | Caro Leo, il pony non passava dal camino. Nella calza ancora meno. Goditi i mandarini. Quello nero è carbone dolce. B.
`);

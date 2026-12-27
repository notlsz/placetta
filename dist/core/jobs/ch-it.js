import { days } from '../job.js';
export default days(`
! Vai tu a lavorare per me.
# Maestra elementare = maestra, maestro, insegnante, docente, professore, professoressa | Ne sono usciti 21. Con le loro pantofole, 20.
pick | Oggetti smarriti | Trova la pantofola destra di Nico | È lei | Pantofola sinistra; senza nome / *Pantofola destra; «NICO» / Borracce; sono 13 | Fai l'elenco degli oggetti smarriti e avvisa i genitori.
tick | Settimana bianca | Sollecita Luca e Mia per il foglio | Sollecita | Lea / *Luca / Noah / *Mia | Sollecita i genitori che non hanno riportato il foglio.
choose | Pagella: Noah | Scrivi «parla sempre» con garbo | Salva | Nota: Parla sempre / *Partecipa volentieri / Aiuto | Scrivi le note delle pagelle dai miei appunti.
stamp | Quaderni | Timbra cinque quaderni | VISTO | Lea / Luca / Mia / Noah / Nico | Riporta le note della settimana.
pick | Materiale | Ordina la colla stick | Ordina | Brillantini; mai più / *Colla stick; tutte senza tappo / Flauti; 21, perché | Ordina il materiale per la classe e conserva le ricevute.
out | Invito | Evita la seduta del mercoledì | Volentieri / Ho i compiti | Seduta sulle sedute; Mercoledì, 13:30 | Rifiuta le sedute del mercoledì pomeriggio.
write | Alla mamma di Noah | Spiega dov'è il criceto | Invia | Buongiorno! Una cosina: il criceto della classe è nello zaino di Noah. Dice che voleva vedere casa vostra. Lunedì va bene. | Scrivi a un genitore quello che è successo oggi.
# Fiduciaria = fiduciario, contabile | Giusto al centesimo. Era una monetina da cinque.
pick | Differenza | Trova i cinque centesimi | Trovati | Cancelleria; giusto / Spuntino; giusto anche quello / *Parchimetro a Chiasso; -.05 | Cerca la differenza in questo conteggio.
tick | Ricevute | Chiedi le due che mancano | Richiedi | Affitto / *Cena, 6 persone / Elettricità / *«Diversi» | Scrivi ai clienti quali ricevute mancano.
choose | Registrazione | Metti la polenta tra le spese clienti | Registra | Conto: Privato / *Spese clienti / Medicinali | Registra le ricevute del mese scorso.
stamp | Chiusure | Timbra cinque chiusure | VERIFICATO | Lugano / Locarno / Biasca / Faido / Chiasso | Prepara le chiusure.
pick | Scadenze | Proroga quella che scade domani | Proroga | Bernasconi SA; fine marzo / *Rossi Sagl; domani / Corale; dal 2019 | Tieni d'occhio tutte le scadenze fiscali.
out | Invito | Evita l'aperitivo spontaneo | Volentieri / Ho una chiusura | Spontaneo, fra tre settimane; Giovedì, 17:00 | Rifiuta gli appuntamenti durante le chiusure.
write | Al signor Rossi | Chiedi che cos'è «Diversi» | Invia | Buongiorno signor Rossi, che cos'è «Diversi, fr. 4800.–»? La ricevuta è un tovagliolo del grotto. Cordiali saluti | Chiedi una ricevuta a un cliente.
# La Befana | Una notte l'anno. In galleria, colonna.
pick | Collaudo | Prenota la scopa per martedì | Prenota | *Martedì; posto per una scopa / Mercoledì; solo mucche / Venerdì; solo bici
tick | Lista del carbone | Togli Luca e Mia dalla lista | Perdona | *Luca / Il signor Keller / *Mia / Il gatto
pick | Resi | Riprendi la batteria | Riprendi | Candela profumata; la quarta / *Batteria; i genitori implorano / Calze di lana; quelle restano
stamp | Letterine tardive | Timbra le ultime cinque letterine | FATTO | Lea / Noah / Nico / Anna / Nonna
choose | Parcheggio | Lascia la scopa in zona blu | Parcheggia | Posto: Zona gialla, multa / *Zona blu, con il disco / Davanti alla polizia
out | Invito | Evita la cena con San Nicolao | Volentieri / Ho le scarpe rotte | Chi porta cosa, dibattito; 7 gennaio, 20:00
write | A Luca, 7 anni | Spiega perché non c'è il pony | Invia | Caro Luca, il pony non passava dal camino. Nella calza ancora meno. Goditi i mandarini. B.
`);

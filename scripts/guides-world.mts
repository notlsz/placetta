/* The answers in German, French, Greek, Italian and Spanish, for businesses from those markets entering the US
   (the founder, 2026-12-17: "add and push in foreign languages like greek for greece, german, french, that way we get
   funneled clients because competitors dont offer those languages").

   Each answer is the English answer in guides-answers.mts (named in `en`), said in that language for a business from
   abroad, and each form's words are the forms library's own (src/forms/registry.ts) in that language. Nothing here is a
   new fact: a fee, a date or a rule written here is the one the English page states, from the agency page it quotes.
   Official names (Form SS-4, CBP Form 5106, Cosmetics Direct) stay in English, as the agencies print them.

   build-guides.mts writes them at /guides/<lang>/ (a hub) and /guides/<lang>/<slug>.html (an answer), each naming the
   English and Chinese answer and the others as alternates, and the English and Chinese answers name them back. */

export type WL = "de" | "fr" | "el" | "it" | "es";

type UI = {
  name: string; hub: string; hubTitle: string; hubDek: string; hubList: string; whyH: string; whyP: string; guidesLink: string;
  skip: string; updated: string; sources: string; formsH: string; formLabel: string; fee: string; free: string; agencySite: string;
  more: string; otherLangs: string; plan: string; cvHead: string; cvBody: string; points: [string, string, string];
  company: string; where: string; email: string; cvFine: string; errCompany: string; errEmail: string;
  fine: string; howWeSource: string; foot: string; home: string; about: string; privacy: string; terms: string; sponsored: string;
};

/** hreflang and <html lang> is the code; og is the Open Graph locale; app is the code the app's language picker uses. */
export const WORLD_LANGS: { code: WL; og: string; app: string; ui: UI }[] = [
  {
    code: "de", og: "de_DE", app: "de-DE", ui: {
      name: "Deutsch", hub: "Ratgeber USA",
      hubTitle: "In die USA expandieren: Marke, FDA, Steuernummer und Zoll",
      hubDek: "Was ein Unternehmen aus dem Ausland anmelden muss, um in den USA zu verkaufen oder eine Firma zu gründen. Jede Antwort nennt das offizielle Formular, die zuständige Behörde und die Gebühr und verlinkt die Seite der Behörde.",
      hubList: "Die häufigsten Fragen", whyH: "Placetta auf Deutsch",
      whyP: "Placetta stellt für Ihr Unternehmen jede Anmeldung zusammen, füllt die offiziellen Formulare mit Ihren Angaben aus, trägt die Fristen ein und legt alles zu Ihrer Freigabe vor. Die App und Odelia, unsere KI-Agentin, arbeiten auf Deutsch.",
      guidesLink: "Leitfäden für US-Städte und Bundesstaaten (auf Englisch)",
      skip: "Zum Inhalt springen", updated: "Aktualisiert", sources: "Quellen: die Websites der Behörden", formsH: "Die beteiligten Formulare",
      formLabel: "Formular", fee: "Gebühr", free: "Kostenlos", agencySite: "Website der Behörde", more: "Weitere Fragen",
      otherLangs: "Diese Seite in anderen Sprachen", plan: "Meinen Plan erhalten", cvHead: "Ihr Plan für den US-Markt",
      cvBody: "Placetta stellt für Ihr Unternehmen jede Anmeldung zusammen, füllt die offiziellen Formulare mit Ihren Angaben aus, trägt die Fristen ein und legt alles zu Ihrer Freigabe vor.",
      points: ["Die vollständige Liste, in der Reihenfolge der Einreichung", "Die offiziellen Formulare, Zeile für Zeile ausgefüllt", "Erinnerungen an Verlängerungen und Fristen"],
      company: "Marke oder Firmenname", where: "Wo in den USA (Stadt oder Bundesstaat)", email: "Geschäftliche E-Mail",
      cvFine: "Kostenlos starten, keine Kreditkarte nötig. Ihre E-Mail nutzen wir nur, um Sie zu erreichen.",
      errCompany: "Bitte geben Sie Ihre Marke oder Ihren Firmennamen an.", errEmail: "Bitte geben Sie eine gültige E-Mail-Adresse an.",
      fine: "Allgemeine Informationen, keine Rechts- oder Steuerberatung. Jede Angabe stammt aus einem offiziellen Formular oder von der Seite der Behörde. Behörden ändern ihre Vorgaben; prüfen Sie die Seite der Behörde vor dem Einreichen.",
      howWeSource: "Wie wir Quellen prüfen (auf Englisch)",
      foot: "Placetta beschafft die Lizenzen, Genehmigungen und Registrierungen, die ein Unternehmen für einen neuen Markt braucht, und hält sie aktuell.",
      home: "Startseite", about: "Über Placetta", privacy: "Datenschutz", terms: "Nutzungsbedingungen", sponsored: "Gesponsert von",
    },
  },
  {
    code: "fr", og: "fr_FR", app: "fr-FR", ui: {
      name: "Français", hub: "Guide des États-Unis",
      hubTitle: "S'implanter aux États-Unis : marque, FDA, numéro fiscal et douane",
      hubDek: "Les démarches qu'une entreprise étrangère doit accomplir pour vendre aux États-Unis ou y créer une société. Chaque réponse donne le formulaire officiel, l'administration compétente et les frais, avec un lien vers la page de l'administration.",
      hubList: "Les questions les plus posées", whyH: "Placetta en français",
      whyP: "Placetta dresse pour votre entreprise la liste de toutes les démarches, remplit les formulaires officiels avec vos informations, ajoute les échéances et vous soumet le tout pour validation. L'application et Odelia, notre agente IA, fonctionnent en français.",
      guidesLink: "Guides par ville et par État américain (en anglais)",
      skip: "Aller au contenu", updated: "Mis à jour le", sources: "Sources : les sites des administrations", formsH: "Les formulaires concernés",
      formLabel: "Formulaire", fee: "Frais", free: "Gratuit", agencySite: "Site de l'administration", more: "Autres questions",
      otherLangs: "Cette page dans d'autres langues", plan: "Obtenir mon plan", cvHead: "Votre plan pour le marché américain",
      cvBody: "Placetta dresse pour votre entreprise la liste de toutes les démarches, remplit les formulaires officiels avec vos informations, ajoute les échéances et vous soumet le tout pour validation.",
      points: ["La liste complète, dans l'ordre des démarches", "Les formulaires officiels, remplis ligne par ligne", "Des rappels pour les renouvellements et les échéances"],
      company: "Marque ou nom de l'entreprise", where: "Où aux États-Unis (ville ou État)", email: "E-mail professionnel",
      cvFine: "Gratuit pour commencer, sans carte bancaire. Nous n'utilisons votre e-mail que pour vous contacter.",
      errCompany: "Indiquez votre marque ou le nom de votre entreprise.", errEmail: "Indiquez une adresse e-mail valide.",
      fine: "Informations générales, pas un conseil juridique ou fiscal. Chaque information provient d'un formulaire officiel ou de la page d'une administration. Les exigences changent ; vérifiez la page de l'administration avant toute démarche.",
      howWeSource: "Comment nous vérifions nos sources (en anglais)",
      foot: "Placetta obtient les licences, permis et enregistrements dont une entreprise a besoin pour s'implanter sur un nouveau marché, et les tient à jour.",
      home: "Accueil", about: "À propos de Placetta", privacy: "Confidentialité", terms: "Conditions d'utilisation", sponsored: "Avec le soutien de",
    },
  },
  {
    code: "el", og: "el_GR", app: "el", ui: {
      name: "Ελληνικά", hub: "Οδηγός ΗΠΑ",
      hubTitle: "Επέκταση στις ΗΠΑ: εμπορικό σήμα, FDA, φορολογικός αριθμός και τελωνείο",
      hubDek: "Όσα πρέπει να καταχωρίσει μια επιχείρηση από το εξωτερικό για να πουλήσει στις ΗΠΑ ή να ιδρύσει εκεί εταιρεία. Κάθε απάντηση αναφέρει το επίσημο έντυπο, την αρμόδια υπηρεσία και το τέλος, με σύνδεσμο προς τη σελίδα της υπηρεσίας.",
      hubList: "Οι συχνότερες ερωτήσεις", whyH: "Το Placetta στα ελληνικά",
      whyP: "Το Placetta συγκεντρώνει κάθε αίτηση που χρειάζεται η επιχείρησή σας, συμπληρώνει τα επίσημα έντυπα με τα στοιχεία σας, καταγράφει τις προθεσμίες και σας τα υποβάλλει για έγκριση. Η εφαρμογή και η Odelia, η βοηθός μας τεχνητής νοημοσύνης, λειτουργούν στα ελληνικά.",
      guidesLink: "Οδηγοί για πόλεις και πολιτείες των ΗΠΑ (στα αγγλικά)",
      skip: "Μετάβαση στο περιεχόμενο", updated: "Ενημερώθηκε", sources: "Πηγές: οι ιστότοποι των υπηρεσιών", formsH: "Τα έντυπα που αφορούν",
      formLabel: "Έντυπο", fee: "Τέλος", free: "Δωρεάν", agencySite: "Ιστότοπος της υπηρεσίας", more: "Περισσότερες ερωτήσεις",
      otherLangs: "Αυτή η σελίδα σε άλλες γλώσσες", plan: "Αποκτήστε το πλάνο σας", cvHead: "Το πλάνο σας για την αγορά των ΗΠΑ",
      cvBody: "Το Placetta συγκεντρώνει κάθε αίτηση που χρειάζεται η επιχείρησή σας, συμπληρώνει τα επίσημα έντυπα με τα στοιχεία σας, καταγράφει τις προθεσμίες και σας τα υποβάλλει για έγκριση.",
      points: ["Η πλήρης λίστα, με τη σειρά υποβολής", "Τα επίσημα έντυπα, συμπληρωμένα γραμμή προς γραμμή", "Υπενθυμίσεις για ανανεώσεις και προθεσμίες"],
      company: "Επωνυμία ή σήμα της επιχείρησης", where: "Πού στις ΗΠΑ (πόλη ή πολιτεία)", email: "Επαγγελματικό email",
      cvFine: "Δωρεάν έναρξη, χωρίς κάρτα. Χρησιμοποιούμε το email σας μόνο για να επικοινωνήσουμε μαζί σας.",
      errCompany: "Συμπληρώστε την επωνυμία ή το σήμα της επιχείρησής σας.", errEmail: "Συμπληρώστε μια έγκυρη διεύθυνση email.",
      fine: "Γενικές πληροφορίες, όχι νομική ή φορολογική συμβουλή. Κάθε στοιχείο προέρχεται από επίσημο έντυπο ή από τη σελίδα της υπηρεσίας. Οι απαιτήσεις αλλάζουν· ελέγξτε τη σελίδα της υπηρεσίας πριν από την υποβολή.",
      howWeSource: "Πώς ελέγχουμε τις πηγές μας (στα αγγλικά)",
      foot: "Το Placetta εξασφαλίζει τις άδειες, τις εγκρίσεις και τις καταχωρίσεις που χρειάζεται μια επιχείρηση για να ανοίξει σε μια νέα αγορά, και τις διατηρεί σε ισχύ.",
      home: "Αρχική", about: "Σχετικά με το Placetta", privacy: "Απόρρητο", terms: "Όροι χρήσης", sponsored: "Με την υποστήριξη",
    },
  },
  {
    code: "it", og: "it_IT", app: "it-IT", ui: {
      name: "Italiano", hub: "Guida agli Stati Uniti",
      hubTitle: "Espandersi negli Stati Uniti: marchio, FDA, codice fiscale e dogana",
      hubDek: "Gli adempimenti che un'impresa straniera deve svolgere per vendere negli Stati Uniti o aprirvi una società. Ogni risposta indica il modulo ufficiale, l'ente competente e la tariffa, con il link alla pagina dell'ente.",
      hubList: "Le domande più frequenti", whyH: "Placetta in italiano",
      whyP: "Placetta prepara per la tua impresa l'elenco di tutti gli adempimenti, compila i moduli ufficiali con i tuoi dati, segna le scadenze e ti sottopone tutto per l'approvazione. L'app e Odelia, la nostra agente di intelligenza artificiale, funzionano in italiano.",
      guidesLink: "Guide per città e Stati americani (in inglese)",
      skip: "Vai al contenuto", updated: "Aggiornato il", sources: "Fonti: i siti degli enti", formsH: "I moduli coinvolti",
      formLabel: "Modulo", fee: "Tariffa", free: "Gratuito", agencySite: "Sito dell'ente", more: "Altre domande",
      otherLangs: "Questa pagina in altre lingue", plan: "Ottieni il mio piano", cvHead: "Il tuo piano per il mercato statunitense",
      cvBody: "Placetta prepara per la tua impresa l'elenco di tutti gli adempimenti, compila i moduli ufficiali con i tuoi dati, segna le scadenze e ti sottopone tutto per l'approvazione.",
      points: ["L'elenco completo, nell'ordine in cui si presentano", "I moduli ufficiali, compilati riga per riga", "Promemoria per rinnovi e scadenze"],
      company: "Marchio o ragione sociale", where: "Dove negli Stati Uniti (città o Stato)", email: "Email di lavoro",
      cvFine: "Inizi gratis, senza carta. Usiamo la tua email solo per contattarti.",
      errCompany: "Inserisci il marchio o la ragione sociale.", errEmail: "Inserisci un indirizzo email valido.",
      fine: "Informazioni generali, non consulenza legale o fiscale. Ogni dato proviene da un modulo ufficiale o dalla pagina di un ente. I requisiti cambiano: controlla la pagina dell'ente prima di presentare la domanda.",
      howWeSource: "Come verifichiamo le fonti (in inglese)",
      foot: "Placetta ottiene le licenze, i permessi e le registrazioni di cui un'impresa ha bisogno per aprire in un nuovo mercato, e li mantiene aggiornati.",
      home: "Home", about: "Chi è Placetta", privacy: "Privacy", terms: "Termini d'uso", sponsored: "Con il sostegno di",
    },
  },
  {
    code: "es", og: "es_ES", app: "es-ES", ui: {
      name: "Español", hub: "Guía de Estados Unidos",
      hubTitle: "Expandirse a Estados Unidos: marca, FDA, número fiscal y aduanas",
      hubDek: "Los trámites que una empresa extranjera debe hacer para vender en Estados Unidos o abrir allí una sociedad. Cada respuesta indica el formulario oficial, la agencia responsable y la tasa, con un enlace a la página de la agencia.",
      hubList: "Las preguntas más frecuentes", whyH: "Placetta en español",
      whyP: "Placetta reúne todos los trámites que necesita tu empresa, rellena los formularios oficiales con tus datos, anota los plazos y te lo presenta todo para que lo apruebes. La aplicación y Odelia, nuestra agente de inteligencia artificial, funcionan en español.",
      guidesLink: "Guías por ciudad y por estado de EE. UU. (en inglés)",
      skip: "Ir al contenido", updated: "Actualizado el", sources: "Fuentes: los sitios de las agencias", formsH: "Los formularios implicados",
      formLabel: "Formulario", fee: "Tasa", free: "Gratis", agencySite: "Sitio de la agencia", more: "Más preguntas",
      otherLangs: "Esta página en otros idiomas", plan: "Obtener mi plan", cvHead: "Tu plan para el mercado de Estados Unidos",
      cvBody: "Placetta reúne todos los trámites que necesita tu empresa, rellena los formularios oficiales con tus datos, anota los plazos y te lo presenta todo para que lo apruebes.",
      points: ["La lista completa, en el orden en que se presentan", "Los formularios oficiales, rellenados línea por línea", "Recordatorios de renovaciones y plazos"],
      company: "Marca o nombre de la empresa", where: "Dónde en EE. UU. (ciudad o estado)", email: "Correo electrónico de trabajo",
      cvFine: "Empieza gratis, sin tarjeta. Solo usamos tu correo para contactarte.",
      errCompany: "Indica tu marca o el nombre de tu empresa.", errEmail: "Indica un correo electrónico válido.",
      fine: "Información general, no asesoramiento legal ni fiscal. Cada dato procede de un formulario oficial o de la página de una agencia. Los requisitos cambian; consulta la página de la agencia antes de presentar un trámite.",
      howWeSource: "Cómo verificamos las fuentes (en inglés)",
      foot: "Placetta consigue las licencias, permisos y registros que una empresa necesita para abrir en un nuevo mercado, y los mantiene al día.",
      home: "Inicio", about: "Sobre Placetta", privacy: "Privacidad", terms: "Condiciones de uso", sponsored: "Con el apoyo de",
    },
  },
];

type Words = { title: string; how: string; fee?: string };
type Ag = Record<WL, string>;
const USPTO: Ag = { de: "US-Patent- und Markenamt (USPTO)", fr: "Office américain des brevets et des marques (USPTO)", el: "Γραφείο Διπλωμάτων Ευρεσιτεχνίας και Εμπορικών Σημάτων των ΗΠΑ (USPTO)", it: "Ufficio brevetti e marchi degli Stati Uniti (USPTO)", es: "Oficina de Patentes y Marcas de EE. UU. (USPTO)" };
const FDA: Ag = { de: "US-Lebensmittel- und Arzneimittelbehörde (FDA)", fr: "Agence américaine des produits alimentaires et des médicaments (FDA)", el: "Υπηρεσία Τροφίμων και Φαρμάκων των ΗΠΑ (FDA)", it: "Agenzia statunitense per gli alimenti e i medicinali (FDA)", es: "Administración de Alimentos y Medicamentos de EE. UU. (FDA)" };
const IRS: Ag = { de: "US-Bundessteuerbehörde (IRS)", fr: "Administration fiscale fédérale américaine (IRS)", el: "Ομοσπονδιακή Φορολογική Υπηρεσία των ΗΠΑ (IRS)", it: "Agenzia federale delle entrate statunitense (IRS)", es: "Servicio de Impuestos Internos de EE. UU. (IRS)" };
const FINCEN: Ag = { de: "Financial Crimes Enforcement Network (FinCEN) des US-Finanzministeriums", fr: "Financial Crimes Enforcement Network (FinCEN), Trésor américain", el: "Financial Crimes Enforcement Network (FinCEN) του υπουργείου Οικονομικών των ΗΠΑ", it: "Financial Crimes Enforcement Network (FinCEN) del Tesoro statunitense", es: "Financial Crimes Enforcement Network (FinCEN) del Tesoro de EE. UU." };
const CBP: Ag = { de: "US-Zoll- und Grenzschutzbehörde (CBP)", fr: "Service des douanes et de la protection des frontières des États-Unis (CBP)", el: "Υπηρεσία Τελωνείων και Προστασίας Συνόρων των ΗΠΑ (CBP)", it: "Agenzia delle dogane e della protezione dei confini degli Stati Uniti (CBP)", es: "Oficina de Aduanas y Protección Fronteriza de EE. UU. (CBP)" };
const CPSC: Ag = { de: "US-Kommission für Verbraucherproduktsicherheit (CPSC)", fr: "Commission américaine de la sécurité des produits de consommation (CPSC)", el: "Επιτροπή Ασφάλειας Καταναλωτικών Προϊόντων των ΗΠΑ (CPSC)", it: "Commissione statunitense per la sicurezza dei prodotti di consumo (CPSC)", es: "Comisión para la Seguridad de los Productos de Consumo de EE. UU. (CPSC)" };

/** The agency each form is filed with, in each language. */
export const WORLD_AGENCY: Record<string, Ag> = {
  "uspto-tm": USPTO, "fda-ffr": FDA, "fda-prior-notice": FDA, "fda-5066": FDA, "fda-5067": FDA, "irs-ss4": IRS, "irs-5472": IRS,
  "fincen-boir": FINCEN, "cbp-5106": CBP, "cbp-301": CBP, "cbp-ace": CBP, "cpsc-cert": CPSC,
};

/** Each form's title, how it is filed and (where the library gives one) its fee note, from the library's English. */
export const WORLD_FORMS: Record<string, Record<WL, Words>> = {
  "uspto-tm": {
    de: { title: "US-Markenanmeldung", how: "Online beim USPTO eingereicht. Ein Anmelder mit Sitz außerhalb der USA muss von einem in den USA zugelassenen Anwalt vertreten werden, und jeder Anmelder gibt seine Sitzadresse an und hält sie aktuell.", fee: "350 US-Dollar Grundgebühr je Waren- oder Dienstleistungsklasse; weitere Gebühren sind möglich." },
    fr: { title: "Demande d'enregistrement de marque aux États-Unis", how: "Déposée en ligne auprès de l'USPTO. Un déposant domicilié hors des États-Unis doit être représenté par un avocat habilité aux États-Unis, et tout déposant indique son adresse de domicile et la tient à jour.", fee: "Taxe de base de 350 dollars par classe de produits ou de services ; d'autres taxes peuvent s'ajouter." },
    el: { title: "Αίτηση καταχώρισης εμπορικού σήματος στις ΗΠΑ", how: "Υποβάλλεται ηλεκτρονικά στο USPTO. Ο αιτών με έδρα εκτός ΗΠΑ πρέπει να εκπροσωπείται από δικηγόρο με άδεια άσκησης στις ΗΠΑ, και κάθε αιτών δηλώνει τη διεύθυνση της έδρας του και την κρατά ενημερωμένη.", fee: "Βασικό τέλος αίτησης 350 δολάρια ανά κλάση προϊόντων ή υπηρεσιών· ενδέχεται να ισχύουν και άλλα τέλη." },
    it: { title: "Domanda di registrazione del marchio negli Stati Uniti", how: "Presentata online all'USPTO. Un richiedente con domicilio fuori dagli Stati Uniti deve essere rappresentato da un avvocato abilitato negli Stati Uniti, e ogni richiedente indica il proprio indirizzo di domicilio e lo mantiene aggiornato.", fee: "Tassa di base di 350 dollari per ogni classe di prodotti o servizi; possono applicarsi altre tasse." },
    es: { title: "Solicitud de registro de marca en Estados Unidos", how: "Se presenta en línea ante la USPTO. Un solicitante domiciliado fuera de Estados Unidos debe estar representado por un abogado con licencia en EE. UU., y todo solicitante indica su domicilio y lo mantiene actualizado.", fee: "Tasa básica de 350 dólares por cada clase de productos o servicios; pueden aplicarse otras tasas." },
  },
  "fda-ffr": {
    de: { title: "Registrierung als Lebensmittelbetrieb (Food Facility Registration)", how: "Online in den FDA Industry Systems eingereicht. Pflicht für Betriebe, die Lebensmittel für den Verzehr in den USA herstellen, verpacken oder lagern, auch im Ausland. Restaurants und Lebensmitteleinzelhändler sind ausgenommen." },
    fr: { title: "Enregistrement de l'établissement alimentaire (Food Facility Registration)", how: "Déposé en ligne dans les FDA Industry Systems. Obligatoire pour les établissements qui fabriquent, emballent ou entreposent des aliments destinés à la consommation aux États-Unis, y compris à l'étranger. Les restaurants et les commerces de détail alimentaires en sont dispensés." },
    el: { title: "Καταχώριση εγκατάστασης τροφίμων (Food Facility Registration)", how: "Υποβάλλεται ηλεκτρονικά στα FDA Industry Systems. Υποχρεωτική για εγκαταστάσεις που παράγουν, συσκευάζουν ή αποθηκεύουν τρόφιμα για κατανάλωση στις ΗΠΑ, και για όσες βρίσκονται στο εξωτερικό. Τα εστιατόρια και τα καταστήματα λιανικής τροφίμων εξαιρούνται." },
    it: { title: "Registrazione dello stabilimento alimentare (Food Facility Registration)", how: "Presentata online nei FDA Industry Systems. Obbligatoria per gli stabilimenti che producono, confezionano o conservano alimenti destinati al consumo negli Stati Uniti, anche esteri. Ristoranti e negozi di alimentari al dettaglio sono esclusi." },
    es: { title: "Registro de instalación de alimentos (Food Facility Registration)", how: "Se presenta en línea en los FDA Industry Systems. Obligatorio para las instalaciones que fabrican, envasan o almacenan alimentos para consumo en Estados Unidos, también las extranjeras. Los restaurantes y las tiendas de alimentación al por menor están exentos." },
  },
  "fda-prior-notice": {
    de: { title: "Prior Notice für importierte Lebensmittel", how: "Für jede Lebensmittelsendung vor ihrer Ankunft eingereicht, über das Prior Notice System Interface der FDA oder ABI/ACS der CBP, von jedem, der die nötigen Angaben hat. Mindestens 2 Stunden vorher auf der Straße, 4 per Bahn oder Luftfracht und 8 auf dem Seeweg; bei internationaler Post vor dem Versand." },
    fr: { title: "Prior Notice pour les denrées importées", how: "Déposée pour chaque envoi avant son arrivée, par le Prior Notice System Interface de la FDA ou l'ABI/ACS de la CBP, par toute personne disposant des informations requises. Au moins 2 heures à l'avance par la route, 4 par le rail ou l'avion et 8 par la mer ; pour le courrier international, avant l'expédition." },
    el: { title: "Prior Notice για εισαγόμενα τρόφιμα", how: "Υποβάλλεται για κάθε αποστολή τροφίμων πριν φτάσει, μέσω του Prior Notice System Interface της FDA ή του ABI/ACS της CBP, από όποιον έχει τα απαιτούμενα στοιχεία. Τουλάχιστον 2 ώρες νωρίτερα οδικώς, 4 σιδηροδρομικώς ή αεροπορικώς και 8 δια θαλάσσης· για το διεθνές ταχυδρομείο, πριν από την αποστολή." },
    it: { title: "Prior Notice per gli alimenti importati", how: "Presentata per ogni spedizione di alimenti prima dell'arrivo, tramite il Prior Notice System Interface della FDA o l'ABI/ACS della CBP, da chiunque disponga delle informazioni richieste. Almeno 2 ore prima su strada, 4 su rotaia o per via aerea e 8 via mare; per la posta internazionale, prima dell'invio." },
    es: { title: "Aviso previo (Prior Notice) para alimentos importados", how: "Se presenta para cada envío de alimentos antes de su llegada, a través del Prior Notice System Interface de la FDA o del ABI/ACS de la CBP, por cualquiera que tenga la información necesaria. Al menos 2 horas antes por carretera, 4 por ferrocarril o avión y 8 por mar; en el correo internacional, antes del envío." },
  },
  "fda-5066": {
    de: { title: "Registrierung des Kosmetikbetriebs (MoCRA)", how: "Online in Cosmetics Direct eingereicht, von dem Betrieb, der die Kosmetik herstellt oder verarbeitet." },
    fr: { title: "Enregistrement de l'établissement cosmétique (MoCRA)", how: "Déposé en ligne dans Cosmetics Direct par l'établissement qui fabrique ou transforme les cosmétiques." },
    el: { title: "Καταχώριση εγκατάστασης καλλυντικών (MoCRA)", how: "Υποβάλλεται ηλεκτρονικά στο Cosmetics Direct από την εγκατάσταση που παράγει ή επεξεργάζεται τα καλλυντικά." },
    it: { title: "Registrazione dello stabilimento cosmetico (MoCRA)", how: "Presentata online in Cosmetics Direct dallo stabilimento che produce o lavora i cosmetici." },
    es: { title: "Registro de instalación de cosméticos (MoCRA)", how: "Se presenta en línea en Cosmetics Direct por la instalación que fabrica o procesa los cosméticos." },
  },
  "fda-5067": {
    de: { title: "Produktlistung für Kosmetik (MoCRA)", how: "Online in Cosmetics Direct eingereicht, von der Marke (der verantwortlichen Person auf dem Etikett), eine Listung je Produkt." },
    fr: { title: "Déclaration des produits cosmétiques (MoCRA)", how: "Déposée en ligne dans Cosmetics Direct par la marque (la personne responsable figurant sur l'étiquette), une déclaration par produit." },
    el: { title: "Δήλωση καλλυντικών προϊόντων (MoCRA)", how: "Υποβάλλεται ηλεκτρονικά στο Cosmetics Direct από τη μάρκα (τον υπεύθυνο που αναγράφεται στην ετικέτα), μία δήλωση ανά προϊόν." },
    it: { title: "Elenco dei prodotti cosmetici (MoCRA)", how: "Presentato online in Cosmetics Direct dal marchio (la persona responsabile indicata in etichetta), una scheda per prodotto." },
    es: { title: "Listado de productos cosméticos (MoCRA)", how: "Se presenta en línea en Cosmetics Direct por la marca (la persona responsable que figura en la etiqueta), un listado por producto." },
  },
  "irs-ss4": {
    de: { title: "Antrag auf eine Arbeitgeber-Identifikationsnummer (EIN)", how: "Inhaber mit SSN oder ITIN beantragen sie online. Ein Unternehmen, dessen Verantwortlicher beides nicht hat, schickt Formular SS-4 per Fax oder Post oder ruft die internationale Nummer der IRS an.", fee: "Die IRS verlangt nichts. Websites, die für eine EIN Geld nehmen, sind Wiederverkäufer." },
    fr: { title: "Demande de numéro d'identification d'employeur (EIN)", how: "Les détenteurs d'un SSN ou d'un ITIN font la demande en ligne. Une entreprise dont le responsable n'a ni l'un ni l'autre envoie le formulaire SS-4 par fax ou par courrier, ou appelle la ligne internationale de l'IRS.", fee: "L'IRS ne facture rien. Les sites qui font payer un EIN sont des revendeurs." },
    el: { title: "Αίτηση για Αριθμό Αναγνώρισης Εργοδότη (EIN)", how: "Όσοι έχουν SSN ή ITIN κάνουν αίτηση ηλεκτρονικά. Μια επιχείρηση της οποίας ο υπεύθυνος δεν έχει κανένα από τα δύο στέλνει το έντυπο SS-4 με φαξ ή ταχυδρομικώς ή καλεί τη διεθνή γραμμή της IRS.", fee: "Η IRS δεν χρεώνει τίποτα. Οι ιστότοποι που χρεώνουν για EIN είναι μεταπωλητές." },
    it: { title: "Richiesta del numero di identificazione del datore di lavoro (EIN)", how: "Chi ha un SSN o un ITIN fa domanda online. Un'impresa il cui responsabile non ha né l'uno né l'altro invia il modulo SS-4 via fax o per posta, oppure chiama la linea internazionale dell'IRS.", fee: "L'IRS non chiede nulla. I siti che fanno pagare un EIN sono rivenditori." },
    es: { title: "Solicitud del número de identificación de empleador (EIN)", how: "Quien tiene SSN o ITIN lo solicita en línea. Una empresa cuyo responsable no tiene ninguno de los dos envía el formulario SS-4 por fax o por correo, o llama a la línea internacional del IRS.", fee: "El IRS no cobra nada. Los sitios que cobran por un EIN son revendedores." },
  },
  "irs-5472": {
    de: { title: "Meldung einer zu 25 % ausländisch beherrschten US-Gesellschaft (Formular 5472)", how: "Jedes Jahr mit der Steuererklärung des Unternehmens eingereicht: eine US-Kapitalgesellschaft mit mindestens 25 % ausländischer Beteiligung als Anlage zu Formular 1120, eine US-LLC mit ausländischem Alleingesellschafter zu einem Pro-forma-Formular 1120 (per Fax oder Post, nie elektronisch) und eine ausländische Gesellschaft mit Geschäftstätigkeit in den USA zu Formular 1120-F.", fee: "Keine Gebühr. Die Strafe bei Nichteinreichung beginnt bei 25.000 US-Dollar." },
    fr: { title: "Déclaration d'une société américaine détenue à 25 % par des étrangers (formulaire 5472)", how: "Déposé chaque année avec la déclaration fiscale de l'entreprise : une société américaine détenue à 25 % ou plus par des étrangers le joint à son formulaire 1120, une LLC américaine à associé unique étranger à un formulaire 1120 pro forma (par fax ou courrier, jamais en ligne), et une société étrangère exerçant une activité aux États-Unis au formulaire 1120-F.", fee: "Sans frais. La pénalité en cas de défaut de dépôt commence à 25 000 dollars." },
    el: { title: "Δήλωση αμερικανικής εταιρείας με αλλοδαπή συμμετοχή 25% (έντυπο 5472)", how: "Υποβάλλεται κάθε χρόνο μαζί με τη φορολογική δήλωση της εταιρείας: μια αμερικανική εταιρεία με αλλοδαπή συμμετοχή 25% ή περισσότερο το επισυνάπτει στο έντυπο 1120, μια αμερικανική LLC με μοναδικό αλλοδαπό μέλος σε pro forma έντυπο 1120 (με φαξ ή ταχυδρομικώς, ποτέ ηλεκτρονικά) και μια αλλοδαπή εταιρεία που δραστηριοποιείται στις ΗΠΑ στο έντυπο 1120-F.", fee: "Χωρίς τέλος. Το πρόστιμο για τη μη υποβολή ξεκινά από 25.000 δολάρια." },
    it: { title: "Dichiarazione di una società americana partecipata al 25% da stranieri (modulo 5472)", how: "Presentato ogni anno con la dichiarazione dei redditi della società: una società americana partecipata almeno al 25% da stranieri lo allega al modulo 1120, una LLC americana con unico socio straniero a un modulo 1120 pro forma (via fax o per posta, mai per via telematica) e una società straniera che opera negli Stati Uniti al modulo 1120-F.", fee: "Nessuna tariffa. La sanzione per la mancata presentazione parte da 25.000 dollari." },
    es: { title: "Declaración informativa de una sociedad estadounidense con un 25 % de capital extranjero (formulario 5472)", how: "Se presenta cada año con la declaración de impuestos de la empresa: una sociedad estadounidense con un 25 % o más de capital extranjero lo adjunta a su formulario 1120, una LLC estadounidense de un único socio extranjero a un formulario 1120 pro forma (por fax o por correo, nunca en línea) y una sociedad extranjera que opera en Estados Unidos al formulario 1120-F.", fee: "Sin tasa. La multa por no presentarlo empieza en 25.000 dólares." },
  },
  "fincen-boir": {
    de: { title: "Bericht über wirtschaftlich Berechtigte für ausländische Unternehmen, die in einem US-Bundesstaat registriert sind", how: "Online eingereicht. Seit März 2025 müssen nur ausländische Unternehmen berichten, die in einem US-Bundesstaat für die Geschäftstätigkeit registriert sind; in den USA gegründete Unternehmen sind befreit." },
    fr: { title: "Déclaration des bénéficiaires effectifs pour les sociétés étrangères enregistrées dans un État américain", how: "Déposée en ligne. Depuis mars 2025, seules les sociétés étrangères enregistrées pour exercer dans un État américain doivent la déposer ; les sociétés constituées aux États-Unis en sont dispensées." },
    el: { title: "Αναφορά πραγματικών δικαιούχων για αλλοδαπές εταιρείες καταχωρισμένες σε πολιτεία των ΗΠΑ", how: "Υποβάλλεται ηλεκτρονικά. Από τον Μάρτιο του 2025 υποχρέωση έχουν μόνο οι αλλοδαπές εταιρείες που είναι καταχωρισμένες για να δραστηριοποιούνται σε πολιτεία των ΗΠΑ· οι εταιρείες που ιδρύθηκαν στις ΗΠΑ εξαιρούνται." },
    it: { title: "Dichiarazione dei titolari effettivi per le società estere registrate in uno Stato americano", how: "Presentata online. Da marzo 2025 devono presentarla solo le società estere registrate per operare in uno Stato americano; le società costituite negli Stati Uniti sono esentate." },
    es: { title: "Informe de beneficiarios reales para empresas extranjeras registradas en un estado de EE. UU.", how: "Se presenta en línea. Desde marzo de 2025 solo deben presentarlo las empresas extranjeras registradas para operar en un estado de EE. UU.; las constituidas en Estados Unidos están exentas." },
  },
  "cbp-5106": {
    de: { title: "Anlegen oder Ändern der Importeursidentität", how: "An die CBP geschickt (meist über Ihren Zollagenten) oder im ACE-Portal angelegt. Nötig vor Ihrer ersten Einfuhr als Importer of Record." },
    fr: { title: "Création ou mise à jour de l'identité d'importateur", how: "Envoyé à la CBP (en général par votre commissionnaire en douane) ou créé sur le portail ACE. Nécessaire avant votre première importation en tant qu'Importer of Record." },
    el: { title: "Δημιουργία ή ενημέρωση ταυτότητας εισαγωγέα", how: "Αποστέλλεται στην CBP (συνήθως μέσω του εκτελωνιστή σας) ή δημιουργείται στην πύλη ACE. Απαιτείται πριν από την πρώτη σας εισαγωγή ως Importer of Record." },
    it: { title: "Creazione o aggiornamento dell'identità di importatore", how: "Inviato alla CBP (di solito tramite il tuo spedizioniere doganale) o creato nel portale ACE. Necessario prima della tua prima importazione come Importer of Record." },
    es: { title: "Alta o actualización de la identidad de importador", how: "Se envía a la CBP (normalmente a través de tu agente de aduanas) o se crea en el portal ACE. Es necesario antes de tu primera importación como Importer of Record." },
  },
  "cbp-301": {
    de: { title: "Zollbürgschaft (Customs Bond)", how: "Bei einem von der CBP zugelassenen Bürgen gekauft, meist über Ihren Zollagenten, der sie elektronisch einreicht. Eine laufende Bürgschaft deckt die Einfuhren eines Jahres.", fee: "Keine Gebühr der CBP. Der Bürge berechnet eine Prämie; eine laufende Bürgschaft deckt mindestens 50.000 US-Dollar." },
    fr: { title: "Caution douanière (Customs Bond)", how: "Souscrite auprès d'une caution agréée par la CBP, en général par votre commissionnaire en douane, qui la dépose par voie électronique. Une caution continue couvre une année d'importations.", fee: "Aucun frais de la CBP. La caution facture une prime ; une caution continue couvre au moins 50 000 dollars." },
    el: { title: "Τελωνειακή εγγύηση (Customs Bond)", how: "Αγοράζεται από εγγυήτρια εταιρεία εγκεκριμένη από την CBP, συνήθως μέσω του εκτελωνιστή σας, ο οποίος την υποβάλλει ηλεκτρονικά. Μια διαρκής εγγύηση καλύπτει τις εισαγωγές ενός έτους.", fee: "Κανένα τέλος της CBP. Η εγγυήτρια χρεώνει ασφάλιστρο· μια διαρκής εγγύηση καλύπτει τουλάχιστον 50.000 δολάρια." },
    it: { title: "Cauzione doganale (Customs Bond)", how: "Acquistata da un fideiussore approvato dalla CBP, di solito tramite il tuo spedizioniere doganale, che la presenta per via telematica. Una cauzione continuativa copre un anno di importazioni.", fee: "Nessuna tariffa della CBP. Il fideiussore applica un premio; una cauzione continuativa copre almeno 50.000 dollari." },
    es: { title: "Fianza aduanera (Customs Bond)", how: "Se contrata con una afianzadora aprobada por la CBP, normalmente a través de tu agente de aduanas, que la presenta electrónicamente. Una fianza continua cubre un año de importaciones.", fee: "Sin tasa de la CBP. La afianzadora cobra una prima; una fianza continua cubre al menos 50.000 dólares." },
  },
  "cbp-ace": {
    de: { title: "Konto im ACE-Portal für Importeure", how: "Online in ACE beantragt. Zeigt Ihre Einfuhren, Zölle und Bürgschaft." },
    fr: { title: "Compte sur le portail ACE pour les importateurs", how: "Demandé en ligne dans ACE. Permet de suivre vos importations, vos droits et votre caution." },
    el: { title: "Λογαριασμός στην πύλη ACE για εισαγωγείς", how: "Η αίτηση γίνεται ηλεκτρονικά στο ACE. Σας δείχνει τις εισαγωγές, τους δασμούς και την εγγύησή σας." },
    it: { title: "Account sul portale ACE per importatori", how: "Richiesto online in ACE. Ti mostra importazioni, dazi e cauzione." },
    es: { title: "Cuenta en el portal ACE para importadores", how: "Se solicita en línea en ACE. Te muestra tus importaciones, aranceles y fianza." },
  },
  "cpsc-cert": {
    de: { title: "Bescheinigung der Produktsicherheit, bei der Einfuhr elektronisch übermittelt", how: "Der Importeur stellt die Bescheinigung selbst aus (ein Behördenformular gibt es nicht) und übermittelt ihre Daten nach der eFiling-Regel bei der Einfuhr an die CBP." },
    fr: { title: "Certificat de sécurité du produit, transmis par voie électronique à l'importation", how: "L'importateur établit lui-même le certificat (il n'existe pas de formulaire administratif) et, selon la règle d'eFiling, transmet ses données à la CBP lors de l'importation." },
    el: { title: "Πιστοποιητικό ασφάλειας προϊόντος, που υποβάλλεται ηλεκτρονικά κατά την εισαγωγή", how: "Ο εισαγωγέας εκδίδει ο ίδιος το πιστοποιητικό (δεν υπάρχει κρατικό έντυπο) και, σύμφωνα με τον κανόνα eFiling, υποβάλλει τα στοιχεία του στην CBP κατά την εισαγωγή." },
    it: { title: "Certificato di sicurezza del prodotto, trasmesso per via telematica all'importazione", how: "L'importatore rilascia il certificato da sé (non esiste un modulo pubblico) e, in base alla norma sull'eFiling, ne trasmette i dati alla CBP al momento dell'importazione." },
    es: { title: "Certificado de seguridad del producto, presentado electrónicamente en la importación", how: "El importador emite el certificado él mismo (no existe un formulario oficial) y, según la norma de eFiling, presenta sus datos ante la CBP en la importación." },
  },
};

type Said = { slug: string; q: string; a: string };
/** en: the English answer's slug (guides-answers.mts); forms: the official forms, in filing order, as that answer lists them. */
export const WORLD_TOPICS: { key: string; en: string; forms: string[]; t: Record<WL, Said> }[] = [
  {
    key: "trademark", en: "us-trademark-for-foreign-companies", forms: ["uspto-tm"], t: {
      de: { slug: "marke-in-den-usa-anmelden", q: "Marke in den USA anmelden: Braucht ein Unternehmen aus Europa einen US-Anwalt?", a: "Ja. Das US-Patent- und Markenamt (USPTO) verlangt, dass jeder Anmelder mit Sitz außerhalb der USA von einem in den USA zugelassenen Anwalt vertreten wird. Die Grundgebühr beträgt 350 US-Dollar je Waren- oder Dienstleistungsklasse. Nach der Eintragung reicht der Inhaber zwischen dem fünften und sechsten Jahr eine Benutzungserklärung ein und zwischen dem neunten und zehnten Jahr die erste Verlängerung. Für jede Frist gibt es eine Nachfrist von sechs Monaten gegen eine Zusatzgebühr; danach wird die Eintragung gelöscht oder gilt als erloschen." },
      fr: { slug: "deposer-une-marque-aux-etats-unis", q: "Déposer une marque aux États-Unis : une entreprise européenne doit-elle passer par un avocat américain ?", a: "Oui. L'Office américain des brevets et des marques (USPTO) exige que tout déposant domicilié hors des États-Unis soit représenté par un avocat habilité aux États-Unis. La taxe de base est de 350 dollars par classe de produits ou de services. Une fois la marque enregistrée, le titulaire dépose une déclaration d'usage entre la cinquième et la sixième année, puis le premier renouvellement entre la neuvième et la dixième. Chaque échéance a un délai de grâce de six mois contre une taxe supplémentaire ; ensuite, l'enregistrement est radié ou réputé expiré." },
      el: { slug: "emporiko-sima-stis-ipa", q: "Εμπορικό σήμα στις ΗΠΑ: χρειάζεται μια ευρωπαϊκή επιχείρηση Αμερικανό δικηγόρο;", a: "Ναι. Το Γραφείο Διπλωμάτων Ευρεσιτεχνίας και Εμπορικών Σημάτων των ΗΠΑ (USPTO) απαιτεί κάθε αιτών με έδρα εκτός ΗΠΑ να εκπροσωπείται από δικηγόρο με άδεια άσκησης στις ΗΠΑ. Το βασικό τέλος αίτησης είναι 350 δολάρια ανά κλάση προϊόντων ή υπηρεσιών. Μετά την καταχώριση, ο δικαιούχος υποβάλλει δήλωση χρήσης μεταξύ του πέμπτου και του έκτου έτους και την πρώτη ανανέωση μεταξύ του ένατου και του δέκατου έτους. Κάθε προθεσμία έχει περίοδο χάριτος έξι μηνών με επιπλέον τέλος· μετά από αυτήν, η καταχώριση ακυρώνεται ή θεωρείται ότι έχει λήξει." },
      it: { slug: "registrare-un-marchio-negli-stati-uniti", q: "Registrare un marchio negli Stati Uniti: un'impresa europea ha bisogno di un avvocato americano?", a: "Sì. L'Ufficio brevetti e marchi degli Stati Uniti (USPTO) richiede che ogni richiedente domiciliato fuori dagli Stati Uniti sia rappresentato da un avvocato abilitato negli Stati Uniti. La tassa di base è di 350 dollari per classe di prodotti o servizi. Dopo la registrazione, il titolare presenta una dichiarazione d'uso tra il quinto e il sesto anno e il primo rinnovo tra il nono e il decimo. Ogni scadenza ha sei mesi di tolleranza con una tassa aggiuntiva; poi la registrazione viene cancellata o considerata scaduta." },
      es: { slug: "registrar-una-marca-en-estados-unidos", q: "Registrar una marca en Estados Unidos: ¿una empresa de fuera del país necesita un abogado estadounidense?", a: "Sí. La Oficina de Patentes y Marcas de EE. UU. (USPTO) exige que todo solicitante domiciliado fuera del país esté representado por un abogado con licencia en EE. UU. La tasa básica es de 350 dólares por clase de productos o servicios. Ya registrada, el titular presenta una declaración de uso entre el quinto y el sexto año y la primera renovación entre el noveno y el décimo. Cada plazo tiene seis meses de gracia con una tasa adicional; después, el registro se cancela o se considera caducado." },
    },
  },
  {
    key: "food-facility", en: "fda-food-facility-registration", forms: ["fda-ffr"], t: {
      de: { slug: "fda-registrierung-lebensmittel", q: "FDA-Registrierung für Lebensmittel: Braucht mein Betrieb sie für den Export in die USA?", a: "Ja, wenn er Lebensmittel für den Verzehr in den USA herstellt, verpackt oder lagert, auch im Ausland. Restaurants und Lebensmitteleinzelhändler sind ausgenommen. Die Registrierung ist kostenlos, erfolgt online und wird in jedem geraden Jahr zwischen dem 1. Oktober und dem 31. Dezember erneuert. Ein Betrieb außerhalb der USA erhält seine Nummer erst, wenn sein US-Agent die Registrierung bestätigt hat." },
      fr: { slug: "enregistrement-fda-etablissement-alimentaire", q: "Enregistrement FDA : mon établissement alimentaire en a-t-il besoin pour exporter aux États-Unis ?", a: "Oui, s'il fabrique, emballe ou entrepose des aliments destinés à la consommation aux États-Unis, y compris à l'étranger. Les restaurants et les commerces de détail alimentaires en sont dispensés. L'enregistrement est gratuit, se fait en ligne et se renouvelle entre le 1er octobre et le 31 décembre de chaque année paire. Un établissement situé hors des États-Unis ne reçoit son numéro qu'après la confirmation de son agent américain (US agent)." },
      el: { slug: "kataxorisi-fda-trofimon", q: "Καταχώριση στην FDA: τη χρειάζεται η επιχείρηση τροφίμων μου για εξαγωγή στις ΗΠΑ;", a: "Ναι, αν παράγει, συσκευάζει ή αποθηκεύει τρόφιμα για κατανάλωση στις ΗΠΑ, ακόμη και αν βρίσκεται στο εξωτερικό. Τα εστιατόρια και τα καταστήματα λιανικής τροφίμων εξαιρούνται. Η καταχώριση είναι δωρεάν, γίνεται ηλεκτρονικά και ανανεώνεται μεταξύ 1ης Οκτωβρίου και 31ης Δεκεμβρίου κάθε ζυγού έτους. Μια εγκατάσταση εκτός ΗΠΑ λαμβάνει τον αριθμό της μόνο αφού επιβεβαιώσει την καταχώριση ο αντιπρόσωπός της στις ΗΠΑ (US agent)." },
      it: { slug: "registrazione-fda-stabilimento-alimentare", q: "Registrazione FDA: serve al mio stabilimento alimentare per esportare negli Stati Uniti?", a: "Sì, se produce, confeziona o conserva alimenti destinati al consumo negli Stati Uniti, anche se si trova all'estero. Ristoranti e negozi di alimentari al dettaglio sono esclusi. La registrazione è gratuita, si fa online e si rinnova tra il 1° ottobre e il 31 dicembre di ogni anno pari. Uno stabilimento fuori dagli Stati Uniti riceve il proprio numero solo dopo la conferma del suo agente statunitense (US agent)." },
      es: { slug: "registro-fda-instalacion-de-alimentos", q: "Registro ante la FDA: ¿lo necesita mi instalación de alimentos para exportar a Estados Unidos?", a: "Sí, si fabrica, envasa o almacena alimentos para consumo en Estados Unidos, aunque esté en el extranjero. Los restaurantes y las tiendas de alimentación al por menor están exentos. El registro es gratuito, se hace en línea y se renueva entre el 1 de octubre y el 31 de diciembre de cada año par. Una instalación fuera de Estados Unidos solo recibe su número cuando su agente en EE. UU. (US agent) confirma el registro." },
    },
  },
  {
    key: "prior-notice", en: "fda-prior-notice-for-food-imports", forms: ["fda-prior-notice", "fda-ffr", "cbp-5106"], t: {
      de: { slug: "fda-prior-notice-lebensmittel", q: "Brauchen Lebensmittelsendungen in die USA eine FDA Prior Notice?", a: "Ja. Jede Lebensmittelsendung muss vor ihrer Ankunft angemeldet werden: mindestens 2 Stunden vorher auf der Straße, 4 Stunden per Bahn oder Luftfracht und 8 Stunden auf dem Seeweg, bei internationaler Post vor dem Versand. Jeder, der die Angaben hat, kann die Anmeldung über das System der FDA oder das ABI des Zollagenten einreichen. Lebensmittel ohne ordnungsgemäße Anmeldung können abgewiesen und im Hafen festgehalten werden, Lebensmittel aus einem nicht registrierten ausländischen Betrieb bis zu dessen Registrierung." },
      fr: { slug: "prior-notice-fda-denrees-alimentaires", q: "Les envois de denrées alimentaires vers les États-Unis nécessitent-ils une Prior Notice de la FDA ?", a: "Oui. Chaque envoi de denrées doit être notifié avant son arrivée : au moins 2 heures à l'avance par la route, 4 heures par le rail ou l'avion et 8 heures par la mer, et avant l'expédition pour le courrier international. Toute personne disposant des informations peut la déposer, par le système de la FDA ou par l'ABI du commissionnaire en douane. Les denrées sans notification en règle peuvent être refusées et retenues au port, et celles d'un établissement étranger non enregistré retenues jusqu'à son enregistrement." },
      el: { slug: "fda-prior-notice-trofima", q: "Χρειάζονται οι αποστολές τροφίμων στις ΗΠΑ Prior Notice της FDA;", a: "Ναι. Κάθε αποστολή τροφίμων πρέπει να δηλωθεί πριν φτάσει: τουλάχιστον 2 ώρες νωρίτερα οδικώς, 4 ώρες σιδηροδρομικώς ή αεροπορικώς και 8 ώρες δια θαλάσσης, ενώ για το διεθνές ταχυδρομείο πριν από την αποστολή. Μπορεί να την υποβάλει όποιος έχει τα στοιχεία, μέσω του συστήματος της FDA ή του ABI του εκτελωνιστή. Τρόφιμα χωρίς σωστή ειδοποίηση μπορεί να απορριφθούν και να κρατηθούν στο λιμάνι, και τρόφιμα από μη καταχωρισμένη εγκατάσταση του εξωτερικού μπορεί να κρατηθούν μέχρι να καταχωριστεί." },
      it: { slug: "prior-notice-fda-alimenti", q: "Le spedizioni di alimenti verso gli Stati Uniti richiedono la Prior Notice della FDA?", a: "Sì. Ogni spedizione di alimenti va notificata prima dell'arrivo: almeno 2 ore prima su strada, 4 ore su rotaia o per via aerea e 8 ore via mare, e prima dell'invio per la posta internazionale. Può presentarla chiunque disponga delle informazioni, tramite il sistema della FDA o l'ABI dello spedizioniere doganale. Gli alimenti senza notifica regolare possono essere respinti e trattenuti al porto, e quelli di uno stabilimento estero non registrato fino alla sua registrazione." },
      es: { slug: "aviso-previo-fda-alimentos", q: "¿Los envíos de alimentos a Estados Unidos necesitan el aviso previo (Prior Notice) de la FDA?", a: "Sí. Cada envío de alimentos debe notificarse antes de su llegada: al menos 2 horas antes por carretera, 4 horas por ferrocarril o avión y 8 horas por mar, y antes del envío en el caso del correo internacional. Puede presentarlo cualquiera que tenga la información, a través del sistema de la FDA o del ABI del agente de aduanas. Los alimentos sin el aviso correcto pueden ser rechazados y retenidos en el puerto, y los de una instalación extranjera no registrada, retenidos hasta que se registre." },
    },
  },
  {
    key: "cosmetics", en: "register-cosmetics-with-the-fda", forms: ["fda-5066", "fda-5067"], t: {
      de: { slug: "kosmetik-fda-registrierung", q: "Kosmetik in den USA verkaufen: Muss ich sie bei der FDA registrieren?", a: "Nach dem MoCRA registriert der Betrieb, der die Kosmetik herstellt oder verarbeitet, seine Anlage (Formular FDA 5066, alle zwei Jahre), und die Marke auf dem Etikett listet jedes Produkt (Formular FDA 5067, jährlich aktualisiert). Beides ist kostenlos und wird online in Cosmetics Direct eingereicht." },
      fr: { slug: "cosmetiques-enregistrement-fda", q: "Vendre des cosmétiques aux États-Unis : faut-il les enregistrer auprès de la FDA ?", a: "En vertu du MoCRA, l'établissement qui fabrique ou transforme les cosmétiques s'enregistre (formulaire FDA 5066, tous les deux ans), et la marque figurant sur l'étiquette déclare chaque produit (formulaire FDA 5067, mis à jour chaque année). Les deux démarches sont gratuites et se font en ligne dans Cosmetics Direct." },
      el: { slug: "kallyntika-kataxorisi-fda", q: "Πώληση καλλυντικών στις ΗΠΑ: πρέπει να καταχωριστούν στην FDA;", a: "Σύμφωνα με τον νόμο MoCRA, η εγκατάσταση που παράγει ή επεξεργάζεται τα καλλυντικά καταχωρίζεται (έντυπο FDA 5066, κάθε δύο χρόνια) και η μάρκα που αναγράφεται στην ετικέτα δηλώνει κάθε προϊόν (έντυπο FDA 5067, με ετήσια ενημέρωση). Και τα δύο είναι δωρεάν και υποβάλλονται ηλεκτρονικά στο Cosmetics Direct." },
      it: { slug: "cosmetici-registrazione-fda", q: "Vendere cosmetici negli Stati Uniti: bisogna registrarli presso la FDA?", a: "In base al MoCRA, lo stabilimento che produce o lavora i cosmetici si registra (modulo FDA 5066, ogni due anni) e il marchio indicato in etichetta elenca ogni prodotto (modulo FDA 5067, aggiornato ogni anno). Entrambi gli adempimenti sono gratuiti e si presentano online in Cosmetics Direct." },
      es: { slug: "cosmeticos-registro-fda", q: "Vender cosméticos en Estados Unidos: ¿hay que registrarlos ante la FDA?", a: "Según la MoCRA, la instalación que fabrica o procesa los cosméticos se registra (formulario FDA 5066, cada dos años) y la marca que figura en la etiqueta declara cada producto (formulario FDA 5067, actualizado cada año). Ambos trámites son gratuitos y se presentan en línea en Cosmetics Direct." },
    },
  },
  {
    key: "ein", en: "get-an-ein-without-an-ssn", forms: ["irs-ss4"], t: {
      de: { slug: "ein-ohne-ssn-beantragen", q: "Wie bekomme ich eine EIN ohne SSN oder ITIN?", a: "Mit Formular SS-4 per Fax oder Post oder über die internationale Telefonnummer der IRS; online geht es nur mit SSN oder ITIN. In Zeile 7b trägt ein Verantwortlicher ohne beides „Foreign“ ein. Per Fax dauert es etwa 4 Werktage, per Post etwa 4 bis 5 Wochen. Die IRS verlangt keine Gebühr; Websites, die für eine EIN Geld nehmen, sind Wiederverkäufer." },
      fr: { slug: "obtenir-un-ein-sans-ssn", q: "Comment obtenir un EIN sans SSN ni ITIN ?", a: "En envoyant le formulaire SS-4 par fax ou par courrier, ou en appelant la ligne internationale de l'IRS ; la demande en ligne exige un SSN ou un ITIN. À la ligne 7b, un responsable qui n'a ni l'un ni l'autre inscrit « Foreign ». Par fax, comptez environ 4 jours ouvrés, par courrier environ 4 à 5 semaines. L'IRS ne facture rien ; les sites qui font payer un EIN sont des revendeurs." },
      el: { slug: "ein-choris-ssn", q: "Πώς παίρνω EIN χωρίς SSN ή ITIN;", a: "Στέλνοντας το έντυπο SS-4 με φαξ ή ταχυδρομικώς ή καλώντας τη διεθνή γραμμή της IRS· η ηλεκτρονική αίτηση απαιτεί SSN ή ITIN. Στη γραμμή 7b, ο υπεύθυνος που δεν έχει κανένα από τα δύο γράφει «Foreign». Με φαξ χρειάζονται περίπου 4 εργάσιμες ημέρες, ταχυδρομικώς περίπου 4 έως 5 εβδομάδες. Η IRS δεν χρεώνει τίποτα· οι ιστότοποι που χρεώνουν για EIN είναι μεταπωλητές." },
      it: { slug: "ottenere-ein-senza-ssn", q: "Come ottenere un EIN senza SSN né ITIN?", a: "Inviando il modulo SS-4 via fax o per posta, oppure chiamando la linea internazionale dell'IRS; la richiesta online richiede un SSN o un ITIN. Alla riga 7b, un responsabile che non ha né l'uno né l'altro scrive «Foreign». Via fax servono circa 4 giorni lavorativi, per posta circa 4-5 settimane. L'IRS non chiede nulla; i siti che fanno pagare un EIN sono rivenditori." },
      es: { slug: "obtener-ein-sin-ssn", q: "¿Cómo obtengo un EIN sin SSN ni ITIN?", a: "Enviando el formulario SS-4 por fax o por correo, o llamando a la línea internacional del IRS; la solicitud en línea exige un SSN o un ITIN. En la línea 7b, el responsable que no tiene ninguno de los dos escribe «Foreign». Por fax tarda unos 4 días hábiles y por correo unas 4 a 5 semanas. El IRS no cobra nada; los sitios que cobran por un EIN son revendedores." },
    },
  },
  {
    key: "form-5472", en: "form-5472-foreign-owned-llc", forms: ["irs-5472", "irs-ss4"], t: {
      de: { slug: "formular-5472-us-llc", q: "Muss eine US-LLC mit ausländischem Alleingesellschafter Formular 5472 einreichen?", a: "Ja, jedes Jahr, als Anlage zu einem Pro-forma-Formular 1120 bis zur Frist der Steuererklärung. Für eine steuerlich transparente LLC (disregarded entity) ist keine elektronische Einreichung möglich, und die Strafe bei Nichteinreichung beginnt bei 25.000 US-Dollar." },
      fr: { slug: "formulaire-5472-llc-americaine", q: "Une LLC américaine détenue par un associé unique étranger doit-elle déposer le formulaire 5472 ?", a: "Oui, chaque année, joint à un formulaire 1120 pro forma avant la date limite de la déclaration fiscale. Il ne peut pas être déposé par voie électronique pour une entité transparente (disregarded entity), et la pénalité en cas de défaut de dépôt commence à 25 000 dollars." },
      el: { slug: "entypo-5472-llc", q: "Πρέπει μια αμερικανική LLC με μοναδικό αλλοδαπό μέλος να υποβάλλει το έντυπο 5472;", a: "Ναι, κάθε χρόνο, συνημμένο σε ένα pro forma έντυπο 1120 έως την προθεσμία της φορολογικής δήλωσης. Για φορολογικά διαφανή οντότητα (disregarded entity) δεν μπορεί να υποβληθεί ηλεκτρονικά, και το πρόστιμο για τη μη υποβολή ξεκινά από 25.000 δολάρια." },
      it: { slug: "modulo-5472-llc-americana", q: "Una LLC americana con un unico socio straniero deve presentare il modulo 5472?", a: "Sì, ogni anno, allegato a un modulo 1120 pro forma entro la scadenza della dichiarazione dei redditi. Per un'entità fiscalmente trasparente (disregarded entity) non si può presentare per via telematica, e la sanzione per la mancata presentazione parte da 25.000 dollari." },
      es: { slug: "formulario-5472-llc-estadounidense", q: "¿Una LLC estadounidense con un único socio extranjero debe presentar el formulario 5472?", a: "Sí, cada año, adjunto a un formulario 1120 pro forma antes de la fecha límite de la declaración de impuestos. No puede presentarse electrónicamente en el caso de una entidad no considerada (disregarded entity), y la multa por no presentarlo empieza en 25.000 dólares." },
    },
  },
  {
    key: "boir", en: "do-i-need-to-file-a-boir", forms: ["fincen-boir"], t: {
      de: { slug: "boir-meldung-fincen", q: "Muss mein Unternehmen einen BOIR-Bericht an FinCEN einreichen?", a: "Nur wenn es außerhalb der USA gegründet und in einem US-Bundesstaat für die Geschäftstätigkeit registriert ist. Seit März 2025 sind in den USA gegründete Unternehmen befreit. Der Bericht ist kostenlos, wird online eingereicht und ist 30 Tage nach Wirksamwerden der Registrierung im Bundesstaat fällig." },
      fr: { slug: "declaration-boir-fincen", q: "Mon entreprise doit-elle déposer une déclaration BOIR auprès du FinCEN ?", a: "Seulement si elle a été constituée hors des États-Unis et enregistrée pour exercer une activité dans un État américain. Depuis mars 2025, les sociétés constituées aux États-Unis en sont dispensées. La déclaration est gratuite, se fait en ligne et doit être déposée dans les 30 jours suivant la prise d'effet de l'enregistrement dans l'État." },
      el: { slug: "anafora-boir-fincen", q: "Πρέπει η επιχείρησή μου να υποβάλει αναφορά BOIR στο FinCEN;", a: "Μόνο αν ιδρύθηκε εκτός ΗΠΑ και είναι καταχωρισμένη για να δραστηριοποιείται σε μια πολιτεία των ΗΠΑ. Από τον Μάρτιο του 2025 οι εταιρείες που ιδρύθηκαν στις ΗΠΑ εξαιρούνται. Η αναφορά είναι δωρεάν, υποβάλλεται ηλεκτρονικά και οφείλεται εντός 30 ημερών από την έναρξη ισχύος της καταχώρισης στην πολιτεία." },
      it: { slug: "dichiarazione-boir-fincen", q: "La mia impresa deve presentare la dichiarazione BOIR al FinCEN?", a: "Solo se è stata costituita fuori dagli Stati Uniti e registrata per operare in uno Stato americano. Da marzo 2025 le società costituite negli Stati Uniti sono esentate. La dichiarazione è gratuita, si presenta online ed è dovuta entro 30 giorni dall'efficacia della registrazione nello Stato." },
      es: { slug: "informe-boir-fincen", q: "¿Mi empresa debe presentar el informe BOIR ante FinCEN?", a: "Solo si se constituyó fuera de Estados Unidos y está registrada para operar en un estado del país. Desde marzo de 2025, las empresas constituidas en Estados Unidos están exentas. El informe es gratuito, se presenta en línea y vence 30 días después de que el registro en el estado entre en vigor." },
    },
  },
  {
    key: "importer", en: "become-an-importer-of-record", forms: ["irs-ss4", "cbp-5106", "cbp-301", "cbp-ace"], t: {
      de: { slug: "importer-of-record-usa", q: "Wie werde ich Importer of Record in den USA?", a: "Beantragen Sie eine EIN, legen Sie mit CBP-Formular 5106 Ihre Importeursidentität an (meist über Ihren Zollagenten), kaufen Sie bei einem von der CBP zugelassenen Bürgen eine Zollbürgschaft (CBP-Formular 301) und eröffnen Sie ein Konto im ACE-Portal, in dem Sie Ihre Einfuhren, Zölle und Bürgschaft sehen." },
      fr: { slug: "importer-of-record-etats-unis", q: "Comment devenir importateur officiel (Importer of Record) aux États-Unis ?", a: "Obtenez un EIN, créez votre identité d'importateur avec le formulaire CBP 5106 (en général par votre commissionnaire en douane), souscrivez une caution douanière (formulaire CBP 301) auprès d'une caution agréée par la CBP et ouvrez un compte sur le portail ACE pour suivre vos importations, vos droits et votre caution." },
      el: { slug: "importer-of-record-ipa", q: "Πώς γίνομαι Importer of Record στις ΗΠΑ;", a: "Αποκτήστε EIN, δημιουργήστε την ταυτότητα εισαγωγέα με το έντυπο CBP 5106 (συνήθως μέσω του εκτελωνιστή σας), αγοράστε τελωνειακή εγγύηση (έντυπο CBP 301) από εγγυήτρια εταιρεία εγκεκριμένη από την CBP και ανοίξτε λογαριασμό στην πύλη ACE για να βλέπετε τις εισαγωγές, τους δασμούς και την εγγύησή σας." },
      it: { slug: "importer-of-record-stati-uniti", q: "Come si diventa Importer of Record negli Stati Uniti?", a: "Ottieni un EIN, crea la tua identità di importatore con il modulo CBP 5106 (di solito tramite il tuo spedizioniere doganale), acquista una cauzione doganale (modulo CBP 301) da un fideiussore approvato dalla CBP e apri un account sul portale ACE per vedere importazioni, dazi e cauzione." },
      es: { slug: "importer-of-record-estados-unidos", q: "¿Cómo me convierto en Importer of Record en Estados Unidos?", a: "Obtén un EIN, crea tu identidad de importador con el formulario CBP 5106 (normalmente a través de tu agente de aduanas), contrata una fianza aduanera (formulario CBP 301) con una afianzadora aprobada por la CBP y abre una cuenta en el portal ACE para ver tus importaciones, aranceles y fianza." },
    },
  },
  {
    key: "conformity", en: "certificate-of-conformity-for-imports", forms: ["cpsc-cert", "cbp-5106"], t: {
      de: { slug: "konformitaetsbescheinigung-usa-import", q: "Brauchen Konsumgüter für den Import in die USA eine Konformitätsbescheinigung?", a: "Ja, wenn sie unter Vorschriften der CPSC fallen. Der Importeur stellt die Bescheinigung selbst aus; ein Behördenformular gibt es nicht. Nach der eFiling-Regel werden die Daten der Bescheinigung bei der Einfuhr an die CBP übermittelt." },
      fr: { slug: "certificat-de-conformite-importation-etats-unis", q: "Les produits de consommation importés aux États-Unis ont-ils besoin d'un certificat de conformité ?", a: "Oui, s'ils relèvent des règles de la CPSC. L'importateur établit lui-même le certificat ; il n'existe pas de formulaire administratif. Selon la règle d'eFiling, les données du certificat sont transmises à la CBP lors de l'importation." },
      el: { slug: "pistopoiitiko-symmorfosis-eisagogi-ipa", q: "Χρειάζονται τα καταναλωτικά προϊόντα πιστοποιητικό συμμόρφωσης για εισαγωγή στις ΗΠΑ;", a: "Ναι, όταν υπάγονται σε κανόνες της CPSC. Ο εισαγωγέας εκδίδει ο ίδιος το πιστοποιητικό· δεν υπάρχει κρατικό έντυπο. Σύμφωνα με τον κανόνα eFiling, τα στοιχεία του πιστοποιητικού υποβάλλονται στην CBP κατά την εισαγωγή." },
      it: { slug: "certificato-di-conformita-importazione-usa", q: "I prodotti di consumo importati negli Stati Uniti hanno bisogno di un certificato di conformità?", a: "Sì, se rientrano nelle norme della CPSC. L'importatore rilascia il certificato da sé; non esiste un modulo pubblico. In base alla norma sull'eFiling, i dati del certificato vengono trasmessi alla CBP al momento dell'importazione." },
      es: { slug: "certificado-de-conformidad-importacion-eeuu", q: "¿Los productos de consumo importados a Estados Unidos necesitan un certificado de conformidad?", a: "Sí, si están sujetos a normas de la CPSC. El importador emite el certificado él mismo; no existe un formulario oficial. Según la norma de eFiling, los datos del certificado se presentan ante la CBP en el momento de la importación." },
    },
  },
  {
    key: "de-minimis", en: "de-minimis-800-exemption-status", forms: ["cbp-5106", "cbp-301", "cbp-ace"], t: {
      de: { slug: "de-minimis-800-dollar-usa", q: "Gilt die 800-Dollar-Befreiung (de minimis) für Sendungen in die USA noch?", a: "Nein. Die zollfreie De-minimis-Regel endete für Waren aus China und Hongkong am 2. Mai 2025 und für alle Länder am 29. August 2025. Die CBP hat sie am 24. Juni 2026 in ihren Vorschriften auf unbestimmte Zeit ausgesetzt; Sendungen mit geringem Wert werden jetzt formlos oder förmlich verzollt und zahlen Zoll. Gesetzlich endet die Befreiung am 1. Juli 2027 endgültig." },
      fr: { slug: "franchise-de-minimis-800-dollars", q: "La franchise de 800 dollars (de minimis) s'applique-t-elle encore aux envois vers les États-Unis ?", a: "Non. La franchise de droits de minimis a pris fin pour les marchandises de Chine et de Hong Kong le 2 mai 2025, et pour tous les pays le 29 août 2025. La CBP l'a suspendue pour une durée indéterminée dans sa réglementation le 24 juin 2026 : les envois de faible valeur passent désormais par un dédouanement simplifié ou formel et paient des droits. Selon la loi, la franchise prend fin définitivement le 1er juillet 2027." },
      el: { slug: "de-minimis-800-dolaria", q: "Ισχύει ακόμη η απαλλαγή των 800 δολαρίων (de minimis) για αποστολές στις ΗΠΑ;", a: "Όχι. Η αδασμολόγητη απαλλαγή de minimis έληξε για εμπορεύματα από την Κίνα και το Χονγκ Κονγκ στις 2 Μαΐου 2025 και για όλες τις χώρες στις 29 Αυγούστου 2025. Η CBP την ανέστειλε επ' αόριστον στους κανονισμούς της στις 24 Ιουνίου 2026, οπότε οι αποστολές χαμηλής αξίας εκτελωνίζονται πλέον με απλοποιημένη ή τυπική διασάφηση και πληρώνουν δασμό. Βάσει νόμου, η απαλλαγή καταργείται οριστικά την 1η Ιουλίου 2027." },
      it: { slug: "esenzione-de-minimis-800-dollari", q: "L'esenzione da 800 dollari (de minimis) vale ancora per le spedizioni verso gli Stati Uniti?", a: "No. L'esenzione daziaria de minimis è terminata per le merci provenienti da Cina e Hong Kong il 2 maggio 2025 e per tutti i Paesi il 29 agosto 2025. La CBP l'ha sospesa a tempo indeterminato nei suoi regolamenti il 24 giugno 2026, quindi le spedizioni di basso valore passano ora per uno sdoganamento semplificato o ordinario e pagano i dazi. Per legge l'esenzione termina definitivamente il 1° luglio 2027." },
      es: { slug: "exencion-de-minimis-800-dolares", q: "¿Sigue vigente la exención de 800 dólares (de minimis) para envíos a Estados Unidos?", a: "No. La exención de aranceles de minimis terminó para las mercancías de China y Hong Kong el 2 de mayo de 2025 y para todos los países el 29 de agosto de 2025. La CBP la suspendió indefinidamente en su normativa el 24 de junio de 2026, así que los envíos de bajo valor pasan ahora por despacho informal o formal y pagan aranceles. Por ley, la exención termina definitivamente el 1 de julio de 2027." },
    },
  },
];

export const worldHub = (l: WL) => `/guides/${l}/`;
export const worldPath = (l: WL, slug: string) => `/guides/${l}/${slug}.html`;
/** The language versions of an English answer, for the alternates on its English and Chinese pages. */
export const worldOf = (enSlug: string) => WORLD_TOPICS.find(x => x.en === enSlug);

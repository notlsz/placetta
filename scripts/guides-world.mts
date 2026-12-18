/* The answers in German, French, Greek, Italian, Spanish, Japanese and Korean, for businesses from those markets entering the US
   (the founder, 2026-12-17: "add and push in foreign languages like greek for greece, german, french, that way we get
   funneled clients because competitors dont offer those languages").

   Each answer is the English answer in guides-answers.mts (named in `en`), said in that language for a business from
   abroad, and each form's words are the forms library's own (src/forms/registry.ts) in that language. Nothing here is a
   new fact: a fee, a date or a rule written here is the one the English page states, from the agency page it quotes.
   Official names (Form SS-4, CBP Form 5106, Cosmetics Direct) stay in English, as the agencies print them.

   build-guides.mts writes them at /guides/<lang>/ (a hub) and /guides/<lang>/<slug>.html (an answer), each naming the
   English and Chinese answer and the others as alternates, and the English and Chinese answers name them back. */

export type WL = "de" | "fr" | "el" | "it" | "es" | "ja" | "ko";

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
  {
    code: "ja", og: "ja_JP", app: "ja-JP", ui: {
      name: "日本語",
      hub: "米国進出ガイド",
      hubTitle: "米国進出：商標、FDA、EIN、通関の手続き",
      hubDek: "海外企業が米国で販売したり、米国で会社を設立したりするために必要な手続きをまとめました。各回答では、公式の様式、担当機関、手数料を示し、機関のページへのリンクを付けています。",
      hubList: "よくある質問",
      whyH: "日本語で使えるPlacetta",
      whyP: "Placettaは、御社に必要な手続きをすべて洗い出し、公式の様式に御社の情報を記入し、期限を管理したうえで、すべてを承認のためにご提示します。アプリと当社のAIエージェントOdeliaは、日本語で利用できます。",
      guidesLink: "米国の都市別・州別ガイド（英語）",
      skip: "本文へスキップ",
      updated: "更新日",
      sources: "出典：各機関のウェブサイト",
      formsH: "関係する様式",
      formLabel: "様式",
      fee: "手数料",
      free: "無料",
      agencySite: "機関のウェブサイト",
      more: "その他の質問",
      otherLangs: "このページの他言語版",
      plan: "プランを受け取る",
      cvHead: "米国市場向けの御社のプラン",
      cvBody: "Placettaは、御社に必要な手続きをすべて洗い出し、公式の様式に御社の情報を記入し、期限を管理したうえで、すべてを承認のためにご提示します。",
      points: ["提出順に並べた、手続きの完全なリスト", "1行ずつ記入済みの公式様式", "更新と期限のリマインダー"],
      company: "ブランド名または会社名",
      where: "米国での進出先（都市または州）",
      email: "勤務先のメールアドレス",
      cvFine: "無料で始められ、クレジットカードは不要です。メールアドレスはご連絡のためだけに使用します。",
      errCompany: "ブランド名または会社名を入力してください。",
      errEmail: "有効なメールアドレスを入力してください。",
      fine: "一般的な情報であり、法律上または税務上の助言ではありません。各情報は公式の様式または機関のページに基づいています。要件は変わることがあるため、手続きの前に機関のページをご確認ください。",
      howWeSource: "出典の確認方法（英語）",
      foot: "Placettaは、企業が新しい市場に進出するために必要なライセンス、許可、登録を取得し、常に最新の状態に保ちます。",
      home: "ホーム",
      about: "Placettaについて",
      privacy: "プライバシー",
      terms: "利用規約",
      sponsored: "協賛",
    },
  },
  {
    code: "ko", og: "ko_KR", app: "ko-KR", ui: {
      name: "한국어",
      hub: "미국 진출 가이드",
      hubTitle: "미국 진출: 상표, FDA, EIN, 통관 절차",
      hubDek: "해외 기업이 미국에서 제품을 판매하거나 법인을 설립하려면 거쳐야 하는 절차입니다. 각 답변에는 공식 양식, 담당 기관, 수수료와 함께 해당 기관 페이지 링크를 담았습니다.",
      hubList: "자주 묻는 질문",
      whyH: "한국어로 쓰는 Placetta",
      whyP: "Placetta는 귀사에 필요한 모든 신고와 등록 절차를 정리하고, 귀사 정보로 공식 양식을 작성하고, 기한을 기록한 뒤, 검토하고 승인하실 수 있도록 모두 준비해 드립니다. 앱과 저희 AI 에이전트 Odelia는 한국어로 이용하실 수 있습니다.",
      guidesLink: "미국 도시별, 주별 가이드 (영어)",
      skip: "본문 바로가기",
      updated: "업데이트",
      sources: "출처: 각 기관 공식 사이트",
      formsH: "관련 양식",
      formLabel: "양식",
      fee: "수수료",
      free: "무료",
      agencySite: "기관 사이트",
      more: "다른 질문",
      otherLangs: "다른 언어로 보기",
      plan: "내 플랜 받기",
      cvHead: "미국 시장 진출 플랜",
      cvBody: "Placetta는 귀사에 필요한 모든 신고와 등록 절차를 정리하고, 귀사 정보로 공식 양식을 작성하고, 기한을 기록한 뒤, 검토하고 승인하실 수 있도록 모두 준비해 드립니다.",
      points: ["제출 순서대로 정리한 전체 목록", "한 줄씩 작성한 공식 양식", "갱신 및 기한 알림"],
      company: "브랜드명 또는 회사명",
      where: "미국 내 지역(도시 또는 주)",
      email: "업무용 이메일",
      cvFine: "카드 없이 무료로 시작하실 수 있습니다. 이메일은 연락 목적으로만 사용합니다.",
      errCompany: "브랜드명 또는 회사명을 입력해 주십시오.",
      errEmail: "올바른 이메일 주소를 입력해 주십시오.",
      fine: "일반적인 정보이며 법률 또는 세무 자문이 아닙니다. 모든 내용은 공식 양식이나 기관 페이지에서 가져왔습니다. 요건은 바뀔 수 있으므로 제출 전에 해당 기관 페이지를 확인하시기 바랍니다.",
      howWeSource: "출처 확인 방법 (영어)",
      foot: "Placetta는 기업이 새로운 시장에 진출하는 데 필요한 라이선스, 허가, 등록을 받아 드리고 최신 상태로 관리합니다.",
      home: "홈",
      about: "Placetta 소개",
      privacy: "개인정보 처리방침",
      terms: "이용약관",
      sponsored: "후원",
    },
  },
];

type Words = { title: string; how: string; fee?: string };
type Ag = Record<WL, string>;
const USPTO: Ag = { de: "US-Patent- und Markenamt (USPTO)", fr: "Office américain des brevets et des marques (USPTO)", el: "Γραφείο Διπλωμάτων Ευρεσιτεχνίας και Εμπορικών Σημάτων των ΗΠΑ (USPTO)", it: "Ufficio brevetti e marchi degli Stati Uniti (USPTO)", es: "Oficina de Patentes y Marcas de EE. UU. (USPTO)", ja: "米国特許商標庁（USPTO）", ko: "미국 특허상표청(USPTO)" };
const FDA: Ag = { de: "US-Lebensmittel- und Arzneimittelbehörde (FDA)", fr: "Agence américaine des produits alimentaires et des médicaments (FDA)", el: "Υπηρεσία Τροφίμων και Φαρμάκων των ΗΠΑ (FDA)", it: "Agenzia statunitense per gli alimenti e i medicinali (FDA)", es: "Administración de Alimentos y Medicamentos de EE. UU. (FDA)", ja: "米国食品医薬品局（FDA）", ko: "미국 식품의약국(FDA)" };
const IRS: Ag = { de: "US-Bundessteuerbehörde (IRS)", fr: "Administration fiscale fédérale américaine (IRS)", el: "Ομοσπονδιακή Φορολογική Υπηρεσία των ΗΠΑ (IRS)", it: "Agenzia federale delle entrate statunitense (IRS)", es: "Servicio de Impuestos Internos de EE. UU. (IRS)", ja: "米国内国歳入庁（IRS）", ko: "미국 국세청(IRS)" };
const FINCEN: Ag = { de: "Financial Crimes Enforcement Network (FinCEN) des US-Finanzministeriums", fr: "Financial Crimes Enforcement Network (FinCEN), Trésor américain", el: "Financial Crimes Enforcement Network (FinCEN) του υπουργείου Οικονομικών των ΗΠΑ", it: "Financial Crimes Enforcement Network (FinCEN) del Tesoro statunitense", es: "Financial Crimes Enforcement Network (FinCEN) del Tesoro de EE. UU.", ja: "米国財務省 金融犯罪取締ネットワーク（FinCEN）", ko: "미국 재무부 금융범죄단속네트워크(FinCEN)" };
const CBP: Ag = { de: "US-Zoll- und Grenzschutzbehörde (CBP)", fr: "Service des douanes et de la protection des frontières des États-Unis (CBP)", el: "Υπηρεσία Τελωνείων και Προστασίας Συνόρων των ΗΠΑ (CBP)", it: "Agenzia delle dogane e della protezione dei confini degli Stati Uniti (CBP)", es: "Oficina de Aduanas y Protección Fronteriza de EE. UU. (CBP)", ja: "米国税関・国境警備局（CBP）", ko: "미국 관세국경보호청(CBP)" };
const CPSC: Ag = { de: "US-Kommission für Verbraucherproduktsicherheit (CPSC)", fr: "Commission américaine de la sécurité des produits de consommation (CPSC)", el: "Επιτροπή Ασφάλειας Καταναλωτικών Προϊόντων των ΗΠΑ (CPSC)", it: "Commissione statunitense per la sicurezza dei prodotti di consumo (CPSC)", es: "Comisión para la Seguridad de los Productos de Consumo de EE. UU. (CPSC)", ja: "米国消費者製品安全委員会（CPSC）", ko: "미국 소비자제품안전위원회(CPSC)" };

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
    ja: { title: "米国での商標登録出願", how: "USPTOにオンラインで出願します。米国外に住所を有する出願人は、米国で資格を持つ弁護士を代理人に立てる必要があります。また、すべての出願人は住所を届け出て、常に最新の状態に保ちます。", fee: "商品・役務の区分ごとに基本料金350ドル。その他の料金がかかる場合があります。" },
    ko: { title: "미국 상표 등록 출원", how: "USPTO에 온라인으로 출원합니다. 미국 밖에 주소지(domicile)를 둔 출원인은 미국 변호사 자격을 가진 변호사가 대리해야 하며, 모든 출원인은 주소지를 기재하고 최신 상태로 유지해야 합니다.", fee: "상품 또는 서비스 류(class)마다 기본 수수료 350달러이며, 다른 수수료가 추가될 수 있습니다." },
  },
  "fda-ffr": {
    de: { title: "Registrierung als Lebensmittelbetrieb (Food Facility Registration)", how: "Online in den FDA Industry Systems eingereicht. Pflicht für Betriebe, die Lebensmittel für den Verzehr in den USA herstellen, verpacken oder lagern, auch im Ausland. Restaurants und Lebensmitteleinzelhändler sind ausgenommen." },
    fr: { title: "Enregistrement de l'établissement alimentaire (Food Facility Registration)", how: "Déposé en ligne dans les FDA Industry Systems. Obligatoire pour les établissements qui fabriquent, emballent ou entreposent des aliments destinés à la consommation aux États-Unis, y compris à l'étranger. Les restaurants et les commerces de détail alimentaires en sont dispensés." },
    el: { title: "Καταχώριση εγκατάστασης τροφίμων (Food Facility Registration)", how: "Υποβάλλεται ηλεκτρονικά στα FDA Industry Systems. Υποχρεωτική για εγκαταστάσεις που παράγουν, συσκευάζουν ή αποθηκεύουν τρόφιμα για κατανάλωση στις ΗΠΑ, και για όσες βρίσκονται στο εξωτερικό. Τα εστιατόρια και τα καταστήματα λιανικής τροφίμων εξαιρούνται." },
    it: { title: "Registrazione dello stabilimento alimentare (Food Facility Registration)", how: "Presentata online nei FDA Industry Systems. Obbligatoria per gli stabilimenti che producono, confezionano o conservano alimenti destinati al consumo negli Stati Uniti, anche esteri. Ristoranti e negozi di alimentari al dettaglio sono esclusi." },
    es: { title: "Registro de instalación de alimentos (Food Facility Registration)", how: "Se presenta en línea en los FDA Industry Systems. Obligatorio para las instalaciones que fabrican, envasan o almacenan alimentos para consumo en Estados Unidos, también las extranjeras. Los restaurantes y las tiendas de alimentación al por menor están exentos." },
    ja: { title: "食品施設登録（Food Facility Registration）", how: "FDA Industry Systemsでオンライン登録します。米国で消費される食品を製造、包装または保管する施設は、海外の施設も含めて登録が義務付けられています。レストランと食品小売店は免除されます。" },
    ko: { title: "식품 시설 등록(Food Facility Registration)", how: "FDA Industry Systems에서 온라인으로 신청합니다. 미국에서 소비될 식품을 제조, 포장 또는 보관하는 시설은 해외 시설을 포함해 등록해야 합니다. 식당과 소매 식품점은 면제됩니다." },
  },
  "fda-prior-notice": {
    de: { title: "Prior Notice für importierte Lebensmittel", how: "Für jede Lebensmittelsendung vor ihrer Ankunft eingereicht, über das Prior Notice System Interface der FDA oder ABI/ACS der CBP, von jedem, der die nötigen Angaben hat. Mindestens 2 Stunden vorher auf der Straße, 4 per Bahn oder Luftfracht und 8 auf dem Seeweg; bei internationaler Post vor dem Versand." },
    fr: { title: "Prior Notice pour les denrées importées", how: "Déposée pour chaque envoi avant son arrivée, par le Prior Notice System Interface de la FDA ou l'ABI/ACS de la CBP, par toute personne disposant des informations requises. Au moins 2 heures à l'avance par la route, 4 par le rail ou l'avion et 8 par la mer ; pour le courrier international, avant l'expédition." },
    el: { title: "Prior Notice για εισαγόμενα τρόφιμα", how: "Υποβάλλεται για κάθε αποστολή τροφίμων πριν φτάσει, μέσω του Prior Notice System Interface της FDA ή του ABI/ACS της CBP, από όποιον έχει τα απαιτούμενα στοιχεία. Τουλάχιστον 2 ώρες νωρίτερα οδικώς, 4 σιδηροδρομικώς ή αεροπορικώς και 8 δια θαλάσσης· για το διεθνές ταχυδρομείο, πριν από την αποστολή." },
    it: { title: "Prior Notice per gli alimenti importati", how: "Presentata per ogni spedizione di alimenti prima dell'arrivo, tramite il Prior Notice System Interface della FDA o l'ABI/ACS della CBP, da chiunque disponga delle informazioni richieste. Almeno 2 ore prima su strada, 4 su rotaia o per via aerea e 8 via mare; per la posta internazionale, prima dell'invio." },
    es: { title: "Aviso previo (Prior Notice) para alimentos importados", how: "Se presenta para cada envío de alimentos antes de su llegada, a través del Prior Notice System Interface de la FDA o del ABI/ACS de la CBP, por cualquiera que tenga la información necesaria. Al menos 2 horas antes por carretera, 4 por ferrocarril o avión y 8 por mar; en el correo internacional, antes del envío." },
    ja: { title: "輸入食品の事前通知（Prior Notice）", how: "食品の貨物ごとに到着前に、FDAのPrior Notice System InterfaceまたはCBPのABI/ACSを通じて提出します。必要な情報を持つ人であれば誰でも提出できます。陸路は少なくとも2時間前、鉄道または航空は4時間前、海路は8時間前まで、国際郵便は発送前に提出します。" },
    ko: { title: "수입 식품 사전 통지(Prior Notice)", how: "화물마다 도착 전에 FDA의 Prior Notice System Interface 또는 CBP의 ABI/ACS를 통해 제출하며, 필요한 정보를 가진 사람은 누구나 제출할 수 있습니다. 육로는 최소 2시간 전, 철도나 항공은 4시간 전, 해상은 8시간 전까지 제출하고, 국제우편은 발송 전에 제출합니다." },
  },
  "fda-5066": {
    de: { title: "Registrierung des Kosmetikbetriebs (MoCRA)", how: "Online in Cosmetics Direct eingereicht, von dem Betrieb, der die Kosmetik herstellt oder verarbeitet." },
    fr: { title: "Enregistrement de l'établissement cosmétique (MoCRA)", how: "Déposé en ligne dans Cosmetics Direct par l'établissement qui fabrique ou transforme les cosmétiques." },
    el: { title: "Καταχώριση εγκατάστασης καλλυντικών (MoCRA)", how: "Υποβάλλεται ηλεκτρονικά στο Cosmetics Direct από την εγκατάσταση που παράγει ή επεξεργάζεται τα καλλυντικά." },
    it: { title: "Registrazione dello stabilimento cosmetico (MoCRA)", how: "Presentata online in Cosmetics Direct dallo stabilimento che produce o lavora i cosmetici." },
    es: { title: "Registro de instalación de cosméticos (MoCRA)", how: "Se presenta en línea en Cosmetics Direct por la instalación que fabrica o procesa los cosméticos." },
    ja: { title: "化粧品施設登録（MoCRA）", how: "化粧品を製造または加工する施設が、Cosmetics Directでオンライン登録します。" },
    ko: { title: "화장품 시설 등록(MoCRA)", how: "화장품을 제조하거나 가공하는 시설이 Cosmetics Direct에서 온라인으로 제출합니다." },
  },
  "fda-5067": {
    de: { title: "Produktlistung für Kosmetik (MoCRA)", how: "Online in Cosmetics Direct eingereicht, von der Marke (der verantwortlichen Person auf dem Etikett), eine Listung je Produkt." },
    fr: { title: "Déclaration des produits cosmétiques (MoCRA)", how: "Déposée en ligne dans Cosmetics Direct par la marque (la personne responsable figurant sur l'étiquette), une déclaration par produit." },
    el: { title: "Δήλωση καλλυντικών προϊόντων (MoCRA)", how: "Υποβάλλεται ηλεκτρονικά στο Cosmetics Direct από τη μάρκα (τον υπεύθυνο που αναγράφεται στην ετικέτα), μία δήλωση ανά προϊόν." },
    it: { title: "Elenco dei prodotti cosmetici (MoCRA)", how: "Presentato online in Cosmetics Direct dal marchio (la persona responsabile indicata in etichetta), una scheda per prodotto." },
    es: { title: "Listado de productos cosméticos (MoCRA)", how: "Se presenta en línea en Cosmetics Direct por la marca (la persona responsable que figura en la etiqueta), un listado por producto." },
    ja: { title: "化粧品の製品リスティング（MoCRA）", how: "ブランド（ラベルに記載された責任者）が、Cosmetics Directで製品ごとに1件ずつオンラインで届け出ます。" },
    ko: { title: "화장품 제품 리스팅(MoCRA)", how: "브랜드(라벨에 표시된 책임자)가 Cosmetics Direct에서 온라인으로 제출하며, 제품마다 하나씩 리스팅합니다." },
  },
  "irs-ss4": {
    de: { title: "Antrag auf eine Arbeitgeber-Identifikationsnummer (EIN)", how: "Inhaber mit SSN oder ITIN beantragen sie online. Ein Unternehmen, dessen Verantwortlicher beides nicht hat, schickt Formular SS-4 per Fax oder Post oder ruft die internationale Nummer der IRS an.", fee: "Die IRS verlangt nichts. Websites, die für eine EIN Geld nehmen, sind Wiederverkäufer." },
    fr: { title: "Demande de numéro d'identification d'employeur (EIN)", how: "Les détenteurs d'un SSN ou d'un ITIN font la demande en ligne. Une entreprise dont le responsable n'a ni l'un ni l'autre envoie le formulaire SS-4 par fax ou par courrier, ou appelle la ligne internationale de l'IRS.", fee: "L'IRS ne facture rien. Les sites qui font payer un EIN sont des revendeurs." },
    el: { title: "Αίτηση για Αριθμό Αναγνώρισης Εργοδότη (EIN)", how: "Όσοι έχουν SSN ή ITIN κάνουν αίτηση ηλεκτρονικά. Μια επιχείρηση της οποίας ο υπεύθυνος δεν έχει κανένα από τα δύο στέλνει το έντυπο SS-4 με φαξ ή ταχυδρομικώς ή καλεί τη διεθνή γραμμή της IRS.", fee: "Η IRS δεν χρεώνει τίποτα. Οι ιστότοποι που χρεώνουν για EIN είναι μεταπωλητές." },
    it: { title: "Richiesta del numero di identificazione del datore di lavoro (EIN)", how: "Chi ha un SSN o un ITIN fa domanda online. Un'impresa il cui responsabile non ha né l'uno né l'altro invia il modulo SS-4 via fax o per posta, oppure chiama la linea internazionale dell'IRS.", fee: "L'IRS non chiede nulla. I siti che fanno pagare un EIN sono rivenditori." },
    es: { title: "Solicitud del número de identificación de empleador (EIN)", how: "Quien tiene SSN o ITIN lo solicita en línea. Una empresa cuyo responsable no tiene ninguno de los dos envía el formulario SS-4 por fax o por correo, o llama a la línea internacional del IRS.", fee: "El IRS no cobra nada. Los sitios que cobran por un EIN son revendedores." },
    ja: { title: "雇用者識別番号（EIN）の申請", how: "SSNまたはITINを持つ人はオンラインで申請します。責任者がどちらも持たない企業は、Form SS-4をファクスまたは郵送で送るか、IRSの国際電話窓口に電話します。", fee: "IRSは料金を請求しません。EINの取得に料金を請求するサイトは代行業者です。" },
    ko: { title: "고용주 식별번호(EIN) 신청", how: "SSN 또는 ITIN이 있으면 온라인으로 신청합니다. 책임자에게 둘 다 없는 회사는 Form SS-4를 팩스나 우편으로 보내거나 IRS 국제 전화 상담 번호로 전화합니다.", fee: "IRS는 수수료를 받지 않습니다. EIN 발급에 돈을 받는 사이트는 중개업체입니다." },
  },
  "irs-5472": {
    de: { title: "Meldung einer zu 25 % ausländisch beherrschten US-Gesellschaft (Formular 5472)", how: "Jedes Jahr mit der Steuererklärung des Unternehmens eingereicht: eine US-Kapitalgesellschaft mit mindestens 25 % ausländischer Beteiligung als Anlage zu Formular 1120, eine US-LLC mit ausländischem Alleingesellschafter zu einem Pro-forma-Formular 1120 (per Fax oder Post, nie elektronisch) und eine ausländische Gesellschaft mit Geschäftstätigkeit in den USA zu Formular 1120-F.", fee: "Keine Gebühr. Die Strafe bei Nichteinreichung beginnt bei 25.000 US-Dollar." },
    fr: { title: "Déclaration d'une société américaine détenue à 25 % par des étrangers (formulaire 5472)", how: "Déposé chaque année avec la déclaration fiscale de l'entreprise : une société américaine détenue à 25 % ou plus par des étrangers le joint à son formulaire 1120, une LLC américaine à associé unique étranger à un formulaire 1120 pro forma (par fax ou courrier, jamais en ligne), et une société étrangère exerçant une activité aux États-Unis au formulaire 1120-F.", fee: "Sans frais. La pénalité en cas de défaut de dépôt commence à 25 000 dollars." },
    el: { title: "Δήλωση αμερικανικής εταιρείας με αλλοδαπή συμμετοχή 25% (έντυπο 5472)", how: "Υποβάλλεται κάθε χρόνο μαζί με τη φορολογική δήλωση της εταιρείας: μια αμερικανική εταιρεία με αλλοδαπή συμμετοχή 25% ή περισσότερο το επισυνάπτει στο έντυπο 1120, μια αμερικανική LLC με μοναδικό αλλοδαπό μέλος σε pro forma έντυπο 1120 (με φαξ ή ταχυδρομικώς, ποτέ ηλεκτρονικά) και μια αλλοδαπή εταιρεία που δραστηριοποιείται στις ΗΠΑ στο έντυπο 1120-F.", fee: "Χωρίς τέλος. Το πρόστιμο για τη μη υποβολή ξεκινά από 25.000 δολάρια." },
    it: { title: "Dichiarazione di una società americana partecipata al 25% da stranieri (modulo 5472)", how: "Presentato ogni anno con la dichiarazione dei redditi della società: una società americana partecipata almeno al 25% da stranieri lo allega al modulo 1120, una LLC americana con unico socio straniero a un modulo 1120 pro forma (via fax o per posta, mai per via telematica) e una società straniera che opera negli Stati Uniti al modulo 1120-F.", fee: "Nessuna tariffa. La sanzione per la mancata presentazione parte da 25.000 dollari." },
    es: { title: "Declaración informativa de una sociedad estadounidense con un 25 % de capital extranjero (formulario 5472)", how: "Se presenta cada año con la declaración de impuestos de la empresa: una sociedad estadounidense con un 25 % o más de capital extranjero lo adjunta a su formulario 1120, una LLC estadounidense de un único socio extranjero a un formulario 1120 pro forma (por fax o por correo, nunca en línea) y una sociedad extranjera que opera en Estados Unidos al formulario 1120-F.", fee: "Sin tasa. La multa por no presentarlo empieza en 25.000 dólares." },
    ja: { title: "外国資本25%の米国法人の情報申告（Form 5472）", how: "毎年、会社の税務申告書とともに提出します。外国資本が25%以上の米国法人はForm 1120に添付し、外国人が唯一のメンバーである米国LLCは形式上のForm 1120（pro forma）に添付し（ファクスまたは郵送のみで、オンラインでは提出不可）、米国で事業を行う外国法人はForm 1120-Fに添付します。", fee: "手数料はありません。未提出の場合の罰金は25,000ドルからです。" },
    ko: { title: "외국인 지분 25% 이상 미국 법인의 정보 신고서(Form 5472)", how: "매년 회사의 세금 신고서와 함께 제출합니다. 외국인 지분이 25% 이상인 미국 법인은 Form 1120에, 외국인 1인이 소유한 미국 LLC는 형식상의 Form 1120(pro forma)에(팩스나 우편으로만, 온라인 제출 불가), 미국에서 사업을 하는 외국 법인은 Form 1120-F에 첨부합니다.", fee: "수수료는 없습니다. 미제출 시 벌금은 25,000달러부터 시작합니다." },
  },
  "fincen-boir": {
    de: { title: "Bericht über wirtschaftlich Berechtigte für ausländische Unternehmen, die in einem US-Bundesstaat registriert sind", how: "Online eingereicht. Seit März 2025 müssen nur ausländische Unternehmen berichten, die in einem US-Bundesstaat für die Geschäftstätigkeit registriert sind; in den USA gegründete Unternehmen sind befreit." },
    fr: { title: "Déclaration des bénéficiaires effectifs pour les sociétés étrangères enregistrées dans un État américain", how: "Déposée en ligne. Depuis mars 2025, seules les sociétés étrangères enregistrées pour exercer dans un État américain doivent la déposer ; les sociétés constituées aux États-Unis en sont dispensées." },
    el: { title: "Αναφορά πραγματικών δικαιούχων για αλλοδαπές εταιρείες καταχωρισμένες σε πολιτεία των ΗΠΑ", how: "Υποβάλλεται ηλεκτρονικά. Από τον Μάρτιο του 2025 υποχρέωση έχουν μόνο οι αλλοδαπές εταιρείες που είναι καταχωρισμένες για να δραστηριοποιούνται σε πολιτεία των ΗΠΑ· οι εταιρείες που ιδρύθηκαν στις ΗΠΑ εξαιρούνται." },
    it: { title: "Dichiarazione dei titolari effettivi per le società estere registrate in uno Stato americano", how: "Presentata online. Da marzo 2025 devono presentarla solo le società estere registrate per operare in uno Stato americano; le società costituite negli Stati Uniti sono esentate." },
    es: { title: "Informe de beneficiarios reales para empresas extranjeras registradas en un estado de EE. UU.", how: "Se presenta en línea. Desde marzo de 2025 solo deben presentarlo las empresas extranjeras registradas para operar en un estado de EE. UU.; las constituidas en Estados Unidos están exentas." },
    ja: { title: "米国の州に登録した外国企業の実質的支配者報告", how: "オンラインで提出します。2025年3月以降、提出が必要なのは米国の州で事業登録をした外国企業のみで、米国で設立された企業は免除されています。" },
    ko: { title: "미국 주에 등록한 외국 회사의 실소유자 보고서", how: "온라인으로 제출합니다. 2025년 3월부터는 미국의 한 주에 사업 등록을 한 외국 회사만 제출하며, 미국에서 설립된 회사는 면제됩니다." },
  },
  "cbp-5106": {
    de: { title: "Anlegen oder Ändern der Importeursidentität", how: "An die CBP geschickt (meist über Ihren Zollagenten) oder im ACE-Portal angelegt. Nötig vor Ihrer ersten Einfuhr als Importer of Record." },
    fr: { title: "Création ou mise à jour de l'identité d'importateur", how: "Envoyé à la CBP (en général par votre commissionnaire en douane) ou créé sur le portail ACE. Nécessaire avant votre première importation en tant qu'Importer of Record." },
    el: { title: "Δημιουργία ή ενημέρωση ταυτότητας εισαγωγέα", how: "Αποστέλλεται στην CBP (συνήθως μέσω του εκτελωνιστή σας) ή δημιουργείται στην πύλη ACE. Απαιτείται πριν από την πρώτη σας εισαγωγή ως Importer of Record." },
    it: { title: "Creazione o aggiornamento dell'identità di importatore", how: "Inviato alla CBP (di solito tramite il tuo spedizioniere doganale) o creato nel portale ACE. Necessario prima della tua prima importazione come Importer of Record." },
    es: { title: "Alta o actualización de la identidad de importador", how: "Se envía a la CBP (normalmente a través de tu agente de aduanas) o se crea en el portal ACE. Es necesario antes de tu primera importación como Importer of Record." },
    ja: { title: "輸入者IDの作成または更新", how: "CBPに提出する（通常は通関業者を通じて）か、ACEポータルで作成します。Importer of Record（輸入者）として初めて輸入する前に必要です。" },
    ko: { title: "수입자 정보 생성 또는 변경", how: "CBP에 제출하거나(보통 관세사를 통해) ACE 포털에서 생성합니다. Importer of Record로서 첫 수입을 하기 전에 필요합니다." },
  },
  "cbp-301": {
    de: { title: "Zollbürgschaft (Customs Bond)", how: "Bei einem von der CBP zugelassenen Bürgen gekauft, meist über Ihren Zollagenten, der sie elektronisch einreicht. Eine laufende Bürgschaft deckt die Einfuhren eines Jahres.", fee: "Keine Gebühr der CBP. Der Bürge berechnet eine Prämie; eine laufende Bürgschaft deckt mindestens 50.000 US-Dollar." },
    fr: { title: "Caution douanière (Customs Bond)", how: "Souscrite auprès d'une caution agréée par la CBP, en général par votre commissionnaire en douane, qui la dépose par voie électronique. Une caution continue couvre une année d'importations.", fee: "Aucun frais de la CBP. La caution facture une prime ; une caution continue couvre au moins 50 000 dollars." },
    el: { title: "Τελωνειακή εγγύηση (Customs Bond)", how: "Αγοράζεται από εγγυήτρια εταιρεία εγκεκριμένη από την CBP, συνήθως μέσω του εκτελωνιστή σας, ο οποίος την υποβάλλει ηλεκτρονικά. Μια διαρκής εγγύηση καλύπτει τις εισαγωγές ενός έτους.", fee: "Κανένα τέλος της CBP. Η εγγυήτρια χρεώνει ασφάλιστρο· μια διαρκής εγγύηση καλύπτει τουλάχιστον 50.000 δολάρια." },
    it: { title: "Cauzione doganale (Customs Bond)", how: "Acquistata da un fideiussore approvato dalla CBP, di solito tramite il tuo spedizioniere doganale, che la presenta per via telematica. Una cauzione continuativa copre un anno di importazioni.", fee: "Nessuna tariffa della CBP. Il fideiussore applica un premio; una cauzione continuativa copre almeno 50.000 dollari." },
    es: { title: "Fianza aduanera (Customs Bond)", how: "Se contrata con una afianzadora aprobada por la CBP, normalmente a través de tu agente de aduanas, que la presenta electrónicamente. Una fianza continua cubre un año de importaciones.", fee: "Sin tasa de la CBP. La afianzadora cobra una prima; una fianza continua cubre al menos 50.000 dólares." },
    ja: { title: "通関保証（Customs Bond）", how: "CBPが認可した保証会社から購入します。通常は通関業者を通じて手配し、通関業者が電子的に提出します。継続保証は1年間の輸入をカバーします。", fee: "CBPの手数料はありません。保証会社が保険料を請求します。継続保証の保証額は最低50,000ドルです。" },
    ko: { title: "관세 보증(Customs Bond)", how: "CBP가 승인한 보증 회사에서 가입하며, 보통 관세사를 통해 가입하면 관세사가 전자 방식으로 제출합니다. 연속 보증(continuous bond)은 1년간의 수입을 보장합니다.", fee: "CBP 수수료는 없습니다. 보증 회사가 보험료를 받으며, 연속 보증의 보증 금액은 최소 50,000달러입니다." },
  },
  "cbp-ace": {
    de: { title: "Konto im ACE-Portal für Importeure", how: "Online in ACE beantragt. Zeigt Ihre Einfuhren, Zölle und Bürgschaft." },
    fr: { title: "Compte sur le portail ACE pour les importateurs", how: "Demandé en ligne dans ACE. Permet de suivre vos importations, vos droits et votre caution." },
    el: { title: "Λογαριασμός στην πύλη ACE για εισαγωγείς", how: "Η αίτηση γίνεται ηλεκτρονικά στο ACE. Σας δείχνει τις εισαγωγές, τους δασμούς και την εγγύησή σας." },
    it: { title: "Account sul portale ACE per importatori", how: "Richiesto online in ACE. Ti mostra importazioni, dazi e cauzione." },
    es: { title: "Cuenta en el portal ACE para importadores", how: "Se solicita en línea en ACE. Te muestra tus importaciones, aranceles y fianza." },
    ja: { title: "輸入者向けACEポータルのアカウント", how: "ACEでオンライン申請します。輸入、関税、保証の状況を確認できます。" },
    ko: { title: "수입자용 ACE 포털 계정", how: "ACE에서 온라인으로 신청합니다. 수입 신고, 관세, 보증 내역을 확인할 수 있습니다." },
  },
  "cpsc-cert": {
    de: { title: "Bescheinigung der Produktsicherheit, bei der Einfuhr elektronisch übermittelt", how: "Der Importeur stellt die Bescheinigung selbst aus (ein Behördenformular gibt es nicht) und übermittelt ihre Daten nach der eFiling-Regel bei der Einfuhr an die CBP." },
    fr: { title: "Certificat de sécurité du produit, transmis par voie électronique à l'importation", how: "L'importateur établit lui-même le certificat (il n'existe pas de formulaire administratif) et, selon la règle d'eFiling, transmet ses données à la CBP lors de l'importation." },
    el: { title: "Πιστοποιητικό ασφάλειας προϊόντος, που υποβάλλεται ηλεκτρονικά κατά την εισαγωγή", how: "Ο εισαγωγέας εκδίδει ο ίδιος το πιστοποιητικό (δεν υπάρχει κρατικό έντυπο) και, σύμφωνα με τον κανόνα eFiling, υποβάλλει τα στοιχεία του στην CBP κατά την εισαγωγή." },
    it: { title: "Certificato di sicurezza del prodotto, trasmesso per via telematica all'importazione", how: "L'importatore rilascia il certificato da sé (non esiste un modulo pubblico) e, in base alla norma sull'eFiling, ne trasmette i dati alla CBP al momento dell'importazione." },
    es: { title: "Certificado de seguridad del producto, presentado electrónicamente en la importación", how: "El importador emite el certificado él mismo (no existe un formulario oficial) y, según la norma de eFiling, presenta sus datos ante la CBP en la importación." },
    ja: { title: "製品安全証明書（輸入時に電子提出）", how: "輸入者が自ら証明書を発行し（公式の様式はありません）、eFiling規則に基づき、輸入時にそのデータをCBPに提出します。" },
    ko: { title: "제품 안전 인증서(수입 시 전자 제출)", how: "수입자가 인증서를 직접 발행하며(정부 공식 양식은 없음), eFiling 규칙에 따라 수입 시 그 정보를 CBP에 제출합니다." },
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
      ja: { slug: "beikoku-shohyo-toroku", q: "米国で商標登録するには、日本企業でも米国の弁護士が必要ですか？", a: "はい。米国特許商標庁（USPTO）は、米国外に住所を有するすべての出願人に対し、米国で資格を持つ弁護士を代理人に立てることを求めています。基本料金は、商品・役務の区分ごとに350ドルです。登録後、権利者は登録から5年目と6年目の間に使用宣言書（declaration of use）を提出し、9年目と10年目の間に最初の更新を行います。各期限には追加料金を支払えば6か月の猶予期間があり、それを過ぎると登録は取り消されるか、失効したものとみなされます。" },
      ko: { slug: "miguk-sangpyo-deungnok", q: "미국 상표 등록, 한국 기업도 미국 변호사가 꼭 필요한가요?", a: "네. 미국 특허상표청(USPTO)은 미국 밖에 주소지를 둔 모든 출원인에게 미국 변호사 자격을 가진 변호사를 대리인으로 선임하도록 요구합니다. 기본 출원 수수료는 상품 또는 서비스 류(class)마다 350달러입니다. 상표가 등록되면 상표권자는 등록 후 5년차에서 6년차 사이에 사용 선언서(declaration of use)를 제출하고, 9년차에서 10년차 사이에 첫 갱신을 신청합니다. 각 기한에는 추가 수수료를 내면 6개월의 유예 기간이 주어지며, 이 기간이 지나면 등록이 취소되거나 만료된 것으로 간주됩니다." },
    },
  },
  {
    key: "food-facility", en: "fda-food-facility-registration", forms: ["fda-ffr"], t: {
      de: { slug: "fda-registrierung-lebensmittel", q: "FDA-Registrierung für Lebensmittel: Braucht mein Betrieb sie für den Export in die USA?", a: "Ja, wenn er Lebensmittel für den Verzehr in den USA herstellt, verpackt oder lagert, auch im Ausland. Restaurants und Lebensmitteleinzelhändler sind ausgenommen. Die Registrierung ist kostenlos, erfolgt online und wird in jedem geraden Jahr zwischen dem 1. Oktober und dem 31. Dezember erneuert. Ein Betrieb außerhalb der USA erhält seine Nummer erst, wenn sein US-Agent die Registrierung bestätigt hat." },
      fr: { slug: "enregistrement-fda-etablissement-alimentaire", q: "Enregistrement FDA : mon établissement alimentaire en a-t-il besoin pour exporter aux États-Unis ?", a: "Oui, s'il fabrique, emballe ou entrepose des aliments destinés à la consommation aux États-Unis, y compris à l'étranger. Les restaurants et les commerces de détail alimentaires en sont dispensés. L'enregistrement est gratuit, se fait en ligne et se renouvelle entre le 1er octobre et le 31 décembre de chaque année paire. Un établissement situé hors des États-Unis ne reçoit son numéro qu'après la confirmation de son agent américain (US agent)." },
      el: { slug: "kataxorisi-fda-trofimon", q: "Καταχώριση στην FDA: τη χρειάζεται η επιχείρηση τροφίμων μου για εξαγωγή στις ΗΠΑ;", a: "Ναι, αν παράγει, συσκευάζει ή αποθηκεύει τρόφιμα για κατανάλωση στις ΗΠΑ, ακόμη και αν βρίσκεται στο εξωτερικό. Τα εστιατόρια και τα καταστήματα λιανικής τροφίμων εξαιρούνται. Η καταχώριση είναι δωρεάν, γίνεται ηλεκτρονικά και ανανεώνεται μεταξύ 1ης Οκτωβρίου και 31ης Δεκεμβρίου κάθε ζυγού έτους. Μια εγκατάσταση εκτός ΗΠΑ λαμβάνει τον αριθμό της μόνο αφού επιβεβαιώσει την καταχώριση ο αντιπρόσωπός της στις ΗΠΑ (US agent)." },
      it: { slug: "registrazione-fda-stabilimento-alimentare", q: "Registrazione FDA: serve al mio stabilimento alimentare per esportare negli Stati Uniti?", a: "Sì, se produce, confeziona o conserva alimenti destinati al consumo negli Stati Uniti, anche se si trova all'estero. Ristoranti e negozi di alimentari al dettaglio sono esclusi. La registrazione è gratuita, si fa online e si rinnova tra il 1° ottobre e il 31 dicembre di ogni anno pari. Uno stabilimento fuori dagli Stati Uniti riceve il proprio numero solo dopo la conferma del suo agente statunitense (US agent)." },
      es: { slug: "registro-fda-instalacion-de-alimentos", q: "Registro ante la FDA: ¿lo necesita mi instalación de alimentos para exportar a Estados Unidos?", a: "Sí, si fabrica, envasa o almacena alimentos para consumo en Estados Unidos, aunque esté en el extranjero. Los restaurantes y las tiendas de alimentación al por menor están exentos. El registro es gratuito, se hace en línea y se renueva entre el 1 de octubre y el 31 de diciembre de cada año par. Una instalación fuera de Estados Unidos solo recibe su número cuando su agente en EE. UU. (US agent) confirma el registro." },
      ja: { slug: "fda-shokuhin-shisetsu-toroku", q: "米国へ食品を輸出するには、FDAの食品施設登録が必要ですか？", a: "はい。米国で消費される食品を製造、包装または保管する施設は、海外にあっても登録が必要です。レストランと食品小売店は免除されます。登録は無料でオンラインで行い、偶数年ごとに10月1日から12月31日の間に更新します。米国外の施設は、米国代理人（US agent）が登録を確認して初めて登録番号を受け取れます。" },
      ko: { slug: "fda-sikpum-siseol-deungnok", q: "미국에 식품을 수출하려면 FDA 식품 시설 등록이 필요한가요?", a: "네, 미국에서 소비될 식품을 제조, 포장 또는 보관하는 시설이라면 해외에 있더라도 등록해야 합니다. 식당과 소매 식품점은 면제됩니다. 등록은 무료이며 온라인으로 하고, 짝수 해마다 10월 1일부터 12월 31일 사이에 갱신합니다. 미국 밖에 있는 시설은 미국 대리인(US agent)이 등록을 확인해야 등록번호를 받습니다." },
    },
  },
  {
    key: "prior-notice", en: "fda-prior-notice-for-food-imports", forms: ["fda-prior-notice", "fda-ffr", "cbp-5106"], t: {
      de: { slug: "fda-prior-notice-lebensmittel", q: "Brauchen Lebensmittelsendungen in die USA eine FDA Prior Notice?", a: "Ja. Jede Lebensmittelsendung muss vor ihrer Ankunft angemeldet werden: mindestens 2 Stunden vorher auf der Straße, 4 Stunden per Bahn oder Luftfracht und 8 Stunden auf dem Seeweg, bei internationaler Post vor dem Versand. Jeder, der die Angaben hat, kann die Anmeldung über das System der FDA oder das ABI des Zollagenten einreichen. Lebensmittel ohne ordnungsgemäße Anmeldung können abgewiesen und im Hafen festgehalten werden, Lebensmittel aus einem nicht registrierten ausländischen Betrieb bis zu dessen Registrierung." },
      fr: { slug: "prior-notice-fda-denrees-alimentaires", q: "Les envois de denrées alimentaires vers les États-Unis nécessitent-ils une Prior Notice de la FDA ?", a: "Oui. Chaque envoi de denrées doit être notifié avant son arrivée : au moins 2 heures à l'avance par la route, 4 heures par le rail ou l'avion et 8 heures par la mer, et avant l'expédition pour le courrier international. Toute personne disposant des informations peut la déposer, par le système de la FDA ou par l'ABI du commissionnaire en douane. Les denrées sans notification en règle peuvent être refusées et retenues au port, et celles d'un établissement étranger non enregistré retenues jusqu'à son enregistrement." },
      el: { slug: "fda-prior-notice-trofima", q: "Χρειάζονται οι αποστολές τροφίμων στις ΗΠΑ Prior Notice της FDA;", a: "Ναι. Κάθε αποστολή τροφίμων πρέπει να δηλωθεί πριν φτάσει: τουλάχιστον 2 ώρες νωρίτερα οδικώς, 4 ώρες σιδηροδρομικώς ή αεροπορικώς και 8 ώρες δια θαλάσσης, ενώ για το διεθνές ταχυδρομείο πριν από την αποστολή. Μπορεί να την υποβάλει όποιος έχει τα στοιχεία, μέσω του συστήματος της FDA ή του ABI του εκτελωνιστή. Τρόφιμα χωρίς σωστή ειδοποίηση μπορεί να απορριφθούν και να κρατηθούν στο λιμάνι, και τρόφιμα από μη καταχωρισμένη εγκατάσταση του εξωτερικού μπορεί να κρατηθούν μέχρι να καταχωριστεί." },
      it: { slug: "prior-notice-fda-alimenti", q: "Le spedizioni di alimenti verso gli Stati Uniti richiedono la Prior Notice della FDA?", a: "Sì. Ogni spedizione di alimenti va notificata prima dell'arrivo: almeno 2 ore prima su strada, 4 ore su rotaia o per via aerea e 8 ore via mare, e prima dell'invio per la posta internazionale. Può presentarla chiunque disponga delle informazioni, tramite il sistema della FDA o l'ABI dello spedizioniere doganale. Gli alimenti senza notifica regolare possono essere respinti e trattenuti al porto, e quelli di uno stabilimento estero non registrato fino alla sua registrazione." },
      es: { slug: "aviso-previo-fda-alimentos", q: "¿Los envíos de alimentos a Estados Unidos necesitan el aviso previo (Prior Notice) de la FDA?", a: "Sí. Cada envío de alimentos debe notificarse antes de su llegada: al menos 2 horas antes por carretera, 4 horas por ferrocarril o avión y 8 horas por mar, y antes del envío en el caso del correo internacional. Puede presentarlo cualquiera que tenga la información, a través del sistema de la FDA o del ABI del agente de aduanas. Los alimentos sin el aviso correcto pueden ser rechazados y retenidos en el puerto, y los de una instalación extranjera no registrada, retenidos hasta que se registre." },
      ja: { slug: "fda-jizen-tsuchi-shokuhin", q: "米国へ食品を輸出するとき、FDAの事前通知（Prior Notice）は必要ですか？", a: "はい。輸入される食品の貨物はすべて、到着前に事前通知が必要です。陸路は少なくとも2時間前、鉄道または航空は4時間前、海路は8時間前まで、国際郵便の場合は発送前に通知します。必要な情報を持つ人であれば誰でも、米国食品医薬品局（FDA）のシステムまたは通関業者のABIを通じて提出できます。適切な通知のない食品は輸入を拒否されて港で留め置かれることがあり、登録していない海外施設の食品は、その施設が登録するまで留め置かれることがあります。" },
      ko: { slug: "fda-sajeon-tongji-sikpum", q: "미국으로 식품을 보낼 때 FDA 사전 통지(Prior Notice)를 해야 하나요?", a: "네. 모든 수입 식품 화물은 도착 전에 사전 통지를 해야 합니다. 육로는 최소 2시간 전, 철도나 항공은 최소 4시간 전, 해상은 최소 8시간 전까지이며, 국제우편은 발송 전에 통지해야 합니다. 필요한 정보를 가진 사람이라면 누구나 FDA 시스템이나 관세사의 ABI를 통해 제출할 수 있습니다. 제대로 통지하지 않은 식품은 입항이 거부되어 항구에 억류될 수 있고, 등록하지 않은 해외 시설의 식품은 그 시설이 등록할 때까지 억류될 수 있습니다." },
    },
  },
  {
    key: "cosmetics", en: "register-cosmetics-with-the-fda", forms: ["fda-5066", "fda-5067"], t: {
      de: { slug: "kosmetik-fda-registrierung", q: "Kosmetik in den USA verkaufen: Muss ich sie bei der FDA registrieren?", a: "Nach dem MoCRA registriert der Betrieb, der die Kosmetik herstellt oder verarbeitet, seine Anlage (Formular FDA 5066, alle zwei Jahre), und die Marke auf dem Etikett listet jedes Produkt (Formular FDA 5067, jährlich aktualisiert). Beides ist kostenlos und wird online in Cosmetics Direct eingereicht." },
      fr: { slug: "cosmetiques-enregistrement-fda", q: "Vendre des cosmétiques aux États-Unis : faut-il les enregistrer auprès de la FDA ?", a: "En vertu du MoCRA, l'établissement qui fabrique ou transforme les cosmétiques s'enregistre (formulaire FDA 5066, tous les deux ans), et la marque figurant sur l'étiquette déclare chaque produit (formulaire FDA 5067, mis à jour chaque année). Les deux démarches sont gratuites et se font en ligne dans Cosmetics Direct." },
      el: { slug: "kallyntika-kataxorisi-fda", q: "Πώληση καλλυντικών στις ΗΠΑ: πρέπει να καταχωριστούν στην FDA;", a: "Σύμφωνα με τον νόμο MoCRA, η εγκατάσταση που παράγει ή επεξεργάζεται τα καλλυντικά καταχωρίζεται (έντυπο FDA 5066, κάθε δύο χρόνια) και η μάρκα που αναγράφεται στην ετικέτα δηλώνει κάθε προϊόν (έντυπο FDA 5067, με ετήσια ενημέρωση). Και τα δύο είναι δωρεάν και υποβάλλονται ηλεκτρονικά στο Cosmetics Direct." },
      it: { slug: "cosmetici-registrazione-fda", q: "Vendere cosmetici negli Stati Uniti: bisogna registrarli presso la FDA?", a: "In base al MoCRA, lo stabilimento che produce o lavora i cosmetici si registra (modulo FDA 5066, ogni due anni) e il marchio indicato in etichetta elenca ogni prodotto (modulo FDA 5067, aggiornato ogni anno). Entrambi gli adempimenti sono gratuiti e si presentano online in Cosmetics Direct." },
      es: { slug: "cosmeticos-registro-fda", q: "Vender cosméticos en Estados Unidos: ¿hay que registrarlos ante la FDA?", a: "Según la MoCRA, la instalación que fabrica o procesa los cosméticos se registra (formulario FDA 5066, cada dos años) y la marca que figura en la etiqueta declara cada producto (formulario FDA 5067, actualizado cada año). Ambos trámites son gratuitos y se presentan en línea en Cosmetics Direct." },
      ja: { slug: "fda-keshohin-toroku", q: "米国で化粧品を販売するには、FDAへの登録が必要ですか？", a: "MoCRAに基づき、化粧品を製造または加工する施設が登録を行い（Form FDA 5066、2年ごと）、ラベルに記載されたブランドが製品ごとにリスティングを届け出ます（Form FDA 5067、毎年更新）。どちらも無料で、Cosmetics Directでオンライン提出します。" },
      ko: { slug: "hwajangpum-fda-deungnok", q: "미국에서 화장품을 판매하려면 FDA 등록을 해야 하나요?", a: "MoCRA에 따라 화장품을 제조하거나 가공하는 시설은 시설 등록을 하고(Form FDA 5066, 2년마다), 라벨에 표시된 브랜드는 제품마다 제품 리스팅을 합니다(Form FDA 5067, 매년 업데이트). 두 절차 모두 무료이며 Cosmetics Direct에서 온라인으로 제출합니다." },
    },
  },
  {
    key: "ein", en: "get-an-ein-without-an-ssn", forms: ["irs-ss4"], t: {
      de: { slug: "ein-ohne-ssn-beantragen", q: "Wie bekomme ich eine EIN ohne SSN oder ITIN?", a: "Mit Formular SS-4 per Fax oder Post oder über die internationale Telefonnummer der IRS; online geht es nur mit SSN oder ITIN. In Zeile 7b trägt ein Verantwortlicher ohne beides „Foreign“ ein. Per Fax dauert es etwa 4 Werktage, per Post etwa 4 bis 5 Wochen. Die IRS verlangt keine Gebühr; Websites, die für eine EIN Geld nehmen, sind Wiederverkäufer." },
      fr: { slug: "obtenir-un-ein-sans-ssn", q: "Comment obtenir un EIN sans SSN ni ITIN ?", a: "En envoyant le formulaire SS-4 par fax ou par courrier, ou en appelant la ligne internationale de l'IRS ; la demande en ligne exige un SSN ou un ITIN. À la ligne 7b, un responsable qui n'a ni l'un ni l'autre inscrit « Foreign ». Par fax, comptez environ 4 jours ouvrés, par courrier environ 4 à 5 semaines. L'IRS ne facture rien ; les sites qui font payer un EIN sont des revendeurs." },
      el: { slug: "ein-choris-ssn", q: "Πώς παίρνω EIN χωρίς SSN ή ITIN;", a: "Στέλνοντας το έντυπο SS-4 με φαξ ή ταχυδρομικώς ή καλώντας τη διεθνή γραμμή της IRS· η ηλεκτρονική αίτηση απαιτεί SSN ή ITIN. Στη γραμμή 7b, ο υπεύθυνος που δεν έχει κανένα από τα δύο γράφει «Foreign». Με φαξ χρειάζονται περίπου 4 εργάσιμες ημέρες, ταχυδρομικώς περίπου 4 έως 5 εβδομάδες. Η IRS δεν χρεώνει τίποτα· οι ιστότοποι που χρεώνουν για EIN είναι μεταπωλητές." },
      it: { slug: "ottenere-ein-senza-ssn", q: "Come ottenere un EIN senza SSN né ITIN?", a: "Inviando il modulo SS-4 via fax o per posta, oppure chiamando la linea internazionale dell'IRS; la richiesta online richiede un SSN o un ITIN. Alla riga 7b, un responsabile che non ha né l'uno né l'altro scrive «Foreign». Via fax servono circa 4 giorni lavorativi, per posta circa 4-5 settimane. L'IRS non chiede nulla; i siti che fanno pagare un EIN sono rivenditori." },
      es: { slug: "obtener-ein-sin-ssn", q: "¿Cómo obtengo un EIN sin SSN ni ITIN?", a: "Enviando el formulario SS-4 por fax o por correo, o llamando a la línea internacional del IRS; la solicitud en línea exige un SSN o un ITIN. En la línea 7b, el responsable que no tiene ninguno de los dos escribe «Foreign». Por fax tarda unos 4 días hábiles y por correo unas 4 a 5 semanas. El IRS no cobra nada; los sitios que cobran por un EIN son revendedores." },
      ja: { slug: "ein-ssn-nashi", q: "SSNもITINもない場合、EINはどうやって取得しますか？", a: "Form SS-4をファクスまたは郵送で提出するか、米国内国歳入庁（IRS）の国際電話窓口に電話します。オンライン申請にはSSNまたはITINが必要です。どちらも持たない責任者は、7b欄に「Foreign」と記入します。ファクスでは約4営業日、郵送では約4～5週間かかります。IRSは料金を請求しません。EINの取得に料金を請求するサイトは代行業者です。" },
      ko: { slug: "ein-ssn-eopsi", q: "SSN이나 ITIN 없이 EIN은 어떻게 발급받나요?", a: "Form SS-4를 팩스나 우편으로 보내거나 미국 국세청(IRS) 국제 전화 상담 번호로 전화하면 됩니다. 온라인 신청에는 SSN 또는 ITIN이 필요합니다. 책임자(responsible party)에게 둘 다 없다면 7b란에 \"Foreign\"이라고 적습니다. 팩스로는 영업일 기준 약 4일, 우편으로는 약 4주에서 5주가 걸립니다. IRS는 수수료를 받지 않으며, EIN 발급에 돈을 받는 사이트는 중개업체입니다." },
    },
  },
  {
    key: "form-5472", en: "form-5472-foreign-owned-llc", forms: ["irs-5472", "irs-ss4"], t: {
      de: { slug: "formular-5472-us-llc", q: "Muss eine US-LLC mit ausländischem Alleingesellschafter Formular 5472 einreichen?", a: "Ja, jedes Jahr, als Anlage zu einem Pro-forma-Formular 1120 bis zur Frist der Steuererklärung. Für eine steuerlich transparente LLC (disregarded entity) ist keine elektronische Einreichung möglich, und die Strafe bei Nichteinreichung beginnt bei 25.000 US-Dollar." },
      fr: { slug: "formulaire-5472-llc-americaine", q: "Une LLC américaine détenue par un associé unique étranger doit-elle déposer le formulaire 5472 ?", a: "Oui, chaque année, joint à un formulaire 1120 pro forma avant la date limite de la déclaration fiscale. Il ne peut pas être déposé par voie électronique pour une entité transparente (disregarded entity), et la pénalité en cas de défaut de dépôt commence à 25 000 dollars." },
      el: { slug: "entypo-5472-llc", q: "Πρέπει μια αμερικανική LLC με μοναδικό αλλοδαπό μέλος να υποβάλλει το έντυπο 5472;", a: "Ναι, κάθε χρόνο, συνημμένο σε ένα pro forma έντυπο 1120 έως την προθεσμία της φορολογικής δήλωσης. Για φορολογικά διαφανή οντότητα (disregarded entity) δεν μπορεί να υποβληθεί ηλεκτρονικά, και το πρόστιμο για τη μη υποβολή ξεκινά από 25.000 δολάρια." },
      it: { slug: "modulo-5472-llc-americana", q: "Una LLC americana con un unico socio straniero deve presentare il modulo 5472?", a: "Sì, ogni anno, allegato a un modulo 1120 pro forma entro la scadenza della dichiarazione dei redditi. Per un'entità fiscalmente trasparente (disregarded entity) non si può presentare per via telematica, e la sanzione per la mancata presentazione parte da 25.000 dollari." },
      es: { slug: "formulario-5472-llc-estadounidense", q: "¿Una LLC estadounidense con un único socio extranjero debe presentar el formulario 5472?", a: "Sí, cada año, adjunto a un formulario 1120 pro forma antes de la fecha límite de la declaración de impuestos. No puede presentarse electrónicamente en el caso de una entidad no considerada (disregarded entity), y la multa por no presentarlo empieza en 25.000 dólares." },
      ja: { slug: "form-5472-gaishi-llc", q: "外国人が単独で所有する米国LLCは、Form 5472を提出する必要がありますか？", a: "はい、毎年必要です。税務申告の期限までに、形式上のForm 1120（pro forma）に添付して提出します。disregarded entity（税務上、所有者と一体とみなされる事業体）の場合は電子申告ができません。未提出の場合の罰金は25,000ドルからです。" },
      ko: { slug: "form-5472-llc", q: "외국인 1인 소유 미국 LLC도 Form 5472를 제출해야 하나요?", a: "네, 매년 제출해야 하며 세금 신고 기한까지 형식상의 Form 1120(pro forma)에 첨부합니다. disregarded entity(세법상 별도 실체로 보지 않는 법인)는 전자 제출을 할 수 없으며, 미제출 시 벌금은 25,000달러부터 시작합니다." },
    },
  },
  {
    key: "boir", en: "do-i-need-to-file-a-boir", forms: ["fincen-boir"], t: {
      de: { slug: "boir-meldung-fincen", q: "Muss mein Unternehmen einen BOIR-Bericht an FinCEN einreichen?", a: "Nur wenn es außerhalb der USA gegründet und in einem US-Bundesstaat für die Geschäftstätigkeit registriert ist. Seit März 2025 sind in den USA gegründete Unternehmen befreit. Der Bericht ist kostenlos, wird online eingereicht und ist 30 Tage nach Wirksamwerden der Registrierung im Bundesstaat fällig." },
      fr: { slug: "declaration-boir-fincen", q: "Mon entreprise doit-elle déposer une déclaration BOIR auprès du FinCEN ?", a: "Seulement si elle a été constituée hors des États-Unis et enregistrée pour exercer une activité dans un État américain. Depuis mars 2025, les sociétés constituées aux États-Unis en sont dispensées. La déclaration est gratuite, se fait en ligne et doit être déposée dans les 30 jours suivant la prise d'effet de l'enregistrement dans l'État." },
      el: { slug: "anafora-boir-fincen", q: "Πρέπει η επιχείρησή μου να υποβάλει αναφορά BOIR στο FinCEN;", a: "Μόνο αν ιδρύθηκε εκτός ΗΠΑ και είναι καταχωρισμένη για να δραστηριοποιείται σε μια πολιτεία των ΗΠΑ. Από τον Μάρτιο του 2025 οι εταιρείες που ιδρύθηκαν στις ΗΠΑ εξαιρούνται. Η αναφορά είναι δωρεάν, υποβάλλεται ηλεκτρονικά και οφείλεται εντός 30 ημερών από την έναρξη ισχύος της καταχώρισης στην πολιτεία." },
      it: { slug: "dichiarazione-boir-fincen", q: "La mia impresa deve presentare la dichiarazione BOIR al FinCEN?", a: "Solo se è stata costituita fuori dagli Stati Uniti e registrata per operare in uno Stato americano. Da marzo 2025 le società costituite negli Stati Uniti sono esentate. La dichiarazione è gratuita, si presenta online ed è dovuta entro 30 giorni dall'efficacia della registrazione nello Stato." },
      es: { slug: "informe-boir-fincen", q: "¿Mi empresa debe presentar el informe BOIR ante FinCEN?", a: "Solo si se constituyó fuera de Estados Unidos y está registrada para operar en un estado del país. Desde marzo de 2025, las empresas constituidas en Estados Unidos están exentas. El informe es gratuito, se presenta en línea y vence 30 días después de que el registro en el estado entre en vigor." },
      ja: { slug: "fincen-boir-hokoku", q: "当社はFinCENにBOIR（実質的支配者情報の報告）を提出する必要がありますか？", a: "米国外で設立され、米国の州で事業登録をしている企業だけが対象です。2025年3月以降、米国で設立された企業は免除されています。報告は無料でオンラインで提出し、期限は州での登録が発効してから30日以内です。" },
      ko: { slug: "fincen-boir-bogo", q: "우리 회사도 FinCEN에 BOIR(실소유자 보고서)를 제출해야 하나요?", a: "미국 밖에서 설립되어 미국의 한 주에 사업 등록을 한 회사만 해당됩니다. 2025년 3월부터 미국에서 설립된 회사는 면제됩니다. 보고는 무료이며 온라인으로 하고, 주 등록의 효력이 발생한 날로부터 30일 이내에 제출해야 합니다." },
    },
  },
  {
    key: "importer", en: "become-an-importer-of-record", forms: ["irs-ss4", "cbp-5106", "cbp-301", "cbp-ace"], t: {
      de: { slug: "importer-of-record-usa", q: "Wie werde ich Importer of Record in den USA?", a: "Beantragen Sie eine EIN, legen Sie mit CBP-Formular 5106 Ihre Importeursidentität an (meist über Ihren Zollagenten), kaufen Sie bei einem von der CBP zugelassenen Bürgen eine Zollbürgschaft (CBP-Formular 301) und eröffnen Sie ein Konto im ACE-Portal, in dem Sie Ihre Einfuhren, Zölle und Bürgschaft sehen." },
      fr: { slug: "importer-of-record-etats-unis", q: "Comment devenir importateur officiel (Importer of Record) aux États-Unis ?", a: "Obtenez un EIN, créez votre identité d'importateur avec le formulaire CBP 5106 (en général par votre commissionnaire en douane), souscrivez une caution douanière (formulaire CBP 301) auprès d'une caution agréée par la CBP et ouvrez un compte sur le portail ACE pour suivre vos importations, vos droits et votre caution." },
      el: { slug: "importer-of-record-ipa", q: "Πώς γίνομαι Importer of Record στις ΗΠΑ;", a: "Αποκτήστε EIN, δημιουργήστε την ταυτότητα εισαγωγέα με το έντυπο CBP 5106 (συνήθως μέσω του εκτελωνιστή σας), αγοράστε τελωνειακή εγγύηση (έντυπο CBP 301) από εγγυήτρια εταιρεία εγκεκριμένη από την CBP και ανοίξτε λογαριασμό στην πύλη ACE για να βλέπετε τις εισαγωγές, τους δασμούς και την εγγύησή σας." },
      it: { slug: "importer-of-record-stati-uniti", q: "Come si diventa Importer of Record negli Stati Uniti?", a: "Ottieni un EIN, crea la tua identità di importatore con il modulo CBP 5106 (di solito tramite il tuo spedizioniere doganale), acquista una cauzione doganale (modulo CBP 301) da un fideiussore approvato dalla CBP e apri un account sul portale ACE per vedere importazioni, dazi e cauzione." },
      es: { slug: "importer-of-record-estados-unidos", q: "¿Cómo me convierto en Importer of Record en Estados Unidos?", a: "Obtén un EIN, crea tu identidad de importador con el formulario CBP 5106 (normalmente a través de tu agente de aduanas), contrata una fianza aduanera (formulario CBP 301) con una afianzadora aprobada por la CBP y abre una cuenta en el portal ACE para ver tus importaciones, aranceles y fianza." },
      ja: { slug: "importer-of-record-beikoku", q: "米国でImporter of Record（輸入者）になるには、どうすればよいですか？", a: "EINを取得し、CBP Form 5106で輸入者IDを作成し（通常は通関業者を通じて）、米国税関・国境警備局（CBP）が認可した保証会社から通関保証（CBP Form 301）を購入します。そのうえでACEポータルのアカウントを開設すれば、輸入、関税、保証の状況を確認できます。" },
      ko: { slug: "importer-of-record-miguk", q: "미국에서 수입자(Importer of Record)가 되려면 어떻게 해야 하나요?", a: "EIN을 발급받고, CBP Form 5106으로 수입자 정보를 생성하고(보통 관세사를 통해), 미국 관세국경보호청(CBP)이 승인한 보증 회사에서 관세 보증(customs bond, CBP Form 301)에 가입한 뒤, ACE 포털 계정을 열어 수입 신고, 관세, 보증 내역을 확인합니다." },
    },
  },
  {
    key: "conformity", en: "certificate-of-conformity-for-imports", forms: ["cpsc-cert", "cbp-5106"], t: {
      de: { slug: "konformitaetsbescheinigung-usa-import", q: "Brauchen Konsumgüter für den Import in die USA eine Konformitätsbescheinigung?", a: "Ja, wenn sie unter Vorschriften der CPSC fallen. Der Importeur stellt die Bescheinigung selbst aus; ein Behördenformular gibt es nicht. Nach der eFiling-Regel werden die Daten der Bescheinigung bei der Einfuhr an die CBP übermittelt." },
      fr: { slug: "certificat-de-conformite-importation-etats-unis", q: "Les produits de consommation importés aux États-Unis ont-ils besoin d'un certificat de conformité ?", a: "Oui, s'ils relèvent des règles de la CPSC. L'importateur établit lui-même le certificat ; il n'existe pas de formulaire administratif. Selon la règle d'eFiling, les données du certificat sont transmises à la CBP lors de l'importation." },
      el: { slug: "pistopoiitiko-symmorfosis-eisagogi-ipa", q: "Χρειάζονται τα καταναλωτικά προϊόντα πιστοποιητικό συμμόρφωσης για εισαγωγή στις ΗΠΑ;", a: "Ναι, όταν υπάγονται σε κανόνες της CPSC. Ο εισαγωγέας εκδίδει ο ίδιος το πιστοποιητικό· δεν υπάρχει κρατικό έντυπο. Σύμφωνα με τον κανόνα eFiling, τα στοιχεία του πιστοποιητικού υποβάλλονται στην CBP κατά την εισαγωγή." },
      it: { slug: "certificato-di-conformita-importazione-usa", q: "I prodotti di consumo importati negli Stati Uniti hanno bisogno di un certificato di conformità?", a: "Sì, se rientrano nelle norme della CPSC. L'importatore rilascia il certificato da sé; non esiste un modulo pubblico. In base alla norma sull'eFiling, i dati del certificato vengono trasmessi alla CBP al momento dell'importazione." },
      es: { slug: "certificado-de-conformidad-importacion-eeuu", q: "¿Los productos de consumo importados a Estados Unidos necesitan un certificado de conformidad?", a: "Sí, si están sujetos a normas de la CPSC. El importador emite el certificado él mismo; no existe un formulario oficial. Según la norma de eFiling, los datos del certificado se presentan ante la CBP en el momento de la importación." },
      ja: { slug: "beikoku-yunyu-tekigo-shomeisho", q: "米国に輸入する消費者製品には、適合証明書が必要ですか？", a: "はい、米国消費者製品安全委員会（CPSC）の規則の対象となる製品であれば必要です。証明書は輸入者が自ら発行し、公式の様式はありません。eFiling規則に基づき、証明書のデータは輸入時にCBPへ提出します。" },
      ko: { slug: "sobija-jepum-jeokhapseong-injeungseo", q: "미국에 수입하는 소비자 제품도 적합성 인증서가 필요한가요?", a: "네, 미국 소비자제품안전위원회(CPSC) 규정의 적용을 받는 제품이라면 필요합니다. 인증서는 수입자가 직접 발행하며, 정부 양식은 없습니다. eFiling 규칙에 따라 인증서 정보는 수입 통관 시 미국 관세국경보호청(CBP)에 제출합니다." },
    },
  },
  {
    key: "de-minimis", en: "de-minimis-800-exemption-status", forms: ["cbp-5106", "cbp-301", "cbp-ace"], t: {
      de: { slug: "de-minimis-800-dollar-usa", q: "Gilt die 800-Dollar-Befreiung (de minimis) für Sendungen in die USA noch?", a: "Nein. Die zollfreie De-minimis-Regel endete für Waren aus China und Hongkong am 2. Mai 2025 und für alle Länder am 29. August 2025. Die CBP hat sie am 24. Juni 2026 in ihren Vorschriften auf unbestimmte Zeit ausgesetzt; Sendungen mit geringem Wert werden jetzt formlos oder förmlich verzollt und zahlen Zoll. Gesetzlich endet die Befreiung am 1. Juli 2027 endgültig." },
      fr: { slug: "franchise-de-minimis-800-dollars", q: "La franchise de 800 dollars (de minimis) s'applique-t-elle encore aux envois vers les États-Unis ?", a: "Non. La franchise de droits de minimis a pris fin pour les marchandises de Chine et de Hong Kong le 2 mai 2025, et pour tous les pays le 29 août 2025. La CBP l'a suspendue pour une durée indéterminée dans sa réglementation le 24 juin 2026 : les envois de faible valeur passent désormais par un dédouanement simplifié ou formel et paient des droits. Selon la loi, la franchise prend fin définitivement le 1er juillet 2027." },
      el: { slug: "de-minimis-800-dolaria", q: "Ισχύει ακόμη η απαλλαγή των 800 δολαρίων (de minimis) για αποστολές στις ΗΠΑ;", a: "Όχι. Η αδασμολόγητη απαλλαγή de minimis έληξε για εμπορεύματα από την Κίνα και το Χονγκ Κονγκ στις 2 Μαΐου 2025 και για όλες τις χώρες στις 29 Αυγούστου 2025. Η CBP την ανέστειλε επ' αόριστον στους κανονισμούς της στις 24 Ιουνίου 2026, οπότε οι αποστολές χαμηλής αξίας εκτελωνίζονται πλέον με απλοποιημένη ή τυπική διασάφηση και πληρώνουν δασμό. Βάσει νόμου, η απαλλαγή καταργείται οριστικά την 1η Ιουλίου 2027." },
      it: { slug: "esenzione-de-minimis-800-dollari", q: "L'esenzione da 800 dollari (de minimis) vale ancora per le spedizioni verso gli Stati Uniti?", a: "No. L'esenzione daziaria de minimis è terminata per le merci provenienti da Cina e Hong Kong il 2 maggio 2025 e per tutti i Paesi il 29 agosto 2025. La CBP l'ha sospesa a tempo indeterminato nei suoi regolamenti il 24 giugno 2026, quindi le spedizioni di basso valore passano ora per uno sdoganamento semplificato o ordinario e pagano i dazi. Per legge l'esenzione termina definitivamente il 1° luglio 2027." },
      es: { slug: "exencion-de-minimis-800-dolares", q: "¿Sigue vigente la exención de 800 dólares (de minimis) para envíos a Estados Unidos?", a: "No. La exención de aranceles de minimis terminó para las mercancías de China y Hong Kong el 2 de mayo de 2025 y para todos los países el 29 de agosto de 2025. La CBP la suspendió indefinidamente en su normativa el 24 de junio de 2026, así que los envíos de bajo valor pasan ahora por despacho informal o formal y pagan aranceles. Por ley, la exención termina definitivamente el 1 de julio de 2027." },
      ja: { slug: "de-minimis-800-doru-menzei", q: "米国向けの800ドル少額免税（de minimis）は、今も使えますか？", a: "いいえ。de minimisによる関税免除は、中国と香港からの商品については2025年5月2日に、すべての国からの商品については2025年8月29日に終了しました。米国税関・国境警備局（CBP）は2026年6月24日に規則でこの免除を無期限に停止したため、少額貨物は現在、略式通関（informal entry）または正式通関（formal entry）を経て関税を支払います。法律により、この免除は2027年7月1日に恒久的に廃止されます。" },
      ko: { slug: "de-minimis-800-dalleo-myeonse", q: "미국 800달러 소액 면세(de minimis), 지금도 적용되나요?", a: "아니요. 소액 무관세(de minimis) 혜택은 중국과 홍콩산 상품에 대해 2025년 5월 2일에, 모든 국가에 대해 2025년 8월 29일에 종료되었습니다. 미국 관세국경보호청(CBP)은 2026년 6월 24일 규정을 통해 이를 무기한 중단했으며, 이에 따라 저가 화물도 이제 간이 통관 또는 정식 통관을 거쳐 관세를 냅니다. 법에 따라 이 면세 제도는 2027년 7월 1일에 영구 폐지됩니다." },
    },
  },
];

export const worldHub = (l: WL) => `/guides/${l}/`;
export const worldPath = (l: WL, slug: string) => `/guides/${l}/${slug}.html`;
/** The language versions of an English answer, for the alternates on its English and Chinese pages. */
export const worldOf = (enSlug: string) => WORLD_TOPICS.find(x => x.en === enSlug);

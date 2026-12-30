// Is a line in the language it was asked in, and does it speak to the reader as the rest of the site does? (ui_i18n.ts, acceptable.)
// On 2026-12-28, of the 227,687 lines the site shows in 33 languages, 733 were in another one: Denmark read half the terms in German and 69 lines
// in Russian, Sweden a visa's name in Spanish, the Netherlands the filing authorization in Polish, Swahili had Vietnamese in it, and Bengali 61
// sentences still in English. The model had been asked for each language by name; now and then it drifts to another in the middle of a batch.
// A line that isn't in its language is refused, so the page shows the English until the line is made again. Pure, like ui_i18n.ts.

/** The small words of the languages written in the Latin alphabet, and the nouns this site uses most. A word two of them share is in both lists,
 *  and says nothing between those two. Polish isn't one of ours: the model strayed into it. */
const WORDS: Record<string, string> = {
  da: "og er af at det et til som på med ikke den der din dit dine vi har fra om kan skal eller når hvad hver også efter ved jeres bliver uden kun mellem hvor deres blev være en de i for ind før tilladelse registrering ansøgning virksomhed licens anmeldelse per alle à",
  nb: "og er av å det et til som på med ikke den der din ditt dine vi har fra om kan skal eller når hva hver også etter ved deres blir uten bare mellom hvor ble være en de i for inn før dem deretter tillatelse registrering søknad virksomhet lisens melding per alle à",
  sv: "och är av att det ett till som på med inte för den där din ditt dina vi har från om kan ska eller när vad varje också efter vid era blir utan bara mellan var deras blev vara en de i innan dem samt tillstånd registrering ansökan företag licens anmälan per alla à",
  nl: "en is van de het een dat die op te voor met niet aan door of uw je zijn wordt worden bij naar om als dan tot uit over kan geen er we elke alle deze dit ook nog in per ik zat goed vergunning registratie aanvraag bedrijf licentie melding à",
  de: "und ist der die das ein eine einen einer eines den dem des zu von mit für nicht auf oder ihr ihre ihrer ihren sie wir werden wird sind aus bei nach als bis kann kein keine jede jeder jedes alle diese dieser wenn im zur zum beim über durch vor in an es ich uns was per genehmigung registrierung lizenz erlaubnis zulassung anmeldung antrag unternehmen mitteilung gründung eintragung",
  fr: "et est le la les un une des de du au aux en pour pas sur dans ou votre vos vous nous sont avec plus qui que ne son sa ses ce cette chaque quand il elle leur où par je à autorisation licence demande déclaration immatriculation entreprise permis enregistrement",
  es: "y es el la los las una un de del al en para no con por o su sus tu tus que se lo más cada cuando son está este esta como si ya sin a le les da di primero permiso licencia registro solicitud autorización empresa negocio aviso",
  pt: "e é o a os as um uma de do da dos das em no na para não com por ou seu sua seus suas que se mais cada quando são está este esta como você ao sem alvará licença registro pedido autorização empresa",
  it: "e è il lo la i gli le un una di del della dei delle in nel nella per non con da dal o tuo tua tuoi che si più ogni quando sono questo questa come al alla senza ho a permesso licenza registrazione domanda autorizzazione impresa attività",
  fi: "ja on ei se että tai kun joka jos myös sekä ovat voi mukaan kanssa ennen jälkeen kaikki tämä sinun sen niiden ole jotka lupa rekisteröinti hakemus yritys lisenssi ilmoitus",
  tr: "ve bir bu için ile her daha olarak sonra önce veya değil gibi kadar siz sizin biz var yok en da de o ne mi son ay zaman ya e a ruhsatı kaydı başvurusu izni belgesi işletme",
  id: "dan yang di ke dari untuk dengan ini itu tidak atau pada anda kami adalah akan dalam setiap semua oleh jika bisa sebelum setelah per izin pendaftaran pengajuan permohonan lisensi usaha",
  vi: "và của là các cho không có một được trong với để này khi bạn từ hoặc đến những sẽ tại theo mỗi trên giấy phép đăng ký đơn lo con a ta",
  fil: "ang ng mga sa na at ay para kung o hindi ito mo iyong ka namin may isang bawat lahat nang kapag ko ba po ako siya si ni kay pa rin din daga lisensya aplikasyon sertipiko rehistrasyon permit pahintulot negosyo",
  ha: "da na ta a ko don cikin ba kuma su ne ce wannan shi zuwa daga idan za mu kowane ku duk ga ya ka ke wa ki an yi ana kada kowa bisa wane wanda tare so in je can zan ina yana tana suna cewa abin yadda har lasisi izini izinin rajista rajistar kasuwanci",
  sw: "na ya wa kwa ni za la katika au kila hii yako ili si kama lako cha vya hiyo wewe baada kabla zote yote kwenye ana je pia ama hata yao wao leseni kibali vibali usajili ombi kodi biashara hati cheti vyeti jina wakala duka chakula kituo vifaa taarifa fomu mpango ukaguzi mmiliki muuzaji mwaka wafanyakazi akaunti",
  pl: "i w z do się nie że jest to po od za przez jego lub są oraz który która które dla może tylko przed ich jeśli wniosek",
};
const SAYS = new Map<string, string[]>(); for (const [l, s] of Object.entries(WORDS)) for (const w of s.split(" ")) SAYS.set(w, [...(SAYS.get(w) ?? []), l]);
/** Two that are read by each other's words: a line of one isn't told from the other here. */
const KIN: Record<string, string> = { da: "nb", nb: "da" };
/** The letters each writes besides a to z. Words with others in them, that the English didn't have, are another language's. Vietnamese writes nearly all. */
const LETTERS: Record<string, string> = {
  da: "æøåéäöü", nb: "æøåéòóâäöü", sv: "åäöéü", nl: "éëïóöüèíáêç", de: "äöüßé", fr: "àâäçéèêëîïôöùûüÿœæ", es: "áéíóúüñ", pt: "áâãàçéêíóôõúü", it: "àèéìíîòóùú",
  fi: "äöåšžé", tr: "çğıöşüâîû", id: "é", fil: "ñáéíóúàâ", ha: "ɓɗƙƴ", sw: "é",
};
/** The script of the languages that have their own. */
const SCRIPT: Record<string, string> = {
  ar: "\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFEFF", am: "\\u1200-\\u139F", bn: "\\u0980-\\u09FF", bho: "\\u0900-\\u097F", gu: "\\u0A80-\\u0AFF", hi: "\\u0900-\\u097F", mr: "\\u0900-\\u097F",
  ja: "\\u3005\\u3040-\\u30FF\\u31F0-\\u31FF\\u3400-\\u9FFF\\uFF66-\\uFF9F", kn: "\\u0C80-\\u0CFF", ko: "\\uAC00-\\uD7AF\\u1100-\\u11FF\\u3130-\\u318F", ml: "\\u0D00-\\u0D7F", ru: "\\u0400-\\u04FF",
  ta: "\\u0B80-\\u0BFF", te: "\\u0C00-\\u0C7F", th: "\\u0E00-\\u0E7F", el: "\\u0370-\\u03FF\\u1F00-\\u1FFF",
};
const strays: Record<string, RegExp> = {}, stray = (l: string) => (strays[l] ??= new RegExp(`[^\\P{L}\\p{Script=Latin}${SCRIPT[l] ?? ""}]`, "gu"));
const odds: Record<string, RegExp> = {}, odd = (l: string) => (odds[l] ??= new RegExp(`[^\\P{L}a-z${LETTERS[l]}]`, "u"));
/** The small words of English. A line with one of them and a word of its own in small letters is a sentence, or a part of one, and not a name. */
const SMALL = new Set("the a an of to and for in is are we you your it or when than with on at by from as per no not".split(" "));
/** A line kept word for word that isn't a name: "Our fee is 25% less for nonprofits.", and "Food pantry" where the language has its own script (a language
 *  written in a to z may well say "Optional" or "Region" too). An agency's own sentence, in quotation marks, stays as the agency wrote it, and so do an
 *  address, a brand in small letters and a sentence that isn't English in the first place ("Ik keurde Frituur 't Zal Wel Gaan goed. Er zat een rat."). */
function leftInEnglish(s: string, l: string): boolean {
  if (/^["“«„‘'¡¿]|https?:|\w\/\d/.test(s) || (/^[\p{Ll}\s]+$/u.test(s) && s.split(" ").length < 3)) return false;
  const all = s.toLowerCase().match(/\p{L}[\p{L}\p{M}]*/gu) ?? [], small = all.some(w => SMALL.has(w)), foreign: Record<string, number> = {};
  for (const w of new Set(all)) if (!SMALL.has(w)) for (const o of SAYS.get(w) ?? []) if ((foreign[o] = (foreign[o] ?? 0) + 1) >= 2) return false;
  const own = (s.match(/(?<![\p{L}\p{N}/.@'’:-])\p{Ll}{3,}(?!\p{L}|[/.@]\w)/gu) ?? []).filter(w => !SMALL.has(w) && !SAYS.has(w)).length;
  return own > 0 && (small || !!SCRIPT[l]);
}

/** False when a line is plainly in another language than the one it was asked in, or a sentence of it was left in English. It says nothing of one or
 *  two words, of a quotation (an agency's own sentence stays as the agency wrote it) or of names, which are in the English too. */
export function inTongue(src: string, text: string, lang: string): boolean {
  const l = lang.split("-")[0], t = text.trim(), s = src.trim();
  if (t === s) return !leftInEnglish(s, l);
  const from = (t.match(stray(l)) ?? []).filter(c => !s.includes(c)).length; if (from >= 2 && from >= (t.match(/\p{L}/gu) ?? []).length * .2) return false;
  if (!WORDS[l]) return true;
  const en = new Set(s.toLowerCase().match(/\p{L}+/gu) ?? []), words = [...new Set(t.replace(/https?:\S+|\S+@\S+|\([^)]*\)|[“"«„»][^”"»“«]*[”"»“«]/g, " ").toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [])].filter(w => !en.has(w));
  if (words.length < 3) return true;
  if (LETTERS[l] && words.length > 3) { const n = words.filter(w => odd(l).test(w) && !SAYS.get(w)?.includes(l)).length; if (n >= 2 && n >= words.length * .25) return false; }
  // each other language against this one, by the words that tell the two apart
  const mine: Record<string, number> = {}, theirs: Record<string, number> = {}; let all = 0;
  for (const w of words) if (w.length > 1) { const of = SAYS.get(w); if (!of) continue; if (of.includes(l)) { all++; for (const o of of) mine[o] = (mine[o] ?? 0) + 1; } else for (const o of of) theirs[o] = (theirs[o] ?? 0) + 1; }
  return !Object.entries(theirs).some(([o, k]) => o !== KIN[l] && k >= 2 && k > (all - (mine[o] ?? 0)) * 2);
}

/** How the site speaks to its reader. One form in every line: on 2026-12-28 a Dutch page said "u" in four lines of five and "je" in the fifth, and the
 *  Spanish ones "tú" and "usted" by turns. */
export const SPEAK: Record<string, string> = {
  "de-DE": "Sie (never du, dein or euch)", nl: "u and uw (never je, jij or jouw; friends together are jullie)", "fr-FR": "vous", tr: "siz (never sen)", ru: "вы", el: "εσείς (never εσύ or σου)", "id-ID": "Anda",
  "pt-BR": "você", "es-419": "tú (never usted; more than one is ustedes)", "es-ES": "tú (never usted)", "it-IT": "tu", sv: "du", da: "du", nb: "du", fi: "sinä", "hi-IN": "आप", vi: "bạn",
  "ja-JP": "です and ます", "ko-KR": "the polite 요 and 습니다 forms",
};
const word = (s: string, flags = "iu") => new RegExp(`(?<![\\p{L}\\p{M}])(?:${s})(?![\\p{L}\\p{M}])`, flags);
const OTHER_FORM: Record<string, RegExp> = {
  "de-DE": word("du|dich|dir|dein(?:e[mnrs]?)?|euch|euer|eure[mnrs]?"), nl: word("je|jij|jou|jouw|jezelf"), tr: word("sen|senin|sana|seni"), el: word("εσύ|σου|εσένα", "u"), "es-419": word("usted"), "es-ES": word("usted"),
};
/** False when a line speaks to the reader in the form the site doesn't use in that language. A word the English has too is a name's. */
export function sameForm(src: string, t: string, lang: string): boolean {
  const m = OTHER_FORM[lang]?.exec(t); return !m || word(m[0]).test(src);
}

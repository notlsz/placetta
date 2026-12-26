/* Every place on earth a traveller can be headed for (the founder, 2026-12-21: "make our visas work for all territories
   worldwide, all countries including Vatican"). The visa page's countries come from the app's country list
   (src/geo/allCountries.ts); these are the ISO 3166 territories that list leaves out. Each names the country whose
   rule applies to it (`of`), so the page and Odelia say whose rule she reads: none of them states a visa rule.

   `via` is the one kind of statement made here: a place entered only through another, whose entry rules are that
   country's, with the government page that says so. Then the page offers that country's routes for it. Only where it's
   read on an official page: Vatican City, through Italy (Bulgaria's foreign ministry, read 2026-12-21). The rest are
   checked when a trip is ordered (the $49 check, fee back in full if no visa is needed). */
export type Territory = { code: string; en: string; zh: string; of: string; via?: { code: string; url: string; quote: string; seen: string; by: { en: string; zh: string } } };

export const TERRITORIES: Territory[] = [
  { code: "AQ", en: "Antarctica", zh: "南极洲", of: "" },
  { code: "AS", en: "American Samoa", zh: "美属萨摩亚", of: "US" },
  { code: "AX", en: "Åland Islands", zh: "奥兰群岛", of: "FI" },
  { code: "BL", en: "Saint Barthélemy", zh: "圣巴泰勒米", of: "FR" },
  { code: "BV", en: "Bouvet Island", zh: "布韦岛", of: "NO" },
  { code: "CC", en: "Cocos (Keeling) Islands", zh: "科科斯（基林）群岛", of: "AU" },
  { code: "CK", en: "Cook Islands", zh: "库克群岛", of: "NZ" },
  { code: "CX", en: "Christmas Island", zh: "圣诞岛", of: "AU" },
  { code: "EH", en: "Western Sahara", zh: "西撒哈拉", of: "MA" },
  { code: "GF", en: "French Guiana", zh: "法属圭亚那", of: "FR" },
  { code: "GP", en: "Guadeloupe", zh: "瓜德罗普", of: "FR" },
  { code: "GS", en: "South Georgia and the South Sandwich Islands", zh: "南乔治亚和南桑威奇群岛", of: "GB" },
  { code: "GU", en: "Guam", zh: "关岛", of: "US" },
  { code: "HM", en: "Heard Island and McDonald Islands", zh: "赫德岛和麦克唐纳群岛", of: "AU" },
  { code: "IO", en: "British Indian Ocean Territory", zh: "英属印度洋领地", of: "GB" },
  { code: "MF", en: "Saint Martin (French part)", zh: "法属圣马丁", of: "FR" },
  { code: "MP", en: "Northern Mariana Islands", zh: "北马里亚纳群岛", of: "US" },
  { code: "MQ", en: "Martinique", zh: "马提尼克", of: "FR" },
  { code: "MS", en: "Montserrat", zh: "蒙特塞拉特", of: "GB" },
  { code: "NF", en: "Norfolk Island", zh: "诺福克岛", of: "AU" },
  { code: "NU", en: "Niue", zh: "纽埃", of: "NZ" },
  { code: "PM", en: "Saint Pierre and Miquelon", zh: "圣皮埃尔和密克隆", of: "FR" },
  { code: "PN", en: "Pitcairn Islands", zh: "皮特凯恩群岛", of: "GB" },
  { code: "PR", en: "Puerto Rico", zh: "波多黎各", of: "US" },
  { code: "RE", en: "Réunion", zh: "留尼汪", of: "FR" },
  { code: "SH", en: "Saint Helena, Ascension and Tristan da Cunha", zh: "圣赫勒拿、阿森松和特里斯坦-达库尼亚", of: "GB" },
  { code: "SJ", en: "Svalbard and Jan Mayen", zh: "斯瓦尔巴和扬马延", of: "NO" },
  { code: "TF", en: "French Southern Territories", zh: "法属南部领地", of: "FR" },
  { code: "TK", en: "Tokelau", zh: "托克劳", of: "NZ" },
  { code: "UM", en: "United States Minor Outlying Islands", zh: "美国本土外小岛屿", of: "US" },
  { code: "VI", en: "United States Virgin Islands", zh: "美属维尔京群岛", of: "US" },
  { code: "WF", en: "Wallis and Futuna", zh: "瓦利斯和富图纳", of: "FR" },
  { code: "YT", en: "Mayotte", zh: "马约特", of: "FR" },
];

/** Places entered only through another country, whose entry rules are that country's, as an official page says. */
export const VIA: Record<string, NonNullable<Territory["via"]>> = {
  VA: { code: "IT", url: "https://www.mfa.bg/en/embassyinfo/vatican", seen: "2026-12-21",
    quote: "Due to the fact that access to the Vatican is only through the city of Rome, the general regulations for entry and stay in Italy should be observed.",
    by: { en: "Vatican City has no visa of its own: it is entered only through Rome, so Italy's entry rules (the Schengen ones) apply.", zh: "梵蒂冈没有自己的签证：只能经罗马进入，因此适用意大利的入境规定（申根规定）。" } },
};

/** The US territories whose entry is the United States' federal rule, held like the United States (src/visas/sell.ts
 *  NOT_SOLD). American Samoa runs its own entry permits and isn't held. */
export const US_FEDERAL = new Set(["GU", "MP", "PR", "UM", "VI"]);

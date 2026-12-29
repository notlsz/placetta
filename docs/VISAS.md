# Work visas for employees

Started 2026-12-01. The founder: "make her also work in getting employees their visas. All licenses and visas
worldwide, in every country, maybe the top 170 countries."

## What Odelia could already do, and what a visa needs

| A visa case needs | What Odelia had | Gap |
|---|---|---|
| Know which route fits (H-1B or L-1, Skilled Worker or a transfer) | The forms library answers "what do I need" for licenses, from the agencies' own pages | No visa routes in any library |
| Facts that stay true (fees and thresholds change every year) | Every fact carries its sentence and source, re-read nightly; a fact older than 90 days stops being claimed | Visa facts were not in the re-read |
| Prepare the packet from the company's documents | `draft_document`, `review_documents`, `fill_fields`, the company profile, files | No visa forms mapped line by line yet |
| Track deadlines (a cap season, a permit's end date) | `add_deadline`, renewals, routines | Nothing visa-specific |
| Nothing goes out without a yes | Filing, paying and sending wait for approval | Same rule applies |
| Know when a licensed person must act | Appeals already hand off to counsel where the law requires it | Who may advise on immigration, per country |

So the engine was there. What was missing was verified knowledge, and a way for her to use it.

## What is in (2026-12-02)

- `src/visas/routes.ts`: the routes, each with the sentence that states it and where it was read. 108 sourced
  sentences, all found at the source. Work routes for 48 countries, short-visit routes for 41, and 4 rules on who
  may advise.
- `src/visas/index.ts`: `visaRoutes` (the verified routes for a country and a purpose, work or visit, filtered by
  nationality where a route is only for some), `visaAnswer` (her answer in words, both languages), `handling` (who
  handles a case there), `caseSteps` (one employee's case as a job's steps).
- The instant lane answers a plain "which visa" question with no model call. A question that turns on the person's
  case (a denial, a family, a change of status) goes to the model.
- The tool `visa_options` (purpose work or visit), and one rule in her instructions: answer only from it, say when a
  country isn't verified, never state a route, fee, quota or timeline from memory, and she is not a lawyer.
- A visa case is a job: `visa_options` returns each route's case steps, and she starts one job per employee with
  `set_plan`. There is no separate case object yet.
- The nightly proof re-read and the nightly sweep include every visa sentence.
- In the app: two of the six "Jobs Odelia knows" on the Work tab (a hire's work visa, a business trip). The sample
  workspace answers them from the same library.
- Tests: 9 properties in `npm run test:lessons` (proved on every route and every country), tool tests in
  `npm run test:agent` and `npm run test:extreme`.

## Who handles a case

The founder, 2026-12-01: a licensed immigration partner, maybe a law firm, where the country restricts advice.

| Where | Handled by | Why |
|---|---|---|
| United Kingdom, Canada, Australia, New Zealand | A licensed immigration firm advises and files; Odelia prepares the packet | Each restricts who may advise on immigration (sourced in `ADVISER_RULES`) |
| Everywhere else in the library | Odelia prepares and tracks; the employer or the worker files after approval | No restriction on record |

No firm is signed, and the product says so: "No firm is named yet: our team introduces one." Signing one is the
founder's step. The United States rule on who
may represent someone before USCIS is not in the library yet; until it is, US cases are prepared, not advised.

**United States, settled 2026-12-03.** The founder: "it doesn't need an attorney, I filed visas all the time myself."
He is right. USCIS: "You may prepare and file your application or petition with USCIS yourself"
([Q&A](https://webarchive.library.unt.edu/eot2008/20090508194953/http://www.uscis.gov/files/article/UPI_15oct08.pdf))
and "You can always represent yourself before USCIS"
([brochure](https://uscis.gov/sites/default/files/document/brochures/UPIL%20Brochure_English.pdf)). What is reserved to
attorneys and accredited representatives is representing someone else (8 CFR 292.1). So a US case runs like every
other: Odelia prepares from the company's own facts, the employer or the worker signs and files as themselves, and
Placetta never enters an appearance (no Form G-28). She states routes only from the library, as before. The visa desk
is one of her Jobs (src/roles.ts).

## Every country is understood, and none is a dead end (2026-12-03)

The founder: "make getting visas work for all countries worldwide ... Hong Kong, Macau, Shenzhen, Shanghai, Wuhan."

Two things were wrong, and both are fixed.

1. **A country the library didn't name was answered as another country.** "A work visa for Kazakhstan" or "hire in
   Taiwan" found no place in its words, fell back to where the business is, and came back with the United States'
   routes. `src/visas/countries.ts` now names every country (193 UN members, Taiwan, Kosovo, Palestine, the Vatican,
   Hong Kong and Macau) in English and Chinese, so a question about one is understood as that country. "A Hong Kong
   resident to work in Shanghai" reads Hong Kong as who the person is and Shanghai as where they will work.
2. **A country with no verified route stopped at "not verified yet".** It still says that first. Then, when she has
   web research, she reads that government's own pages on the spot, quotes the sentence and links it, says she read
   it today and that it isn't in the nightly re-read, and runs the case as a job (`openCase` in `src/visas/index.ts`):
   find the route at the source, read what the employer must do and who may file, collect, approval, the employer or
   the worker files, track. Without research she names the authority to ask. Nothing is stated from memory either way.

So every country works at one of two levels: **verified** (59 for work, 78 for visits: answered instantly, re-read
nightly) or **read live** (everything else: slower, quoted and linked, not re-read). What decides which is this file's
tables. A route for other people is no longer offered: Hong Kong, Macau and Taiwan residents in the mainland get "no
employment permit since 2018", not the foreigners' work permit; a Mainland resident going to Hong Kong gets the ASMTP,
not the GEP, whose own page excludes them.

## Work routes verified: 50 countries

| Region | Countries | Source |
|---|---|---|
| North America | United States (H-1B, L-1, O-1, E-2 employee, TN), Canada, Mexico | 8 CFR on ecfr.gov; laws-lois.justice.gc.ca; Ley de Migración (diputados.gob.mx) |
| South America | Brazil, Argentina, Chile | Lei 13.445 (planalto.gov.br); Ley 25.871 (infoleg.gob.ar); serviciomigraciones.cl |
| Europe | United Kingdom, Ireland, Denmark, Norway, and the 25 EU states that apply the EU Blue Card, with Germany's, France's, Austria's, Estonia's and Spain's own routes | gov.uk, enterprise.gov.ie, nyidanmark.dk, udi.no, Directive (EU) 2021/1883, bamf.de, service-public.fr, migration.gv.at, politsei.ee, exteriores.gob.es |
| Africa | South Africa (general, critical skills, intra-company), Kenya (Class D) | dha.gov.za; fns.immigration.go.ke |
| Australia and New Zealand | Skills in Demand visa (subclass 482); Accredited Employer Work Visa | Migration Regulations 1994 on legislation.gov.au; immigration.govt.nz (read in a browser) |
| Asia Pacific | Singapore, Hong Kong (GEP, and the ASMTP for Mainland residents), Macau (specialized and non-specialized non-resident workers), mainland China (work permit; none for Hong Kong, Macau and Taiwan residents), Taiwan, Japan, India, Malaysia (manufacturing and selected services) | mom.gov.sg, immd.gov.hk, gov.mo (Labour Affairs Bureau), gov.cn, law.moj.gov.tw, moj.go.jp (Immigration Services Agency), cgisf.gov.in, mida.gov.my |

For 20 of the 25 EU states the library holds the EU-wide rule only: each state's own salary threshold and
application are not in yet, and the answer says so. Australia's route quotes the regulation's own headings, since
the department's pages are drawn by script.

## Online visa applications on the government's portal (2026-12-04)

The founder asked for visas Odelia files for any country's citizen. Where a country takes the application on an
online portal, the application is now the portal's own form (`src/forms/visaPortals.ts`, 33 portals), with a
destination for each (`supabase/functions/file/dest/visas.ts`) whose host the government's own page names:
Vietnam, Indonesia (e-VOA), Cambodia, Türkiye, Egypt, Kenya (eTA), Sri Lanka (ETA), the Philippines, Laos, Pakistan,
Tanzania, Uganda, Seychelles and India; then Russia (unified e-visa), Mozambique, Malawi, Iraq, Zimbabwe and Bangladesh (its online form, printed for the
mission). Russia's was
seen past its start page: the form's own data lists its nationalities, visa kinds, border points and steps, with no
CAPTCHA in its markup. A read of every portal's start page (2026-12-04) found a CAPTCHA on two, Laos (Cloudflare
Turnstile) and Seychelles (reCAPTCHA): those are marked `captcha`, so the owner is asked once whether they pass it
themselves or the team does (captcha.ts); nobody solves one for them. Picking one of those visas (Get a visa, or asking Odelia) opens the form,
fills what the conversation and the passport page give, and her plan puts it up for approval.

What stays the applicant's, by design: the passport number (written on the portal's page, never typed into Placetta),
the declaration about themselves, and the fee. What isn't on yet: each portal is notReady, because the pages past its
start page and its rule on applying for someone else weren't seen. A dry run of the portal worker (FILER_DRY_RUN)
walks each one to its review page; then notReady comes off and the id goes in FILER_AGENCIES. Until then the card
says the applicant submits it on the portal from Odelia's answers.

The UK, Canada, Australia and New Zealand have no portal form: only a licensed adviser may help with an application
there (ADVISER_RULES), so the packet goes to a licensed partner. A country with no portal here is the team's.

## Work routes added where Chinese companies send staff (2026-12-04)

| Country | Route | Source |
|---|---|---|
| Thailand | Non-Immigrant Visa B, then a work permit before starting work; THB 2,000 single entry | mfa.go.th; the BOI's one-stop service (osos.boi.go.th) |
| Vietnam | Work permit under Decree 219/2025, filed by the employer, issued by the provincial People's Committee | chinhphu.vn (the decree in the Official Gazette, and the Ministry of Home Affairs' answers) |
| Kazakhstan | The employer's permit to hire foreign labour from the local executive body, then the C3 work visa | invest.gov.kz; gov.kz |
| Türkiye | Work permit under Law 6735 (working without one is prohibited), filed with the Ministry or at a consulate | mevzuat.gov.tr |
| Serbia | Visa D for employment or the single residence and work permit; the employer may file | welcometoserbia.gov.rs |
| Saudi Arabia | Work visa issued by the employer through Qiwa | hrsd.gov.sa |
| Oman | Work visa requested by the employer, with a labour permit | rop.gov.om |
| Uzbekistan | Work visa backed by the Migration Agency's confirmation of the right to work | gov.uz (the foreign ministry and the Migration Agency) |
| Cambodia | Work permit and employment card; the employer requests its quota on FWCMS | cdc.gov.kh |

## Short visits verified: 124 countries

| Where | Route | Source |
|---|---|---|
| 27 Schengen countries (every EU state here but Ireland and Cyprus, plus Denmark, Norway and Switzerland) | Short-stay Schengen visa: 90 days in any 180, EUR 90 | EU Visa Code (Regulation (EC) No 810/2009) and the EU's glossary on eur-lex.europa.eu; Germany, the Netherlands and Norway also from their own pages |
| United States, Canada, Mexico | B-1 / B-2; temporary resident visa; visitor without permission to work | 8 CFR; IRPR s. 179; Ley de Migración |
| Brazil, Argentina, Chile | Visit visa; transitory resident; transitory stay | Each country's law or migration service |
| United Kingdom | Standard Visitor | gov.uk |
| South Africa | Visitor's visa | dha.gov.za |
| Australia, New Zealand | Visitor visa (subclass 600); Visitor Visa | immi.homeaffairs.gov.au, immigration.govt.nz (read in a browser) |
| Singapore, Hong Kong, Japan, India | Entry visa; visit visa; Temporary Visitor; e-Visa | ica.gov.sg, immd.gov.hk, Japan's immigration act, indianvisaonline.gov.in |
| Macau, mainland China | Visa or entry permit on arrival; M visa (business and trade) and L visa (tourism) | gov.mo (Public Security Police Force); the State Council's Regulations on the Administration of the Entry and Exit of Foreigners on gov.cn |

| Thailand, Malaysia, Uzbekistan, Serbia, Georgia, Belarus, Qatar, Türkiye (2026-12-03) | Visa-free for Chinese ordinary passports, under a mutual agreement or the country's own rule (`only` CN: a Hong Kong or Macau passport has its own terms) | Thai embassy in Ho Chi Minh City; Malaysia's Immigration Department FAQ; the agreement on lex.uz; Serbia's, Georgia's, Belarus's, Qatar's and Türkiye's foreign ministries |
| Sri Lanka | Visa-free with an ETA for China, India, Indonesia, Russia, Thailand, Malaysia and Japan | eta.gov.lk |
| Azerbaijan, Brunei, Fiji, Mauritius, Zambia (2026-12-04) | Visa-free for Chinese ordinary passports (Azerbaijan's agreement since 16 July 2025, 30 days a stay; Brunei 14 days); China on Fiji's visa-exempt list (4 months), Mauritius's no-visa list and Zambia's | migration.gov.az; Brunei's embassy in Beijing; foreignaffairs.gov.fj and immigration.gov.fj; passport.govmu.org; zambiaimmigration.gov.zm |
| Rwanda, Uganda, Barbados (2026-12-04) | Visa on arrival for every nationality (30 days); tourist visa online (up to 3 months, none on arrival); no visa for Chinese passports under the 2014 abolition agreement | Rwanda's embassy in Türkiye; immigration.go.ug; foreign.gov.bb |
| Pakistan, Laos, Mongolia, Jordan, Seychelles, Nigeria (2026-12-04) | Business visa on arrival for Business Visa List countries (China on it); tourist eVisa (30 days); e-Visa for 99 countries; visa on arrival for non-restricted nationalities; no visa, visitor's permit on arrival; tourism visa F5A online | dgip.gov.pk and visa.nadra.gov.pk; laoevisa.gov.la; immigration.gov.mn; mfa.gov.jo; ics.gov.sc; immigration.gov.ng |
| Nepal, Morocco, Oman, Armenia (2026-12-04) | Free tourist visa on arrival for Chinese nationals (up to 150 days a year); China on Morocco's visa-exempt list, Oman's List 1 and Armenia's visa-free list | Nepal's embassies in Beijing and Bangkok; consulat.ma; rop.gov.om; mfa.am |
| Egypt, Kenya, Tanzania, the Philippines (2026-12-04) | e-Visa (China on the list); eTA for every visitor; visa online or on arrival; 9(a) Temporary Visitor visa | visa2egypt.gov.eg; etakenya.go.ke; immigration.go.tz; evisa.gov.ph |
| Indonesia, Vietnam, Cambodia, Maldives, Türkiye | Visa on arrival (e-VOA, China on the list); e-Visa up to 90 days; e-Visa T or E; tourist visa on arrival; e-Visa for tourism or commerce | evisa.imigrasi.go.id; Vietnam Immigration Department; Cambodia's embassy in Berlin (its foreign ministry); immigration.gov.mv; mfa.gov.tr |
| Russia, Angola, Mozambique, Malawi, Iraq (2026-12-04, second pass) | Unified e-visa for the 65 nationalities the Government lists, China among them (one entry, 30 days); China on Angola's tourism visa-waiver list (30 days an entry, 90 a year) and Mozambique's exempt table (30 days), with Mozambique's eVisa (90 days) for everyone else; Malawi's e-Visa (Category One before departure, Category Two on arrival); Iraq's e-Visa (30 days) | evisa.kdmid.ru (the foreign ministry's own portal; the nationality list is the application form's own); smevisa.gov.ao; evisa.gov.mz; evisa.gov.mw; evisa.iq (Ministry of Interior) |
| Zimbabwe, Ghana, Bangladesh, Peru (2026-12-04, second pass) | Visa on arrival for Category B (China in it) or the e-Visa, which Category C needs before travelling; a mission visa (six months to five years) with a visa on arrival or emergency entry visa at an officer's discretion; the online MRV application for a visa, a visa on arrival or No Visa Required; the tourist visa from a consulate (up to 183 days in 12 months) | zimimmigration.gov.zw; gis.gov.gh; visa.gov.bd; gob.pe |
| Taiwan, Lebanon (2026-12-04, second pass) | Visa-exempt entry for the nationalities on the Bureau of Consular Affairs' list (90, 30 or 14 days; not PRC, Hong Kong or Macau passports); a free one-month tourist visa at the border, extendable to three, for General Security's Section one list (China, Hong Kong and Macau on it) | boca.gov.tw; general-security.gov.lb |
| Myanmar (2026-12-04, second pass) | Visa on arrival at Yangon, Mandalay or Nay Pyi Taw: tourist (30 days, USD 50) for 13 nationalities, China first; business (70 days, USD 50) for a longer list, China on it | mofa.gov.mm |
| The Bahamas (2026-12-04, overnight loop) | Visa-free: up to eight months for the US, Canada, the UK and others; up to three months for China, Hong Kong and about a hundred more (Macau and Taiwan passports need a visa) | immigration.gov.bs |
| Vanuatu (2026-12-04, overnight loop) | Tourist visa up to 120 days (on arrival for exempted countries, approved before travel for others; VUV 5,150 for non-exempted), and a 30-day visitor visa | immigration.gov.vu |
| Ethiopia (2026-12-04, overnight loop) | Business visa for meetings, conferences or contract negotiations, with an invitation from a partner there; applied for online or at an immigration office | ics.gov.et |
| Uruguay (2026-12-04, overnight loop) | Tourist visa for nationalities that need one (90 days, extendable once by 90, multiple entry; apply 50 days ahead at a consulate). The Ministry of the Interior's table still lists Chinese ordinary passports as needing it, unless they hold a valid US, Canadian, UK or EU visa and first enter through Carrasco, Montevideo, Colonia or Laguna del Sauce | gub.uy (its consulate general in Guangzhou; the Ministry of the Interior's admission table) |
| Colombia (2026-12-04, overnight loop) | Visitor visa V for tourism: valid up to a year, 90-day stays extendable by 90, at most 180 days in 365; applied for on the foreign ministry's online form (a portal form here) | cancilleria.gov.co (its node pages read; the tramites pages still refuse this reader) |
| Panama (2026-12-04, overnight loop) | Tourist entry: passport, a visa where the nationality needs one (stamped at a consulate by appointment), a return ticket and the means to pay for the stay | migracion.gob.pa (the service's own WordPress pages; its older PDF links are gone) |
| Dominican Republic (2026-12-04, overnight loop) | Tourist visa 60 days (one entry, or two within 60), business 60 days or a year multiple, 10 to 20 working days; with US, Schengen, Canadian or British residence or a multiple-entry visa, passport and tourist card only | servicios360.mirex.gob.do |
| Timor-Leste, South Sudan (2026-12-04, overnight loop) | Tourist visa on arrival (30 days, US$30 cash, extendable once by 30); e-Visa applied for with an account on the Ministry of Interior's portal, paid by card, issued within 72 hours (a portal form here) | migracao.gov.tl; evisa.gov.ss |
| Belize, Cabo Verde (2026-12-04, overnight loop) | Entry visa for listed nationals, China among them (single entry, six months; BZ$3,000 for Chinese nationals, BZ$200 for most others), exempt up to 30 days with a US, Schengen or Canadian multiple-entry visa or residence; EASE online pre-registration, and an entry visa since 1 January 2026 for the nationals on the government's list (China not on it as read today) | immigration.gov.bz; ease.gov.cv |
| Solomon Islands, Burundi (2026-12-04, overnight loop) | Visitor (tourist) entry permit, three months single entry, applied for on the eVisa system; entry visa applied for and paid online, the certificate shown at entry, US$90 a month for one to three months (EAC and CEPGL citizens free). Both portal forms here | immigration.gov.sb; migration.gov.bi |
| Jamaica (2026-12-04, overnight loop) | An automatic visa waiver for Chinese tourists (30 days); otherwise a visa from a Jamaican consular post, and for some nationalities at the port of entry | mfaft.gov.jm (its visa page and the National Visa Policy) |
| Samoa, Trinidad and Tobago (2026-12-04, overnight loop) | A free 90-day visitor permit on arrival for any foreign national (no work); a multiple-entry eVisa for visa-required nationals, fully online and paid by card (a portal form here) | mpmc.gov.ws; ttconnect.gov.tt |
| Antigua and Barbuda, Eswatini (2026-12-04, overnight loop) | Chinese (and Cuban) citizens visa-free up to 30 days, everyone not on the exempt lists by electronic visa; Eswatini's eVisa. Both e-visas are portal forms here | immigration.gov.ag; evisa.gov.sz |
| Lesotho (2026-12-04, overnight loop) | A visa through the e-visa system for every visitor except visa-abolition and some Commonwealth countries. Not a portal form: the ministry's page links a notice that online applications were suspended, and that notice now answers 404, so whether the system takes applications is unknown | homeaffairs.gov.ls |
| Suriname (2026-12-04, overnight loop) | A visa or tourist card through the government's e-visa app (run by VFS Global, so not a portal form here), and the Entry Fee of USD 50 or EUR 50 for those liable, payable in the app or on arrival | gov.sr (the foreign ministry's announcements) |
| Liberia (2026-12-04, overnight loop) | Visa on arrival applied for online, USD 102.5 non-refundable, approval valid three months, sticker at Roberts International Airport; only for travellers from countries with no Liberian embassy (a portal form here). St Vincent's government visa pages didn't answer this reader | visaonarrival.lis.gov.lr |
| Benin (2026-12-04, overnight loop) | e-Visa, 50 EUR for 30 days single entry when applied for yourself (75 multiple, 100 for 90 days), one to 96 hours; the portal is run and hosted by the Ministry of the Interior, so it is a portal form here. Djibouti's e-visa (script-built), Senegal's lists and Palau's immigration page couldn't be read | evisa.bj |
| Dominica (2026-12-04, overnight loop) | Visa-free: six months for the US, several EU states, Commonwealth and CARICOM members; three months for China, Japan, South Korea and others; any bona fide tourist with a return ticket up to 21 days | dominica.gov.dm |
| Guyana (2026-12-04, overnight loop) | Visitor visa applied for online with the Ministry of Home Affairs' Immigration Support Services (a portal form here); who needs it isn't on that page | eservices.iss.gov.gy |
| Chad (2026-12-04, overnight loop) | e-Visa, the only way to a visa since May 2026 (visas from elsewhere invalid after 21 May 2026), not refundable, run and hosted by the immigration directorate (a portal form here); visa-free for 22 listed countries. The new fee grid isn't on the page. Senegal's police pages, Cuba, Haiti, Guinea, Mali and Mauritania didn't answer | evisa.td |
| Moldova (2026-12-04, overnight loop) | China is on the visa list, but Chinese citizens with a valid EU, Schengen, UK, US or Canada visa or residence permit enter visa-free while it lasts; Hong Kong and Macao SAR passports are visa-free; the foreign ministry's e-Visa (a portal form here, with a CAPTCHA) for the rest | mfa.gov.md, evisa.gov.md |
| Burkina Faso (2026-12-04, overnight loop) | Short-stay visa up to 90 days: tourist 66,000 F CFA (single or multiple), business 99,000 / 132,500; online or at an embassy; the site is the national police's (a portal form here). North Macedonia's per-country answer is drawn by Livewire, Bolivia's site refuses its API, Cameroon's portal is walled | visaburkina.bf |
| Bhutan (2026-12-04, overnight loop) | Visa for everyone but India, Bangladesh and the Maldives: US$40 application fee plus the Sustainable Development Fee of US$100 per adult per day, reviewed within five working days. The application site (visit.doi.gov.bt) answered 500 here, so it isn't a portal form yet. Honduras's migration site has no visitor-visa page; Guatemala and Nicaragua refuse this reader | bhutan.travel (Department of Tourism) |
| Turkmenistan (2026-12-04, overnight loop) | Visa from a mission or at Ashgabat airport: single entry US$20 (10 days) to US$40 (a month), US$50 more at the airport, within 10 calendar days, plus a cost-recovery charge; the foreign ministry's consular page (posted 2017) | mfa.gov.tm |
| Somalia (2026-12-04, overnight loop) | E-Visa / ETAS for every foreign national since 1 September 2025, at etas.gov.so (that portal refuses this reader, so it isn't a portal form; no fee on the agency's pages) | immigration.gov.so |
| Nauru (2026-12-04, overnight loop) | Visa by email request to Nauru Immigration (form, passport scan, employer's letter); the passport is held on arrival for processing; media visas AUD 8,000 non-refundable. The page names an officer's personal mailbox, which Placetta leaves out | nauru.gov.nr |
| Tonga (2026-12-04, overnight loop) | Visa from an embassy or consulate (several days), on arrival for some nationalities, exempt for Australia, New Zealand, the UK and most Pacific Island nations; the full list sits on a ministry page that isn't linked from here | gov.to |
| Republic of the Congo (2026-12-04, overnight loop) | Most travellers need a tourist or business visa from an embassy or consulate (passport, photo, invitation letter, lodging); yellow fever vaccination recommended. No exemption list or fee on the page. Micronesia's immigration link goes to its port authority (ppa.fm), not a visa page | diplomatie.gouv.cg |
| Grenada (2026-12-04, overnight loop) | China visa-free for 30 days, from the Grenada embassy in Beijing's consular page on mofa.gov.gd (current wording, matching its February 2021 visa list); it goes by citizenship, not residence; cruise passengers under 24 hours need no visa. Tunisia, Kuwait, St Lucia and St Kitts still have no readable government visa page | gndembassyprc.mofa.gov.gd |

These came from the founder's ask of 2026-12-03 ("all sorts of visas worldwide for all countries Chinese companies and
Chinese tourists travel to most"), in that order of where Chinese travellers go (`src/visas/world.ts`). Read and not
added, each for a stated reason: Russia's visa-free entry for Chinese citizens (its unified e-visa is in) (Executive Order 872, extended to
31 December 2027) is on kremlin.ru, which answers only over plain http from here; the UAE's sentence is on pages its
foreign ministry builds in script; Saudi Arabia's eVisa list refuses curl and WebFetch did not show China on it; Korea's
group visa-free scheme for Chinese tourists was stated to end on 30 June 2026 and no later notice could be read; Japan's
foreign ministry refuses automated reads. Each is a research job for Odelia until a readable government sentence exists. Read and not added on 2026-12-04 for the same reason (the page answers search engines but not this reader, nor WebFetch): the UAE's visa-on-arrival list at gdrfad.gov.ae (China on it), Cuba's visa exemption for Chinese ordinary passports (misiones.cubaminrex.cu), Bosnia and Herzegovina's (mvp.gov.ba), and Kyrgyzstan's foreign ministry page.

Every country lets visitors in on some route, a visa or visa-free entry. The work countries without one here
(Ireland, Cyprus, the UAE) are missing because their page could not be read or has no
sentence to quote yet, not because they have no visitor visa.

A visitor route says what the trip allows and for how long. Whether a given passport needs the visa at all depends
on nationality; that list is not in the library, and the answer says the source decides.

## Tested end to end (2026-12-04)

`npm run test:visa-e2e` (in CI) takes every country with a route the way a person meets it. It asks about each one as
twelve passports (China, Hong Kong, Macau, Taiwan, the US, India, the UK, Germany, Brazil, Nigeria, Japan, Australia, plus
every passport a route is limited to), in English and Chinese, the way people write it ("I'm a Chinese citizen. Do I
need a visa to visit X?", "我是中国公民，去X旅游需要签证吗？"): 4,346 questions. For each answer it checks:
- the country and the passport are understood;
- the answer names exactly the routes the library has for that passport, each with its page, its sentence and the day
  it was seen;
- it is answered at once, in the language asked;
- one passport is never told it needs no visa and that every visitor needs one.

Then it picks every route, from chat and from Home's "Get a visa" with the passport chosen. For each it checks:
- the application opens on the government's own form where the library has it;
- it is filled only from what was said, and the passport number is left to the applicant;
- the fee is the route's own, in its currency, or marked to confirm;
- nothing is submitted: every portal is notReady, and every plan asks for approval.

Each portal's destination is checked too: it is the government's own host, the one its source page names, or a host
whose legal notice says the government runs it.

`node scripts/visa-live.mjs` reads every portal's start page live (nightly in quality.yml). It checks that the page
answers on that host, and that any CAPTCHA it carries is on record, so the owner is asked who passes it. The first
run found:
- CAPTCHAs or bot checks on six portals not marked: Benin, Colombia, Eswatini, Cambodia, Uganda, plus Laos and
  Seychelles already known. All are marked now.
- Trinidad and Tobago's portal moved to homelandsecurity.gov.tt.
- Antigua and Barbuda's government address forwards to abevisa.com, which no government page names, so the worker
  won't follow it.

Five portals refuse a plain reader and were read in the built-in browser: Indonesia, Antigua and Barbuda, Cambodia,
Pakistan and Uganda. All 33 have been read within the proof window.

What the test can't reach: a portal's pages past its start page. Walking them means typing an applicant's details into
a live government form, so each stays notReady until a real applicant agrees to a dry run.

## Filed by Odelia, end to end (2026-12-04)

Six portals have a worker playbook written from their published guide (`worker/filer/src/visaPlaybooks.ts`): Benin,
Chad, Liberia, Malawi, Mozambique and South Sudan. After the applicant approves, Odelia opens the portal, fills every
line from the approved answers, attaches the files, checks the review page against what was approved, submits once
and keeps the receipt. She hands the live page to the applicant only for what is theirs (`Playbook.applicant`):
- signing in to their own account (she never makes one for them or keeps its password);
- the passport number, in any of the portals' languages ("Numéro de passeport", "Número de pasaporte", 护照号码);
  the passport's dates and scan are hers to fill;
- the declaration ("I declare that the information is true", "Je déclare ..."): she never ticks it;
- any CAPTCHA, and the fee, paid on the portal.

The nightly dry run (`worker/filer/test/dryrun.test.ts`, mocks in `worker/filer/test/mocks/`) files each of the six end
to end on a copy of its pages and fails unless it reaches the receipt, submits exactly once, and hands back exactly
those steps. `npm run test:visa-e2e` section 6 checks each playbook against its destination.

Not yet live: the copies are written from the guides, not recorded, so each first live filing is watched by the team,
and each stays notReady until the founder lists its own id in FILER_AGENCIES. The word "portal" there no longer
switches on a notReady form (`supabase/functions/file/logic.ts` selfFileScope).

## Not verified yet, and why

- Work: 120 of the 170. Visits: 6 of the countries that have a work route, and everything beyond.
- A Hong Kong, Macau or Taiwan resident's short trip to the mainland (the home-visit permit) is not in the library; the
  answer says the visitor route isn't verified for them.
- Four sources are drawn by script and were read in a browser on the founder's computer (New Zealand's two pages, its
  advisers authority, Australia's visitor page). The nightly re-read cannot see them, so their facts stop being
  claimed 90 days after the last browser read unless someone reads them again.
- Behind a bot check even in a browser (not solved, by rule): Ireland's immigration site. Colombia's foreign ministry walls its tramites pages but its node pages read (2026-12-04).
- Could not be read from here, or read but with nothing to quote: Sweden, Finland, the Netherlands' IND, South Korea,
  Saudi Arabia, Thailand, Vietnam, Indonesia, the Philippines,
  Colombia, Nigeria, Ghana, Egypt, Morocco, Israel. Each needs another official source or a browser read.
- The United States' own agency pages (uscis.gov, travel.state.gov, dol.gov) refuse automated readers, which is why
  the US routes quote the regulations. Processing times and the H-1B cap count live only on those pages.

## What a visa case still needs before Odelia files one

1. The forms themselves, line by line (I-129 and its supplements first), the way the license forms are mapped.
2. A signed immigration partner for the United Kingdom, Canada and Australia.
3. The nationality lists for visits (who needs a visa and who doesn't).
4. Scans of an employee's passport or degree are not stored yet: see "Employees' documents" in `docs/SECURITY.md`.

## Adding a country

1. Find the government's own page or law for the employer-sponsored route. Not a law firm's summary.
2. Add the route to `src/visas/routes.ts` with the exact sentence (`proof.quote`) and the address (`proof.read`).
   State only what a quoted sentence supports; put a fee or a threshold in only with its own sentence.
3. Dump the proofs and run the reader on them; merge what it found into `scripts/eval/proof-log.json` and
   `src/forms/proofChecks.json` (or run `npm run proof:read`, which re-reads everything).
4. `npm run test:lessons`: the eight "visa:" properties must hold.

## A page for travellers (2026-12-16)

The founder: "make a new page visas still under placetta but we can sell to tourists", then "Make it look exceptional
like anthropic.com, airbnb.com and ivisa.com and sunday.ai and bfl.ai. Maximize conversions." `site/visas.html`
(/visas), built by `scripts/seo/build.mjs` in the government page's kit, with `site/visas.css` and `site/visas.js`.

**What it is.** One line, then a sky that holds the tool: a search (passport, destination, one button), six shortcuts,
and a boarding pass that prints the visa with the government's own sentence, a link to it, and a stamp with the day it
was last read. Under the pass, one field: an email, to have Odelia prepare it. Below: three figures and the official
sites the answers are read on, eight pictured places and every country as a list, three steps, on your own against
with Odelia, the questions, a last button. On a phone the search comes back as a bar at the thumb.

**Where the answers come from.** `site/data/visas.json`, which `npm run site:visas` writes from this library: only
routes current today, every passport a traveller can hold (217, the app's own list of countries), and for the four
countries that restrict paid advice their own rule (the page then links the government's page and prepares nothing).
The build runs it; `node scripts/visa-site.mjs --check` fails when the committed file names a route the library no
longer vouches for. The count on the page is read from that file: 124 countries, not "170+", until 170 are verified.
The pass and its words are drawn by `site/visas.js` in the browser and by the build for the example the page opens on
(the same function, so they cannot differ). A link can carry a trip: `/visas?to=JP&from=CN`.

**What the page promises** is what is true: Odelia finds the route and prepares the application, the traveller submits
on the government's portal and pays the government, nobody can promise a visa. A request is a row in plan_requests
(source "visas": the email, the passport, the place, the route; never a passport number).

**Figures.** Every figure on the page is counted from the data or already published elsewhere on the site: the count
of countries (from `site/data/visas.json`), the About page's own "31,000+ businesses since 2016", and 0 passport
numbers asked for. An approval rate and a count of client companies are not there yet: the site's proof rule holds a
claim until its record is on file. The figures row (`proof.nums` in the page's block of `scripts/seo/build.mjs`) takes
a line the day it is. What a line needs: for a rate, how many applications and approvals, whose (Placetta's, or the
team's since 2016, worded as the About page words its businesses) and over what period, and a source for any
comparison with others; for client companies, the list, and whether they agreed to be counted.

**Pictures.** The sky is the site's own (`site/media/customers-sky`). The 3D pictures are Microsoft's Fluent emoji
(MIT, `site/img/visas/LICENSE`). The flags are flag-icons' (MIT), painted small by `scripts/visa-flags.mjs`
(`site/img/flags/s/`, one for each passport and place; `--check` names any that is missing). No flag is drawn for
Taiwan, so the page reads the same in mainland China: that row shows the name alone. The card a shared link shows is
`site/media/og-visas.jpg`, taken from the page by `scripts/visa-og.mjs`.

**Checked by** `npm run test:visas` (scripts/visas-page-test.mjs: a real browser, under the site's
Content-Security-Policy, nothing sent) and `npm run test:seo`. Compared with the five sites in docs/COMPARE-ALL.md.

**Open, and the founder's.** A price for travellers (none is printed; the page says checking is free and any fee is
quoted first). Who answers a request (nothing answers a row automatically yet, and the page says one business day).
Whether the header should keep the business links here (they are hidden on this page so a traveller has one thing to
do; the phone's menu keeps them).

## Paid orders (2026-12-17)

The founder: "make everything working and we are able to charge money like airbnb on there, and make it work and
compatible with all countries on earth". /visas now takes payment.

**What is sold** (`src/visas/sell.ts`). Odelia prepares the application on the government's own form: Standard $49,
ready in 2 business days; Express $89, the next business day. The price is Placetta's fee alone; the government's fee
is shown in its own currency and paid to the government. If Odelia can't prepare it, the fee is refunded in full.

**Every country on earth.** Each of the 217 passports can pick each of the 217 destinations. Where a route is checked
(124 countries), the page shows it and, if it is something applied for, its price. Where nothing is checked for that
passport (93 countries have no checked route yet, and some passports on checked ones), the order is "check and
prepare": Standard only, Odelia reads the government's own rule first, and the fee comes back in full if no visa is
needed or she can't prepare it.

**Never sold.**
- To or from a country under a whole-country United States embargo: the OFAC list the world map reads twice a day
  (Cuba, Iran and North Korea, read 2026-12-17). `npm run site:visas -- --check` fails when the file's list and
  OFAC's differ, so a deploy can't sell on a stale list.
- The UK, Canada, Australia and New Zealand: their law restricts paid immigration advice (ADVISER_RULES).
- The United States: Placetta is in California, where completing a federal immigration form for pay is an immigration
  consultant's work (Business and Professions Code 22441) and needs a $100,000 bond filed with the Secretary of State
  first (22443.1). Selling US visas waits for that bond, or for a licensed partner.
- A route with nothing to prepare: visa-free entry, a visa given only at the border.

**How a payment runs (one press, since the same day).** The founder: "one-click checkout. as few steps, as few details
needed from customers as possible". The pay form has nothing to type: two speeds, each with the business day it is
ready ("Ready by Monday, December 21", the same day the order's email names: counted in UTC on both sides), the price
itemized, and one button that says the amount. On a phone a bar at the thumb carries the same button once a trip is
chosen. Stripe's page takes the email with the payment; no payment method is named in the session, so that page shows
every one the account has on (cards, Apple Pay and Google Pay where the device has them, Link, and the local ones
Stripe picks by country), and a wallet there is one tap.

**One tap on /visas itself (2026-12-21, the founder: "add one-click checkout like amazon").** Above the button to
Stripe's page, Apple Pay, Google Pay or Link pay right on /visas, as Amazon's Buy Now: Stripe's Express Checkout
Element on a Checkout Session the `visa` function's `express` action makes (`visaExpressParams`: the hosted session's
line, price and metadata, `ui_mode: elements`, made with Stripe API version `EXPRESS_VERSION` on that one call, plus
`metadata[via]=express`). The wallet gives the email; Stripe brings the traveller to /visas-thanks with the session id,
and the webhook or the receipt records it exactly as a hosted Checkout (order_test.ts: same amount, same metadata,
recorded the same way). The session is made only once the trip and passport are chosen, once per trip and speed;
Stripe.js loads only then, from js.stripe.com (never bundled). The site's policy allows js.stripe.com in script-src,
js.stripe.com and hooks.stripe.com in frame-src, api.stripe.com in connect-src, and Permissions-Policy
`payment=(self "https://js.stripe.com")` (vercel.json, carried to Cloudflare). The function registers both placetta.com
domains with Stripe for wallets once (`payment_method_domains`, remembered as `wallet_domains` in `stripe_config`).
It needs `STRIPE_PUBLISHABLE_KEY` in the function's secrets: without it, or with no wallet on the device, it answers
`express: false` and the page keeps the one button to Stripe's page, as before.

The page sends the trip (passport, destination, route, speed) to the
`visa` function, which checks it against the same `site/data/visas.json` the page draws (never the page's word for a
price) and opens Stripe Checkout for one line. Stripe returns the buyer to /visas-thanks, which reads the order back.
The order is recorded once, by the webhook or by the thank-you page asking Stripe, whichever comes first
(`visa_order_record`), with a task in the team's queue (`team_tasks`, kind `visa_order`), an email to the traveler and
one to the team (ORDERS_ALERT_TO, or the intent alert address), and a Slack line if ORDERS_SLACK_WEBHOOK is set. No
passport number is asked for anywhere: the traveler types it on the government's site.

**Trip details, right after paying (2026-12-18).** The founder: "users should be able to come on visa page, get any
visa they need asap. we automate everything." The thank-you page asks the trip at once, in one short form: the name
as on the passport, date of birth, a phone (WhatsApp or WeChat), arrival and departure, why, and where they stay. The
`visa` function's `details` action checks it (`tripDetails`, supabase/functions/visa/order.ts: real dates, arriving
today or later, no passport number anywhere) and `visa_order_details` keeps it on the order and its team task, once,
and marks the order preparing; the team is emailed the details. No more writing to the traveler to ask. From the page
to a prepared application: pick where you're going (the passport is guessed from the browser), press pay, one minute
of trip details. Still by hand: preparing the application on the government's form, until a traveler's order runs as
an Odelia job.

**The team's part, per order.** The trip details are on the task when the traveler gave them; only when they didn't,
write to ask. Prepare it on the government's own form. Mark it with `visa_order_set(ref, 'preparing' | 'ready' | 'refunded')`.
If it can't be prepared, or no visa is needed, refund the fee in Stripe and mark it refunded.

(Since 2026-12-29 no order waits for this: "From paid to decided", below.)

**Not live until** the migration `20261217110000_visa_orders.sql` is applied and main deploys the `visa` function. Until
the migration is applied, the function refuses to open Checkout ("Visa orders aren't open yet. Nothing was charged."),
so no one can pay for an order that can't be recorded.

## Prepared on the spot, with no account (2026-12-20)

The founder: "make filing visas work without even logging in." Until today a paid order's trip details went to the
team, who prepared the application by hand. Now Odelia prepares it the moment the details are in.

**The thank-you page asks what the form asks, in the fewest steps** (the founder, the same night: "make tell us your
trip 9.5, as few steps as possible"). In sight: seven fields and two taps, in two groups, "As on your passport"
(surname, given names, a Female/Male switch, date of birth) and "Your trip" (arriving, leaving, why as chips with
Tourism chosen, where you stay, a phone), then "Prepare my application". Everything else the form asks is folded into
one optional row, "Fill more of the form now". The full list, in the form's order: surname and given names as on the passport, sex,
date and place of birth, the passport's issue and expiry dates, a phone, arrival and departure, why, where they stay,
the airport (optional), job and employer, home address. Never the passport number. `tripDetails`
(supabase/functions/visa/order.ts) checks each: a passport already out of date is refused, an issue date can't be in
the future.

**Odelia prepares it at once** (`src/visas/prepare.ts`, `prepareVisa`). The `details` action answers with the
application: the government's own online form where Placetta has its address (`portal` on the route in
site/data/visas.json, written by `npm run site:visas` from src/forms/visaPortals.ts), or the page that says where to
apply; all 18 lines of the form, answered in order, each with a copy button; what to have at hand (the passport page,
a photo, and for business the invitation letter); and the steps. A line nobody gave is marked for the traveler, never
guessed. A passport that runs out before the trip, or under six months after it, is flagged first. The same text goes
to the traveler's inbox (the address Stripe took) and to the team, marked "prepared, check it".

**Still the traveler's, by design.** The passport number, typed on the government's page; the declaration; the fee,
paid to the government; a CAPTCHA. Placetta never presses submit on a government form for a traveler (the brief's
rule, and each portal's terms on applying for someone else aren't read yet).

**Still the team's.** A "check and prepare" order (no route checked for that passport: Odelia reads the rule first),
and an order whose route has left the published data. The order stays `preparing` until the team marks it `ready`
(`visa_order_set` is staff only); the traveler already has the application.

One list of lines: the app's portal forms take theirs from `VISA_LINES` in the same file, so the app and /visas can't
ask different questions. Tested in supabase/functions/visa/order_test.ts (every one of the 33 portal routes answered
line for line, the passport number never filled) and `npm run test:visas` (the page, end to end, with the real
function).

## Competitors as leads, governments as the source (2026-12-21)

The founder: "then read from competitor sites that does visas". Competitors' visa pages (visaatlas.org links each
country's official pages) were used only to find the government's or embassy's own page; every route is quoted from
that page and read (proof-log.json), never from the competitor, because /visas says "checked at the source". Eleven
more, 176 with the Vatican added on main the same day: Algeria, Cameroon, Guinea, Libya, Mali (its Washington embassy, for US citizens), the Marshall
Islands, Mauritania, Niger, Palau, Sierra Leone and Yemen. Afghanistan has an official e-visa page (its consulate in
Dubai) but is left out until the founder decides: the fee goes to the Taliban-run authority, a US sanctions question.
42 are left; most official pages refused our reader or didn't answer (Kuwait, Ukraine, Tunisia, Guatemala, Honduras,
Nicaragua, Djibouti, the DR Congo, Tajikistan, Togo, Gambia, Equatorial Guinea, Madagascar, the Isle of Man).

## 28 more checked (2026-12-21)

The founder: "check against 217+ countries and territories and make it work". 164 destinations now have a checked
route, from 130, each quoted from the government's own page and read (scripts/eval/proof-log.json): Israel (ETA-IL),
Kazakhstan, Saudi Arabia, the UAE (its visa-free table, by passport), Bahrain, Aruba, Curaçao, Sint Maarten and the
Caribbean Netherlands (the Dutch Caribbean visa), Montenegro, North Macedonia, Bosnia and Herzegovina, Albania, Kosovo
(by passport), Monaco (Schengen), Ecuador, Bolivia, Paraguay (visa on arrival, by passport), Botswana, Namibia, Jersey
and Guernsey (the UK visa), the Faroe Islands and Greenland (Denmark's visa for them), French Polynesia and New
Caledonia (France's), the Cayman Islands and Bermuda; then Andorra (no visa of its own; a two-entry Schengen visa to
reach it), Gibraltar (a Schengen visa, since the 2026 treaty), the Turks and Caicos Islands, Saint Lucia, Senegal and
Kyrgyzstan (its e-Visa). The territories among them joined the visa library's country list (`src/visas/countries.ts`),
so a person can name them. 53 are still "check and prepare" (Cuba, Iran and North Korea are
blocked, not unchecked); their governments' pages refused our reader or weren't found: Kuwait, Guatemala, Ukraine,
Tunisia, Tajikistan, Madagascar, the Isle of Man and the Falklands among them. They are next.

## More countries checked (2026-12-20)

The founder: "make it work for as many countries as possible." Six more destinations have a checked visit route, so
/visas answers them at once instead of "check and prepare": 130 countries, from 124.
- Iceland and Liechtenstein: the Schengen visa. They were always in the EU glossary's sentence the route quotes (the
  four EFTA states in Schengen); `SCHENGEN_STATES` had left them out.
- Cyprus: its own short-stay visa (Category C), 90 days in six months (mfa.gov.cy, read with WebFetch).
- Ireland: the Short Stay 'C' visa, tourist or business, applied for online on AVATS (ireland.ie).
- Costa Rica: tourist entry by nationality group, up to 180 days for the first (the Tourism Board's entry page,
  quoting the immigration directorate's groups).
- South Korea: K-ETA for visa-free nationals before flying (the foreign ministry's page, read with WebFetch). The
  page shows it to every passport with its "who" sentence; which passports are visa-free isn't in the library yet.

Read and not added: the UAE's visa on arrival. Its old u.ae address now answers 404 and the new one
(…/Visa-information/…) draws the sentence in script, so the only read was a cached copy. Kazakhstan's 57-country
sentence is from 2022 and the e-government page now says 54. Saudi Arabia's embassy page redirects to a start page.

## Ready on its own, and checked for accuracy (2026-12-20)

The founder: "make the flow super automated and make it high accuracy, super fast." Pay, give the trip, and the order
is ready in the same minute when nothing needs a person.

**Accuracy, before anything is prepared** (`tripDetails`, `prepareVisa`):
- Names in the passport's own Latin letters. A name in another script (陈, Иванова, 김) is refused with "Write your name
  in the Latin letters printed on your passport". Accents are dropped and letters capitalised the way the passport's
  machine-readable lines and every portal write them: Núñez-O'Brien becomes NUNEZ-O'BRIEN.
- A passport already out of date is refused; one ending before the trip ends, or under six months after it, is flagged.
- The trip against the visa: a business trip on a visa not shown to cover business, a study trip, a transit on a visa
  that isn't for transit, each goes to the team to check against the government's page before the traveler applies.

**Ready on its own** (`supabase/migrations/20261220100000_visa_ready.sql`, `visa_order_prepared`): when Odelia answered
every line of the government's own online form (all but the passport number), the traveler's email is on it and
nothing was flagged, the order goes from preparing to ready at once and its team task becomes a spot check. Anything
else stays preparing, the task says "finish", and the page says "Prepared. The team checks one thing first". Never a
refunded order, never moved back from ready, and only the visa function can call it (supabase/tests/visa_ready.sql).

**What stays the traveler's.** Placetta prepares; the traveler submits on the government's site, types the passport
number and pays the government's fee. Filing for them would need three things the brief and the law leave to the
founder: an approval for every live submission, each portal's terms on applying for someone else, and, for any US
form, California's immigration consultant bond.

## The search's two fields as dropdowns (Dec 20)

Passport and Going to on /visas open a panel under the field, as Anthropic's and Airbnb's do (site/visas-pick.js, styles
at the end of site/visas.css). The native selects stay as the source of truth: the script draws over them and sets them,
so the page works without it and the build still writes them. Going to opens on the places travelers holding your
passport go most this season, from the founder's research of Dec 20 (outbound tables for 18 markets, seasonal lists for
the world, the United States and China); only the order is used, no number is shown. Typing searches the names in both
languages. Each popular country has a Fluent 3D icon (site/img/visas/i-xx.webp, MIT); the rest show their flag. On a
phone the panel is a sheet over the page. Checked in scripts/visas-page-test.mjs, section 5b.

## A price for each destination (Dec 20, waiting for the founder's approval of the numbers)

The founder asked for "custom pricing for each travel destination". Each sellable route is priced by the kind of visa
it is (src/visas/sell.ts `VISA_PRICES`, `visaKind`): a travel authorization (ETA, K-ETA, EASE) $29 Standard and $49
Express; an eVisa $49 and $89, as before; an embassy or consulate visa (Schengen, China, Brazil, Ireland) $99 and
$179, since it takes a document list, a cover letter and the appointment prepared. A trip Odelia checks first stays
$49 at Standard only. scripts/visa-site.mjs writes `price: [Standard, Express]` on each route and `check` at the top
of site/data/visas.json; the page, the country pages ("From $29") and the checkout read it, and the checkout puts the
kind in the Stripe metadata (`price_kind`), so a paid session is matched against its kind's price. A session from
before has no kind and is checked against the eVisa's. Tests: order_test.ts ("each destination has its own price"),
scripts/visas-page-test.mjs.

And by country (Dec 20, the founder: "have it alter based on the country"): `COUNTRY_PRICES` in src/visas/sell.ts gives
a destination its own price where its visa is more or less work than its kind's usual. China's visit visa is $119 and
$199 (an invitation or itinerary and more documents); India's, Vietnam's, Türkiye's, Egypt's and Indonesia's eVisas are
$39 and $69 (short forms bought in volume). The checkout checks a paid session against its kind and destination; one
from before per-destination prices is checked against the old flat price of its speed. The government's fee is never
in Placetta's price and is named beside it.

## Every country and territory, and the nonprofit rate (2026-12-21)

- Destinations are every ISO 3166 place and Kosovo (251): the passports' countries plus `src/visas/territories.ts`.
  A territory names whose rule applies (`of`) and is checked when ordered; Guam, Puerto Rico, the Virgin Islands, the
  Northern Marianas and the Minor Outlying Islands are held like the United States (federal entry). Vatican City is
  entered only through Rome, so it offers Italy's routes, with Bulgaria's foreign ministry page as the source (`VIA`).
- The nonprofit rate: 25% off Placetta's fee (`NGO_OFF`, never the government's) for staff of a nonprofit, NGO or
  humanitarian organization, named at checkout. The team confirms it before preparing; refund in full when it can't.
  The checkout charges the discounted amount and the webhook refuses any other.

## The sweep, and a checkout already open (2026-12-23)

The founder: "ensure odelia can automate a pipeline after a purchase she works on it directly", "capable of generating
hundreds of visas per day".

- **After the payment, the server finishes the order.** Every three minutes (`visa_tick`) the visa function takes what is
  due, 25 at a time, five side by side, about 500 an hour: a trip that is in with no application mailed is prepared and
  mailed, and tried again when the email fails (twelve times); a traveler who paid and left gets the link back to their
  trip after an hour and once more after a day. Once an hour Stripe's paid visa checkouts are compared with
  `visa_orders`. The order's first email carries the link to the trip too.
- **What still bounds a day.** The mail provider's plan (an order sends about four emails), and the "check and prepare"
  orders, which a person reads the rule for. The traveler still submits, types the passport number and pays the
  government.
- **The press opens a page already made.** Making the Stripe page took 0.65 to 1.4 seconds after the press (measured on the
  live function, 2026-12-23). Now it is asked for once the pay button has been on the screen for 0.7 seconds, or at the
  first touch, and kept for that exact choice (`ready()`, site/visas.js; test:visas, 1a).

## Whether a passport needs one, said first (2026-12-24)

The founder: "make all visas work 100,000x more accurately end to end as intended." The routes were right; whose they were
wasn't asked (docs/LESSONS.md, 2026-12-24). Now a trip is answered in this order, the same on /visas, at its checkout, in
Odelia's answers and on the app's "Get a visa" sheet:

1. **Free movement.** Citizens of the EU, Iceland, Liechtenstein, Norway and Switzerland, between those countries.
2. **The government's own list**, where the library has read one that names the passport: the EU's Annex II (63 countries and
   territories, with the EU's own citizens), Japan's 74, the United Kingdom's ETA list of 83, China's 50, the UAE's,
   Taiwan's and others. Three of them name everyone they cover (`FULL` in src/visas/need.ts), so a passport that isn't on
   the list needs a visa, whatever a record says.
3. **The public record**: `src/visas/need.json`, 199 passports by 199 places. It is made from the Passport Index dataset of
   January 12, 2025 (MIT, src/visas/need.LICENSE.txt) and kept only where the index read again in December 2026 still says
   the same, or where a government's page in the library settles it. Checked against the three complete lists, the record
   agreed on every passport they name and the record has settled: 181 of 181.
   Where the two readings disagree and a government's own page settles it, that page's words are given in the record's
   place, with the page (`GOV_SAYS`): Sri Lanka's ETA is asked for before the trip and not at the border, Americans,
   Canadians and Australians need a visa for Brazil, and Chinese and Indian travelers enter the Philippines without one for
   14 days. Added later that day: Americans stay in Qatar 90 days, Chinese travelers in Brazil 30, Brazilians and Turks enter
   Indonesia, citizens of twelve European countries enter Vietnam until August 14, 2028, Indians get the Maldives' visa on
   arrival, and Australians stay in Chile 90 days.
4. **Neither**: "Odelia reads this one first", free. The rule moved between the two readings, or no record has a line for the
   place (954 pairs, and the small territories). So is a trip where a government's list of who may use its e-visa names a
   passport that today's record lets in without one (Chinese travelers to Russia, Americans to Paraguay): a list of who may
   apply isn't a list of who must.

| Answer | What the page says | Sold |
|---|---|---|
| No visa | "You don't need a visa", how long, where that comes from | Nothing |
| Visa on arrival | "You get this visa on arrival" | Nothing, unless the country also takes the application online first |
| An authorization (ETA, ESTA, K-ETA) | "You need a travel authorization, not a visa", with that government's page | Only where Odelia prepares it and the law allows |
| A visa, and its route is in the library for this passport | The route, "China passport holders need this before they travel" | Its price |
| A visa, and no route in the library is this passport's | "You need a visa for Japan" | Odelia checks and prepares it, $49 |
| A permit, or entry barred or suspended | Says so | Nothing |

**Whose route it is** (`visaServes` in src/visas/sell.ts). A route with no list used to be everyone's. Now each says which need
it answers: an e-visa for listed nationalities (Türkiye, Egypt, India, Laos, Mongolia, Trinidad) only where the record says an
e-visa or a visa on arrival, a K-ETA or ETA-IL only where it says an authorization, Indonesia's and Saudi Arabia's only for the
nationalities on their lists, Ethiopia's and Pakistan's business visas never for a visitor.

**Before landing** (src/visas/arrival.ts, 2026-12-24). Twelve governments ask their visitors to fill in a form online before they
land, visa or none: Thailand's TDAC, the SG Arrival Card, Malaysia's MDAC (not asked of Singaporeans), All Indonesia, the
Philippines' eTravel, Korea's e-Arrival card, China's arrival card (online or at the border), Taiwan's TWAC, India's e-Arrival
card, Cambodia's e-Arrival, the Dominican Republic's E-Ticket and New Zealand's NZTD. The answer says so on /visas, in Odelia's
words, on the app's sheet and on that country's page, with the government's own address, and it is the last step of an
application Odelia prepares. Placetta never charges for one: several of these governments warn of sites that do. Where a
country isn't on that list the page says that some countries ask for one, and doesn't guess which.

**What that government says, beside the answer.** Where a visa is needed and no route here is this passport's, and where a rule
moved, the page shows up to three of the sentences the world researcher keeps for that country (`world_says`, topic visit): its
fee, how long it takes, what else to know, a row each with the page it stands on. The record is still named as what the answer
rests on. The visit topic goes to the front of the researcher's line with 20261224060000_visa_check.sql: 209 of 211 countries had
never been looked at for it.

**What isn't in the read log yet.** The twelve forms' pages and the `GOV_SAYS` sentences were read on 2026-12-24 in the
search engine's copy, not by the reader that stamps a proof. So they carry no "seen at source" stamp or day, and the nightly
re-read doesn't watch them. Next: open each with the reader (`npm run proof:read`) and move them into the library as routes.

**Dates that matter.** Read on 2026-12-24: K-ETA's exemption for 22 countries runs to December 31, 2027 (k-eta.go.kr). China's
visa-free entry runs to December 31, 2028 for 49 countries. The EU's ETIAS hasn't started and has no date. Kazakhstan's QazETA
is free and voluntary until June 30, 2027, so it isn't sold (`HOLD`). Malaysia's visa-free entry for Indian passports ends on
December 31, 2026, so that trip is read first.

**Keeping it true.** `node scripts/visa-need.mjs --check` runs every night (quality.yml): the same table made from that day's
record, against the file. A trip that needs a visa now, or no longer does, opens the issue "Visa rules that moved". The two
government lists added today are proofs like any other, re-read with the rest.

**Jersey and Guernsey** take the United Kingdom's visa, applied for on GOV.UK, so its rule on paid advice goes with them: they
are shown and not sold.

What would still raise it: the government's own list for the next twenty destinations, Brazil's e-visa as a route of its own (it
is sold as "checks and prepares it" until its page has a proof), and the arrival forms' pages in the read log.

## A trip Odelia checks, read by herself (2026-12-24)

"Odelia checks and prepares it", $49, is what a passport that needs a visa is offered where the library has no route for it:
8,890 of the trips on /visas. Until today such an order was a task for the team and an email, and the email is off. Now:

1. The moment it is paid, and at the latest three minutes later (`visa_check_start`, called by the thank-you page's own read
   and by `visa_tick`), the world researcher reads that government's pages for that passport (`check` in
   supabase/functions/research, `visitLens` in its logic.ts). The rules are the ones every country's facts are kept by: the
   government's own site, the words on the page, the numbers in the sentence, and a second reading that agrees.
2. What holds up goes on the order (`visa_orders.checked`, src/visas/checked.ts) and shows on the thank-you page by itself:
   each sentence, the government's own words, the page. Nothing in it is about the traveler, and the page's read by its
   session id never carries their details, only the order's.
3. The trip can be sent before she has finished. Every line of the form is answered at once, and the application is made again
   with her page and rule in it when she has.
4. Three tries, two and a half minutes apart. Where nothing holds up, the page says a person reads it and by which day, and the team's
   task is as it was. The order is never called ready by itself: the team goes over it.

**No email needed.** The prepared application stays on the traveler's device (localStorage, 200 days) and is saved as a file on
a press, so closing the page no longer loses it, on every visa and not only these. The page says "in your inbox" only when the
email went. With the mail off an order waits without using up its tries (`visa_order_wait`) and goes out within the hour once
`RESEND_API_KEY` is set.

To try the reading on any trip without an order: POST `{"check": {"to": "BR", "from": "US"}, "wait": true}` to the research
function with the monitor key, from SQL. It keeps nothing and answers with what it found and what it cost.

## Read while you wait (2026-12-24)

One trip in five on /visas has no answer to give: the rule moved between the two readings of the record, or no record has a
line for the place (about 10,700 of them can be read; the rest are under an embargo or a law on paid advice). Most of those are
between small territories: of 6,016 trips between the 69 passports that travel most and the 93 places they go most, 98.7%
are answered at once (`node scripts/visa-ahead.mjs`). The page said "Odelia
reads this one first, free", took an email, and nobody could write back. Now the traveler presses "Read it now":

- the visa function's `ask` (no order, no email, only the two country codes) goes to `visa_read_ask`
  (20261224070000_visa_reads.sql), which starts the same reading a paid trip gets and answers "reading" until it is done;
- the page asks again every six seconds and then shows what that government says, sentence by sentence with its pages, in the
  place of the answer nobody had. Nothing is sold on it: a price needs an answer that is settled;
- what was found is there for everyone on that passport for three weeks, before they press anything (`world_says` with the
  passport, topic "trip"), and a paid order for the same trip starts with it;
- where she can't confirm it on the government's own pages, the page says so and asks for an email for the team.

**What counts as an answer.** Ten trips read on production on 2026-12-24 showed how a reading goes wrong, and it now works so:

- She starts from the pages the library already reads for that country, then what is held about visiting it, then the visa office's
  own (`checkTrip`), and looks for the traveler's passport by every name it goes by: the country's name in 41 languages and what
  its people are called (`nationals.ts`), so one row among 190 is found. 30 places whose rules another government sets are read on
  that government's pages (`UNDER`: Réunion on France's, Christmas Island on Australia's).
- For 16 countries that list every nationality on one page she looks there first (`LISTS`).
- The second reading says of each sentence whether it answers the question: does this traveler need a visa, or enter without one.
  It has to say for whom (their passport, a list it is on, everyone who comes), and code checks that it does: how an e-visa is
  applied for, said for nobody, isn't an answer. With no such sentence the reading is `part` of one: shown, said to be so, read again after two days, and never given to a paid order.
- Where no page she could open answers it (Japan's and Korea's ministries turn programs away or need a browser), she searches that
  government's own pages and keeps the passages the search cites from them, through the same two readings. The page says "Found by
  Odelia in a search of its own pages. Open the page to confirm."

**One at a time.** An instance has two seconds of processor time and a reading takes up to one and a quarter, so two never start
within ten seconds of each other (`visa_reading_now`, 20261224080000_visa_reads_apart.sql). One that was stopped halfway is
started again after 110 seconds, while the page still waits. A paid trip's three tries are two and a half minutes apart.

To see why a trip has no answer, try it by hand (above, "wait": true): the reply's `refused` lists each sentence the second reading
wouldn't sign and which of its questions it failed.

A reading costs three to thirteen cents. One address may start six an hour and everyone together 150 a day, and a trip where
nothing was found is tried twice a day at most, so a robot can't run up the bill.

**Who waits for a person.** `select jsonb_pretty(public.people_waiting())` lists every paid order she couldn't finish, every plan
paid for and never opened, and every question left on a page in the last week: since when, by when, what to do, which table.
Every half hour, as often as GitHub starts it, and after every push's CI and deploy, .github/workflows/waiting.yml asks whether anyone is waiting and opens an issue when someone new is, so GitHub
writes to the owner with no mail of ours. The repository is public: the issue and its log say only that someone waits.

## Where can we all go? (2026-12-24)

The founder: "Make it 100,000x better people use us, tell their friends because ours is just so easy to use." A visa answer is
looked up once and forgotten. The question a group of friends really has is where all of them can go, and no two of them can
work it out from their own passport. So the page answers that one, and the answer is a thing to send.

**What a traveler sees.** On /visas, right under the search, a globe (`site/globe.js`, `site/world.js`, `site/world.css`): green
where their passport needs no visa, mint where it is done online or on arrival, white where the visa comes first, and the number
of each. A friend's passport takes two taps, and the globe turns to what works for everyone: 113 places need no visa on an
American passport, 44 on a Chinese one, 33 on both. A place opens a card with what each person needs, a heart, and the way to
the rule or to Odelia preparing that visa. The search says it before anything is tapped, too: a word on every shortcut and beside
every place in the list ("No visa", "e-Visa", "Visa first"), and "Bali" or "清迈" finds its country.

**What they send.** "Invite friends" opens the phone's own share sheet with `placetta.com/together#`, ten letters and the passports
so far (`#k3v9x2m7qa.US.CN`): whoever opens it adds their own passport in their own language and marks where they want to go, and
everybody's globe turns within seconds. "Save the picture" draws the globe on its greenest side, the count and a code that opens the
trip, for WeChat, where a picture travels and a link doesn't. Inside an app's own browser a download goes nowhere, so there the
picture is pressed and held, and it is in its own address so that this saves it; an iPhone keeps it from its share sheet. No account,
no names.

**A link that always opens.** The ten letters are the trip as it changes, on our server; the passports beside them are the trip as it
was when it was sent. Where the server can't be reached, or no longer has the trip, the link opens on those, and whoever adds their
passport begins the trip again under the same ten letters, so everyone with the link still meets there.

**The lit globe (2026-12-25).** The founder: "make globe look as good as apple maps but more fun like pampam city, amoamoamo, and
zenly". Two canvases, one on the other. `site/globe-gl.js` draws the ball on the machine's graphics card: the sea by its depth, 238
countries cut out of the ball and standing above it (higher the freer they are, highest when picked), the real mountains as light and
shade, a sun at the top left, the air round the edge. `site/globe.js` draws what stands on it: everyone's animal, a picture on each place
that needs no visa (as many as have room, the best known first), the planes, clouds, and six things that live in the sea and on the ice
and answer when they are tapped. Nothing in it is anyone else's art: the borders and the ground are Natural Earth's (public domain,
`scripts/world-shapes.mjs`, `scripts/globe-ground.py`), the pictures Microsoft's Fluent Emoji (MIT, `site/img/globe/LICENSE`), the
triangulator Mapbox's earcut (ISC, `site/vendor/earcut.min.js`).
- *Closer.* Two fingers, a pinch on a laptop's pad, a double tap, or the buttons. The ball stays the size it is and the eye comes nearer,
  so a globe a phone wide can show one country and is still a globe. Past the first step one finger turns it every way, names appear,
  and there is a button back out. The wheel alone always scrolls the page.
- *Spin.* It goes round twice and stops on a place that asks nobody on the trip for a visa (never one most governments warn their
  people off while there is another), and the place's card opens. "Where shall we go?" is then one press for a table of friends.
- *Weight.* The page starts with the plain globe (world.json, 28 KB on the wire). The lit one is fetched only when the globe is on the
  screen and the browser has a card for it: about 170 KB on the wire, once. It fades in over the plain one.
- *When it can't.* No WebGL2, software drawing, data saver, a card that goes away, or a machine that falls behind even at a softer
  picture: the plain globe stays or comes back, with the same hand, spin, names and pictures.
- To see it on a machine without a card (a test, a container): set `window.plGlobe.force = true` before the globe is made, and start
  Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader`. `npm run test:globe` does, and reads the color of 40 countries
  off the picture against their answers.

**One rule.** Every color is `WAY` in `site/visas.js`, the same answer the search gives, in one word; `npm run test:globe`
compares 54,250 of them. For several people the one with the most to do decides. A place with no settled record is never green:
the line under the globe says how many there are, and how many turn a passport away. "Do not travel" places come last in the row.

**What is kept.** The trip's ten letters, for each person a country code, which of seven kinds of visa they have, the places they marked, and a key made on their phone
that is never shown to anyone (`public.visa_groups`, `visa_group_people`, 20261225010000_visa_groups.sql). No name, no email, no
passport number, no address. One function reads and writes it (`visa_group`): twelve people a trip, 240 changes an hour on a link,
forty new links an hour from one address, 4,000 a day in all, and a trip nobody opens for 180 days is deleted. An empty or failed
answer never takes anyone off the screen.

**The map.** `site/data/world.json` (27 KB as sent) is made by `npm run site:world` from Natural Earth's public-domain shapes
(world-atlas, 50m), with the places the visa library names: France's overseas departments, Svalbard and the Caribbean
Netherlands stand on their own, Crimea with Ukraine. It is drawn on a plain canvas, 16 ms a frame on a phone-sized screen with no
graphics card, holds still when less motion is asked for, and draws nothing while it is off the screen. The faces are
Microsoft's Fluent emoji (MIT, `site/img/friends/LICENSE`).

**Not done.** One order for several travelers: whoever needs a visa opens their own from the same page. Two passports held by one person:
the page says to try each and keep the one that turns more of the globe green.

## Read ahead (2026-12-24)

Of the trips people take most, 77 have no settled answer. Odelia now reads those before anyone asks: `visa_tick` starts the next
one when nobody is waiting for a reading of their own (`visa_ahead`, `visa_ahead_next`, 20261225020000_visa_ahead.sql), twelve a
day at most, about $1.20, and each again after three weeks. What a reading settles goes to the globe, the shortcuts and the list
(`visa_ways`), for everyone on that passport. After a change to the library, `node scripts/visa-ahead.mjs` prints the list again.

**Held to the record.** A reading comes down to one word (`Way` in src/visas/checked.ts). Where today's public record
(`supabase/functions/research/late.json`, written with the library) says otherwise, or the sentence is about somebody else ("all
tourists from outside Africa must"), the reading is kept as part of an answer and settles nothing (`heldTo` in
supabase/functions/research/logic.ts). On December 24 a page for travelers from outside Africa had told Nigerians they need an
authorization for Kenya, which lets them in without one.

## Visas already held (2026-12-25)

Most people who will share a trip here live in the United States: an American, a friend on a student visa, a friend with a green
card. For a day the globe knew about a US visa and nothing else: Mexico turned green for its holder and the United States itself
didn't, and a Chinese traveler with a Schengen visa was still offered a Mexican one for $49, though Mexico's own sentence, quoted on
the page, takes either.

**The rule** (`VISAS_HELD`, `HELD_RULES`, `heldBy`, `heldSays` in src/visas/need.ts; the page's copy is `HELD` and `TAKES` in
site/visas.js, compared on every trip for every visa by `npm run test:visas`). Seven visas: the United States' (a green card counts),
Schengen, the UK's, Canada's, Japan's, Australia's, Ireland's. Each opens:

1. **Its own country.** A US visa is also for Puerto Rico, Guam, the Northern Marianas and the US Virgin Islands; a Schengen visa for
   the 29 countries, Åland, Monaco and the Vatican. Not where that country bars the passport.
2. **The places whose government takes it instead of theirs**, each with that government's sentence, its page, the days where it says
   them, and its conditions in plain words:

| Place | US | Schengen | UK | Canada | Japan | Australia | Ireland |
|---|---|---|---|---|---|---|---|
| Mexico | yes | yes | yes | yes | yes | | |
| Panama | yes | from an EU country | yes | yes | yes | yes | yes |
| Dominican Republic | yes | yes | yes | yes | | | |
| Belize | yes | yes | | yes | | | |
| Albania (not Iranian passports) | yes | from an EU country | yes | | | | yes |
| Montenegro | yes | yes | yes | | | | yes |
| Serbia | yes | yes | yes | | | | yes |
| Georgia | yes | yes | yes | yes | yes | yes | yes |
| Peru (Chinese and Indian passports) | yes | yes | yes | yes | | yes | |
| Costa Rica | yes | | | | | | |

It only ever opens a place: it never changes an answer that needs no visa already, a permit, or an entry that is barred.

| | Passport alone | US visa | Schengen visa | Both |
|---|---|---|---|---|
| China | 44 places with no visa | 56 | 82 | 88 |
| India | 23 | 38 | 64 | 70 |
| An American and a Chinese friend with it | 33 | 43 | 71 | 75 |

**Where it is asked.**

- On /visas, before a price: "Already have one of these visas?" with the ones that do something for that passport and place (Costa
  Rica: "Have a US visa or green card?"). One press shows that government's words and takes the price away; said once, it holds for
  every place, on that device only (`pl-has`, "-US-SCH"). On a phone the bar at the thumb carries no price until the question has
  gone by. Nobody is asked about the visa of the country they are going to; if they have said they have it, the card says so.
- On the globe, "I have a visa" under the traveler's face, "Has a visa" under a friend's, where some visa opens two places of others'
  or eight in all: a short list, how many places each opens on that passport, and a button with the count now. The globe turns to
  the country that gave it and the green runs out from there. Everybody says it for themselves, and for a friend they added; whoever
  joins is asked with their passport.
- In a link: `#k3v9x2m7qa.US.CN-US-SCH`. On the server: `visa_group_people.holds`, the kinds and nothing else
  (20261225050000_visa_group_holds.sql). Never a number, a date or an entry, and never the passport's own country's.
- Odelia: "I have a Chinese passport and a Schengen visa. Do I need a visa for Mexico?" is about Mexico, and the visa is the answer; to
  France, it is what France asks for. "Do I need a Schengen visa for France?" is somebody who has none. Whoever doesn't say they
  have one is told what it would do.
- The app's "Get a visa" sheet, and the ten countries' own pages (/visas/mexico, "With a visa you already have").
- A page for each of the five that open most, for whoever looks it up: `/visas/with-a-us-visa`, `-schengen-`, `-uk-`, `-canadian-` and
  `-japanese-` (`visaHeldPage` in scripts/seo/build.mjs): what it adds to sixteen passports and what each government asks. Its button
  opens the globe with that visa ticked (`/together#has=SCH`).

**Sources.** Read on 2026-12-25 in the search engine's copy of each page, so they carry no "seen at source" stamp, but for the
Dominican Republic's and Belize's, which are sentences the library reads every night. Panama's page prints the old article (several
entries, used before, six more months) above the one that replaced it on 2024-10-28 (Decree 196: a valid visa); for a few hours this
page had the old one. **Next:** `npm run proof:read` on the eight; Costa Rica's list (its page names more visas than the United
States', not read word for word); North Macedonia, Kosovo and Bosnia, which take a Schengen visa for 15 days and whose sentence we
haven't got; Colombia (Resolution 5488 of 2022); the places that give a visa on arrival or online to somebody with one of these
(the Emirates, Turkey, Egypt, Oman), which turn mint and not green.

## From paid to decided (2026-12-29)

The founder: "make visa work as intended, payments and what happens afterwards completely automated." A paid order now ends in
one of two places with nobody in it: the application is ready, sent by the traveler and decided, or the whole fee has gone back.

| State | What moves it on | What the traveler has |
|---|---|---|
| `paid` | the trip, given on the order's page | the page, one email, a reminder after an hour and after a day |
| `preparing` | nothing left to settle | what has to be settled, and the one or two buttons that settle it |
| `ready` | "I've sent it" | the application, the button that types it, the letter for an embassy, two reminders |
| `submitted` | "It's approved" or "It was refused" | the date and the number they were given, and a question every week or so |
| `approved` | the trip | what to check, the arrival card, the calendar file, one email before the flight |
| `refused` | "Fix my answers and send again" | their answers, and nothing more to pay |
| `refunded` | | why, in the page's and the email's same words |

**Settled on the page, not by a team** (`Prepared.blocks`, src/visas/prepare.ts). A line nobody gave holds nothing up: it is said
beside it, with a button that opens the form there. Three things do hold an order: a reason for going that this visa isn't known
to cover (change it, or the fee back), a passport that ends before the trip does, and a rule no government page has confirmed. A
visa with no online form is ready too: the answers, the government's page, and a cover letter whose passport number and signature
are left blank. Answers can be corrected until they are sent; the application is made and mailed again.

**The fee goes back by itself** (`visa_order_owed`, `visa_refund_start`; supabase/functions/visa/refund.ts), only where the page
has always said it does: no visa is needed after all (at once), the rule couldn't be confirmed or the application couldn't be
prepared by its day (when that day is over everywhere on earth). Two more are the traveler's to press: the same trip paid for
twice, and a purpose this visa may not cover. One refund an order: the database remembers it was asked for before Stripe is
asked, Stripe gets a key of the order's own, and an answer that got lost is asked for again every five minutes. After three
refusals `people_waiting()` names it. `VISA_REFUNDS=off` in the function's settings stops them all.

**What Stripe says reaches the order** (supabase/functions/visa/hooks.ts): a refund made by hand closes it and tells the traveler; a
bank's dispute (`charge.dispute.created`) holds it, stops the emails and names it for a person; a payment that matches no order is
on the team's list. An order is recorded at the price its Checkout was opened with, whatever the price list says since.

**Still a person's.** A rule Odelia couldn't read in three tries (a person may answer before the day; if nobody does, the fee goes
back), a dispute, a payment that matches nothing, a refund Stripe keeps refusing, and confirming a nonprofit's rate.

**Still the traveler's, and why.** The passport number and the declaration (theirs to state), the government's fee (paid to it), its
robot check, and pressing send: the portals' terms on applying for somebody else haven't been read, and the page promises it.

**The mail.** Every letter waits until a mail key is set (`RESEND_API_KEY`, Supabase, Edge Functions, Secrets). Until then the page
carries the whole order and says to keep its link, and /visas shows the way back on the same device.

`npm run test:visa-through` runs all of it on the real page, function, webhook and database (scripts/visa-through.mjs).

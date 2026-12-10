# High-cost regulated licenses

Started 2026-12-02. The founder: "can we help with getting money transmitter license, FDA, other top 100 of the United
States, Mexico, South America, European Union, United Kingdom, Canada's most expensive licenses."

## What is in

`src/licenses/major.ts`: 22 licenses, 25 sentences. 11 are United States federal licenses, 13 sentences, each quoted from the Code of Federal
Regulations on ecfr.gov and found there on 2026-12-02. The nightly re-read includes them.

| License | Rule quoted |
|---|---|
| Money services business registration (money transmitter, federal) | 31 CFR 1022.380 |
| FDA drug establishment registration | 21 CFR 207.17 |
| FDA medical device registration and listing | 21 CFR 807.20 |
| FDA food facility registration | 21 CFR 1.225 |
| DEA controlled substances registration | 21 CFR 1301.11 |
| Federal firearms license | 27 CFR 478.41 |
| TTB basic permit to import alcohol | 27 CFR 1.20 |
| Distilled spirits plant | 27 CFR 19.71 |
| Brewer's Notice | 27 CFR 25.61 |
| Tobacco manufacturer's permit | 27 CFR 40.61 |
| Defense trade registration (ITAR) | 22 CFR 122.1 |

Hong Kong, read 2026-12-02 on the regulators' own pages (4 sentences): the money service operator licence (Customs
and Excise), the virtual asset trading platform licence and the licence for a regulated activity (both SFC). A
question that names Hong Kong gets Hong Kong's answer only. Added the same day from FEHD's guide and GovHK: the
liquor licence, the food factory licence, the bakery licence, and the dutiable commodities licence (Customs).

Macau, read 2026-12-02: company registration (IPIM's Q&A, which also says restaurants and factories need their own
licence), business tax registration on Form M/1 at least 30 days before opening (gov.mo), and IAM's food and
beverage establishment licence (its steps and fees are not quoted yet, and it says so).

Mainland China, read 2026-12-02: the business licence (the Market Entity Registration Regulations, gov.cn: no
business before registration) and the food business licence (Food Safety Law article 35), and each city's own way
in, stated only when the question names the city: Shanghai's one-stop portal (one step, one day, no fee, by its own
page), Beijing's e-Window (e窗通), Shenzhen's registration service, and Guangdong's one-form service, which covers
Guangzhou. Beijing's entry is now proved on the Beijing market regulation bureau's own home page and Shenzhen's page reads
without a browser, so the nightly sweep re-reads both. Guangdong's portal still opens only in a browser: the sweep
asks for a new read three weeks before its 90 days run out (src/qa/sweep.ts), so it never lapses unnoticed.

Added the same day, each from the official text: the documents and time limits for the business licence (Market Entity
Registration Regulations articles 16 and 19: on the spot, or within 3 working days) and the food business licence (the
2023 Food Business Licensing and Filing Measures: a decision within 10 working days, valid five years); Macau's food
and beverage licence fee (MOP 6,000), its 35 working days, and that the place may not open before it; Form M/1's
documents, its MOP 200 to 100,000 fine for opening undeclared, and that it does not replace the trade licence; and
Wuhan's market regulation services (registration, new food business licences, Hubei's small catering licence).

How Odelia gets one: `license_rules` (src/live.ts) returns each licence that applies with its agency, where to
apply, the quoted sentence, the day it was seen, and a job: confirm it applies, collect what the agency lists,
prepare in the agency's language (Chinese on the mainland, Chinese or Portuguese in Macau, English or Chinese in
Hong Kong), the owner approves, the owner or a local agent submits, and the receipt, decision and renewal are
recorded. She starts one job per licence with set_plan. Placetta has no filing connection to any of these agencies,
so she never says she filed. A place not in the library comes back `covered: false` with the places that are, and
she says so rather than answering from memory. The same library answers `regulated_license` on the MCP server.

A plain question ("Do I need a money transmitter license?") is answered from the library with no model call
(`src/instantLane.ts`), in the sample workspace too. Each answer says what the entry leaves out and that a licensed
specialist should review a license like this before it is filed.

## Trademarks and forming a company (added 2026-12-03)

Each line is stated by a sentence read on the office's own page that day (`scripts/eval/proof-log.json`, `major:` rows).
Odelia prepares the application and tracks it; the owner, or the local attorney or agent the office requires, submits it.
Placetta has no filing connection to any of these offices.

| Place | Trademark | Forming a company |
|---|---|---|
| United States | USPTO: a business domiciled abroad must be represented by a US-licensed attorney (37 CFR 2.11); $350 a class online (37 CFR 2.6) | With a state, not the federal government (SBA); Delaware: a registered agent, then the Certificate of Incorporation. Other states not verified |
| Mainland China | CNIPA: a foreign person or company must use a trademark agency (Trademark Law, Art. 18; from 2027-01-01 the revised law, Art. 11). Fee and time not verified | Already in (`cn-registration`, the city portals) |
| Hong Kong | IPD: HK$2,000 for one class, HK$1,000 each further class; as little as 6 months | Companies Registry: HK$1,545 online for a company with a share capital, before the business registration fee and levy |
| Macau | DSEDT: an applicant not resident or established in Macau applies through an appointed agent; 1,000 patacas | Already in (`mo-company`) |
| United Kingdom | IPO: "at least £205" | Companies House: £100 online, usually within 24 hours |
| Canada | CIPO: CAD 491.06 for the first class online in 2026 (499.41 in 2027) | Corporations Canada: CAD 200 online, 1 day (federal only) |
| France (added 2026-12-04) | INPI: any person or company may file; €190 for one class online, €40 each further class; an applicant neither domiciled nor established in France, the EU or the EEA files through a representative. Read through WebFetch (the shell can't reach inpi.fr); inpi.fr joined the registry from the French administration's own page for the online service (entreprendre.service-public.gouv.fr R60529), which names INPI and links to it. Time not verified | Not verified |

Not read: the EU (EUIPO refused the request and EUR-Lex returned an empty page), Singapore, Australia, Mexico, Brazil,
Malaysia, the UAE, Saudi Arabia, Spain, Japan and Korea, and France for anything but its trademark. A question that
names one of them gets no answer from the library, where before it was answered with the United States' rule (lesson
of 2026-12-03).

## Patents (added 2026-12-09)

The founder, 2026-12-09: "licenses, permits, trademarks, patents, ein, itin we can all do". Who may file comes first,
and it decides what Placetta does. An applicant may file and prosecute their own case, and a company applying in its own
name must be represented by a registered patent practitioner (37 CFR 1.31, quoted from MPEP 401); only registered
practitioners may represent others in patent matters (37 CFR 11.10). Placetta isn't one, and 35 U.S.C. 33 fines anyone
who holds themselves out as qualified to prepare or prosecute patent applications without being recognized. So:

- Odelia never writes or edits a patent application's description or claims, and nothing says Placetta prepares or
  files patents (the landing says she "lays out every step and fee, and the inventor files it in their own name").
- The library holds the provisional application (`uspto-provisional`, Form PTO/SB/16 (01-25)): no formal claims, not
  examined, and "The 12-month pendency period cannot be extended."; $325, or $130 small entity and $65 micro entity
  (37 CFR 1.16(d), the USPTO's fee schedule, effective January 19, 2025). Odelia fills the cover sheet with what the
  inventor tells her; the inventor files it on Patent Center. Its route is the owner's own (`TEAM_ONLY` in
  `supabase/functions/file/destinations.ts`), never a Placetta specialist.
- `major:us-patent` answers who may file and what the first filing costs. `major:us-patent-nonprovisional` (read the
  same evening) gives the full application's last day (within the provisional's 12 months), its parts and its filing,
  search and examination fees by entity size, with the non-DOCX surcharge; `major:us-design-patent` gives a design's
  single claim, that no provisional exists for one, and its three fees. Each patent entry carries its own last line and
  job, so no answer says Placetta prepares the application (LESSONS 2026-12-09). Not read yet: plant patents, the fees
  that keep a granted patent in force, and filing abroad.

For trademarks the same rule decides who files (the founder, 2026-12-09): an owner based in the US files in their own
USPTO account; one based abroad must be represented by a US attorney (37 CFR 2.11), their own or one the team
introduces. Preparing a trademark application for someone is itself trademark practice under 37 CFR 11.5(b)(2), which
11.14 keeps for attorneys: Odelia fills it from the owner's own answers and the owner signs and files it.

## What is not in, said plainly

- **Most of the state layer.** A money transmitter needs a license in each state it serves. Eight states are in, each
  from its statute or its regulator's page (California, New York, Florida, Texas, Washington, Minnesota, Nevada,
  Ohio), and answer only when the question names the state. California's page was read in a browser because the
  site refuses automated readers, so it stops being stated 90 days after the last browser read. The other 42 states
  are not started. No state's bond, net worth or fee is verified. State liquor licenses: none.
- **Fees, timelines and net-worth or bond amounts** for every entry: no sentence quoted yet, so none is stated.
- **The forms line by line** (FinCEN Form 107, FDA's FURLS screens, ATF Form 7). Odelia can prepare from the
  business facts and track; she cannot yet fill these forms the way she fills the 1,028 mapped ones.
- **Product approvals** (a drug's NDA, a device's 510(k)): a different job from registering the establishment.
- **Hong Kong's other licences** (trust and company service provider, money lender, stored value facility,
  employment agency, travel agent, insurance, restaurant licence): their pages did not load or had no sentence to
  quote on this pass.
- **Zhejiang (Hangzhou, Ningbo).** Every Zhejiang government site tried (zjzwfw.gov.cn, zjamr.zj.gov.cn,
  scjg.hangzhou.gov.cn, zj.gov.cn) refused the server, WebFetch and, earlier, a browser. A question there gets the
  national rules and says plainly that Zhejiang's local steps aren't stated. Hubei's own portal (zwfw.hubei.gov.cn)
  also refused; Wuhan is covered from the city bureau's page.
- **Mainland and Macau details still missing**: fees on the mainland (no national text states one), Macau's company
  registration fee and time, which Macau premises need the licence rather than the registration certificate, and the
  industry licences beyond food (ICP, import and export, medical devices, cosmetics).
- **Mexico, South America, the EU, the UK and Canada.** Not started.
- "Automate the entire flow" is not true for any of these yet. What is true: the rule, who needs it, the agency and
  the source, answered instantly, and a job she prepares and tracks with every step waiting for a yes.

## Suppliers and buyers

Not a library: there is no official list of the world's suppliers to quote. In an account with research on, Odelia
searches the web and returns a short list, each with the company's own website and what she could not confirm, and
drafts the first inquiry for approval (`src/live.ts`, the rule that starts "Suppliers, vendors"). She names only
companies whose page she opened in that turn. The sample workspace has no web and names none. Untested against live
searches: the first real runs need reading.

## America.gov

Read in a browser on 2026-12-02 (it refuses automated readers). It answers questions from official federal, state
and local sites, free, with no sign-in. Its terms forbid automated tools and there is no API for outside developers, so Placetta does not
call it from the product. Its content is public domain, so what is read there by hand can go into the library. Use today: research by hand in the browser. Sending a customer's general government question
there (a passport, Medicare) is a product decision still open.

## Adding one

Same steps as `docs/VISAS.md`: the official page or law, the exact sentence, the reader, then `npm run test:lessons`
(two "major license:" properties).

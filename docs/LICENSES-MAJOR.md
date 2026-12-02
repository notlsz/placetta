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
Guangzhou. Beijing's, Shenzhen's and Guangdong's pages were read in a browser, so each stops being stated 90 days
after that read unless it is read again.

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
- **Zhejiang (Hangzhou) and Hubei (Wuhan).** Their government service portals (zjzwfw.gov.cn, zwfw.hubei.gov.cn) did
  not load from the server or a browser on 2026-12-02. A question there gets the national rules only.
- **Mainland and Macau details**: fees, review times, the documents each agency lists and the industry licences
  beyond food (ICP, import and export, medical devices, cosmetics). Not quoted yet, so not stated.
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

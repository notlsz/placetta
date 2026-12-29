# China (CN)

Wave: Source (sell from outside). Score: to be set (see PLAYBOOK.md section 2). Status: live as source. Owner: founder. Last reviewed: 2026-11-01.
Research: [asia-pacific-middle-east-2026-11.md](../research/asia-pacific-middle-east-2026-11.md).

## Who we beat

Inside China: 代办 agencies bundled with 代理记账 bookkeeping; a foreign-owned company via a lawyer or consultant costs about $3k–8k and 2–4 months. We don't compete there yet.

## The gate

All filings in Chinese; a China-based representative files under an apostilled power of attorney. Inbound openings inside Guangdong, Shanghai, Zhejiang and Hubei are now in scope, partner-only (founder, 2026-12-03; REVENUE.md 5.6): a licensed mainland firm signs and submits. Placetta does not compete head-on with local platforms (Airbnb and Uber precedents).

## How a business opens here

SAMR one-stop service; Shanghai's portal is not fully online. Negative List check, a real lease, bank account 1–2 months.

## Channel, payment, language

WeChat and WeCom for every conversation; Alipay and WeChat Pay; invoices as 发票 for Chinese payers.

Voice: Odelia is spoken to in Mandarin, Cantonese or Shanghainese (上海话), and Shanghainese is written down as Shanghai
writes a message, in standard Chinese. Shanghainese is heard by Azure's wuu-CN once the server has an Azure key, on
Azure's free tier (F0, 5 hours a month, through the API for short audio: voice is free unless the founder turns paying
on) ([Azure language support](https://learn.microsoft.com/azure/ai-services/speech-service/language-support?tabs=stt):
wuu-CN in real time, no phrase list), by Safari on Apple devices (Apple's recognizer lists wuu-CN among its locales,
as [MBS's list of SFSpeechRecognizer locales](https://www.mbsplugins.eu/SpeechRecognitionSupportedLocales.shtml) shows;
not tried on a device yet †), and as Mandarin in Chrome, which says so on screen.

## Corridors

Out: Chinese brands opening in the US, Canada, Australia, UK, Singapore, Malaysia, UAE. Referrers: chambers of commerce, franchise expos, 出海 consultancies, Chinese banks' overseas desks.

## Three moves

1. Sell in Chinese, on WeChat, with RMB pricing and 发票, from outside China.
2. Partner with 3 出海 consultancies and 2 franchise expos as referrers.
3. Turn every US opening into a case study in Chinese, by city.

## Partners

| Role | Name | Terms | Status |
| --- | --- | --- | --- |
| Licensed signer | | | not found |
| Counter runner | | | not found |
| Referrer | | | not found |

## Metrics

| Metric | Bar to graduate | Now |
| --- | --- | --- |
| Plans previewed a month | 300 | |
| Plan to paid | 8% | |
| Approved first try | 85% | |
| Days to approval vs incumbent | 2x faster | |
| Net revenue retention | 110% | |

## Log

- 2026-12-27: the Chinese page alone says 中国品牌 now; the English one said "for Chinese brands" to everybody. The report's three readers are shown as they are
  here: the landlord and the lender read English, headquarters gets the whole spreadsheet in Chinese (`site/does.js`, the app's own files).
- 2026-12-11: the nine US lines sellers from China buy (U.S. agent, trademark registration, declaration of use and assignment, company registration, toy and electronics certificates, design patent, copyright) each have a fill-in-the-blank template (`src/sellerTemplates.ts`): the profile fills what it knows, the seller fills the rest by number in Chinese or English, and the paper is written in code with no model call. Trademark and patent templates are facts sheets for the US attorney or practitioner the USPTO requires. Not verified: what the "US authorized representative" line covers for each seller (built as the FDA U.S. agent designation), and no partner attorney, practitioner or lab is signed.
- 2026-12-07: Mandarin and Cantonese are heard on the person's own device by SenseVoice (3.4% and 9.2% of characters wrong on FLEURS), Shanghainese by Fun-ASR-Nano (31.9% on real Shanghai conversation), free after a one-time download they choose (240 and 264 MB); the audio stays on the device. docs/VOICE.md has the numbers.
- 2026-12-06: voice is free by default (the founder: "I dont want to pay money for these languages"). Shanghainese goes to Azure's free tier (F0, 5 hours a month, kept for it alone) once AZURE_SPEECH_KEY is set; Mandarin and Cantonese stay with the browser; Chinese and English mixed go to Whisper on Groq's free plan once GROQ_API_KEY is set. The paid ears hear only with VOICE_PAID=1.
- 2026-12-06: dictation takes Shanghainese (the founder: "also allow 上海language"). A fifth choice in the voice menu (上海话, "Shanghainese 上海闲话" on an English page). Heard by Azure's wuu-CN when AZURE_SPEECH_KEY is set (no other ear Placetta has takes Wu), by Safari's recognizer on Apple devices, and as Mandarin in Chrome with a line saying so; the editor writes it the way Shanghai writes a message (阿拉 as 我们, 侬 as 你, 明朝 as 明天), and Shanghai's accent in names (chen said as cen) is put back. Not measured on real Shanghainese speech yet: FLEURS has no Wu, and no ear key is set.
- 2026-12-06: the founder's channel map arrived: 30 outbound channels in eight tiers (Shenzhen's 出海e站通 and district hubs, CCFA, CGCC, UCRA, MenuSifu, Guangdong's and Shanghai's provider pools, SelectUSA, GO-Biz, ODI agents, Chowbus, HungryPanda, Fantuan, franchise law firms, Marcum Asia, CARSA, ACCF, 36氪出海, EqualOcean) and the expansion-hub table, kept as sent in [research/china-outbound-channels-2026-12.md](../research/china-outbound-channels-2026-12.md). All †. Open for every government pool: does it list a US-based provider, and what does listing take.
- 2026-12-03: checked row by row in Shenzhen, Shanghai and Wuhan. The fire safety check's row said "shops and restaurants open to the public"; it now says what the Fire Protection Law lists as public gathering places (hotels, restaurants, shopping malls, markets, stations, stadiums, halls, entertainment venues) and that a small shop that is none of these isn't on the list.
- 2026-12-03: Wuhan starts an account from the first screen or a first text ("Coffee shop in Wuhan", "我想在武汉开火锅店") and is in the nightly walk and the browser sign-ups: six steps, the national ones and Wuhan's own portal. Every mainland city the registry names now reads the same way, written in pinyin or Chinese.
- 2026-12-03: Odelia's side for the mainland (Shenzhen, Shanghai, Wuhan and every other city share the national rules). Visas: Hong Kong, Macau and Taiwan residents need no employment permit since 2018 ([gov.cn](https://www.gov.cn/zhengce/2018-08/30/content_5317707.htm)) and are no longer sent to the foreigners' work permit; a business trip gets the M visa and tourism the L visa ([State Council regulations](https://www.gov.cn/zwgk/2013-07/22/content_2452453.htm)). Licences: Shenzhen, Shanghai and Wuhan were already covered at every step (docs/COVERAGE.md); nothing changed there. The scope rule above stands: inbound mainland openings are partner-only.
- 2026-12-03: an account can now start in Shenzhen and Shanghai from the first screen or a first text ("在深圳开奶茶店", "Restaurant in Shanghai"), and the nightly walk holds one in each: six steps apiece, the national ones and the city's own portal, all prepared by Odelia and submitted by the owner or a local agent. Other mainland cities still need the place typed where the plan engine reads it; only these two start from the first screen.
- 2026-12-03: scope change asked by the founder: build out inbound openings inside Guangdong, Shenzhen, Guangzhou, Shanghai, Zhejiang, Wuhan and Hubei (REVENUE.md 5.6). This reverses "selling openings inside China is out of scope" for those regions, partner-only: Odelia prepares in Chinese, a licensed mainland firm (代理记账, law firm) signs and submits. Placetta itself likely needs a mainland entity and ICP filing before serving customers there †. Volumes: Guangdong 36,000 new foreign firms in 2025, Shanghai 6,300+.
- 2026-12-03: trademark entry added from the Trademark Law (a foreign person or company must use a trademark agency). Found on CNIPA: a revised Trademark Law, published 2026-06-26, in force 2027-01-01; the agency rule moves to Article 11 and covers foreigners with no residence or place of business in China. The entry quotes both; switch its main sentence on 2027-01-01 (docs/LEGAL-CHANGES.md).
- 2026-11-01: file created from the 2026-11 research. Facts marked † are unverified; check before quoting.

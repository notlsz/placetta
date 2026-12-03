import { B, type Bi } from "./bi";
import type { Lead, Workspace } from "./model";

/* Finding customers (lead_playbook and save_leads in src/live.ts; the list on Work).

   The idea, in the founder's words (2026-12-03): what they do, the industry they are in, what they want; then look in the
   industries next door. A furniture store's buyers are found through new home sales, real estate agents, builders,
   remodelers and interior designers, because those meet the buyer just before the buyer needs furniture.

   So every search starts from two things, never from a list of "companies like us":
   1. the event that makes someone need the business now (a signed lease, a permit, a franchise agreement), and
   2. the businesses already in the room when it happens (the neighbors), who can refer the buyer or be the buyer.

   This file holds that map for the trades Placetta's customers are in, the same four questions for any other trade, and
   the rules a lead must keep. It names kinds of public sources and how to search for them; it carries an address only
   for a source Placetta has read itself (`read`: the day). Odelia finds the rest on the web and cites the page she opened.

   A lead is a business, or a person in their role at one, as the business or a public record publishes it. Never a
   private individual: a household that bought a home is reached through the agent, builder or designer who serves it,
   not by name. Odelia never contacts a lead: a first message is a draft the owner approves (draft_message). */

/** What happens just before someone needs the business. */
export type Signal = { event: Bi; why: Bi };
/** An industry next door: who meets the buyer first, why, and what to ask of them. */
export type Neighbor = { who: Bi; why: Bi; ask: Bi };
/** Where a signal or a neighbor is written down in public. `find`: words to search with (the place is added to them).
 *  `url` only where Placetta read the page itself, on `read`. */
export type LeadSource = { name: Bi; shows: Bi; find: string; url?: string; read?: string };
/** `playbook`: a built-in playbook (src/skills.ts) that works one of the sources step by step. */
export type Trade = { id: string; name: Bi; match: RegExp; buyers: Bi; signals: Signal[]; neighbors: Neighbor[]; sources: LeadSource[]; opener: Bi; playbook?: string };

const PERMITS: LeadSource = { name: B("The city's building permits", "市政建筑许可记录"),
  shows: B("Who filed for a build-out or a renovation, at which address, with which contractor, and when", "谁在哪个地址申请了装修或改建、施工方是谁、何时申请"),
  find: "building permits open data issued permits search" };
const FILINGS_MN: LeadSource = { name: B("Franchise filings, Minnesota (CARDS)", "明尼苏达州加盟备案（CARDS）"),
  shows: B("Each brand's yearly disclosure document: its current franchisees with store addresses and phones, and those who signed but have not opened", "各品牌每年的披露文件：现有加盟商及门店地址、电话，以及已签约未开业的加盟商"),
  find: "franchise disclosure document Item 20 list of franchisees", url: "https://cards.web.commerce.state.mn.us/franchise-registrations", read: "2026-12-02" };
const FILINGS_WI: LeadSource = { name: B("Franchise filings, Wisconsin", "威斯康星州加盟备案"),
  shows: B("Which franchisors are registered to sell franchises now", "目前有哪些品牌方登记了加盟销售"),
  find: "Wisconsin DFI franchise active filings", url: "https://apps.dfi.wi.gov/apps/FranchiseEFiling/activeFilings.aspx", read: "2026-12-02" };
const LIQUOR: LeadSource = { name: B("The state's pending liquor license applications", "州酒类牌照待审申请"),
  shows: B("Restaurants and bars about to open, with the applicant and the address", "即将开业的餐厅和酒吧，附申请人和地址"),
  find: "alcohol license pending applications new applications report" };
const MEMBERS = (en: string, zh: string, find: string): LeadSource => ({ name: B(`Member directories: ${en}`, `会员名录：${zh}`),
  shows: B("Firms by city, each with its own site and how it asks to be reached", "按城市列出的公司，附官网和联系方式"), find });
const SHOWS = (find: string): LeadSource => ({ name: B("Trade show exhibitor and buyer lists", "展会参展商与买家名单"),
  shows: B("Who is spending to win business in this trade this season", "本季谁在为这一行的生意投入"), find });
const NEWS: LeadSource = { name: B("Opening and expansion news", "开业与扩张新闻"),
  shows: B("Brands announcing new stores, new cities or new partners, usually months before they open", "品牌宣布新店、新城市或新合作方，通常早于开业数月"),
  find: "opening soon new location announced lease signed" };

export const TRADES: Trade[] = [
  { id: "furniture", name: B("Furniture and home furnishings", "家具与家居"),
    match: /\b(furnitur\w*|sofas?|couch\w*|mattress\w*|cabinet\w*|home furnishings?|home decor|lighting|rugs?|flooring|kitchens?\s+cabinets?)\b|家具|家居|沙发|床垫|橱柜|灯具|地毯|定制家/i,
    buyers: B("Households that just moved or renovated, and businesses fitting out a space: offices, hotels, restaurants, model homes, apartment buildings", "刚搬家或装修的家庭，以及正在布置空间的企业：办公室、酒店、餐厅、样板房、公寓楼"),
    signals: [
      { event: B("A home is sold or a new home is finished", "房屋成交或新房交付"), why: B("An empty home is furnished in its first months", "空房在头几个月内配齐家具") },
      { event: B("A renovation permit is filed", "提交了装修许可申请"), why: B("New rooms need new pieces when the work ends", "完工后新空间要添置家具") },
      { event: B("A new apartment building, hotel or office starts leasing", "新公寓楼、酒店或写字楼开始招租"), why: B("Lobbies, model units and offices are bought as one order", "大堂、样板间和办公室通常一次性采购") },
      { event: B("A restaurant or shop files for a build-out", "餐厅或店铺申请装修施工"), why: B("Seating and fixtures are ordered before opening day", "座椅和陈设在开业前订购") },
    ],
    neighbors: [
      { who: B("Real estate agents and brokerages", "房产经纪人与经纪公司"), why: B("They close the sale and are asked what to do next", "他们促成交易，买家常向他们请教后续"), ask: B("A closing gift or a new-owner offer they hand to buyers", "由他们转交给买家的交房礼或新业主优惠") },
      { who: B("Home builders", "住宅开发商与建筑商"), why: B("They know every closing date in a new community and furnish the model homes", "他们掌握新社区每套房的交付日期，并布置样板房"), ask: B("Furnish a model home; be the buyers' furniture partner", "布置样板房；成为购房者的家具合作方") },
      { who: B("Remodelers and general contractors", "装修公司与总承包商"), why: B("They finish the room the furniture goes in", "家具要放的房间由他们完工"), ask: B("A referral fee or trade price for their clients", "给其客户的转介绍费或同行价") },
      { who: B("Interior designers and home stagers", "室内设计师与房屋软装师"), why: B("They choose and order the pieces", "家具由他们选定并下单"), ask: B("A trade program: trade price, samples, fast quotes", "同行合作计划：同行价、样品、快速报价") },
      { who: B("Architects", "建筑师"), why: B("They specify furniture for hotels, offices and restaurants", "他们为酒店、办公室和餐厅指定家具"), ask: B("To be on their list of suppliers for the next project", "进入其下一个项目的供应商名单") },
      { who: B("Property managers and apartment developers", "物业管理公司与公寓开发商"), why: B("They furnish lobbies, model units and furnished rentals", "他们布置大堂、样板间和带家具出租房"), ask: B("A quote for the next building", "为下一栋楼报价") },
      { who: B("Moving companies", "搬家公司"), why: B("They are booked the week a household moves", "家庭搬家的那一周会找到他们"), ask: B("An offer in their move-in pack", "在其入住礼包中放一份优惠") },
    ],
    sources: [PERMITS,
      { name: B("Home builders' own community pages", "建筑商官网的社区页面"), shows: B("New communities, how many homes, and when they close", "新社区、房屋数量和交付时间"), find: "new home communities now selling builder" },
      MEMBERS("designers (ASID), builders (the local home builders association), remodelers (NARI), stagers (RESA)", "设计师（ASID）、建筑商（当地住宅建筑商协会）、装修商（NARI）、软装师（RESA）", "interior designers directory OR home builders association members OR remodelers directory"),
      { name: B("High Point Market exhibitor directory", "高点家具展参展商名录"), shows: B("About 2,000 furniture brands and showrooms: buyers for a maker that supplies brands, and the brands a store competes with", "约 2,000 个家具品牌和展厅：为品牌供货的厂家可在此找买家，门店可在此了解竞品"), find: "High Point Market exhibitor directory", url: "https://highpointmarket.org/exhibitor", read: "2026-12-03" },
      { name: B("New apartment, hotel and office projects", "新公寓、酒店和写字楼项目"), shows: B("Projects breaking ground or leasing, with the developer and the designer", "开工或招租中的项目，附开发商和设计方"), find: "new development breaks ground apartments hotel opening developer" },
    ],
    opener: B("Lead with the room, not the catalog: what their client or buyer needs furnished, by when, and one photo of similar work.", "先谈空间，不谈目录：对方的客户或买家要布置什么、何时要、附一张类似案例的照片。") },

  { id: "food-supply", playbook: "find-franchise-leads", name: B("Supplying restaurants and shops (ingredients, packaging, equipment)", "为餐厅和门店供货（原料、包装、设备）"),
    match: /\b(ingredients?|tapioca|boba|pearls?|syrups?|packaging|cups?|wholesale food|food (supplier|distribut\w*)|restaurant (equipment|suppl\w*)|kitchen equipment|pos system)\b|原料|粉圆|珍珠|糖浆|包装|纸杯|食材|餐饮设备|厨房设备|餐饮供应/i,
    buyers: B("Restaurants, cafes and tea shops that are about to open, and the chains and franchisees opening many", "即将开业的餐厅、咖啡店和茶饮店，以及大量开店的连锁品牌和加盟商"),
    signals: [
      { event: B("A franchisee signs for a store that is not open yet", "加盟商已签约但门店尚未开业"), why: B("They choose suppliers in the months before opening", "他们在开业前几个月选定供应商") },
      { event: B("A liquor license or health permit application is filed", "提交了酒牌或卫生许可申请"), why: B("The opening is weeks or months away", "距离开业还有数周到数月") },
      { event: B("A restaurant build-out permit is filed", "提交了餐厅装修许可申请"), why: B("Equipment and first stock are ordered during the build", "设备和首批原料在施工期间订购") },
      { event: B("A brand announces a new city or country", "品牌宣布进入新城市或新国家"), why: B("It needs local supply before the first store", "首店之前就要有本地供应") },
    ],
    neighbors: [
      { who: B("Franchisor head offices", "加盟品牌总部"), why: B("They approve the suppliers every franchisee must use", "每个加盟商必须使用的供应商由他们批准"), ask: B("To be an approved supplier", "成为指定供应商") },
      { who: B("Restaurant equipment dealers and kitchen designers", "餐饮设备经销商与厨房设计公司"), why: B("They are hired first, at the drawing stage", "他们最早介入，在图纸阶段就被请来"), ask: B("Trade referrals both ways", "互相转介绍") },
      { who: B("Restaurant contractors and architects", "餐厅施工方与建筑师"), why: B("They know each opening date", "他们清楚每家店的开业日期"), ask: B("An introduction to the owner before opening", "开业前引荐店主") },
      { who: B("Commercial real estate brokers and landlords", "商业地产经纪与业主"), why: B("They sign the lease, the earliest signal there is", "租约由他们签下，这是最早的信号"), ask: B("A referral fee per signed store", "每家签约门店的转介绍费") },
      { who: B("Food distributors", "食品分销商"), why: B("They already deliver to the shops you want", "他们已经在给您想要的门店送货"), ask: B("To carry your line", "代理您的产品线") },
    ],
    sources: [FILINGS_MN, FILINGS_WI, LIQUOR, PERMITS, NEWS, SHOWS("restaurant show exhibitors OR franchise expo exhibitors")],
    opener: B("Name their store and its opening, then one thing you can deliver before it: a sample, a price for the first order, a delivery date.", "点出对方的门店和开业时间，再给一件能在开业前交付的事：样品、首单价格、送货日期。") },

  { id: "opening-services", playbook: "find-franchise-leads", name: B("Services for businesses that are opening (licensing, accounting, insurance, signs, fit-out)", "为开业企业提供服务（执照、会计、保险、招牌、装修）"),
    match: /\b(licens\w*|permits?|compliance|accounting|bookkeep\w*|insurance|payroll|signage|signs?|fit-?out|contractor|hvac|hood|cleaning|security systems?)\b|执照|许可|合规|记账|会计|保险|招牌|装修|施工|暖通|排烟/i,
    buyers: B("Owners opening a store, franchisees with a signed agreement, and the head offices behind them", "正在开店的店主、已签约的加盟商，以及他们背后的品牌总部"),
    signals: [
      { event: B("A franchisee signs for a store that is not open yet", "加盟商已签约但门店尚未开业"), why: B("Every permit and service is still to buy", "所有许可和服务都还没买") },
      { event: B("A lease is signed or a \"coming soon\" sign goes up", "签下租约或挂出“即将开业”"), why: B("The build and the licences start now", "施工和办证此时开始") },
      { event: B("A building permit or plan review is filed", "提交了建筑许可或图纸审查"), why: B("Trades and inspections follow within weeks", "各工种和检查会在数周内跟上") },
      { event: B("An operator opens its third store", "经营者开出第三家店"), why: B("It now needs someone to keep every store's renewals", "此时需要有人管好每家店的续期") },
    ],
    neighbors: [
      { who: B("Franchisor head offices", "加盟品牌总部"), why: B("They send every new franchisee to their approved vendors", "他们把每位新加盟商介绍给指定服务商"), ask: B("To be the approved vendor; a three-store trial", "成为指定服务商；先试三家店") },
      { who: B("Commercial real estate brokers and landlords", "商业地产经纪与业主"), why: B("They see the opening first", "他们最先知道要开店"), ask: B("A referral fee per signed store", "每家签约门店的转介绍费") },
      { who: B("Architects, kitchen designers and contractors", "建筑师、厨房设计公司与施工方"), why: B("They run the build and are asked who handles the rest", "施工由他们负责，店主也常问他们其余找谁"), ask: B("Referrals both ways", "互相转介绍") },
      { who: B("Accountants, banks and consultancies that bring brands abroad", "会计师、银行和出海咨询公司"), why: B("They set up the company before the store", "开店之前公司由他们设立"), ask: B("An introduction at the entity stage", "在设立公司阶段引荐") },
    ],
    sources: [FILINGS_MN, FILINGS_WI, PERMITS, LIQUOR, NEWS],
    opener: B("Send the finished thing for their address, not a pitch: the list, the quote or the plan they would otherwise have to ask for.", "直接发给对方针对其地址做好的成品，而不是推销：清单、报价或方案，省去对方开口询问。") },

  { id: "franchise", playbook: "find-franchise-leads", name: B("A brand looking for franchisees or area developers", "招募加盟商或区域开发商的品牌"),
    match: /\b(franchisees?|area developers?|master franchis\w*|franchise (partners?|sales|development)|recruit\w* (franchis|operator)\w*)\b|招商|招募加盟|加盟商|区域代理|总代理/i,
    buyers: B("Operators who already run several stores of another brand, and investors looking for the next one", "已经经营其他品牌多家门店的经营者，以及寻找下一个品牌的投资人"),
    signals: [
      { event: B("An operator reaches 3 or more stores of one brand", "某经营者在一个品牌下开到 3 家以上"), why: B("It has the team and the money to add a second brand", "它有团队和资金再做一个品牌") },
      { event: B("A brand stops growing or closes stores in a region", "某品牌在某地区停止扩张或关店"), why: B("Its operators look for another concept", "其经营者会寻找别的品牌") },
      { event: B("A shopping center or food hall opens leasing", "购物中心或美食广场开始招商"), why: B("Operators there are choosing concepts now", "那里的经营者正在挑选品牌") },
    ],
    neighbors: [
      { who: B("Franchise brokers and consultants", "加盟经纪与顾问"), why: B("Investors ask them which brand to buy", "投资人向他们咨询该买哪个品牌"), ask: B("To list the brand, with a commission per signed deal", "收录本品牌，按签约付佣金") },
      { who: B("Franchise attorneys and lenders", "加盟律师与贷款机构"), why: B("They see buyers before a deal is signed", "他们在签约前就接触到买家"), ask: B("Introductions to operators they trust", "引荐其信任的经营者") },
      { who: B("Commercial real estate brokers", "商业地产经纪"), why: B("They hold the sites operators want", "经营者想要的铺位在他们手里"), ask: B("Sites paired with operators", "铺位与经营者配对") },
    ],
    sources: [FILINGS_MN, FILINGS_WI, SHOWS("franchise expo exhibitors attendees multi-unit franchising conference"), NEWS],
    opener: B("Speak to an operator as an operator: store economics, the territory that is open, and one franchisee they can call.", "以经营者的方式对经营者说话：单店模型、尚可签约的区域，以及一位可以致电的现有加盟商。") },

  { id: "logistics", name: B("Warehousing, freight and fulfillment", "仓储、货运与履约"),
    match: /\b(warehous\w*|3pl|fulfil?lment|freight|forward\w*|logistics|drop.?shipp\w*|customs brok\w*|trucking)\b|仓储|仓库|货运|货代|物流|一件代发|清关|海外仓/i,
    buyers: B("Importers and online sellers shipping goods into a country", "向某国发货的进口商和线上卖家"),
    signals: [
      { event: B("A brand announces it is entering the country", "品牌宣布进入该国"), why: B("Stock has to land before the first sale", "首单之前货要先到") },
      { event: B("A shipment is stopped or refused at the border", "货物在口岸被扣或被拒"), why: B("The importer needs help this week", "进口商本周就需要帮助") },
      { event: B("A seller exhibits at a trade show abroad", "卖家在海外展会参展"), why: B("It is spending to win orders there now", "它正在为当地订单投入") },
    ],
    neighbors: [
      { who: B("Customs brokers and freight forwarders", "报关行与货代"), why: B("They move the goods and are asked where to store them", "货由他们运，客户也问他们放哪里"), ask: B("Referrals both ways", "互相转介绍") },
      { who: B("Sourcing agents and factories", "采购代理与工厂"), why: B("They know which buyers are scaling", "他们知道哪些买家在放量"), ask: B("An introduction to buyers shipping abroad", "引荐出海发货的买家") },
      { who: B("E-commerce agencies and marketplace consultants", "电商代运营与平台顾问"), why: B("They launch the stores that need fulfillment", "需要履约的店铺由他们上线"), ask: B("To be their fulfillment partner", "成为其履约合作方") },
    ],
    sources: [
      { name: B("FDA import refusals", "FDA 进口拒绝记录"), shows: B("Firms whose goods the FDA just refused at the border, with the reason", "货物刚被 FDA 在口岸拒绝的企业及原因"), find: "FDA import refusals data dashboard", url: "https://datadashboard.fda.gov/oii/api/index.htm", read: "2026-10-23" },
      SHOWS("trade show exhibitor list importers"), NEWS,
      MEMBERS("customs brokers and forwarders' associations", "报关与货代协会", "customs brokers association members directory"),
    ],
    opener: B("Name the shipment or the launch, then the one number they care about: days to shelf, or cost per order.", "点出那批货或那次上市，再给对方最在意的一个数字：到货上架天数，或单均成本。") },

  { id: "maker", name: B("A maker or exporter looking for distributors, retailers or brands to supply", "寻找分销商、零售商或品牌客户的厂家与出口商"),
    match: /\b(manufactur\w*|factory|factories|oem|odm|exporters?|private label|distributors?|wholesalers?|resellers?|retail buyers?|stockists?)\b|厂家|工厂|代工|贴牌|出口|经销商|分销|批发|零售商|渠道/i,
    buyers: B("Distributors, retail chains and brands that buy the product line", "采购该产品线的分销商、连锁零售商和品牌"),
    signals: [
      { event: B("A retailer or brand adds the category or enters the region", "零售商或品牌新增该品类或进入该地区"), why: B("It is choosing suppliers now", "此时正在选供应商") },
      { event: B("A buyer exhibits at or attends the trade's show", "买家在行业展会参展或到场"), why: B("Orders for the season are placed there", "当季订单在展会上下") },
      { event: B("A tender or a request for suppliers is published", "发布招标或供应商征集"), why: B("The need and the deadline are stated", "需求和期限都写明了") },
    ],
    neighbors: [
      { who: B("Independent sales rep agencies", "独立销售代理公司"), why: B("They already call on the buyers", "他们已经在拜访这些买家"), ask: B("To carry the line on commission", "以佣金方式代理产品线") },
      { who: B("Distributors of products sold beside yours", "经销相邻品类的分销商"), why: B("Same buyers, no conflict", "同一批买家，没有冲突"), ask: B("To add your line", "加入您的产品线") },
      { who: B("Trade associations and chambers of commerce", "行业协会与商会"), why: B("They run the directories and the buyer meetings", "名录和采购对接会由他们主办"), ask: B("A member introduction or a seat at a buyer event", "会员引荐或采购会席位") },
    ],
    sources: [SHOWS("trade show exhibitor list buyers"), MEMBERS("the trade's association and the distributors' association", "行业协会与分销商协会", "association member directory distributors"),
      { name: B("Government company registers and tenders", "政府企业登记与招标"), shows: B("That a company exists and is trading, and what public buyers are asking for", "企业是否存续经营，以及公共采购方的需求"), find: "company register search OR public tenders procurement notices" }, NEWS],
    opener: B("One line on what you make and for whom, the buyer's own category by name, then samples and the minimum order.", "一句话说明您做什么、为谁做，点出对方的品类，再给样品和起订量。") },
];

/** The same map for a trade this file doesn't hold: four questions Odelia answers from the business's own words and the
 *  web, then saves as a playbook so the next search starts from it. */
export const METHOD: Bi[] = [
  B("Who pays, and who decides? Name the buyer and the role (the owner, the head of development, the designer).", "谁付钱，谁拍板？写明买家和角色（店主、拓展负责人、设计师）。"),
  B("What happens just before they need it? Name three events with a date on them (a lease, a permit, a hire, a launch).", "对方需要之前会发生什么？列出三件带日期的事（租约、许可、招聘、上市）。"),
  B("Who is already in the room when that happens? Name the industries that serve that buyer first.", "那时谁已经在场？列出最先服务该买家的行业。"),
  B("Where is it written down in public? Records, registers, directories, announcements.", "这些在哪里公开可查？记录、登记、名录、公告。"),
];

/** What every lead and every message keeps, said to the model with the map. */
export const LEAD_RULES: string[] = [
  "A lead is a business, or a person in their role at one, as the business's own site or a public record publishes it. Never a private individual: no home buyer or homeowner by name, no home address, no personal phone or email. To reach households, find the businesses that serve them (the neighbors) instead.",
  "Save only a company whose page you opened in this turn, with that page as its source and why now: the event and its date. Rank by how recent the event is. Never a company from memory.",
  "Say what you could not confirm (still trading, the right person, a date). A reach detail the page doesn't state is left out, never guessed.",
  "An event older than about 90 days is stale: read the page again and save it only if it still holds. A company already on the list, a customer included, is never looked up or written to again.",
  "You never contact a lead. A first message is draft_message for the owner's approval: it names the event, offers one useful thing, has an honest subject, the business's postal address and a way to opt out. No texts and no calls.",
  "Outside the US, say that email rules differ by country (some need consent first, also between businesses) before the owner sends.",
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9一-鿿]+/g, " ").trim();

/** The trades a business's own words name, best first (the trade whose words appear most). */
export function tradesFor(text: string): Trade[] {
  const hits = TRADES.map(t => ({ t, n: (text.match(new RegExp(t.match.source, "gi")) ?? []).length })).filter(x => x.n > 0);
  return hits.sort((a, b) => b.n - a.n).map(x => x.t);
}

/** What lead_playbook returns: the map for the trade, or the four questions when the library doesn't hold it. */
export function leadPlan(what: string, wants: string, place: string) {
  const hits = tradesFor(`${what} ${wants}`).slice(0, 2);
  const where = place.trim();
  const src = (s: LeadSource) => ({ source: s.name.en, shows: s.shows.en, search: where ? `${s.find} ${where}` : s.find, ...(s.url ? { url: s.url, read: s.read } : {}) });
  if (!hits.length) return { covered: false as const,
    method: METHOD.map((m, i) => `${i + 1}. ${m.en}`),
    note: "Placetta's lead library doesn't hold this trade yet. Answer the four questions from what the business told you and what you read on the web, search from the events and the neighbors (never from a list of similar companies), and when the search worked, skill_save the map (kind workflow: the buyers, the events, the neighbors, the sources that had results) so the next search starts from it.",
    rules: LEAD_RULES };
  return { covered: true as const,
    trades: hits.map(t => ({ id: t.id, trade: t.name.en, buyers: t.buyers.en,
      events_that_make_them_buy_now: t.signals.map(s => ({ event: s.event.en, why: s.why.en })),
      neighbors: t.neighbors.map(n => ({ who: n.who.en, why_they_know_first: n.why.en, ask_them_for: n.ask.en })),
      where_to_look: t.sources.map(src), first_message: t.opener.en,
      ...(t.playbook ? { playbook: `skill_read ${t.playbook}: how to read a brand's franchise filing for the franchisees who signed and have not opened` } : {}) })),
    how: "Work the events first (a buyer with a date beats a name on a list), then the neighbors (one partner sends many buyers). For each: search with the words given plus the place, open the page, and save_leads what it shows. Aim for ten good leads, not fifty names.",
    rules: LEAD_RULES };
}

export type LeadIn = { name?: unknown; what?: unknown; place?: unknown; why_now?: unknown; source_url?: unknown; reach?: unknown; via?: unknown; kind?: unknown; private_person?: unknown };
const s = (v: unknown, max: number) => (typeof v === "string" ? v : "").trim().slice(0, max);
export const LEAD_KINDS = ["customer", "partner", "supplier"] as const;
export const LEAD_STATUS = ["new", "drafted", "contacted", "replied", "won", "no"] as const;

/** Why a lead can't be saved, in words that tell the model what to fix. Empty when it can. */
export function leadProblems(l: LeadIn): string[] {
  const out: string[] = [];
  const name = s(l.name, 160), why = s(l.why_now, 400), url = s(l.source_url, 600), reach = s(l.reach, 300);
  if (name.length < 2) out.push("name: the company's name is required");
  if (l.private_person === true) out.push("private_person: a lead is a business, never a private individual. Save the business that serves them instead");
  if (!/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(url)) out.push("source_url: the page you opened that shows this lead, starting with https://");
  if (why.length < 12) out.push("why_now: the event that makes them need this now, with its date when the page gives one");
  // a street address of a home, or a phone with no page behind it, has no place here: reach is what the business publishes
  if (/\b(home address|personal (cell|phone|email)|lives at|residence)\b/i.test(`${reach} ${why}`)) out.push("reach: only how the business itself asks to be reached; nothing personal");
  return out;
}

const keyOf = (name: string, place: string) => `${norm(name)}|${norm(place).split(" ").slice(0, 3).join(" ")}`;
/** A lead already on the list: the same name in the same place, or the same name from the same page. */
export function twinOf(have: Lead[], name: string, place: string, source: string): Lead | undefined {
  const k = keyOf(name, place), n = norm(name);
  return have.find(x => keyOf(x.name, x.place ?? "") === k || (norm(x.name) === n && (x.source === source || !place.trim() || !(x.place ?? "").trim())));
}

export const LEADS_MAX = 300;
/** Add leads to the workspace, newest first; one already there keeps its status and takes the newer reason. */
export function addLeads(w: Workspace, ins: LeadIn[], today: string, id: (base: string) => string): { w: Workspace; added: Lead[]; already: string[] } {
  let list = [...(w.leads ?? [])];
  const added: Lead[] = [], already: string[] = [];
  for (const l of ins) {
    const name = s(l.name, 160), place = s(l.place, 120), source = s(l.source_url, 600);
    const twin = twinOf(list, name, place, source);
    if (twin) { already.push(twin.name); list = list.map(x => (x.id === twin.id ? { ...x, why: s(l.why_now, 400) || x.why, source: source || x.source, reach: s(l.reach, 300) || x.reach } : x)); continue; }
    const kind = (LEAD_KINDS as readonly string[]).includes(s(l.kind, 20)) ? (s(l.kind, 20) as Lead["kind"]) : "customer";
    const lead: Lead = { id: id("lead"), name, kind, why: s(l.why_now, 400), source, status: "new", found: today,
      ...(s(l.what, 200) ? { what: s(l.what, 200) } : {}), ...(place ? { place } : {}), ...(s(l.reach, 300) ? { reach: s(l.reach, 300) } : {}), ...(s(l.via, 120) ? { via: s(l.via, 120) } : {}) };
    added.push(lead); list = [lead, ...list];
  }
  return { w: { ...w, leads: list.slice(0, LEADS_MAX) }, added, already };
}

/** The list as Odelia sees it at the start of a run: how many, and the names, so she never looks one up twice. */
export const leadsBrief = (w: Workspace) => {
  const list = w.leads ?? [];
  if (!list.length) return undefined;
  const worked = whatWorked(list);
  return { total: list.length, new: list.filter(l => l.status === "new").length, names: list.slice(0, 60).map(l => (l.place ? `${l.name} (${l.place})` : l.name)),
    ...(worked.length ? { what_worked: worked, note: "Lean the next search on the ways that got replies or customers." } : {}) };
};

/** Which way of finding leads paid off: by `via` (the record or the neighbor industry), how many were found, how many
 *  replied and how many became customers; only the ways with a reply, the best first. What the next search leans on. */
export function whatWorked(list: Lead[]): { via: string; found: number; replied: number; customers: number }[] {
  const by = new Map<string, { via: string; found: number; replied: number; customers: number }>();
  for (const l of list) {
    const via = (l.via ?? "").trim(); if (!via) continue;
    const k = norm(via), row = by.get(k) ?? { via, found: 0, replied: 0, customers: 0 };
    row.found++; if (l.status === "replied" || l.status === "won") row.replied++; if (l.status === "won") row.customers++;
    by.set(k, row);
  }
  return [...by.values()].filter(r => r.replied > 0).sort((a, b) => b.customers - a.customers || b.replied / b.found - a.replied / a.found).slice(0, 5);
}

export const STATUS_WORDS: Record<Lead["status"], Bi> = {
  new: B("New", "新线索"), drafted: B("Message drafted", "已起草信息"), contacted: B("Contacted", "已联系"), replied: B("Replied", "已回复"), won: B("Customer", "已成交"), no: B("Not now", "暂不考虑"),
};
/** The next step a person marks on a lead, in order; nothing after a customer or a no. */
export const nextStatus = (st: Lead["status"]): Lead["status"] | null =>
  st === "new" || st === "drafted" ? "contacted" : st === "contacted" ? "replied" : st === "replied" ? "won" : null;

/** What a person asks Odelia when they press "Draft a message" on a lead. */
export const draftAsk = (l: Lead): Bi => B(
  `Draft a first message to ${l.name}${l.place ? ` (${l.place})` : ""} for my approval. Why now: ${l.why}${l.reach ? ` Reach: ${l.reach}.` : ""} Source: ${l.source}`,
  `为 ${l.name}${l.place ? `（${l.place}）` : ""} 起草第一封信息，等我确认。时机：${l.why}${l.reach ? ` 联系方式：${l.reach}。` : ""} 来源：${l.source}`);

/** The sample workspace has no web: the map for the trade a question names, in plain lines, and never a company. */
export function sampleAnswer(text: string): Bi[] {
  const t = tradesFor(text)[0];
  if (!t) return [
    B("Tell me three things: what you sell, who buys it, and what you want (customers, resellers or partners).", "请告诉我三件事：您卖什么、谁会买，以及您想要什么（客户、经销商还是合作方）。"),
    B("Then I look where your buyers show up first: the events that make them need you, and the businesses that meet them before you do.", "然后我会去买家最先出现的地方找：让他们需要您的事件，以及比您更早接触他们的行业。"),
    B("In your account I search the web and save each lead with the page it came from. This sample workspace has no web search, so I won't name a company here.", "在您的账户中，我会联网搜索，并把每条线索连同出处页面一起保存。此示例空间不能联网，所以这里不会列出任何公司。"),
  ];
  return [
    B(`For ${t.name.en.toLowerCase()}, I start from what happens just before someone buys: ${t.signals.slice(0, 3).map(x => x.event.en.toLowerCase()).join("; ")}.`, `对于${t.name.zh}，我从购买之前发生的事入手：${t.signals.slice(0, 3).map(x => x.event.zh).join("；")}。`),
    B(`Then the businesses that meet your buyer first: ${t.neighbors.slice(0, 5).map(x => x.who.en.toLowerCase()).join(", ")}.`, `再找最先接触您买家的行业：${t.neighbors.slice(0, 5).map(x => x.who.zh).join("、")}。`),
    B("Tell me the city or country. In your account I search the public records and directories for it and save each lead with its page. This sample workspace has no web search, so I won't name a company here.", "请告诉我城市或国家。在您的账户中，我会搜索当地的公开记录和名录，并把每条线索连同页面保存。此示例空间不能联网，所以这里不会列出任何公司。"),
  ];
}

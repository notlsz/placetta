/* The license that makes a trade that trade. A plan lists what any business files, and for most trades their own license too; where it
   doesn't, the answer would read as if there were none. Each line here is a trade, what its license is called when the plan has it,
   and who decides it when the plan hasn't: a name and an office, and nothing we haven't read. (40 trades asked in turn, 2026-12-30:
   17 came back without theirs.) United States only, unless it says everywhere. */
import { B } from "../bi";
import { L, who, type AskRow } from "./rows";
import type { C } from "./index";
import type { Lent } from "./more";

type Own = [trade: RegExp, has: RegExp, row: (c: C) => AskRow[], everywhere?: 1];
export const owns = (h: Lent): ((c: C, line: string, rows: AskRow[]) => AskRow[]) => {
  const st = (c: C, en: string, zh: string) => h.dept(c, en, zh), some = "where the city or state asks for one", zhSome = "视州市要求";
  const OWN: Own[] = [
    [/\b(?:barber ?shops?|barbers?|(?:hair|nail|beauty|lash|brow|eyelash|waxing|braiding|blow ?dry) (?:shops?|salons?|studios?|bars?|parlou?rs?)|salons?|hairdress\w+)\b/i, /salon|barber|cosmet|nail|establishment/i, c => (/\b(?:dog|cat|pet)\b/i.test(c.t) ? [] : [who("salon", B("Shop license for a salon or barbershop", "美容美发店执照"), st(c, "cosmetology and barber board", "美容美发管理委员会"))])],
    [/\b(?:dog|cat|pet|puppy) ?(?:day ?care|boarding|groom\w*|hotel|stores?|shops?|spa|sitting)\b|\bkennels?\b|\bcat caf[eé]s?\b/i, /kennel|animal|\bpet\b/i, c => [who("kennel", B(`Kennel or pet business permit, ${some}`, `犬舍或宠物业务许可（${zhSome}）`), h.near(c))]],
    [/\bhome (?:health|care)(?: aide)? (?:agency|business|company|service)\b|\bcaregiver agency\b/i, /home (?:health|care)/i, c => [who("homecare", B("Home care agency license", "居家护理机构执照"), st(c, "health department", "卫生部门"))]],
    [/\bmoving (?:company|business|service)\b|\bmovers\b/i, /mover|household goods/i, c => [who("mover", B("Mover's license, for moves inside the state", "州内搬家执照"), st(c, "transportation or consumer regulator", "交通或消费者主管部门")), ...L("USDOT number (Form MCS-150)")]],
    [/\b(?:gas|petrol|fuel|filling) stations?\b/i, /tank|fuel/i, c => [who("tanks", B("Registration of the underground fuel tanks", "地下储油罐登记"), st(c, "environmental agency", "环境主管部门"))]],
    [/\bhotels?\b|\bmotels?\b|\bhostels?\b|\bbed (?:and|&) breakfast\b|\bb&b\b|\bresorts?\b/i, /lodging|hotel|innkeep|hostel|alojamento|tourist|accommodation|hosped/i, c => [who("lodging", B("Lodging license", "住宿业执照"), st(c, "health or lodging regulator, or the city", "卫生或住宿主管部门，或所在城市"))]],
    [/\bcar rental\b|\brental cars?\b|\brent(?:ing)? cars\b/i, /rental|vehicle/i, c => [who("carrent", B(`Vehicle rental license, ${some}`, `车辆租赁执照（${zhSome}）`), st(c, "motor vehicle or revenue agency", "机动车辆或税务部门"))]],
    [/\b(?:debt )?collection agency\b|\bdebt collect\w*\b/i, /collection agency|collector/i, c => [who("collect", B(`Collection agency license, ${some}`, `催收机构牌照（${zhSome}）`), st(c, "financial or consumer regulator", "金融或消费者主管部门"))]],
    [/\bslaughter ?houses?\b|\babattoir\b|\bmeat ?(?:pack\w*|process\w*|plant)\b/i, /inspection|meat/i, () => [who("fsis", B("Grant of federal meat inspection, or the state's own", "联邦或州肉类检验许可"), B("Food Safety and Inspection Service, U.S. Department of Agriculture", "美国农业部食品安全检验局"), "https://www.fsis.usda.gov")]],
    [/\bdairy (?:farm|plant)?\b|\bcreamery\b/i, /dairy|milk/i, c => [who("dairy", B("Dairy license", "乳业执照"), st(c, "agriculture department", "农业部门"))]],
    [/\bparking (?:garages?|lots?)\b/i, /parking/i, c => [who("parkinglot", B(`Parking facility license, ${some}`, `停车场执照（${zhSome}）`), h.near(c))]],
    [/\bswim(?:ming)? (?:school|club|lessons)\b|\bwater ?park\b|\bpublic pool\b/i, /pool/i, c => [who("pool", B("Public pool permit", "公共泳池许可"), st(c, "health department, or the county's", "卫生部门或县卫生部门"))]],
    [/\brecycling (?:center|business|company|plant)\b|\bjunk ?yard\b|\bscrap (?:yard|metal)\b/i, /recycl|scrap|solid waste|junk/i, c => [who("recycle", B("Recycling or solid waste permit", "回收或固体废物许可"), st(c, "environmental agency", "环境主管部门"))]],
    [/\b(?:wedding|event|concert|music) venue\b|\bevent space\b|\btheat(?:er|re)s?\b|\barena\b|\bnight ?clubs?\b|\bescape rooms?\b|\barcades?\b|\bbowling\b|\btrampoline\b|\bclimbing gym\b|\bcomedy club\b/i, /assembly|occupancy load|entertainment|amusement/i, c => [h.city(c, "assembly", B("Permit for a place where people gather", "公众聚集场所许可"), ["fire department", "消防部门"])]],
    [/\bthrift\b|\bsecond-?hand\b|\bconsignment\b|\bantiques?\b|\bused (?:clothing|goods|furniture)\b|\bbuy gold\b/i, /second-?hand|used goods|thrift/i, c => [who("secondhand", B(`Secondhand dealer license, ${some}`, `旧货经营执照（${zhSome}）`), h.near(c))]],
    [/\bchiropract\w*\b|\bdent(?:al|ists?)\b|\bmedical (?:office|practice|clinic|spa)\b|\bdoctor'?s? office\b|\bclinics?\b|\bphysical therapy\b|\bacupunct\w*\b|\boptomet\w*\b|\btherapy practice\b|\bdermatolog\w*\b|\bpediatric\w*\b/i, /clinician|practitioner|dental|dentist|facility|clinic|physician|medical/i, c => [who("clinician", B("Each clinician's own license", "每位医务人员的执业资格"), st(c, "health licensing board", "卫生执业许可委员会"))], 1],
    [/\baccounting firm\b|\bcpa firm\b|\btax prep\w*\b/i, /accountan|cpa|preparer/i, c => [who("cpafirm", B("Firm permit, to practice as certified public accountants", "注册会计师事务所许可"), st(c, "board of accountancy", "会计委员会"))]],
    [/\b(?:architecture|engineering|surveying) firm\b/i, /architect|engineer/i, c => [who("firmreg", B("Registration of the firm, and of who signs the drawings", "事务所及签图负责人注册"), st(c, "licensing board for the profession", "相应执业委员会"))]],
    [/\bproperty management\b/i, /broker|property manag/i, c => [who("pm", B(`Property manager's or broker's license, ${some}`, `物业管理或经纪执照（${zhSome}）`), st(c, "real estate commission", "房地产委员会"))]],
    [/\b(?:private investigat\w*|detective agency)\b/i, /investigat/i, c => [who("pi", B("Private investigator agency license", "私家调查机构执照"), st(c, "licensing agency for investigators", "调查行业执照主管部门"))]],
    [/\bdriving school\b/i, /driving school|driver/i, c => [who("driveschool", B("Driving school license", "驾校执照"), st(c, "motor vehicle agency", "机动车辆管理机构"))]],
    [/\bflight school\b|\bsky ?div\w*\b|\bhelicopter tours?\b|\bhot air balloon\b/i, /pilot|air/i, () => [who("faa-ops", B("The operation's own certificate or approval", "运营证书或批准"), B("Federal Aviation Administration", "美国联邦航空管理局"), "https://www.faa.gov")]],
    [/\btour (?:compan(?:y|ies)|operators?|business|agency)\b|\bsightseeing\b|\btour bus\b/i, /tour|travel/i, c => [who("tour", B(`Tour operator's license, ${some}`, `旅游经营执照（${zhSome}）`), c.us ? h.near(c) : st(c, "tourism authority", "旅游主管部门"))], 1],
    [/\b(?:psychedelic|psilocybin|magic mushrooms?)\b/i, /psilocybin|natural medicine/i, c => [who("psilocybin", B("License for a psilocybin center, where the state allows one", "裸盖菇素服务中心执照（如州法允许）"), c.st === "OR" ? B("Oregon Health Authority", "俄勒冈州卫生局") : st(c, "health department", "卫生部门"))]],
    [/\b(?:fertility|ivf|sperm bank|egg bank|cord blood)\b/i, /tissue/i, () => [who("tissue", B("Registration as a tissue establishment", "人体组织机构登记"), B("U.S. Food and Drug Administration", "美国食品药品监督管理局"), "https://www.fda.gov")]],
    [/\beggs?\b/i, /\begg/i, c => [who("eggs", B(`Egg license, ${some}`, `禽蛋经营执照（${zhSome}）`), st(c, "agriculture department", "农业部门"))]],
    [/\b(?:surf|kayak|paddle ?board|beach (?:yoga|volleyball|fitness)|scuba|snorkel\w*) (?:school|lessons?|camp|tours?|rentals?|company|business|classes)\b/i, /beach|commercial use/i, c => [h.city(c, "beachuse", B("Permit to teach or rent on the beach", "海滩经营许可"), ["parks and beaches office", "公园与海滩管理部门"])]],
    [/\b(?:cart|truck|stand|kiosk|vendor)\b.{0,24}\b(?:in|at) (?:the )?(?:\w+ )?(?:park|plaza|beach)\b/i, /concession/i, c => [h.city(c, "concession", B("Concession, to sell inside the park", "公园内经营特许"), ["parks department", "公园管理部门"])]],
    [/\b(?:delivery|sidewalk) robots?\b|\brobot deliver\w*\b/i, /delivery device|robot/i, c => [who("pdd", B("Authorization for robots on the sidewalk, where the state or city asks for one", "人行道配送机器人许可（视州市要求）"), st(c, "transportation department", "交通部门"))]],
    [/\b(?:scooter|bike|e-?bike) (?:share|sharing|rental)s?\b|\brent(?:ing)? (?:out )?(?:e-?)?(?:scooters|bikes)\b/i, /shared|scooter|bike/i, c => [h.city(c, "scooters", B("Shared vehicle permit, for the street", "共享车辆街道投放许可"), ["transportation department", "交通部门"])]],
    [/\b(?:campground|rv park|glamping)\b/i, /campground|rv/i, c => [who("campground", B("Campground license", "营地执照"), st(c, "health department", "卫生部门"))]],
    [/\bmarina\b|\bboat ?yard\b/i, /corps|marina/i, () => [who("usace", B("Permit to build in the water", "水域施工许可"), B("U.S. Army Corps of Engineers", "美国陆军工程兵团"), "https://www.usace.army.mil")]],
    [/\blocksmiths?\b|\balarm (?:company|installer)\b/i, /locksmith|alarm/i, c => [who("locksmith", B(`Locksmith or alarm license, ${some}`, `锁匠或报警安装执照（${zhSome}）`), st(c, "licensing agency", "执照主管部门"))]],
    [/\bbutcher(?:'?s)?\b|\bfish ?mongers?\b|\bseafood market\b/i, /food|health|retail/i, c => [who("retailfood", B("Retail food license", "零售食品执照"), st(c, "agriculture or health department", "农业或卫生部门"))]],
  ];
  return (c, line, rows) => (!c.place ? [] : OWN.flatMap(([re, has, row, all]) => ((c.us || all) && re.test(line) && !rows.some(x => has.test(`${x.id} ${x.name.en}`)) ? row(c) : [])));
};

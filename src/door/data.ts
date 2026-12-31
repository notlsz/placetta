/* At the door: what the person on shift does when someone official walks in, or someone is hurt.

   The moment every shop fears: an inspector comes in, the owner is away, and the one at the counter is new. What they ask
   the owner by phone is always the same three things: where is the certificate, what do I say, who do I call. This file is
   those answers, in short steps, in the languages kitchens speak. No model writes any of it, so it is there in no time and
   never makes anything up; each rule stands on the agency's own page (SOURCES), and scripts/door-test.ts holds it to that.

   How it is written: one thing to do per step, as you'd say it to a frightened friend. The English their phone says is
   always shown with what it means, so nobody says a thing they don't understand. {boss} is the person the sign names. */

export type T = { en: string; es: string; zh: string };
const t = (en: string, es: string, zh: string): T => ({ en, es, zh });

export type KindId = "emergency" | "health" | "fire" | "building" | "labor" | "safety" | "alcohol" | "immigration" | "police" | "papers" | "unsure";
export type PaperId = "permit" | "manager" | "handler" | "report" | "temps" | "pest" | "business" | "extinguisher" | "hood" | "firepermit" | "occupancy" | "co" | "bpermit" | "posters" | "comp" | "payroll" | "injury" | "chemicals" | "liquor" | "tobacco";
/** Where a rule or a paper applies: a state, or New York City (which is also in NY). */
export type Place = "CA" | "NY" | "NYC";

export type Step = {
  id: string;
  do: T;
  how?: T;
  /** The English their phone says for them, and what it means. */
  say?: { en: string; es: string; zh: string };
  /** What the screen adds to the words: the papers to show, a photo to take, the number to call, "I speak Mandarin." */
  with?: "papers" | "photo" | "call" | "911" | "tongue";
  src?: SourceId[];
  only?: Place[];
  not?: Place[];
  /** When the one holding the phone is who the sign calls: the owner, at their own counter. What changes for them, or
   *  false for a step they don't take ("Call Mei", to Mei). */
  own?: false | Partial<Pick<Step, "do" | "how" | "say" | "with">>;
};
export type Kind = { id: KindId; /** its picture, site/img/3d/<pic>.webp; the phone has them all in one, who.webp, in this order (scripts/art/emoji) */ pic: string; name: T; /** what their badge or car says */ badge: string; papers: PaperId[]; steps: Step[] };

/* ------------------------------ the agencies' own pages ------------------------------ */

export type SourceId = "nyc-rights" | "nyc-blue" | "lac-fake" | "lac-inspect" | "sac" | "dol44" | "ny-ls13" | "osha" | "ice-i9" | "ca-450" | "ca-gobiz" | "ca-kyr" | "sf-911" | "fdny";
/** `says`: the page's own words, short, for the rule that rests on it. Read on 2026-12-25. */
export const SOURCES: Record<SourceId, { name: string; url: string; says: string }> = {
  "nyc-rights": { name: "New York City, Food Service Establishment Business Owner's Bill of Rights", url: "https://a860-gpp.nyc.gov/downloads/6q182m58b?locale=en", says: "inspectors identify themselves and say why they came; help in other languages" },
  "nyc-blue": { name: "NYC Health, What to Expect When You're Inspected", url: "https://www.nyc.gov/assets/doh/downloads/pdf/rii/blue-book.pdf", says: "unannounced, any time food is made or the doors are open; offering an inspector money or gifts is a crime; a printed report at the end" },
  "lac-fake": { name: "Los Angeles County Public Health, Beware: Health Inspector Imposters", url: "https://admin.publichealth.lacounty.gov/EH/posts/2018/09/01/beware-health-inspector-imposters.htm", says: "a real inspector shows a photo ID, takes no payment and sells nothing" },
  "lac-inspect": { name: "Los Angeles County Public Health, Restaurant and Retail Food Inspections", url: "https://publichealth.lacounty.gov/eh/inspection/restaurant-retail-food-inspection.htm", says: "checks the food protection manager certificate and food handler cards; emails the report to the owner" },
  sac: { name: "Sacramento County, Surviving the Health Inspection", url: "https://emd.saccounty.gov/EH/FoodProtect-RetailFood/Documents/surviving%20the%20health%20inspection.pdf", says: "Train employees when to hit the panic button" },
  dol44: { name: "US Department of Labor, Fact Sheet #44: Visits to Employers", url: "https://www.dol.gov/agencies/whd/fact-sheets/44-flsa-visits-to-employers", says: "present official credentials; interviews in private; payroll and time records; no one may be punished for talking" },
  "ny-ls13": { name: "New York State Department of Labor, Labor Standards and Your Business (LS13)", url: "https://forms.labor.ny.gov/WP/LS13.pdf", says: "no appointment needed; workers are interviewed alone; interpreters offered" },
  osha: { name: "OSHA, Fact Sheet: OSHA Inspections", url: "https://www.osha.gov/sites/default/files/publications/factsheet-inspections.pdf", says: "credentials with a photograph and a serial number; a death reported within 8 hours, a hospital stay, an amputation or a lost eye within 24" },
  "ice-i9": { name: "ICE, Form I-9 Inspection", url: "https://www.ice.gov/factsheets/i9-inspection", says: "at least three business days to produce the Form(s) I-9" },
  "ca-450": { name: "California Labor Commissioner and Attorney General, AB 450 questions and answers", url: "https://www.dir.ca.gov/dlse/AB_450_QA.pdf", says: "a judicial warrant is signed by a judge, with the court's name at the top; staff told of an I-9 notice within 72 hours" },
  "ca-gobiz": { name: "California GO-Biz, What to do if Immigration Agents Come to Your Business", url: "https://business.ca.gov/wp-content/uploads/What-to-do-if-Immigration-Agents-Come-to-Your-Business.pdf", says: "kitchens and break rooms are private areas; ask for identification; do not interfere" },
  "ca-kyr": { name: "California Labor Commissioner, Know Your Rights notice", url: "https://www.dir.ca.gov/dlse/Know-Your-Rights-Notice/Know-Your-Rights-Notice-English.pdf", says: "You have the right to remain silent" },
  "sf-911": { name: "San Francisco, Call 911 to get help in an emergency", url: "https://www.sf.gov/call-911-get-help-emergency", says: "stay on the line; give the address; say your language at once and an interpreter joins" },
  fdny: { name: "FDNY, Restaurant Fire Safety Guide", url: "https://www.nyc.gov/assets/fdny/downloads/pdf/business/restaurant-fire-safety-guide.pdf", says: "exits clear; hood and suppression records; permits posted" },
};

/* ------------------------------ the papers they may ask for ------------------------------ */

/** What a shop sells, which decides what it can be asked for. */
export type Sells = "food" | "alcohol" | "tobacco";
export const PAPERS: Record<PaperId, { name: T; only?: Place[]; not?: Place[]; sells?: Sells }> = {
  permit: { name: t("Health permit", "Permiso de salud", "卫生许可证"), sells: "food" },
  manager: { name: t("Food manager certificate", "Certificado de gerente de alimentos", "食品安全经理证书"), sells: "food" },
  handler: { name: t("Food handler cards", "Tarjetas de manipulador de alimentos", "食品从业人员证"), sells: "food", not: ["NYC"] },
  report: { name: t("Last inspection report", "Último informe de inspección", "上次检查报告"), sells: "food" },
  temps: { name: t("Temperature log", "Registro de temperaturas", "温度记录"), sells: "food" },
  pest: { name: t("Pest control records", "Registros de control de plagas", "虫害防治记录"), sells: "food" },
  business: { name: t("Business license", "Licencia comercial", "营业执照") },
  extinguisher: { name: t("Fire extinguisher tags", "Etiquetas de los extintores", "灭火器检验标签") },
  hood: { name: t("Hood cleaning and fire system records", "Registros de la campana y del sistema contra incendios", "油烟罩清洗和灭火系统记录"), sells: "food" },
  firepermit: { name: t("Fire permits", "Permisos de bomberos", "消防许可证") },
  occupancy: { name: t("Maximum occupancy sign", "Letrero de capacidad máxima", "最大容纳人数标牌") },
  co: { name: t("Certificate of Occupancy", "Certificado de ocupación", "建筑使用许可证") },
  bpermit: { name: t("Building permits", "Permisos de construcción", "施工许可证") },
  posters: { name: t("Labor law posters", "Carteles de leyes laborales", "劳动法海报") },
  comp: { name: t("Workers' compensation notice", "Aviso de compensación laboral", "工伤保险公告") },
  payroll: { name: t("Payroll and time records", "Registros de nómina y horas", "工资和工时记录") },
  injury: { name: t("Injury log (OSHA 300)", "Registro de lesiones (OSHA 300)", "工伤记录（OSHA 300 表）") },
  chemicals: { name: t("Chemical safety sheets", "Hojas de seguridad de químicos", "化学品安全说明书") },
  liquor: { name: t("Liquor license", "Licencia de alcohol", "酒牌"), sells: "alcohol" },
  tobacco: { name: t("Tobacco license", "Licencia de tabaco", "烟草许可证"), sells: "tobacco" },
};
/** Whether this shop could be asked for it: no food papers in a shop without food, no handler cards in New York City. */
export const applies = (id: PaperId, d: { place: Place[]; sells: Sells[] }): boolean => { const p = PAPERS[id]; return (!p.sells || d.sells.includes(p.sells)) && (!p.only || p.only.some(x => d.place.includes(x))) && !p.not?.some(x => d.place.includes(x)); };
/** New York City calls it by another name, and it is the one inspectors ask for first. */
export const NYC_MANAGER = t("Food Protection Certificate", "Certificado de protección de alimentos", "食品保护证书");

/** Where a paper is, one tap each: what a frightened person needs to read, not a filing system. */
export const SPOTS: T[] = [
  t("On the wall by the register", "En la pared, junto a la caja", "收银台旁边的墙上"),
  t("In the binder under the register", "En la carpeta, debajo de la caja", "收银台下面的文件夹里"),
  t("On the wall in the kitchen", "En la pared de la cocina", "厨房的墙上"),
  t("In the office", "En la oficina", "办公室里"),
  t("{boss} has it", "Lo tiene {boss}", "在{boss}那里"),
];
/** The same places as the sign's maker lists them, short enough to read whole in a phone's half-width dropdown. */
export const SPOTS_SHORT: T[] = [
  t("Wall by register", "Pared de la caja", "收银台墙上"),
  t("Register binder", "Carpeta de la caja", "收银台文件夹"),
  t("Kitchen wall", "Pared de cocina", "厨房墙上"),
  t("Office", "Oficina", "办公室"),
  SPOTS[4],
];

/** Their pictures on the sign's page, in the same order, and what a shop sells (scripts/art/emoji). */
export const SPOT_PICS = ["frame", "binder", "kitchen", "cabinet", "phone"], SELL_PICS: Record<Sells, string> = { food: "boba", alcohol: "wine", tobacco: "smokes" };

/** The papers as the sign's maker asks for them: by who comes to look. */
export const SHELVES: { id: string; name: T; papers: PaperId[] }[] = [
  { id: "health", name: t("The health inspector", "El inspector de salud", "卫生检查员"), papers: ["permit", "manager", "handler", "report", "temps", "pest"] },
  { id: "fire", name: t("The fire department", "Los bomberos", "消防局"), papers: ["extinguisher", "hood", "firepermit", "occupancy"] },
  { id: "rest", name: t("Everyone else", "Los demás", "其他部门"), papers: ["business", "co", "bpermit", "posters", "comp", "payroll", "injury", "chemicals", "liquor", "tobacco"] },
];
/** The ones an agency issues and Odelia applies for. The others are kept by the shop, a trainer, an insurer or a contractor. */
export const ISSUED: PaperId[] = ["permit", "business", "firepermit", "occupancy", "co", "bpermit", "liquor", "tobacco"];

/* ------------------------------ steps that are the same whoever comes ------------------------------ */

const HELLO: Step = {
  id: "hello", src: ["nyc-rights", "lac-fake"],
  do: t("Say hello. Ask to see their ID.", "Salude. Pida ver su identificación.", "先打招呼，请对方出示证件。"),
  how: t("A real inspector shows a photo ID and says why they came.", "Un inspector de verdad muestra una identificación con foto y dice a qué viene.", "真正的检查员会出示带照片的证件，并说明来意。"),
  say: t("Hi, welcome in! Can I see your ID, please? I'm calling my manager right now.", "Hola, bienvenido. ¿Puedo ver su identificación, por favor? Estoy llamando a mi gerente.", "您好，欢迎。请问可以看一下您的证件吗？我现在就给经理打电话。"),
  own: { say: t("Hi, welcome in! Can I see your ID, please?", "Hola, bienvenido. ¿Puedo ver su identificación, por favor?", "您好，欢迎。请问可以看一下您的证件吗？") },
};
const CALL: Step = {
  id: "call", with: "call", own: false,
  do: t("Call {boss}.", "Llame a {boss}.", "给{boss}打电话。"),
  how: t("Say who is here. Put {boss} on speaker, and let them talk to each other.", "Diga quién llegó. Ponga a {boss} en altavoz y deje que hablen entre ellos.", "说清楚谁来了，然后打开免提，让{boss}直接和对方说。"),
};
const PAPERS_STEP: Step = {
  id: "papers", with: "papers",
  do: t("Hand them your phone.", "Déles su teléfono.", "把手机递给对方。"),
  how: t("They tap the paper they want. Your phone tells you where it is.", "Ellos tocan el papel que quieren. Su teléfono le dice dónde está.", "对方点一下要看的文件，手机就会告诉您它放在哪里。"),
};
const LEAVE: Step = {
  id: "leave", with: "photo",
  do: t("Before they go, get it in writing.", "Antes de que se vayan, pídalo por escrito.", "对方离开前，把结果拿到手。"),
  how: t("Ask when it has to be fixed. Take a photo of every page.", "Pregunte para cuándo hay que arreglarlo. Tome una foto de cada página.", "问清楚什么时候之前要改好，每一页都拍下来。"),
  say: t("When do we need to fix this by? And can I get a copy, please?", "¿Para cuándo tenemos que arreglarlo? ¿Me puede dar una copia, por favor?", "我们需要在什么时候之前改好？可以给我一份副本吗？"),
};

/* ------------------------------ who's here ------------------------------ */

export const KINDS: Kind[] = [
  {
    id: "emergency", pic: "siren", name: t("Someone is hurt, or there's a fire", "Alguien está herido, o hay fuego", "有人受伤，或者着火了"), badge: "Call 911", papers: [],
    steps: [
      { id: "911", with: "911", src: ["sf-911"], do: t("Call 911 now.", "Llame al 911 ahora.", "现在就拨打 911。"), how: t("Fire or gas? Get everyone out first.", "¿Fuego o gas? Primero saque a todos.", "着火或闻到煤气？先让所有人离开。") },
      { id: "line", with: "tongue", src: ["sf-911"], do: t("Stay on the line.", "No cuelgue.", "不要挂断电话。"), how: t("They tell you what to do until help comes.", "Diga su idioma en inglés. Un intérprete entra en la llamada.", "用英文说出您的语言，会有翻译加入通话。") },
      { ...CALL, how: t("Tell {boss} what happened and where you are.", "Dígale a {boss} qué pasó y dónde está.", "告诉{boss}发生了什么、您在哪里。") },
      { id: "report", src: ["osha"], do: t("For {boss}: some injuries must be reported.", "Para {boss}: algunas lesiones se tienen que reportar.", "请{boss}注意：有些工伤必须上报。"), how: t("To OSHA: a death within 8 hours. A hospital stay, an amputation or a lost eye within 24.", "A OSHA: una muerte, en 8 horas. Hospitalización, amputación o pérdida de un ojo, en 24.", "向 OSHA 上报：死亡，8 小时内；住院、截肢或失去眼睛，24 小时内。"), own: { do: t("Some injuries must be reported.", "Algunas lesiones se tienen que reportar.", "有些工伤必须上报。") } },
    ],
  },
  {
    id: "health", pic: "noodles", name: t("Health inspector", "Inspector de salud", "卫生检查员"), badge: "Health Dept.", papers: ["permit", "manager", "handler", "report", "temps", "pest"],
    steps: [
      { ...HELLO, how: t("A real one shows a photo ID, and never takes money. Don't offer any.", "Uno de verdad muestra identificación con foto y nunca acepta dinero. No ofrezca nada.", "真正的检查员会出示带照片的证件，而且绝不收钱。您也不要给。"), src: ["nyc-rights", "lac-fake", "nyc-blue"] },
      CALL, PAPERS_STEP,
      { id: "walk", src: ["nyc-blue", "sac"], do: t("Walk with them. Fix small things right away.", "Acompáñelos. Arregle de inmediato lo pequeño.", "陪着对方走一圈，小问题当场改好。"), how: t("Don't know the answer? Don't guess. Say this.", "¿No sabe la respuesta? No adivine. Diga esto.", "不知道答案？不要猜，这样说："), say: t("I'm not sure. My manager can answer that.", "No estoy seguro. Mi gerente puede responder eso.", "我不确定，我的经理可以回答。"), own: { say: t("I'm not sure. Let me check and get back to you.", "No estoy seguro. Déjeme revisarlo y le aviso.", "我不确定，让我查一下再答复您。") } },
      { ...LEAVE, src: ["nyc-blue"] },
    ],
  },
  {
    id: "fire", pic: "truck", name: t("Fire department", "Bomberos", "消防局"), badge: "Fire Dept.", papers: ["extinguisher", "hood", "firepermit", "occupancy"],
    steps: [
      HELLO, CALL,
      { id: "exits", src: ["fdny"], do: t("Clear the exits.", "Despeje las salidas.", "清空所有出口。"), how: t("Nothing may block a door or a hallway. Unlock every exit.", "Nada puede bloquear una puerta o un pasillo. Abra todas las salidas.", "门口和走廊不能堆放任何东西，所有出口都要能打开。") },
      PAPERS_STEP, LEAVE,
    ],
  },
  {
    id: "building", pic: "hardhat", name: t("Building inspector", "Inspector de edificios", "建筑检查员"), badge: "Buildings Dept.", papers: ["co", "bpermit", "occupancy", "business"],
    steps: [
      HELLO, CALL, PAPERS_STEP,
      { id: "notice", do: t("If they put a notice on the door, leave it there.", "Si ponen un aviso en la puerta, déjelo ahí.", "如果对方在门上贴了通知，不要撕下来。"), how: t("Take a photo of it for {boss}.", "Tómele una foto para {boss}.", "拍下来发给{boss}。"), own: { how: t("Take a photo of it.", "Tómele una foto.", "拍一张照片。") } },
      LEAVE,
    ],
  },
  {
    id: "labor", pic: "clock", name: t("Wages and hours", "Salarios y horas", "工资和工时"), badge: "Labor Dept.", papers: ["posters", "comp", "payroll"],
    steps: [
      { ...HELLO, src: ["dol44", "ny-ls13"] }, CALL,
      { id: "private", src: ["dol44", "ny-ls13"], do: t("They may ask to talk with you alone. You can.", "Tal vez le pidan hablar a solas. Usted puede.", "对方可能想单独和您谈，您可以谈。"), how: t("Tell the truth. It's against the law to punish you for it.", "Diga la verdad. Castigarlo por eso es ilegal.", "如实说就好。因此报复您是违法的。"), own: { do: t("They may talk with your staff alone. That's allowed.", "Pueden hablar a solas con su personal. Está permitido.", "对方可以单独和员工谈话，这是允许的。"), how: t("It's against the law to punish anyone for it.", "Castigar a alguien por eso es ilegal.", "因此报复任何员工都是违法的。") } },
      { id: "records", with: "papers", src: ["dol44"], do: t("Pay records come from {boss}.", "Los registros de pago los da {boss}.", "工资记录由{boss}提供。"), how: t("Write down what they want and when. Say this.", "Anote qué quieren y para cuándo. Diga esto.", "记下对方要什么、什么时候要，并这样说："), say: t("My manager keeps the pay records. What do you need, and by when?", "Mi gerente guarda los registros de pago. ¿Qué necesita y para cuándo?", "工资记录由我的经理保管。您需要哪些？什么时候要？"), own: { do: t("They may ask for pay records.", "Tal vez pidan los registros de pago.", "对方可能会要工资记录。"), say: t("Okay, what records do you need, and by when?", "Muy bien, ¿qué registros necesita y para cuándo?", "好的，您需要哪些记录？什么时候要？") } },
      LEAVE,
    ],
  },
  {
    id: "safety", pic: "caution", name: t("Work safety", "Seguridad laboral", "工作安全"), badge: "OSHA", papers: ["posters", "injury", "chemicals", "comp"],
    steps: [
      { ...HELLO, src: ["osha"], how: t("An OSHA card has a photo and a serial number.", "La credencial de OSHA tiene foto y número de serie.", "OSHA 的证件上有照片和编号。") }, CALL,
      { id: "walk", src: ["osha"], do: t("Walk with them, with {boss} on the phone.", "Acompáñelos, con {boss} en el teléfono.", "陪着对方走，同时和{boss}保持通话。"), how: t("They may talk with workers alone. That's allowed.", "Pueden hablar a solas con los trabajadores. Está permitido.", "对方可以单独和员工谈话，这是允许的。"), own: { do: t("Walk with them.", "Acompáñelos.", "陪着对方走一圈。") } },
      PAPERS_STEP, LEAVE,
    ],
  },
  {
    id: "alcohol", pic: "wine", name: t("Alcohol or tobacco", "Alcohol o tabaco", "酒类或烟草"), badge: "ABC, SLA", papers: ["liquor", "tobacco", "business"],
    steps: [HELLO, CALL, PAPERS_STEP, LEAVE],
  },
  {
    id: "immigration", pic: "passport", name: t("Immigration", "Inmigración", "移民局"), badge: "ICE, HSI", papers: [],
    steps: [
      { id: "calm", src: ["ca-gobiz"], do: t("Stay calm. Nobody runs. Nobody blocks the way.", "Mantenga la calma. Nadie corre. Nadie bloquea el paso.", "保持冷静。谁也不要跑，谁也不要拦。"), how: t("They can be anywhere customers can.", "Pueden estar donde pueden estar los clientes.", "顾客能去的地方，他们都可以去。") },
      { ...CALL, how: t("{boss} decides about the kitchen and staff areas, not you. Say this.", "{boss} decide sobre la cocina y las áreas del personal, no usted. Diga esto.", "厨房和员工区域能不能进，由{boss}决定，不是您。这样说："), say: t("Sorry, I can't give you permission to go in the back. Please talk to my manager.", "Perdone, no puedo darle permiso para pasar atrás. Por favor hable con mi gerente.", "不好意思，我没有权力让您进后面，请和我的经理谈。"), src: ["ca-gobiz", "ca-450"],
        own: { with: undefined, do: t("The kitchen and staff areas are private.", "La cocina y las áreas del personal son privadas.", "厨房和员工区域是非公开的。"), how: t("Without a judge's warrant, you can say no. Say this.", "Sin la orden de un juez, usted puede decir que no. Diga esto.", "没有法官签发的搜查令，您可以拒绝。这样说："), say: t("I don't give you permission to go in the back without a judge's warrant.", "No le doy permiso para pasar atrás sin la orden de un juez.", "没有法官签发的搜查令，我不同意您进后面。") } },
      { id: "warrant", with: "photo", src: ["ca-450", "ca-gobiz"], do: t("Ask to see their papers. Take a photo.", "Pida ver sus papeles. Tome una foto.", "请对方出示文件，并拍照。"), how: t("A judge's warrant has a court's name at the top and a judge's signature. With one, let them in where it says.", "La orden de un juez lleva arriba el nombre de un tribunal y la firma de un juez. Con ella, déjelos entrar donde dice.", "法官签发的搜查令，顶部有法院名称，并有法官签名。有这种搜查令，就让他们进入上面写明的地方。"), say: t("Can I see your papers, please?", "¿Puedo ver sus papeles, por favor?", "请问可以看一下您的文件吗？") },
      { id: "i9", src: ["ice-i9"], do: t("A notice about I-9 forms isn't due today.", "Un aviso sobre los formularios I-9 no vence hoy.", "关于 I-9 表格的通知，不用今天就交。"), how: t("The owner gets at least three business days. Give it to {boss} now.", "El dueño tiene al menos tres días hábiles. Déselo a {boss} ahora.", "老板至少有三个工作日。请马上交给{boss}。"), own: { how: t("You get at least three business days.", "Usted tiene al menos tres días hábiles.", "您至少有三个工作日。") } },
      { id: "staff72", only: ["CA"], src: ["ca-450"], do: t("For {boss}: tell all staff within 72 hours.", "Para {boss}: avise a todo el personal en 72 horas.", "请{boss}注意：72 小时内告知全体员工。"), how: t("California asks for it when an I-9 notice comes.", "California lo exige cuando llega un aviso de I-9.", "收到 I-9 通知后，加州要求这样做。"), own: { do: t("Tell all staff within 72 hours.", "Avise a todo el personal en 72 horas.", "72 小时内告知全体员工。") } },
      { id: "quiet", src: ["ca-kyr"], do: t("You may stay silent, and ask for a lawyer.", "Usted puede guardar silencio y pedir un abogado.", "您可以保持沉默，也可以要求见律师。"), how: t("Never lie, and never show a false paper.", "Nunca mienta ni muestre un papel falso.", "不要说谎，也不要出示假证件。") },
    ],
  },
  {
    id: "police", pic: "cap", name: t("Police", "Policía", "警察"), badge: "Police, Sheriff", papers: ["business", "liquor"],
    steps: [
      { id: "hello", do: t("Say hello. Ask how you can help.", "Salude. Pregunte en qué puede ayudar.", "先打招呼，问需要什么帮助。"), say: t("Hi! How can I help you? I'm calling my manager right now.", "Hola. ¿En qué puedo ayudar? Estoy llamando a mi gerente.", "您好，请问需要什么帮助？我现在就给经理打电话。"), own: { say: t("Hi! How can I help you?", "Hola. ¿En qué puedo ayudar?", "您好，请问需要什么帮助？") } },
      { ...CALL, how: t("They want to see the back, or the cameras? {boss} answers that.", "¿Quieren ver la parte de atrás o las cámaras? Eso lo responde {boss}.", "对方想看后面或监控？由{boss}来回答。") },
      { id: "name", with: "photo", do: t("Write down their name and badge number.", "Anote su nombre y número de placa.", "记下对方的姓名和警号。"), how: t("Ask for the report number too.", "Pida también el número de reporte.", "也问一下报案编号。"), say: t("Can I get your name, your badge number and the report number, please?", "¿Me puede dar su nombre, número de placa y número de reporte, por favor?", "请问您的姓名、警号和报案编号是多少？") },
    ],
  },
  {
    id: "papers", pic: "envelope", name: t("Legal papers", "Papeles legales", "法律文件"), badge: "Court papers", papers: [],
    steps: [
      { id: "take", do: t("Take the papers.", "Reciba los papeles.", "把文件收下。"), how: t("Taking them doesn't mean you agree to anything.", "Recibirlos no quiere decir que usted acepte nada.", "收下文件不代表您同意任何内容。") },
      { id: "photo", with: "photo", do: t("Write the time on them. Take a photo of every page.", "Escriba la hora. Tome una foto de cada página.", "写上收到的时间，每一页都拍下来。") },
      { ...CALL, do: t("Get them to {boss} today.", "Entrégueselos a {boss} hoy.", "今天就交给{boss}。"), how: t("Court papers have a deadline, and it has started.", "Los papeles de un tribunal tienen un plazo, y ya empezó.", "法院文件有期限，而且已经开始计算。"), own: { with: undefined, do: t("Call a lawyer today.", "Llame a un abogado hoy.", "今天就联系律师。") } },
    ],
  },
  {
    id: "unsure", pic: "door", name: t("I'm not sure", "No estoy seguro", "我不确定"), badge: "", papers: ["business"],
    steps: [
      { id: "hello", src: ["nyc-rights"], do: t("Ask who they're with.", "Pregunte de dónde vienen.", "问对方是哪个部门的。"), how: t("Then check it against the photo ID.", "Luego compárelo con la identificación con foto.", "再和带照片的证件核对。"), say: t("Hi! Who are you with, and what brings you in today? Can I see your ID, please?", "Hola. ¿De qué oficina viene y a qué viene hoy? ¿Puedo ver su identificación, por favor?", "您好。请问您是哪个部门的？今天来是为了什么？可以看一下您的证件吗？") },
      CALL,
      { id: "scam", src: ["lac-fake"], do: t("They want money, or sell something? Say no.", "¿Piden dinero o venden algo? Diga que no.", "对方要钱，或者推销东西？拒绝。"), how: t("Fake inspectors sell posters and certificates. A real one sells nothing.", "Los inspectores falsos venden carteles y certificados. Uno de verdad no vende nada.", "假检查员会推销海报和证书。真正的检查员什么都不卖。"), say: t("No, thank you! Can you send that to my manager in writing, please?", "No, gracias. ¿Puede enviárselo a mi gerente por escrito, por favor?", "不用了，谢谢。可以用书面形式发给我的经理吗？"), own: { say: t("No, thank you! Can you send that to me in writing, please?", "No, gracias. ¿Puede enviármelo por escrito, por favor?", "不用了，谢谢。可以用书面形式发给我吗？") } },
      LEAVE,
    ],
  },
];
export const kind = (id: string): Kind | undefined => KINDS.find(k => k.id === id);

/* ------------------------------ 911, in English for them ------------------------------ */

export const HELP911: { id: "ambulance" | "fire" | "police"; name: T; en: string; es: string; zh: string }[] = [
  { id: "ambulance", name: t("Someone is hurt", "Un herido", "有人受伤"), en: "I need an ambulance at", es: "Necesito una ambulancia en", zh: "我需要救护车，地址是" },
  { id: "fire", name: t("Fire or gas", "Fuego o gas", "着火或煤气"), en: "There is a fire at", es: "Hay un incendio en", zh: "这里着火了，地址是" },
  { id: "police", name: t("A crime", "Un delito", "有人犯罪"), en: "I need the police at", es: "Necesito a la policía en", zh: "我需要警察，地址是" },
];
/** "Mandarin", "Spanish": the word the call taker needs to bring the right interpreter. */
export const MY_LANGUAGE: Record<string, { say: string; name: string; means: string }[]> = {
  es: [{ say: "Spanish", name: "Español", means: "Hablo español." }],
  zh: [{ say: "Mandarin", name: "普通话", means: "我说普通话。" }, { say: "Cantonese", name: "粤语", means: "我说粤语。" }],
  hant: [{ say: "Mandarin", name: "國語", means: "我說國語。" }, { say: "Cantonese", name: "粵語", means: "我說粵語。" }],
};

/* ------------------------------ the screen's own words ------------------------------ */

export const UI = {
  who: t("Who's here?", "¿Quién llegó?", "谁来了？"),
  breathe: t("You're OK. One step at a time.", "Tranquilo. Un paso a la vez.", "别慌，一步一步来。"),
  say: t("Say it for me", "Dígalo por mí", "替我说"),
  saying: t("Speaking", "Hablando", "正在说"),
  hold: t("Show it big", "Ampliar", "放大给对方看"),
  next: t("Done, next", "Listo, sigue", "好了，下一步"),
  finish: t("They've left", "Ya se fueron", "他们走了"),
  back: t("Back", "Atrás", "返回"),
  call: t("Call {boss}", "Llamar a {boss}", "打给{boss}"),
  callShort: t("Call", "Llamar", "打电话"),
  call911: t("Call 911", "Llamar al 911", "拨打 911"),
  mylang: t("Your language", "Su idioma", "您的语言"),
  papers: t("Hand over the phone", "Entregar el teléfono", "把手机递过去"),
  noSpot: t("Ask {boss}", "Pregunte a {boss}", "问{boss}"),
  ownSpot: t("You have it", "Lo tiene usted", "在您这里"),
  noOwn: t("No place written down", "Sin lugar anotado", "没有记下位置"),
  photo: t("Take photos", "Tomar fotos", "拍照"),
  send: t("Send them to {boss}", "Enviarlas a {boss}", "发给{boss}"),
  doneH: t("You did it.", "Lo logró.", "您做得很好。"),
  doneP: t("Tell {boss} how it went, and send the photos.", "Cuéntele a {boss} cómo le fue y envíe las fotos.", "告诉{boss}情况怎么样，把照片发过去。"),
  ownDone: t("Odelia can read the photos and list what to fix, and by when.", "Odelia puede leer las fotos y anotar qué arreglar y para cuándo.", "Odelia 可以读这些照片，列出要改什么、什么时候之前改好。"),
  ownDone0: t("If they left anything in writing, keep it.", "Si dejaron algo por escrito, guárdelo.", "对方留下的书面文件，请保存好。"),
  friend: t("Know someone who works in a shop? Send them this.", "¿Conoce a alguien que trabaja en una tienda? Envíeselo.", "有朋友也在店里上班？发给他们。"),
  share: t("Send to a friend", "Enviar a un amigo", "发给朋友"),
  shareText: t("If an inspector walks into your shop, open this. It tells you what to do and says it in English for you.", "Si llega un inspector a su tienda, abra esto. Le dice qué hacer y lo dice en inglés por usted.", "店里来了检查员，就打开这个。它告诉您怎么做，还能替您说英文。"),
  again: t("Start again", "Empezar de nuevo", "重新开始"),
  boss: t("your manager", "su gerente", "经理"),
  texted: t("{who} at {store}, {time}. Please call me.", "{who} en {store}, {time}. Por favor llámeme.", "{store}来了{who}，{time}。请给我回电话。"),
  find: t("Find the papers.", "Busque los papeles.", "把文件找出来。"),
  mayAsk: t("They may ask to see these.", "Tal vez pidan ver estos.", "对方可能会要看这些。"),
  address: t("Then say your address.", "Luego diga su dirección.", "然后说出您的地址。"),
  bossH: t("Who should it call?", "¿A quién debe llamar?", "该打给谁？"),
  bossP: t("It stays on this phone.", "Solo queda en este teléfono.", "只保存在这部手机上。"),
  bossName: t("Name", "Nombre", "姓名"),
  bossPhone: t("Phone number", "Número de teléfono", "电话号码"),
  save: t("Save", "Guardar", "保存"),
  demoCall: t("On your sign, this calls {boss}.", "En su letrero, esto llama a {boss}.", "在您的标牌上，这里会打给{boss}。"),
  demo911: t("On your phone, this calls 911.", "En su teléfono, esto llama al 911.", "在您的手机上，这里会拨打 911。"),
  linkCopied: t("Link copied.", "Enlace copiado.", "链接已复制。"),
  basis: t("From the agencies' own pages. General help, not legal advice.", "De las páginas oficiales. Ayuda general, no asesoría legal.", "依据各机构的官方页面。仅供参考，不是法律意见。"),
  step: t("{n} of {of}", "{n} de {of}", "第 {n} 步，共 {of} 步"),
} satisfies Record<string, T>;

/** The sign by the register (src/door/sign.ts). */
export const SIGN = {
  h: t("Inspector here?", "¿Llegó un inspector?", "有人来检查？"),
  p: t("Scan it. It tells you what to do, and says it in English for you.", "Escanee. Le dice qué hacer y lo dice en inglés por usted.", "扫一扫，告诉您怎么做，还能替您说英文。"),
  hurt: t("Someone hurt? Call 911 first.", "¿Un herido? Primero llame al 911.", "有人受伤？先打 911。"),
};
/** Making the sign (src/door/maker.ts). */
export const MAKER = {
  name: t("Shop name", "Nombre de la tienda", "店名"),
  address: t("Full address", "Dirección completa", "完整地址"),
  addressP: t("88 N First St, San Jose, CA 95113", "88 N First St, San Jose, CA 95113", "88 N First St, San Jose, CA 95113"),
  addressW: t("In an emergency, it's what they read to 911.", "En una emergencia, es lo que leen al 911.", "遇到紧急情况，员工会把它念给 911。"),
  call: t("Who it calls", "A quién llama", "打给谁"),
  more: t("Add someone else to call", "Agregar a otra persona", "再加一位可以打的人"),
  less: t("Remove", "Quitar", "删除"),
  /** the sign in one sentence, each {…} a blank (site/book.css); a word with a _ after it stays on the blank's line */
  egStore: t("Moonleaf Tea", "Moonleaf Tea", "月叶茶"), egWho: t("Mei", "Mei", "小梅"),
  tale: t("My shop is {store},|at_{address}.|When an inspector walks in,|call_{who} at_{phone}.", "Mi tienda es {store},|en_{address}.|Cuando llegue un inspector,|llame_a_{who} al_{phone}.", "我的店叫{store}，|在_{address}。|检查员来了，|就打给_{who}，号码是_{phone}。"),
  tale2: t("No answer?|Call_{who} at_{phone}.", "¿No contesta?|Llame_a_{who} al_{phone}.", "没人接？|再打给_{who}，号码是_{phone}。"),
  capStore: t("shop name", "nombre de la tienda", "店名"),
  capAddress: t("full address, for 911 too", "dirección completa, también para el 911", "完整地址，打 911 也用它"),
  capWho: t("a name", "un nombre", "姓名"),
  capPhone: t("a phone number", "un teléfono", "电话号码"),
  weSell: t("What do you sell?", "¿Qué venden?", "您卖什么？"),
  theyAre: t("Where are your papers?", "¿Dónde están sus papeles?", "文件放在哪里？"),
  each: t("Some are kept somewhere else, or missing", "Algunos están en otro lugar, o faltan", "有些放在别处，或者还没有"),
  sells: t("What you sell", "Qué venden", "您卖什么"),
  food: t("Food or drinks", "Comida o bebidas", "食品或饮料"),
  alcohol: t("Alcohol", "Alcohol", "酒"),
  tobacco: t("Tobacco or vapes", "Tabaco o vapeadores", "烟草或电子烟"),
  papers: t("If they ask, where is it?", "Si lo piden, ¿dónde está?", "对方要看时，东西在哪里？"),
  all: t("All in one place?", "¿Todo en un solo lugar?", "都放在一处？"),
  ask: t("Not sure yet", "Aún no sé", "还不确定"),
  other: t("Somewhere else", "En otro lugar", "其他地方"),
  otherP: t("Red folder, top shelf", "Carpeta roja, repisa de arriba", "红色文件夹，最上层"),
  none: t("We don't have it", "No lo tenemos", "我们没有"),
  paint: t("Door", "Puerta", "门的颜色"),
  print: t("Print it", "Imprimir", "打印"),
  save: t("Save the picture", "Guardar la imagen", "存为图片"),
  send: t("Send it", "Enviar", "发送"),
  open: t("Try it on this phone", "Pruébelo en este teléfono", "在这部手机上试试"),
  scan: t("Scan it right off the screen to try it.", "Escanéelo en la pantalla para probarlo.", "对着屏幕扫一扫，马上就能试。"),
  tape: t("Tape it up by the register, and have everyone scan it once.", "Péguelo junto a la caja y pida que todos lo escaneen una vez.", "贴在收银台旁，请每个人都扫一次。"),
  hold: t("Press and hold the picture to save it.", "Mantenga presionada la imagen para guardarla.", "长按图片即可保存。"),
  close: t("Close", "Cerrar", "关闭"),
  yours: t("Your shop", "Su tienda", "您的店"),
  nowH: t("If someone walked in right now", "Si alguien entrara ahora mismo", "如果现在就有人来检查"),
  found: t("{n} papers your staff could put on the counter.", "{n} papeles que su personal podría poner en el mostrador.", "{n} 份文件，员工马上就能拿出来。"),
  found1: t("1 paper your staff could put on the counter.", "1 papel que su personal podría poner en el mostrador.", "1 份文件，员工马上就能拿出来。"),
  asked: t("{n} they'd have to call about.", "{n} por los que tendrían que llamar.", "{n} 份，员工得先打电话问。"),
  gone: t("{n} you don't have: {list}.", "{n} que no tienen: {list}.", "{n} 份您还没有：{list}。"),
  can: t("Odelia can get {list} for you.", "Odelia puede conseguirle: {list}.", "{list}可以交给 Odelia 去办。"),
  get: t("Have Odelia get it", "Pedírselo a Odelia", "交给 Odelia"),
  noAnswer: t("No answer? {who}", "¿No contesta? {who}", "没人接？{who}"),
};
/** What the inspector reads when the phone is handed over: English, whatever the phone's language is. */
export const COUNTER = {
  h: "What do you need to see?",
  p: "Tap one, and they'll get it for you.",
  got: "They're getting it for you.",
  other: "Something else",
  back: "Give the phone back",
};

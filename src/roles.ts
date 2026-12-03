import { B, type Bi } from "./model";

/* Jobs: Odelia's ready-made roles, the way Grok Bot ships Sales Outbound, Expense Manager and Chief of Staff, OpenAI
   previews specialist dots with their own responsibilities, and Alven sells one AI employee who covers seven jobs for a
   property manager (docs/COMPARE-ALL.md section 6, Dec 3). Each job is named for the role a store would otherwise hire
   or pay an expediter for, says what comes back, says what waits for the owner's yes, and starts in one tap. Only jobs
   Odelia does today are listed; a job that needs a partner or a tool that isn't live doesn't belong here. */
export type Role = { id: string; name: Bi; does: Bi; back: Bi; asks: Bi; prompt: Bi };

export const ROLES: Role[] = [
  { id: "opening", name: B("Opening manager", "开店经理"),
    does: B("Maps every license a new store needs, fills the forms and files them in the right order.", "梳理新店需要的每项执照，填好表格，按正确顺序提交。"),
    back: B("An opening plan with a date, and each license filed as it's ready.", "一份带开业日期的计划，每项执照备好即提交。"),
    asks: B("Asks before she files, pays or signs.", "提交、付款或签名前先问您。"),
    prompt: B("Act as my opening manager: check the opening plan for anything missing, tell me what blocks the opening date, and prepare the next filing that's ready.", "担任我的开店经理：检查开店计划有没有遗漏，告诉我什么在卡开业日期，并准备下一项可以提交的申请。") },
  { id: "renewals", name: B("Renewals manager", "续期经理"),
    does: B("Watches every expiry date and starts each renewal before it's due.", "盯住每个到期日，在到期前开始续办。"),
    back: B("A list of what expires when, and each renewal prepared for your yes.", "一份到期清单，每项续办备好等您确认。"),
    asks: B("Asks before she files or pays a renewal.", "提交或支付续期前先问您。"),
    prompt: B("Act as my renewals manager: list every license, permit and certificate with its expiry date, and start any renewal due in the next 90 days.", "担任我的续期经理：列出每项执照、许可和证书及其到期日，并开始办理未来 90 天内到期的续期。") },
  { id: "inspection", name: B("Inspection prep", "检查准备"),
    does: B("Gets a store ready for its next inspection from the agency's own checklist.", "按机构自己的清单，让门店为下一次检查做好准备。"),
    back: B("A checklist for the store, with what's missing and who fixes it.", "一份门店清单，写明缺什么、谁来补。"),
    asks: B("Asks before she books or reschedules an inspection.", "预约或改期检查前先问您。"),
    prompt: B("Act as my inspection prep: for each store, find the next inspection, build the checklist from the agency's requirements, and tell me what's missing.", "担任我的检查准备：为每家门店找出下一次检查，按机构要求列出清单，并告诉我还缺什么。") },
  { id: "staff", name: B("Staff certificates", "员工证件"),
    does: B("Tracks each person's required card or certificate and chases the ones still missing.", "跟踪每位员工需要的证件，催办还没交的。"),
    back: B("Who has what, who doesn't, and a message to staff ready to send.", "谁已办好、谁还没有，以及一条备好的员工通知。"),
    asks: B("Asks before she messages your staff.", "给员工发消息前先问您。"),
    prompt: B("Act as my staff certificates desk: list which staff still need a card or certificate, when each is due, and draft the message to send them.", "担任我的员工证件专员：列出哪些员工还缺证件、各自的截止日期，并起草发给他们的通知。") },
  { id: "mail", name: B("Agency mail desk", "机构来函专员"),
    does: B("Reads letters and emails from agencies and says what each one needs.", "阅读机构的信件和邮件，说明每一封需要您做什么。"),
    back: B("One line per letter: what it says, the deadline, and the reply drafted.", "每封信一行：内容、截止日期，以及起草好的回复。"),
    asks: B("Asks before she replies to an agency.", "回复机构前先问您。"),
    prompt: B("Act as my agency mail desk: read the latest letters and emails from agencies, tell me what each one needs and by when, and draft the replies.", "担任我的机构来函专员：阅读机构最新的信件和邮件，告诉我每一封需要做什么、何时截止，并起草回复。") },
  { id: "visa", name: B("Visa desk", "签证专员"),
    does: B("Finds the visa route for a hire or a trip, prepares the application and tracks every date.", "为新员工或出差找出签证途径，准备申请，并跟踪每个日期。"),
    back: B("The routes that fit, the application ready to sign, and what happens next.", "适用的途径、备好待签的申请，以及下一步。"),
    asks: B("Asks before anything is submitted. You or your company file as the applicant.", "提交任何内容前先问您。由您或您的公司作为申请人提交。"),
    prompt: B("Act as my visa desk: ask me who the visa is for, their nationality and where they're going, show me the routes and what each one needs, then prepare the application for my approval.", "担任我的签证专员：先问我为谁办理、对方的国籍和目的地，列出可行的途径和各自需要的材料，然后准备好申请交给我批准。") },
  { id: "fees", name: B("Fees and receipts", "费用与收据"),
    does: B("Checks each agency fee against the published amount and keeps every receipt.", "将每笔机构费用与公布金额核对，并保存每张收据。"),
    back: B("The cost to open, what's paid, what's due, and any fee that doesn't match.", "开业成本、已付、待付，以及任何对不上的费用。"),
    asks: B("Asks before any payment.", "任何付款前先问您。"),
    prompt: B("Act as my fees and receipts desk: list every agency fee paid and due, check each against the agency's published amount, and flag any that don't match or lack a receipt.", "担任我的费用与收据专员：列出每笔已付和待付的机构费用，逐一与机构公布的金额核对，并标出对不上或缺收据的。") },
];

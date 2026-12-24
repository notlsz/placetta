// Every word of the flight check and the cash claim, English and Chinese. {x} is filled in by the page.
export const F = {
en: {
  title: "Late flight? See who owes you, and how much", desc: "Flight late, cancelled or overbooked? The airline may owe you up to €600 a person in cash, even for a flight from years ago, and your credit card may pay for the hotel. Check in ten seconds, free.",
  h1: ["Late flight?", "Somebody owes you."], sub: "The airline, your credit card, or both. Up to €600 a person in cash, even for a flight from years ago.",
  covers: ["Cash", "Hotel", "Meals", "Your fare"],
  stuck: "I'm stuck at the airport now", over: "My flight is already over",
  q: { route: "Where did you fly?", air: "Which airline?", what: "What went wrong?", notice: "When did they tell you?", late: "How late did you get there?", why: "What did they blame?" },
  from: "From", to: "To", portH: "City or code", toH: "The last airport on your ticket", airH: "Name or flight number", airS: "The one that flew the plane, even if another sold the ticket.", skip: "I don't remember", back: "Change",
  what: { late: "It was late", missed: "I missed my connection", cancelled: "It was cancelled", bumped: "They gave my seat away" },
  notice: { d0: "Less than 7 days before", d7: "7 to 13 days before", d14: "14 days before, or more" },
  late: { u3: "Under 3 hours", h0: "Under 2 hours", h2: "2 to 3 hours", h3: "3 to 4 hours", h4: "4 to 6 hours", h6: "6 to 9 hours", h9: "9 hours or more", none: "I never flew" },
  why: { broken: "Something broke", crew: "Crew, computers or a late plane", own: "Its own staff on strike", weather: "Weather", tower: "Air traffic control or the airport", unsaid: "They didn't say" },
  airline: "The airline", theair: "the airline", mate: "Someone on your flight sent you this.",
  say: {
    yes: "{air} owes you {total}.", sky: "Was it really the weather?", prove: "Make them prove it.", fine: "The sky says otherwise.", bad: "The weather was real.",
    short: "Not late enough.", early: "They told you in time.", near7: "The new flight was close enough.", near2: "The new flight was close enough.", gaveup: "Get your fare back.", nolaw: "No airline law covers this trip.", inbound: "It depends on the airline.", us: "The US has no law for this.", caown: "Not for that reason.", cano: "Not for that reason."
  },
  law: { EU: "European law sets the price: {amt} each for a {km} km trip{half}.", UK: "UK law sets the price: {amt} each for a {km} km trip{half}.", CA: "Canada's rules set the price: {amt} each.", US: "US rules set the price: {pct}% of your one-way fare, up to {amt} each. Ask for it at the airport, or write to {theair}." },
  half: { late: ", halved because you were under four hours late", new: ", halved because the new flight wasn't much later" },
  because: { broken: "A broken plane is the airline's problem.", crew: "Crew, computers and late planes are the airline's job.", own: "A strike by its own staff is its own problem.", unsaid: "If it has a good excuse, it has to prove it.", bumped: "Giving your seat away has no excuse." },
  msg: {
    sky: "If it was, {air} keeps the cash. If it wasn't, it owes you {total}. Airports write down the weather every hour, so let's look.",
    fine: "{sky} {air} owes you {total}, unless it can prove the weather was somewhere else.", bad: "{sky} {air} can keep the cash. It still owes you meals, and a hotel if you waited overnight.", fail: "The weather service didn't answer. Try again in a minute.",
    tower: "Air traffic control can be a fair excuse, but {air} has to show it applied to your flight. If it can't, it owes you {total}.", safety: "Canada lets an airline off when a fault was a safety matter, not when it turned up in scheduled maintenance. If {air} can't show which, it owes you {total}.",
    short: "Cash starts at three hours late, at the last airport on your ticket. Your credit card may still pay for meals and a hotel.", early: "With two weeks' notice there's no cash. You could still choose your money back or another flight.", near7: "With a week's notice, cash starts when the new flight lands four hours late or more, or leaves over two hours early.", near2: "Cash starts when the new flight lands two hours late or more, or leaves over an hour early.",
    gaveup: "When a flight runs five hours late and you don't take it, {air} owes you the price of the ticket.", nolaw: "We know the cash rules for Europe, the UK, Canada and the US. This trip is outside them, but your credit card may still pay.", inbound: "Flights into Europe and the UK count only on a European or UK airline. If yours was one, change the airline above.", us: "Airlines there don't owe cash for a late flight. Your credit card is the one to ask: it may pay for the hotel and meals.", caown: "Canada counts a strike by the airline's own staff as out of its hands. Your credit card may still pay.", cano: "Canada asks for cash only when the airline was in control, and weather and air traffic control aren't. Your credit card may still pay."
  },
  skyT: "When should it have left?", skyB: "Check the sky", skyW: "Reading the records", skyNote: "Local time at {city}.",
  how: "How many of you?", people: n => n === 1 ? "one person" : n + " people",
  go: "Write my claim, {price}", goSub: "One claim covers everyone on the booking. If {air} turns you down, you get the {price} back.",
  owe: "What you're owed", askWho: "Who to ask instead",
  list: { cash: ["{amt} each, in cash", "Money, not vouchers."], cashmaybe: ["{amt} each, if they can't prove it", "Money, not vouchers."], care: ["Meals, and a hotel overnight", "{air} pays for these even in bad weather. Send your receipts with the claim."], careca: ["Meals, and a hotel overnight", "Owed when the airline was in control. Send your receipts with the claim."], refund: ["Your fare back", "You didn't fly, so the unused ticket comes back as money."], card: ["Your credit card", "It may pay for what the airline didn't."] }, cardB: "Check my card",
  keep: "What you keep", keepUs: "With us", keepUsS: "{total}, for a {price} letter", keepThem: "With AirHelp", keepThemS: "{keep}, after its 35%", keepNote: "AirHelp also chases the airline for you, and keeps 50% if it goes to court. From its <a href=\"{u}\" target=\"_blank\" rel=\"noopener\">price list</a>, December 23, 2026.",
  limit: "Court time limit, {country}: about {n} years. Flights since {date} count.", limit1: "Time limit, {country}: about one year. Flights since {date} count.", src: "The rule:", again: "Check another flight",
  mates: ["Everyone on that flight is owed the same.", "Send it to the people you flew with. The flight is already filled in."], matesB: "Send it to them", matesT: "{air} may owe each of us {amt} for our flight from {from} to {to}. Check yours, the flight is filled in:",
  mates0: ["Know someone with a bad flight story?", "Send this. It works for flights from a few years back, too.", "Send it to a friend"], shareT: "Flight late or cancelled, even years ago? See who owes you, and how much. It's free:", copied: "Copied. Paste it in your chat.",
  sell: "We write the claim.<br>You keep the money.", sellSub: "Checking is free. {price} gets you every letter you'll need, for everyone on the booking.",
  gets: [["The claim", "The right law, the right amount, and the court rulings that answer the airline's excuse."], ["The answer to a no", "If the airline refuses, your reply is already written."], ["The complaint", "Addressed to the authority that oversees your flight."], ["The proof", "The airports' own weather records, and your receipts if you have any."]],
  later: ["When you're home", "Your card wants a claim with receipts. We write it for {price}: the letter, your costs, the weather record and every receipt, in one PDF.", "Write my card claim, {price}"],
  cardclaim: "Claiming on your credit card instead? Write that claim", cross: "Is Europe, the UK or Canada on your ticket? The airline may owe you cash too.",
  lawsT: "What airlines owe by law", laws: [["Leaving Europe or the UK, on any airline", "€250 to €600, or £220 to £520"], ["Into Europe or the UK, on a European or UK airline", "The same"], ["To, from or within Canada", "CA$400 to CA$1,000"], ["Bumped from a full flight in Canada", "Up to CA$2,400"], ["Bumped from a full flight in the US", "Up to $2,150"], ["Late inside the US", "Nothing by law, so ask your credit card"]], lawsN: "For each person, when you get in three hours late or more, or a flight is cancelled at less than two weeks' notice, and the airline can't show the cause was out of its hands.",
  start: "Check my flight", startSub: "{price} when you download. If the airline says no, you get it back.", sample: "A sample. The passenger is made up, the rulings are real.",
  faq: [
    ["Which flights count?", "Any flight that left the EU, Iceland, Norway, Switzerland or the UK, on any airline. Flights into Europe or the UK on a European or UK airline. And flights to, from or within Canada. You have to get in three hours late or more, or be told of a cancellation less than two weeks before."],
    ["How old can the flight be?", "It depends on the country's courts. About five or six years in the UK, Ireland, Spain and France, three in Germany, two in Italy and the Netherlands, and one in Poland, Belgium and Canada. The check shows yours. Published lists differ a little, so we use the shortest."],
    ["Can the airline say no?", "Yes, and some do at first. Storms and air traffic control can be fair excuses. Broken planes, crew shortages and staff strikes aren't in Europe. The airline has to prove its reason, and your second letter asks for that proof."],
    ["Why not use AirHelp?", "It's a good choice if you'd rather not deal with the airline. It chases the claim and goes to court if it has to. It keeps 35%, or 50% if it goes to court. Here you send the letters yourself and keep all of it."],
    ["Can I do this myself for free?", "Yes. Airlines take claims for free and the rules are public. So does your bank. The fee is for having the letters written, the law matched to your flight, and the proof put in order."],
    ["Does my credit card really pay for weather?", "On most of the cards we list, yes. Chase's guide names four causes: equipment failure, inclement weather, strike and hijacking. Amex and Capital One add a catch: not if the storm was already public before your trip began."],
    ["What won't the card pay for?", "Crew shortages and computer failures aren't on the lists, and neither are rides to the hotel on most cards. Those are the airline's job, so ask it first."],
    ["Who sees what I type?", "Nobody but you and whoever you send the claim to. The letters are made on your own phone or computer. Your name, booking and receipts are never sent to us."],
    ["What if I'm turned down?", "Email us the airline's or bank's letter and we'll refund what you paid us."]
  ],
  foot: "Who Pays Tonight is independent. We're not an airline, a bank, an insurer or a law firm, and we don't decide claims.", upd: "Airline and card rules last checked December 23, 2026.",
  c: {
    title: "Write my cash claim", h1: "Three minutes, then it's their turn.", sub: "Tell us about the flight and we write the letters. Nothing you type leaves this device.",
    s1: "The flight", airline: "Airline", flight: "Flight number", date: "Should have left", dateH: "Local time. Close is fine.", what: "What went wrong", notice: "When they told you", late: "How late you got there", exact: "Exactly how late, if you know", exactH: "Hours and minutes, like 4:35", why: "What they blamed",
    s2: "The people", who: "Your name, as it is on the ticket", others: "Others on the booking", othersH: "Names, separated by commas", ref: "Booking reference", email: "Your email", emailH: "Goes in the letter, so the airline can answer you",
    s3: "Meals and hotel", s3s: "Optional. The airline owes you these on top of the cash.", ccy: "Currency", add: "Add a cost", kinds: { hotel: "Hotel", food: "Meals", ride: "Transport", other: "Other" }, what1: "What", when: "Date", where: "Where", amount: "Amount", photo: "Add photo",
    s4: "Papers", s4s: "Optional, but they help.", docs: { pass: ["Booking or boarding pass", "A photo, screenshot or PDF"], told: ["What the airline told you", "Its emails or texts"] },
    s5: "The weather record", s5s: "They blamed the weather, so we read what the airports wrote down.", wxFine: "Nothing severe. This goes in your claim.", wxBad: "Severe weather. This stays out of your claim, and the airline may refuse the cash.", wxGet: "Reading the records", wxFail: "The weather service didn't answer.", retry: "Try again",
    sum: "You're claiming", each: "{amt} for each of {n}", costs: "plus {x} in costs", no: "This flight doesn't qualify as you've described it. Check it above.", missing: "Still missing", get: "Get my letters, {price}", getpaid: "Download my claim", paid: "Paid. Your letters are ready.",
    next: "Send it, then keep the pressure on", n1: ["Send the claim to {air}", "Find its claim form, paste the text and attach the PDF."], n1a: "Find the form", n1b: "Copy the text", n2: ["{date}: no money yet, or a no?", "Send the second letter."], n2a: "Download the reply", n3: ["{date}: still nothing?", "Take it to the {body}."], n3a: "Download the complaint", cal: "Add both dates to my calendar",
    fields: { airline: "airline", flight: "flight number", from: "where you left from", to: "where you were going", date: "date", what: "what went wrong", late: "how late", why: "what they blamed", who: "your name", email: "your email" }, clear: "Start over", demo: "Fill in a sample"
  }
},
zh: {
  title: "航班延误？查查谁该赔你、赔多少", desc: "航班延误、取消或被拒登机？航空公司可能要赔你现金，每人最高 600 欧元，几年前的航班也能补领；信用卡还可能报销酒店。十秒查清，免费。",
  h1: ["航班延误？", "有人该赔你钱。"], sub: "可能是航空公司，可能是你的信用卡，也可能两家都赔。现金每人最高 600 欧元，几年前的航班也能补领。",
  covers: ["现金", "酒店", "吃饭", "退票款"],
  stuck: "我现在就困在机场", over: "我的航班已经飞完了",
  q: { route: "从哪儿飞到哪儿？", air: "哪家航空公司？", what: "出了什么问题？", notice: "什么时候通知你的？", late: "最后晚到了多久？", why: "航空公司怎么解释？" },
  from: "出发", to: "到达", portH: "城市或机场代码", toH: "机票上的最后一站", airH: "名称或航班号", airS: "实际执飞的那家，不是卖票的那家。", skip: "不记得了", back: "修改",
  what: { late: "晚点了", missed: "没赶上转机", cancelled: "被取消了", bumped: "座位被给了别人" },
  notice: { d0: "起飞前不到 7 天", d7: "起飞前 7 到 13 天", d14: "提前 14 天以上" },
  late: { u3: "不到 3 小时", h0: "不到 2 小时", h2: "2 到 3 小时", h3: "3 到 4 小时", h4: "4 到 6 小时", h6: "6 到 9 小时", h9: "9 小时以上", none: "我没飞成" },
  why: { broken: "飞机故障", crew: "机组、系统或前序晚到", own: "自家员工罢工", weather: "天气", tower: "空中管制或机场原因", unsaid: "没说原因" },
  airline: "航空公司", theair: "航空公司", mate: "和你同一航班的人把这个发给了你。",
  say: { yes: "{air}该赔你 {total}。", sky: "真的是天气吗？", prove: "让他们拿出证据。", fine: "天气记录\n不是这么说的。", bad: "天气确实不好。", short: "晚得还不够久。", early: "他们通知得够早。", near7: "改签的航班\n没差多少。", near2: "改签的航班\n没差多少。", gaveup: "把票钱要回来。", nolaw: "这趟航班\n没有法定现金赔偿。", inbound: "要看是哪家\n航空公司。", us: "美国没有\n这条法律。", caown: "这个原因不赔。", cano: "这个原因不赔。" },
  law: { EU: "价格由欧盟法律定：{km} 公里的行程，每人 {amt}{half}。", UK: "价格由英国法律定：{km} 公里的行程，每人 {amt}{half}。", CA: "价格由加拿大法规定：每人 {amt}。", US: "价格由美国法规定：单程票价的 {pct}%，每人最高 {amt}。在机场当面要，或写信给{theair}。" },
  half: { late: "（晚到不足 4 小时，减半）", new: "（改签后晚得不多，减半）" },
  because: { broken: "飞机故障是航空公司自己的问题。", crew: "机组、系统和前序晚到，都是航空公司分内的事。", own: "自家员工罢工，是它自己的问题。", unsaid: "真有正当理由，也得由它来证明。", bumped: "把你的座位给别人，没有借口。" },
  msg: { sky: "如果真是，{air}可以不赔现金；如果不是，就该赔你 {total}。机场每小时都会记录天气，我们来查一查。", fine: "{sky}除非能证明问题出在别处的天气，否则{air}该赔你 {total}。", bad: "{sky}{air}可以不赔现金，但等待期间的餐费、过夜的酒店仍然要管。", fail: "气象数据没有回应，过一分钟再试。", tower: "空中管制有时是正当理由，但{air}要证明它确实影响了你这班。证明不了，就该赔你 {total}。", safety: "在加拿大，故障属于安全问题可以免赔，但例行维护中查出来的不算。{air}说不清是哪一种，就该赔你 {total}。", short: "以机票最后一站计算，晚到 3 小时以上才有现金赔偿。餐费和酒店，你的信用卡也许能报。", early: "提前两周通知就不用赔现金，但你当时可以选择退票或改签。", near7: "提前一周通知的，改签后晚到 4 小时以上，或提前 2 小时以上起飞，才赔现金。", near2: "改签后晚到 2 小时以上，或提前 1 小时以上起飞，才赔现金。", gaveup: "航班晚了 5 小时以上而你放弃了，{air}应当退你票款。", nolaw: "我们收录了欧洲、英国、加拿大和美国的规定，这趟不在其中。不过你的信用卡也许能报。", inbound: "飞往欧洲和英国的航班，只有欧洲或英国的航空公司才算。如果你坐的就是，请在上面修改航空公司。", us: "在美国，晚点不赔现金。可以找信用卡：酒店和餐费也许能报。", caown: "加拿大把航空公司自家员工罢工算作不可控。不过你的信用卡也许能报。", cano: "加拿大只有在航空公司可控的情况下才赔现金，天气和空中管制不算。不过你的信用卡也许能报。" },
  skyT: "原定几点起飞？", skyB: "查天气记录", skyW: "正在读取记录", skyNote: "填{city}当地时间。",
  how: "你们几个人？", people: n => n + " 个人",
  go: "写索赔信，{price}", goSub: "一份索赔包含同一订单的所有人。{air}拒赔，{price} 退给你。",
  owe: "你能拿到的", askWho: "可以改找谁",
  list: { cash: ["每人 {amt}现金", "是钱，不是代金券。"], cashmaybe: ["每人 {amt}，如果他们证明不了", "是钱，不是代金券。"], care: ["餐费，过夜还有酒店", "天气不好，{air}也得管。把小票和索赔信一起交。"], careca: ["餐费，过夜还有酒店", "航空公司可控的原因才管。把小票和索赔信一起交。"], refund: ["退回票款", "你没飞成，没用的机票应当退钱。"], card: ["你的信用卡", "航空公司没给的，它也许能报。"] }, cardB: "查我的卡",
  keep: "你能留下多少", keepUs: "用我们", keepUsS: "{total}，一封信 {price}", keepThem: "用 AirHelp", keepThemS: "{keep}，它抽走 35%", keepNote: "AirHelp 会替你追着航空公司，打官司时抽 50%。数据来自它的<a href=\"{u}\" target=\"_blank\" rel=\"noopener\">价目表</a>，2026 年 12 月 23 日。",
  limit: "{country}法院的时效约 {n} 年，{date}以后的航班都算。", limit1: "{country}的时效约 1 年，{date}以后的航班都算。", src: "依据：", again: "再查一个航班",
  mates: ["同一班飞机上的人，赔得一样多。", "发给和你同机的人，航班信息已经填好了。"], matesB: "发给他们", matesT: "我们从{from}飞{to}的那班，{air}可能要赔每人 {amt}。航班已经填好，点开就能查：",
  mates0: ["身边有人抱怨过航班吗？", "把这个发给他，几年前的航班也能查。", "发给朋友"], shareT: "航班延误、取消过吗？几年前的也行。查查谁该赔你、赔多少，免费：", copied: "已复制，去聊天里粘贴。",
  sell: "索赔信我们写，<br>钱全归你。", sellSub: "查询免费。{price} 拿到所有要用的信，同一订单的人都包括。信是英文的，填写用中文就行。",
  gets: [["索赔信", "写清适用的法律、该赔的金额，以及针对航空公司借口的法院判例。"], ["被拒后的回信", "航空公司说不，回信已经写好了。"], ["投诉信", "写给管这趟航班的主管机构。"], ["证据", "机场自己的天气记录；有小票的话，也一起附上。"]],
  later: ["到家以后", "信用卡理赔要交申请和小票。我们来写，{price}：申请信、费用、天气记录和全部小票，合成一份 PDF。", "写信用卡理赔申请，{price}"],
  cardclaim: "想找信用卡报销？去写那份申请", cross: "行程里有欧洲、英国或加拿大？航空公司可能还要赔你现金。",
  lawsT: "法律规定航空公司赔多少", laws: [["从欧洲或英国出发，任何航空公司", "250 到 600 欧元，或 220 到 520 英镑"], ["飞往欧洲或英国，欧洲或英国的航空公司", "同上"], ["往返加拿大，或加拿大境内", "400 到 1,000 加元"], ["在加拿大因超售被拒登机", "最高 2,400 加元"], ["在美国因超售被拒登机", "最高 2,150 美元"], ["美国境内晚点", "法律不赔，去找信用卡"]], lawsN: "以每人计算：晚到 3 小时以上，或取消前不到两周才通知，而且航空公司证明不了原因不可控。",
  start: "查我的航班", startSub: "下载时付 {price}。航空公司拒赔，就退给你。", sample: "这是样本。旅客是虚构的，判例是真的。",
  faq: [
    ["哪些航班算？", "从欧盟、冰岛、挪威、瑞士或英国起飞的航班，哪家航空公司都算，国航、东航、南航也算。飞往欧洲或英国的，要坐欧洲或英国的航空公司。进出加拿大和加拿大境内的航班也算。要晚到 3 小时以上，或者取消前不到两周才通知你。"],
    ["几年前的航班还行吗？", "看当地法院的时效。英国、爱尔兰、西班牙、法国约五到六年，德国三年，意大利、荷兰两年，波兰、比利时、加拿大一年。查询结果会显示你的。各家公布的年限略有出入，我们按最短的算。"],
    ["航空公司能拒绝吗？", "能，有的一开始就会拒。风暴和空中管制可以是正当理由；在欧洲，飞机故障、机组不够、自家员工罢工都不是。理由要由航空公司证明，你的第二封信就是去要证据的。"],
    ["为什么不用 AirHelp？", "不想自己和航空公司打交道的话，它是不错的选择：会替你追，必要时打官司。它抽 35%，打官司抽 50%。在这里，信由你自己发，钱全归你。"],
    ["我能自己免费申请吗？", "能。向航空公司和银行申请都不收费，规定也是公开的。这笔钱是请我们把信写好、把法律对上你的航班、把证据排好。"],
    ["天气原因，信用卡真的赔吗？", "我们收录的大多数美国信用卡都赔。Chase 的说明列了四种原因：设备故障、恶劣天气、罢工、劫机。Amex 和 Capital One 多一条限制：出发前就已公开的风暴不赔。"],
    ["信用卡不管哪些？", "机组不够、系统故障都不在范围里，大多数卡也没写打车费。这些是航空公司的事，先找它。"],
    ["谁能看到我填的内容？", "只有你，和你把索赔发给的人。信在你自己的手机或电脑上生成，姓名、订单和小票都不会发给我们。"],
    ["被拒了怎么办？", "把航空公司或银行的拒赔信发给我们，我们退还你付的钱。"]
  ],
  foot: "「今晚谁买单」是独立工具，不是航空公司、银行、保险公司或律师事务所，也不决定赔不赔。", upd: "航空公司和信用卡规则最近核对于 2026 年 12 月 23 日。",
  c: {
    title: "写我的现金索赔信", h1: "三分钟填完，轮到他们着急。", sub: "说说那趟航班，信我们来写。你填的内容不会离开这台设备。",
    s1: "航班", airline: "航空公司", flight: "航班号", date: "原定起飞", dateH: "当地时间，差不多就行。", what: "出了什么问题", notice: "什么时候通知的", late: "最后晚到了多久", exact: "具体晚了多久（如果知道）", exactH: "时:分，比如 4:35", why: "航空公司的解释",
    s2: "旅客", who: "姓名（和机票上一样，用拼音）", others: "同一订单的其他人", othersH: "拼音姓名，用逗号隔开", ref: "订单编号", email: "你的邮箱", emailH: "会写进信里，航空公司好回复你",
    s3: "餐费和酒店", s3s: "选填。除了现金，这些航空公司也该管。", ccy: "币种", add: "加一笔", kinds: { hotel: "酒店", food: "吃饭", ride: "交通", other: "其他" }, what1: "项目", when: "日期", where: "商家（英文）", amount: "金额", photo: "加照片",
    s4: "材料", s4s: "选填，有的话更有力。", docs: { pass: ["订单或登机牌", "照片、截图或 PDF"], told: ["航空公司说了什么", "它发的邮件或短信"] },
    s5: "天气记录", s5s: "他们说是天气，我们就查机场当时写下的记录。", wxFine: "没有恶劣天气，会放进索赔信。", wxBad: "确实有恶劣天气，不会放进索赔信；现金部分航空公司可能拒赔。", wxGet: "正在读取记录", wxFail: "气象数据没有回应。", retry: "再试一次",
    sum: "你要索赔", each: "{n}，每人 {amt}", costs: "外加费用 {x}", no: "按你填的情况，这趟不符合条件，请检查上面的内容。", missing: "还差", get: "拿到我的信，{price}", getpaid: "下载索赔信", paid: "已付款，信都准备好了。",
    next: "发出去，然后盯紧", n1: ["把索赔信发给{air}", "找到它的索赔表格，粘贴文字，附上 PDF。"], n1a: "找表格", n1b: "复制文字", n2: ["{date}：还没给钱，或者说不？", "发第二封信。"], n2a: "下载回信", n3: ["{date}：还是没动静？", "交给 {body}。"], n3a: "下载投诉信", cal: "把两个日期加到日历",
    fields: { airline: "航空公司", flight: "航班号", from: "出发机场", to: "到达机场", date: "日期", what: "出了什么问题", late: "晚了多久", why: "航空公司的解释", who: "姓名", email: "邮箱" }, clear: "重新填写", demo: "填入样本"
  }
}
};
const UNIT = { EUR: "欧元", GBP: "英镑", CAD: "加元", USD: "美元" }, SIGN = { EUR: "€", GBP: "£", CAD: "CA$", USD: "$" };
export const cash = (n, cur, L) => { const t = (+n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 }); return L === "zh" ? `${t} ${UNIT[cur] || cur}` : (SIGN[cur] || "") + t; };
export const land = (c, L) => { try { return new Intl.DisplayNames(L === "zh" ? "zh-CN" : "en", { type: "region" }).of(c); } catch { return c; } };
// The city names people in China type and read.
const C = "PEK北京 PKX北京大兴 PVG上海浦东 SHA上海虹桥 CAN广州 SZX深圳 TFU成都天府 CTU成都双流 CKG重庆 XIY西安 HGH杭州 NKG南京 WUH武汉 CSX长沙 XMN厦门 FOC福州 TAO青岛 TNA济南 DLC大连 SHE沈阳 HRB哈尔滨 CGO郑州 KMG昆明 HAK海口 SYX三亚 TSN天津 HKG香港 MFM澳门 TPE台北桃园 TSA台北松山 KHH高雄 LHR伦敦希思罗 LGW伦敦盖特威克 STN伦敦斯坦斯特德 LTN伦敦卢顿 LCY伦敦城市 MAN曼彻斯特 EDI爱丁堡 BHX伯明翰 GLA格拉斯哥 CDG巴黎戴高乐 ORY巴黎奥利 NCE尼斯 LYS里昂 MRS马赛 FRA法兰克福 MUC慕尼黑 BER柏林 DUS杜塞尔多夫 HAM汉堡 STR斯图加特 CGN科隆 AMS阿姆斯特丹 BRU布鲁塞尔 ZRH苏黎世 GVA日内瓦 VIE维也纳 FCO罗马 MXP米兰马尔彭萨 LIN米兰利纳特 VCE威尼斯 FLR佛罗伦萨 NAP那不勒斯 BLQ博洛尼亚 MAD马德里 BCN巴塞罗那 AGP马拉加 LIS里斯本 OPO波尔图 ATH雅典 JTR圣托里尼 DUB都柏林 CPH哥本哈根 ARN斯德哥尔摩 OSL奥斯陆 TOS特罗姆瑟 HEL赫尔辛基 RVN罗瓦涅米 KEF雷克雅未克 PRG布拉格 BUD布达佩斯 WAW华沙 KRK克拉科夫 IST伊斯坦布尔 SVO莫斯科 YYZ多伦多 YVR温哥华 YUL蒙特利尔 YYC卡尔加里 YEG埃德蒙顿 YOW渥太华 YHZ哈利法克斯 JFK纽约肯尼迪 EWR纽约纽瓦克 LGA纽约拉瓜迪亚 BOS波士顿 IAD华盛顿杜勒斯 DCA华盛顿里根 PHL费城 ORD芝加哥 DTW底特律 ATL亚特兰大 MIA迈阿密 MCO奥兰多 DFW达拉斯 IAH休斯敦 DEN丹佛 LAS拉斯维加斯 LAX洛杉矶 SFO旧金山 SJC圣何塞 SEA西雅图 SAN圣地亚哥 HNL檀香山 NRT东京成田 HND东京羽田 KIX大阪 ICN首尔 SIN新加坡 BKK曼谷 KUL吉隆坡 HKT普吉岛 DPS巴厘岛 MNL马尼拉 SGN胡志明市 HAN河内 DEL德里 DXB迪拜 DOH多哈 AUH阿布扎比 CAI开罗 SYD悉尼 MEL墨尔本 AKL奥克兰";
export const CITY = Object.fromEntries(C.split(" ").map(x => [x.slice(0, 3), x.slice(3)]));

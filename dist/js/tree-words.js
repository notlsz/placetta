/* Every word on the front page. Traditional Chinese is made from zh by build.mjs. */
const TREE = {
en: {
  name: "Count the Rings", title: "You wrote a tree", drop: "Drop it here", lang: "Language",
  n_prints: "Prints", n_gifts: "Gifts", n_acc: "Accused of using AI?", n_open: "Open a file", free: "It’s free",
  h1: "You wrote a tree.", sub: "Write to someone you love, or open something you’ve already written. Every save grows a ring. Then hang it on the wall.",
  open: "Open your Word file", write: "Start writing", note: "Nothing you write is sent to us.",
  v_h: "{x} wrote a tree.", v_h0: "Your friend wrote a tree.", v_p: "{t} has {n}. What have you written?", v_t0: "It",
  d_name: "Dear Mom", d_mine: "Your page", ink: "Write to someone. Each time you pause, we save, and a ring grows.", ready: "Ready", typing: "Writing", saved: "Saved, ring {n}", w_n: "{n} words", w_1: "1 word",
  t_love: "You couldn’t leave this line alone.", t_love_p: "It took {k} saves.", t_grow: "{n} so far.", t_grow_p: "Keep going, or hang it up.", t_btn: "Hang it up", t_try: "Try it yourself", t_lump: "That came in all at once.", t_lump_p: "So it’s one ring. Give each sentence its own?", t_lump_b: "Yes, grow them",
  script: [[null, "Dear Mom,\n\nYou read every draft."], ["draft", " I ever wrote"], [null, " Especially the bad ones."], ["wrote", ", twice"], [null, "\n\nI finished it tonight. This is what it grew into."], [null, "\n\nLove, Nora"]],
  proof: "We tried it on 3,389 real Word files, and 96 in 100 grew a tree.",
  k_h: "Keep it, give it, or prove it.",
  k: [["A print of your tree", "Your rings, your title and your name, in every size for your wall and your phone.", "$19, once", "Make a print"], ["A tree for someone else", "A card to print or send today. They open something they wrote, or write it right there.", "$19, once", "Give one"], ["Evidence that you wrote it", "For anyone accused of using AI: your paper save by save, and the reply to send.", "$29, once", "Check my paper"]], k_ev: "44 saves", k_ev2: "No single one holds more than 14%",
  a_h: "The part you couldn’t leave alone.", a_p: "Open a file, and it finds the paragraph you kept going back to. Each color is another save.", a_n: "{n} visits", a_c: "More than anywhere else in the paper.",
  tale: [[0, "Every spring my grandmother refused to throw away the seed envelopes. "], [1, "I thought "], [2, "she was being "], [1, "stubborn. "], [3, "She was running "], [4, "an experiment "], [5, "that had lasted, "], [6, "by my count, "], [5, "thirty-one years, "], [7, "and the drawer "], [8, "was her "], [7, "laboratory. "], [9, "Nobody "], [10, "had told her "], [9, "it was science, "], [11, "so nobody "], [12, "had told her "], [11, "to stop."]],
  wall_h: "Years of work, on one wall.", wall_p: "A thesis, a novel, your vows. Your rings, your title and your name, ready to print in every size.", samples: "Sample prints",
  s: [["The Seed Drawer", "Nora Whitfield, 2026", "For Grandma, who kept every envelope"], ["Rivers That Changed Their Minds", "Tomás Arriaga, PhD", ""], ["Our Vows", "June and Theo", ""]],
  b_h: "A letter that grew.", b_p: "Write it on this page, and give them the tree with your words underneath. You don’t need a file, and there’s nothing to ship.", b_btn: "Write a letter", b_name: "Nora, 2026", b_text: "Dear Mom,\n\nYou read every draft I ever wrote, twice. Especially the bad ones.\n\nI finished it tonight. This is what it grew into.",
  c_h: "Nobody else reads it.", c_p: "Your words stay in your browser. Once the page has loaded, turn off your internet and keep writing. Only paying needs a connection.", c_off: "Internet off", c_on: "Still growing",
  faq_h: "Good questions", faq: [
    ["What is a ring?", "The words you added between two saves. Word marks them in your file, and this page does the same when you pause. A longer batch makes a wider ring, from your first page in the middle to your last at the bark."],
    ["I wrote mine in Google Docs.", "Choose File, Download, Microsoft Word, and open that here. Google leaves no save marks, so each paragraph becomes a ring."],
    ["What do I get for $19?", "A JPG and a PDF of your print in eight sizes, from 8 × 10 in to 24 × 36 in and A4 to A2, plus one for your phone. Change the words or the color as often as you like for 90 days."],
    ["Can it be on my wall tomorrow?", "Often, yes. In the US, Staples and CVS both sell same-day posters, and Staples asks for orders by noon. Check your store’s holiday hours first."],
    ["What if I don’t like it?", "Take the money back within 30 days. It’s one tap, and nobody asks why."],
    ["Does it show whether AI wrote it?", "No. It shows how the words went into the file. One ring means they all came in at once, and people do that too."]],
  end_h: "What will you write?", accused: "For the accused", terms: "Terms", privacy: "Privacy",
  r_n: "{n} rings", r_1: "1 ring", l_n: "{n} rings", l_1: "1 ring", r_h: "You grew this.", r_saves: "{w} words, added over {n} saves. Your first page is in the middle, and your last is at the bark.", r_paras: "This file has too few save marks to draw, so each of its {n} paragraphs is a ring. The first is in the middle, and the last is at the bark.", r_lines: "This file has too few save marks to draw, so each of its {n} sentences is a ring. The first is in the middle, and the last is at the bark.",
  r_time: " Word had it open for {h} hours.", st_h: "The part you couldn’t leave alone.", st_p: "You added to this paragraph in {k} different saves, more than anywhere else. Each color is another visit.",
  hang: "Hang it up", friend: "Show a friend", pic: "Save a picture", again: "Open another file", linked: "Link copied", saved_pic: "Saved",
  ring_at: "Ring {i} of {n}, {w} words", ring_at1: "Ring {i} of {n}, 1 word", touch: "Touch a ring to read what you wrote there.",
  m_h: "Make your print", f_title: "Title", f_name: "Name and year", f_line: "One more line, if you like", lines: ["For Mom, who read every draft", "For my advisor, with thanks", "Written the slow way"], line_h: "{h} hours in Word", f_words: "Under the tree", w_with: "Your words", w_only: "Just a title", f_color: "Color", colors: ["Sky", "Forest", "Night", "Blossom", "Sun", "Ink"], untitled: "My thesis",
  buy: "Get my print for $19", buy_p: "Every size up to 24 × 36 in, for your wall and your phone. Money back in one tap for 30 days.", send: "Send a free picture", send_p: "The free picture is sized for messages and has our address on it.", hold: "Press and hold the picture to save or send it.", done: "Done",
  now: [["12-10", "12-25", "Nothing to ship, so it’s ready before Christmas."], ["02-01", "02-14", "Nothing to ship, so it’s ready before Valentine’s Day."], ["05-01", "05-08", "Nothing to ship, so it’s ready before Mother’s Day."], ["06-08", "06-15", "Nothing to ship, so it’s ready before Father’s Day."]], try: "Make it free in this preview", soon: "Checkout opens soon.",
  p_h: "It’s yours. Hang it up.", p_m: "Your print is ready.", p_edit: "Change your words here any time in the next 90 days. The print below changes with them.", p_open: "Open the same Word file, or write your letter again, and it’s ready to print.", size: "Size", phone: "Phone wallpaper", jpg: "Download JPG", pdf: "Download PDF", making: "Making it", kinds: "Photo counters and phones take the JPG. Print shops like the PDF.", today: "In the US, Staples and CVS both sell same-day posters.",
  gd_h: "Your gift is ready to send.", gd_p: "Print the card, or send the link in a message. It works for a year.", gd_to: "To", gd_from: "From", gd_get: "Download the card", gd_copy: "Copy the link",
  rg_h: "Someone gave you a tree.", rg_p: "Open something you wrote in Word, or write a few lines right here. Your print is already paid for.", rg_no: "This gift link doesn’t work anymore. Ask the person who sent it.",
  c_h2: ["You wrote", "a tree."], c_to: "For {x}", c_from: "From {x}", c_p2: ["Scan this, then open something", "you wrote, or write it there.", "Your print is paid for."],
  share_t: "I wrote a tree. It has {n}. What does yours look like?",
  keep: "Keep this page’s address. It opens your order again for 90 days, on any device.", keep_g: "Keep this page’s address. It opens your gift again for a year, on any device.", back: "Take my $19 back", back_sure: "Tap again to take your $19 back", back_ok: "Your $19 is on its way back. It takes 5 to 10 days to show up.", back_no: "That didn’t go through. Write to support@placetta.com and we’ll send it back.", back_late: "This order is more than 30 days old, so it can’t be refunded here.",
  pay_no: "We couldn’t find that payment. If you were charged, write to support@placetta.com.", pay_gone: "This order was refunded, so it’s closed.", pay_wait: "Checking your payment",
  e_doc: "That’s an older or locked Word file. Open it in Word, save a copy as .docx without a password, and open the copy here.", e_pdf: "That’s a PDF, and PDFs don’t keep the rings. Open the Word file it was made from.", e_not: "That isn’t a Word file. Look for one that ends in .docx.", e_bad: "This file is damaged or isn’t a real Word file. Try another copy.", e_big: "That file is over 80 MB. Open a copy without the pictures.", e_short: "There isn’t enough writing in this file to grow a tree. Open something longer.", e_make: "Your browser couldn’t make that size. Try a smaller one, or open this page on a computer."
},
zh: {
  name: "数年轮", title: "你写了一棵树", drop: "拖到这里", lang: "语言",
  n_prints: "做成画", n_gifts: "送人", n_acc: "被说用 AI 写的？", n_open: "打开文件", free: "免费",
  h1: "你写了一棵树。", sub: "写给你爱的人，或者打开你早就写好的文章。每保存一次，就长出一圈年轮。写完了，挂上墙。",
  open: "打开我的 Word 文件", write: "现在就写", note: "你写的字不会发给我们。",
  v_h: "{x}写了一棵树。", v_h0: "你的朋友写了一棵树。", v_p: "{t}有 {n}。你写过什么？", v_t0: "它",
  d_name: "写给妈妈", d_mine: "你的这一页", ink: "写给一个人吧。你每停一下，我们就保存一次，长出一圈年轮。", ready: "可以写了", typing: "正在写", saved: "已保存，第 {n} 圈", w_n: "{n} 字", w_1: "1 字",
  t_love: "这一句，你一直放不下。", t_love_p: "分 {k} 次才写完。", t_grow: "已经有 {n}了。", t_grow_p: "接着写，或者把它挂起来。", t_btn: "挂上墙", t_try: "我也来写", t_lump: "这些字是一次进来的。", t_lump_p: "所以只有一圈。要让每句话各长一圈吗？", t_lump_b: "每句一圈",
  script: [[null, "妈：\n\n每一稿你都读过。"], ["\n\n", "我写的"], [null, "写得差的那些，你读得最认真。"], ["都读过", "两遍"], [null, "\n\n今晚终于写完了。它长成了这个样子。"], [null, "\n\n知夏"]],
  proof: "我们试了 3,389 份真实的 Word 文件，每 100 份里有 96 份长成了树。",
  k_h: "留给自己，送给别人，或者拿来作证。",
  k: [["把你的树做成画", "你的年轮、标题和名字，墙上和手机上的尺寸都有。", "19 美元，一次付清", "做一张画"], ["送别人一棵树", "一张卡片，今天就能打印或发出去。对方打开自己写过的，或者当场写几句。", "19 美元，一次付清", "送一张"], ["证明是你写的", "给被怀疑用 AI 的人：论文逐次保存的记录，还有今天就能发的回信。", "29 美元，一次付清", "查我的论文"]], k_ev: "44 次保存", k_ev2: "没有哪一次超过全文的 14%",
  a_h: "你一直放不下的那一段。", a_p: "打开一份文件，我们找出你回去改得最多的那一段。每种颜色，就是又保存了一次。", a_n: "回来 {n} 次", a_c: "比全文哪一段都多。",
  tale: [[0, "每年春天，外婆都不肯扔掉前一年的种子信封。"], [1, "我以为她"], [2, "只是"], [1, "固执。"], [3, "后来才明白，"], [4, "她在做一个实验，"], [5, "按我的推算，"], [6, "已经做了"], [5, "三十一年，"], [7, "那个抽屉"], [8, "就是她的"], [7, "实验室。"], [9, "没有人告诉她"], [10, "这叫科学，"], [11, "也就没有人"], [12, "让她停下来。"]],
  wall_h: "几年的心血，挂上墙。", wall_p: "一篇论文、一部小说、一份誓词。你的年轮、标题和名字，每种尺寸都能直接打印。", samples: "样图",
  s: [["外婆的种子抽屉", "林知夏，2026", "送给外婆，每个信封她都留着"], ["改道的河", "周以宁，博士论文", ""], ["我们的誓词", "小满和阿川", ""]],
  b_h: "一封会长大的信。", b_p: "就在这一页写，然后把这棵树送给他，你写的字就在树下。不需要文件，也不用等快递。", b_btn: "写一封信", b_name: "知夏，2026", b_text: "妈：\n\n我写的每一稿你都读过两遍。写得差的那些，你读得最认真。\n\n今晚终于写完了。它长成了这个样子。",
  c_h: "没有别人会读到。", c_p: "你写的字只留在你的浏览器里。网页打开后，断网也能接着写，只有付款时需要联网。", c_off: "已断网", c_on: "还在长",
  faq_h: "你可能想问", faq: [
    ["什么是一圈？", "两次保存之间写下的字。Word 会在文件里做记号，这个网页在你停笔时也会这样做。写得越多，圈越宽，第一页在中心，最后一页贴着树皮。"],
    ["我是用 Google Docs 或 WPS 写的。", "Google Docs 选「文件」「下载」「Microsoft Word」，WPS 另存为 .docx，再在这里打开。如果文件里没有保存记录，每一段就是一圈。"],
    ["19 美元能拿到什么？", "八种尺寸的 JPG 和 PDF，从 A4、A3、A2 到 24 × 36 英寸，再加一张手机壁纸。90 天内，文字和颜色随便改。"],
    ["明天就能挂上墙吗？", "多半可以。把文件发给附近的图文店，一般当天就能打出来。"],
    ["不喜欢怎么办？", "30 天内点一下就退款，不问原因。"],
    ["它能看出是不是 AI 写的吗？", "不能。它只显示文字是怎么进到文件里的。只有一圈，说明文字是一次进来的，人也常常这样做。"]],
  end_h: "你想写什么？", accused: "被指控用 AI？", terms: "条款", privacy: "隐私",
  r_n: "{n} 圈年轮", r_1: "1 圈年轮", l_n: "{n} 圈", l_1: "1 圈", r_h: "这是你种出来的。", r_saves: "{w} {u}，分 {n} 次保存写成。第一页在中心，最后一页贴着树皮。", r_paras: "这份文件的保存记录太少，画不出来，所以 {n} 段文字，每段一圈。第一段在中心，最后一段贴着树皮。", r_lines: "这份文件的保存记录太少，画不出来，所以 {n} 句话，每句一圈。第一句在中心，最后一句贴着树皮。",
  r_time: "Word 记着，它一共打开了 {h} 小时。", st_h: "你一直放不下的那一段。", st_p: "这一段你分 {k} 次保存写成，比哪一段都多。每种颜色，就是你又回来了一次。",
  hang: "挂上墙", friend: "发给朋友", pic: "保存图片", again: "换一个文件", linked: "链接已复制", saved_pic: "已保存",
  ring_at: "第 {i} 圈，共 {n} 圈，{w} {u}", ring_at1: "第 {i} 圈，共 {n} 圈，1 {u}", touch: "点一圈，看看你在那里写了什么。",
  m_h: "做成一张画", f_title: "标题", f_name: "名字和年份", f_line: "再加一句，不写也行", lines: ["送给妈妈，每一稿她都读过", "谢谢我的导师", "一个字一个字写出来的"], line_h: "在 Word 里的 {h} 小时", f_words: "树下写什么", w_with: "你写的字", w_only: "只写标题", f_color: "颜色", colors: ["天空", "森林", "夜晚", "花", "太阳", "墨"], untitled: "我的毕业论文",
  buy: "19 美元，拿走这张画", buy_p: "从 A4 到 24 × 36 英寸，墙上和手机上都能用。30 天内点一下就退款。", send: "先发一张免费的", send_p: "免费的那张适合发消息，图上带着我们的网址。", hold: "长按图片，就能保存或转发。", done: "好了",
  now: [["12-20", "12-31", "不用等快递，赶得上元旦。"], ["02-01", "02-14", "不用等快递，赶得上情人节。"], ["05-01", "05-08", "不用等快递，赶得上母亲节。"], ["06-08", "06-15", "不用等快递，赶得上父亲节。"]], try: "在预览里免费生成", soon: "很快开放付款。",
  p_h: "归你了，挂起来吧。", p_m: "你的画做好了。", p_edit: "90 天内，随时可以在这里改字，下面的画会跟着变。", p_open: "再打开一次同一个 Word 文件，或者把信重新写一遍，就能打印了。", size: "尺寸", phone: "手机壁纸", jpg: "下载 JPG", pdf: "下载 PDF", making: "正在生成", kinds: "手机和照片冲印用 JPG，图文店用 PDF 更清晰。", today: "附近的图文店一般当天就能打出来。",
  gd_h: "礼物准备好了。", gd_p: "可以把卡片打印出来，也可以直接发链接。一年内都能用。", gd_to: "送给", gd_from: "来自", gd_get: "下载卡片", gd_copy: "复制链接",
  rg_h: "有人送了你一棵树。", rg_p: "打开你用 Word 写过的东西，或者就在这里写几句。这张画已经付过钱了。", rg_no: "这个礼物链接已经失效，请问问送你的人。",
  c_h2: ["你写了", "一棵树。"], c_to: "送给 {x}", c_from: "来自 {x}", c_p2: ["扫码，打开你写过的东西，", "或者当场写几句。", "这张画已经付过钱了。"],
  share_t: "我写了一棵树，有 {n}。你的长什么样？",
  keep: "请保存本页网址。90 天内，在任何设备上都能再次打开你的订单。", keep_g: "请保存本页网址。一年内，在任何设备上都能再次打开这份礼物。", back: "退回我的 19 美元", back_sure: "再点一次，确认退款", back_ok: "19 美元正在退回，5 到 10 天到账。", back_no: "没有成功。请写信到 support@placetta.com，我们会退给你。", back_late: "订单已超过 30 天，无法在这里退款。",
  pay_no: "没有找到这笔付款。如果已经扣款，请写信到 support@placetta.com。", pay_gone: "这笔订单已退款并关闭。", pay_wait: "正在确认付款",
  e_doc: "这是旧格式或加了密码的 Word 文件。请在 Word 里另存一份不带密码的 .docx，再在这里打开那一份。", e_pdf: "这是 PDF，PDF 里没有年轮。请打开生成它的 Word 文件。", e_not: "这不是 Word 文件。请找一个以 .docx 结尾的文件。", e_bad: "文件已损坏，或不是真正的 Word 文件。换一份试试。", e_big: "文件超过 80 MB。请打开去掉图片的副本。", e_short: "这个文件里的字太少，长不成一棵树。换一篇长一点的吧。", e_make: "你的浏览器做不了这个尺寸。请选小一点的，或在电脑上打开本页。"
}
};
TREE.hant = {
 "name": "數年輪",
 "title": "你寫了一棵樹",
 "drop": "拖到這裡",
 "lang": "語言",
 "n_prints": "做成畫",
 "n_gifts": "送人",
 "n_acc": "被說用 AI 寫的？",
 "n_open": "打開文件",
 "free": "免費",
 "h1": "你寫了一棵樹。",
 "sub": "寫給你愛的人，或者打開你早就寫好的文章。每保存一次，就長出一圈年輪。寫完了，掛上牆。",
 "open": "打開我的 Word 文件",
 "write": "現在就寫",
 "note": "你寫的字不會發給我們。",
 "v_h": "{x}寫了一棵樹。",
 "v_h0": "你的朋友寫了一棵樹。",
 "v_p": "{t}有 {n}。你寫過什麼？",
 "v_t0": "它",
 "d_name": "寫給媽媽",
 "d_mine": "你的這一頁",
 "ink": "寫給一個人吧。你每停一下，我們就保存一次，長出一圈年輪。",
 "ready": "可以寫了",
 "typing": "正在寫",
 "saved": "已保存，第 {n} 圈",
 "w_n": "{n} 字",
 "w_1": "1 字",
 "t_love": "這一句，你一直放不下。",
 "t_love_p": "分 {k} 次才寫完。",
 "t_grow": "已經有 {n}了。",
 "t_grow_p": "接著寫，或者把它掛起來。",
 "t_btn": "掛上牆",
 "t_try": "我也來寫",
 "t_lump": "這些字是一次進來的。",
 "t_lump_p": "所以只有一圈。要讓每句話各長一圈嗎？",
 "t_lump_b": "每句一圈",
 "script": [
  [
   null,
   "媽：\n\n每一稿你都讀過。"
  ],
  [
   "\n\n",
   "我寫的"
  ],
  [
   null,
   "寫得差的那些，你讀得最認真。"
  ],
  [
   "都讀過",
   "兩遍"
  ],
  [
   null,
   "\n\n今晚終於寫完了。它長成了這個樣子。"
  ],
  [
   null,
   "\n\n知夏"
  ]
 ],
 "proof": "我們試了 3,389 份真實的 Word 文件，每 100 份裡有 96 份長成了樹。",
 "k_h": "留給自己，送給別人，或者拿來作證。",
 "k": [
  [
   "把你的樹做成畫",
   "你的年輪、標題和名字，牆上和手機上的尺寸都有。",
   "19 美元，一次付清",
   "做一張畫"
  ],
  [
   "送別人一棵樹",
   "一張卡片，今天就能打印或發出去。對方打開自己寫過的，或者當場寫幾句。",
   "19 美元，一次付清",
   "送一張"
  ],
  [
   "證明是你寫的",
   "給被懷疑用 AI 的人：論文逐次保存的記錄，還有今天就能發的回信。",
   "29 美元，一次付清",
   "查我的論文"
  ]
 ],
 "k_ev": "44 次保存",
 "k_ev2": "沒有哪一次超過全文的 14%",
 "a_h": "你一直放不下的那一段。",
 "a_p": "打開一份文件，我們找出你回去改得最多的那一段。每種顏色，就是又保存了一次。",
 "a_n": "回來 {n} 次",
 "a_c": "比全文哪一段都多。",
 "tale": [
  [
   0,
   "每年春天，外婆都不肯扔掉前一年的種子信封。"
  ],
  [
   1,
   "我以為她"
  ],
  [
   2,
   "只是"
  ],
  [
   1,
   "固執。"
  ],
  [
   3,
   "後來才明白，"
  ],
  [
   4,
   "她在做一個實驗，"
  ],
  [
   5,
   "按我的推算，"
  ],
  [
   6,
   "已經做了"
  ],
  [
   5,
   "三十一年，"
  ],
  [
   7,
   "那個抽屜"
  ],
  [
   8,
   "就是她的"
  ],
  [
   7,
   "實驗室。"
  ],
  [
   9,
   "沒有人告訴她"
  ],
  [
   10,
   "這叫科學，"
  ],
  [
   11,
   "也就沒有人"
  ],
  [
   12,
   "讓她停下來。"
  ]
 ],
 "wall_h": "幾年的心血，掛上牆。",
 "wall_p": "一篇論文、一部小說、一份誓詞。你的年輪、標題和名字，每種尺寸都能直接打印。",
 "samples": "樣圖",
 "s": [
  [
   "外婆的種子抽屜",
   "林知夏，2026",
   "送給外婆，每個信封她都留著"
  ],
  [
   "改道的河",
   "周以寧，博士論文",
   ""
  ],
  [
   "我們的誓詞",
   "小滿和阿川",
   ""
  ]
 ],
 "b_h": "一封會長大的信。",
 "b_p": "就在這一頁寫，然後把這棵樹送給他，你寫的字就在樹下。不需要文件，也不用等快遞。",
 "b_btn": "寫一封信",
 "b_name": "知夏，2026",
 "b_text": "媽：\n\n我寫的每一稿你都讀過兩遍。寫得差的那些，你讀得最認真。\n\n今晚終於寫完了。它長成了這個樣子。",
 "c_h": "沒有別人會讀到。",
 "c_p": "你寫的字只留在你的瀏覽器裡。網頁打開後，斷網也能接著寫，只有付款時需要聯網。",
 "c_off": "已斷網",
 "c_on": "還在長",
 "faq_h": "你可能想問",
 "faq": [
  [
   "什麼是一圈？",
   "兩次保存之間寫下的字。Word 會在文件裡做記號，這個網頁在你停筆時也會這樣做。寫得越多，圈越寬，第一頁在中心，最後一頁貼著樹皮。"
  ],
  [
   "我是用 Google Docs 或 WPS 寫的。",
   "Google Docs 選「文件」「下載」「Microsoft Word」，WPS 另存為 .docx，再在這裡打開。如果文件裡沒有保存記錄，每一段就是一圈。"
  ],
  [
   "19 美元能拿到什麼？",
   "八種尺寸的 JPG 和 PDF，從 A4、A3、A2 到 24 × 36 英寸，再加一張手機壁紙。90 天內，文字和顏色隨便改。"
  ],
  [
   "明天就能掛上牆嗎？",
   "多半可以。把文件發給附近的圖文店，一般當天就能打出來。"
  ],
  [
   "不喜歡怎麼辦？",
   "30 天內點一下就退款，不問原因。"
  ],
  [
   "它能看出是不是 AI 寫的嗎？",
   "不能。它只顯示文字是怎麼進到文件裡的。只有一圈，說明文字是一次進來的，人也常常這樣做。"
  ]
 ],
 "end_h": "你想寫什麼？",
 "accused": "被指控用 AI？",
 "terms": "條款",
 "privacy": "隱私",
 "r_n": "{n} 圈年輪",
 "r_1": "1 圈年輪",
 "l_n": "{n} 圈",
 "l_1": "1 圈",
 "r_h": "這是你種出來的。",
 "r_saves": "{w} {u}，分 {n} 次保存寫成。第一頁在中心，最後一頁貼著樹皮。",
 "r_paras": "這份文件的保存記錄太少，畫不出來，所以 {n} 段文字，每段一圈。第一段在中心，最後一段貼著樹皮。",
 "r_lines": "這份文件的保存記錄太少，畫不出來，所以 {n} 句話，每句一圈。第一句在中心，最後一句貼著樹皮。",
 "r_time": "Word 記著，它一共打開了 {h} 小時。",
 "st_h": "你一直放不下的那一段。",
 "st_p": "這一段你分 {k} 次保存寫成，比哪一段都多。每種顏色，就是你又回來了一次。",
 "hang": "掛上牆",
 "friend": "發給朋友",
 "pic": "保存圖片",
 "again": "換一個文件",
 "linked": "鏈接已複製",
 "saved_pic": "已保存",
 "ring_at": "第 {i} 圈，共 {n} 圈，{w} {u}",
 "ring_at1": "第 {i} 圈，共 {n} 圈，1 {u}",
 "touch": "點一圈，看看你在那裡寫了什麼。",
 "m_h": "做成一張畫",
 "f_title": "標題",
 "f_name": "名字和年份",
 "f_line": "再加一句，不寫也行",
 "lines": [
  "送給媽媽，每一稿她都讀過",
  "謝謝我的導師",
  "一個字一個字寫出來的"
 ],
 "line_h": "在 Word 裡的 {h} 小時",
 "f_words": "樹下寫什麼",
 "w_with": "你寫的字",
 "w_only": "只寫標題",
 "f_color": "顏色",
 "colors": [
  "天空",
  "森林",
  "夜晚",
  "花",
  "太陽",
  "墨"
 ],
 "untitled": "我的畢業論文",
 "buy": "19 美元，拿走這張畫",
 "buy_p": "從 A4 到 24 × 36 英寸，牆上和手機上都能用。30 天內點一下就退款。",
 "send": "先發一張免費的",
 "send_p": "免費的那張適合發消息，圖上帶著我們的網址。",
 "hold": "長按圖片，就能保存或轉發。",
 "done": "好了",
 "now": [
  [
   "12-20",
   "12-31",
   "不用等快遞，趕得上元旦。"
  ],
  [
   "02-01",
   "02-14",
   "不用等快遞，趕得上情人節。"
  ],
  [
   "05-01",
   "05-08",
   "不用等快遞，趕得上母親節。"
  ],
  [
   "06-08",
   "06-15",
   "不用等快遞，趕得上父親節。"
  ]
 ],
 "try": "在預覽裡免費生成",
 "soon": "很快開放付款。",
 "p_h": "歸你了，掛起來吧。",
 "p_m": "你的畫做好了。",
 "p_edit": "90 天內，隨時可以在這裡改字，下面的畫會跟著變。",
 "p_open": "再打開一次同一個 Word 文件，或者把信重新寫一遍，就能打印了。",
 "size": "尺寸",
 "phone": "手機壁紙",
 "jpg": "下載 JPG",
 "pdf": "下載 PDF",
 "making": "正在生成",
 "kinds": "手機和照片沖印用 JPG，圖文店用 PDF 更清晰。",
 "today": "附近的圖文店一般當天就能打出來。",
 "gd_h": "禮物準備好了。",
 "gd_p": "可以把卡片打印出來，也可以直接發鏈接。一年內都能用。",
 "gd_to": "送給",
 "gd_from": "來自",
 "gd_get": "下載卡片",
 "gd_copy": "複製鏈接",
 "rg_h": "有人送了你一棵樹。",
 "rg_p": "打開你用 Word 寫過的東西，或者就在這裡寫幾句。這張畫已經付過錢了。",
 "rg_no": "這個禮物鏈接已經失效，請問問送你的人。",
 "c_h2": [
  "你寫了",
  "一棵樹。"
 ],
 "c_to": "送給 {x}",
 "c_from": "來自 {x}",
 "c_p2": [
  "掃碼，打開你寫過的東西，",
  "或者當場寫幾句。",
  "這張畫已經付過錢了。"
 ],
 "share_t": "我寫了一棵樹，有 {n}。你的長什麼樣？",
 "keep": "請保存本頁網址。90 天內，在任何設備上都能再次打開你的訂單。",
 "keep_g": "請保存本頁網址。一年內，在任何設備上都能再次打開這份禮物。",
 "back": "退回我的 19 美元",
 "back_sure": "再點一次，確認退款",
 "back_ok": "19 美元正在退回，5 到 10 天到賬。",
 "back_no": "沒有成功。請寫信到 support@placetta.com，我們會退給你。",
 "back_late": "訂單已超過 30 天，無法在這裡退款。",
 "pay_no": "沒有找到這筆付款。如果已經扣款，請寫信到 support@placetta.com。",
 "pay_gone": "這筆訂單已退款並關閉。",
 "pay_wait": "正在確認付款",
 "e_doc": "這是舊格式或加了密碼的 Word 文件。請在 Word 裡另存一份不帶密碼的 .docx，再在這裡打開那一份。",
 "e_pdf": "這是 PDF，PDF 裡沒有年輪。請打開生成它的 Word 文件。",
 "e_not": "這不是 Word 文件。請找一個以 .docx 結尾的文件。",
 "e_bad": "文件已損壞，或不是真正的 Word 文件。換一份試試。",
 "e_big": "文件超過 80 MB。請打開去掉圖片的副本。",
 "e_short": "這個文件裡的字太少，長不成一棵樹。換一篇長一點的吧。",
 "e_make": "你的瀏覽器做不了這個尺寸。請選小一點的，或在電腦上打開本頁。"
};
if (typeof module === "object" && module.exports) module.exports = TREE;

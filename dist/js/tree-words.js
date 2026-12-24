/* Every word on the front page. Traditional Chinese is made from zh by build.mjs. */
const TREE = {
en: {
  name: "Count the Rings", title: "You wrote a tree", drop: "Drop it here", lang: "Language",
  h1: "You wrote a tree.", sub: "Every time you saved, Word left a ring in the file. Open your thesis, your novel or your vows, and see what you grew.",
  open: "Open your Word file", note: "Free to look. Your file never leaves this device.", cap: "A real paper with 59 rings.",
  v_h: "{x} wrote a tree.", v_h0: "Your friend wrote a tree.", v_p: "{t} has {n}. Open something you wrote and see yours.", v_t0: "It",
  wall_h: "Years of work, on one wall.", wall_p: "Your rings, your title, your name. Pay once, and every size is ready to print.", price: "$19, once", make: "Make yours", give: "Give one", samples: "Sample prints",
  s: [["The Seed Drawer", "Nora Whitfield, 2026", "For Grandma, who kept every envelope"], ["Rivers That Changed Their Minds", "Tomás Arriaga, PhD", ""], ["Our Vows", "June and Theo", ""]],
  why_h: "Every save leaves a ring", why_p: "Word marks the words you add between two saves, and we draw each mark as a ring. Your first page is in the middle and your last is at the bark. A wide ring means the words came fast.",
  why_c: "Each color here is another save. Open yours to find the part you couldn’t leave alone.", tale: [[0, "Every spring my grandmother "], [1, "refused to throw away "], [0, "the seed envelopes from the year before. "], [2, "I thought she was being stubborn. "], [3, "She was running an experiment that had lasted, by my count, thirty-one years, and "], [4, "the drawer was her laboratory. "], [0, "Nobody had told her it was science, "], [5, "so nobody had told her to stop."]],
  g_h: "A gift that can’t arrive late.", g_p: "Put your mom, your partner or your advisor on your own print: “For Mom, who read every draft.” Or send a card to someone who wrote something, and they open their own file.", g_make: "Make one for them", g_btn: "Send a card for $19",
  a_h: "Accused of using AI?", a_p: "The same rings can show that a paper was written bit by bit. See if yours can help you.", a_btn: "Check my paper", a_mini: "Accused of using AI? Check this file as evidence",
  faq_h: "Good questions", faq: [
    ["I wrote mine in Google Docs.", "Choose File, Download, Microsoft Word, and open that here. Google leaves no save marks, so each paragraph becomes a ring."],
    ["Do you see my file?", "No. It’s read inside your browser, and nothing you wrote is sent to us. Once the page has loaded, it works with the internet off."],
    ["What do I get for $19?", "A JPG and a PDF of your print in eight sizes, from 8 × 10 in to 24 × 36 in and A4 to A2, plus one for your phone. Change the title or the color as often as you like for 90 days."],
    ["Can it be on my wall tomorrow?", "Often, yes. In the US, Staples and CVS both sell same-day posters, and Staples asks for orders by noon. Check your store’s holiday hours first."],
    ["What if I don’t like it?", "Take the money back within 30 days. It’s one tap, and nobody asks why."],
    ["Does it show whether AI wrote it?", "No. It shows how the words went into the file. One ring means they all came in at once, and people do that too."]],
  end_h: "What did you write?", guide: "Free guide", accused: "For the accused", terms: "Terms", privacy: "Privacy",
  r_n: "{n} rings", r_1: "1 ring", r_h: "You grew this.", r_saves: "{w} words, added over {n} saves. Your first page is in the middle, and your last is at the bark.", r_paras: "This file has too few save marks to draw, so each of its {n} paragraphs is a ring. The first is in the middle, and the last is at the bark.", r_lines: "This file has too few save marks to draw, so each of its {n} sentences is a ring. The first is in the middle, and the last is at the bark.",
  r_time: " Word had it open for {h} hours.", st_h: "The part you couldn’t leave alone.", st_p: "You added to this paragraph in {k} different saves, more than anywhere else. Each color is another visit.",
  hang: "Hang it up", friend: "Show a friend", pic: "Save a picture", again: "Open another file", linked: "Link copied", saved: "Saved",
  ring_at: "Ring {i} of {n}, {w} words", ring_at1: "Ring {i} of {n}, 1 word", touch: "Touch a ring to read what you wrote there.",
  m_h: "Make your print", f_title: "Title", f_name: "Name and year", f_line: "One more line, if you like", lines: ["For Mom, who read every draft", "For my advisor, with thanks", "Written the slow way"], line_h: "{h} hours in Word", f_color: "Color", colors: ["Sky", "Forest", "Night", "Blossom", "Sun", "Ink"], untitled: "My thesis",
  buy: "Get my print for $19", buy_p: "Every size up to 24 × 36 in, for your wall and your phone. Money back in one tap for 30 days.", try: "Make it free in this preview", soon: "Checkout opens soon.",
  p_h: "It’s yours. Hang it up.", p_open: "Open the same Word file again to go on.", size: "Size", phone: "Phone wallpaper", jpg: "Download JPG", pdf: "Download PDF", making: "Making it", kinds: "Photo counters and phones take the JPG. Print shops like the PDF.", today: "In the US, Staples and CVS both sell same-day posters.",
  gd_h: "Your gift is ready to send.", gd_p: "Print the card, or send the link in a message. It works for a year.", gd_to: "To", gd_from: "From", gd_get: "Download the card", gd_copy: "Copy the link",
  rg_h: "Someone gave you a tree.", rg_p: "Open something you wrote in Word: a thesis, a novel, your vows. Your print is already paid for.", rg_no: "This gift link doesn’t work anymore. Ask the person who sent it.",
  c_h: ["You wrote", "a tree."], c_to: "For {x}", c_from: "From {x}", c_p: ["Scan this, then open something", "you wrote in Word.", "Your print is paid for."],
  share_t: "I wrote a tree. It has {n}. What does yours look like?",
  keep: "Keep this page’s address. It opens your order again for 90 days, on any device.", keep_g: "Keep this page’s address. It opens your gift again for a year, on any device.", back: "Take my $19 back", back_sure: "Tap again to take your $19 back", back_ok: "Your $19 is on its way back. It takes 5 to 10 days to show up.", back_no: "That didn’t go through. Write to support@placetta.com and we’ll send it back.", back_late: "This order is more than 30 days old, so it can’t be refunded here.",
  pay_no: "We couldn’t find that payment. If you were charged, write to support@placetta.com.", pay_gone: "This order was refunded, so it’s closed.", pay_wait: "Checking your payment",
  e_doc: "That’s an older or locked Word file. Open it in Word, save a copy as .docx without a password, and open the copy here.", e_pdf: "That’s a PDF, and PDFs don’t keep the rings. Open the Word file it was made from.", e_not: "That isn’t a Word file. Look for one that ends in .docx.", e_bad: "This file is damaged or isn’t a real Word file. Try another copy.", e_big: "That file is over 80 MB. Open a copy without the pictures.", e_short: "There isn’t enough writing in this file to grow a tree. Open something longer.", e_make: "Your browser couldn’t make that size. Try a smaller one, or open this page on a computer."
},
zh: {
  name: "数年轮", title: "你写了一棵树", drop: "拖到这里", lang: "语言",
  h1: "你写了一棵树。", sub: "每次保存，Word 都会在文件里留下一圈年轮。打开你的毕业论文、小说或誓词，看看它长成了什么样。",
  open: "打开我的 Word 文件", note: "免费查看，文件不会离开你的设备。", cap: "一篇真实论文，59 圈年轮。",
  v_h: "{x}写了一棵树。", v_h0: "你的朋友写了一棵树。", v_p: "{t}有 {n}。打开你写过的东西，看看你的。", v_t0: "它",
  wall_h: "几年的心血，挂上墙。", wall_p: "你的年轮、你的标题、你的名字。一次付款，各种尺寸都能直接打印。", price: "19 美元，一次付清", make: "做一张我的", give: "送一张", samples: "样图",
  s: [["外婆的种子抽屉", "林知夏，2026", "送给外婆，每个信封她都留着"], ["改道的河", "周以宁，博士论文", ""], ["我们的誓词", "小满和阿川", ""]],
  why_h: "每存一次，就多一圈", why_p: "两次保存之间写下的字，Word 会盖上同一个章，我们把每个章画成一圈。第一页在中心，最后一页贴着树皮。圈越宽，说明那次写得越顺。",
  why_c: "这里每种颜色，就是又保存了一次。打开你的，看看哪一段你一直放不下。", tale: [[0, "每年春天，外婆"], [1, "都不肯扔掉"], [0, "前一年的种子信封。"], [2, "我以为她只是固执。"], [3, "后来才明白，她在做一个实验，按我的推算，已经做了三十一年，"], [4, "那个抽屉就是她的实验室。"], [0, "没有人告诉她这叫科学，"], [5, "也就没有人让她停下来。"]],
  g_h: "不会迟到的礼物。", g_p: "在你的画上写一句「送给妈妈，每一稿她都读过」，今晚就能送给她、爱人或导师。也可以送一张卡片给写过东西的人，让对方打开自己的文件。", g_make: "做一张送给他们", g_btn: "送一张卡片，19 美元",
  a_h: "被说用 AI 写论文？", a_p: "同样的年轮，也能说明论文是一点点写出来的。看看你的文件能不能帮上忙。", a_btn: "查我的论文", a_mini: "被说用 AI 写论文？看这份文件能不能当证据",
  faq_h: "你可能想问", faq: [
    ["我是用 Google Docs 或 WPS 写的。", "Google Docs 选「文件」「下载」「Microsoft Word」，WPS 另存为 .docx，再在这里打开。如果文件里没有保存记录，每一段就是一圈。"],
    ["你们会看到我的文件吗？", "不会。文件只在你的浏览器里读取，内容不会发给我们。网页打开后，断网也能用。"],
    ["19 美元能拿到什么？", "八种尺寸的 JPG 和 PDF，从 A4、A3、A2 到 24 × 36 英寸，再加一张手机壁纸。90 天内，标题和颜色随便改。"],
    ["明天就能挂上墙吗？", "多半可以。把文件发给附近的图文店，一般当天就能打出来。"],
    ["不喜欢怎么办？", "30 天内点一下就退款，不问原因。"],
    ["它能看出是不是 AI 写的吗？", "不能。它只显示文字是怎么进到文件里的。只有一圈，说明文字是一次进来的，人也常常这样做。"]],
  end_h: "你写过什么？", guide: "免费指南", accused: "被指控用 AI？", terms: "条款", privacy: "隐私",
  r_n: "{n} 圈年轮", r_1: "1 圈年轮", r_h: "这是你种出来的。", r_saves: "{w} {u}，分 {n} 次保存写成。第一页在中心，最后一页贴着树皮。", r_paras: "这份文件的保存记录太少，画不出来，所以 {n} 段文字，每段一圈。第一段在中心，最后一段贴着树皮。", r_lines: "这份文件的保存记录太少，画不出来，所以 {n} 句话，每句一圈。第一句在中心，最后一句贴着树皮。",
  r_time: "Word 记着，它一共打开了 {h} 小时。", st_h: "你一直放不下的那一段。", st_p: "这一段你分 {k} 次保存写成，比哪一段都多。每种颜色，就是你又回来了一次。",
  hang: "挂上墙", friend: "发给朋友", pic: "保存图片", again: "换一个文件", linked: "链接已复制", saved: "已保存",
  ring_at: "第 {i} 圈，共 {n} 圈，{w} {u}", ring_at1: "第 {i} 圈，共 {n} 圈，1 {u}", touch: "点一圈，看看你在那里写了什么。",
  m_h: "做成一张画", f_title: "标题", f_name: "名字和年份", f_line: "再加一句，不写也行", lines: ["送给妈妈，每一稿她都读过", "谢谢我的导师", "一个字一个字写出来的"], line_h: "在 Word 里的 {h} 小时", f_color: "颜色", colors: ["天空", "森林", "夜晚", "花", "太阳", "墨"], untitled: "我的毕业论文",
  buy: "19 美元，拿走这张画", buy_p: "从 A4 到 24 × 36 英寸，墙上和手机上都能用。30 天内点一下就退款。", try: "在预览里免费生成", soon: "很快开放付款。",
  p_h: "归你了，挂起来吧。", p_open: "请再打开一次同一个 Word 文件。", size: "尺寸", phone: "手机壁纸", jpg: "下载 JPG", pdf: "下载 PDF", making: "正在生成", kinds: "手机和照片冲印用 JPG，图文店用 PDF 更清晰。", today: "附近的图文店一般当天就能打出来。",
  gd_h: "礼物准备好了。", gd_p: "可以把卡片打印出来，也可以直接发链接。一年内都能用。", gd_to: "送给", gd_from: "来自", gd_get: "下载卡片", gd_copy: "复制链接",
  rg_h: "有人送了你一棵树。", rg_p: "打开你用 Word 写过的东西：毕业论文、小说、誓词。这张画已经付过钱了。", rg_no: "这个礼物链接已经失效，请问问送你的人。",
  c_h: ["你写了", "一棵树。"], c_to: "送给 {x}", c_from: "来自 {x}", c_p: ["扫码，再打开你用 Word", "写过的东西。", "这张画已经付过钱了。"],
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
 "h1": "你寫了一棵樹。",
 "sub": "每次保存，Word 都會在文件裡留下一圈年輪。打開你的畢業論文、小說或誓詞，看看它長成了什麼樣。",
 "open": "打開我的 Word 文件",
 "note": "免費查看，文件不會離開你的設備。",
 "cap": "一篇真實論文，59 圈年輪。",
 "v_h": "{x}寫了一棵樹。",
 "v_h0": "你的朋友寫了一棵樹。",
 "v_p": "{t}有 {n}。打開你寫過的東西，看看你的。",
 "v_t0": "它",
 "wall_h": "幾年的心血，掛上牆。",
 "wall_p": "你的年輪、你的標題、你的名字。一次付款，各種尺寸都能直接打印。",
 "price": "19 美元，一次付清",
 "make": "做一張我的",
 "give": "送一張",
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
 "why_h": "每存一次，就多一圈",
 "why_p": "兩次保存之間寫下的字，Word 會蓋上同一個章，我們把每個章畫成一圈。第一頁在中心，最後一頁貼著樹皮。圈越寬，說明那次寫得越順。",
 "why_c": "這裡每種顏色，就是又保存了一次。打開你的，看看哪一段你一直放不下。",
 "tale": [
  [
   {},
   "每年春天，外婆"
  ],
  [
   {},
   "都不肯扔掉"
  ],
  [
   {},
   "前一年的種子信封。"
  ],
  [
   {},
   "我以為她只是固執。"
  ],
  [
   {},
   "後來才明白，她在做一個實驗，按我的推算，已經做了三十一年，"
  ],
  [
   {},
   "那個抽屜就是她的實驗室。"
  ],
  [
   {},
   "沒有人告訴她這叫科學，"
  ],
  [
   {},
   "也就沒有人讓她停下來。"
  ]
 ],
 "g_h": "不會遲到的禮物。",
 "g_p": "在你的畫上寫一句「送給媽媽，每一稿她都讀過」，今晚就能送給她、愛人或導師。也可以送一張卡片給寫過東西的人，讓對方打開自己的文件。",
 "g_make": "做一張送給他們",
 "g_btn": "送一張卡片，19 美元",
 "a_h": "被說用 AI 寫論文？",
 "a_p": "同樣的年輪，也能說明論文是一點點寫出來的。看看你的文件能不能幫上忙。",
 "a_btn": "查我的論文",
 "a_mini": "被說用 AI 寫論文？看這份文件能不能當證據",
 "faq_h": "你可能想問",
 "faq": [
  [
   "我是用 Google Docs 或 WPS 寫的。",
   "Google Docs 選「文件」「下載」「Microsoft Word」，WPS 另存為 .docx，再在這裡打開。如果文件裡沒有保存記錄，每一段就是一圈。"
  ],
  [
   "你們會看到我的文件嗎？",
   "不會。文件只在你的瀏覽器裡讀取，內容不會發給我們。網頁打開後，斷網也能用。"
  ],
  [
   "19 美元能拿到什麼？",
   "八種尺寸的 JPG 和 PDF，從 A4、A3、A2 到 24 × 36 英寸，再加一張手機壁紙。90 天內，標題和顏色隨便改。"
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
 "end_h": "你寫過什麼？",
 "guide": "免費指南",
 "accused": "被指控用 AI？",
 "terms": "條款",
 "privacy": "隱私",
 "r_n": "{n} 圈年輪",
 "r_1": "1 圈年輪",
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
 "saved": "已保存",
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
 "try": "在預覽裡免費生成",
 "soon": "很快開放付款。",
 "p_h": "歸你了，掛起來吧。",
 "p_open": "請再打開一次同一個 Word 文件。",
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
 "rg_p": "打開你用 Word 寫過的東西：畢業論文、小說、誓詞。這張畫已經付過錢了。",
 "rg_no": "這個禮物鏈接已經失效，請問問送你的人。",
 "c_h": [
  "你寫了",
  "一棵樹。"
 ],
 "c_to": "送給 {x}",
 "c_from": "來自 {x}",
 "c_p": [
  "掃碼，再打開你用 Word",
  "寫過的東西。",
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

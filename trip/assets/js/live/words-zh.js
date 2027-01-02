/* The live build in Chinese (words.js). words-hant.js is this file in Traditional characters, made by
   `node scripts/trip-words.mjs` in Placetta's repository; change this one, then run that. */
export const ZH = {
  title: '出行，都从这里开始',
  back: '返回快哉', trips: '我的预订',
  way: '从落地到开业', steps: [['签证', '看看需要办哪一种，直接申请', '/visas'], ['机票', '选好日期', '#/flights'], ['住宿', '住在门店或验收地点附近', '#/hotels'], ['证照', '开店需要的每一张许可', '/plan']],
  stays: (p) => `${p}的酒店`, homes: (p) => `${p}的民宿`, things: (p) => `${p}的当地玩乐`, cars: (p) => `${p}租车`,
  flights: (a, b) => `${a}飞往${b}`, trains: (a, b) => `${a}到${b}的火车`, transfers: (a, b) => `从${a}到${b}的接送`, cruises: '邮轮', packages: (a, b) => `${a}到${b}，机票加酒店`,
  nights: (k) => `${k} 晚`, travelers: (k) => `${k} 位旅客`, rooms: (k) => `${k} 间房`, oneway: '单程',
  on: '去这里预订', also: '也可以去这里预订', flightOn: '机票', stayOn: '酒店',
  filled: { all: '地点、日期、人数都已填好。', dates: '地点和日期已填好。', place: '地点已填好，日期在那边选。', none: '打开对方的搜索页。' },
  open: (s) => `打开 ${s}`, outside: '预订和付款都在对方网站完成。',
  finding: '正在向酒店询价', found: (k) => `${k} 家酒店`, none: '这几晚这里没有空房。', noneHint: '换个日期，或看看附近的城市。',
  sort: '排序', byPrice: '价格最低', byRating: '评分最高', freeOnly: '可免费取消',
  free: (d) => `${d} 前可免费取消`, norefund: '不可退款', total: (k) => `${k} 晚总价`, nightly: (p) => `每晚 ${p}`, taxes: '已含税费', desk: (p) => `另需到店支付 ${p}`,
  rating: (r) => `${r} 分（满分 10 分）`, stars: (k) => `${k} 星`, see: '查看房型', photo: '酒店没有提供照片',
  rooms_: '房型', about: '酒店介绍', has: '设施', checkin: '入住', checkout: '退房', choose: '预订', gone: '这家酒店这几晚没有空房了。', sleeps: (k) => `最多住 ${k} 人`,
  who: '入住人', whoHint: '请与办理入住时出示的护照或证件一致（用拼音）。', first: '名', last: '姓', email: '邮箱', emailHint: '确认信会发到这里。', room: (k) => `第 ${k} 间的入住人`, same: '与第一间相同',
  pay: '去付款', holding: '正在为您留房', payTitle: '付款', merchant: '由酒店供应商 Nuitee 扣款，我们看不到您的卡号。', changed: (a, b) => `价格变为 ${a}，刚才是 ${b}。`, accept: (a) => `接受 ${a}`,
  confirming: '正在预订', confirmingHint: '可能需要一分钟，请不要关闭页面。', booked: '预订成功', bookedHint: (e) => `请保存预订码。查看或取消预订时需要它和 ${e}。`, code: '预订码', hotelCode: '酒店确认号', paid: '已付', print: '打印', copy: '复制预订码', copied: '已复制',
  unpaid: '付款没有成功', unpaidHint: '没有预订，也没有扣款。', failed: '没有订到房', failedHint: '如果卡上显示了扣款，会在 1 到 2 个工作日内退回。', again: '再试一次', another: '换一间房',
  find: '查找预订', findHint: '输入预订码和预订时用的邮箱。', findGo: '查找', noTrips: '这个浏览器里还没有预订。', state: { held: '未付款', booking: '预订中', booked: '已预订', failed: '未订到', cancelled: '已取消' },
  cancel: '取消预订', cancelFree: (d) => `${d} 前免费。之后酒店会按规定扣费。`, cancelNo: '此价格不可退款，取消后不退钱。', cancelSure: '确认取消', cancelKeep: '保留预订', cancelled: '已取消', back_: (m) => `${m} 将退回到您的卡上。`,
  test: '测试模式：价格来自供应商的测试系统，这里的预订都不是真的。',
  err: { offline: '网络似乎断开了，请稍后再试。', busy: '搜索太频繁，请过几分钟再试。', silent: '酒店系统没有回应，请再试一次。', gone: '这个价格已经没有了，请重新搜索。', none: '没有找到对应的预订，请核对预订码和邮箱。', off: '这里暂时还不能预订酒店。', bad: '请检查日期和姓名后再试。', down: '我们这边出了点问题，请再试一次。', supplier: '酒店系统拒绝了这次预订，请换一间房。', state: '没有可以取消的预订。', script: '付款页面没有加载出来，请检查网络后再试。' },
  desk_: '请我们来订', deskHint: '我们去找，回信告诉您价格，您同意后才预订。在那之前不收任何费用。', deskSay: '您需要什么', deskGo: '发送', deskDone: '收到了', deskDoneHint: (e) => `我们会写信到 ${e}，告诉您价格。`,
  fly: {
    finding: '正在向航空公司询价', found: (k) => `${k} 个航班`, none: '这几天没有航空公司卖这段行程。', noneHint: '换个日期，或换附近的机场。', quick: '时间最短', nonstop: '直飞', stops: (k) => `中转 ${k} 次`, wait: (at, t) => (t ? `${at} 停 ${t}` : at), time: (m) => (m < 60 ? `${m} 分钟` : m % 60 ? `${Math.floor(m / 60)} 小时 ${m % 60} 分` : `${m / 60} 小时`), later: (k) => `+${k} 天`,
    bags: (c, b) => (b ? `${c ? '手提行李，' : ''}托运 ${b} 件${c ? '' : '，无手提行李'}` : c ? '手提行李，无托运' : '不含行李'), unsaid: '', change: { no: '不可改签', fee: (p) => `改签费 ${p}`, free: '免费改签' }, refund: { no: '不可退票', fee: (p) => `退票扣 ${p}`, free: '可全额退票' },
    whole: '总价', all: (k) => `${k} 人总价`, choose: '选择', feeNote: (p) => `价格已含我们的服务费，每位旅客 ${p}。`, fare: (k) => (k > 1 ? `${k} 人票价（含税）` : '票价（含税）'), fee: '服务费', total: '合计',
    who: '乘机人', whoHint: '请与出行用的护照或证件一致（用拼音）。', adult: (k) => `第 ${k} 位旅客`, child: (k) => `第 ${k} 位旅客（儿童）`, born: '出生日期', sex: '护照或证件上的性别', f: '女', m: '男', reach: '航空公司怎么联系您', phone: '电话（带国家区号）', kept: '这些是航空公司要的。出票后，我们立刻删除出生日期和电话。',
    need: { first: '请填写名。', last: '请填写姓。', born: '请选择出生日期。', sex: '请选择证件上的性别。', email: '请填写接收机票的邮箱。', phone: '请填写带国家区号的电话，例如 +86 138 0013 8000。' }, latin: '请用护照上的拼音填写姓名，例如 Mei Lin。', check: '请检查姓名、出生日期和电话。', sold: '这个价格已经没有了，请返回重新选择。', holding: '正在为您留座', another: '换一个航班',
    confirming: '正在出票', booked: '出票成功', failed: '航空公司没有确认这些座位', failedHint: '您的卡没有扣款。如果银行显示了一笔预授权，它会自己消失。', ref: '航空公司预订号',
    give: '退票', giveCash: (p) => `航空公司退回 ${p}，退到您付款的卡上。我们的服务费不退。`, giveNone: '这个票价退票后不退钱。', giveCredit: (p) => `航空公司给 ${p} 的代金额度，用于以后的航班，不是现金。`, giveSure: '确认退票', less: (p) => `航空公司现在只退 ${p}，请看清后再决定。`, credit: (p) => `航空公司为您保留了 ${p} 的额度。`,
  },
  retry: '再试一次', footer: (hotels, flights) => [hotels && '这里预订的酒店由 Nuitee 销售。', flights && '这里预订的机票由快哉销售，由票面上的航空公司承运。'].filter(Boolean).join(''), seller: (s) => `加州旅行销售商注册号 ${s}`, terms: '条款', privacy: '隐私', type: (q) => `搜索“${q}”`, typeSub: '按您输入的内容', popular: '热门目的地', airports: '机场',
};

/* The search bar's own words (ui/searchWidget.js asks core/i18n.js for each by its English). */
export const BAR = {
  ', ': '，', '{n} traveler': '{n} 位旅客', '{n} travelers': '{n} 位旅客', '{n} room': '{n} 间房', '{n} rooms': '{n} 间房', '{n} night': '{n} 晚', '{n} nights': '{n} 晚', '{n} passenger': '{n} 位乘客', '{n} passengers': '{n} 位乘客',
  'Add another room': '再加一间房', Adults: '成人', Children: '儿童', 'Ages 0 to 17': '0 到 17 岁', 'Child {n} age': '第 {n} 位儿童的年龄', 'Room {n}': '第 {n} 间', Remove: '删除', Done: '完成',
  Calendar: '日历', 'Flexible dates': '日期不定', 'Clear dates': '清除日期', Clear: '清除', 'Select a date': '选择日期', 'Select your dates': '选择日期', 'How long do you want to stay?': '想住几晚？', 'When do you want to travel?': '想什么时候出发？', 'You can select more than one month.': '可以选择多个月份。', 'Must include weekend': '必须包含周末', '1 night': '1 晚', '2-3 nights': '2 到 3 晚', '4-5 nights': '4 到 5 晚', '6-7 nights': '6 到 7 晚',
  'Choose a date first': '请先选择日期', 'Pick at least one month': '请至少选择一个月份', 'Choose a destination': '请选择目的地', 'Choose two different stations': '请选择两个不同的车站', 'Origin and destination must differ': '出发地和目的地不能相同', 'No matches. Try another search.': '没有找到，换个词试试。',
  Class: '舱位', 'Class of travel': '舱位', Economy: '经济舱', 'Premium economy': '超级经济舱', Business: '商务舱', First: '头等舱', 'First class': '一等座', Standard: '二等座', 'Standard Premier': '一等座', 'Business Premier': '商务座', 'Pick a time': '选择时间', 'Any port': '任意港口', 'Departure port': '出发港口', 'Drop-off city': '目的地', 'Where do you want to sail?': '想去哪片海？', 'Return to same location': '在取车地点还车', 'Same as pick-up': '与取车地点相同',
  Date: '日期', 'Departing from': '出发港口', 'Departure month': '出发月份', Destination: '目的地', 'Drop-off': '还车地点', 'Drop-off date': '还车日期', 'Pick-up': '取车地点', 'Pick-up date': '取车日期', 'Pick-up airport': '接机机场', 'Flying from': '出发地', 'Leaving from': '出发地', 'Going to': '目的地', Roundtrip: '往返', 'One-way': '单程', 'One way': '单程', Return: '往返',
  'Airport or city': '机场或城市', Airport: '机场', 'City or airport': '城市或机场', 'City or station': '城市或车站', Caribbean: '加勒比海', Bahamas: '巴哈马', Alaska: '阿拉斯加', Mediterranean: '地中海', 'Mexican Riviera': '墨西哥西海岸', 'Northern Europe': '北欧', Hawaii: '夏威夷', 'Panama Canal': '巴拿马运河', Transatlantic: '跨大西洋',
};

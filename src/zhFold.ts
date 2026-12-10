/* Traditional Chinese read as Simplified, for matching only. Every reader of what a business is (the kinds on the
   first screen, segmentOf, dealsInFood, the intake) is written in Simplified words: 餐厅, 火锅, 面包, 进口. Hong Kong
   and Macau write 餐廳, 火鍋, 麵包, 進口, and until 2026-12-03 a 火鍋店 in Hong Kong was planned as a shop with no food
   licence. This folds the characters those words use; it is never shown to anyone (the person's own words are kept
   as typed), and it is not a converter: a character missing here only means its word isn't recognised yet. Hong Kong's
   forms (麪, 裏, 綫) fold too: the Traditional a Cantonese speaker's dictation lands in uses them (speech.ts inScript). */
const PAIRS = "廳厅鍋锅麵面麪面裏里綫线館馆飯饭餃饺燒烧門门進进電电倉仓庫库貨货飲饮鮮鲜墊垫發发櫃柜滌涤潔洁劑剂預预裝装開开業业營营燙烫產产廠厂製制銷销賣卖買买網网購购儲储運运輸输傢家俱具車车維维髮发療疗醫医藥药妝妆寵宠兒儿樂乐遊游戲戏書书畫画鐘钟錶表寶宝飾饰襪袜褲裤傘伞燈灯機机設设備备餅饼雞鸡魚鱼滷卤燉炖類类煙烟菸烟點点鋪铺舖铺攤摊檔档樓楼場场廚厨雜杂貿贸際际國国務务諮咨詢询顧顾問问資资訊讯軟软體体學学術术養养護护膚肤驗验萬万與与個个間间這这裡里歲岁張张連连鎖锁麗丽車车壽寿紅红龍龙島岛灣湾區区號号樣样經经濟济實实質质現现錢钱幣币兌兑匯汇報报稅税費费證证書书標标準准認认證证註注冊册記记條条當当殯殡儀仪獸兽診诊職职紹绍園园紋纹賓宾槍枪險险動动勞劳傭佣僱雇導导禮礼紀纪專专師师會会計计譯译補补習习獵猎頭头賬账總总蟲虫貸贷駕驾處处滅灭殺杀監监檢检測测盜盗債债討讨鉛铅託托賃赁蟻蚁鑰钥換换釋释評评繪绘鏡镜聽听糞粪鑽钻".replace(/\s/g, "");
const MAP = new Map<string, string>();
for (let i = 0; i + 1 < PAIRS.length; i += 2) MAP.set(PAIRS[i], PAIRS[i + 1]);
/** The text with its Traditional characters folded to Simplified, for matching against Simplified words. */
export const simp = (s: string) => { let out = ""; for (const ch of s) out += MAP.get(ch) ?? ch; return out; };

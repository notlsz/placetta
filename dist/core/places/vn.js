// Việt Nam. "Để tôi lo" là câu ai nghe cũng nhẹ người.
export default {
  lang: 'vi',
  hero: 'Việc nhỏ, để Meg lo.', sub: 'Vé Tết, giấy tờ, lịch khám, phạt nguội. Bạn nói một câu, Meg làm đến nơi, quyết định vẫn là của bạn.',
  home: ['V12-30', 'V1-1', 'V1-2', 'V1-3'],
  pass: { friend: 'Mấy việc giấy tờ mình cứ để đó, Meg làm giúp được đấy, gửi gì cũng hỏi trước. 10 việc đầu miễn phí, không cần thẻ.', family: 'Cả nhà dùng thử nhé: chụp giấy tờ gửi vào, Meg nói rõ họ cần gì, hạn khi nào. Bố mẹ dùng cũng dễ.', group: 'Đỡ phải nhắn cả trăm tin: để Meg tìm ngày. Ai rảnh hôm nào chạm hôm đó.', public: 'Chia sẻ cho ai cần: thêm bốn bàn tay lo giấy tờ, mã nguồn mở.' },
  leave: 'Lịch nghỉ lễ {y}',
  season: [
    ['10-20', 'V12-20', 'Vé về Tết', 'Tìm vé về Tết cho tôi: tàu, xe, máy bay. Hỏi đi từ đâu, ngày nào, mấy người, báo tôi khi mở bán và chuẩn bị sẵn cách khác.'],
    ['V12-1', 'V12-29', 'Sắm Tết và lì xì', 'Lên danh sách sắm Tết và lì xì: biếu ai, mua gì, bao nhiêu, ngày nào giao kịp. Hỏi ngân sách trước.'],
    ['V12-20', 'V1-10', 'Lời chúc Tết', 'Giúp tôi viết lời chúc Tết, mỗi người một câu khác nhau, giọng của tôi. Hỏi tên và quan hệ.'],
    ['02-15', '05-04', 'Quyết toán thuế', 'Giúp tôi quyết toán thuế thu nhập cá nhân: tôi có phải tự làm không, có được hoàn không, cần giấy tờ gì, làm trên app nào.'],
    ['03-10', '05-02', 'Nghỉ lễ 30/4', 'Lên kế hoạch nghỉ lễ 30/4: chỗ không quá đông, vé, chỗ ở. Hỏi mấy người và ngân sách.'],
    ['05-01', '07-31', 'Tuyển sinh', 'Giúp gia đình tôi theo dõi tuyển sinh: mốc thời gian, hồ sơ, nguyện vọng xếp thế nào cho an toàn. Hỏi con thi lớp mấy và ở tỉnh nào.'],
    ['08-01', '09-05', 'Vào năm học mới', 'Chuẩn bị năm học mới: sách, đồng phục, các khoản đóng. Lập danh sách và tìm giá tốt.'],
    ['09-20', '10-20', '20/10', 'Sắp đến 20/10. Tìm hoa hoặc quà giao kịp, và viết giúp tôi vài lời thật lòng. Hỏi tặng ai.'],
    ['11-01', '12-12', '11/11 và 12/12, mua đúng thứ cần', 'Theo dõi giá những món tôi vốn đã muốn mua, chỉ báo khi rẻ thật, tính cả mã giảm và phí ship.'],
    ['V7-20', 'V8-15', 'Trung thu', 'Chuẩn bị Trung thu giúp tôi: bánh biếu ai, đèn cho mấy đứa nhỏ, tối đó đi đâu. Hỏi ngân sách trước.'],
    ['09-01', '10-06', 'Rà lại chi tiêu', 'Rà lại chi tiêu của tôi: gói đăng ký nào không dùng, hóa đơn nào tăng. Cho tôi con số cả năm rồi hỏi bỏ cái nào.'],
  ],
  life: {
    work: [['Dọn hộp thư', 'Xem hộp thư của tôi. Việc đơn giản thì trả lời, việc cần tôi quyết thì đưa tôi xem.'], ['Tra phạt nguội', 'Tra giúp tôi xe có bị phạt nguội không, nếu có thì nộp ở đâu, cần giấy tờ gì. Hỏi biển số.'], ['Biên bản họp', 'Viết biên bản cuộc họp: đã chốt gì, ai làm gì, hạn khi nào, còn gì để ngỏ.']],
    study: [['Kế hoạch ôn thi', 'Lập kế hoạch ôn thi cho tôi. Hỏi môn, ngày thi và giờ làm thêm.'], ['Tìm trọ', 'Tìm phòng trọ. Hỏi khu vực, giá và ngày vào, viết cho mỗi tin một tin nhắn khác nhau, và chỉ ra tin nào đáng ngờ.'], ['Tìm chỗ thực tập', 'Tìm chỗ thực tập hợp với tôi, đưa vào bảng có hạn nộp, viết thư ngắn cho từng nơi.']],
    family: [['Thực đơn cả tuần', 'Lên thực đơn bữa tối cả tuần và danh sách đi chợ. Hỏi nhà có ai không ăn được gì.'], ['Đặt lịch khám cho bố mẹ', 'Đặt lịch khám cho bố mẹ tôi: hỏi khoa, bệnh viện, bảo hiểm, rồi gom kết quả và lịch tái khám vào một chỗ.'], ['Ai đón ai', 'Gom lịch học thêm, thể thao, sinh nhật tuần này vào một trang, ghi ai đón ai và chỗ nào trùng giờ.']],
    shop: [['Trả lời khách', 'Viết câu trả lời cho khách trên Zalo và Facebook bằng giọng của tiệm tôi. Cho tôi xem trước khi gửi.'], ['Gom đơn hàng', 'Gom đơn từ Zalo, Facebook, Shopee vào một bảng: ai, món gì, trả tiền chưa, giao chưa.'], ['Thuế hộ kinh doanh', 'Giải thích hộ kinh doanh của tôi phải kê khai gì trong ba tháng tới, hóa đơn thế nào, và gom những gì còn thiếu.']],
    free: [['Giấy này nói gì', 'Tôi sẽ gửi ảnh một tờ giấy. Nói bằng lời dễ hiểu họ cần gì, trước ngày nào.'], ['Chuyến đi thong thả', 'Tìm một chuyến đi thong thả giữa tuần: ít bậc thang, đồ ăn ngon, chỗ ở sạch.'], ['Chuyện nhà mình', 'Giúp tôi ghi lại chuyện nhà mình. Mỗi lần hỏi một câu, cuối cùng làm thành một trang.']],
  },
  know: 'In Vietnam people use VNeID for identity, licences and many papers, and the national public service portal (dichvucong.gov.vn). Taxes: eTax Mobile; household businesses declare their real revenue since 2026. Traffic fines from cameras are looked up on csgt.vn or in VNeTraffic; cars need đăng kiểm. Health: BHYT, hospital apps, Medpro. Trains: dsvn.vn; buses: VeXeRe; flights: Vietnam Airlines, Vietjet, Bamboo. Tết is the great journey home, tickets open in autumn. Shopping: Shopee, TikTok Shop, Lazada, Tiki, with codes and free shipping. Food and rides: Grab, ShopeeFood, Be, Xanh SM. Homes: Nhà Tốt, Batdongsan. Second hand: Chợ Tốt. Jobs: TopCV, VietnamWorks. Paying: VietQR transfers, MoMo, ZaloPay. Everyone is on Zalo, also with offices and teachers, and Messenger. Address people by age: anh, chị, em, cô, chú, bác, so ask how they stand to each other before writing to somebody; use dạ and ạ upward. Prices in đồng, thousands written as k. Family and elders come first, and a gift is given with both hands.',
};

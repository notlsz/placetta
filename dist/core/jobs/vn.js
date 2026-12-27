import { days } from '../job.js';
export default days(`
! Đi làm hộ mình với.
# Giáo viên tiểu học = giáo viên, cô giáo, thầy giáo, giảng viên | 38 em về nhà. 37 em mang đúng dép.
pick | Đồ thất lạc | Tìm chiếc dép phải của Bin | Đúng rồi | Dép trái; không ghi tên / *Dép phải; "BIN" / Bình nước; 13 cái | Lập danh sách đồ thất lạc rồi báo phụ huynh.
tick | Dã ngoại | Nhắc bé Nam và bé Vy nộp giấy | Nhắc | An / *Nam / Khôi / *Vy | Nhắc phụ huynh chưa nộp giấy đồng ý.
choose | Nhận xét: Khôi | Viết "nói suốt" cho dễ nghe | Lưu | Nhận xét: Nói suốt / *Hăng hái phát biểu / Cứu cô với | Viết nhận xét cuối kỳ từ ghi chú của mình.
stamp | Vở bài tập | Đóng dấu năm quyển vở | ĐÃ XEM | An / Nam / Khôi / Vy / Bin | Nhập điểm tuần này lên hệ thống.
pick | Đồ dùng lớp học | Đặt thêm keo khô | Đặt | Kim tuyến; không bao giờ nữa / *Keo khô; mất hết nắp / Bút lông; tiền túi cô | Mua đồ dùng cho lớp và giữ hoá đơn.
out | Lời mời | Xin vắng buổi họp chiều thứ sáu | Dạ em đến / Em đang chấm bài | Giảm tải cho giáo viên, bắt buộc; Thứ sáu 17:00 | Từ chối giúp mình các buổi họp sau giờ dạy.
write | Gửi mẹ bé Khôi | Báo hamster đang ở đâu | Gửi | Dạ em chào chị! Chuyện nhỏ thôi ạ: bé hamster của lớp đang ở trong cặp Khôi. Khôi bảo bạn ấy tự xin đi theo. Thứ hai mang lại là được ạ. | Viết cho phụ huynh chuyện hôm nay.
# Kế toán = kế toán viên, nhân viên văn phòng | Khớp rồi. Đừng ai động vào nữa.
pick | Lệch số | Tìm 5.000 đồng bị lệch | Đây rồi | Tiền giấy in; khớp / Tiền trà sữa; khớp đến lạ / *Phí gửi xe; lệch 5.000 | Tìm chỗ lệch trong bảng này.
tick | Hoá đơn | Đòi hai hoá đơn còn thiếu | Nhắc | Tiền thuê / *Tiếp khách, 6 người / Tiền điện / *"Chi khác" | Nhắc mọi người nộp hoá đơn còn thiếu.
choose | Hạch toán | Ghi bữa lẩu vào tiếp khách | Lưu | Khoản mục: Cá nhân / *Tiếp khách / Thuốc men | Nhập chứng từ tháng trước.
stamp | Phiếu chi | Đóng dấu năm phiếu chi | ĐÃ CHI | 101 / 102 / 103 / 104 / 105 | Đối chiếu sao kê với hoá đơn.
pick | Trà sữa | Đặt ly ít đường, ít đá | Đặt | Nhiều đường; của sếp / *Ít đường, ít đá; của mình / Không đường; không ai gọi | Gom đơn trà sữa cho cả phòng.
out | Lời mời | Xin vắng cuộc họp "năm phút" | Dạ vâng ạ / Em đón con | Trao đổi nhanh, hai tiếng; Thứ sáu 17:30 | Từ chối các cuộc họp sau giờ làm.
write | Gửi anh Hùng | Hỏi "Chi khác" là chi gì | Gửi | Anh Hùng ơi, "Chi khác 4.800.000" là khoản gì ạ? Hoá đơn anh gửi là khăn giấy quán lẩu. Lẩu ngon không anh? | Hỏi xin đồng nghiệp hoá đơn còn thiếu.
# Ông Táo | Báo cáo xong. Cá chép hết pin.
pick | Đăng kiểm cá chép | Đặt lịch cá chép 23 tháng Chạp | Đặt | Ngày 24; muộn mất rồi / *Ngày 23; còn chỗ cho 3 con / Ngày 30; chỉ nhận xe máy
tick | Báo cáo cuối năm | Bỏ chuyện cháy nồi và ngủ nướng | Bỏ qua | *Cháy nồi cá kho / Tiền điện tháng 7 / *Ngủ nướng / Hát karaoke 11 giờ đêm
pick | Khiếu nại | Trả lời vụ cơm sống | Trả lời | Chưa có người yêu; sang bà Nguyệt / *Cơm sống; chưa cắm điện / Lương thấp; ghi nhận, chuyển trên
stamp | Hồ sơ gia đình | Đóng dấu năm hồ sơ | ĐÃ XEM | Nhà 12A / Nhà 15 / Hẻm 7 / Chị Lan / Quán phở
choose | Trang phục | Mặc áo mới, quần để nhà | Chọn | Mang theo: *Áo, mũ, hia / Quần / Bếp ga
out | Lời mời | Xin vắng tiệc tất niên Thiên đình | Tuân chỉ / Cá đang chờ thần | Mỗi thần một tiết mục; 30 Tết, 20:00
write | Kính gửi Ngọc Hoàng | Báo cáo tình hình bếp núc | Gửi | Khởi bẩm, năm nay nhà nào cũng có nồi chiên không dầu. Bếp nguội, lòng thần buồn. Xin tăng phụ cấp cá chép.
`);

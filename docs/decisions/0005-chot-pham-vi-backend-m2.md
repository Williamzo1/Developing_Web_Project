# ADR-0005: Chốt phạm vi backend và phối hợp M2

- Trạng thái: Đã chốt.
- Ngày: 2026-11-30.
- Căn cứ: nhóm xác nhận tám câu hỏi; ủy quyền ChatGPT chọn chi tiết phù hợp BTL.
- Phạm vi thay đổi lần này: tài liệu; không thay đổi mã, schema, cấu hình hoặc Postman.

## Bối cảnh

Tiếp tục trên mã Spring Boot của ZIP (4) cùng bản vá P0 giá quản lý. Giữ các quyết định nghiệp vụ đã chốt, một lô thuộc một sản phẩm, không giỏ hàng/thanh toán. Tránh tái cấu trúc gây xung đột giữa ba thành viên. Các lựa chọn dưới đây phân biệt xác nhận trực tiếp của nhóm với chi tiết do ChatGPT chốt theo ủy quyền.

## Quyết định

### Q-13

Lưu ảnh trên đĩa VPS qua interface MediaStorage, Docker volume bền vững; sao lưu đồng bộ DB và ảnh. Không dùng đĩa tạm PaaS hoặc lưu byte ảnh trong PostgreSQL.

### Q-17

Giữ gói theo lớp controller/service/repository/model/dto/security/config/exception; không chuyển sang package theo chức năng.

### Q-20

Backend sinh QR PNG bằng ZXing; QR dẫn tới URL trang lô trên tên miền HTTPS cấu hình được. Không đổi đường dẫn API hiện có chỉ để khớp ví dụ cũ.

### Q-21

Dùng Thumbnailator, 320/800/1600 px, JPEG chất lượng khoảng 80%, không phóng lớn, không giữ ảnh gốc, tối đa 5 MB/ảnh và 10 ảnh/lần. Phạm vi BTL nhận JPEG/PNG; WebP là cải thiện sau, cần codec và kiểm thử riêng. Không coi xác nhận Thumbnailator là đã hỗ trợ WebP.

### Q-23

VPS chạy Docker Compose (PostgreSQL, backend, frontend/Nginx), HTTPS và tên miền; volume DB/ảnh, sao lưu và thử khôi phục. Laptop Compose là phương án demo dự phòng. Không tự thuê VPS hoặc mua tên miền.

### Q-25

M2: A. Triển lãm — Huy; C. Báo giá, state machine và khóa bản ghi — Thắng; B. Truy xuất + bản đồ, lô, mốc, QR, Leaflet — Dương. Mỗi luồng gồm API và tích hợp giao diện. Không tự gán người cho việc chung/M3.

### Q-29

Lịch lặp theo thứ, có nhiều khung giờ không chồng lấn trong ngày; ngoại lệ theo ngày đầy đủ năm-tháng-ngày cho nghỉ cả ngày hoặc giờ mở khác. Ngoại lệ ưu tiên lịch tuần; múi giờ Asia/Ho_Chi_Minh, đầu khoảng gồm và cuối khoảng không gồm. Không khai lịch = không có giờ mở, openNow=false. Khung qua nửa đêm phải tách theo hai ngày. acceptsVisitors là cờ cho phép đón khách, tách việc nhận đơn; openNow chỉ true khi xưởng công khai hợp lệ, có nhận khách và nằm trong giờ mở. Không tự thêm lịch âm, quy tắc lặp hàng năm hay đặt lịch tham quan.

### Q-35

Áp dụng thứ tự giảm phạm vi đã đề xuất: báo cáo vi phạm → sự kiện có thời gian/địa điểm → đổi mật khẩu → ghi chú nhiều hộ → nổi bật do Admin chọn (thay bằng mới nhất) → liên kết riêng cho lô. Chỉ hoãn phần chưa làm; không xóa phần đang hoạt động. Không cắt bốn yêu cầu kỹ thuật §4.1–4.4, luồng chính và giao diện công khai; không cắt kiểm quyền, toàn vẹn dữ liệu hoặc sửa lỗi chặn luồng. Nếu thực sự hoãn, phải ghi rõ trong status và demo.

### Q-38

Admin CRUD tag, seed bộ tag khởi đầu; Artisan/Buyer chọn tag có sẵn, không tự tạo tag tự do. Giữ categories song song; sản phẩm/yêu cầu nhiều tag; khớp yêu cầu mở khi trùng ít nhất một tag. Tag đang được tham chiếu không được xóa làm mất quan hệ nghiệp vụ.

### Q-39

OTP email thật qua SMTP đến email Buyer đăng ký; Gmail là tài khoản gửi, không bắt buộc người nhận dùng Gmail. Giữ username để đăng nhập; email Buyer bắt buộc và duy nhất. SĐT chỉ kiểm định dạng, không xác minh sở hữu bằng SMS. Cho đăng nhập khi chưa xác thực nhưng chặn tạo và gửi yêu cầu báo giá (kể cả draft cũ), trả 403. OTP 6 số, lưu băm, hạn 15 phút, dùng một lần; gửi lại vô hiệu mã cũ. Mục tiêu bổ sung: chờ 60 giây giữa lần gửi, tối đa 5 lần gửi/giờ/tài khoản và 5 lần nhập sai/mã, chống lách bằng IP. Lỗi gửi phải trả trạng thái rõ và cho gửi lại; không báo email đã giao thành công nếu chỉ SMTP đã nhận. Không lộ OTP trong API/log hoặc dùng mã cố định trên bản Internet.

## Nguồn xác nhận và chi tiết được chốt theo ủy quyền

Nhóm trực tiếp chọn OTP email thật, VPS, lịch theo thứ/giờ/ngày trong năm, ZXing, Thumbnailator, cấu trúc theo lớp và phân vai M2. Nhóm chọn theo gợi ý Claude đối với tag và thứ tự cắt; gợi ý tương ứng đã được đọc trong open-questions.md. ChatGPT chốt chi tiết gate email, giới hạn OTP, ngoại lệ ngày và nhiều khung giờ, quy tắc openNow, JPEG/PNG và giới hạn ảnh để có tiêu chí triển khai cụ thể. SĐT chỉ kiểm định dạng là điều chỉnh rõ phạm vi FR-AUTH-04; không được gọi là đã xác thực SĐT.

## Hiện trạng và khoảng cách triển khai

- OTP đã có mã gửi SMTP, băm và hết hạn; chưa kiểm chứng giao thư thật. Gate tạo/gửi yêu cầu, giới hạn thử/gửi và phản hồi khi SMTP lỗi còn cần thực hiện/kiểm thử. Không đổi schema accounts/OTP chỉ vì chốt phương án; kiểm thiếu cột/index rồi mới thêm migration.
- VPS/local MediaStorage, ZXing, Thumbnailator và Admin tag đã có trong mã. Cần kiểm thử quyền, ràng buộc và triển khai; không làm lại từ đầu.
- Lịch hiện tại chỉ một khung/thứ/ngày và ngày nghỉ; chưa đáp ứng nhiều khung hoặc giờ ngoại lệ ngày. Cần migration mới sau V6, API quản lý lịch/ngày ngoại lệ, sửa openNow và kiểm thử. Không sửa V1–V6. Thiết kế bảng ngoại lệ phải có ngày duy nhất theo xưởng, cờ đóng ngày và các khoảng giờ con; validate thứ tự/không chồng lấn trong transaction. Kiểm tương thích dữ liệu cũ.
- Cấu trúc theo lớp giữ nguyên; state machine và thứ tự khóa báo giá hiện có được bảo toàn.
- Phạm vi byte ảnh lô riêng tư Q-40 và các Q ngoài tám câu hỏi vẫn phải được xử lý riêng; không coi là đã có quyết định từ bản này.

## Thứ tự triển khai tiếp

1. Kiểm HTTP bản vá P0 trên DB thử nghiệm riêng; sửa lỗi phân quyền/toàn vẹn nếu phát hiện.
2. Hoàn thiện gate email, giới hạn OTP và tình huống SMTP lỗi; kiểm bằng mail giả lập, không tự gửi email thật.
3. Hoàn thiện lịch chi tiết theo Q-29, migration mới và kiểm thử ranh giới giờ/ngày/nghỉ lễ.
4. Tiếp tục các thiếu sót P1 trong roadmap: tìm kiếm/sort, ảnh RFQ, ẩn tin, dữ liệu Admin, quyền media sau Q-40 và kiểm chứng DB/CI/VPS.
5. Tích hợp ba luồng đúng phân vai; kiểm thử đồng thời chấp nhận báo giá và backup/restore DB + ảnh trước demo.

## Phương án đã cân nhắc và hệ quả

Không chọn PaaS vì nhóm đã chọn VPS và có local storage/Compose; không chuyển package hoặc thay cơ chế xác thực đang có để tiết kiệm công tích hợp. Lịch có ngoại lệ đáp ứng các ngày trong năm mà không cần một hệ thống lịch sự kiện tổng quát. JPEG/PNG phù hợp codec hiện có; WebP chuyển thành cải thiện, NFR-SEC-04 được đồng bộ rõ ràng. Giới hạn OTP phải có lưu trữ/khóa hoặc cơ chế nguyên tử để không bị vượt ngưỡng khi request song song.

## Quyền thao tác Git

Không tự git add, commit, push, merge hoặc viết lại lịch sử. Chỉ thực hiện thao tác Git ghi dữ liệu khi người dùng yêu cầu rõ. Được đọc diff/status/log để rà soát. Không có thao tác Git ghi dữ liệu trong lần chốt này.

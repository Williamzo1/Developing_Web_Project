# Công việc tiếp theo

Dựa trên source đến bước7, tài liệu dọn ngày2026-12-06. Giữ ADR-0007: làm đầy đủ phần chức năng rồi kiểm thử tổng thể; validation, phân quyền và toàn vẹn dữ liệu phải viết cùng chức năng. Không triển khai public trước nghiệm thu bảo mật.

| Thứ tự | Hạng mục | Tiêu chí hoàn thành |
|---|---|---|
| 1 | P2 FR-AUTH-06 đổi mật khẩu | Chủ tài khoản đổi đúng điều kiện; session và lỗi đầu vào có chính sách rõ, không lộ mật khẩu |
| 2 | P2 FR-ADMIN-04 báo cáo vi phạm | Người dùng gửi đúng phạm vi, Admin xem/xử lý/ẩn, quyền sở hữu và trạng thái nhất quán |
| 3 | Build và database thử | JDK/Maven dependencies đủ; backend build/start, Flyway V1–V10 và migration mới nếu có; schema/seed nhất quán |
| 4 | Kiểm thử nghiệp vụ/quyền | HTTP theo [testing](../03-engineering/testing.md), không lộ RFQ/quote/ảnh/private/giá |
| 5 | Kiểm thử đồng thời/toàn vẹn | Một accept, khóa đúng thứ tự, rollback/cleanup, phiên/OTP/badge chính xác |
| 6 | Sửa lỗi và đo truy vấn | Sửa theo bằng chứng, hồi quy phù hợp, đo SQL trước thêm index |
| 7 | Vận hành và bàn giao | SMTP/CI HTTP/VPS/HTTPS/QR/backup-restore thử thành công, tài liệu và demo đồng bộ |

## Phạm vi đã đi qua

Auth → media → xưởng/lịch → sản phẩm → lô/QR → báo giá → quản trị/tin/home đã có bổ sung source. Không làm lại vì báo cáo cũ nói thiếu. Chưa được gán trạng thái test đạt khi chỉ có controller hoặc collection.

Giữ phân vai đã chốt: Huy triển lãm, Thắng báo giá/state machine, Dương truy xuất/bản đồ. Không tự gán thêm người hoặc thời gian. Chưa có ngày bảo vệ thực tế; khi có ngàyT thì mục tiêu freeze T−7 theo quyết định trước.

WebP, bình luận, thanh toán, điều phối nhiều xưởng và tự đổi stack không thuộc phần mở rộng bắt buộc. Các mục hoãn theo Q-35 vẫn theo [open-questions](../01-requirements/open-questions.md) và [ADR](../decisions/README.md); không tự cắt yêu cầu đã chốt.

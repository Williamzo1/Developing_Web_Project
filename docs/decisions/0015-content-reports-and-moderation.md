# ADR-0015 — Báo cáo nội dung và quyết định kiểm duyệt

Ngày: 2026-12-08. Trạng thái: áp dụng source/V11, chưa nghiệm thu. Căn cứ FR-ADMIN-04, ma trận quyền Guest ✔*, Q-37 không bình luận và ủy quyền người dùng tự quyết chi tiết tối ưu. Q-41 ghi rõ việc làm rõ phạm vi/Guest; không mở rộng thành giao dịch hay diễn đàn.

## Quyết định

1. Guest/BUYER/ARTISAN gửi PRODUCT, BATCH PUBLIC, NEWS đã xuất bản đang public. Ba loại tương ứng các hành động Admin hide sẵn có; không dùng WORKSHOP (khóa xưởng ảnh hưởng cả tài khoản), RFQ/quote hoặc media rời làm target. Hồ sơ xưởng vẫn quản lý qua cấp/duyệt/khóa. Không nhận private/share token làm quyền report; hidden/draft/private/không có cùng404.
2. Public POST chỉ trả receipt, không công khai reason/identity hoặc mở GET report. Admin gửi report bị403; GET/resolve chỉ ADMIN cả ở SecurityConfig và service. Có Authorization nhưng phiên không hợp lệ phải401, không âm thầm coi là Guest. Success responses private,no-store.
3. PENDING chỉ được chốt một lần sang HIDDEN/DISMISSED. HIDE dùng AdminService.hideProduct/hideBatch/setNewsHidden và lưu quyết định chung transaction. DISMISS không khôi phục/đổi target. Bắt buộc note/version, report row lock và stale409. Không có tự ẩn theo số report hay tự xóa lịch sử. HIDDEN là kết quả quyết định tại thời điểm xử lý; API khác có thể bỏ ẩn sau đó, không sửa lại lịch sử report.
4. Media mutation lock trước report lock là thứ tự chung với thay đổi visibility/xóa. Create cũng lấy media lock để kiểm public/trùng/quota rồi insert; phù hợp quy mô BTL, không thêm thư viện/dịch vụ. Khóa global làm report cạnh tranh với các thay đổi media; cần kiểm/đo trước mở rộng tải, không tự gán hiệu năng.
5. V11 một bảng có FK target thực và snapshot target_id/title/path, SET NULL khi target xóa để không chặn news DELETE hoặc mất lịch sử. Service điền FK và kiểm public cho mọi create; CHECK chỉ đảm bảo loại/ID khi FK còn, không thể chứng minh target tồn tại nếu FK null. Quota lưu theo báo cáo đã nhận, không có bảng request log/IP thô.
6. Source key lấy Actor hoặc SHA256(namespace+remoteAddr); key/IP không xuất qua DTO. Hash IP chỉ là pseudonym, không bảo đảm chống dò ngược IPv4. Guest10/IP/giờ, account20/giờ, unique PENDING/source/target. Không tin X-Forwarded-For khi chưa cấu hình trusted proxy; nhiều khách sau proxy có thể chung quota, cần kiểm VPS. Không email, CAPTCHA hoặc quy trình khiếu nại nhiều cấp ở mốc BTL này.

## Kiểm chứng và tiếp tục

V11/transaction/FK/quota/race chưa chạy trên PostgreSQL; kiểm tĩnh không thay nghiệm thu. Cần full build, migration/HTTP/private media/concurrency/rollback trên DB riêng, rồi vận hành. Các file Postman/runner/SQL chỉ là công cụ chuẩn bị. Không tự commit/push và không đưa secret vào artifact.

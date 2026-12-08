# ADR-0014 — Đổi mật khẩu và thu hồi mọi phiên

Ngày: 2026-12-08. Trạng thái: đã áp dụng trong source, chờ build/kiểm thử. Căn cứ FR-AUTH-06 đã chốt và chỉ đạo hoàn thiện chức năng; không phải chức năng reset quên mật khẩu.

## Quyết định

- POST /api/me/change-password nhận currentPassword/newPassword, chỉ sửa account từ Actor, cả ba vai trò đang đăng nhập đều dùng được. Không có accountId, username hoặc quyền Admin đổi thay.
- Yêu cầu mật khẩu hiện tại đúng; mật khẩu mới khác, >=8 ký tự, <=72 byte UTF-8 như Buyer register. Không trim hoặc log mật khẩu; không thêm confirmPassword bắt buộc ở backend.
- BCrypt theo encoder hiện có. Cập nhật hash và xóa mọi session trong một transaction; 204 không body. Người dùng phải login lại, kể cả thiết bị đang gửi. Lỗi kiểm đầu vào không đổi hash/session.
- Login lấy khóa parent account qua FOR UPDATE OF a; so hash và tạo session trong cùng transaction. Đổi mật khẩu lấy cùng khóa account rồi đọc lại token bằng câu SQL riêng trước khi đổi. Điều này tuần tự hóa thao tác theo account để login bằng mật khẩu cũ trước đổi bị thu hồi, login sau đổi phải khớp hash mới, và request Actor cũ không bỏ qua token đã bị thu hồi.
- Không migration hoặc thư viện mới: dùng accounts/account_sessions từ V3. Không dùng OTP, không gửi email, không đổi policy xác thực email và khóa Artisan.

## Đánh đổi và giới hạn

Thu hồi mọi phiên đơn giản và phù hợp BTL; người dùng phải đăng nhập lại ở mọi thiết bị. BCrypt trong khóa làm các login/đổi mật khẩu của cùng account chờ nhau; cần kiểm concurrency PostgreSQL thực, không suy ra kết quả từ tên annotation. Request nghiệp vụ đã qua xác thực trước thu hồi có thể đang xử lý; thay đổi này không hủy mọi request đang chạy. Không bổ sung rate limiter mới hoặc chức năng quên mật khẩu trong mốc này.

FR-ADMIN-04 reports vẫn là chức năng tiếp theo. Kiểm thử và bằng chứng theo testing/status, không coi source đã viết là runtime đã đạt.

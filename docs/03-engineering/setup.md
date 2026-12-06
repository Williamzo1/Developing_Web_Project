# Cài đặt và chạy

Đối chiếu source đến bước7, tài liệu dọn ngày2026-12-06. Không thay cấu hình thực tế của dự án.

## Local — Windows, Git Bash hoặc WSL

Cần JDK17 đầy đủ, PostgreSQL16, Node22 LTS (hoặc phiên bản tương thích package frontend), Internet cho Maven/npm lần đầu. Dùng database thử riêng, không trỏ test vào DB chung/dữ liệu thật.

1. Mở backend/pom.xml trong IDE, Reload Maven và đặt JDK17.
2. Tạo DB local mới; không tạo bảng bằng tay. Source có Flyway V1–V10 và JPA ddl-auto=validate. Nếu đã chạy migration khác số/checksum trên nhánh nhóm, đối chiếu trước; không sửa file đã áp hoặc bật repair/baseline để che lỗi.
3. Đặt biến môi trường trong **cùng terminal/Run Configuration** trước khởi động: VCRAFT_DB_URL, VCRAFT_DB_USER, VCRAFT_DB_PASSWORD, SPRING_PROFILES_ACTIVE=local. URL mẫu không chứa bí mật: jdbc:postgresql://localhost:5432/vcraft_local. Có thể copy backend/application-local-private.properties.example thành backend/application-local-private.properties rồi điền theo mẫu; không commit file private.
4. Chạy từ backend/: Git Bash/WSL `sh ./mvnw spring-boot:run`; PowerShell `.\mvnw.cmd spring-boot:run`. Từ gốc có thể dùng `mvn -f backend/pom.xml spring-boot:run` nếu đã cài Maven.
5. Chờ Flyway/JPA/seed local hoàn tất, gọi GET http://localhost:8080/api/health và /api/health/db.
6. Terminal khác: vào frontend/, chạy `npm ci`, `npm run dev`, mở http://localhost:5173. Vite proxy API đến backend.

Source hiện đặt spring.profiles.active=local trong application.properties; tài liệu cũ nói local không mặc định đã không còn đúng. Khi deploy phải kiểm profile/seed thật, không lấy local làm cấu hình production. Spring Boot không tự đọc .env; biến vừa thêm cần restart tiến trình backend để có hiệu lực.

## SMTP và media

MAIL_USERNAME là tài khoản gửi; MAIL_PASSWORD là App Password tương ứng khi dùng Gmail. Đây không phải địa chỉ Buyer nhận thư và không phải mật khẩu Gmail thông thường. Không ghi giá trị thật vào Git/Postman export/tài liệu. Kiểm biến được truyền tới chính tiến trình Java; .env chỉ được Compose đọc khi có mapping tương ứng.

Source có spring.mail.test-connection=false: ứng dụng khởi động được không chứng minh SMTP đúng. Đăng ký/resend phản ánh delivery SENT/FAILED, nhưng SMTP nhận thư cũng chưa chứng minh thư tới inbox. Không tự gửi thư thật khi chạy test tự động. Xem [backend-guide](backend-guide.md).

Profile local hiện có media.storage-path=/tmp/vcraft-media. Có thể override trong cấu hình private bằng đường dẫn hợp lệ trên máy; giữ thư mục ngoài public static. app.base-url và app.frontend-url phải đúng môi trường; QR local mã hóa localhost chỉ dùng local. HTTPS/domain/đọc media qua Nginx cần kiểm riêng trước VPS.

## Build và kiểm tra

- Backend tại backend/: `sh ./mvnw -B package` hoặc `.\mvnw.cmd -B package`.
- Frontend tại frontend/: `npm ci`, `npm run build`.
- Kiểm thử: [testing.md](testing.md). Bằng chứng hiện tại: [verification.md](verification.md).
- Không chạy goal spring-boot ở gốc không có pom. “Process terminated with exit code1” cần đọc nguyên nhân trước đó, không phải tên lỗi gốc.

Tài khoản seed chỉ dùng profile local/demo. Xem các lớp DemoAccounts/DemoData và script seed trên máy; không đóng thông tin đăng nhập thật vào bản chia sẻ.

## Docker Compose và backup

Sao .env.example thành .env, điền cấu hình local riêng rồi `docker compose up -d --build` tại gốc. Compose hiện dùng profile local và volume DB/ảnh; source Compose chưa truyền đủ MAIL_* cho gửi thư, nên không mặc định OTP SMTP hoạt động trong container. Không đổi mật khẩu .env rồi nghĩ volume DB cũ đã đổi theo.

Dừng bằng `docker compose down`. Không thêm -v nếu muốn giữ dữ liệu. scripts/backup.ps1 và scripts/restore.ps1 phục vụ DB + ảnh; restore ghi đè dữ liệu, chỉ thử trên môi trường riêng theo nội dung script. Chưa có kết quả restore mới cho source tích lũy đến bước7.

CI đã có: push master/backend_v1 hoặc pull request; build backend/frontend, chưa chạy HTTP suite với PostgreSQL riêng. Push feature branch đơn thuần không thuộc trigger push hiện tại. Không suy CI xanh từ việc file workflow tồn tại.

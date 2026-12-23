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

### Lưu ảnh trên Cloudinary (tùy chọn, ADR-0016)

Mặc định ảnh lưu trên đĩa (`MEDIA_STORAGE=local`). Để dùng Cloudinary:

1. Vào Cloudinary Console → Settings → API Keys, copy dòng **API environment variable** có dạng `cloudinary://<api_key>:<api_secret>@<cloud_name>`.
2. Chạy local: trong `backend/application-local-private.properties` (copy từ file `.example`), bỏ dấu `#` ở hai dòng `MEDIA_STORAGE=cloudinary` và `CLOUDINARY_URL=...`, rồi dán giá trị thật. Có thể đặt thêm `CLOUDINARY_FOLDER` (mặc định `vcraft`). Cách khác là đặt các biến môi trường cùng tên trong Run Configuration.
3. Docker Compose: đặt ba biến trên trong `.env` ở gốc repo (xem `.env.example`).

File private và `.env` không được commit. Nếu bật `cloudinary` mà thiếu `CLOUDINARY_URL`, backend sẽ dừng ngay khi khởi động và báo lỗi rõ ràng. Log khởi động chỉ ghi chế độ lưu ảnh, không ghi khóa.

### Dùng chung database trên Neon (tùy chọn)

Docker Compose: đặt trong `.env` ở gốc repo rồi chạy `docker compose up -d --build`. Bỏ ba dòng này thì backend dùng lại dịch vụ `db` trên máy.

```properties
DB_URL=jdbc:postgresql://<host>/<database>?sslmode=require
DB_USER=<user>
DB_PASSWORD=<mật khẩu>
```

- Lấy ở Neon → Connect, **tắt Connection pooling** (host không có `-pooler`) vì Flyway cần kết nối trực tiếp. User và mật khẩu nằm trong chuỗi `postgresql://user:mật-khẩu@host/database`.
- Muốn thấy ảnh thì phải dùng chung cả `CLOUDINARY_URL`. Dữ liệu và ảnh là của chung: xóa trên một máy là mất ở mọi máy.
- Không chạy `backend/tests/*` với database chung. Thống nhất trước khi chạy nhánh có migration mới.
- Database chung đã có ảnh demo, không cần chạy lại `import_demo_images.py`.
- `scripts/backup.ps1` và `restore.ps1` chỉ làm việc với dịch vụ `db` trên máy, **không sao lưu Neon**.

### Nhập ảnh demo

Sau khi stack Docker chạy: `python scripts/import_demo_images.py` (cần mạng, vài phút). Ảnh lưu theo `MEDIA_STORAGE` đang dùng. Lỗi giữa chừng thì chạy lại, script làm tiếp phần thiếu. Xưởng mới đăng nhập bằng `lo-men-ran`, `xuong-am-chen`, `xuong-tuong-gom`, `xuong-gom-son-mai`, mật khẩu chung của tài khoản demo.

Sau đó chạy `python scripts/import_demo_content.py` để điền nội dung chữ: giới thiệu và câu chuyện xưởng, địa chỉ + tọa độ, giờ đón khách, chứng nhận minh họa, mô tả – giá – tag cho 86 sản phẩm, công đoạn chế tác, 7 lô hàng kèm mốc sản xuất (có ảnh công đoạn), 7 tin tức và lô nổi bật trang chủ. Script chỉ điền phần còn trống nên chạy lại an toàn, kể cả trên database chung. Nội dung ở `scripts/demo_content.py`, nguồn ở `docs/04-plan/demo-content-sources.md`.

## Build và kiểm tra

- Backend tại backend/: `sh ./mvnw -B package` hoặc `.\mvnw.cmd -B package`.
- Frontend tại frontend/: `npm ci`, `npm run build`.
- Kiểm thử: [testing.md](testing.md). Bằng chứng hiện tại: [verification.md](verification.md).
- Không chạy goal spring-boot ở gốc không có pom. “Process terminated with exit code1” cần đọc nguyên nhân trước đó, không phải tên lỗi gốc.

Tài khoản seed chỉ dùng profile local/demo. Xem các lớp DemoAccounts/DemoData và script seed trên máy; không đóng thông tin đăng nhập thật vào bản chia sẻ.

## Docker Compose và backup

Sao .env.example thành .env, đặt POSTGRES_PASSWORD rồi chạy `docker compose up -d --build` tại gốc (lần đầu mất vài phút để tải Maven/npm). Compose gồm 4 dịch vụ:

| Dịch vụ | Địa chỉ | Ghi chú |
|---|---|---|
| frontend (Nginx) | http://localhost:5173 | Web; proxy `/api/` và `/media/` tới backend |
| backend | http://localhost:8080/api/health | Profile local: chạy Flyway, seed và tài khoản demo (xem `DemoAccounts`) |
| db | không mở cổng ra máy | PostgreSQL 16, volume `catalog_data` |
| mailpit | http://localhost:8025 | Hộp thư giả lập: nhận mọi email OTP, không gửi ra Internet |

Backend mặc định gửi email OTP vào Mailpit (`MAIL_HOST=mailpit`, cổng 1025). Khi đăng ký Buyer, mở http://localhost:8025 để lấy mã OTP. Muốn gửi email thật, đặt MAIL_HOST/MAIL_PORT/MAIL_USERNAME/MAIL_PASSWORD trong .env rồi `docker compose up -d backend`. Không đổi mật khẩu .env rồi nghĩ volume DB cũ đã đổi theo.

Kiểm tra nhanh sau khi chạy: `python backend/tests/docker_smoke.py` đi qua Nginx toàn bộ luồng chính (đăng ký + OTP qua Mailpit, RFQ có ảnh tham khảo, báo giá đến khi giao, lịch ngoại lệ, báo cáo vi phạm, tin tức, đổi mật khẩu) cùng các ca 401/403/404/400. Script tạo dữ liệu thử mới mỗi lần chạy.

Sau khi sửa frontend: `docker compose up -d --build frontend`; sửa backend: `docker compose up -d --build backend`.

### Quét QR bằng điện thoại cùng Wi-Fi

Mã QR chứa `APP_BASE_URL`; mặc định là localhost nên điện thoại không mở được. Khi stack đang chạy:

1. Chạy `powershell -ExecutionPolicy Bypass -File scripts\wifi.ps1` (gọi thẳng `.\scripts\wifi.ps1` sẽ bị chặn nếu Windows chưa cho chạy script). Script lấy địa chỉ Wi-Fi của máy, đặt làm địa chỉ web và mở cổng web cho mạng nội bộ (API, DB và Mailpit vẫn chỉ máy này dùng). Không sửa `.env`.
2. Lần đầu, nếu điện thoại không mở được web, chạy lệnh tường lửa mà script in ra trong PowerShell mở bằng quyền quản trị.
3. Mở web bằng địa chỉ script in ra trên cả máy tính (mở bằng localhost thì ảnh riêng tư không hiện), lấy mã QR **mới** rồi quét.

Tắt bằng `powershell -ExecutionPolicy Bypass -File scripts\wifi.ps1 -Off`. Chạy `docker compose up` trực tiếp cũng đưa web về localhost. Đổi Wi-Fi thì chạy lại script và lấy mã mới. Một số mạng trường học hoặc quán chặn các máy nhìn thấy nhau; khi đó phát Wi-Fi từ điện thoại. Chỉ bật trên mạng tin cậy vì tài khoản mẫu có mật khẩu nằm trong mã nguồn.

Dừng bằng `docker compose down`. Không thêm -v nếu muốn giữ dữ liệu. scripts/backup.ps1 và scripts/restore.ps1 phục vụ DB + ảnh; restore ghi đè dữ liệu, chỉ thử trên môi trường riêng theo nội dung script. Chưa có kết quả restore mới cho source tích lũy đến bước7.

CI đã có: push master/backend_v1 hoặc pull request; build backend/frontend, chưa chạy HTTP suite với PostgreSQL riêng. Push feature branch đơn thuần không thuộc trigger push hiện tại. Không suy CI xanh từ việc file workflow tồn tại.

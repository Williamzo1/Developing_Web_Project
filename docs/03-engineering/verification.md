# Kiểm chứng — Kết quả và giới hạn

Tổng hợp từ nhật ký đến source bước7. Dọn tài liệu ngày2026-12-06 chỉ kiểm tài liệu/đóng gói, **không chạy lại build hay nghiệp vụ**.

## Bản source hiện tại

Mốc cuối bước7: parse cú pháp151 Java sources (150 main +1 harness), AST7 Python scripts, JSON/JavaScript67 request Postman Step7 và CRC/SHA256 ZIP đã qua. Đây là kiểm cú pháp/tính toàn vẹn, không type-check Spring/JPA/JPQL hoặc chạy HTTP.

Lệnh Maven tại backend/: `timeout 25 sh ./mvnw -o -DskipTests package`, exit1 vì thiếu parent POM Spring Boot4.1.2 trong cache. Build dừng trước compile. Không kết luận bản tích lũy build được hoặc bị lỗi nghiệp vụ từ kết quả này.

Lệnh parse sử dụng compiler JDK/JavacTask.parse, không analyze/generate; node --check chỉ kiểm cú pháp script Postman. Các helper parse của phiên AI không được coi là công cụ cài sẵn trong repo.

## Nhật ký cũ

Các log M1/P0/Step1–7, báo cáo audit và bản sửa cú pháp đã đưa vào gói sao lưu trước dọn. Có log lịch sử báo build/HTTP/service checks đạt ở các bản trước, nhưng **không dùng chúng làm kết quả của bản bước7**. Muốn truy nguyên đầy đủ mở bản sao lưu hoặc Git lịch sử. Không xóa bằng chứng gốc khỏi bản sao lưu và không bịa lại log.

## Còn chưa kiểm chứng trên bản tích lũy

- Full Maven build/type checking, Spring startup và truy vấn JPQL mới.
- PostgreSQL/Flyway V7–V10, schema entity và seed chạy lại trong môi trường thử.
- HTTP, SMTP thực tế/mô phỏng, QR decode và frontend URL thực.
- Quyền byte media/private/RFQ, Nginx, cache và thu hồi token.
- Held-lock/concurrent accept, writer media và rollback.
- CI nghiệp vụ, VPS/HTTPS và backup/restore mới.

Không biến “chưa kiểm thử” thành “chưa triển khai”; xem [status](../04-plan/status.md) cho hai chiều. Sau khi chạy thật cập nhật file này bằng một bảng lệnh/môi trường/kết quả mới, không tạo thêm các file log trùng trong docs.

## Kiểm tra mới ngày 2026-12-13 — bản sửa tích hợp

Nguồn: vCraft-Quote-backend(1).zip, SHA256 e4e494cc6907504b2e08a8f271178e98badec525a15a0188b9b9828a04b9e8f3. Chỉ sửa URL ảnh xưởng/map và giữ flags/token của PUT lô, cập nhật harness/Postman/tài liệu. Không sửa migration V1–V11, frontend hoặc cấu hình chạy.

| Lệnh/kiểm tra trong phiên này | Môi trường/kết quả |
|---|---|
| python tests/owner_price_service.py --jar target/vcraft.jar --source-target --core-only, tại backend/ | JDK21, dependency từ JAR kèm ZIP; compile155 main sources (loại7 file media/Cloudinary), 37+59 checks đạt, không HTTP/DB/SMTP/Cloudinary |
| npm test, tại frontend/ | Node test runner, 11/11 đạt; không đồng nghĩa UI/E2E đạt |
| sh ./mvnw -o -B -DskipTests package, tại backend/ | Dừng trước compile vì parent Spring Boot4.1.2 không có cache; chưa full build |
| JSON/JS Postman mới | 29 request chuẩn bị, kiểm cú pháp/biến và body, chưa gửi HTTP |
| Migration/source đóng gói | Giữ hash V1–V11; kiểm patch/ZIP/UTF-8 trước bàn giao |

Chưa chạy PostgreSQL/Flyway, HTTP, Cloudinary thật, QR thật, đồng thời/rollback hoặc trình duyệt đầu-cuối. JAR trong ZIP nguồn là bản trước khi thêm Cloudinary; không dùng nó để nói source hiện tại đã full build. Không gửi email thật, không đọc/đưa cấu hình mật khẩu riêng vào gói, không Git mutation. Các mục trước ngày này là kết quả lịch sử, không phải kết quả vừa chạy.

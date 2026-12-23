# vCraft

Nền tảng triển lãm số làng nghề gốm Bát Tràng và kết nối mua sỉ. Ba vai trò: Buyer, Artisan và Admin. Dự án Spring Boot/PostgreSQL này không phải bản Express/Prisma; không có giỏ hàng hoặc thanh toán bán lẻ.

## Bắt đầu từ đây

1. [Cài đặt và chạy](docs/03-engineering/setup.md).
2. [Luồng backend và nơi đặt mã](docs/03-engineering/backend-guide.md).
3. [Hiện trạng và phần còn thiếu](docs/04-plan/status.md).
4. [Mục lục tài liệu](docs/README.md).

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| backend/ | Spring Boot 4.1.2, Java 17; controller → service → repository; migration Flyway |
| frontend/ | React/Vite; giao diện và cấu hình Nginx |
| postman/ | Collection và environment kiểm tra API |
| docs/ | Yêu cầu, thiết kế, hướng dẫn và quyết định của nhóm |
| scripts/ | Sao lưu/khôi phục dữ liệu và ảnh; `wifi.ps1` cho điện thoại quét QR |

Backend/database đã được bổ sung source đến bước 7. Đổi mật khẩu và báo cáo vi phạm P2 còn thiếu; build tích hợp, migration/HTTP/quyền ảnh/đồng thời/VPS còn cần kiểm chứng. Không suy “chạy được” từ việc có endpoint. Xem [kết quả kiểm chứng](docs/03-engineering/verification.md).

Chạy backend tại backend/ bằng `sh ./mvnw spring-boot:run` (Git Bash/WSL) hoặc `.\mvnw.cmd spring-boot:run` (PowerShell), sau khi cấu hình database theo hướng dẫn. Frontend chạy ở terminal khác: `cd frontend`, `npm ci`, `npm run dev`. Không chạy Maven tại gốc nếu không chỉ rõ `-f backend/pom.xml`.

Không commit `.env`, cấu hình private, mật khẩu, token hoặc ảnh thử. AI đọc [AGENTS.md](AGENTS.md) trước khi làm; chỉ chuẩn bị lệnh Git khi được yêu cầu, không tự push/merge.

# Kiểm chứng chuyển Figma thành frontend — 01/12/2026

## Phạm vi

Chuyển file Figma `BSaGawWPJ6KR50zdyx8GeH` thành React 19/Router 7/CSS Modules trong frontend hiện có. Lấy design context và screenshot trực tiếp qua kết nối Figma trước khi triển khai; tải tài nguyên xuất từ Figma về public/design, self-host hai font. Không dùng ảnh chụp toàn trang thay cho HTML/component.

## Build và kiểm tra mã

- `npm run build`: PASS, 73 modules, bundle JS khoảng 344 KB (gzip khoảng 103 KB). Cảnh báo `use client` từ React Router là thông báo phụ thuộc, build thành công.
- `npm test`: PASS 11/11, kiểm bearer, đăng nhập public không gắn token cũ, 401, 409/fieldErrors, upload multipart, QR blob có xác thực, phân trang toàn bộ public size≤50, AbortError, lỗi mạng, chuẩn hóa tiếng Việt và URL ảnh an toàn.
- Maven `package`, JDK 24 với compiler release 17: compile 129 Java source thành công. Không có JUnit source trong dự án; không gọi đây là kiểm thử đầy đủ backend.
- `python backend/tests/run_owner_read_check.py`: PASS 14/14 với repository doubles; owner list/detail đọc giá ẩn, public không đọc giá ẩn, sai chủ 404, giá public và null, metadata lô, nested product không kế thừa quyền giá.
- `git diff --check`: PASS; không commit/push/merge, không đổi migration/dependency ứng dụng.

## HTTP chỉ đọc

`python backend/tests/public_ui_smoke.py`: PASS 18 kiểm tra qua frontend proxy. Home/danh sách/options/map 200 và đúng cấu trúc; me/khu Buyer/Artisan/Admin chưa đăng nhập 401; tài nguyên không tồn tại/token sai 404; pagination sai 400.

Môi trường: backend profile `qa`, database PostgreSQL 19 riêng trên loopback cổng 55433 (không phải database dự án đang dùng). Sáu migration áp dụng và Hibernate validate thành công. PostgreSQL 16 trong Compose chưa được chạy lần này; Flyway có cảnh báo PostgreSQL 19 mới hơn bản được xác minh. Truy vấn `SELECT count(*) FROM accounts` = 0. Không register/seed tài khoản, không gọi SMTP thật, không thay `.env`.

Lần khởi chạy profile local bị tự động từ chối vì sẽ tự tạo tài khoản demo, trái yêu cầu. Sau khi đối chiếu `@Profile({local,demo})` của ba bộ seed, chạy profile `qa` không seed đã được chấp nhận. Backend QA, Vite và database QA được dừng sau kiểm tra; dữ liệu QA nằm trong target (ignored).

## Trình duyệt

Đã mở bản chạy bằng trình duyệt và kiểm 9 trang ở mỗi kích thước 390, 768, 1440 px: `/`, `/san-pham`, `/nghe-nhan`, `/lo-mua-si`, `/tin-tuc`, `/ban-do`, `/dang-ky`, `/dang-nhap`, `/cau-chuyen`. Cả 27 lượt có tiêu đề đúng, không tràn ngang và không có alert lỗi API sau khi backend QA chạy. Đây là kiểm trên dữ liệu rỗng, không phải chứng minh dữ liệu đầy đủ/luồng ghi sau xác thực.

Đã kiểm menu điện thoại mở/đóng qua điều hướng; tìm kiếm cạnh đăng nhập tạo URL từ khóa đúng; đường Buyer chưa đăng nhập chuyển đến login với `next`. Hiệu ứng cuộn chuyển các khối từ pending sang visible (quan sát 9 khối xuất hiện sau cuộn); có quy tắc giảm chuyển động. Bố cục desktop/đăng ký mobile và kiểu chữ/ảnh đối chiếu trực quan với Figma.

## Chưa được chứng minh bằng kiểm thử đầu-cuối

Đăng nhập/tài khoản thật, đăng ký/OTP/SMTP, ghi dữ liệu Buyer/Artisan/Admin và cạnh tranh chấp nhận báo giá qua UI. Không có tài khoản thực tế được cung cấp và không tạo demo. Các biểu mẫu gọi endpoint thật, không trả thành công giả. Bộ Postman chỉ đọc có thể chạy với token/ID thực tế sau.

Lịch nhiều khung/ngoại lệ, GET ngày nghỉ, gate email/rate limit OTP, SMTP failure, ảnh RFQ, ẩn/gỡ công bố tin và byte ảnh riêng tư Q-40 là hạn chế backend; xem frontend/README.md và ADR-0005. Không nâng toàn bộ tính năng thành hoàn tất chỉ vì frontend build đạt.

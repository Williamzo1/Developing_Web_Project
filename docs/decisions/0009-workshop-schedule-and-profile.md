# ADR-0009: Lịch tuần nhiều khung, ngoại lệ ngày và hồ sơ xét duyệt

- Trạng thái: Đã triển khai source bước 3, chờ kiểm thử.
- Ngày: 2026-12-03.
- Căn cứ: Q-29/ADR-0005; FR-WS-02/03/04/05; FR-MAP-03; workflow ADR-0007.

Giữ layered packages và API cũ. Một thứ nhiều khung không chồng, [mở,đóng), đóng 24:00 hợp lệ; khung qua nửa đêm tách sang ngày sau. Không có giờ=false. Tối đa 24 khung/ngày/168 tuần để giới hạn payload. Lịch tuần lặp theo thứ, ngoại lệ đúng ngày năm-tháng-ngày thay toàn bộ lịch ngày; không thêm lịch âm/lặp năm/booking.

V9 mở rộng workshop_closures thành parent mode OPEN/CLOSED, default CLOSED giữ nguyên id/ngày nghỉ cũ; thêm child giờ OPEN và FK mode để CLOSED không có child. Không dùng extension, trigger hoặc EXCLUDE; quy tắc overlap/non-empty OPEN ở service dưới khóa workshop FOR UPDATE. GET lịch theo khoảng tối đa 366 ngày, default 31 ngày; public không trả reason nội bộ. API cũ closures chỉ thấy CLOSED và POST nay trả ID.

openNow dùng cùng SQL và thời gian database ở Asia/Ho_Chi_Minh; kiểm approved, unlocked, acceptsVisitors trước ngoại lệ/tuần. List/map/home tính theo nhóm để tránh N+1 lịch; detail/summary trong lô cùng quy tắc. WorkshopService read-only REPEATABLE_READ cho snapshot nhiều truy vấn, writer override transaction thường và khóa parent. Không thay điều kiện nhận đơn/báo giá bằng cờ nhận khách.

Hồ sơ thêm field trạng thái/ID bìa đã có trong DB để hiển thị và xét duyệt, coverImage.id thật. Admin chỉ đọc hồ sơ kể cả pending/locked; không sửa hộ. Chứng nhận thêm PUT theo owner. Điều này không chứng minh xưởng đã được xác minh pháp lý hoặc tự động kiểm Gmail/Facebook; approved vẫn do Admin quyết định.

Nguồn triển khai đọc từ nhánh remote ef3ea2b, overlay đúng Step2, không tác động lịch sử Git. Mã nguồn/DDL mới không được coi là đã chạy: Maven/dependency còn bị chặn; cần kiểm chứng PostgreSQL/HTTP/JDK17 sau khi đủ chức năng.

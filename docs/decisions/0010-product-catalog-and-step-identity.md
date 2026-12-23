# ADR-0010: Tra cứu public và cập nhật quy trình giữ danh tính

- Trạng thái: Đã triển khai source, chờ kiểm thử.
- Ngày: 2026-12-03.
- Căn cứ: FR-PROD-01..06, FR-WS-06; bảo toàn liên kết công đoạn/mốc đã nêu trong audit; workflow ADR-0007.

Giữ route legacy /api/products trả mảng và helper JPA nội bộ. Route /api/products/page và list workshop dùng JDBC read model CatalogRepository để kết hợp q/filter/sort/page, DTO có cover bằng join, count cùng predicate. q là literal substring ILIKE, không phân biệt hoa thường theo DB, có phân biệt dấu; không thêm extension/dependency. Sort whitelist, tie-break id; giá riêng tư chỉ là NULL khi sort public để không bị suy ra qua thứ tự. Không thêm lọc min/max giá ngoài yêu cầu.

Đọc count/page trong REPEATABLE_READ; không tuyên bố offset pagination không dịch trang khi dữ liệu thay đổi giữa hai request. Không thêm index khi chưa đo; GIN tsvector cũ không đáp ứng tự động ILIKE. Backend đã dùng mixed JPA/JDBC nên giữ cách này, không refactor toàn persistence.

StepInput thêm id tùy chọn, explicit id để sửa/reorder; payload cũ hoàn toàn không id ghép theo vị trí. Giữ step entity/PK, chỉ xóa mục bị bỏ khi chưa có milestone reference; nếu còn thì 409 STEP_IN_USE. Chọn chặn thay vì âm thầm để ON DELETE SET NULL làm mất liên kết; người dùng xử lý mốc có chủ đích trước. FK/schema cũ giữ nguyên, API dùng cùng media mutation lock với cập nhật mốc; không bảo đảm SQL trực tiếp ngoài app. Tên/mô tả quy trình vẫn sửa được, không thêm snapshot audit bất biến.

Product detail trả thêm categoryId/tagIds/hidden để round-trip editing; validate giá theo NUMERIC(15,2), tối đa 20 tag/10 ảnh, không tự distinct input trùng. Không thêm chức năng khôi phục sản phẩm ẩn ngoài yêu cầu đã chốt.

Không cần migration V10. Chuẩn bị Git add/commit bằng danh sách file cụ thể, tránh biến shell chưa khai báo; chỉ là lệnh để người dùng chạy. Gói tích lũy có phương án commit cả phần code còn thiếu nếu các bước trước chưa commit, để không đẩy source thiếu phụ thuộc. Không tự push hoặc tạo commit trong phiên AI.

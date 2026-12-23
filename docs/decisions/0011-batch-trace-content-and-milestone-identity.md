# ADR-0011: Nội dung truy xuất và danh tính mốc lô

- Ngày: 2026-12-05.
- Trạng thái: Đã triển khai source, chờ kiểm thử.
- Căn cứ FR-BATCH-01..08, Q-02/Q-06/Q-40, ADR-0006/0007. Giữ layer/dependency/schema đã chốt.

Batch detail thêm partnerNote và workshopFamilyHistory, không đổi WorkshopSummaryResponse dùng chung. partnerNote mô tả hộ tham gia theo FR-BATCH-08, là nội dung landing, không phải ghi chú bí mật. productId/priceVisible/hidden hỗ trợ owner round-trip. Không tạo bảng cộng tác/điều phối.

MilestoneInput thêm id tùy chọn và constructor Java5 tham số tương thích; explicit id giữ PK/createdAt, null images giữ links, [] clear. Danh sách là full replacement; ID lạ404/lặp400, processStep khác product400; bỏ mục xóa, payload cũ không id tạo lại như trước. Không snapshot history/optimistic version/ETag. Cùng media mutation lock, không hứa chống stale form ở hai PUT hợp lệ nối tiếp.

Share chỉ dành cho PRIVATE chưa ẩn, tạo lại xoay token và đổi visibility xóa token để ngăn link cũ sống lại. Giữ token plaintext nullable hiện tại, không tự thêm expiry/hash làm đổi schema và media flow. No-store/no-referrer chỉ bảo vệ cache tiếp theo, không xóa được bản đã tải; QR private là bearer link, phải gửi đúng người. Guard media của bước2 giữ nguyên.

Không migration mới; V1–V9 giữ nguyên, không thêm index khi chưa đo. Chỉ chuẩn bị Git commands, không tự commit/push. Bước tiếp6 báo giá; đầy đủ tích hợp/kiểm thử trước public VPS theo Q-40.

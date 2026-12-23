# ADR-0012: Ảnh RFQ và badge theo xưởng

- Ngày:2026-12-05. Trạng thái: đã triển khai source, chờ kiểm thử.
- Căn cứ FR-QUOTE-01/05/10, Q-03/Q-08/Q-38, ADR-0006/0007; người dùng đã ủy quyền quyết định tối ưu trong phạm vi BTL.

Ảnh RFQ lưu trong bảng FK quote_request_media riêng, không đổi CHECK entity_type của media_links. Mỗi ảnh mộtRFQ, tối đa10 vị trí; chỉ Buyerowner gắn ảnh chưa public/không liên kết scope khác. Media lifecycle/read guard tính cả bảng mới. Quyền byte là quyền RFQ của Buyer/Artisan, không là quyền kiểm duyệt Admin hay batch sharetoken. Mixed scope chặn người ngoài chủ, reverseguard public/batch/cover. Không thêm signedURL sống lâu/cloud storage.

Badge nghĩa là SENT/BIDDING còn hạn, có quyền, chưa read và chưa có quote của xưởng. Read là explicitPOST204 theo workshop, GET không ghi; idempotent, không version, không tự reset và không backfill dữ liệu cũ thành đãđọc. Không email/push/notification subsystem. Đây là cách cụ thể hóa “yêu cầu mới” trong FR-QUOTE-10, không thêm yêu cầu mới. Bảng quote_request_reads FK/PK bảo toàn trạng thái theo xưởng.

Mọi quote state transition giữ code cũ cùng parent rowlock/version/unique; riêng create/update/deleteDRAFT lấy media advisory trước parent để liên kết/xóa an toàn. Tránh phụ thuộc service vòng; MediaService dùng QuoteMatchingRepository readonly chia sẻ visibility. Read RFQ snapshot REPEATABLE_READ, writer READ_COMMITTED. Phone chỉ whitespace không là contact đủ gửi. Không thay deadline/snapshot contact/status hay quyền Admin giao dịch.

V10 thêm2bảng, không sửa V1–V9. Chưa DB/HTTP/concurrency/fullbuild; không tự commit/push. Sau mốc này7 nội dung/quản trị, rồi kiểm thử toàn bộ theo ADR-0007.

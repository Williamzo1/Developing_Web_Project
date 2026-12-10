# ADR-0008: Thực hiện quyền media theo ngữ cảnh và vòng đời tệp

- Trạng thái: Đã áp dụng trong mã bước 2; chờ kiểm thử tổng thể.
- Ngày: 2026-12-02.
- Căn cứ: Q-40/ADR-0006, FR-MEDIA, NFR-SEC-03; giữ workflow ADR-0007.

## Quyết định kỹ thuật

Bỏ WebMvc filesystem handler /media/**. Canonical URL /api/media/{id}/{variant}; legacy URL vẫn qua cùng service kiểm quyền. File nằm trên backend volume ngoài web root. Tất cả biến thể và GET/HEAD đều kiểm quyền hiện tại, no-store, không ETag/304 shortcut.

Quyền phụ thuộc quan hệ media→parent thực tế: chủ ảnh; Admin ảnh đã gắn để kiểm duyệt; public đúng trạng thái; private token đúng một lô và còn hiệu lực. Mixed scope cũ chặn public/share. URL landing private chứa capability ở ảnh lô/mốc; không đưa token phiên đăng nhập vào URL.

Dùng PostgreSQL advisory transaction lock chung cho mutation media, không tạo trigger phức tạp trên polymorphic links. Mọi writer hiện có (bìa, product/step, batch/milestone/visibility/share, certificate/news/delete) phải giữ thứ tự lấy lock trước đọc/sửa entity liên quan. Đây là serialization ở quy mô BTL; chưa đo throughput và không áp cho SQL ngoài app.

V8 thêm ever_public sticky, backfill TRUE mọi ảnh cũ vì đường tĩnh trước đây public. Không gắn ảnh từng public sang private mới; ảnh private legacy đang giữ trong cùng entity có thể tiếp tục đọc theo quyền mới, nhưng không bảo đảm thu hồi cache ngoài hệ thống. Nếu thay entity/id hoặc gắn lại sau tháo, phải theo quy tắc ảnh mới. Chuyển public→private kiểm cả ảnh lô và ảnh mốc, chặn nếu không an toàn; người dùng thay ảnh mới/tháo ảnh cũ trước.

Queue bền vững cho xóa file sau DB commit và retry Admin. Upload rollback dọn qua synchronization, queue transaction riêng khi cần. Không tự xóa file mồ côi theo quét filesystem hoặc thêm scheduler ngoài phạm vi; crash/DB outage vẫn cần kiểm tra vận hành. Không nhận thêm WebP/dependency.

Nginx giữ proxy backend, không alias volume/cache media; safe access log không query/Referer, error log route API/media không ghi request token. Referrer policy trên SPA; Tomcat access log mặc định off. Cần rà cả gateway/log ngoài repo khi triển khai.

Buyer upload giữ như mã hiện có để phục vụ ảnh RFQ, nhưng ảnh rời chỉ chủ đọc; bước RFQ sau mới bổ sung liên kết nghiệp vụ. Admin GET lô đáp ứng quyền kiểm duyệt đã có; không thêm quyền giao dịch.

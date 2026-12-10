# Vai trò và phân quyền

> Trạng thái: **Đã chốt** theo kết quả họp nhóm 2026-11-10; các ô có dấu `*` còn phụ thuộc câu hỏi mở.

## Vai trò

| Vai trò | Cách có tài khoản | Ghi chú |
|---|---|---|
| Khách (guest) | Không cần | Xem toàn bộ nội dung công khai, quét QR. Không gửi yêu cầu/báo giá. |
| `BUYER` | Tự đăng ký, OTP email; SĐT kiểm định dạng (Q-39 đã chốt) | Tạo yêu cầu mua sỉ, xem báo giá gửi cho mình. |
| `ARTISAN` | Admin cấp, phải được duyệt mới đăng nhập được (đã có trong mã) | Gắn đúng 1 xưởng. Chỉ thao tác trên dữ liệu của xưởng mình. |
| `ADMIN` | Tạo sẵn bằng seed | Quản trị nền tảng; không tham gia giao dịch. |

## Ma trận quyền

Ký hiệu: ✔ được phép · ✖ không · "của mình" = chỉ bản ghi thuộc sở hữu.

| Tài nguyên / hành động | Khách | BUYER | ARTISAN | ADMIN |
|---|---|---|---|---|
| Xem trang chủ, hồ sơ hộ, sản phẩm, quy trình, bản đồ, tin tức | ✔ | ✔ | ✔ | ✔ |
| Xem lô **công khai** / landing page qua QR | ✔ | ✔ | ✔ | ✔ |
| Xem lô **riêng tư** | qua liên kết riêng do hộ gửi | qua liên kết riêng do hộ gửi | của mình | ✔ (mục đích kiểm duyệt) |
| Sửa hồ sơ xưởng | ✖ | ✖ | của mình | ✖ (chỉ duyệt/ẩn) |
| Tạo/sửa/ẩn sản phẩm, công đoạn | ✖ | ✖ | của mình (hiển thị ngay, không duyệt trước) | ẩn khi vi phạm (hậu kiểm) |
| Tạo/sửa lô, mốc sản xuất, đổi công khai/riêng tư | ✖ | ✖ | của mình | ẩn khi vi phạm |
| Upload ảnh | ✖ | ✖* | ✔ | ✔ |
| Tạo/sửa/gửi/hủy yêu cầu mua sỉ | ✖ | của mình | ✖ | ✖ |
| Xem yêu cầu mua sỉ | ✖ | của mình | yêu cầu chỉ định mình + yêu cầu mở trùng tag (Q-38) | chỉ số liệu tổng hợp* |
| Gửi/sửa/rút báo giá | ✖ | ✖ | của mình | ✖ |
| Xem báo giá | ✖ | các báo giá gửi cho yêu cầu của mình | **chỉ** báo giá của mình | ✖* |
| Chấp nhận báo giá | ✖ | yêu cầu của mình | ✖ | ✖ |
| Cập nhật `In Production`/`Delivered` | ✖ | ✖ | hộ có báo giá được chấp nhận | ✖ |
| Cấp tài khoản hộ, duyệt/xác minh hộ | ✖ | ✖ | ✖ | ✔ |
| Đăng/sửa/ẩn tin tức, sự kiện | ✖ | ✖ | ✖ | ✔ |
| Chọn nội dung nổi bật | ✖ | ✖ | ✖ | ✔ |
| Gửi báo cáo vi phạm | ✔ (Q-41) | ✔ | ✔ | — |
| Xử lý báo cáo vi phạm, xem thống kê | ✖ | ✖ | ✖ | ✔ |

## Quy tắc bắt buộc khi cài đặt

1. **Kiểm tra quyền sở hữu ở tầng service**, không chỉ theo vai trò ở `SecurityConfig`. Mẫu hiện có: `WorkshopService` so ID xưởng trong URL với xưởng của người đăng nhập, sai → `404` theo mã hiện tại và nguyên tắc không lộ tài nguyên.
2. **Không lộ sự tồn tại** của tài nguyên riêng tư: lô riêng tư, yêu cầu, báo giá của người khác trả `404` (không phải `403`) cho người không có quyền.
3. Báo giá của hộ A **không bao giờ** xuất hiện trong response trả cho hộ B, kể cả số lượng báo giá chi tiết theo hộ.
4. Admin không có endpoint nào tạo/sửa/chấp nhận yêu cầu hay báo giá.
5. Mỗi endpoint mới phải có ít nhất một ca kiểm thử "sai chủ sở hữu" (xem `03-engineering/testing.md`).

## Đối chiếu triển khai 30/11/2026

Ma trận trên là yêu cầu/quyết định, không tự chứng minh đã cài. Ở bản rà soát cũ POST /api/media cho mọi tài khoản đăng nhập, gồm Buyer, upload được; chỉ chủ ảnh xóa được kể cả Admin không xóa thay. Ở bản cũ Admin chưa có endpoint đọc chi tiết lô PRIVATE; bước 2 đã bổ sung /api/admin/batches/{id}, chờ kiểm thử. Ở snapshot 30/11 chưa có chức năng report; source V11 đã bổ sung theo Q-41, chờ kiểm thử. Các chênh lệch phải được xử lý hoặc nhóm chốt lại, không tự đổi ma trận yêu cầu. SĐT chỉ kiểm định dạng theo Q-39 đã chốt.

## Làm rõ quyền media ở bước 2 (2026-12-02)

Giữ Buyer upload để chuẩn bị ảnh tham khảo RFQ theo FR-QUOTE-01, không coi upload là quyền public ảnh: orphan chỉ chủ đọc; chưa có liên kết RFQ trong schema hiện tại. Artisan/Admin upload như trước. Admin chỉ đọc ảnh đã gắn dữ liệu để kiểm duyệt, không mặc nhiên đọc orphan của người khác và không xóa ảnh thay chủ. Admin mới có GET lô, không thêm quyền ghi/giao dịch. Private share chỉ đúng lô còn hiệu lực, public eligibility theo trạng thái parent. Xem ADR-0008 và API contract; triển khai chưa được kiểm thử HTTP.

## FR-ADMIN-04 — Quyền báo cáo (Q-41/ADR-0015)

Guest/BUYER/ARTISAN chỉ gửi nội dung đang công khai qua POST /api/reports; không truyền reporterAccountId/IP để chọn người gửi. Nếu có Authorization nhưng phiên không hợp lệ, trả 401 thay vì coi là khách. ADMIN gửi trả 403, chỉ dùng vùng /api/admin/reports để xem/xử lý. Người dùng kể cả người đã gửi không được đọc chi tiết báo cáo qua vùng Admin (403; guest 401); không có endpoint công khai xem report theo ID. Không mở quyền đọc RFQ/quote hoặc lô PRIVATE. Chi tiết reason, ID account và người xử lý chỉ Admin; không trả IP/key định danh nguồn ở bất kỳ DTO nào. Report HIDDEN là lịch sử quyết định, không đồng nghĩa nội dung hiện luôn hidden nếu Admin sau đó bỏ ẩn bằng API khác.

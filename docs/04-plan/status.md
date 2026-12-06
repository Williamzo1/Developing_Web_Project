# Hiện trạng backend/database

Cập nhật tài liệu 2026-12-06, source đến bước7. Không phải snapshot máy nhóm/GitHub hiện tại. Đợt này chỉ dọn tài liệu, không sửa hoặc chạy lại mã.

| Nhóm | Triển khai trong source | Kiểm chứng còn thiếu |
|---|---|---|
| Auth/OTP | Đăng ký Buyer, phiên, OTP salt/expiry/quota/delivery và verified gate | HTTP, SMTP, transaction/đồng thời; đổi mật khẩu P2 chưa có |
| Media | Resize JPEG/PNG, quyền GET/HEAD/legacy, private token, mixed scope, cleanup | Byte quyền/cache/Nginx/storage/rollback thật |
| Hồ sơ/lịch/map | Hồ sơ/chứng nhận, lịch nhiều khung/ngoại lệ, openNow và bộ lọc map | V9, ranh giới thời gian và tích hợp |
| Sản phẩm | CRUD/ẩn, tag/ảnh/giá, search/filter/sort/page, giữ ID công đoạn | HTTP/DB, đổi vị trí UNIQUE và STEP_IN_USE |
| Lô/truy xuất/QR | Lô/mốc giữ ID, note/câu chuyện, share/revoke và QR | Quyền ảnh, chuyển visibility, decode QR |
| RFQ/báo giá | State machine/lock/version/privacy/deadline/contact; ảnh RFQ và badge/read | V10, HTTP, held-lock/accept đồng thời, byte ảnh RFQ |
| Tin tức | CRUD, Admin detail/flags, hide/unhide/unpublish và validation sự kiện | HTTP/DB/JPQL/ảnh/timestamp |
| Home/Admin | Duyệt/khóa, tag, stats, hậu kiểm, featured validate/read/query và bìa tin Home | HTTP/FK/giới hạn/snapshot; báo cáo vi phạm P2 chưa có |
| DB/ops | FlywayV1–V10, CI build, Compose, backup/restore có source | Nâng cấp DB/seed/CI HTTP/SMTP/VPS/restore |

## Việc chưa triển khai

- FR-AUTH-06: đổi mật khẩu của chính mình.
- FR-ADMIN-04: người dùng báo cáo vi phạm và Admin xử lý. Admin hide hiện có không thay luồng báo cáo.

Đã đi qua7 nhóm chức năng chính ở mức source, không phải7/7 nghiệm thu hoặc100% dự án. Nguồn chứng cứ tại [verification](../03-engineering/verification.md), thứ tự tiếp theo tại [roadmap](roadmap.md), flow ở [backend-guide](../03-engineering/backend-guide.md).

## Frontend và tích hợp — ghi chú giữ lại từ tài liệu cũ

Bảng dưới được giữ nguyên để không làm mất thông tin ngoài phạm vi backend. Đây là snapshot trước các bản vá mới, **chưa rà soát lại frontend**; các mô tả backend “còn thiếu” trong bảng này không thay bảng backend hiện tại phía trên. Các từ tùy chọn/WebP trong snapshot cũng không đổi phạm vi BTL đã chốt.

## Theo module và phụ thuộc giao diện

| Module | Tình trạng | Đã có | Còn thiếu |
|---|---|---|---|
| HOME | 🟡 | API nội dung nổi bật động, trang chủ cũ | Giao diện tích hợp API |
| AUTH | 🟡 | Login/logout/me, đăng ký Buyer, OTP email, kiểm định dạng SĐT, khóa phiên hộ | Giao diện, SMTP thực tế, nghiệp vụ sau M1 |
| WS | 🟡 | API hồ sơ, ảnh, lịch, ngày nghỉ, chứng nhận và hồ sơ công khai | Giao diện M2 |
| PROD | 🟡 | API CRUD, slug/id, công đoạn, tag, lọc hộ/phân loại/tag và phân trang | Giao diện CRUD, tìm kiếm/sort tùy chọn |
| BATCH | 🟡 | API lô, mốc, QR, quyền chủ sở hữu, liên kết riêng/thu hồi | Landing page và giao diện M2 |
| MAP | 🟡 | API ghim, tọa độ và openNow | Bản đồ frontend |
| NEWS | 🟡 | API tin công khai và CRUD admin, ảnh bìa | Giao diện M3 |
| ADMIN | 🟡 | Cấp/duyệt/khóa hộ, thống kê thật, tag, hậu kiểm, nổi bật | Giao diện, báo cáo vi phạm |
| MEDIA | 🟡 | Upload nhiều ảnh, kiểm MIME/dung lượng, resize và phục vụ ảnh, kiểm chủ ảnh | UI upload, WebP cần codec JVM |


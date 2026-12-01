# Hiện trạng cài đặt

## Chuyển Figma thành giao diện ngày 01/12/2026

Đã triển khai frontend React theo [Figma vCraft](https://www.figma.com/design/BSaGawWPJ6KR50zdyx8GeH): trang chủ, danh mục/tìm kiếm/lọc, nghệ nhân/hồ sơ xưởng, sản phẩm/quy trình, lô/QR/truy xuất, tin tức, bản đồ và các biểu mẫu tài khoản. Có khu Buyer, Artisan, Admin theo vai trò; dùng API client/hooks chung, CSS Modules, font/ảnh cục bộ, hiệu ứng cuộn và giảm chuyển động. Không có tài khoản demo hoặc đăng nhập giả trong UI.

Đã nối các thao tác tương ứng với controller hiện có: nháp/gửi/hủy/chấp nhận báo giá, cập nhật sản xuất/giao hàng; hồ sơ/ảnh/chứng nhận/lịch, sản phẩm/tag/công đoạn, lô/mốc/QR/share token; thống kê/duyệt/khóa/cấp tài khoản/tag/tin/nổi bật/hậu kiểm. Đây là phạm vi **đã viết và tích hợp mã**, chưa nâng toàn bộ FR thành ✅: luồng ghi dữ liệu sau đăng nhập và SMTP thật chưa kiểm đầu-cuối bằng tài khoản thực tế.

Bổ sung đọc giá quản lý đúng cho chủ sở hữu; public/token/nested public vẫn ẩn giá. BatchDetailResponse thêm `priceVisible`, `partnerNote` để biểu mẫu không đoán trạng thái giá hoặc làm mất ghi chú. Không đổi schema/endpoint/dependency ứng dụng. Đích QR `/batches/:code` được giao diện hỗ trợ bên cạnh `/lo/:code`.

Kiểm chứng và giới hạn: [biên bản giao diện](../03-engineering/verification/frontend-figma-2026-12-01.md), [hướng dẫn chạy](../../frontend/README.md). Database QA riêng có 0 tài khoản, không chạy bộ seed demo. Tìm theo tên/sort hiện lọc toàn bộ tập public theo trang size≤50 vì API chưa có keyword/sort. Lịch còn một khung/ngày, chưa GET ngày nghỉ; email gate/OTP rate limit, SMTP error, ảnh RFQ, gỡ công bố tin, Q-40 vẫn là các khoảng trống backend đã nêu trước đó.

> Tài liệu **sống**: cập nhật trong cùng thay đổi mỗi khi một yêu cầu đổi tình trạng. Đây là nơi duy nhất ghi "đã làm đến đâu".
>

Ký hiệu: ✅ xong (API + giao diện) · 🟡 một phần · ⬜ chưa làm.

## Quyết định mới ngày 2026-11-30

Tám câu hỏi đã chốt tại [ADR-0005](../decisions/0005-chot-pham-vi-backend-m2.md). Đây là thay đổi tài liệu, không nâng trạng thái tính năng. Còn cần triển khai gate và giới hạn OTP, phản hồi gửi lỗi, nhiều khung giờ/ngày và giờ ngoại lệ ngày; VPS/SMTP thật vẫn cần kiểm chứng vận hành. Giữ các kết quả kiểm tra bản vá P0 bên dưới. Không thực hiện commit/push/merge.

## Tóm tắt

## Rà soát backend và database ngày 30/11/2026

Nguồn: `vCraft-Quote-backend (4).zip`, SHA-256 `3f93ae96c5f35b180cdd653d7ceac52c8cb3034f45fc9dce0379108db35d748f`.
Đánh giá riêng backend/database; không dùng tình trạng frontend để hạ trạng thái backend.
“Đã triển khai” nghĩa là đã đối chiếu đủ luồng mã trong phạm vi mô tả, không có nghĩa đã chạy kiểm thử.
Phiên này chưa chạy được Maven package do parent POM thiếu và DNS Maven Central; runtime Java thiếu javac.
Chưa có PostgreSQL thử nghiệm, không chạy HTTP/SMTP thật. Python kiểm cú pháp 5 script đạt.
Bản đồ FR → API → service → repository → migration → test nằm tại
[backend-database-audit-2026-11-30.md](../03-engineering/backend-database-audit-2026-11-30.md).



## Bản vá P0 giá quản lý ngày 30/11/2026

Đã sửa giá sản phẩm/lô cho chủ xưởng ở list/detail/create/update; public, share token và các đối tượng public nhúng vẫn ẩn giá. Không đổi schema, field DTO, dependency, cấu hình hoặc endpoint.
Kiểm chứng: compiler module jdk.compiler biên dịch 129 source bằng source/target 17 trên runtime 21; 37 service checks với repository doubles đạt. Cùng harness trên source ZIP (4) thất bại 12/37. Chưa chạy HTTP/DB/SMTP. Maven package offline bị chặn parent POM thiếu cache. Không tuyên bố package hay validate schema đạt.
Xem [bản vá P0](../03-engineering/p0-owner-price.md) và [log mới](../03-engineering/verification/p0-owner-price-results.txt). Giới hạn “không có javac” ở lần rà soát trước là lịch sử: executable thiếu nhưng nay đã gọi được compiler module.

## Cập nhật 2026-11-24 — THẮNG M1 Backend bước 1–10

Đã ghép hoàn chỉnh repository/service/controller/DTO cho auth đăng ký + OTP, media,
hồ sơ xưởng + lịch + chứng nhận, CRUD sản phẩm + công đoạn + tag, lô + mốc + QR + liên kết riêng,
news, admin và home. V5/V6 đã có trong ZIP đầu vào, giữ nguyên nội dung migration.
Mã nguồn được kiểm tra biên dịch và chạy HTTP với PostgreSQL. Xem kết quả cụ thể tại
`../03-engineering/m1-steps-1-10.md`. Chưa tuyên bố hoàn thành giao diện hoặc xác nhận SMTP thật.
Bước 11 trên máy nhóm vẫn cần cấu hình DB/SMTP thực tế và chạy build/test theo hướng dẫn.

## Trạng thái backend riêng theo module

| Module | Triển khai backend | Phần cần làm tiếp |
|---|---|---|
| AUTH | Một phần | OTP có mã/hash/expiry/resend/verify; SMTP lỗi vẫn trả thành công. Chưa gate verified email cho create/send mua sỉ; Q-39 chưa chốt SMS. |
| WS | Một phần | Hồ sơ/lịch/chứng nhận có đủ xử lý; chưa tìm tên, chưa GET closures/POST trả id, payload xác minh Admin còn thiếu. |
| PROD | Một phần | CRUD/filter/tag/steps có; thiếu search/sort, P0 đã sửa owner đọc giá ẩn, HTTP/DB còn cần chạy. |
| BATCH | Một phần | Lô/mốc/QR/private/share có; P0 đã sửa giá owner; partnerNote/familyHistory chưa trả đủ; không có Artisan DELETE lô. |
| QUOTE | Một phần | Máy trạng thái, version, khóa cha, privacy, lịch sử/deadline có; thiếu ảnh tham khảo và gate email. Badge chưa có khái niệm unread. |
| MAP | Có API theo giả định | Ghim/detail/ghi tọa độ có; Q-29 còn mở, openNow và acceptsVisitors tách riêng, list openNow null. |
| NEWS | Một phần | Có nháp/publish/update/delete; DELETE xóa vật lý, chưa có hide/unpublish. |
| HOME / ADMIN | Đã có các luồng chính | Home/featured/stats/tag/provision/approve/lock/hide có; reports P2 chưa có, quyền Admin đọc lô riêng chưa có đường riêng. |
| MEDIA | Đã triển khai JPEG/PNG | Có resize/ownership/cleanup; WebP chưa hỗ trợ theo NFR-SEC-04; phạm vi riêng tư ảnh cần Q-40. |
| DB / OPS | Một phần kiểm chứng | 21 bảng/29 FK V1–V6; CI build/Compose/backup có; chưa chạy migration/validate/restore trong phiên, Compose thiếu SMTP env. |

Các mục sau giữ nguyên thông tin frontend/tích hợp của bản trước; không dùng bảng này để kết luận backend chưa có API.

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

## Nợ kỹ thuật đã biết

| # | Vấn đề | Mức |
|---|---|---|
| 1 | Đã sửa: cấu hình chung không chứa mật khẩu, local bật tường minh | Xong M1 backend |
| 2 | Đã sửa: ApiErrorResponse chung cho MVC và Security | Xong M1 backend |
| 3 | Đã thêm Bean Validation tại DTO/service, constraint UTF-8 cho BCrypt | Xong M1 backend |
| 4 | Đã có `/api/products/page`; API cũ giữ mảng. URL chi tiết còn id số | Một phần |
| 5 | Frontend dồn trong một file `main.jsx`; chưa có `@vitejs/plugin-react`, chưa có client API/phiên đăng nhập | Trước khi 3 người cùng làm frontend |
| 6 | Truy cập dữ liệu lẫn JPA và JDBC | Chấp nhận; mã mới theo `architecture.md` |
| 7 | Đã có CI build backend/frontend; chưa chạy HTTP suite trong CI, chưa có JUnit source | P1 |
| 8 | Đã cấu hình CORS trong SecurityFilterChain | M1 bước 9 |
| 9 | Đã có restart, media volume, cache Nginx và script backup/restore; chưa kiểm chứng deploy/restore trong phiên | Một phần |
| 10 | README đã viết lại theo M1 backend, chạy local IntelliJ/React | Xong |

## Nhật ký thay đổi lớn

| Ngày | Thay đổi |
|---|---|
| 2026-11-10 | Dựng hệ thống tài liệu `docs/`, `AGENTS.md`, `CLAUDE.md`. Chưa đổi mã. |
| 2026-11-10 | Họp nhóm lần 1: chốt 18 câu hỏi mở (Q-01..12, 14, 15, 30..33, trừ Q-29 cần làm rõ). Thay đổi đáng chú ý: khớp yêu cầu mở theo **tag**; Buyer đăng ký có xác thực email + SĐT; **bắt buộc triển khai Internet** với dữ liệu như người dùng thật; hộ chọn công khai/ẩn giá; Buyer chỉ định một hộ. Phát sinh Q-37, Q-38, Q-39. Bảng "sẵn sàng cài đặt" ở `roadmap.md`. |
| 2026-11-10 | Chốt Q-18 (CSS thuần + CSS Modules) và Q-19 (hook tự viết + client API chung) — ADR-0003. Phần giao diện không còn bị chặn. |

| 2026-11-12 | Hoàn thành phần backend foundation của M1: lỗi JSON chung, Bean Validation, phân trang danh mục thật, quyền Buyer và cấu hình local. Không thay migration. MEDIA và phần frontend foundation chưa hoàn thành. |

| 2026-11-24 | Hoàn thiện THẮNG M1 Backend đến bước 10, bổ sung kiểm thử HTTP và tài liệu hợp đồng API. |

| 2026-11-30 | Rà soát ZIP (4), sửa trạng thái backend/database theo mã; không sửa source hoặc lấy log cũ làm test mới. |

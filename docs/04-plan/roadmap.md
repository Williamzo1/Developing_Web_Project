# Lộ trình

> Trạng thái: **Đề xuất**. Thứ tự dựa trên phụ thuộc kỹ thuật và trọng số của đề gốc; mốc thời gian cụ thể và người phụ trách do nhóm điền. Kế hoạch 8 tuần gốc của nhóm nằm ở `00-source/ghi-chu-nhom.md`.

## Phân vai (M2 chốt ngày 2026-11-30)

| Thành viên | Vai trò |
|---|---|
| Huy | A. Triển lãm: hồ sơ hộ, sản phẩm, quy trình, danh mục, trang chủ |
| Thắng | C. Báo giá: luồng RFQ/quote, state machine, khóa bản ghi |
| Dương | B. Truy xuất + bản đồ: lô, mốc, QR, Leaflet |

Sau khi có nền, chia việc **theo tính năng** (mỗi người làm trọn cả API lẫn giao diện của tính năng mình nhận).

### Việc backend còn lại sau rà soát 30/11/2026

API/schema M1 đã có trong mã; không giao lại việc tạo V5/V6, tag hay upload từ đầu.
Danh sách này không gán người hoặc thời hạn mới. Thông tin vai trò và frontend ngoài đoạn này giữ nguyên.
Chưa chạy được build/HTTP trong phiên; xem testing.md.

| Ưu tiên | Hạng mục | Căn cứ | Việc cần làm | Phụ thuộc | Nghiệm thu |
|---|---|---|---|---|---|
| P0 đã sửa | Đọc lại giá quản lý | FR-PROD-01, phần giá FR-BATCH-01 | Mapper theo ngữ cảnh đã sửa; cần HTTP test | Không đổi DB | 37 service checks đạt; public vẫn null |
| Đã triển khai, chờ test | Gate email trước mua sỉ | FR-AUTH-04; Q-39 đã chốt; ADR-0005 | Kiểm verified ở create và send; test draft cũ | Q-39 đã chốt; chuẩn bị Buyer test verified | Chưa verify 403, đã verify tạo/gửi được |
| Đã bổ sung API giữ ID/chặn xóa, chờ test | Giữ liên kết công đoạn và mốc | Đề xuất giữ liên kết lịch sử; SET NULL là hành vi DDL hiện có | Giữ ID ổn định khi sửa hoặc snapshot theo quyết định nhóm | Chọn yêu cầu giữ lịch sử, thêm migration mới nếu cần | Sửa công đoạn không làm mốc mất liên kết ngoài ý muốn |
| Đã triển khai source, chờ test | Tìm tên xưởng và sản phẩm, sort | FR-WS-06 P0; FR-PROD-04 P1 | DTO query whitelist, search predicate và phân trang | Index GIN tên sản phẩm đã có; đo EXPLAIN | Lọc kết hợp đúng, sort ổn định, input xấu 400 |
| Đã triển khai source, chờ test | Ảnh tham khảo yêu cầu | FR-QUOTE-01 P0 | mediaIds/referenceImages, kiểm Buyer owner/quyền Artisan cả byte | V10 quote_request_media đã viết, chưa áp DB | Upload→gắn→đọc đúng quyền, không lộ ảnh cho người khác |
| Đã triển khai source, chờ test | Badge yêu cầu mới | FR-QUOTE-10 | GET badge và POST read idempotent theo xưởng | V10 quote_request_reads | Count đúng scope/hạn, đọc không đếm lại; không email |
| Đã triển khai source, chờ test | Ẩn tin và rút xuất bản | FR-NEWS-01 P0 | Hide/unhide, chi tiết Admin và publish=false rút nháp đã viết | Schema hidden/published_at đã có | Ẩn khỏi public; Admin đọc/hiện lại được theo chính sách |
| Đã bổ sung hồ sơ/trạng thái, chờ test | Dữ liệu xưởng cho xác minh Admin | FR-WS-04, roles-permissions | Response trạng thái duyệt và Admin đọc hồ sơ | Chốt field/endpoint không lộ giao dịch | Admin đủ dữ liệu duyệt; người sai vai trò 403 |
| Đã triển khai, chờ test | Giá trị partnerNote và câu chuyện lô | FR-BATCH-01/02/08 | Detail trả partnerNote/workshopFamilyHistory và ID/flags; cần kiểm round-trip/landing | Schema đã có | Tạo→đọc→sửa không mất note; landing trả familyHistory cần thiết |
| Đã triển khai, chờ test trước public VPS | Bảo vệ byte ảnh private | NFR-SEC-03, Q-40/ADR-0006 | Kiểm media từng request, không có static bypass, kiểm token/thu hồi và mọi biến thể | Đọc lại đường media/cache hiện có; migration mới nếu cần | URL biết trước, sai chủ/token, token thu hồi đều không đọc được; chủ/token hợp lệ đọc đúng phạm vi |
| Đã triển khai, chờ test | Quyền Admin đọc lô riêng | Ma trận quyền hiện có | Endpoint đọc kiểm duyệt riêng, không trao quyền giao dịch | Không bật toàn bộ quyền Admin vào Artisan | Admin đọc đúng phạm vi; không sửa thay chủ |
| P2 | WebP tùy chọn | Q-21/ADR-0005: BTL JPEG/PNG | Chỉ thêm codec nếu được giao sau; không chặn nghiệm thu JPEG/PNG | Kiểm tài nguyên/codec | Hợp đồng, mã và test đồng nhất |
| P1 | Loại N+1 endpoint danh sách | NFR-PERF-02 | Batch ảnh/lịch theo ids, projection và đo SQL | Seed DB thử | Số query không tăng tuyến tính theo số item |
| P1 | Kiểm chứng vận hành DB và CI | NFR-OPS-01..04; NFR-DATA-01 | CI DB riêng/HTTP suite; SMTP env; migration/backup/restore; domain HTTPS | JDK đầy đủ, Maven deps, PostgreSQL, hạ tầng thử | Build/test có log mới; restore DB+ảnh được; không gửi email thật trong CI |
| Đã triển khai, chờ test | Trạng thái giao thư và chẩn đoán OTP | Quan sát OtpService catch; cải thiện trải nghiệm | Phân biệt accountCreated/mailDelivery; after-commit/retry nếu chọn | Thiết kế phản hồi gửi lỗi | SMTP giả lập lỗi có kết quả rõ; không log OTP/secret |
| Đã triển khai, chờ test | Giới hạn gửi/thử OTP | Q-39/ADR-0005 đã chốt | 60 giây/lần gửi, 5 lần/giờ/tài khoản, 5 lần sai/mã; kiểm request song song | Lưu ngưỡng nguyên tử, migration mới nếu cần | Vượt ngưỡng bị chặn, không lách bằng resend |
| Đã triển khai, chờ test | Lịch xưởng chi tiết | Q-29/ADR-0005 | Nhiều khung/thứ, giờ ngoại lệ theo ngày, API quản lý, sửa openNow | V9 đã viết, chưa áp DB; giữ dữ liệu cũ | Kiểm đầu/cuối khoảng, ngày nghỉ và thay giờ, xưởng không nhận khách |
| Đã triển khai, chờ test | API danh sách ngày nghỉ và trả ID | Hỗ trợ WS-05 quản lý lịch | GET closures owner; POST RETURNING | Bảng/unique đã có | Không cần truy DB để xóa; xóa chéo 404 |
| Đã triển khai source, chờ test | Đổi mật khẩu | FR-AUTH-06 | API/DTO, transaction BCrypt + thu hồi phiên; kiểm login đồng thời | accounts/account_sessions V3; không migration mới | Mật khẩu mới login được; token/mật khẩu cũ không dùng được; request sai không thay dữ liệu |
| Đã triển khai source/V11, chờ test | Báo cáo vi phạm | FR-ADMIN-04/Q-41 | Guest/Buyer/Artisan tạo, Admin đọc/lọc/resolve; quota/trùng, FK/snapshot/version và transaction ẩn | Flyway V11 trên DB thử; không mở giao dịch/private | Receipt không lộ dữ liệu, HIDE/DISMISS đúng, race/version/rollback và xóa target giữ lịch sử |

Các Q kỹ thuật còn lại đã chốt tại ADR-0006; ngày bảo vệ thực tế cần bổ sung khi có, không chặn triển khai.

## Giai đoạn

### M0 — Chốt tài liệu (đang làm)

- [ ] Nhóm đọc và duyệt `01-requirements/`, đặc biệt bảng lệch đề gốc/đặc tả trong `overview.md`.
- [x] Họp nhóm lần 1 (2026-11-10): đã chốt 18 câu nghiệp vụ (nhóm A và phần lớn nhóm B).
- [x] 2026-11-30: chốt Q-13, Q-17, Q-20, Q-21, Q-23, Q-25, Q-29, Q-35, Q-38, Q-39 — ADR-0005.
- [x] 2026-12-02: Q-16/22/24/26/27/28/34/36/37/40 đã có quyết định — ADR-0006.
- [ ] Bổ sung ngày nộp/bảo vệ thực tế cho Q-26; dùng G1–G5 trước khi có ngày.
- [ ] Gửi giảng viên các điểm nhóm làm khác/diễn giải đề gốc §4.1–4.2 (bản nháp tin nhắn có sẵn trong `open-questions.md`).
- [x] Chốt Q-27/Q-28 tại ADR-0006: review PR, merge commit khi được yêu cầu; không tự Git ghi dữ liệu.
- [ ] Wireframe 5 màn hình trọng điểm (`02-design/ui-ux.md`).

## Điều kiện tiếp tục sau khi chốt

Tám câu hỏi đã có quyết định tại ADR-0005. Không dùng danh sách chờ quyết định ngày 10/11 để chặn lại tag, OTP, QR, media hoặc VPS. Hiện trạng mã và việc thiếu theo bảng ưu tiên phía trên; lịch nâng cao, gate email và giới hạn OTP chưa được cài đặt bởi bản tài liệu này. Q-40 đã chốt bảo vệ cả byte ảnh tại ADR-0006; triển khai còn cần kiểm quyền, static serving, cache và tình huống thu hồi.

### M1 — Nền tảng dùng chung (chặn mọi việc khác; làm trước khi chia song song)

- [ ] Frontend: tách cấu trúc thư mục, client API, AuthContext, route guard, bố cục 3 khu vực, design tokens, đăng nhập/đăng ký (FR-AUTH-01, 02, 04).
- [x] Backend: validation, chuẩn hóa lỗi, khung phân trang, `/api/buyer/**` trong `SecurityConfig`, dọn `application.properties` — bản M1 backend ngày 2026-11-12; xem `../03-engineering/m1-backend.md`. MEDIA backend đã có; nền frontend và deploy giữ đánh giá tích hợp riêng.
- [x] **MEDIA backend**: upload nhiều ảnh + resize + phục vụ ảnh (FR-MEDIA-01..03) — 2026-11-24, theo Q-13/Q-21 đã chốt. Backend đã gắn ảnh cho workshop/product/step/batch/milestone/certificate/news; phần giao diện không đánh giá ở lượt này.
- [x] Seed tối thiểu có trong DemoData/DemoAccounts/DemoQuoteData, catalog.sql/quotes.sql và V5 tag; chưa chạy lại ở phiên này. Không đồng nghĩa dữ liệu demo phong phú đã đủ.
- [ ] **Triển khai lên Internet ngay sau M1** (bắt buộc — Q-09) để nhóm nhập dữ liệu thật dần qua giao diện; thiết lập sao lưu DB + ảnh.

### M2 — Ba luồng song song (mỗi người một luồng)

| Luồng | Nội dung | FR |
|---|---|---|
| A. Triển lãm — Huy | Hồ sơ hộ, danh sách hộ, sản phẩm + công đoạn, danh mục có lọc/tìm/phân trang, trang chủ | FR-WS, FR-PROD, FR-HOME |
| B. Truy xuất + bản đồ — Dương | Lô, mốc sản xuất, landing page, QR, công khai/riêng tư; bản đồ Leaflet | FR-BATCH, FR-MAP |
| C. Báo giá — Thắng | Yêu cầu mua sỉ, báo giá, state machine, khóa bản ghi, giao diện Buyer + Artisan | FR-QUOTE |

Phụ thuộc: B cần `products` và tọa độ xưởng từ A → thống nhất migration cho `workshops`/`products` ngay đầu M2. C cần `categories`, `workshops`, `accounts`, và `tags` + `product_tags` (từ A) cho việc khớp yêu cầu mở.

### M3 — Quản trị và hoàn thiện

- [ ] Tin tức (FR-NEWS), giao diện quản trị, thống kê, nổi bật (FR-ADMIN).
- [ ] Các mục P1/P2 còn lại, đánh bóng giao diện, responsive.

### M4 — Tích hợp, kiểm thử, demo

- [ ] Chạy trọn `demo-script.md` trên máy sạch bằng Docker Compose.
- [ ] Kiểm phân quyền/riêng tư toàn hệ thống; kiểm QR bằng điện thoại thật.
- [ ] Bản triển khai Internet ổn định, có đủ dữ liệu "người dùng thật" và bản sao lưu mới nhất; chạy trọn kịch bản trên bản này bằng mạng di động.
- [ ] Tập demo, chuẩn bị câu trả lời cho các điểm lệch đề gốc (C-01..C-06).

## Thứ tự ưu tiên khi thiếu thời gian

Q-35 đã chốt thứ tự hoãn tại ADR-0005; không xóa chức năng đã có hoặc cắt kiểm quyền/toàn vẹn dữ liệu.

1. Bốn yêu cầu kỹ thuật đề gốc §4.1–4.4 chạy được từ đầu đến cuối (mọi FR `P0`).
2. Giao diện đẹp cho các màn hình công khai và landing page lô.
3. `P1`, rồi `P2`.

## Điểm tiếp tục sau bản vá giá

Chạy Postman P0 trên DB test, rồi làm P1 theo bảng. Gate email theo Q-39 đã chốt, search/sort, ảnh RFQ và ẩn tin chưa được triển khai trong gói P0. Không tự đánh dấu P1 hoàn tất.

## Mốc nghiệm thu Q-26

Theo ADR-0006: G1 quyền dữ liệu/P0 → G2 OTP và lịch → G3 tích hợp A/B/C + P1 → G4 vận hành/kiểm thử → G5 đóng băng/demo. Có ngày bảo vệ T thì mục tiêu đóng băng T−7 ngày; hiện chưa có T. Đây là thứ tự công việc, không phải cam kết thời lượng.

## Thứ tự có hiệu lực sau chỉ đạo mới ngày 2026-12-02

Theo ADR-0007, ưu tiên hoàn thiện chức năng rồi mới kiểm thử tổng thể/sửa lỗi. Trong lúc triển khai vẫn kiểm biên dịch, migration bị ảnh hưởng khi môi trường cho phép; không tự đánh dấu test đạt.

1. Tài khoản/phân quyền/OTP — mã bước 1 đã bổ sung, chờ kiểm thử.
2. Media và ảnh riêng tư — bước 2 đã bổ sung mã/V8, chưa kiểm thử tổng thể.
3. Hồ sơ và lịch xưởng — bước 3 đã bổ sung source/V9/API, chờ kiểm thử.
4. Sản phẩm và tra cứu — bước 4 đã bổ sung source/API, chờ kiểm thử.
5. Lô, mốc, truy xuất, QR.
6. RFQ/báo giá, trạng thái và đồng thời.
7. Quản trị/tin tức/trang chủ.
8. Kiểm thử tổng thể, sửa lỗi, rà DB/hiệu năng.
9. VPS/CI/SMTP thật, backup/restore và bàn giao.

Bảng ưu tiên cũ vẫn mô tả rủi ro/phần thiếu; không còn yêu cầu hoàn thành HTTP P0 trước khi viết chức năng khác. Lỗi chặn build hoặc toàn vẹn ở phần đang làm vẫn phải xử lý; bảo mật ảnh private vẫn là điều kiện trước public VPS.

## Checkpoint bước 5 — 2026-12-05

Lô/mốc/truy xuất/QR đã bổ sung source, chưa nghiệm thu build/DB/HTTP. Kế tiếp bước6 báo giá/state machine theo ADR-0007; sau đó7 quản trị/tin tức/trang chủ, rồi tích hợp và kiểm thử tổng thể. Ca bắt buộc còn lại: share rotate/revoke và đổi visibility, QR decode trên đúng domain, media private GET/HEAD/legacy, mốc sai sở hữu/rollback, public không lộ giá/private, Admin read-only, transaction/concurrency. Không coi 60 request đã chuẩn bị là test đã đạt.

## Checkpoint bước 6 — 2026-12-05

RFQ ảnh tham khảo và badge đã bổ sung source theo FR-QUOTE-01/10; V10 chưa áp DB. Giữ báo giá/state machine/khóa từ V4, cần kiểm chứng tất cả nhánh khi chạy tích hợp. Các mục ảnh tham khảo/badge không còn “chưa triển khai”; chuyển sang “đã viết, chờ test”.

Bước tiếp7: Admin/tin tức/trang chủ, đối chiếu source thực để hoàn thiện nhánh chưa đủ (ví dụ hide/unpublish tin) trong phạm vi đã chốt; không làm lại tag/featured/stats đã có chỉ vì báo cáo cũ. Sau chức năng chạy full build/Flyway/HTTP/private media/concurrent accept/backup-restore trên DB thử. Không triển khai VPS trước khi quyền byte ảnh Q-40 và RFQ được nghiệm thu.


## Checkpoint bước 7 (2026-12-05)

Nhóm quản trị/tin tức/trang chủ đã bổ sung source, chưa nghiệm thu build/HTTP/DB. P2 đã chốt còn thiếu FR-AUTH-06 đổi mật khẩu và FR-ADMIN-04 báo cáo vi phạm; tiếp tục hoàn thiện trước kiểm thử tổng thể theo chỉ đạo chức năng trước. FR-NEWS-03 đã có trường và bổ sung validation, chờ kiểm chứng.

Sau P2: full build, migration trên DB thử, HTTP, quyền ảnh private/RFQ và accept đồng thời; sửa lỗi, hoàn thiện SMTP/CI/VPS/backup-restore. Không dùng số 7/7 nhóm để gán phần trăm hoàn thành dự án.

## Tiếp tục sau P2 đổi mật khẩu — 2026-12-08

FR-AUTH-06 đã viết source, chờ build/DB/HTTP. Kế tiếp hoàn thiện FR-ADMIN-04 báo cáo vi phạm theo yêu cầu/ma trận quyền; không tự mở rộng thành bình luận hoặc quyền Admin xem giao dịch. Sau chức năng chạy kiểm thử tổng thể và sửa lỗi, rồi vận hành VPS/CI/SMTP/backup-restore. Không coi file test chuẩn bị là ca đã chạy thành công.

## Tiếp tục sau P2 reports — 2026-12-08

Hai P2 FR-AUTH-06/FR-ADMIN-04 đã viết source. Kế tiếp bước 8: full build với dependency hợp lệ, Flyway V1–V11 trên DB thử, HTTP luồng chính và phân quyền, private media/QR, OTP mail giả lập, báo giá/race và password/report concurrency; sửa lỗi có bằng chứng. Rà truy vấn N+1/EXPLAIN và constraint/schema trong cùng mốc. Sau đó bước 9: CI/SMTP/VPS/HTTPS/backup-restore và bàn giao. Không tự thêm tính năng khác hoặc báo hoàn thành toàn dự án trước nghiệm thu này.

## Sau bản sửa tích hợp 2026-12-13

URL bìa Cloudinary, default PUT lô và harness giá đã sửa; 96 service checks partial đạt, chưa nghiệm thu HTTP/DB. Thứ tự tiếp: build sạch đủ dependency → chạy Postman/DB mới và Cloudinary thật → xử lý cleanup khi upload timeout → trusted proxy/quota và profile deploy → CI/backup-restore/dữ liệu demo. Không mở rộng chức năng hoặc gán phần trăm hoàn thành từ số test. Giữ private config ngoài ZIP/repo; bản vá mới chỉ chép file thay đổi, không tạo lại tài liệu step/log đã dọn.

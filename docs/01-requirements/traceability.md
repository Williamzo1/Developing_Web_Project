# Truy vết: đề gốc → yêu cầu

Mục đích: bảo đảm không câu nào trong **đề gốc** bị bỏ sót, vì buổi vấn đáp đối chiếu với đề gốc. Tình trạng cài đặt xem [../04-plan/status.md](../04-plan/status.md).

| Đề gốc | Nội dung | Yêu cầu đáp ứng | Ghi chú |
|---|---|---|---|
| §2 | Triển lãm số, không gian riêng mỗi hộ | FR-HOME-01..03, FR-WS-01 | |
| §2 | Sản phẩm độc bản, minh bạch quy trình | FR-PROD-02, FR-BATCH-02..04 | |
| §2 | BQL phân bổ đơn hàng lớn cho nhiều hộ | — | **Không làm**, theo đặc tả (C-01). Chuẩn bị câu trả lời khi vấn đáp: đã xác nhận với giảng viên. |
| §3 Artisan | Hồ sơ xưởng: lịch sử, ảnh, chứng nhận | FR-WS-01..03 | |
| §3 Artisan | Đăng sản phẩm kèm nhật ký sản xuất | FR-PROD-01..02, FR-BATCH-03 | |
| §3 Artisan | Nhận và chào giá yêu cầu báo giá | FR-QUOTE-04 | |
| §3 Buyer | Danh mục theo hộ hoặc phân loại | FR-PROD-03 | |
| §3 Buyer | Bản đồ, biết xưởng nào đang mở cửa | FR-MAP-01..03, FR-WS-05 | "Đang mở" tính từ giờ mở cửa (Q-29 đã chốt) |
| §3 Buyer | Tạo yêu cầu báo giá, gửi đến các hộ phù hợp | FR-QUOTE-01..03, FR-PROD-06 | "Phù hợp" = trùng tag (Q-03) |
| §3 Admin | Kiểm duyệt và cấp tài khoản hộ | FR-AUTH-03, FR-ADMIN-01 | |
| §3 Admin | Quản lý tin tức cộng đồng | FR-NEWS-01..02 | |
| §4.1 | Mỗi lô có mảng mốc thời gian + ảnh chứng minh | FR-BATCH-03 | Nhóm chốt Q-10 |
| §4.1 | Tự sinh QR mỗi lô → landing page kể toàn bộ quy trình | FR-BATCH-02, FR-BATCH-04 | Nhóm chốt Q-06 |
| §4.2 | State machine 6 trạng thái | FR-QUOTE-01..07, FR-QUOTE-11 | Nhóm chốt Q-04, Q-11 |
| §4.2 | Khóa bản ghi, cập nhật trạng thái phức tạp | FR-QUOTE-06, NFR-DATA-01 | Điểm kỹ thuật cần demo được |
| §4.3 | Tích hợp API bản đồ, ghim theo tọa độ, popup | FR-MAP-01..02 | Leaflet |
| §4.4 | Giao diện đẹp, image-centric | NFR-UI-01..02 | |
| §4.4 | Upload nhiều ảnh, resize/tối ưu ở backend | FR-MEDIA-01..03, NFR-PERF-01 | |

## Yêu cầu chỉ có trong đặc tả (không có trong đề gốc)

FR-BATCH-05..08 (lô công khai/riêng tư, nhiều hộ), FR-QUOTE-02 (chỉ định/mở), FR-QUOTE-05 (báo giá riêng tư giữa các hộ), FR-ADMIN-02..04 (thống kê, nổi bật, báo cáo vi phạm), FR-NEWS-03 (sự kiện).

## Truy vết hiện trạng backend ngày 30/11/2026

Các FR gốc giữ nguyên. Bảng sau nối FR với API/service/repository/migration/test thật. Test là vị trí test hiện có hoặc ca cần bổ sung, không phải kết quả PASS của phiên này. Ba FR HOME-01, HOME-03, MEDIA-03 chủ yếu giao diện; không xếp là backend chưa triển khai.

| FR / NFR | Luồng mã và schema | Test / kiểm tiếp |
|---|---|---|
| FR-HOME-02 | GET /api/home → HomeService → Workshop/Product/Batch/NewsRepository → V5/V6 | m1_extension.py |
| FR-AUTH-01 | POST /api/login, /api/logout; GET /api/me → AuthService / filter → AccountRepository → V3/V5 | phase02.py; m1.py |
| FR-AUTH-02, FR-AUTH-05 | SecurityFilterChain → BearerTokenFilter → Actor / service → account_sessions V3 | phase02.py; m1.py; quotes.py |
| FR-AUTH-03, FR-ADMIN-01 | POST /api/admin/workshops, /approve, /lock, /unlock → WorkshopService → Workshop/AccountRepository → V3/V5 | phase02.py; m1_extension.py |
| FR-AUTH-04 | POST /api/register, /verify-email, /resend-otp → Auth/OtpService → Account/OtpRepository → V5 | m1_extension.py; OTP SMTP giả lập cần môi trường riêng |
| FR-AUTH-06 | POST /api/me/change-password → ChangePasswordRequest → AuthService.changePassword/login → AccountRepository.lockCredentials/lockActiveCredentials/updatePassword/revokeAllSessions → accounts/account_sessions V3; ADR-0014, không migration mới | backend/tests/change_password.py (thêm --race); Postman P2 Change Password; đã kiểm cú pháp, chưa HTTP/DB |
| FR-WS-01, FR-WS-02, FR-WS-03 | GET /api/workshops/{slug}; /api/artisan/workshop, /certificates → WorkshopService → Workshop/MediaRepository → V3/V5 | m1_extension.py |
| FR-WS-04 | PUT /api/artisan/workshop; POST /api/admin/workshops/{id}/approve → WorkshopService → V3/V5 | phase02.py; cần test payload xác minh |
| FR-WS-05 | PUT /api/artisan/workshop/hours; POST/DELETE closures → WorkshopHourRepository → V5 | m1_extension.py |
| FR-WS-06 | GET /api/workshops → listPublic → WorkshopRepository → V3/V5 | m1_extension.py; thêm case tìm tên |
| FR-WS-07 | GET /api/workshops/{slug} → WorkshopService → ProductService/BatchService → V1/V5 | m1_extension.py |
| FR-PROD-01 | POST/PUT/DELETE /api/artisan/products; GET public → ProductService → Product/Media/TagRepository → V1/V4/V5 | m1_extension.py; thêm owner-hidden-price |
| FR-PROD-02 | PUT /api/artisan/products/{id}/steps; GET /api/products/{slug}/steps → ProcessStep/MediaRepository → V5 | m1_extension.py |
| FR-PROD-03, FR-PROD-05, FR-PROD-06 | GET /api/products/page, /{idOrSlug}; PUT tags → ProductService → ProductRepository/ProductTagRepository → V1/V4/V5 | m1_extension.py |
| FR-PROD-04 | GET /api/products/page → ProductRepository.findFiltered/findByTag → V5 GIN tên có sẵn | m1.py; thêm test search/sort |
| FR-BATCH-01 | POST/PUT /api/artisan/batches → BatchRepository/MediaRepository → V5 | m1_extension.py |
| FR-BATCH-02 | GET /api/batches/{publicCode}?token= → BatchService → Batch/Workshop/Product/MilestoneRepository → V5 | m1_extension.py |
| FR-BATCH-03, FR-BATCH-04 | PUT milestones; GET qr.png → ZXing / BatchService → V5 | m1_extension.py |
| FR-BATCH-05, FR-BATCH-06 | GET /api/batches/{publicCode}; POST/DELETE share-token → BatchRepository → V5 | m1_extension.py; cases private/link |
| FR-BATCH-07, FR-BATCH-08 | GET /api/batches → BatchRepository; create/update → V5 | m1_extension.py |
| FR-QUOTE-01 | POST/PUT/DELETE /api/buyer/quote-requests → QuoteRequestService → QuoteRequest/MatchingRepository → V4 | quotes.py |
| FR-QUOTE-02, FR-QUOTE-03 | POST /send; GET /api/artisan/quote-requests → locked/visiblePage → V4 | quotes.py |
| FR-QUOTE-04, FR-QUOTE-05 | POST quote-requests/{id}/quotes; PUT quotes/{id}; /withdraw → Quote/MatchingRepository → V4 | quotes.py |
| FR-QUOTE-06, FR-QUOTE-07, FR-QUOTE-08 | POST /accept, /cancel, /start-production, /deliver → QuoteRequestService → lockById → V4 partial UNIQUE/composite FK | quotes.py HTTP + tùy chọn DB |
| FR-QUOTE-09 | detail/quotes → response() → QuoteMatchingRepository.contact → V4 | quotes.py |
| FR-QUOTE-10 | GET /api/artisan/quote-requests → visiblePage → V4 | quotes.py; chưa có test unread |
| FR-QUOTE-11, FR-QUOTE-12 | GET /events; submit/transition → QuoteEventRepository → V4 | quotes.py |
| FR-MAP-01, FR-MAP-02, FR-MAP-04 | GET /api/workshops/map và /{slug}; PUT /api/artisan/workshop → WorkshopHour/WorkshopRepository → V5 | m1_extension.py |
| FR-MAP-03 | GET map/detail → WorkshopHourRepository → V5 | m1_extension.py; thêm boundary/timezone |
| FR-NEWS-01 | POST/PUT/DELETE /api/admin/news → AdminService → News/MediaRepository → V6/V5 | m1_extension.py; thêm unpublish/hide |
| FR-NEWS-02, FR-NEWS-03 | GET /api/news, /{slug} → AdminService → NewsRepository → V6 | m1_extension.py |
| FR-ADMIN-02, FR-ADMIN-03, FR-ADMIN-05 | GET /stats; PUT /featured; POST /products|batches/{id}/hide → repos → V1/V4/V5 | m1_extension.py |
| FR-ADMIN-04 | POST /api/reports; GET /api/admin/reports, /{id}; POST /{id}/resolve → ReportService → ReportRepository + AdminService hide → content_reports V11, FK V1/V3/V5/V6; ADR-0015/Q-41 | reports.py (--race/--quota), reports_constraints.sql và Postman P2 Reports; cú pháp kiểm, chưa HTTP/DB |
| FR-ADMIN-06 | GET/POST/PUT/DELETE /api/admin/tags → TagRepository → V4 | m1_extension.py |
| FR-MEDIA-01, FR-MEDIA-02, FR-MEDIA-04 | POST/DELETE /api/media → MediaService/ImageVariants/MediaStorage → MediaRepository → V5 | media.py; m1_extension.py |
| NFR-SEC-01, NFR-SEC-02 | Security / service → accounts/account_sessions V3/V5 | m1.py; phase02.py |
| NFR-SEC-03 | GET private data /media/** → SecurityConfig/BatchService → V5 | Cần HTTP xác nhận private-image |
| NFR-SEC-04 | DTO/service/ImageIO → V5 | media.py |
| NFR-SEC-05 | Config import private / Compose → connection settings | Rà gói và hash; không xuất giá trị bí mật |
| NFR-PERF-01, NFR-PERF-02 | page.map(toSummary) → media query mỗi item; map → isOpenNow mỗi pin | Chưa chạy SQL-count/performance |
| NFR-DATA-01, NFR-DATA-02 | QuoteRequestService → QuoteRequestRepository → V4 | quotes.py; migration cần DB thử |
| NFR-OPS-01, NFR-OPS-02, NFR-OPS-03, NFR-OPS-04 | Compose / app config / DemoAccounts → db/seed/*.sql + V5 seed tag | Build bị chặn môi trường; chưa chạy stack |

Bằng chứng file/dòng và phân loại hai chiều: [báo cáo rà soát](../03-engineering/backend-database-audit-2026-11-30.md).

## Bản vá P0 theo FR-PROD-01 và phần giá FR-BATCH-01

ProductService và BatchService: listMine/getMine/create/update chọn mapper owner sau kiểm sở hữu; public dùng mapper mặc định. Thêm OwnerPriceServiceCheck.java, owner_price_service.py, collection Postman P0 và cập nhật m1_extension.py. Không đổi entity/migration. Log: ../03-engineering/verification/p0-owner-price-results.txt. Ma trận ZIP (4) phía trên là snapshot trước bản vá.

## Bước 1 tài khoản/OTP — 2026-12-02

| Yêu cầu | API | Service/repository | Schema | Kiểm chứng |
|---|---|---|---|---|
| FR-AUTH-04, Q-39 | register, verify-email, resend-otp | AuthService; OtpService; AccountRepository; OtpRepository | V5 + V7 | Biên dịch đạt; HTTP/DB/SMTP chưa chạy |
| Gate trước mua sỉ Q-39 | buyer quote-requests create/send | QuoteRequestService.requireVerifiedBuyer → AccountRepository.isEmailVerified | accounts.email_verified_at | Biên dịch; chưa HTTP |
| FR-AUTH-01/02, NFR-SEC-01/02 | login/logout/me | AuthService, BearerTokenFilter; AccountRepository.findActiveCredentials/findActiveSession | account_sessions; workshops approved/locked_at | Giữ kiểm khóa hiện có; chưa chạy hồi quy |

Chi tiết nguồn và trạng thái: step1-auth-otp.md, API contract và V7. Không lấy bảng này làm kết quả test đã chạy.

## Bước 2 — Q-40/NFR-SEC-03 và FR-MEDIA (2026-12-02)

| Phạm vi | API/lớp bằng chứng | Schema | Mức kiểm chứng |
|---|---|---|---|
| Quyền byte ảnh/HEAD/legacy | MediaFileController → MediaService.read/readLegacy/requireRead → MediaRepository.uses | V5 links, V8 ever_public/index | Main source biên dịch; chưa HTTP/DB |
| URL ảnh lô/mốc theo token | BatchService.getLandingPage/sharedImages, generate/revokeShareToken | batches.share_token hiện có | Chưa request thực |
| Không mixed public/private | MediaRepository.replaceLinks/preparePublicCover/assertVisibilityChange; lock trước writer | V8 ever_public, advisory tx lock | Chưa concurrency/DB |
| Dọn tệp khi rollback/delete | LocalMediaStorage, MediaService.cleanup/delete/retryCleanup → MediaRepository queue | V8 media_file_deletions | Chưa giả lập lỗi file/DB |
| Admin đọc kiểm duyệt | AdminBatchReadController → BatchService.getForModeration | Schema lô hiện có | Chưa HTTP |

Nginx proxy qua backend, log không query/Referer, no proxy cache; chưa Nginx -t/runtime. Không diễn giải biên dịch là nghiệm thu bảo mật.

## Bước 3 — FR-WS/FR-MAP, Q-29 (2026-12-03)

| Yêu cầu | API → service → repository | Schema | Mức kiểm chứng |
|---|---|---|---|
| FR-WS-02/05, Q-29 | artisan/workshop, hours/schedule/exceptions → WorkshopService.updateHours/putScheduleException → WorkshopHourRepository | V5 + V9 | Source đã viết, syntax/rule compile; chưa HTTP/DB |
| FR-MAP-03 | workshops/map openNow/acceptsVisitors, list/home/batch summary → openNowByWorkshop | workshop_hours/closures/exception_hours/workshops | Chưa query/concurrency thật |
| FR-WS-03 | certificates PUT → WorkshopService.updateCertificate → WorkshopRepository.updateCertificate + MediaRepository | certificates/media_links sẵn có | Chưa HTTP |
| FR-WS-04 | admin/workshops/{id}/profile; profile DTO approved/lockedAt/coverMediaId → WorkshopRepository row | Cột workshops đã có, không thêm migration riêng | Chưa HTTP |

Flow và payload cụ thể: step3-workshop-schedule.md; V9 và preflight là nguồn schema. Không coi “đã triển khai” là “đã kiểm thử đạt”.

## Bước 4 — FR-PROD và FR-WS-06 (2026-12-03)

| Yêu cầu/vấn đề | API → service → repository | Bằng chứng dữ liệu | Kiểm chứng |
|---|---|---|---|
| FR-PROD-03/04/06 | products/page → ProductService.search → CatalogRepository.products | products/workshops/categories/product_tags/tags/media_links/media; whitelist sort và public-price CASE | Source/syntax, chưa HTTP/DB |
| FR-WS-06 | workshops q/sort → WorkshopService.searchPublic → CatalogRepository.workshops + openNowByWorkshop | Workshop public eligibility và lịch Step3 | Chưa query thực |
| FR-PROD-01 | Artisan create/update/detail, DTO IDs/hidden/tiền/tag | NUMERIC(15,2), category FK và tag links đã có | Chưa CRUD HTTP |
| FR-PROD-02, bảo toàn liên kết mốc | steps PUT → ProductService.updateSteps → ProcessStepRepository.countMilestoneReferences/save/delete | Giữ process_steps.id; FK batch_milestones.process_step_id cũ | Chưa concurrency/FK thực |

Không tạo migration mới. Flow/payload/Git commands ở step4-product-catalog.md và step4-git-commands.md; source base theo manifest Step3, không tự Git commit.

## Truy vết bổ sung bước 5 (2026-12-05)

Mã dưới backend/src/main/java/vn/vcraft/backend/. Postman `postman/vCraft-Step5-Batch-Trace-QR.postman_collection.json` đã chuẩn bị, CHƯA chạy; không thay kết quả lịch sử.

| FR | API → service → repository/schema | Phần bổ sung và kiểm chứng |
|---|---|---|
| FR-BATCH-01,08 | POST/GET/PUT Artisan batches → BatchService.create/getMine/update/toDetail → BatchRepository; V5 batches.partner_note | Detail trả note/ID/flags, validation tiền/ảnh; source đã đối chiếu, chờ build/HTTP |
| FR-BATCH-02 | GET landing → BatchService.getLandingPage/toDetail → WorkshopRepository.WorkshopDetailRow.familyHistory; V1/V5 | Trả workshopFamilyHistory trong landing, cover ID thật; chờ DB/HTTP |
| FR-BATCH-03 | PUT milestones → BatchService.updateMilestones → BatchMilestoneRepository/ProcessStepRepository/MediaRepository; V5/V8 | Giữ ID/createdAt và ảnh khi null, rollback input lỗi; chờ Postman/transaction |
| FR-BATCH-04,06 | QR/share-token → BatchService.generateArtisanQr/generateShareToken/revokeShareToken → BatchRepository; V5 token | PRIVATE QR cần token, xoay/thu hồi/đổi visibility xóa token; chờ decode và quyền byte ảnh |
| FR-BATCH-05,07 | GET list/landing → BatchRepository.findPublicFiltered → V5 public/hidden/workshop | Filter validation, id tie-break, giữ loại trừ private; chờ HTTP/DB |


## Truy vết bước 6 (2026-12-05)

Các lớp dưới backend/src/main/java/vn/vcraft/backend/. Collection Step6 có83 requests chuẩn bị, CHƯA chạy; không thay kết quả lịch sử.

| FR | API → service → repository/schema | Trạng thái backend |
|---|---|---|
| FR-QUOTE-01 | Buyer create/update → QuoteRequestService.apply/response → MediaRepository.replaceReferenceMedia/referenceImages → V10 quote_request_media +V5 media | Đã bổ sung ảnh riêng tư, chờ kiểm build/DB/HTTP |
| FR-QUOTE-02,03,05 | detail/list/media → QuoteRequestService.visible +QuoteMatchingRepository.canView/canReadRequest/eligibilityPredicate → V4 request/tags/quotes/workshops | Thống nhất scope, xưởng phải unlocked; chờ test quyền/byte ảnh |
| FR-QUOTE-04,06,07,08,09,11,12 | Các route quote/state/events đã có → QuoteRequestService.transition/parentOf/accept → lockById/@Version/V4 constraints | Giữ luồng cũ, bổ sung Postman đường chính/stale/state/privacy/race; chưa chạy đồng thời |
| FR-QUOTE-10 | GET badge, POST read → QuoteRequestService.badge/markRead → QuoteMatchingRepository.unreadCount/markRead → V10 quote_request_reads | Đã bổ sung backend, chưa HTTP/DB; không gửi email |


## Truy vết bước 7 (2026-12-05)

Các lớp dưới backend/src/main/java/vn/vcraft/backend/. Collection 67 request đã chuẩn bị, chưa chạy.

| FR | API → service → repository/schema | Hiện trạng |
|---|---|---|
| FR-NEWS-01 | Admin news/detail/hide/unhide → AdminService → NewsRepository/MediaRepository, V6 | Đã bổ sung ẩn/hiện/rút xuất bản và DTO quản trị; chờ kiểm chứng |
| FR-NEWS-02 | Public news → AdminService → NewsRepository, V6 | Giờ xuất bản, loại tin và thứ tự ổn định; chưa HTTP/DB |
| FR-NEWS-03 | NewsCreateInput → AdminService.validateNews → V6 event fields | Đã kiểm đầu vào trong source, không backfill dữ liệu cũ |
| FR-ADMIN-02 | Stats → AdminService.getStats → repository counts | Giữ số tổng, bổ sung read snapshot; chưa HTTP |
| FR-ADMIN-03, FR-HOME-02 | Featured → AdminService → Workshop/Product/BatchRepository; HomeService | Validate 3/6/3/phạm vi, bounded query và ảnh tin; chưa kiểm chạy |
| FR-ADMIN-01/05/06 | Các route duyệt/khóa/tag/hậu kiểm hiện có | Không viết lại; slug tag khớp search, cần hồi quy quyền/FK |

FR-ADMIN-04 và FR-AUTH-06 đã bổ sung source ngày 2026-12-08, chờ full build/HTTP/DB và concurrency. Report có tiếp nhận, lưu lịch sử và quyết định riêng; không suy chỉ từ Admin hide có sẵn.


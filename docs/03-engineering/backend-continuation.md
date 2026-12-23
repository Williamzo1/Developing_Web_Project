# Điểm tiếp tục backend sau khi chốt yêu cầu

Ngày: 2026-12-02. Căn cứ: ZIP (4), bản vá P0 đã bàn giao và hai bản tài liệu quyết định. Đây không phải snapshot mã mới của máy người dùng.

## Base và phạm vi

- Quyết định: ADR-0005 và ADR-0006. Gói tài liệu này tích lũy toàn bộ 10 tài liệu của bản chốt trước, thêm ADR-0006 và file này.
- Chưa biết base commit hiện tại của máy người dùng; không tự suy ra HEAD hoặc trạng thái remote. Trước khi code phải đọc AGENTS.md, docs/README.md, status và diff thực tế; giữ thay đổi của người dùng.
- Phân vai: A/Huy, C/Thắng, B/Dương. Giữ package theo lớp, Spring Boot/PostgreSQL, ZXing/Thumbnailator, VPS/Compose. Không tự chuyển sang bản Express/Prisma của dự án khác.

## Mốc cần làm tiếp

1. Chạy HTTP P0 giá quản lý trên DB riêng; public/private và sai chủ không lộ giá.
2. Theo Q-40 kiểm đường ảnh thực tế, triển khai quyền byte ảnh/private cache/static serving; test URL cũ và thu hồi token. Không suy ra an toàn từ UUID.
3. OTP: gate create/send, resend/attempt limits, lỗi SMTP bằng mail giả lập; không gửi thư thật nếu chưa được giao.
4. Lịch: nhiều khung/thứ và ngoại lệ theo ngày; migration mới, kiểm ranh giới/không chồng lấn/Vietnam timezone.
5. Tiếp tục P1 trong roadmap, kiểm concurrent accept với PostgreSQL; tích hợp và vận hành theo G1–G5.

## Kết quả phiên này

Chỉ rà soát/cập nhật Markdown; kiểm ZIP/UTF-8/liên kết tương đối và trạng thái Q. Không sửa source, cấu hình, migration, seed hoặc Postman. Không chạy build hay HTTP mới. Không add/commit/push/merge. Các phiên sau phải ghi lệnh và kết quả thật, không dùng bản này làm bằng chứng test đã đạt.

## Quy tắc bàn giao

Mỗi mốc ghi base, file thay đổi, kết quả thực chạy và bước tiếp; chưa kiểm thử thì ghi rõ. Chỉ hỏi thêm dữ liệu triển khai thực sự thiếu hoặc việc vượt phạm vi. Khi có ngày bảo vệ T thì đặt mục tiêu freeze T−7 ngày; trước đó tiếp tục theo mốc nghiệm thu.

## Checkpoint bước 1, 2026-12-02

Thứ tự mới theo ADR-0007: chức năng trước, kiểm thử tổng thể sau. Auth/OTP đã triển khai trong bản vá Step1: V7, gate create/send, giới hạn/salt/delivery, IP và profile me; chưa HTTP/DB/SMTP. Xem step1-auth-otp.md và verification/step1-auth-build.txt. Bước tiếp theo là Media/ảnh riêng tư Q-40, không tự nhảy sang thay lịch xưởng hoặc chạy suite tổng thể. Trước khi viết tiếp, dùng đúng source hiện tại sau bản vá này và kiểm diff của người dùng.

## Checkpoint bước 2 — Media (2026-12-02)

Base đối chiếu manifest ZIP Step1, bản vá Step2 tích lũy P0 + Step1 + quyết định. Không biết HEAD thực tế ở máy người dùng; không ghi đè thay đổi mới mà không review diff. Bước 2 đã viết V8, guarded GET/HEAD/legacy, URL share lô/mốc, guard scope/historic-public, cleanup queue/retry và Admin đọc lô. Nginx đổi log không query/Referer, proxy cache off, referrer policy. Chưa UI quản lý ảnh với Bearer/Blob.

Biên dịch main Java đạt; chưa HTTP/DB/Nginx/test tổng thể, không gửi thư hay thao tác Git. Bước tiếp theo theo ADR-0007 là hồ sơ và lịch xưởng nhiều khung/ngoại lệ ngày; số migration tiếp theo sau V8, phải kiểm số ở source hiện tại. Không đánh dấu Q-40 nghiệm thu trước khi chạy các ca quyền/cache/token/concurrency thực.

## Checkpoint bước 3 — Hồ sơ/lịch (2026-12-03)

Source gốc trước thay đổi: remote feat/thang-m1-backend ef3ea2bd1334a345fcfb308851df2d4907992871 + Step2 đã bàn giao (hash manifest). Chỉ đọc/clone repo, không commit/push/merge. Các file backend trên remote khớp Step2, Nginx remote chưa có update Step2; giữ bản đã bàn giao.

Đã viết V9 giữ id ngày nghỉ, nhiều khung tuần, ngoại lệ OPEN/CLOSED, đọc calendar trong khoảng <=366 ngày; chuẩn [mở,đóng), close24:00, giờ Việt Nam; parent row lock và read snapshot. Các API hồ sơ thêm status và ID bìa; PUT certificate; Admin GET profile. List/map/home openNow theo nhóm; BatchService summary xưởng dùng cùng quy tắc. Không tự bật nhận khách hoặc thay tọa độ/dữ liệu seed.

Kiểm tra: cú pháp Java và class JDK rule, JSON/JS/Python/ZIP; Maven blocked dependency/DNS, chưa full type-check/HTTP/DB/V9. Chưa chạy suite nghiệp vụ, không gửi SMTP. Bước tiếp là 4 Sản phẩm và tra cứu; giữ chức năng trước, test tổng thể sau. Không sửa auth/media policy khi làm bước kế nếu không có lỗi chặn cụ thể.

## Checkpoint bước 4 — Catalog/sản phẩm (2026-12-03)

Base: đối chiếu hash từng file trong STEP3_MANIFEST.json của ZIP Step3. Catalog public dùng CatalogRepository JDBC read model, ProductSearchQuery/WorkshopSearchQuery, CatalogQueryRules. Legacy list và helper pageFiltered nội bộ giữ tương thích. Product DTO bổ sung categoryId/tagIds/hidden, tiền/tag/media constraints; step id tùy chọn và reconcile entity để không làm mất FK nhật ký, xóa reference trả STEP_IN_USE. Không migration mới, V1–V9 giữ nguyên.

Chưa full build/HTTP/DB, không chạy suite tổng thể. Đã chuẩn bị Postman và lệnh Git cho người dùng; không thực hiện add/commit/push. Cần source từ gói mới và review diff của máy người dùng trước lần triển khai sau. Bước kế tiếp là 5 Lô/mốc/truy xuất/QR; cần hoàn thiện nội dung lô/partnerNote và nhánh nghiệp vụ đã audit, giữ policy private media hiện tại. Migration mới tiếp theo nếu cần là sau V9, kiểm số thật trước khi tạo.

## Checkpoint bước 5 — 2026-12-05

Khôi phục base từ remote ef3ea2bd1334a345fcfb308851df2d4907992871 và exact manifest ZIP Step4. Không lấy HEAD mới, không tự commit/push/merge. Bổ sung partnerNote/workshopFamilyHistory/round-trip flags, giữ ID mốc, validation, token clear khi đổi visibility, QR download/headers và thứ tự danh sách. Không migration; V1–V9 unchanged.

Source đã viết, parse Java/JSON/JS/Python; Maven thiếu parent4.1.2, chưa build/type-check/HTTP/DB/ZXing decode/concurrency. Lệnh Git theo file kèm gói, không chạy tự động. Dùng exact patch mới và review diff máy người dùng khi tiếp tục. Kế tiếp6 báo giá: đọc quote-state-machine, requirements và code thực; rà nhánh chuyển trạng thái/phân quyền/khóa trước khi bổ sung, không làm lại lô/OTP hoặc chạy suite rộng trước chức năng nếu không phát hiện lỗi chặn.


## Checkpoint bước 6 — 2026-12-05

Base exact patchStep5 (manifest SHA256), remote lịch sử ef3ea2b, không cập nhật HEAD mới. Bổ sung mediaIds/referenceImages và bảng quote_request_media FK riêng, guard byte RFQ+reverse mixed scope+isLinked; badge/read theo xưởng trong quote_request_reads. V10 mới, không sửa V1–V9. Giữ parent-first quote mutation; DRAFT writer advisory media trước parent, transitions không lấy advisory.

Source đã viết, parse149 Java, 83 Postman requests mới chuẩn bị. Maven parent4.1.2 absent, chưa type-check/DB/V10/HTTP/race/QR/media hồi quy. Không chạy SMTP/DB thật/Git mutation; kèm lệnh add/commit A/B. Kế tiếp7 quản trị/tin tức/trang chủ theo ADR-0007, đọc requirements/source hiện tại và giữ diff của nhóm. Full kiểm thử sau chức năng; không dùng log cũ thay kết quả mới.


## Checkpoint bước 7 (2026-12-05)

Khôi phục exact ZIP Step6 qua manifest cùng commit lịch sử ef3ea2b, không lấy HEAD mới. Bổ sung AdminNewsResponse/FeaturedResponse, ẩn/hiện/rút xuất bản, validation sự kiện, kiểm featured, query Home và slug tag. Không migration mới; V1–V10 unchanged.

Parse 151 Java sources và JSON/JS/Python; Maven thiếu parent 4.1.2, chưa full build/DB/HTTP/JPQL/media/concurrency. 67 request chưa chạy. Kèm Git commands A/B, không tự commit/push. Tiếp theo P2 đổi mật khẩu và báo cáo vi phạm còn thiếu, rồi kiểm thử tổng thể/vận hành. Đọc diff máy nhóm trước áp dụng, không dùng log cũ làm kết quả mới.

## Checkpoint P2 — Đổi mật khẩu (2026-12-08)

Base source Spring qua Step7, đối chiếu file/hashes ở manifest bàn giao; không lấy remote HEAD mới và không biết diff chưa gửi của máy nhóm. Thêm ChangePasswordRequest, route POST /api/me/change-password, AuthService transaction và AccountRepository khóa account/cập nhật hash/thu hồi session. Login dùng cùng khóa account để session từ mật khẩu cũ không thoát thu hồi. Đọc lại session sau khóa; không tin Actor đã đọc ở filter nếu token vừa bị thu hồi. Không đổi config/migration/seed hay SMTP.

151 main Java parse cú pháp đạt; Python AST/JSON/JS kiểm tĩnh. Maven offline thiếu parent POM4.1.2; chưa full type-check/build/HTTP/DB/concurrency. HTTP runner và 22 request Postman đã chuẩn bị, chưa chạy. ZIP chỉ chứa thay đổi lần này; không tích lũy lại toàn bộ patch cũ hoặc tài liệu đã dọn. Kèm Git commands cho người dùng, không thực hiện Git mutation. Kế tiếp FR-ADMIN-04 reports, sau đó kiểm thử tổng thể/vận hành; giữ diff của nhóm trước áp dụng.

## Checkpoint P2 — Reports FR-ADMIN-04 (2026-12-08)

Base Step7 + ZIP P2 Change Password đã bàn giao; không lấy remote HEAD mới. Thêm Q-41/ADR-0015, V11 content_reports, ReportService/Repository và public/admin controllers/DTO. Chỉ target public PRODUCT/BATCH/NEWS; Guest/Buyer/Artisan gửi, Admin xử lý; quota/trùng, snapshot/FK SET NULL, version và HIDE/DISMISS trong transaction với quyền hide sẵn có. Security mở đúng POST /api/reports; token sai không hạ thành guest. Không mở giao dịch, thêm bình luận hoặc endpoint xóa report.

160 main Java parse cú pháp đạt, JSON/JS/Python và hash V1–V10 kiểm tĩnh; Maven thiếu parent4.1.2, chưa full type-check/build/DB/V11/HTTP/race/rollback/quota. 50 request và runner/SQL chỉ chuẩn bị. ZIP incremental, không tích lũy tài liệu đã dọn; Git commands cho người dùng, không thực hiện mutation. Kế tiếp bước8 kiểm thử tổng thể/sửa lỗi/rà DB, rồi vận hành bước9 theo roadmap; giữ diff máy nhóm trước áp dụng.

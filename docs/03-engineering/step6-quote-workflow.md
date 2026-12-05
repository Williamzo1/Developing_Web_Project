# Bước 6 — Báo giá, ảnh tham khảo và badge

Ngày 2026-12-05. Phạm vi backend/database, tiếp nối exact ZIP bước5; base remote lịch sử ef3ea2bd1334a345fcfb308851df2d4907992871, không lấy HEAD mới hoặc tự đổi branch của nhóm. Đây là mốc đã viết source, chưa nghiệm thu build/DB/HTTP/concurrency.

## Đã có trước và phần bổ sung

State machine 7 trạng thái, @Version, khóa request cha, unique một ACCEPTED, rút/gửi lại, hủy, liên hệ và lịch sử đã có; bước1 bổ sung gate email tại create/send. Bước6 không viết lại hoặc tuyên bố vừa kiểm thử các phần đó.

| Phần | Vị trí | Thay đổi |
|---|---|---|
| Ảnh tham khảo | QuoteRequestInput/Response, QuoteRequestService.apply/response | mediaIds tối đa10, referenceImages trong detail; tạo/sửa DRAFT, null giữ links và [] gỡ |
| Lưu ảnh RFQ | V10, MediaRepository.replaceReferenceMedia/referenceImages | Bảng FK riêng quote_request_media; ảnh một RFQ, không chung public/lô/RFQ khác |
| Quyền byte ảnh | MediaService.requireRead, QuoteMatchingRepository.canReadRequest/canView | GET/HEAD canonical và legacy theo quyền RFQ, không cấp qua Admin/share token lô |
| Badge | ArtisanQuoteController, QuoteRequestService.badge/markRead, QuoteMatchingRepository | GET count và POST read idempotent; lưu theo xưởng trong quote_request_reads |
| Quyền/read | QuoteMatchingRepository, QuoteRequestService.visible/submit | Dùng chung visibility cho list/detail/media; approved phải unlocked, kiểm eligibility trước state khi submit; read snapshot REPEATABLE_READ |
| Đầu vào/liên hệ | QuoteRequestService.send | Không nhận phone toàn khoảng trắng thay cho thông tin liên hệ hợp lệ |
| Phản hồi | MediaResponseHeaders | no-store/no-referrer cho vùng RFQ/quote của Buyer và Artisan |

Lớp nằm backend/src/main/java/vn/vcraft/backend/. Không đổi endpoint báo giá cũ, status, default deadline policy, dependency hay cấu trúc package.

## Flow 1 — Buyer tạo nháp và gắn ảnh

1. Login Buyer đã xác thực email, GET /api/me. Chưa xác thực thì create/send trả403 EMAIL_NOT_VERIFIED; không tự gửi mail trong luồng báo giá.
2. Lấy /api/quote-categories và /api/quote-tags. Chọn TARGETED (một targetWorkshopId duyệt/unlocked) hoặc OPEN (targetWorkshopId=null, ít nhất một tag khi gửi).
3. Nếu có ảnh, upload JPEG/PNG mới qua POST /api/media bằng Bearer Buyer. Lấy ID từ phản hồi; ảnh chưa liên kết chỉ chủ đọc. Không dùng ảnh từng public hoặc thuộc nội dung khác làm ảnh tham khảo riêng tư.
4. POST /api/buyer/quote-requests tạo DRAFT. Có thể lưu nháp chưa đủ trường gửi, mode bắt buộc; mediaIds tùy chọn. Backend lấy buyerAccountId từ Actor.
5. GET detail lấy version. PUT /api/buyer/quote-requests/{id} gửi version hiện tại và các scalar muốn lưu. mediaIds null/không gửi giữ ảnh; [] gỡ; danh sách mới thay toàn bộ links. TagIds null theo hợp đồng cũ thành rỗng, không giống mediaIds. Sai/mất sở hữu ảnh404, ID trùng/quá10 trả400, scope conflict/từng public409 MEDIA_PRIVACY_CONFLICT.
6. POST /{id}/send body {version: requestVersion}. Cần category/title/quantity/unit/spec/desiredBy và tên liên hệ + email hoặc phone không rỗng. desiredBy >= ngày UTC hiện tại; deadline nếu có phải còn ở tương lai. TARGETED cần xưởng duyệt/unlocked; OPEN cần tag. Thành công SENT.
7. Chỉ DRAFT sửa/xóa. DELETE /{id} có JSON body version, xóa nháp và FK ảnh/read/events theo DB; không tự xóa file ảnh, chủ có thể xóa media chưa dùng qua API riêng. SENT/BIDDING dùng cancel; không chỉnh nội dung sau gửi.

Ảnh tham khảo RFQ là nội dung giao dịch, không phải thư viện ảnh public. Mỗi media_id thuộc tối đa1 RFQ, tối đa10 vị trí0..9; muốn dùng cùng nội dung ảnh ở RFQ khác hãy upload bản riêng. Buyer chủ luôn đọc được file của mình; Artisan chỉ được cấp quyền theo visibility RFQ, Admin chỉ tổng hợp không xem giao dịch. URL ảnh không có token mới, client phải gửi Bearer (frontend có thể dùng fetch/Blob sau khi tích hợp). Không coi thiếu giao diện ảnh là thiếu backend.

## Flow 2 — Artisan nhận yêu cầu và badge

GET /api/artisan/quote-requests trả PageResponse các RFQ có quyền xem: TARGETED đúng xưởng ngoài DRAFT; OPEN SENT/BIDDING trùng ít nhất1 tag sản phẩm; hoặc RFQ xưởng đã từng báo giá. Xưởng phải approved/unlocked. Giữ quy tắc matching hiện có theo tag sản phẩm, không tự thêm ràng buộc category hoặc chỉ sản phẩm public.

GET /api/artisan/quote-requests/badge trả {count}. “Mới” trong BTL được chốt triển khai là RFQ có quyền xem, SENT/BIDDING, chưa hết hạn, xưởng chưa từng báo giá và chưa đánh dấu đọc. Badge không phải tổng số RFQ hay số báo giá, không báo cho Buyer và không gửi email.

UI gọi GET detail để hiển thị rồi POST /api/artisan/quote-requests/{id}/read (204). GET không tự ghi DB. Read idempotent theo xưởng, nhiều account cùng xưởng chia sẻ trạng thái; không cần version vì không đổi nội dung/status RFQ. Không tự reset unread khi tag/quote của xưởng khác đổi. Request sau closed/expired/rút báo giá không trở thành “mới” trở lại. Dữ liệu cũ chưa có read sẽ được tính mới nếu còn thỏa điều kiện, không backfill giả đã đọc.

## Flow 3 — Gửi, sửa, rút và gửi lại báo giá

1. GET /api/artisan/quote-requests/{id}. Chưa có quote của mình thì buyerContact=null; đã có quote (kể cả WITHDRAWN/NOT_SELECTED) thì thấy contact snapshot theo hợp đồng hiện tại.
2. POST /api/artisan/quote-requests/{id}/quotes với unitPrice>0 (13 số nguyên,2 thập phân), leadTimeDays1..3650, note tùy chọn. Backend tính totalPrice=unitPrice×quantity, kiểm giới hạn NUMERIC(15,2). Không nhận tổng do client tự khai.
3. Mỗi xưởng chỉ một hàng quote/request do UNIQUE. Gửi lần đầu tạo SUBMITTED và request BIDDING. Gửi trùng khi chưa rút409 QUOTE_ALREADY_EXISTS.
4. PUT /api/artisan/quotes/{quoteId} gửi quoteVersion mới nhất để sửa, chỉ SUBMITTED và request BIDDING. Version cũ409 STALE_DATA.
5. POST /api/artisan/quotes/{quoteId}/withdraw body quoteVersion chuyển WITHDRAWN. Nếu không còn SUBMITTED thì request SENT; nếu còn thì BIDDING.
6. Muốn gửi lại POST quotes với version của chính quote WITHDRAWN, dùng lại hàng cũ; gửi lại sau deadline bị chặn. Quyền đủ điều kiện được kiểm lại.

Deadline chỉ chặn submit/resubmit khi now>=deadline. Không tự đóng status, không cấm edit/withdraw của quote đã có và không cấm Buyer accept sau hạn. Không thêm scheduler hay email.

## Flow 4 — Buyer chọn báo giá và theo dõi

Buyer GET /api/buyer/quote-requests/{id}/quotes để so sánh tất cả. Artisan qua list/detail/quoteID chỉ nhận quote của mình; không nhận giá/note/acceptedQuoteId của đối thủ. History Artisan ẩn actorAccountId của người khác, note sự kiện không chứa giá/note quote.

POST /api/buyer/quote-requests/{requestId}/quotes/{quoteId}/accept body {version: quoteVersion}, KHÔNG dùng requestVersion. Cần request BIDDING, quote cùng request và SUBMITTED. Thành công một quote ACCEPTED, các SUBMITTED khác NOT_SELECTED, request ACCEPTED +acceptedQuoteId; quote đã WITHDRAWN vẫn WITHDRAWN. Hai accept cạnh tranh phải chỉ một200, còn lại409.

Chỉ xưởng quote thắng POST /api/artisan/quote-requests/{id}/start-production với requestVersion để ACCEPTED→IN_PRODUCTION, rồi /deliver với requestVersion mới để →DELIVERED. Xưởng thua/sai xưởng404. Không nhảy bước, không hủy sau accept; sai trạng thái409 INVALID_STATE_TRANSITION. Đây là mốc thông tin, không hợp đồng/thanh toán.

Trước accept, Buyer POST /api/buyer/quote-requests/{id}/cancel dùng requestVersion (SENT/BIDDING→CANCELLED); các SUBMITTED thành NOT_SELECTED. Draft dùng DELETE, không cancel. GET /events theo vai trò để xem lịch sử, giữ quyền riêng tư.

## Transaction, khóa và version

- Mọi chuyển status vẫn qua QuoteRequestService.transition và event cùng transaction. Writer báo giá READ_COMMITTED, lockById(PESSIMISTIC_WRITE) cha trước khi đọc/sửa quote; endpoint nhận quoteId chỉ query scalar parentID trước khi lock, tránh cache quote cũ trong lúc đợi.
- V4 giữ UNIQUE(request_id,workshop_id), partial UNIQUE một ACCEPTED và composite FK accepted_quote_id thuộc request. V10 không sửa state machine/constraints này.
- Riêng create/update/delete DRAFT có ảnh: lấy media advisory transaction lock trước, rồi khóa RFQ (nếu có), sau đó ghi links. Tuyệt đối không thêm đường lấy advisory sau khi đã giữ RFQ row lock. Send/accept/cancel/submit/edit/withdraw/start/deliver/markRead không lấy media advisory, nên không có chu trình đảo khóa qua các writer hiện tại.
- RequestVersion cho update/send/cancel/delete/start/deliver; QuoteVersion cho edit/withdraw/resubmit/accept. Sau thao tác quote, requestVersion có thể đổi, Buyer phải GET lại trước cancel. Không tự retry accept khi409.
- GET detail/list/history dùng read snapshot REPEATABLE_READ, không giữ snapshot qua nhiều HTTP request. Ảnh vẫn kiểm quyền trên request đọc byte. Không hứa hủy bytes đã tải hoặc request đã được cấp quyền đang chạy.

## V10 và kiểm chứng

Bắt buộc áp V10 qua Flyway trước chạy source mới, không tạo bảng thủ công. Bảng quote_request_media có PK(request_id,media_id), UNIQUE(media_id), UNIQUE(request_id,position), CHECK position0..9, FK request CASCADE/media RESTRICT. quote_request_reads có PK(request_id,workshop_id), FK CASCADE, first_read_at defaultnow. Không sửa V1–V9, schema entity không đổi (hai bảng mới dùng JDBC).

Nếu máy đã có V10 khác trên nhánh riêng, đối chiếu trước khi áp patch; không ghi đè migration đã chạy hoặc dùng repair để che checksum. File backend/tests/sql/step6_schema_checks.sql chỉ đọc, chạy sau V10 trên DB thử. Không coi index đủ nhanh khi chưa EXPLAIN.

Postman Step6 chuẩn bị83 request: main53, lỗi/quyền14, ảnh14, race2. Cần Buyer verified và hai Artisan khác xưởng đã duyệt/unlocked, category/tag seed. Main tạo2 sản phẩm và nhiều RFQ/quote demo, không cleanup toàn bộ, không gửi email. Ca riêng cần Buyer khác/Admin/Buyer chưa verified. Folder ảnh phải chọn tệp ở upload trước khi chạy. Folder race là phương án thay accept OPEN: dừng main ở “Buyer thấy hai báo giá”, chạy race và kiểm đúng một accepted; không chạy sau main đã accept, không tiếp tục các assertion giả định A thắng nếu race chọn B.

Chưa thực chạy HTTP/DB/Flyway83requests/held-lock/concurrency/media/Nginx; xem verification/step6-quote-build.txt. Maven vẫn thiếu parentPOM4.1.2; parse cú pháp không phải build/type-check ứng dụng. Không nâng trạng thái “đã kiểm thử đạt”. Cần hồi quy ảnh/lô/QR bước2–5 sau V10 vì media guard dùng bảng mới. Tiếp theo bước7 quản trị/tin tức/trang chủ rồi test tổng thể theo ADR-0007.

ZIP tích lũy có phụ thuộc P0+bước1–6, review diff máy người dùng trước chép đúng đường dẫn. Lệnh Git ở step6-git-commands.md và STEP6_GIT_COMMANDS.md; chọn A (đã commit bước trước) hoặc B (còn tích lũy). Không tự add/commit/push.

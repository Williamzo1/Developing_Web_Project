# Backend — Chức năng, flow và vị trí mã

Nguồn: source Spring tích lũy đến bước 7, ngày dọn tài liệu 2026-12-06. Đây là hướng dẫn hiện tại thay các file M1/P0/step riêng; không phải báo cáo nghiệm thu. Chi tiết trường và endpoint: [api-contract](../02-design/api-contract.md). Schema: [data-model](../02-design/data-model.md). Phần chưa làm: [status](../04-plan/status.md).

## 1. Cách một request đi qua hệ thống

HTTP → BearerTokenFilter nhận diện Actor → SecurityConfig kiểm role theo tiền tố URL → controller bind/validate DTO → service kiểm sở hữu, trạng thái và transaction → repository JPA/JDBC → PostgreSQL → DTO phản hồi. Không trả entity trực tiếp. Tài nguyên riêng của người khác thường trả 404; thiếu phiên 401, sai vùng role 403, input sai 400, xung đột 409.

Mã nằm dưới backend/src/main/java/vn/vcraft/backend/. controller nhận HTTP; service chứa nghiệp vụ; repository chứa truy vấn; model là entity/Actor; dto là dữ liệu vào/ra. Không đổi sang JWT: source dùng token phiên lưu dưới dạng hash trong DB.

## 2. Tài khoản và OTP

Buyer POST /api/register → tài khoản chưa xác thực và phát OTP qua SMTP → POST /api/register/verify-email → login → /api/me. Resend qua /api/register/resend-otp. Buyer chưa verified không tạo/gửi RFQ được; login/đọc dữ liệu theo hợp đồng hiện có. Artisan được Admin cấp/duyệt; source hiện tại không có luồng tự đăng ký Artisan.

OTP sáu số, thời hạn 15 phút, băm kèm salt, dùng một lần. Chờ 60 giây giữa lần gửi, tối đa 5 lần phát/giờ/tài khoản, tối đa 5 lần sai/mã; có giới hạn IP. Resend vô hiệu mã trước kể cả thư mới thất bại. SMTP nằm ngoài transaction phát mã; trạng thái PENDING/SENT/FAILED được lưu. Không có outbox/retry worker tự động. Kết quả SMTP trả thành công chưa chứng minh thư tới hộp thư người nhận.

Nguồn: AuthController, AuthService, OtpService, AccountRepository, OtpRepository và V7. Đổi mật khẩu FR-AUTH-06 còn thiếu. Không đưa mã OTP/token/mật khẩu thật vào tài liệu hoặc export Postman.

## 3. Media và quyền đọc file

Người dùng đăng nhập POST /api/media (multipart files) → kiểm ảnh thật/dung lượng/số lượng → resize JPEG/PNG → nhận ID và các URL thumb/medium/large → gắn ID qua API nghiệp vụ. MediaService, ImageVariants, MediaStorage và MediaRepository đảm nhiệm xử lý.

GET/HEAD /api/media/{id}/{variant} và URL legacy /media/** đều qua guard; không dựa vào UUID hoặc static alias. Chủ ảnh đọc được ảnh mình. Public đọc khi có liên kết công khai đang hợp lệ. Ảnh lô PRIVATE cần token đúng lô còn hiệu lực; Admin đọc ảnh gắn nội dung theo quyền kiểm duyệt, nhưng không được vượt quyền ảnh RFQ. Ảnh RFQ theo quyền Buyer/Artisan ở mục 7.

Ảnh không được dùng chung giữa public và lô private, giữa các scope riêng hoặc RFQ khác. Ảnh từng public không được coi là ảnh bí mật mới; cần upload bản riêng. Thu hồi token/ẩn nội dung chặn request mới, không xóa được bản đã tải trên thiết bị. no-store/no-referrer và Nginx giữ kiểm quyền, không log query chứa token.

Gỡ liên kết không tự xóa file. Xóa media đang dùng bị chặn; cleanup queue/retry xử lý tệp cần dọn. V8 quản lý lịch sử công khai và hàng đợi; V10 thêm liên kết ảnh RFQ. Phải kiểm cả byte ảnh, không suy bảo mật từ metadata JSON.

## 4. Hồ sơ, lịch xưởng và bản đồ

Artisan login → GET /api/artisan/workshop → PUT hồ sơ → cập nhật ảnh/chứng nhận/lịch. Service lấy workshop từ Actor, kiểm ownership ảnh và cặp tọa độ. PUT scalar cần gửi đủ dữ liệu muốn giữ; coverMediaId=null gỡ bìa, mediaIds=null giữ gallery, [] gỡ gallery. acceptsVisitors không đồng nghĩa khóa giao dịch báo giá.

PUT /api/artisan/workshop/hours thay toàn bộ lịch tuần; 0=Chủ nhật, 1=Thứ hai, …, 6=Thứ bảy. Tối đa 24 khung/ngày, 168/tuần; không trùng/chồng; giờ đóng được là24:00, không có khung qua nửa đêm (tách sang hai ngày). Khoảng [mở,đóng): mở đúng đầu giờ, đóng ở cuối giờ.

PUT /api/artisan/workshop/schedule/exceptions/{yyyy-MM-dd} đặt CLOSED hoặc OPEN có giờ riêng, thay toàn bộ lịch ngày đó. GET đọc danh sách/chi tiết; DELETE bỏ ngoại lệ để dùng lại lịch tuần. API closures cũ vẫn có ID để quản lý. Các thay đổi khóa workshop parent và dùng V9, không sửa migration cũ.

openNow kiểm duyệt/khóa/nhận khách, ưu tiên ngoại lệ rồi lịch tuần, theo giờ Việt Nam; không có giờ=false. List/map/home dùng cùng quy tắc. API map trả tọa độ và bộ lọc, Leaflet là phần frontend được giữ riêng. Không thêm đặt lịch tham quan hoặc ngày lễ lặp.

Nguồn: WorkshopService, WorkshopHourRepository, WorkshopScheduleRules, WorkshopRepository.

## 5. Sản phẩm và tra cứu

Artisan chọn category/tag, upload ảnh → POST /api/artisan/products → GET detail quản lý → PUT sửa → DELETE để ẩn. Giá thật chỉ trả qua luồng owner đã kiểm quyền; route public luôn tuân priceVisible dù có token chủ. Detail có categoryId/tagIds/hidden để sửa lại đầy đủ.

GET /api/products/page nhận q, workshopId, categoryId, tagSlug, sort/direction/page/size. Các filter kết hợp AND. q là chuỗi con không phân biệt hoa thường theo PostgreSQL, có phân biệt dấu; %, _ được tìm như ký tự. sort=id|name|createdAt|price, có whitelist; giá ẩn là NULL khi sort, không suy ra giá từ thứ tự. Page bắt đầu0, size1..50. GET /api/products vẫn là mảng legacy. Xưởng cũng có tìm tên/sort qua /api/workshops.

PUT /api/artisan/products/{id}/steps là danh sách đầy đủ. Gửi id để giữ danh tính khi sửa/đổi thứ tự; mục mới không id. Mục bị bỏ bị xóa, nhưng còn mốc lô tham chiếu thì409 STEP_IN_USE. Đổi vị trí qua hai pha giữ UNIQUE/CHECK của V5. Payload cũ hoàn toàn không id ghép theo vị trí, không dùng để đổi thứ tự đúng danh tính. Tên công đoạn không phải snapshot lịch sử bất biến.

Nguồn: ProductService, CatalogRepository, CatalogQueryRules, ProcessStepRepository. Giá nếu có >0, tối đa13 số nguyên/2 số lẻ; tối đa20 tag/10 ảnh.

## 6. Lô, nhật ký, truy xuất và QR

Artisan chọn sản phẩm của xưởng → POST /api/artisan/batches → thêm mốc qua PUT /{id}/milestones → công khai hoặc chia sẻ riêng → tải QR. code là mã nội bộ do hộ nhập, publicCode là mã truy xuất tự sinh/UNIQUE.

Detail trả partnerNote, workshopFamilyHistory, productId/priceVisible/hidden. partnerNote là ghi chú các hộ tham gia được chia sẻ trên landing, không phải ghi chú nội bộ bí mật. PUT scalar vẫn thay thế; riêng visibility/priceVisible thiếu hoặc null giữ giá trị đang lưu từ bản sửa 13/12/2026. Chỉ lựa chọn tường minh mới đổi hai cờ; share token giữ khi visibility không đổi. POST thiếu hai cờ vẫn PUBLIC/true theo hợp đồng cũ, UI gửi rõ PRIVATE/ẩn giá khi tạo. mediaIds null giữ, [] gỡ.

Mốc tối đa100, có ngày và processStepId tùy chọn phải thuộc sản phẩm của lô. Gửi id giữ PK/createdAt; mediaIds null giữ ảnh, [] gỡ. Mục bị bỏ bị xóa. Không id vẫn tạo bộ mốc mới như payload cũ. Timeline sắp ngày rồi id; không có version/ETag cho hai PUT mốc nối tiếp. Có mốc thì chặn đổi productId.

Public GET /api/batches và /{publicCode} chỉ hợp lệ khi công khai/chưa ẩn/xưởng đủ điều kiện. Landing gồm thông tin lô, câu chuyện xưởng, quy trình, nhật ký và ảnh; giá theo cờ public. Trang lô độc lập với cờ ẩn sản phẩm theo source hiện tại.

PRIVATE: POST /api/artisan/batches/{id}/share-token → shareUrl → QR owner mã hóa URL đó → người nhận dùng token đúng → DELETE share-token thu hồi. Sinh lại thay token; đổi PUBLIC/PRIVATE xóa token để link cũ không sống lại. Token lưu plaintext trong bảng lô, không có hạn mặc định; không tự thêm expiry ngoài source. Public qr.png của private luôn404; owner QR thiếu token409, lô ẩn404. PNG300×300 dùng app.frontend-url/batches/{code}; local URL không đủ để nghiệm thu quét QR trên VPS.

Nguồn: BatchService, BatchRepository, BatchMilestoneRepository, ZXing; V5/V8.

## 7. RFQ và báo giá

Buyer verified tạo DRAFT, gắn ảnh tham khảo nếu cần → gửi TARGETED hoặc OPEN theo tag → Artisan đủ điều kiện báo giá → Buyer chọn một → xưởng thắng cập nhật sản xuất và đã giao. Các trạng thái và bảng chuyển đầy đủ ở [quote-state-machine](../02-design/quote-state-machine.md).

Ảnh tham khảo: upload mới bởi Buyer, mediaIds tối đa10; null giữ, [] gỡ khi sửa DRAFT. Mỗi ảnh một RFQ, không dùng lại ảnh từng public/scope khác. Detail trả referenceImages; GET/HEAD file cần Bearer theo quyền RFQ. Guest, Admin và token lô không cấp quyền xem giao dịch. V10 dùng bảng FK riêng quote_request_media; xóa DRAFT cascade link, không tự xóa bytes.

Artisan GET /api/artisan/quote-requests/badge nhận số yêu cầu chưa đọc/còn hạn/SENT-BIDDING/có quyền/chưa từng báo giá. POST /{id}/read đánh dấu idempotent theo xưởng, không đổi requestVersion. GET không tự ghi. V10 quote_request_reads; không email thông báo.

Mỗi xưởng một quote/request. Gửi → SUBMITTED; sửa/rút dùng quoteVersion, rút cuối cùng đưa request về SENT; gửi lại reuse WITHDRAWN nếu còn hạn. Deadline chỉ chặn submit/resubmit, không cấm edit/withdraw/accept quote đã có và không scheduler tự đóng.

Buyer thấy mọi quote của mình, Artisan chỉ thấy quote của chính xưởng ở mọi endpoint; history ẩn actor ID người khác, acceptedQuoteId của đối thủ không được lộ. Buyer contact chỉ cho Artisan sau khi có quote của chính mình. Admin chỉ tổng hợp, không thao tác giao dịch.

Accept dùng **quoteVersion**, không requestVersion. Cần BIDDING và SUBMITTED cùng request. Một quote ACCEPTED, các SUBMITTED khác NOT_SELECTED. Chỉ xưởng thắng dùng **requestVersion** cho ACCEPTED→IN_PRODUCTION→DELIVERED. Buyer hủy trước accept (SENT/BIDDING→CANCELLED), nháp dùng DELETE. Không có thanh toán/hợp đồng.

Mọi chuyển trạng thái qua QuoteRequestService.transition, transaction READ_COMMITTED, khóa RFQ parent trước quote. V4 có @Version, UNIQUE một quote/xưởng/request, partial UNIQUE một ACCEPTED, composite FK. Riêng create/update/delete DRAFT có media lấy advisory media trước parent; transition không lấy advisory sau parent. Chưa chạy chứng minh đồng thời trên bản mới.

## 8. Admin, tin tức và trang chủ

Admin có cấp/duyệt/khóa xưởng, tag CRUD, thống kê tổng, hậu kiểm ẩn sản phẩm/lô; không thay quyền Buyer/Artisan. Slug tag dạng [a-z0-9]+(?:-[a-z0-9]+)* để khớp tìm kiếm. Tag đang được FK tham chiếu không xóa được.

Tin: tạo nháp → PUT publish=true để đăng → POST /api/admin/news/{id}/hide hoặc unhide. Hiện lại không tự đăng nháp. PUT publish=false rút về nháp; hidden độc lập. Gửi rõ publish và coverMediaId, null gỡ bìa. Admin detail/list có hidden/updatedAt/coverMediaId, public NewsResponse giữ nguyên. DELETE vẫn xóa vật lý, không dùng để ẩn. EVENT cần thời gian bắt đầu và nơi; end nếu có không trước start. Tin tương lai/nháp/ẩn không public.

GET /api/admin/featured đọc ID có cờ, PUT thay cả3 nhóm, null/[] là không chọn. Tối đa3xưởng/6sản phẩm/8lô theo quyết định cài đặt Home; ID dương/không trùng/phải đủ điều kiện public. Kiểm trước reset, lỗi giữ cấu hình cũ. GET rawAdmin có thể còn ID đãẩn sau khi chọn; Home luôn lọc lại.

Home tối đa3/6/3 và5tin mới có bìa (body null). Workshop query lọc featured trước LIMIT, không lọc sau50 như trước. Thứ tự ID tăng, không custom rank. Giá private/hidden vẫn null. Form Admin chưa có version/ETag, sửa text nối tiếp vẫn last writer wins.

## 9. Tiếp tục công việc

Đổi mật khẩu FR-AUTH-06 và báo cáo vi phạm FR-ADMIN-04 còn thiếu. Sau chức năng: full build → Flyway trên DB thử → HTTP/quyền ảnh/đồng thời → sửa lỗi → SMTP/CI/VPS/backup-restore. [testing.md](testing.md) là danh sách cần chạy, [verification.md](verification.md) là bằng chứng và giới hạn. Không đưa code mẫu cũ trở lại source hoặc đánh dấu test đạt chỉ vì có collection.

## URL ảnh bìa sau bản sửa 13/12/2026

GET hồ sơ xưởng/list/map trả bìa theo ID /api/media/{id}/{variant}; controller kiểm quyền trước khi storage định tuyến local/Cloudinary. Response không chứa đường dẫn lưu trữ nhà cung cấp. Không dùng URL /media/cloudinary/... vì không khớp legacy route. Không cần upload lại ảnh hoặc migration: bìa đang có được đọc qua ID media đã lưu. Chọn provider vẫn do cấu hình server, không có nút/Postman tự chuyển storage.

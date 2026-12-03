# Hợp đồng API

Cập nhật 2026-11-24: đã triển khai phạm vi THẮNG — M1 Backend, bước 1–10 trong `vcraft-action-plan.md`.
Controller và DTO trong `backend/src/main/java/vn/vcraft/backend/` là hợp đồng chi tiết của từng trường.
Luồng báo giá hiện có giữ nguyên, xem `../03-engineering/quote-backend.md`.

## Quy ước

- JSON UTF-8, tên trường camelCase. Token: `Authorization: Bearer <token>`.
- `PageQuery`: page từ 0 đến 100000, size từ 1 đến 50, mặc định page=0 và size=12.
- `PageResponse`: `{items,page,size,totalElements,totalPages,first,last}`.
- Public referencePrice trả null khi priceVisible=false; API quản lý owner trả giá đã lưu sau kiểm sở hữu.
- `MediaResponse`: `{id,thumbUrl,mediumUrl,largeUrl,width,height}`.
- Không truyền id xưởng sở hữu trong input sản phẩm/lô. Backend lấy xưởng từ Actor.
- Tài nguyên riêng tư của người khác trả 404. Sai vai trò trả 403, thiếu/sai/hết hạn token trả 401.
- Hộ chưa duyệt hoặc bị khóa không đăng nhập được. Khóa hộ thu hồi mọi phiên và ẩn nội dung công khai của hộ.
- Lỗi giữ dạng `{timestamp,status,code,message,path,fieldErrors}`. DTO/query/list sai trả 400, trùng dữ liệu 409, quá dung lượng 413, sai MIME 415. Lỗi 500 không trả chi tiết nội bộ.

## API công khai

| Method | Path | Input / response |
|---|---|---|
| GET | `/api/health`, `/api/health/db` | Trạng thái dịch vụ / kết nối DB |
| POST | `/api/login` | LoginRequest → LoginResponse `{token,role}` |
| POST | `/api/register` | RegisterRequest `{username,password,displayName,email,phone}` → 201 RegisterResponse |
| POST | `/api/register/verify-email` | VerifyEmailRequest `{username,otp}` → 200 không body |
| POST | `/api/register/resend-otp` | ResendOtpRequest `{username}` → 200 OtpDeliveryResponse; SMTP lỗi → 503 OTP_DELIVERY_FAILED |
| GET | `/api/home` | HomeResponse: tối đa 3 xưởng, 6 sản phẩm, 3 lô nổi bật và 5 tin mới |
| GET | `/api/quote-categories`, `/api/quote-tags` | Danh sách phân loại và tag hiện có |
| GET | `/api/workshops?page=&size=` | PageResponse<WorkshopSummaryResponse> |
| GET | `/api/workshops/map` | Mảng MapPinResponse, chỉ hộ công khai có tọa độ |
| GET | `/api/workshops/{slug}` | WorkshopDetailResponse, kèm sản phẩm/lô công khai (trang đầu) |
| GET | `/api/products` | Mảng ProductResponse cũ, chỉ nội dung công khai |
| GET | `/api/products/page?workshopId=&categoryId=&tagSlug=&page=&size=` | PageResponse<ProductSummaryResponse> |
| GET | `/api/products/{idOrSlug}` | ProductDetailResponse, chấp nhận cả id số và slug |
| GET | `/api/products/{slug}/steps` | Mảng StepResponse |
| GET | `/api/batches?productId=&workshopId=&kind=&page=&size=` | PageResponse<BatchSummaryResponse> |
| GET | `/api/batches/{publicCode}?token=` | BatchDetailResponse. Lô PRIVATE cần token đang có hiệu lực, sai/thu hồi trả 404 |
| GET | `/api/batches/{publicCode}/qr.png` | PNG của lô PUBLIC, lô PRIVATE/ẩn/bị khóa trả 404 |
| GET | `/api/news?kind=&page=&size=` | PageResponse<NewsResponse>, chỉ tin đã xuất bản |
| GET | `/api/news/{slug}` | NewsResponse đã xuất bản |
| GET/HEAD | `/media/{year}/{month}/{filename}` | URL cũ, qua controller kiểm quyền; không phải static public |

`ProductSummaryResponse` và `ProductDetailResponse` có thêm alias `workshop`, `category`, `imageUrl`
để frontend cũ tiếp tục hiển thị được. `/api/products/page` giữ metadata phân trang và bổ sung dữ liệu mới.
Slug không tồn tại trả 404 PRODUCT_NOT_FOUND, thay cho lỗi parse id 400 trước đây.
`kind` của lô: IN_STOCK hoặc MADE_TO_ORDER. `visibility`: PUBLIC hoặc PRIVATE.
`kind` của tin: MATERIAL_PRICE, POWER_CUT, POLICY, EVENT hoặc OTHER.

## API có xác thực

| Quyền | Method | Path | Input / response |
|---|---|---|---|
| Đăng nhập | GET | `/api/me` | Actor `{id,role,workshop}` |
| Đăng nhập | POST | `/api/logout` | 204, thu hồi token |
| BUYER | GET | `/api/buyer/me` | Actor của Buyer |
| Đăng nhập | POST | `/api/media` | Multipart `files` (nhiều tệp), tối đa 10 tệp × 5 MB → 201 mảng MediaResponse |
| Chủ ảnh | DELETE | `/api/media/{id}` | 204, ảnh còn liên kết/được chọn làm bìa trả 409 |
| ARTISAN | GET, PUT | `/api/artisan/workshop` | GET hồ sơ mình, PUT WorkshopProfileInput → WorkshopDetailResponse |
| ARTISAN | PATCH | `/api/artisan/workshops/{id}` | WorkshopUpdateRequest `{name}` → WorkshopResponse cũ |
| ARTISAN | PATCH | `/api/artisan/workshops/{id}/contact` | WorkshopContactInput → ContactResponse |
| ARTISAN | PUT | `/api/artisan/workshop/hours` | Mảng WorkshopHourInput → 204, thay toàn bộ lịch |
| ARTISAN | POST | `/api/artisan/workshop/closures` | WorkshopClosureInput → 201 |
| ARTISAN | DELETE | `/api/artisan/workshop/closures/{id}` | 204 |
| ARTISAN | GET, POST | `/api/artisan/workshop/certificates` | GET mảng CertificateResponse, POST CertificateInput → 201 |
| ARTISAN | DELETE | `/api/artisan/workshop/certificates/{id}` | 204 |
| ARTISAN | GET, POST | `/api/artisan/products` | GET mảng ProductSummaryResponse, POST ProductCreateInput → 201 ProductDetailResponse |
| ARTISAN | GET, PUT, DELETE | `/api/artisan/products/{id}` | GET chi tiết, PUT ProductUpdateInput, DELETE ẩn → 204 |
| ARTISAN | PUT | `/api/artisan/products/{id}/steps` | Mảng StepInput thay toàn bộ công đoạn → 204 |
| ARTISAN | PUT | `/api/artisan/products/{id}/tags` | Mảng id tag → 204 |
| ARTISAN | GET, POST | `/api/artisan/batches` | GET mảng BatchSummaryResponse, POST BatchCreateInput → 201 BatchDetailResponse |
| ARTISAN | GET, PUT | `/api/artisan/batches/{id}` | GET chi tiết, PUT BatchUpdateInput |
| ARTISAN | PUT | `/api/artisan/batches/{id}/milestones` | Mảng MilestoneInput → 204, công đoạn phải thuộc sản phẩm của lô |
| ARTISAN | POST, DELETE | `/api/artisan/batches/{id}/share-token` | POST `{shareUrl}`, DELETE thu hồi → 204 |
| ARTISAN | GET | `/api/artisan/batches/{id}/qr.png` | PNG, lô PRIVATE cần tạo share-token trước (chưa có → 409) |
| ADMIN | GET, POST | `/api/admin/workshops` | GET mảng WorkshopResponse, POST NewArtisanRequest → 201 |
| ADMIN | POST | `/api/admin/workshops/{id}/approve` | WorkshopResponse |
| ADMIN | POST | `/api/admin/workshops/{id}/lock` | LockInput `{reason}` → 204 |
| ADMIN | POST | `/api/admin/workshops/{id}/unlock` | 204 |
| ADMIN | GET | `/api/admin/stats` | AdminStatsResponse, đếm dữ liệu thật |
| ADMIN | GET, POST | `/api/admin/tags` | GET mảng TagResponse, POST TagInput → 201 |
| ADMIN | PUT, DELETE | `/api/admin/tags/{id}` | PUT TagInput → TagResponse, DELETE → 204 (tag đang được tham chiếu có thể trả 409) |
| ADMIN | POST | `/api/admin/products/{id}/hide`, `/api/admin/batches/{id}/hide` | 204 |
| ADMIN | PUT | `/api/admin/featured` | FeaturedInput `{workshopIds,productIds,batchIds}` → 204, thay toàn bộ lựa chọn |
| ADMIN | GET, POST | `/api/admin/news` | GET PageResponse<NewsResponse>, POST NewsCreateInput → 201 |
| ADMIN | PUT, DELETE | `/api/admin/news/{id}` | PUT NewsCreateInput → NewsResponse, DELETE → 204 |

Giờ dùng HH:mm, thứ 0=CN đến 6=T7. Giờ mở phải trước giờ đóng, mỗi thứ một khung giờ.
`openNow` tính theo Asia/Ho_Chi_Minh, null khi chưa có lịch cho ngày hiện tại. Ngày nghỉ riêng trả false.
`mediaIds` là danh sách có thứ tự, ảnh phải thuộc tài khoản đang thao tác. PUT các input tạo/sửa
sản phẩm và lô là thay thế các trường dữ liệu, không phải PATCH từng trường.

QR/shareUrl dẫn tới `${app.frontend-url}/batches/{publicCode}` và thêm `?token=` cho lô riêng.
Frontend landing page thuộc M2, chưa được xây trong lần cập nhật này.

## Giới hạn và phần sau M1 bước 10

Q-29, Q-38, Q-39 đã chốt ngày 2026-11-30 tại ADR-0005. Mô tả hiện trạng mã trước khi bổ sung: lịch theo tuần/ngày nghỉ,
Admin quản lý tag song song phân loại, OTP email và kiểm định dạng SĐT. Chưa có OTP SMS.
Upload chỉ nhận JPEG/PNG theo nội dung, không nhận WebP. Bộ xử lý ImageVariants xuất ba biến thể JPEG
320/800/1600 px theo cạnh dài, không phóng to, xoay EXIF, bỏ metadata và đưa nền trong suốt về trắng.
Upload trả URL tương đối /media/..., width/height là kích thước biến thể lớn.
Ảnh gốc tối đa 30 megapixel. Từ bước 2, URL ảnh canonical /api/media/{id}/{variant} và URL /media cũ đều kiểm quyền, Cache-Control private, no-store; không còn immutable.
Một tệp không hợp lệ làm hủy cả request; lỗi ghi đĩa/DB dọn các tệp đã tạo.
Ảnh đang gắn thực thể/bìa xưởng không được xóa (409). Bước 1 ngày 02/12 đã bổ sung trạng thái SMTP: register 201 kèm SENT/FAILED; resend thành công 200 có body, SMTP lỗi 503 OTP_DELIVERY_FAILED. SENT chỉ là SMTP nhận thư. Không log mã OTP.

Tìm kiếm theo tên, sắp xếp tùy chọn, route `/api/categories`, `/api/tags`, báo cáo vi phạm,
đổi mật khẩu và giao diện M2/M3 nằm ngoài phạm vi lần này.
Postman: thư mục `M1 steps 1–10` trong collection hiện có. Kiểm thử: `m1.py`, `m1_extension.py`, `quotes.py`.

## Đối chiếu hành vi ZIP (4) ngày 30/11/2026

- `POST /api/register/verify-email`: **200 không body**, theo AuthController hiện tại. OTP là chuỗi đúng 6 chữ số; sai định dạng → 400 VALIDATION_FAILED; sai/hết hạn/đã dùng → 400 INVALID_OTP; lần sai thứ 5 hoặc mã đã khóa → 429 OTP_ATTEMPTS_EXCEEDED; tài khoản đã verify → 400 ALREADY_VERIFIED.
- RegisterResponse: `{id,username,displayName,email,emailVerified,message,emailDeliveryStatus,retryAfterSeconds}`. Không trả OTP. MAIL_USERNAME/MAIL_PASSWORD là tài khoản SMTP gửi, không phải email người đăng ký. Không ghi giá trị thật vào tài liệu.
- Login cho Buyer chưa verify; create/send RFQ đã gate email tại service, trả 403 EMAIL_NOT_VERIFIED, gồm draft cũ.
- Thiếu sót giá quản lý ở ZIP (4) đã được sửa trong bản vá P0, xem hợp đồng giá bên dưới.
- POST closures trả 201 không body; chưa có GET closures. Certificates POST trả dữ liệu nhưng chưa có PUT certificate.
- `GET /api/workshops` chưa tìm tên, openNow luôn null ở list; map/detail tính theo lịch. Map không tự kết hợp acceptsVisitors.
- DELETE `/api/admin/news/{id}` xóa vật lý và gỡ media_links. PUT publish=false không unpublish bài đã xuất bản; chưa có hide/unhide.
- BatchDetailResponse chưa trả partnerNote; workshop summary ở landing chưa trả familyHistory. Share token lưu nguyên văn, không tự hết hạn; tạo token mới thay mã cũ.
- `/media/**` GET/HEAD công khai với mọi người có URL, không áp token của lô. Admin không có đường đọc riêng toàn bộ lô PRIVATE không cần token.
- Nghiệp vụ ảnh tham khảo RFQ chưa có trong QuoteRequestInput hoặc CHECK entity_type; không suy từ Buyer upload được thành gắn được ảnh vào RFQ.

### API yêu cầu và báo giá hiện có

Tất cả `/api/buyer/**` chỉ BUYER; `/api/artisan/**` chỉ ARTISAN. Service còn kiểm chủ sở hữu/quyền thấy, sai chủ trả 404. Quy tắc payload chi tiết xem `QuoteRequestInput`, `QuoteInput`, `VersionInput`; không trả entity trực tiếp.

| Vai trò | Method và path | Body và response |
|---|---|---|
| BUYER | POST `/api/buyer/quote-requests` | QuoteRequestInput → 201 QuoteRequestResponse DRAFT |
| BUYER | GET `/api/buyer/quote-requests` | page/size → PageResponse<QuoteRequestSummary> |
| BUYER | GET `/api/buyer/quote-requests/{id}` | QuoteRequestResponse của mình |
| BUYER | PUT `/api/buyer/quote-requests/{id}` | QuoteRequestInput có request version, chỉ DRAFT → 200 |
| BUYER | DELETE `/api/buyer/quote-requests/{id}` | Body `{version}` của request, chỉ DRAFT → 204 |
| BUYER | POST `/api/buyer/quote-requests/{id}/send` | `{version}` request, đủ dữ liệu → 200 SENT |
| BUYER | POST `/api/buyer/quote-requests/{id}/cancel` | `{version}` request, SENT/BIDDING → 200 CANCELLED |
| BUYER | GET `/api/buyer/quote-requests/{id}/quotes` | List<QuoteResponse> mọi quote của request mình |
| BUYER | GET `/api/buyer/quote-requests/{id}/events` | List<QuoteEventResponse> |
| BUYER | POST `/api/buyer/quote-requests/{id}/quotes/{quoteId}/accept` | `{version}` của **quote**, không phải request → 200 ACCEPTED |
| ARTISAN | GET `/api/artisan/quote-requests` | PageResponse<QuoteRequestSummary> inbox đủ quyền thấy |
| ARTISAN | GET `/api/artisan/quote-requests/{id}` | Detail, chỉ quote của xưởng mình |
| ARTISAN | GET `/api/artisan/quote-requests/{id}/quotes` | Chỉ quote của mình |
| ARTISAN | GET `/api/artisan/quote-requests/{id}/events` | Lịch sử, actor người khác bị ẩn |
| ARTISAN | POST `/api/artisan/quote-requests/{id}/quotes` | `{unitPrice,leadTimeDays,note,version?}` → 201; resubmit WITHDRAWN cần quote version |
| ARTISAN | GET `/api/artisan/quotes/{id}` | QuoteResponse của mình |
| ARTISAN | PUT `/api/artisan/quotes/{id}` | QuoteInput có quote version → 200 |
| ARTISAN | POST `/api/artisan/quotes/{id}/withdraw` | `{version}` quote → 200 WITHDRAWN |
| ARTISAN | POST `/api/artisan/quote-requests/{id}/start-production` | `{version}` request, chỉ xưởng thắng → 200 IN_PRODUCTION |
| ARTISAN | POST `/api/artisan/quote-requests/{id}/deliver` | `{version}` request, chỉ xưởng thắng → 200 DELIVERED |

QuoteRequestInput có mode bắt buộc; các trường categoryId/title/quantity/unit/spec/desiredBy/contact/tagIds cho phép thiếu khi DRAFT và được kiểm đầy đủ khi send. OPEN cần tag; TARGETED cần một xưởng được duyệt. Không có mediaIds.
QuoteInput đơn giá >0, leadTimeDays 1..3650; backend tính totalPrice. Version cũ → 409 STALE_DATA; trạng thái sai → 409 INVALID_STATE_TRANSITION; deadline → 409 BIDDING_CLOSED; quote trùng → 409 QUOTE_ALREADY_EXISTS. Lỗi khóa DB được ApiErrors ánh xạ 409 CONCURRENT_UPDATE.
Deadline chỉ chặn quote mới/gửi lại; sửa/rút quote đang có và accept sau hạn vẫn được nếu trạng thái hợp lệ. Không có scheduler tự đóng.

Inventory: 88 mapping HTTP trong 18 controller; /media GET/HEAD là resource handler, không nằm trong số 88. Mức kiểm chứng: đối chiếu mã, chưa chạy HTTP ở phiên này.

## Hợp đồng giá sau bản vá P0

Áp dụng FR-PROD-01 và phần giá FR-BATCH-01; không thêm field/endpoint/migration.

| Ngữ cảnh | referencePrice khi priceVisible=false |
|---|---|
| GET danh sách/chi tiết /api/artisan/products của chủ xưởng | Giá đã lưu |
| POST/PUT /api/artisan/products hợp lệ của chủ xưởng | Giá đã lưu trong response |
| GET danh sách/chi tiết /api/artisan/batches của chủ xưởng | Giá đã lưu |
| POST/PUT /api/artisan/batches hợp lệ của chủ xưởng | Giá đã lưu trong response |
| /api/products/page, /api/products/{idOrSlug}, /api/batches, /api/batches/{publicCode} | null |
| API legacy /api/products | Giữ DTO cũ, không thêm trường giá |
| Landing PRIVATE với token đúng | null; quyền đọc lô không nâng quyền xem giá |
| API công khai gọi kèm token của chủ xưởng | Vẫn null |
| Sản phẩm/lô nhúng theo kiểu public trong response khác, kể cả quản lý | Tiếp tục theo priceVisible, không lan quyền từ đối tượng cha |

Giá DB vốn null thì owner cũng nhận null; không tạo giá giả. priceVisible không bị đổi bởi thao tác đọc. ownerView chỉ là tham số mapper private, không nhận từ request/query. Sai chủ vẫn 404, sai vai trò/thiếu token do SecurityConfig xử lý như cũ. Không dùng null của giá trong API quản lý để suy ra giá có đang public không. Product detail có priceVisible, các field khác chưa mở rộng trong bản vá.
Postman hồi quy: postman/vCraft-P0-owner-price.postman_collection.json và environment cùng tên.

## Mục tiêu thiết kế đã chốt, chưa phải hợp đồng/schema đang có

Xem [ADR-0005](../decisions/0005-chot-pham-vi-backend-m2.md): OTP email thật, chặn Buyer chưa verified ở create/send RFQ; lịch nhiều khung theo thứ và ngoại lệ theo ngày; Admin CRUD tag; VPS/local MediaStorage, ZXing và Thumbnailator. Bản này không bổ sung endpoint, field hoặc migration. Thiết kế và triển khai phải cập nhật đồng thời contract/schema/test trước khi đánh dấu hoàn thành.

## Quyết định bổ sung ADR-0006 (2026-12-02)

Giữ token ngẫu nhiên lưu băm trong DB. Bảo vệ cả byte ảnh private, thumbnail và ảnh mốc bằng quyền chủ/share token còn hiệu lực; không để đường tĩnh công khai hoặc cache bypass. Không dùng chung media ID giữa dữ liệu public và lô private. Xem [ADR-0006](../decisions/0006-chot-cac-quyet-dinh-con-lai.md). Đây là mục tiêu cần triển khai; endpoint/DTO/schema hiện có không thay đổi trong bản tài liệu này. Nếu cần đổi DB, chỉ thêm migration mới sau khi đối chiếu nguồn thực tế.

## Bước 1 — Tài khoản/OTP, mã ngày 2026-12-02

Đã triển khai, chờ HTTP/DB/SMTP kiểm chứng. Path và request JSON cũ giữ nguyên.

| API | Hành vi bổ sung |
|---|---|
| POST /api/register | 201 giữ tài khoản cả khi SMTP lỗi; thêm emailDeliveryStatus=SENT/FAILED, retryAfterSeconds=60. Email trim/lowercase, duy nhất không phân biệt hoa/thường. |
| POST /api/register/resend-otp | 200 `{emailDeliveryStatus:"SENT",retryAfterSeconds:60,message}`; SMTP lỗi 503 ApiErrorResponse code OTP_DELIVERY_FAILED; không phải đăng ký lại. |
| POST /api/register/verify-email | 200 không body; verify và cập nhật email_verified_at cùng transaction. Đã verify trả 400 ALREADY_VERIFIED. |
| GET /api/me | Giữ id/role/workshop; thêm username/displayName/email/phone/emailVerified. Không có password/hash/session token. |
| POST /api/buyer/quote-requests | Chưa verify: 403 EMAIL_NOT_VERIFIED trước tạo draft. |
| POST /api/buyer/quote-requests/{id}/send | Sai chủ vẫn 404; đúng chủ chưa verify: 403 EMAIL_NOT_VERIFIED, kể cả draft cũ. Các điều kiện send/version khác giữ nguyên. |

- Cooldown 60 giây, tối đa 5 lần phát mã/giờ/tài khoản, gồm lần SMTP lỗi; code OTP_COOLDOWN/OTP_SEND_LIMITED, HTTP 429.
- Tối đa 5 lần sai/mã; lần thứ 5 vô hiệu mã, HTTP 429 OTP_ATTEMPTS_EXCEEDED. Format sai trả 400 VALIDATION_FAILED trước service, không trừ số lần đoán mã hợp lệ.
- IP cùng cửa sổ trượt 1 giờ: tối đa 20 lần gọi register/resend và 100 lần verify đến service; 429 OTP_IP_RATE_LIMITED. Gộp register/resend, đếm cả username không tồn tại/đã tồn tại; dữ liệu chỉ lưu băm IP. Không tin X-Forwarded-For trực tiếp.
- PENDING chưa gửi xong: 409 OTP_NOT_READY. SENT chỉ sau SMTP nhận, không bảo đảm Inbox. FAILED không verify được. Mã mới vô hiệu mã cũ và không trùng mã ngay trước đó.
- Phone bỏ dấu cách/chấm/ngoặc/gạch ngang, nhận số di động Việt Nam dạng 0xxxxxxxxx hoặc +84xxxxxxxxx và số cố định 0 2 + 9 chữ số (hoặc +84 thay 0). Chỉ kiểm định dạng, không xác minh sở hữu.
- Vai trò đăng ký luôn BUYER. OTP public chỉ áp dụng Buyer; không dùng xác thực email để vượt quyền Artisan/Admin. Không thay login token hoặc quyền xưởng approved/unlocked đang có.

## Bước 2 — Media và ảnh riêng tư (2026-12-02)

Đã triển khai mã, chờ kiểm thử tổng thể. Upload/delete giữ path và shape DTO; URL trong MediaResponse chuyển sang canonical theo id.

| Method | API | Quyền và kết quả |
|---|---|---|
| GET/HEAD | /api/media/{id}/{variant} | variant=thumb/medium/large; 200 JPEG khi có quyền, còn lại 404; lỗi storage đọc 503 MEDIA_STORAGE_UNAVAILABLE. |
| GET/HEAD | /media/{year}/{month}/{filename} | Tương thích URL cũ; tra đúng media và cùng quyền như canonical, không trả file trực tiếp. |
| POST | /api/media | Tài khoản đăng nhập, gồm Buyer để chuẩn bị ảnh RFQ; ảnh rời chỉ chủ đọc được. Giữ 201 list MediaResponse. |
| DELETE | /api/media/{id} | Chỉ chủ; sai chủ 404; đang được gắn hoặc làm bìa: 409 DATA_CONFLICT; thành công 204, file dọn sau commit. |
| POST | /api/admin/media/cleanup | ADMIN; thử lại tối đa 100 key của hàng đợi; 200 `{attempted:n}` là số thử, không phải số thành công. |
| GET | /api/admin/batches/{id} | ADMIN đọc để kiểm duyệt, gồm PRIVATE/hidden; không có quyền ghi/giao dịch mới; giữ quy tắc che giá của public DTO. |

Ảnh đọc theo một trong các quyền: chủ ảnh; ADMIN với ảnh đã gắn entity hợp lệ; public có liên kết đang hiển thị; hoặc share token đúng lô PRIVATE còn hiệu lực. Ảnh chưa gắn chỉ chủ đọc, ADMIN khác không tự có quyền xem ảnh rời. Mixed legacy public/private hoặc nhiều lô private dùng chung một ảnh: chặn khách/share, chủ/Admin còn quyền xử lý.

Share URL ảnh: `/api/media/{id}/thumb?batch={publicCode}&token={shareToken}`. Landing PRIVATE sau khi kiểm token tự bổ sung query vào ảnh lô và ảnh mốc; không cấp token cho ảnh sản phẩm/công đoạn/xưởng lồng nhau. Token kiểm DB mỗi request; thu hồi/rotate chặn request tiếp theo dùng token cũ. GET và HEAD cùng quyền, không có ETag/304 bypass. Biến thể nào cũng no-store/no-referrer/nosniff, kể cả public để hỗ trợ thay đổi quyền.

409 MEDIA_PRIVACY_CONFLICT khi gắn chung ảnh giữa public và private, giữa hai lô private, hoặc gắn ảnh từng public vào private. Mọi link write/đổi visibility/xóa media/bìa dùng một advisory transaction lock PostgreSQL dùng chung nhiều instance. Đây là đánh đổi đơn giản ở quy mô BTL, chưa đo hiệu năng. Dùng upload mới cho ảnh riêng; PUBLIC→PRIVATE còn giữ ảnh mốc từng public cũng bị chặn.

Ảnh legacy đang gắn cùng entity private được giữ, nhưng mọi ảnh trước V8 đều đánh dấu ever_public do trước đó có static URL. Không thể thu hồi bản cache/tải bên ngoài; nếu cần bảo đảm từ đầu phải thay bằng upload mới, dọn cache hệ thống trước public. Không khẳng định bảo mật hồi tố.

Đối với UI quản lý: ảnh private/rời yêu cầu fetch với Bearer rồi hiển thị Blob; không đưa token phiên đăng nhập vào URL img. Trang chia sẻ dùng URL capability trong DTO. Frontend component chưa thay đổi ở bước backend này; chỉ Nginx được đồng bộ phục vụ ảnh có quyền và log an toàn.

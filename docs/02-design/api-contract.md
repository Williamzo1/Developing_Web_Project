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
- Lỗi giữ dạng `{timestamp,status,code,message,path,fieldErrors}`. DTO/query/list sai trả 400, trùng dữ liệu 409, quá dung lượng 413, sai MIME 415, `Accept` không phục vụ được 406. Lỗi luôn là JSON, kể cả ở endpoint ảnh/QR khi client chỉ nhận `image/png`. Lỗi 500 không trả chi tiết nội bộ.

## API công khai

| Method | Path | Input / response |
|---|---|---|
| GET | `/api/health`, `/api/health/db` | Trạng thái dịch vụ / kết nối DB |
| POST | `/api/login` | LoginRequest → LoginResponse `{token,role}` |
| POST | `/api/register` | RegisterRequest `{username,password,displayName,email,phone}` → 201 RegisterResponse |
| POST | `/api/register/verify-email` | VerifyEmailRequest `{username,otp}` → 200 không body |
| POST | `/api/register/resend-otp` | ResendOtpRequest `{username}` → 200 OtpDeliveryResponse; SMTP lỗi → 503 OTP_DELIVERY_FAILED |
| GET | `/api/home` | HomeResponse: tối đa 3 xưởng, 6 sản phẩm, 8 lô nổi bật và 5 tin mới |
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

Giờ dùng HH:mm, thứ 0=CN đến 6=T7. Giờ mở phải trước giờ đóng, mỗi thứ nhiều khung không chồng nhau.
`openNow` tính theo Asia/Ho_Chi_Minh, false khi chưa có lịch/không nhận khách hoặc xưởng chưa duyệt/bị khóa; ngoại lệ ngày ưu tiên lịch tuần.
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
đổi mật khẩu và giao diện M2/M3 nằm ngoài phạm vi checkpoint M1 này. Backend search/sort, đổi mật khẩu và reports đã bổ sung ở các mục cập nhật phía sau; trạng thái giao diện giữ riêng.
Postman: thư mục `M1 steps 1–10` trong collection hiện có. Kiểm thử: `m1.py`, `m1_extension.py`, `quotes.py`.

## Đối chiếu hành vi ZIP (4) ngày 30/11/2026

- `POST /api/register/verify-email`: **200 không body**, theo AuthController hiện tại. OTP là chuỗi đúng 6 chữ số; sai định dạng → 400 VALIDATION_FAILED; sai/hết hạn/đã dùng → 400 INVALID_OTP; lần sai thứ 5 hoặc mã đã khóa → 429 OTP_ATTEMPTS_EXCEEDED; tài khoản đã verify → 400 ALREADY_VERIFIED.
- RegisterResponse: `{id,username,displayName,email,emailVerified,message,emailDeliveryStatus,retryAfterSeconds}`. Không trả OTP. MAIL_USERNAME/MAIL_PASSWORD là tài khoản SMTP gửi, không phải email người đăng ký. Không ghi giá trị thật vào tài liệu.
- Login cho Buyer chưa verify; create/send RFQ đã gate email tại service, trả 403 EMAIL_NOT_VERIFIED, gồm draft cũ.
- Thiếu sót giá quản lý ở ZIP (4) đã được sửa trong bản vá P0, xem hợp đồng giá bên dưới.
- Bước 3 đã thêm GET closures, POST trả ID và PUT certificate; xem hợp đồng lịch/hồ sơ bên dưới.
- `GET /api/workshops` đã có q/sort/direction ở bước 4; openNow ở list/map/detail/home đã tính theo lịch và acceptsVisitors, gồm ngoại lệ theo ngày.
- Bước7: DELETE `/api/admin/news/{id}` vẫn xóa vật lý/gỡ links; POST hide/unhide được thêm riêng. PUT publish=false đã rút xuất bản; Admin detail/list trả metadata chỉnh sửa. Chưa HTTP/DB.
- Bước 5: BatchDetailResponse đã trả partnerNote và workshopFamilyHistory cùng productId/priceVisible/hidden. Share token vẫn lưu nguyên văn, không tự hết hạn; sinh lại thay mã cũ, đổi visibility xóa token. Chưa kiểm thử HTTP.
- Bước 2: `/media/**` GET/HEAD đi qua media guard kiểm quyền; Admin có GET /api/admin/batches/{id} đọc kiểm duyệt PRIVATE. Chưa nghiệm thu HTTP/DB/Nginx; không coi biết URL là đủ quyền.
- Bước6 đã bổ sung mediaIds/referenceImages qua bảng FK quote_request_media (V10), không đổi CHECK entity_type media_links. Byte ảnh theo quyền RFQ, chưa HTTP/DB.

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

Giá DB vốn null thì owner cũng nhận null; không tạo giá giả. priceVisible không bị đổi bởi thao tác đọc. ownerView chỉ là tham số mapper private, không nhận từ request/query. Sai chủ vẫn 404, sai vai trò/thiếu token do SecurityConfig xử lý như cũ. Không dùng null của giá trong API quản lý để suy ra giá có đang public không. Product detail có priceVisible. Từ 01/12/2026 BatchDetailResponse thêm Boolean `priceVisible` và String `partnerNote` (có thể null), dùng ở biểu mẫu quản lý lô. Giá nhúng của sản phẩm/lô công khai vẫn tuân theo quyền công khai, không kế thừa owner của đối tượng cha.

Kiểm tra đọc phục vụ frontend: `backend/tests/OwnerReadCheck.java` (repository doubles, không DB/tài khoản), chạy bằng `python backend/tests/run_owner_read_check.py` sau Maven package; Postman chỉ đọc: `postman/vCraft-frontend-owner-read.postman_collection.json` dùng token/ID thực tế, không cấp tài khoản.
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
| GET/HEAD | /api/media/{id}/{variant} | variant=thumb/medium/large; 200 khi có quyền, còn lại 404; lỗi storage đọc 503 MEDIA_STORAGE_UNAVAILABLE. Ảnh lưu local trả `image/jpeg`; ảnh lưu Cloudinary (ADR-0016) trả AVIF/WebP/JPEG theo header `Accept`, có `Vary: Accept`. |
| GET/HEAD | /media/{year}/{month}/{filename} | Tương thích URL cũ; tra đúng media và cùng quyền như canonical, không trả file trực tiếp. |
| POST | /api/media | Tài khoản đăng nhập, gồm Buyer để chuẩn bị ảnh RFQ; ảnh rời chỉ chủ đọc được. Giữ 201 list MediaResponse. Khi lưu Cloudinary mà dịch vụ lỗi: 503 MEDIA_STORAGE_UNAVAILABLE. |
| DELETE | /api/media/{id} | Chỉ chủ; sai chủ 404; đang được gắn hoặc làm bìa: 409 DATA_CONFLICT; thành công 204, file dọn sau commit. |
| POST | /api/admin/media/cleanup | ADMIN; thử lại tối đa 100 key của hàng đợi; 200 `{attempted:n}` là số thử, không phải số thành công. |
| GET | /api/admin/batches/{id} | ADMIN đọc để kiểm duyệt, gồm PRIVATE/hidden; không có quyền ghi/giao dịch mới; giữ quy tắc che giá của public DTO. |

Ảnh đọc theo một trong các quyền: chủ ảnh; ADMIN với ảnh đã gắn entity hợp lệ; public có liên kết đang hiển thị; hoặc share token đúng lô PRIVATE còn hiệu lực. Ảnh chưa gắn chỉ chủ đọc, ADMIN khác không tự có quyền xem ảnh rời. Mixed legacy public/private hoặc nhiều lô private dùng chung một ảnh: chặn khách/share, chủ/Admin còn quyền xử lý.

Share URL ảnh: `/api/media/{id}/thumb?batch={publicCode}&token={shareToken}`. Landing PRIVATE sau khi kiểm token tự bổ sung query vào ảnh lô và ảnh mốc; không cấp token cho ảnh sản phẩm/công đoạn/xưởng lồng nhau. Token kiểm DB mỗi request; thu hồi/rotate chặn request tiếp theo dùng token cũ. GET và HEAD cùng quyền, không có ETag/304 bypass. Biến thể nào cũng no-store/no-referrer/nosniff, kể cả public để hỗ trợ thay đổi quyền.

409 MEDIA_PRIVACY_CONFLICT khi gắn chung ảnh giữa public và private, giữa hai lô private, hoặc gắn ảnh từng public vào private. Mọi link write/đổi visibility/xóa media/bìa dùng một advisory transaction lock PostgreSQL dùng chung nhiều instance. Đây là đánh đổi đơn giản ở quy mô BTL, chưa đo hiệu năng. Dùng upload mới cho ảnh riêng; PUBLIC→PRIVATE còn giữ ảnh mốc từng public cũng bị chặn.

Ảnh legacy đang gắn cùng entity private được giữ, nhưng mọi ảnh trước V8 đều đánh dấu ever_public do trước đó có static URL. Không thể thu hồi bản cache/tải bên ngoài; nếu cần bảo đảm từ đầu phải thay bằng upload mới, dọn cache hệ thống trước public. Không khẳng định bảo mật hồi tố.

Đối với UI quản lý: ảnh private/rời yêu cầu fetch với Bearer rồi hiển thị Blob; không đưa token phiên đăng nhập vào URL img. Trang chia sẻ dùng URL capability trong DTO. Frontend component chưa thay đổi ở bước backend này; chỉ Nginx được đồng bộ phục vụ ảnh có quyền và log an toàn.

## Bước 3 — Hồ sơ và lịch xưởng (2026-12-03)

Đã triển khai source, chờ kiểm thử. Giữ API hồ sơ/giờ/ngày nghỉ cũ, bổ sung đọc/sửa ngoại lệ và chứng nhận. 0=Chủ nhật, 1=Thứ hai, ..., 6=Thứ bảy.

| Method | API | Request / response / quyền |
|---|---|---|
| GET/PUT | /api/artisan/workshop | ARTISAN của mình; PUT dùng WorkshopProfileInput như trước. Detail thêm approved, lockedAt, coverMediaId; coverImage.id trả ID thật. |
| GET | /api/admin/workshops/{id}/profile | ADMIN đọc đủ hồ sơ để xét duyệt, gồm pending/locked; không thêm quyền sửa hộ. |
| GET | /api/artisan/workshop/hours | 200 list `{dayOfWeek,openTime,closeTime}`, sắp theo thứ và giờ. |
| PUT | /api/artisan/workshop/hours | 204, THAY TOÀN BỘ lịch tuần; list cũ vẫn dùng được, cho nhiều phần tử cùng thứ nếu không chồng; [] xóa lịch tuần. |
| GET | /api/artisan/workshop/schedule | 200 snapshot lịch của mình. |
| GET | /api/workshops/{slug}/schedule | Public, chỉ xưởng approved/không khóa; snapshot không trả reason nội bộ của ngoại lệ. |
| GET | /api/artisan/workshop/schedule/exceptions | List ngoại lệ của mình. |
| GET/PUT/DELETE | /api/artisan/workshop/schedule/exceptions/{date} | date ISO yyyy-MM-dd. GET/PUT 200 body; DELETE 204; thiếu ngày khi GET/DELETE 404. |
| GET/POST | /api/artisan/workshop/closures | GET list CLOSED `{id,closedOn,reason}`; POST giữ 201, nay trả cùng shape có ID. POST upsert một ngày thành CLOSED. |
| DELETE | /api/artisan/workshop/closures/{id} | 204, chỉ ID CLOSED của xưởng mình; sai chủ/ID OPEN: 404. |
| PUT | /api/artisan/workshop/certificates/{id} | ARTISAN sửa chứng nhận của mình; CertificateInput như POST, 200 CertificateResponse. Giữ GET/POST/DELETE cũ. |
| GET | /api/workshops/map?openNow=true&acceptsVisitors=true | Hai bộ lọc Boolean tùy chọn, kết hợp AND; chỉ ghim có tọa độ theo điều kiện public cũ. |

Request PUT ngoại lệ: `{mode:"CLOSED",reason:"...",hours:[]}` hoặc `{mode:"OPEN",reason:"...",hours:[{openTime:"09:00",closeTime:"11:30"}]}`. CLOSED không có giờ; OPEN cần ít nhất một giờ. Một ngày một ngoại lệ; PUT cùng ngày thay mode/reason/toàn bộ khung, giữ ID. Không khai mới/sửa ngoại lệ trong quá khứ; đọc/xóa lịch sử vẫn được.

GET snapshot/list exceptions/list closures nhận from/to tùy chọn; mặc định hôm nay tới 30 ngày sau (31 ngày tính cả hai đầu), tối đa 366 ngày/khoảng. Có from mà thiếu to thì to=from+30; thiếu from dùng hôm nay. from/to chỉ giới hạn danh sách ngoại lệ, KHÔNG giả lập openNow cho một ngày tương lai. openNow luôn tại evaluatedAt hôm nay Việt Nam. Dùng nhiều lần GET cho nhiều năm nếu cần.

WorkshopScheduleResponse: `{workshopId,timeZone,evaluatedAt,today,acceptsVisitors,openNow,source,weeklyHours,effectiveHours,exceptions}`. source là WEEKLY/NO_HOURS/CLOSED_EXCEPTION/CUSTOM_HOURS của hôm nay; effectiveHours là lịch hiệu lực hôm nay kể cả khi xưởng tắt nhận khách. openNow còn kiểm approved/locked/acceptsVisitors. reason ngoại lệ chỉ trả ở API owner; public reason=null.

Giờ HH:mm; giờ mở 00:00..23:59, giờ đóng cho phép 24:00. Khoảng [mở,đóng): mở đúng giờ đầu, đóng đúng giờ cuối. Cho phép hai khung liền nhau; chặn trùng/chồng/zero-length/qua nửa đêm chưa tách. Tối đa 24 khung/ngày, 168 khung/tuần; giờ trong DB phải chính xác đến phút. Lỗi 400 VALIDATION_FAILED, input type/format theo ApiErrors hiện có. Không có giờ = false, không trả null ở API workshop/list/map/home hoặc summary xưởng lồng trong lô.

PUT hồ sơ giữ semantics cũ: scalar thiếu/null có thể bị xóa/reset (acceptsVisitors thiếu=>false, coverMediaId null=>xóa bìa); mediaIds null giữ gallery, [] xóa gallery. Nên GET trước rồi PUT body đủ trường muốn giữ. Tọa độ phải có cả hai; Facebook URL chỉ http/https có host, không userinfo; email/phone trim, phone chỉ kiểm ký tự/độ dài, không xác minh sở hữu.

Schedule writer khóa workshop FOR UPDATE; read WorkshopService dùng REPEATABLE_READ. openNow list/map/home tính theo nhóm IDs bằng SQL chung, không N+1 riêng cho lịch. Các N+1 khác (ảnh/chứng nhận/sản phẩm...) chưa được tuyên bố đã giải quyết ở bước này.

## Bước 4 — Sản phẩm và tra cứu (2026-12-03)

Đã viết source, chờ kiểm thử. Không tạo migration V10 vì không đổi schema ở bước này.

| API | Tham số/hành vi |
|---|---|
| GET /api/products/page | page=0, size=12 (1..50), q tên <=160 ký tự; workshopId/categoryId dương, tagSlug hợp lệ; sort=id/name/createdAt/price, direction=asc/desc. Mặc định id asc. Các bộ lọc kết hợp AND. |
| GET /api/workshops | page/size/q; sort=featured/id/name/createdAt, direction=asc/desc; mặc định featured desc, id asc làm tie-break. Giữ openNow boolean theo Step3. |
| GET /api/products | Giữ mảng ProductResponse legacy; không biến thành PageResponse, không tự nhận các bộ lọc mới. Dùng /page để tìm/lọc/sort. |
| GET /api/products/{idOrSlug}, GET /api/artisan/products/{id} | ProductDetailResponse thêm categoryId/tagIds/hidden để đọc rồi sửa; public vẫn che giá và không đọc sản phẩm đã ẩn. |
| PUT /api/artisan/products/{id}/steps | Giữ 204, thay toàn bộ danh sách; StepInput thêm id tùy chọn để giữ danh tính khi sửa/đổi thứ tự. |

Search dùng ILIKE tên dạng contains, không phân biệt hoa thường theo locale DB; có phân biệt dấu, không fuzzy/bỏ dấu tự động. q trống/whitespace = không tìm. %, _ và ! trong q được escape làm ký tự literal, không phải wildcard; mọi giá trị filter là bind parameter. Tag không tồn tại nhưng slug đúng format trả trang rỗng. sort/direction ngoài whitelist và pagination/filter sai trả 400.

Sort price dùng CASE WHEN price_visible THEN reference_price ELSE NULL END, NULLS LAST ở cả hai chiều. Các giá riêng tư không tác động thứ tự, giữa các bản ghi bằng nhau dùng id asc; public giữ referencePrice=null kể cả Bearer của chủ. Không thêm min/max price hoặc lọc theo giá riêng. Khoảng giá null cũng ở nhóm NULL.

CatalogRepository trả DTO read model: product count + page với LATERAL chọn ảnh đầu, không SELECT ảnh từng item. Workshop count/page rồi openNow theo nhóm IDs. Không tuyên bố các API legacy/detail hết mọi N+1; ILIKE chứa không tự tận dụng GIN to_tsvector hiện có. EXPLAIN/đo tải để giai đoạn kiểm thử.

Create/update: categoryId dương, tên trim, giá >0 và NUMERIC(15,2) (tối đa 13 số nguyên, 2 số lẻ), tối đa 20 tag/10 ảnh. Tag trùng/không tồn tại bị 400, không âm thầm distinct; PUT tags và sửa sản phẩm cùng media mutation lock/transaction. [] xóa links; null giữ tag/gallery ở PUT, scalar vẫn theo semantics thay thế cũ.

Công đoạn: GET detail/steps lấy id, gửi lại id của các công đoạn giữ/đổi thứ tự; mục mới id=null hoặc bỏ id. Bỏ một id khỏi mảng nghĩa là xóa; nếu có mốc lô tham chiếu thì 409 STEP_IN_USE và rollback. ID sai sản phẩm 404; lặp id 400; tối đa 100 công đoạn, 10 ảnh/công đoạn. Payload cũ hoàn toàn không có id được ghép theo vị trí để tương thích; muốn đổi thứ tự đúng danh tính phải gửi id. [] chỉ xóa được khi không còn tham chiếu mốc. Không thay FK ON DELETE SET NULL bằng migration; API chặn trước dưới khóa chung với cập nhật mốc.

Sửa công đoạn vẫn có thể đổi tên/mô tả, không phải snapshot bất biến lịch sử. Mốc lô không mất processStepId do một lần chỉnh sửa quy trình thông thường. Tài nguyên/giá riêng vẫn giữ quyền Step1/2; cờ nhận khách không quyết định public catalog hoặc quyền báo giá.

Bước 4 đồng bộ media mutation lock cho Admin hideProduct/setFeatured với các writer sản phẩm; tránh flush entity cũ ghi đè cờ hidden/featured khi thao tác đồng thời. Cần test owner update/tags/steps song song Admin hide/featured, chưa chạy thực.

Bước 4: đổi thứ tự công đoạn qua hai pha trong cùng transaction: chuyển các ID giữ lại vào vị trí SMALLINT không âm còn trống, flush, rồi gán vị trí cuối 0..n−1. Cách này giữ `UNIQUE(product_id, position)` và `CHECK(position >= 0)` của V5, không sửa migration. Cần chạy ca hoán đổi hai công đoạn trên PostgreSQL để xác nhận tích hợp.

## Bước 5 — Lô, mốc và truy xuất (2026-12-05)

Hiện trạng source, chưa xác nhận HTTP/DB. Các route đã có được giữ, không thêm route mới. Chi tiết flow và payload: [step5-batch-trace-qr](../03-engineering/step5-batch-trace-qr.md).

| API | Quyền | Hợp đồng thực tế bổ sung |
|---|---|---|
| POST/GET/PUT /api/artisan/batches[/{id}] | Artisan, service kiểm sở hữu | Detail thêm partnerNote, workshopFamilyHistory, productId, priceVisible, hidden. Giá thật chỉ chủ. POST201, PUT/GET200. PUT scalar thay thế; mediaIds null giữ, [] xóa |
| PUT /api/artisan/batches/{id}/milestones | Chủ lô |204; list tối đa100, id tùy chọn/không lặp/phải thuộc lô. Giữ ID/createdAt, ảnh null giữ, [] gỡ; mục bị bỏ sẽ xóa. Không id tạo mới. Timeline theo happenedOn,id, không theo thứ tự input |
| GET /api/batches | Public | PageResponse, filter ID dương và kind IN_STOCK/MADE_TO_ORDER; điều kiện PUBLIC/không hidden/xưởng approved unlocked; sort featured/createdAt/id DESC |
| GET /api/batches/{publicCode} | Public hoặc share token đúng cho PRIVATE | Trả nội dung kể chuyện và ghi chú hộ cộng tác; giá vẫn theo cờ public. Token không thành trường detail. Thiếu/sai token404 |
| POST /api/artisan/batches/{id}/share-token | Chủ PRIVATE chưa ẩn |200 {shareUrl}, sinh lại thay token; PUBLIC/ẩn409 PRIVATE_SHARE_REQUIRED |
| DELETE /api/artisan/batches/{id}/share-token | Chủ |204; request mới dùng token cũ bị404. Đổi visibility cũng xóa token |
| GET /api/artisan/batches/{id}/qr.png | Chủ | PNG attachment, no-store/no-referrer; PRIVATE thiếu token409 SHARE_TOKEN_REQUIRED, lô ẩn404 |
| GET /api/batches/{publicCode}/qr.png | Public PUBLIC chưa ẩn | PNG300×300; PRIVATE404; mã hóa frontend-url/batches/publicCode (private QR có token chỉ qua owner route) |
| GET /api/admin/batches/{id} | Admin | Đọc kiểm duyệt kể cả private/ẩn, che giá private, không thay quyền sửa của Artisan |

Giá DTO NUMERIC(15,2), tối đa10 media; quantity nếu có>=1. Mã nội bộ code trim/notblank120, không UNIQUE; publicCode do server sinh UNIQUE. partnerNote là nội dung truy xuất được chia sẻ, không phải ghi chú bí mật. Đổi sản phẩm khi còn mốc409 DATA_CONFLICT; công đoạn sai sản phẩm400, mốc ID khác lô404, ID mốc lặp400. Từ bản sửa 2026-12-13: PUT thiếu/null visibility hoặc priceVisible giữ giá trị hiện có của riêng trường đó. Không đổi visibility thì không xóa share token; guard media dùng quyền hiệu lực đang lưu. Chọn rõ PUBLIC/PRIVATE hoặc true/false vẫn cập nhật như trước. POST thiếu/null hai trường vẫn giữ mặc định cũ PUBLIC/true; frontend hiện gửi lựa chọn rõ (mặc định UI PRIVATE/ẩn giá). Giữ guard media private bước2, không coi chuyển visibility là cơ chế thu hồi dữ liệu đã công khai.


## Bước 6 — RFQ ảnh tham khảo và badge (2026-12-05)

Source bổ sung, chưa HTTP/DB; bắt buộc Flyway V10. Flow/payload/version và giới hạn đầy đủ tại [step6-quote-workflow](../03-engineering/step6-quote-workflow.md).

| API | Quyền | Bổ sung |
|---|---|---|
| POST/PUT /api/buyer/quote-requests[/{id}] | Buyer verified khi create/send; owner+DRAFT khi sửa | mediaIds tùy chọn tối đa10 ID dương không trùng, thuộc Buyer. null giữ/[] gỡ; sai sở hữu404, từng public/mixed scope409 MEDIA_PRIVACY_CONFLICT |
| GET detail RFQ Buyer/Artisan | Quyền RFQ như state machine | referenceImages: MediaResponse[], chỉ metadata; GET/HEAD byte cần Bearer và quyền RFQ |
| GET /api/artisan/quote-requests/badge | Artisan approved/unlocked |200 {count}; đếm RFQ chưa đọc, chưa từng báo giá, SENT/BIDDING chưa hết hạn và có quyền xem |
| POST /api/artisan/quote-requests/{id}/read | Artisan có quyền RFQ |204 idempotent theo xưởng, không body/version; sai chủ/không visibility404; GET detail không tự mark |
| GET/HEAD /api/media/{id}/{variant}, /media/** legacy | Chủ ảnh hoặc người có quyền RFQ nếu ảnh RFQ | RFQ DRAFT chỉ Buyer chủ; Artisan theo quyền xem RFQ, Admin/guest/batch share token không cấp quyền giao dịch. Mixed scope fail closed cho người ngoài chủ |

Hợp đồng quote cũ giữ nguyên: accept dùng quoteVersion; send/cancel/start/deliver/delete dùng requestVersion. Deadline chỉ chặn submit/resubmit, không tự đóng request hoặc cấm accept/edit/withdraw của quote đã có. Gate email create/send từ bước1 vẫn áp dụng. QuoteMatching thống nhất visibility cho list/detail/media và loại workshop khóa; phone toàn khoảng trắng không đáp ứng send. no-store/no-referrer ở route RFQ/quotes. Chưa có giao diện badge/Blob ảnh trong phạm vi backend này.


## Bước 7 — Quản trị, tin tức và trang chủ (2026-12-05)

Source đã viết, chưa HTTP/DB. Flow chi tiết: [step7-admin-news-home](../03-engineering/step7-admin-news-home.md).

| API | Quyền | Hợp đồng |
|---|---|---|
| GET /api/admin/news[/{id}] | Admin | List PageResponse/detail AdminNewsResponse: 11 trường cũ + hidden/updatedAt/coverMediaId; đọc được nháp/ẩn |
| POST/PUT /api/admin/news[/{id}] | Admin | 201/200. publish=false rút về nháp; true giữ publishedAt nếu đang đăng. hidden không tự reset. cover null gỡ, giữ bìa cũ bằng ID; bìa mới phải thuộc Admin |
| POST /api/admin/news/{id}/hide, /unhide | Admin | 204, idempotent; chỉ đổi hidden, không xóa nội dung/ảnh hoặc tự publish |
| DELETE /api/admin/news/{id} | Admin | 204, xóa vật lý như trước; không dùng để ẩn |
| GET /api/news[/{slug}] | Public | Lọc kind hợp lệ, publishedAt<=now/không hidden; detail không public trả 404; sort publishedAt DESC,id DESC |
| GET /api/admin/featured | Admin | 200 FeaturedResponse: ID có cờ, kể cả nội dung bị ẩn/khóa sau khi chọn |
| PUT /api/admin/featured | Admin | 204 thay cả ba nhóm; tối đa 3 xưởng/6 sản phẩm/8 lô, ID dương/không trùng/nội dung công khai; sai 400 giữ cấu hình cũ |
| GET /api/home | Public | Tối đa 3 xưởng/6 sản phẩm/8 lô/5 tin; tin có bìa, body null; lọc đúng phạm vi public |

EVENT cần eventStart và địa điểm không rỗng; end nếu có không trước start. Slug tag đồng nhất bộ lọc sản phẩm. Giữ route stats/duyệt/khóa/tag/ẩn sản phẩm và lô. Tại checkpoint bước 7 chưa thêm reports/changepassword P2 hoặc quyền Admin xem giao dịch. Đổi mật khẩu và reports được bổ sung ở các mục FR-AUTH-06/FR-ADMIN-04 cuối file; quyền Admin xem giao dịch vẫn không mở.

## FR-AUTH-06 — Đổi mật khẩu của chính mình (2026-12-08)

`POST /api/me/change-password`, Bearer token bắt buộc, cho BUYER/ARTISAN/ADMIN đang có phiên hợp lệ. Guest trả 401. Không nhận accountId/username để chọn tài khoản; chỉ dùng Actor của phiên.

```json
{"currentPassword":"<mật khẩu hiện tại>","newPassword":"<mật khẩu mới>"}
```

- DTO `ChangePasswordRequest`: cả hai trường không rỗng, <=72 byte UTF-8; newPassword tối thiểu 8 ký tự. Không trim mật khẩu. Không thêm confirmPassword; frontend xác nhận nhập lại trước khi gửi.
- Thành công: 204, không body/token mới. Mọi session của account, gồm phiên đang gửi, bị thu hồi; đăng nhập lại bằng mật khẩu mới. Các account khác không bị sửa/thu hồi.
- 400 `CURRENT_PASSWORD_INVALID`: sai mật khẩu hiện tại; 400 `PASSWORD_UNCHANGED`: mật khẩu mới trùng cũ; 400 `VALIDATION_FAILED`: vi phạm DTO; JSON sai 400 `INVALID_INPUT` theo error handler chung. Các nhánh này không thay hash hoặc thu hồi session.
- Token thiếu/hết hạn/đã thu hồi trả 401; Artisan chưa duyệt/bị khóa vẫn theo policy login/session hiện có.
- Login khóa account, đối chiếu hash và tạo session trong một TransactionTemplate. Đổi mật khẩu khóa cùng account, đọc lại hiệu lực token sau khóa bằng câu SQL riêng, cập nhật BCrypt và DELETE toàn bộ session trong cùng transaction. Hai lần đổi đồng thời bằng token cũ chỉ một lần có thể thành công; lần sau phải đọc lại session.
- Không phải chức năng quên/reset mật khẩu, không gửi OTP/email. Schema V1–V10 không đổi. Chính sách ADR-0014; Postman riêng `vCraft-P2-Change-Password*`; HTTP/concurrency chưa chạy trong phiên này.

## FR-ADMIN-04 — Báo cáo nội dung (2026-12-08, cần V11)

| Method/path | Quyền | Hợp đồng |
|---|---|---|
| POST /api/reports | Guest, BUYER, ARTISAN; ADMIN 403 | CreateReportInput `{targetType,targetId,reason}` → 201 ReportReceipt `{id,status,createdAt}` |
| GET /api/admin/reports?status=&targetType=&page=&size= | ADMIN | ReportQuery, PageResponse<AdminReportResponse>, createdAt DESC/id DESC |
| GET /api/admin/reports/{id} | ADMIN | AdminReportResponse; không có báo cáo 404 |
| POST /api/admin/reports/{id}/resolve | ADMIN | ResolveReportInput `{action,version,note}` → 200 AdminReportResponse |

- targetType: PRODUCT/BATCH/NEWS, targetId nguyên dương, reason không trắng <=2000 ký tự. Chỉ nhận nội dung public theo catalog/landing/news (tin publishedAt<=now, chưa hidden; sản phẩm/lô thuộc xưởng approved/unlocked; lô visibility PUBLIC). Private/hidden/draft/không có đều 404; biết share token không mở quyền gửi lô riêng. Không nhận loại WORKSHOP/QUOTE_REQUEST/QUOTE/MEDIA ở mốc này.
- Nguồn do server lấy từ Actor hoặc request.getRemoteAddr; không tin reporterAccountId hoặc X-Forwarded-For từ body/header. Có Authorization nhưng không có Actor hợp lệ trả 401. Guest không cần email/OTP; receipt không có reason/account/key/IP. Không có public GET report, sửa/xóa report hoặc gửi email.
- Trùng PENDING cùng nguồn/target: 409 REPORT_ALREADY_PENDING. Tối đa 20 báo cáo thành công/account/giờ hoặc 10/IP khách/giờ: 429 REPORT_RATE_LIMITED. Quota gồm cả báo cáo đã xử lý, không reset khi logout/xóa target. Dùng global media mutation lock để tuần tự hóa kiểm nguồn/trùng/quota/insert.
- AdminReportResponse: id,targetType,targetId,targetTitle,targetPath,targetExists,reporterAccountId,reason,status,version,createdAt,resolvedAt,resolvedBy,resolutionNote. Title/path là snapshot của lúc target công khai; path tương đối chỉ là dấu vết, có thể trả 404 nếu đã ẩn/xóa. Không chứa nội dung lô riêng/giao dịch hoặc key/IP.
- action HIDE/DISMISS, version>=0 bắt buộc, note không trắng <=1000 ký tự. PENDING → HIDDEN/DISMISSED. Sai version hoặc đã xử lý: 409 REPORT_CHANGED. Không tự động ẩn theo số lượng; HIDE và cập nhật quyết định chung transaction, dùng quyền Admin hide hiện có. DISMISS không bỏ ẩn/khôi phục target. Target đã xóa: HIDE 409 REPORT_TARGET_REMOVED, DISMISS được phép.
- Response thành công dùng Cache-Control: private, no-store. Vai trò sai 403, chưa đăng nhập vào vùng Admin 401, validation 400. HTTP/DB/rollback/race chưa chạy trong phiên này; dùng Postman P2 Reports và reports.py để kiểm trên DB riêng.

## Hồi quy ảnh xưởng và PUT lô — 2026-12-13

- Không thêm route/DTO/schema. Cover của GET /api/artisan/workshop, hồ sơ public/Admin, list legacy/featured và map dùng MediaResponse có id thực và đủ URL /api/media/{id}/thumb|medium|large. Không ghép storage key /media/cloudinary/... vào response. Không có bìa thì trả null; base URL được bỏ slash cuối trước khi ghép.
- Ảnh local cũ vẫn đọc qua canonical ID; legacy /media/{year}/{month}/{filename} giữ tương thích, quyền byte/cache và Cloudinary authenticated không đổi. Đây là sửa URL, không chứng minh tài khoản Cloudinary hoặc mạng ngoài đã chạy được.
- PUT lô thiếu hoặc null hai flags giữ giá trị cũ của từng trường; không coi null là lựa chọn công khai. Các scalar khác vẫn là hợp đồng thay thế hiện có; không biến PUT thành PATCH tổng quát. mediaIds null giữ/[] gỡ như trước.
- Postman kiểm HTTP riêng: vCraft-Integration-Fix*.json, 29 request chuẩn bị. Cần dùng xưởng/DB demo; upload chọn file và restore hồ sơ là nhánh chạy tay. Chưa chạy HTTP trong phiên này.

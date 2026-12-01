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
| POST | `/api/register/resend-otp` | ResendOtpRequest `{username}` → 200 không body |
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
| GET | `/media/**` | Ảnh tĩnh đã resize |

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
Ảnh gốc tối đa 30 megapixel. /media/** có cache immutable, tên tệp UUID.
Một tệp không hợp lệ làm hủy cả request; lỗi ghi đĩa/DB dọn các tệp đã tạo.
Ảnh đang gắn thực thể/bìa xưởng không được xóa (409). Lỗi SMTP bị catch và chỉ log cảnh báo chung; register vẫn trả 201 và resend vẫn trả 200.
Các response này không xác nhận thư đã được gửi thành công. Không log mã OTP.

Tìm kiếm theo tên, sắp xếp tùy chọn, route `/api/categories`, `/api/tags`, báo cáo vi phạm,
đổi mật khẩu và giao diện M2/M3 nằm ngoài phạm vi lần này.
Postman: thư mục `M1 steps 1–10` trong collection hiện có. Kiểm thử: `m1.py`, `m1_extension.py`, `quotes.py`.

## Đối chiếu hành vi ZIP (4) ngày 30/11/2026

- `POST /api/register/verify-email`: **200 không body**, theo AuthController hiện tại. OTP là chuỗi đúng 6 chữ số; sai định dạng → 400 VALIDATION_FAILED; sai/hết hạn/đã dùng → 400 INVALID_OTP; tài khoản đã verify → 400 ALREADY_VERIFIED.
- RegisterResponse: `{id,username,displayName,email,emailVerified,message}`. Không trả OTP. MAIL_USERNAME/MAIL_PASSWORD là tài khoản SMTP gửi, không phải email người đăng ký. Không ghi giá trị thật vào tài liệu.
- Login không chặn Buyer chưa verify; create/send yêu cầu mua sỉ cũng chưa gate email. Đây là hiện trạng, không phải quyết định bỏ xác thực.
- Thiếu sót giá quản lý ở ZIP (4) đã được sửa trong bản vá P0, xem hợp đồng giá bên dưới.
- POST closures trả 201 không body; chưa có GET closures. Certificates POST trả dữ liệu nhưng chưa có PUT certificate.
- `GET /api/workshops` chưa tìm tên, openNow luôn null ở list; map/detail tính theo lịch. Map không tự kết hợp acceptsVisitors.
- DELETE `/api/admin/news/{id}` xóa vật lý và gỡ media_links. PUT publish=false không unpublish bài đã xuất bản; chưa có hide/unhide.
- BatchDetailResponse đã trả `partnerNote` và `priceVisible` từ 01/12/2026; workshop summary ở landing chưa trả familyHistory. Share token lưu nguyên văn, không tự hết hạn; tạo token mới thay mã cũ.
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

Giá DB vốn null thì owner cũng nhận null; không tạo giá giả. priceVisible không bị đổi bởi thao tác đọc. ownerView chỉ là tham số mapper private, không nhận từ request/query. Sai chủ vẫn 404, sai vai trò/thiếu token do SecurityConfig xử lý như cũ. Không dùng null của giá trong API quản lý để suy ra giá có đang public không. Product detail có priceVisible. Từ 01/12/2026 BatchDetailResponse thêm Boolean `priceVisible` và String `partnerNote` (có thể null), dùng ở biểu mẫu quản lý lô. Giá nhúng của sản phẩm/lô công khai vẫn tuân theo quyền công khai, không kế thừa owner của đối tượng cha.

Kiểm tra đọc phục vụ frontend: `backend/tests/OwnerReadCheck.java` (repository doubles, không DB/tài khoản), chạy bằng `python backend/tests/run_owner_read_check.py` sau Maven package; Postman chỉ đọc: `postman/vCraft-frontend-owner-read.postman_collection.json` dùng token/ID thực tế, không cấp tài khoản.
Postman hồi quy: postman/vCraft-P0-owner-price.postman_collection.json và environment cùng tên.

## Mục tiêu thiết kế đã chốt, chưa phải hợp đồng/schema đang có

Xem [ADR-0005](../decisions/0005-chot-pham-vi-backend-m2.md): OTP email thật, chặn Buyer chưa verified ở create/send RFQ; lịch nhiều khung theo thứ và ngoại lệ theo ngày; Admin CRUD tag; VPS/local MediaStorage, ZXing và Thumbnailator. Bản này không bổ sung endpoint, field hoặc migration. Thiết kế và triển khai phải cập nhật đồng thời contract/schema/test trước khi đánh dấu hoàn thành.
